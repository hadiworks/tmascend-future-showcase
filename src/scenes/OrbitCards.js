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
    this.orbitRadiusX = 12.5;
    this.orbitRadiusZ = 10.5;
    this.currentOrbitAngle = 0;
    this.isUnityState = false;

    this.init();
  }

  init() {
    const cardGeo = GeometryHelper.createCardMeshGeometry(3.2, 4.55, 0.25);
    const count = this.members.length;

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

      // Initial Angle in Orbit
      const angle = (i / count) * Math.PI * 2;
      cardMesh.userData = {
        member,
        index: i,
        baseAngle: angle,
        floatOffset: Math.random() * Math.PI * 2,
        isHovered: false,
        isSelected: false,
        originalScale: new THREE.Vector3(1, 1, 1)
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
   * Booming Ascent Transition: Cards burst upward/outward into a floating 3D node formation
   */
  triggerUnityFormation(callback) {
    this.isUnityState = true;
    const count = this.cardMeshes.length;

    // Node target positions forming an explosive ascending 3D arch ("ASCEND")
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
}
