/**
 * MainScene.js
 * Primary 3D Manager initializing WebGLRenderer, Camera, Raycasting, and Scene Graph.
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { CentralSphere } from './CentralSphere.js';
import { WorldEnvironment } from './WorldEnvironment.js';
import { OrbitCards } from './OrbitCards.js';
import { DeviceDetect } from '../utils/DeviceDetect.js';
import { audioEngine } from '../utils/AudioEngine.js';

export class MainScene {
  constructor(container, members, onSelectMember, onDeselectMember) {
    this.container = container;
    this.members = members;
    this.onSelectMember = onSelectMember;
    this.onDeselectMember = onDeselectMember;

    this.deviceSettings = DeviceDetect.getSettings();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050505);
    this.scene.fog = new THREE.FogExp2(0x050505, 0.018);

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    this.cameraDefaultPos = this.deviceSettings.isMobile ? new THREE.Vector3(0, 2.5, 18) : new THREE.Vector3(0, 4, 26);
    this.camera.position.copy(this.cameraDefaultPos);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      alpha: false
    });

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(this.deviceSettings.devicePixelRatio);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.container.appendChild(this.renderer.domElement);

    // Raycasting
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-999, -999);
    this.hoveredCard = null;
    this.selectedCard = null;

    // Scroll / Orbit navigation state
    this.targetScrollOffset = 0;
    this.currentScrollOffset = 0;

    this.initLights();
    this.initComponents();
    this.bindEvents();

    // Call baseline resize calculations
    this.onWindowResize();

    this.clock = new THREE.Clock();
    this.animate();
  }

  initLights() {
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.6);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x6EA8FF, 1.5);
    dirLight1.position.set(15, 20, 15);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xB9D8FF, 0.8);
    dirLight2.position.set(-15, -10, -15);
    this.scene.add(dirLight2);

    // AAA Premium Cursor Light tracking mouse movement
    this.cursorLight = new THREE.PointLight(0x6EA8FF, 5.0, 15);
    this.cursorLight.position.set(0, 0, 10);
    this.scene.add(this.cursorLight);
  }

  initComponents() {
    this.environment = new WorldEnvironment(this.scene, {
      particleCount: this.deviceSettings.particleCount
    });

    this.centralSphere = new CentralSphere(this.scene);
    this.orbitCards = new OrbitCards(this.scene, this.members);
  }

  bindEvents() {
    window.addEventListener('resize', this.onWindowResize.bind(this));
    window.addEventListener('pointermove', this.onPointerMove.bind(this));
    window.addEventListener('wheel', this.onWheelScroll.bind(this), { passive: true });

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    this.lastTapTime = 0;

    window.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.tagName !== 'CANVAS') return;
      audioEngine.init();
      startX = e.clientX;
      startY = e.clientY;
      startTime = performance.now();
    });

    window.addEventListener('pointermove', (e) => {
      if (e.target && e.target.tagName !== 'CANVAS') return;

      // Enable drag to spin orbit when pointer is pressed
      if (e.buttons > 0 && !this.selectedCard && !this.orbitCards.isUnityState) {
        const deltaX = startX - e.clientX;
        startX = e.clientX;
        this.targetScrollOffset += deltaX * 0.005;
      }
    }, { passive: true });

    window.addEventListener('pointerup', (e) => {
      if (e.target && e.target.tagName !== 'CANVAS') return;

      const deltaX = Math.abs(e.clientX - startX);
      const deltaY = Math.abs(e.clientY - startY);
      const duration = performance.now() - startTime;

      // Double tap reset check
      if (duration < 250 && deltaX < 8 && deltaY < 8) {
        const now = performance.now();
        if (now - this.lastTapTime < 300) {
          this.resetFromUnity();
          this.lastTapTime = 0;
          return;
        }
        this.lastTapTime = now;
      }

      // Mobile Swipe Snapping (Carousel Navigation)
      if (this.deviceSettings.isMobile || this.deviceSettings.isTablet) {
        const deltaXSigned = e.clientX - startX;
        const deltaYSigned = e.clientY - startY;

        if (Math.abs(deltaXSigned) > 30 && Math.abs(deltaYSigned) < 45 && duration < 320) {
          const count = this.members.length;
          const step = (Math.PI * 2) / count;
          
          // Swipe Left (deltaXSigned < 0) -> rotates orbit clockwise (index increases)
          // Swipe Right (deltaXSigned > 0) -> rotates orbit counter-clockwise (index decreases)
          const diff = deltaXSigned < 0 ? 1 : -1;
          const targetAngle = (Math.round(this.targetScrollOffset / step) + diff) * step;

          gsap.to(this, {
            targetScrollOffset: targetAngle,
            duration: 0.9,
            ease: "power3.out",
            overwrite: "auto"
          });
          audioEngine.playHoverSound();
          return;
        }
      }

      // Drag vs Tap filter threshold (6px)
      if (deltaX < 6 && deltaY < 6) {
        this.handleCanvasClick(e.clientX, e.clientY);
      } else {
        // Auto snap orbit rotation on drag release using GSAP
        if (!this.selectedCard && !this.orbitCards.isUnityState) {
          const count = this.members.length;
          const step = (Math.PI * 2) / count;
          const targetAngle = Math.round(this.targetScrollOffset / step) * step;
          gsap.to(this, {
            targetScrollOffset: targetAngle,
            duration: 0.8,
            ease: "power2.out",
            overwrite: "auto"
          });
        }
      }
    });
  }

  handleCanvasClick(clientX, clientY) {
    if (this.orbitCards.isUnityState) return;

    // Resolve click coordinates immediately
    this.mouse.x = (clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(clientY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.orbitCards.cardMeshes, false);

    if (intersects.length > 0) {
      const clickedCard = intersects[0].object;

      if (this.selectedCard) {
        if (this.selectedCard !== clickedCard) {
          // Switch cards smoothly
          this.deselectCard();
          setTimeout(() => {
            if (!this.selectedCard && !this.orbitCards.isUnityState) {
              this.selectCard(clickedCard);
            }
          }, 1300);
        }
      } else {
        this.selectCard(clickedCard);
      }
    } else {
      // Clicked outside - dismiss active card
      if (this.selectedCard) {
        this.deselectCard();
      }
    }
  }

  onWindowResize() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    this.deviceSettings = DeviceDetect.getSettings();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(this.deviceSettings.devicePixelRatio);

    // Dynamic Camera Distance calculation based on Aspect ratio
    this.cameraDefaultPos.y = aspect < 1.0 ? 2.5 : 4.0;
    this.cameraDefaultPos.z = aspect < 0.6 ? 24 : aspect < 1.0 ? 20 : 26;

    if (!this.selectedCard) {
      this.camera.position.copy(this.cameraDefaultPos);
      this.camera.lookAt(0, 0, 0);
    }

    if (this.orbitCards) {
      this.orbitCards.resize();
    }
  }

  onPointerMove(e) {
    if (e.target && e.target.tagName !== 'CANVAS') {
      this.mouse.set(-999, -999);
      if (this.hoveredCard && this.orbitCards) {
        this.orbitCards.setHoverState(this.hoveredCard, false);
        this.hoveredCard = null;
        document.body.style.cursor = 'default';
      }
      return;
    }

    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (!this.selectedCard && !this.orbitCards.isUnityState) {
      const tiltX = (e.clientY / window.innerHeight - 0.5) * 1.5;
      const tiltY = (e.clientX / window.innerWidth - 0.5) * 2.5;

      gsap.to(this.camera.position, {
        x: this.cameraDefaultPos.x + tiltY,
        y: this.cameraDefaultPos.y - tiltX,
        duration: 1.2,
        ease: "power2.out"
      });
    }
  }



  onWheelScroll(e) {
    if (e.target && e.target.tagName !== 'CANVAS') return;
    if (this.selectedCard || this.orbitCards.isUnityState) return;
    this.targetScrollOffset += e.deltaY * 0.0015;
  }

  selectCard(cardMesh) {
    if (this.selectedCard || this.orbitCards.isUnityState) return;
    this.selectedCard = cardMesh;
    cardMesh.userData.isSelected = true;

    audioEngine.playClickSound();
    audioEngine.playTransitionSound();

    const cardPos = cardMesh.position.clone();
    const targetCamPos = cardPos.clone().add(cardMesh.getWorldDirection(new THREE.Vector3()).multiplyScalar(6.5));
    targetCamPos.y += 0.2;

    gsap.to(this.camera.position, {
      x: targetCamPos.x,
      y: targetCamPos.y,
      z: targetCamPos.z,
      duration: 1.4,
      ease: "power3.inOut"
    });

    gsap.to(this.camera.rotation, {
      x: 0,
      y: cardMesh.rotation.y - Math.PI,
      z: 0,
      duration: 1.4,
      ease: "power3.inOut",
      onComplete: () => {
        if (this.orbitCards) {
          this.orbitCards.addHologram(cardMesh);
        }
        if (this.onSelectMember) {
          this.onSelectMember(cardMesh.userData.member);
        }
      }
    });
  }

  deselectCard() {
    if (!this.selectedCard) return;

    audioEngine.playClickSound();
    const card = this.selectedCard;

    if (this.orbitCards) {
      this.orbitCards.removeHologram(card);
    }

    gsap.to(this.camera.position, {
      x: this.cameraDefaultPos.x,
      y: this.cameraDefaultPos.y,
      z: this.cameraDefaultPos.z,
      duration: 1.2,
      ease: "power3.inOut"
    });

    const dummyCam = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
    dummyCam.position.copy(this.cameraDefaultPos);
    dummyCam.lookAt(0, 0, 0);

    gsap.to(this.camera.rotation, {
      x: dummyCam.rotation.x,
      y: dummyCam.rotation.y,
      z: dummyCam.rotation.z,
      duration: 1.2,
      ease: "power3.inOut",
      onComplete: () => {
        if (card) card.userData.isSelected = false;
        this.selectedCard = null;
        if (this.onDeselectMember) this.onDeselectMember();
      }
    });
  }

  /**
   * Booming Ascent Camera & SFX Transition
   */
  triggerUnityMode(onComplete) {
    if (this.hoveredCard && this.orbitCards) {
      this.orbitCards.setHoverState(this.hoveredCard, false);
    }
    this.hoveredCard = null;
    this.selectedCard = null;
    document.body.style.cursor = 'default';

    // 1. Orbit slows, cards converge
    this.orbitCards.triggerUnityFormation(() => {
      // 2. Silent pause of 1.0s for dramatic effect
      setTimeout(() => {
        // 3. Trigger cinematic shockwave pulse, bass boom & flash
        this.triggerShockwaveAnimation();

        // 4. Camera slowly pulls backward during pulse expansion
        gsap.to(this.camera.position, {
          x: 0,
          y: 8,
          z: 50,
          duration: 3.8,
          ease: "power2.out"
        });

        // 5. Fade in the final text overlay
        setTimeout(() => {
          if (onComplete) onComplete();
        }, 1400);

      }, 1000);
    });

    // FOV Speed zoom distortion effect
    const fovObj = { fov: 45 };
    gsap.to(fovObj, {
      fov: 62,
      duration: 0.8,
      ease: "power2.out",
      onUpdate: () => {
        this.camera.fov = fovObj.fov;
        this.camera.updateProjectionMatrix();
      },
      onComplete: () => {
        gsap.to(fovObj, {
          fov: 45,
          duration: 1.0,
          ease: "power2.inOut",
          onUpdate: () => {
            this.camera.fov = fovObj.fov;
            this.camera.updateProjectionMatrix();
          }
        });
      }
    });

    const dummyCam = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
    dummyCam.position.set(0, 8, 50);
    dummyCam.lookAt(0, 4, 0);

    gsap.to(this.camera.rotation, {
      x: dummyCam.rotation.x,
      y: dummyCam.rotation.y,
      z: dummyCam.rotation.z,
      duration: 2.0,
      ease: "power3.inOut"
    });
  }

  createShockwave() {
    const ringGeo = new THREE.RingGeometry(0.1, 0.5, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6EA8FF,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending
    });
    this.shockwave = new THREE.Mesh(ringGeo, ringMat);
    this.shockwave.rotation.x = Math.PI / 2;
    this.shockwave.position.set(0, 0, 0);
    this.scene.add(this.shockwave);
  }

  triggerShockwaveAnimation() {
    this.createShockwave();

    this.shockwave.scale.set(1, 1, 1);
    this.shockwave.material.opacity = 0.95;

    // Illuminate environment by flashing point light intensity
    if (this.cursorLight) {
      gsap.to(this.cursorLight, {
        intensity: 28,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
        ease: "power2.out"
      });
    }

    // Play booming sub-bass sweep (100% volume)
    audioEngine.playEndingBoomSound();

    // Expand shockwave mesh ring
    gsap.to(this.shockwave.scale, {
      x: 110,
      y: 110,
      z: 110,
      duration: 3.0,
      ease: "expo.out"
    });

    gsap.to(this.shockwave.material, {
      opacity: 0.0,
      duration: 2.7,
      ease: "power2.out",
      onComplete: () => {
        this.scene.remove(this.shockwave);
        this.shockwave.geometry.dispose();
        this.shockwave = null;
      }
    });

    // Shockwave pushes ambient star particles away
    if (this.environment && this.environment.particles) {
      const pos = this.environment.particles.geometry.attributes.position;
      const count = this.environment.particleCount;

      for (let i = 0; i < count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        const pz = pos.getZ(i);

        const dist = Math.hypot(px, py, pz);
        if (dist < 35) {
          const force = (35 - dist) * 0.5;
          pos.setX(i, px + (px / (dist || 1)) * force);
          pos.setY(i, py + (py / (dist || 1)) * force);
          pos.setZ(i, pz + (pz / (dist || 1)) * force);
        }
      }
      pos.needsUpdate = true;
    }
  }

  resetFromUnity() {
    if (this.hoveredCard && this.orbitCards) {
      this.orbitCards.setHoverState(this.hoveredCard, false);
    }
    this.hoveredCard = null;
    this.selectedCard = null;
    this.mouse.set(-999, -999);
    document.body.style.cursor = 'default';

    this.camera.fov = 45;
    this.camera.updateProjectionMatrix();

    if (this.orbitCards) this.orbitCards.resetFromUnity();

    gsap.to(this.camera.position, {
      x: this.cameraDefaultPos.x,
      y: this.cameraDefaultPos.y,
      z: this.cameraDefaultPos.z,
      duration: 1.8,
      ease: "power3.inOut"
    });

    const dummyCam = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
    dummyCam.position.copy(this.cameraDefaultPos);
    dummyCam.lookAt(0, 0, 0);

    gsap.to(this.camera.rotation, {
      x: dummyCam.rotation.x,
      y: dummyCam.rotation.y,
      z: dummyCam.rotation.z,
      duration: 1.8,
      ease: "power3.inOut"
    });
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    const time = this.clock.getElapsedTime();

    // Idle auto-rotation when no card is selected (only when not in Unity ending mode)
    if (!this.selectedCard && !this.orbitCards.isUnityState) {
      this.targetScrollOffset += 0.0006;
    }

    this.currentScrollOffset += (this.targetScrollOffset - this.currentScrollOffset) * 0.05;

    // Camera subtly follows the orbit layout (parallax sway effect)
    if (!this.selectedCard && !this.orbitCards.isUnityState) {
      const swayX = Math.sin(this.currentScrollOffset * 0.5) * 1.6;
      this.camera.position.x = this.cameraDefaultPos.x + swayX;
      this.camera.lookAt(0, 0, 0);
    }

    // Update 3D components
    if (this.centralSphere) this.centralSphere.update(time);
    if (this.environment) {
      const hoveredPos = this.hoveredCard ? this.hoveredCard.position : null;
      this.environment.update(time, hoveredPos);
    }
    if (this.orbitCards) this.orbitCards.update(time, this.currentScrollOffset);

    // Track Cursor Light position
    if (this.cursorLight && !this.orbitCards.isUnityState && this.mouse.x !== -999) {
      const vector = new THREE.Vector3(this.mouse.x, this.mouse.y, 0.5);
      vector.unproject(this.camera);
      const dir = vector.sub(this.camera.position).normalize();
      const distance = (10 - this.camera.position.z) / dir.z;
      const pos3d = this.camera.position.clone().add(dir.multiplyScalar(distance));
      this.cursorLight.position.copy(pos3d);
    }

    // Raycast hover check if no card is currently selected and not in unity mode
    if (!this.selectedCard && !this.orbitCards.isUnityState && this.orbitCards) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.orbitCards.cardMeshes, false);

      if (intersects.length > 0) {
        const firstHit = intersects[0].object;
        if (this.hoveredCard !== firstHit) {
          if (this.hoveredCard) {
            const oldCard = this.hoveredCard;
            const oldAngle = oldCard.userData.baseAngle + this.currentScrollOffset;
            gsap.to(oldCard.rotation, {
              x: 0,
              y: oldAngle + Math.PI,
              z: 0,
              duration: 0.5,
              ease: "power2.out",
              overwrite: "auto"
            });
            this.orbitCards.setHoverState(oldCard, false);
          }
          this.hoveredCard = firstHit;
          this.orbitCards.setHoverState(this.hoveredCard, true);
          document.body.style.cursor = 'pointer';
          audioEngine.playHoverSound();
        }

        // Apply interactive physical tilt based on intersection coordinates
        const hitPoint = intersects[0].point.clone();
        firstHit.worldToLocal(hitPoint);

        const localX = hitPoint.x / 1.6;
        const localY = hitPoint.y / 2.27;

        gsap.to(firstHit.rotation, {
          x: -localY * 0.45,
          y: firstHit.userData.baseAngle + this.currentScrollOffset + Math.PI + (localX * 0.45),
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto"
        });

      } else if (this.hoveredCard) {
        const card = this.hoveredCard;
        const angle = card.userData.baseAngle + this.currentScrollOffset;
        gsap.to(card.rotation, {
          x: 0,
          y: angle + Math.PI,
          z: 0,
          duration: 0.5,
          ease: "power2.out",
          overwrite: "auto"
        });

        this.orbitCards.setHoverState(this.hoveredCard, false);
        this.hoveredCard = null;
        document.body.style.cursor = 'default';
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}
