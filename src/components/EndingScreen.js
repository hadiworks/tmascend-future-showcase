/**
 * EndingScreen.js
 * Controls the cinematic final ending overlay after cards gather into unity.
 */

import { audioEngine } from '../utils/AudioEngine.js';

export class EndingScreen {
  constructor(onRestart) {
    this.onRestart = onRestart;
    this.overlay = document.getElementById('ending-overlay');
    this.restartBtn = document.getElementById('btn-restart');

    this.bindEvents();
  }

  bindEvents() {
    if (this.restartBtn) {
      this.restartBtn.addEventListener('click', () => {
        audioEngine.playClickSound();
        this.hide();
        if (this.onRestart) this.onRestart();
      });
    }
  }

  show() {
    if (this.overlay) {
      this.overlay.classList.add('active');
    }
  }

  hide() {
    if (this.overlay) {
      this.overlay.classList.remove('active');
    }
  }
}
