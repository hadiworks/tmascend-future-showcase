/**
 * DeviceDetect.js
 * Evaluates hardware performance capabilities to optimize Three.js render settings.
 */

export class DeviceDetect {
  static getSettings() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 768;
    const isTablet = !isMobile && (window.innerWidth < 1024 || (navigator.maxTouchPoints && navigator.maxTouchPoints > 1));
    const devicePixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    return {
      isMobile,
      isTablet,
      devicePixelRatio,
      particleCount: isMobile ? 400 : isTablet ? 800 : 1600,
      enableBloom: !isMobile,
      cardCanvasResolution: isMobile ? { width: 512, height: 728 } : { width: 1024, height: 1456 },
    };
  }
}
