/**
 * Loader.js
 * Controls the opening cinematic intro animation and status text sequence.
 */

import { audioEngine } from '../utils/AudioEngine.js';

export class Loader {
  constructor(onStart) {
    this.onStart = onStart;
    this.element = document.getElementById('opening-loader');
    this.statusElem = document.getElementById('loader-status');
    this.titleElem = document.getElementById('loader-title');
    this.subElem = document.getElementById('loader-subtitle');
    this.beginBtn = document.getElementById('btn-begin');

    this.initSequence();
  }

  initSequence() {
    // Step 1: Initializing
    setTimeout(() => {
      if (this.statusElem) this.statusElem.textContent = "Initializing ASCEND...";
    }, 400);

    // Step 2: Loading Team Vision
    setTimeout(() => {
      if (this.statusElem) this.statusElem.textContent = "Loading Team Vision...";
    }, 1400);

    // Step 3: Title Reveal & Begin Button
    setTimeout(() => {
      if (this.statusElem) this.statusElem.style.opacity = '0';
      if (this.titleElem) this.titleElem.classList.add('show');
      if (this.subElem) this.subElem.classList.add('show');
      if (this.beginBtn) this.beginBtn.classList.add('show');
    }, 2400);

    if (this.beginBtn) {
      this.beginBtn.addEventListener('click', () => {
        audioEngine.init();
        audioEngine.playClickSound();

        this.element.classList.add('fade-out');
        setTimeout(() => {
          this.element.style.display = 'none';
          if (this.onStart) this.onStart();
        }, 1200);
      });
    }
  }
}
