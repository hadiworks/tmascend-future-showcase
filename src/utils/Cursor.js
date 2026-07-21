/**
 * Cursor.js
 * Controls the Apple-style magnetic custom cursor with specular mapping feedback.
 */

import gsap from 'gsap';

export class Cursor {
  constructor() {
    this.cursor = document.getElementById('custom-cursor');
    this.dot = this.cursor?.querySelector('.cursor-dot');
    this.ring = this.cursor?.querySelector('.cursor-ring');

    this.mouse = { x: 0, y: 0 };
    this.pos = { x: 0, y: 0 };
    this.speed = 0.16;

    this.magneticElements = [];
    this.activeMagnet = null;

    if (this.cursor) {
      this.init();
    }
  }

  init() {
    window.addEventListener('pointermove', this.onPointerMove.bind(this));
    this.scanMagneticElements();

    // Custom requestAnimationFrame loop for smooth trailing ring
    const render = () => {
      this.pos.x += (this.mouse.x - this.pos.x) * this.speed;
      this.pos.y += (this.mouse.y - this.pos.y) * this.speed;

      if (this.cursor && !this.activeMagnet) {
        this.cursor.style.transform = `translate3d(${this.pos.x}px, ${this.pos.y}px, 0)`;
      }

      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);

    // Re-scan when DOM changes
    const observer = new MutationObserver(() => this.scanMagneticElements());
    observer.observe(document.body, { childList: true, subtree: true });
  }

  onPointerMove(e) {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;

    // Send normalized coordinates to window for 3D canvas reaction
    window.normalizedMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    window.normalizedMouseY = -(e.clientY / window.innerHeight) * 2 + 1;

    if (this.activeMagnet) {
      this.applyMagnetEffect(e);
    }
  }

  scanMagneticElements() {
    const targets = document.querySelectorAll('.btn-glass, .hud-btn, .btn-begin');
    this.magneticElements = Array.from(targets);

    this.magneticElements.forEach(el => {
      if (el.dataset.hasMagnet) return;
      el.dataset.hasMagnet = "true";

      el.addEventListener('pointerenter', () => {
        this.activeMagnet = el;
        this.cursor?.classList.add('hovering');
      });

      el.addEventListener('pointerleave', () => {
        if (this.activeMagnet) {
          gsap.to(this.activeMagnet, { x: 0, y: 0, scale: 1, duration: 0.35, ease: "power2.out" });
        }
        this.activeMagnet = null;
        this.cursor?.classList.remove('hovering');
      });
    });
  }

  applyMagnetEffect(e) {
    const el = this.activeMagnet;
    if (!el) return;

    const bound = el.getBoundingClientRect();
    const elX = bound.left + bound.width / 2;
    const elY = bound.top + bound.height / 2;

    const dist = Math.hypot(e.clientX - elX, e.clientY - elY);

    if (dist < 80) {
      // Pull element slightly towards cursor
      const deltaX = (e.clientX - elX) * 0.28;
      const deltaY = (e.clientY - elY) * 0.28;

      gsap.to(el, {
        x: deltaX,
        y: deltaY,
        scale: 1.04,
        duration: 0.2,
        overwrite: "auto"
      });

      // Snap cursor ring directly to element center
      gsap.to(this.cursor, {
        x: elX,
        y: elY,
        duration: 0.2,
        overwrite: "auto"
      });
    } else {
      // Release
      gsap.to(el, { x: 0, y: 0, scale: 1, duration: 0.35, ease: "power2.out" });
      this.activeMagnet = null;
      this.cursor?.classList.remove('hovering');
    }
  }
}
