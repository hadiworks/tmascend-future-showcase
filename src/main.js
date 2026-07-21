/**
 * main.js
 * Application Entry Point.
 * Dynamically loads member JSON data and connects 3D scene modules with UI overlays.
 */

import memberData from './data/members.json';
import { MainScene } from './scenes/MainScene.js';
import { Loader } from './components/Loader.js';
import { ProfileModal } from './components/ProfileModal.js';
import { HUDControls } from './components/HUDControls.js';
import { EndingScreen } from './components/EndingScreen.js';
import { Cursor } from './utils/Cursor.js';

class AscendApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.members = memberData;

    this.exploredCount = 0;
    this.exploredMembers = new Set();
    this.unityTimeout = null;

    // Initialize custom cursor
    this.cursor = new Cursor();

    this.init();
  }

  init() {
    // 1. Profile Modal
    this.profileModal = new ProfileModal(() => {
      if (this.mainScene) this.mainScene.deselectCard();
    });

    // 2. Ending Screen & Restart Callback
    this.endingScreen = new EndingScreen(() => {
      this.handleRestart();
    });

    // 3. Main 3D Scene
    this.mainScene = new MainScene(
      this.container,
      this.members,
      (member) => this.handleSelectMember(member),
      () => this.handleDeselectMember()
    );

    // 4. HUD Controls
    this.hudControls = new HUDControls(() => this.triggerUnitySequence());

    // 5. Opening Loader
    this.loader = new Loader(() => {
      console.log("ASCEND 3D Experience Initialized.");
    });
  }

  handleSelectMember(member) {
    if (member) {
      this.exploredMembers.add(member.name);
      this.profileModal.show(member);

      // If all 10 members have been explored, auto offer unity ending after delay
      if (this.exploredMembers.size >= this.members.length && !this.unityTimeout) {
        this.unityTimeout = setTimeout(() => {
          this.triggerUnitySequence();
        }, 12000);
      }
    }
  }

  handleDeselectMember() {
    // Return to 3D orbit view
  }

  triggerUnitySequence() {
    if (this.unityTimeout) {
      clearTimeout(this.unityTimeout);
      this.unityTimeout = null;
    }

    if (this.profileModal) {
      this.profileModal.close();
    }

    if (this.mainScene) {
      this.mainScene.triggerUnityMode(() => {
        if (this.endingScreen) {
          this.endingScreen.show();
        }
      });
    }
  }

  handleRestart() {
    if (this.unityTimeout) {
      clearTimeout(this.unityTimeout);
      this.unityTimeout = null;
    }

    // Ensure modal is closed and tracking state reset
    if (this.profileModal) {
      this.profileModal.close();
    }
    this.exploredMembers.clear();

    if (this.mainScene) {
      this.mainScene.resetFromUnity();
    }
  }
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  new AscendApp();
});
