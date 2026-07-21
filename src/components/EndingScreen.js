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

      // Hold scene for 6.5 seconds, then fade smoothly to black and return to home
      setTimeout(() => {
        let fadeOutBlack = document.getElementById('fade-out-black');
        if (!fadeOutBlack) {
          fadeOutBlack = document.createElement('div');
          fadeOutBlack.id = 'fade-out-black';
          fadeOutBlack.style.position = 'fixed';
          fadeOutBlack.style.top = '0';
          fadeOutBlack.style.left = '0';
          fadeOutBlack.style.width = '100vw';
          fadeOutBlack.style.height = '100vh';
          fadeOutBlack.style.backgroundColor = '#000000';
          fadeOutBlack.style.zIndex = '3000';
          fadeOutBlack.style.opacity = '0';
          fadeOutBlack.style.pointerEvents = 'none';
          fadeOutBlack.style.transition = 'opacity 1.6s ease-in-out';
          document.body.appendChild(fadeOutBlack);
        }

        // Fade smoothly to black
        fadeOutBlack.style.opacity = '1';
        fadeOutBlack.style.pointerEvents = 'auto';

        // Return to home scene gently under cover of black screen
        setTimeout(() => {
          this.hide();
          if (this.onRestart) this.onRestart();

          // Fade back in from black
          setTimeout(() => {
            if (fadeOutBlack) {
              fadeOutBlack.style.opacity = '0';
              fadeOutBlack.style.pointerEvents = 'none';
            }
          }, 800);

        }, 1800);

      }, 6500);
    }
  }

  hide() {
    if (this.overlay) {
      this.overlay.classList.remove('active');
    }
  }
}
