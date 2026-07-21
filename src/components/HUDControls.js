/**
 * HUDControls.js
 * Manages the persistent HUD overlay with audio toggle and Unity trigger.
 */

import { audioEngine } from '../utils/AudioEngine.js';

export class HUDControls {
  constructor(onTriggerUnity) {
    this.onTriggerUnity = onTriggerUnity;
    this.audioBtn = document.getElementById('btn-audio');
    this.unityBtn = document.getElementById('btn-unity');

    this.init();
  }

  init() {
    this.updateAudioIcon(audioEngine.isMuted);

    if (this.audioBtn) {
      this.audioBtn.addEventListener('click', () => {
        const isMuted = audioEngine.toggleMute();
        this.updateAudioIcon(isMuted);
      });
    }

    if (this.unityBtn) {
      this.unityBtn.addEventListener('click', () => {
        audioEngine.playClickSound();
        if (this.onTriggerUnity) this.onTriggerUnity();
      });
    }
  }

  updateAudioIcon(isMuted) {
    if (!this.audioBtn) return;
    if (isMuted) {
      this.audioBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="1" y1="1" x2="23" y2="23"></line>
          <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
          <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0a7 7 0 0 1-.11 1.23"></path>
        </svg>
      `;
    } else {
      this.audioBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        </svg>
      `;
    }
  }
}
