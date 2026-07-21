/**
 * WorldEnvironment.js
 * 3D Ambient Environment & Atmosphere generator.
 * Features: Ambient particles, digital horizon grid, volumetric lighting, energy waves.
 */

import * as THREE from 'three';

export class WorldEnvironment {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.particleCount = options.particleCount || 1500;

    this.group = new THREE.Group();
    this.group.name = "WorldEnvironmentGroup";

    this.initParticles();
    this.initDigitalGrid();
    this.initVolumetricLight();
    this.initEnergyWaves();

    this.scene.add(this.group);
  }

  initParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);
    const scales = new Float32Array(this.particleCount);

    for (let i = 0; i < this.particleCount; i++) {
      const radius = 10 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      scales[i] = Math.random() * 0.8 + 0.2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    // Custom Particle Shader Material for soft glowing spheres
    const material = new THREE.PointsMaterial({
      color: 0x90C2FF,
      size: 0.22,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.particles = new THREE.Points(geometry, material);
    this.group.add(this.particles);
  }

  initDigitalGrid() {
    const size = 120;
    const divisions = 60;
    const gridHelper = new THREE.GridHelper(size, divisions, 0x6EA8FF, 0x1A2942);
    gridHelper.position.y = -14;

    // Fade grid material gradually toward edge
    if (gridHelper.material) {
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.18;
    }

    this.grid = gridHelper;
    this.group.add(gridHelper);
  }

  initVolumetricLight() {
    // Light Beam Cone
    const coneGeo = new THREE.ConeGeometry(8, 30, 32, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x6EA8FF,
      transparent: true,
      opacity: 0.04,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.volumetricCone = new THREE.Mesh(coneGeo, coneMat);
    this.volumetricCone.position.set(0, 8, 0);
    this.volumetricCone.rotation.x = Math.PI;
    this.group.add(this.volumetricCone);
  }

  initEnergyWaves() {
    const waveGeo = new THREE.PlaneGeometry(80, 80, 32, 32);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0x6EA8FF,
      wireframe: true,
      transparent: true,
      opacity: 0.05
    });

    this.wavePlane = new THREE.Mesh(waveGeo, waveMat);
    this.wavePlane.rotation.x = -Math.PI / 2;
    this.wavePlane.position.y = -13.9;
    this.group.add(this.wavePlane);
  }

  update(time, hoveredCardPos = null) {
    if (this.particles) {
      this.particles.rotation.y = time * 0.012;

      const pos = this.particles.geometry.attributes.position;
      
      // Vector distance particle deflection based on hovered card position
      if (hoveredCardPos) {
        for (let i = 0; i < this.particleCount; i++) {
          const px = pos.getX(i);
          const py = pos.getY(i);
          const pz = pos.getZ(i);

          const dx = px - hoveredCardPos.x;
          const dy = py - hoveredCardPos.y;
          const dz = pz - hoveredCardPos.z;
          const dist = Math.hypot(dx, dy, dz);

          if (dist < 6.0) {
            // Apply slight push-away force vector
            const force = (6.0 - dist) * 0.015;
            pos.setX(i, px + dx * force);
            pos.setY(i, py + dy * force);
            pos.setZ(i, pz + dz * force);
          }
        }
        pos.needsUpdate = true;
      }
    }
    if (this.volumetricCone) {
      this.volumetricCone.rotation.y = time * 0.03;
    }
    if (this.wavePlane) {
      const pos = this.wavePlane.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i);
        const v = pos.getY(i);
        const z = Math.sin(u * 0.15 + time * 1.5) * Math.cos(v * 0.15 + time * 1.2) * 0.4;
        pos.setZ(i, z);
      }
      pos.needsUpdate = true;
    }
  }
}
