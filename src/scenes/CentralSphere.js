/**
 * CentralSphere.js
 * 3D Central Vision Sphere representing collective team ambition.
 * Features: Core glowing sphere, outer liquid glass shell, and 3 counter-rotating energy rings.
 */

import * as THREE from 'three';

export class CentralSphere {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = "CentralSphereGroup";

    this.rings = [];
    this.init();
  }

  init() {
    // 1. Inner Core Glowing Orb
    const coreGeo = new THREE.SphereGeometry(1.6, 64, 64);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x6EA8FF,
      emissive: 0x4B85FF,
      emissiveIntensity: 1.8,
      roughness: 0.1,
      metalness: 0.8,
    });
    this.coreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.group.add(this.coreMesh);

    // 2. Outer Liquid Glass Aura Shell
    const shellGeo = new THREE.SphereGeometry(2.1, 64, 64);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0xB9D8FF,
      transmission: 0.9,
      opacity: 1.0,
      transparent: true,
      roughness: 0.15,
      metalness: 0.1,
      ior: 1.4,
      thickness: 1.2,
      specularColor: new THREE.Color(0xFFFFFF),
      specularIntensity: 1.0,
    });
    this.shellMesh = new THREE.Mesh(shellGeo, shellMat);
    this.group.add(this.shellMesh);

    // 3. Point Light from Centerpiece
    this.pointLight = new THREE.PointLight(0x6EA8FF, 8, 35);
    this.pointLight.position.set(0, 0, 0);
    this.group.add(this.pointLight);

    // 4. Three Counter-Rotating Energy Rings
    const ringConfigs = [
      { radius: 3.2, tube: 0.03, rotX: Math.PI / 3, rotY: 0, color: 0x6EA8FF, speed: 0.008 },
      { radius: 4.1, tube: 0.025, rotX: -Math.PI / 4, rotY: Math.PI / 6, color: 0xB9D8FF, speed: -0.012 },
      { radius: 5.0, tube: 0.02, rotX: Math.PI / 6, rotY: -Math.PI / 3, color: 0x90C2FF, speed: 0.006 }
    ];

    ringConfigs.forEach(cfg => {
      const ringGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 32, 128);
      const ringMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 2.2,
        roughness: 0.2,
        metalness: 0.9,
        transparent: true,
        opacity: 0.85
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = cfg.rotX;
      ringMesh.rotation.y = cfg.rotY;
      ringMesh.userData = { speed: cfg.speed };

      this.rings.push(ringMesh);
      this.group.add(ringMesh);
    });

    this.scene.add(this.group);
  }

  update(time) {
    // Breathing Glow & Pulse
    const pulse = 1.0 + Math.sin(time * 1.5) * 0.05;
    this.coreMesh.scale.set(pulse, pulse, pulse);

    const shellPulse = 1.0 + Math.cos(time * 1.2) * 0.03;
    this.shellMesh.scale.set(shellPulse, shellPulse, shellPulse);
    this.shellMesh.rotation.y = time * 0.15;
    this.shellMesh.rotation.x = time * 0.08;

    // Rotate energy rings
    this.rings.forEach((ring, idx) => {
      ring.rotation.z += ring.userData.speed;
      ring.rotation.y += ring.userData.speed * 0.5;
    });
  }
}
