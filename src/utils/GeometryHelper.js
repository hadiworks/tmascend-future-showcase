/**
 * GeometryHelper.js
 * Generates dynamic Canvas textures for Apple Liquid Glass 3D Cards.
 */

import * as THREE from 'three';

export class GeometryHelper {
  static drawRoundRect(ctx, x, y, width, height, radius) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, width, height, radius);
      return;
    }
    let r = radius;
    if (typeof r === 'number') {
      r = { tl: r, tr: r, br: r, bl: r };
    }
    ctx.beginPath();
    ctx.moveTo(x + r.tl, y);
    ctx.lineTo(x + width - r.tr, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r.tr);
    ctx.lineTo(x + width, y + height - r.br);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r.br, y + height);
    ctx.lineTo(x + r.bl, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r.bl);
    ctx.lineTo(x, y + r.tl);
    ctx.quadraticCurveTo(x, y, x + r.tl, y);
    ctx.closePath();
  }

  /**
   * Render member card content onto a Canvas texture for high-performance 3D material mapping.
   */
  static createCardTexture(member, index, total) {
    const width = 512;
    const height = 728;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // 1. Base Glass Dynamic Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    bgGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
    bgGrad.addColorStop(1, 'rgba(255, 255, 255, 0.06)');

    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    this.drawRoundRect(ctx, 0, 0, width, height, 40);
    ctx.fill();

    // 2. Glass Reflection Sweep
    const reflGrad = ctx.createLinearGradient(0, 0, width * 0.8, height * 0.4);
    reflGrad.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
    reflGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
    reflGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = reflGrad;
    ctx.beginPath();
    this.drawRoundRect(ctx, 4, 4, width - 8, height * 0.45, 36);
    ctx.fill();

    // 3. Apple-style Thin Glowing Border
    const borderGrad = ctx.createLinearGradient(0, 0, width, height);
    borderGrad.addColorStop(0, 'rgba(110, 168, 255, 0.6)');
    borderGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.15)');
    borderGrad.addColorStop(1, 'rgba(185, 216, 255, 0.4)');
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    this.drawRoundRect(ctx, 2, 2, width - 4, height - 4, 38);
    ctx.stroke();

    // 4. Header Badge / Member Number
    ctx.font = '600 20px "Outfit", "Inter", sans-serif';
    ctx.fillStyle = '#6EA8FF';
    ctx.fillText(`0${index + 1} / 10`, 45, 75);

    // Glowing Dot Accent
    ctx.shadowColor = '#6EA8FF';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#6EA8FF';
    ctx.beginPath();
    ctx.arc(width - 55, 68, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 5. Minimal Geometric Vector Avatar Icon
    const iconCenterX = width / 2;
    const iconCenterY = 210;

    // Outer Glowing Ring
    ctx.strokeStyle = 'rgba(110, 168, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(iconCenterX, iconCenterY, 65, 0, Math.PI * 2);
    ctx.stroke();

    // Inner Futuristic Core
    ctx.fillStyle = 'rgba(110, 168, 255, 0.1)';
    ctx.beginPath();
    ctx.arc(iconCenterX, iconCenterY, 52, 0, Math.PI * 2);
    ctx.fill();

    // Abstract Vision Emblem
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(iconCenterX, iconCenterY, 24, -Math.PI / 3, Math.PI);
    ctx.stroke();

    ctx.fillStyle = '#6EA8FF';
    ctx.beginPath();
    ctx.arc(iconCenterX + 12, iconCenterY - 12, 5, 0, Math.PI * 2);
    ctx.fill();

    // 6. Name
    ctx.font = '700 36px "Outfit", "Inter", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 10;

    const name = member.name.toUpperCase();
    ctx.fillText(name, width / 2, 340);
    ctx.shadowBlur = 0;

    // Divider Line
    const divGrad = ctx.createLinearGradient(70, 0, width - 70, 0);
    divGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    divGrad.addColorStop(0.5, 'rgba(110, 168, 255, 0.4)');
    divGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(70, 370);
    ctx.lineTo(width - 70, 370);
    ctx.stroke();

    // 7. Course Tag
    ctx.font = '500 20px "Inter", sans-serif';
    ctx.fillStyle = '#B7B7B7';
    ctx.textAlign = 'center';
    ctx.fillText(member.course, width / 2, 415);

    // 8. Vision Section Badge
    ctx.fillStyle = 'rgba(110, 168, 255, 0.12)';
    ctx.strokeStyle = 'rgba(110, 168, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    this.drawRoundRect(ctx, 40, 465, width - 80, 140, 20);
    ctx.fill();
    ctx.stroke();

    ctx.font = '600 14px "Inter", sans-serif';
    ctx.fillStyle = '#6EA8FF';
    ctx.fillText('FUTURE VISION', width / 2, 498);

    ctx.font = '600 20px "Outfit", "Inter", sans-serif';
    ctx.fillStyle = '#FFFFFF';

    const words = member.vision.split(' ');
    let line = '';
    let currentY = 535;
    const maxWidth = width - 110;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), width / 2, currentY);
        line = words[i] + ' ';
        currentY += 28;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), width / 2, currentY);

    // 9. Footer Prompt
    ctx.font = '500 15px "Inter", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillText('CLICK TO EXPLORE PROFILE', width / 2, 675);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;

    return texture;
  }

  /**
   * Create a 3D Rounded Rect Mesh for Apple Liquid Glass Card
   */
  static createCardMeshGeometry(width = 3.2, height = 4.55, radius = 0.25) {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;

    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);

    const geometry = new THREE.ShapeGeometry(shape, 32);

    const pos = geometry.attributes.position;
    const uvs = new Float32Array(pos.count * 2);

    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      uvs[i * 2] = (px + width / 2) / width;
      uvs[i * 2 + 1] = (py + height / 2) / height;
    }

    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    return geometry;
  }
}
