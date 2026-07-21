/**
 * OrbitCards.js
 * Generates and manages the 10 Apple Liquid Glass member cards orbiting the centerpiece.
 */

import * as THREE from 'three';
import gsap from 'gsap';
import { GeometryHelper } from '../utils/GeometryHelper.js';

export class OrbitCards {
  constructor(scene, members) {
    this.scene = scene;
    this.members = members;
    this.cardsGroup = new THREE.Group();
    this.cardsGroup.name = "OrbitCardsGroup";

    this.cardMeshes = [];
    
    const aspect = window.innerWidth / window.innerHeight;
    this.orbitRadiusX = aspect < 1.0 ? 8.5 : 12.5;
    this.orbitRadiusZ = aspect < 1.0 ? 7.5 : 10.5;

    this.currentOrbitAngle = 0;
    this.isUnityState = false;

    this.init();
  }

  init() {
    const cardGeo = GeometryHelper.createCardMeshGeometry(3.2, 4.55, 0.25);
    const count = this.members.length;

    const aspect = window.innerWidth / window.innerHeight;
    const initialScale = aspect < 0.6 ? 0.72 : aspect < 1.0 ? 0.85 : 1.0;

    this.members.forEach((member, i) => {
      const texture = GeometryHelper.createCardTexture(member, i, count);

      // Card Front Material (Liquid Glass Canvas Texture)
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: texture,
        transparent: true,
        roughness: 0.15,
        metalness: 0.1,
        transmission: 0.25,
        opacity: 0.98,
        reflectivity: 0.8,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        side: THREE.FrontSide
      });

      // Card Back Material (Frosted Glass with ASCEND Monogram)
      const backMat = new THREE.MeshPhysicalMaterial({
        color: 0x0C1929,
        emissive: 0x6EA8FF,
        emissiveIntensity: 0.1,
        roughness: 0.3,
        metalness: 0.5,
        transparent: true,
        opacity: 0.9,
        side: THREE.BackSide
      });

      const cardMesh = new THREE.Mesh(cardGeo, frontMat);

      // Back Face Plate
      const backMesh = new THREE.Mesh(cardGeo, backMat);
      backMesh.rotation.y = Math.PI;
      backMesh.position.z = -0.01;
      cardMesh.add(backMesh);

      // Glowing Node Core Sphere attached to card top
      const nodeGeo = new THREE.SphereGeometry(0.25, 16, 16);
      const nodeMat = new THREE.MeshBasicMaterial({
        color: 0x6EA8FF,
        transparent: true,
        opacity: 0.0
      });
      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
      nodeMesh.position.set(0, 2.4, 0.05);
      nodeMesh.name = "nodeCore";
      cardMesh.add(nodeMesh);

      cardMesh.scale.set(initialScale, initialScale, initialScale);

      // Initial Angle in Orbit
      const angle = (i / count) * Math.PI * 2;
      cardMesh.userData = {
        member,
        index: i,
        baseAngle: angle,
        floatOffset: Math.random() * Math.PI * 2,
        isHovered: false,
        isSelected: false,
        originalScale: new THREE.Vector3(initialScale, initialScale, initialScale)
      };

      this.updateCardPosition(cardMesh, angle, 0);
      this.cardMeshes.push(cardMesh);
      this.cardsGroup.add(cardMesh);
    });

    this.scene.add(this.cardsGroup);
  }

  updateCardPosition(cardMesh, angle, time) {
    if (this.isUnityState || cardMesh.userData.isSelected) return;

    const floatY = Math.sin(time * 1.5 + cardMesh.userData.floatOffset) * 0.4;
    const x = Math.cos(angle) * this.orbitRadiusX;
    const z = Math.sin(angle) * this.orbitRadiusZ;

    cardMesh.position.set(x, floatY, z);

    // Look towards center or camera with slight tilt
    cardMesh.lookAt(0, floatY * 0.5, 0);
    cardMesh.rotation.y += Math.PI;
  }

  update(time, scrollAngleOffset = 0) {
    if (this.isUnityState) {
      // Subtle hovering in Unity node formation
      this.cardMeshes.forEach((cardMesh, i) => {
        const hoverY = Math.sin(time * 2.0 + i) * 0.15;
        cardMesh.position.y += hoverY * 0.02;
      });

      // Update laser beam endpoints as cards move
      if (this.lasers) {
        this.lasers.forEach(line => {
          const card = line.userData.cardMesh;
          const posAttr = line.geometry.attributes.position;
          posAttr.setXYZ(1, card.position.x, card.position.y, card.position.z);
          posAttr.needsUpdate = true;
        });
      }
      return;
    }

    this.currentOrbitAngle = scrollAngleOffset;

    this.cardMeshes.forEach((cardMesh, i) => {
      if (cardMesh.userData.isSelected) return;

      const angle = cardMesh.userData.baseAngle + this.currentOrbitAngle;
      this.updateCardPosition(cardMesh, angle, time);

      // Hover tilt modulation
      if (cardMesh.userData.isHovered) {
        const tiltX = Math.sin(time * 4) * 0.08;
        const tiltZ = Math.cos(time * 4) * 0.08;
        cardMesh.rotation.x += tiltX;
        cardMesh.rotation.z += tiltZ;
      }

      // Rotate hologram if it exists
      const holo = cardMesh.getObjectByName("hologram");
      if (holo) {
        holo.rotation.y = time * 0.9;
        const shieldRing = holo.getObjectByName("shieldRing");
        if (shieldRing) shieldRing.rotation.z = -time * 1.8;
        const cubeGroup = holo.getObjectByName("cubeGroup");
        if (cubeGroup) cubeGroup.rotation.x = time * 0.7;
      }
    });
  }

  setHoverState(cardMesh, isHovered) {
    if (!cardMesh || cardMesh.userData.isSelected) return;
    cardMesh.userData.isHovered = isHovered;

    gsap.to(cardMesh.scale, {
      x: isHovered ? 1.12 : 1.0,
      y: isHovered ? 1.12 : 1.0,
      z: isHovered ? 1.12 : 1.0,
      duration: 0.4,
      ease: "power2.out"
    });

    if (cardMesh.material) {
      gsap.to(cardMesh.material, {
        emissiveIntensity: isHovered ? 0.35 : 0.0,
        duration: 0.4
      });
    }
  }

  /**
   * Laser Energy Beam Generators
   */
  createLasers() {
    this.destroyLasers();
    this.lasers = [];

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x6EA8FF,
      transparent: true,
      opacity: 0.0
    });

    this.cardMeshes.forEach(card => {
      const points = [];
      points.push(new THREE.Vector3(0, 0, 0));
      points.push(card.position.clone());

      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geo, lineMat);
      line.userData = { cardMesh: card };

      this.lasers.push(line);
      this.cardsGroup.add(line);

      gsap.to(line.material, {
        opacity: 0.65,
        duration: 1.4,
        ease: "power2.out"
      });
    });
  }

  destroyLasers() {
    if (this.lasers) {
      this.lasers.forEach(line => {
        if (line.material) {
          gsap.to(line.material, {
            opacity: 0.0,
            duration: 0.6,
            onComplete: () => {
              this.cardsGroup.remove(line);
              if (line.geometry) line.geometry.dispose();
            }
          });
        }
      });
      this.lasers = null;
    }
  }

  /**
   * Procedural Holographic Projection Generators
   */
  createHologram(member) {
    const group = new THREE.Group();
    group.name = "hologram";
    group.position.set(0, 2.6, 0.15); // Projected above the Liquid Glass card
    group.scale.set(0.001, 0.001, 0.001);

    const course = member.course.toLowerCase();
    const vision = member.vision.toLowerCase();

    if (course.includes('ai') || course.includes('ml') || vision.includes('machine learning')) {
      // AI / Machine Learning: Procedural 3D Neural Net
      const nodeCount = 8;
      const nodes = [];
      const nodeMat = new THREE.MeshBasicMaterial({ color: 0x6EA8FF, transparent: true, opacity: 0.9 });
      const nodeGeo = new THREE.SphereGeometry(0.1, 8, 8);

      for (let i = 0; i < nodeCount; i++) {
        const mesh = new THREE.Mesh(nodeGeo, nodeMat);
        mesh.position.set(
          (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 0.7
        );
        group.add(mesh);
        nodes.push(mesh.position);
      }

      // Create connecting lines
      const linePositions = [];
      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          if (Math.random() > 0.4) {
            linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z);
            linePositions.push(nodes[j].x, nodes[j].y, nodes[j].z);
          }
        }
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      const lineMat = new THREE.LineBasicMaterial({ color: 0xB9D8FF, transparent: true, opacity: 0.5 });
      const lines = new THREE.LineSegments(lineGeo, lineMat);
      group.add(lines);

    } else if (course.includes('cyber') || vision.includes('security')) {
      // Cyber Security: Energy Vector Shield
      const shieldGeo = new THREE.SphereGeometry(0.8, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      const shieldMat = new THREE.MeshBasicMaterial({
        color: 0x6EA8FF,
        wireframe: true,
        transparent: true,
        opacity: 0.6
      });
      const shield = new THREE.Mesh(shieldGeo, shieldMat);
      shield.rotation.x = Math.PI / 2;
      group.add(shield);

      const ringGeo = new THREE.TorusGeometry(0.85, 0.02, 8, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xB9D8FF, transparent: true, opacity: 0.85 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.name = "shieldRing";
      group.add(ring);

    } else if (vision.includes('startup') || vision.includes('entrepreneur') || course.includes('logistics')) {
      // Startup & Logistics: Soaring Rocket / Stellar Path Constellation
      const starCount = 6;
      const stars = [];
      const starGeo = new THREE.SphereGeometry(0.08, 8, 8);
      const starMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.95 });

      for (let i = 0; i < starCount; i++) {
        const star = new THREE.Mesh(starGeo, starMat);
        const angle = (i / starCount) * Math.PI * 2;
        star.position.set(
          Math.cos(angle) * 0.7,
          Math.sin(angle) * 0.7 + (Math.random() - 0.5) * 0.3,
          (Math.random() - 0.5) * 0.25
        );
        group.add(star);
        stars.push(star.position);
      }

      const linePositions = [];
      for (let i = 0; i < starCount; i++) {
        const next = (i + 1) % starCount;
        linePositions.push(stars[i].x, stars[i].y, stars[i].z);
        linePositions.push(stars[next].x, stars[next].y, stars[next].z);
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      const lineMat = new THREE.LineBasicMaterial({ color: 0x6EA8FF, transparent: true, opacity: 0.5 });
      const lines = new THREE.LineSegments(lineGeo, lineMat);
      group.add(lines);

    } else {
      // Software Developer / BCA: Rotating Code Cube
      const cubeGroup = new THREE.Group();
      cubeGroup.name = "cubeGroup";
      const boxGeo = new THREE.BoxGeometry(0.6, 0.6, 0.6);
      const boxMat = new THREE.MeshBasicMaterial({
        color: 0x6EA8FF,
        wireframe: true,
        transparent: true,
        opacity: 0.7
      });
      const box = new THREE.Mesh(boxGeo, boxMat);
      cubeGroup.add(box);

      const orbitGeo = new THREE.BufferGeometry();
      const orbitPositions = [];
      for (let i = 0; i < 15; i++) {
        orbitPositions.push(
          (Math.random() - 0.5) * 1.6,
          (Math.random() - 0.5) * 1.6,
          (Math.random() - 0.5) * 1.6
        );
      }
      orbitGeo.setAttribute('position', new THREE.Float32BufferAttribute(orbitPositions, 3));
      const pointMat = new THREE.PointsMaterial({ color: 0xB9D8FF, size: 0.08, transparent: true, opacity: 0.8 });
      const points = new THREE.Points(orbitGeo, pointMat);
      cubeGroup.add(points);
      group.add(cubeGroup);
    }

    return group;
  }

  addHologram(cardMesh) {
    const oldHolo = cardMesh.getObjectByName("hologram");
    if (oldHolo) cardMesh.remove(oldHolo);

    const holo = this.createHologram(cardMesh.userData.member);
    cardMesh.add(holo);

    gsap.to(holo.scale, {
      x: 1.0,
      y: 1.0,
      z: 1.0,
      duration: 1.0,
      ease: "elastic.out(1, 0.75)"
    });
  }

  removeHologram(cardMesh) {
    const holo = cardMesh.getObjectByName("hologram");
    if (holo) {
      gsap.to(holo.scale, {
        x: 0.001,
        y: 0.001,
        z: 0.001,
        duration: 0.35,
        ease: "power2.in",
        onComplete: () => {
          cardMesh.remove(holo);
        }
      });
    }
  }

  /**
   * Booming Ascent Transition: Cards burst upward/outward into a floating 3D node formation
   */
  triggerUnityFormation(callback) {
    this.isUnityState = true;
    const count = this.cardMeshes.length;

    // Create glowing laser energy beams connecting cards to center
    this.createLasers();

    const nodePositions = [
      { x: -15, y: 7, z: -2, rotY: 0.3 },   // A
      { x: -11, y: 11, z: 2, rotY: 0.2 },   // S
      { x: -7,  y: 8,  z: -1, rotY: 0.1 },   // C
      { x: -3,  y: 12, z: 3, rotY: 0.0 },   // E
      { x: 1,   y: 9,  z: -2, rotY: -0.1 },  // N
      { x: 5,   y: 13, z: 2, rotY: -0.2 },  // D
      { x: 9,   y: 8,  z: -1, rotY: -0.3 },  // Node Star 1
      { x: 13,  y: 11, z: 1, rotY: -0.4 },  // Node Star 2
      { x: -8,  y: 14, z: -4, rotY: 0.15 },  // High Ascent Node 1
      { x: 8,   y: 15, z: -4, rotY: -0.15 }  // High Ascent Node 2
    ];

    this.cardMeshes.forEach((cardMesh, i) => {
      cardMesh.userData.isSelected = false;
      cardMesh.userData.isHovered = false;

      const target = nodePositions[i % nodePositions.length];

      // 1. Initial explosive punch down/out
      gsap.to(cardMesh.position, {
        x: cardMesh.position.x * 1.3,
        y: cardMesh.position.y - 3,
        z: cardMesh.position.z * 1.3,
        duration: 0.35,
        ease: "power2.in",
        onComplete: () => {
          // 2. Booming ascent to floating node coordinates
          gsap.to(cardMesh.position, {
            x: target.x,
            y: target.y,
            z: target.z,
            duration: 1.6,
            delay: i * 0.04,
            ease: "expo.out"
          });

          gsap.to(cardMesh.rotation, {
            x: -0.1,
            y: target.rotY,
            z: Math.sin(i) * 0.15,
            duration: 1.6,
            delay: i * 0.04,
            ease: "expo.out",
            onComplete: () => {
              if (i === count - 1 && callback) callback();
            }
          });

          // Light up node core
          const nodeMesh = cardMesh.getObjectByName("nodeCore");
          if (nodeMesh && nodeMesh.material) {
            gsap.to(nodeMesh.material, {
              opacity: 0.9,
              duration: 1.0
            });
          }
        }
      });
    });
  }

  resetFromUnity() {
    this.isUnityState = false;
    this.destroyLasers();

    this.cardMeshes.forEach((cardMesh, i) => {
      cardMesh.userData.isSelected = false;
      cardMesh.userData.isHovered = false;
      cardMesh.scale.set(1, 1, 1);

      if (cardMesh.material) {
        cardMesh.material.emissiveIntensity = 0.0;
      }

      const nodeMesh = cardMesh.getObjectByName("nodeCore");
      if (nodeMesh && nodeMesh.material) {
        gsap.to(nodeMesh.material, {
          opacity: 0.0,
          duration: 0.5
        });
      }

      const angle = cardMesh.userData.baseAngle + this.currentOrbitAngle;
      const x = Math.cos(angle) * this.orbitRadiusX;
      const z = Math.sin(angle) * this.orbitRadiusZ;

      gsap.to(cardMesh.position, {
        x: x,
        y: 0,
        z: z,
        duration: 1.8,
        ease: "power3.out"
      });

      gsap.to(cardMesh.rotation, {
        x: 0,
        y: angle + Math.PI / 2,
        z: 0,
        duration: 1.8,
        ease: "power3.out"
      });
    });
  }

  resize() {
    const aspect = window.innerWidth / window.innerHeight;
    const targetScale = aspect < 0.6 ? 0.72 : aspect < 1.0 ? 0.85 : 1.0;
    this.orbitRadiusX = aspect < 1.0 ? 8.5 : 12.5;
    this.orbitRadiusZ = aspect < 1.0 ? 7.5 : 10.5;

    this.cardMeshes.forEach(cardMesh => {
      if (!cardMesh.userData.isSelected) {
        cardMesh.scale.set(targetScale, targetScale, targetScale);
      }
      cardMesh.userData.originalScale.set(targetScale, targetScale, targetScale);
    });
  }
}
