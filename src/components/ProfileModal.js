/**
 * ProfileModal.js
 * Renders the Apple Liquid Glass profile modal panel when a member card is selected.
 */

import gsap from 'gsap';
import { audioEngine } from '../utils/AudioEngine.js';

export class ProfileModal {
  constructor(onClose) {
    this.onClose = onClose;
    this.modal = document.getElementById('profile-modal');
    this.nameElem = document.getElementById('profile-name');
    this.courseElem = document.getElementById('profile-course');
    this.visionElem = document.getElementById('profile-vision');
    this.actionsContainer = document.getElementById('profile-actions');
    this.mobileBackBtn = document.getElementById('mobile-floating-back');

    this.bindEvents();
  }

  bindEvents() {
    // Close on escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal.classList.contains('active')) {
        this.close();
      }
    });

    // Mobile floating back button action
    if (this.mobileBackBtn) {
      this.mobileBackBtn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
      this.mobileBackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        audioEngine.playClickSound();

        // Tap scale feedback spring animation
        gsap.to(this.mobileBackBtn, {
          scale: 0.85,
          duration: 0.1,
          yoyo: true,
          repeat: 1,
          ease: "power2.inOut",
          onComplete: () => {
            this.close();
          }
        });
      });
    }

    // Prevent background canvas clicks when clicking inside modal
    if (this.modal) {
      this.modal.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
    }
  }

  show(member) {
    if (!member) return;

    this.nameElem.textContent = member.name;
    this.courseElem.textContent = member.course;
    this.visionElem.textContent = `"${member.vision}"`;

    this.actionsContainer.innerHTML = '';

    // LinkedIn Button
    const linkedinUrl = member.linkedin || 'https://linkedin.com';
    const liBtn = document.createElement('a');
    liBtn.className = 'btn-glass';
    liBtn.href = linkedinUrl;
    liBtn.target = '_blank';
    liBtn.rel = 'noopener noreferrer';
    liBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
        <rect x="2" y="9" width="4" height="12"></rect>
        <circle cx="4" cy="4" r="2"></circle>
      </svg>
      <span>LinkedIn</span>
    `;
    this.attachButtonHandlers(liBtn, linkedinUrl);
    this.actionsContainer.appendChild(liBtn);

    // GitHub Button
    const githubUrl = member.github || 'https://github.com';
    const ghBtn = document.createElement('a');
    ghBtn.className = 'btn-glass';
    ghBtn.href = githubUrl;
    ghBtn.target = '_blank';
    ghBtn.rel = 'noopener noreferrer';
    ghBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
      </svg>
      <span>GitHub</span>
    `;
    this.attachButtonHandlers(ghBtn, githubUrl);
    this.actionsContainer.appendChild(ghBtn);

    // WhatsApp Button
    if (member.whatsapp) {
      const waBtn = document.createElement('a');
      waBtn.className = 'btn-glass';
      waBtn.href = member.whatsapp;
      waBtn.target = '_blank';
      waBtn.rel = 'noopener noreferrer';
      waBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>
        <span>WhatsApp</span>
      `;
      this.attachButtonHandlers(waBtn, member.whatsapp);
      this.actionsContainer.appendChild(waBtn);
    }

    // Back Button
    const backBtn = document.createElement('button');
    backBtn.className = 'btn-glass btn-back';
    backBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
      </svg>
      <span>Back to Orbit</span>
    `;
    backBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    backBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
    this.actionsContainer.appendChild(backBtn);

    this.modal.classList.add('active');
  }

  attachButtonHandlers(btn, url) {
    btn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audioEngine.playClickSound();

      // Ensure window.open executes cleanly if default link event is blocked
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    });
  }

  close() {
    audioEngine.playClickSound();
    this.modal.classList.remove('active');
    if (this.onClose) this.onClose();
  }
}
