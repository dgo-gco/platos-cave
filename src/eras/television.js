import * as THREE from 'three';
import { mesh } from '../core/scene.js';

function createBroadcast() {
  const canvas = document.createElement('canvas');
  canvas.width = 352;
  canvas.height = 264;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const bars = ['#d3cba4', '#b9aa50', '#62aaa9', '#70a672', '#a16e9d', '#a75250', '#535e99'];
  let lastFrame = -1;

  function draw(time) {
    const frame = Math.floor(time * 15);
    if (frame === lastFrame) return;
    lastFrame = frame;
    const phase = frame % 270;
    ctx.fillStyle = '#111d25';
    ctx.fillRect(0, 0, 352, 264);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(5, 5, 342, 254, 24);
    ctx.clip();

    if (phase >= 240) {
      bars.forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(i * 51, 0, 51, 203);
      });
      ctx.fillStyle = '#202534';
      ctx.fillRect(0, 203, 352, 61);
      ctx.fillStyle = '#e0ead9';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('STATION 03', 119, 234);
    } else {
      ctx.fillStyle = '#50778b';
      ctx.fillRect(0, 0, 352, 264);
      ctx.fillStyle = '#648e9d';
      for (let x = 25; x < 352; x += 38) ctx.fillRect(x, 0, 2, 188);
      for (let y = 24; y < 188; y += 27) ctx.fillRect(0, y, 352, 2);
      ctx.fillStyle = '#87a8a7';
      ctx.beginPath();
      ctx.arc(251, 88, 55, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#547888';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(251, 88, 25, 55, 0, 0, Math.PI * 2);
      ctx.moveTo(196, 88);
      ctx.lineTo(306, 88);
      ctx.stroke();

      ctx.fillStyle = '#243746';
      ctx.beginPath();
      ctx.moveTo(48, 204);
      ctx.quadraticCurveTo(58, 153, 113, 149);
      ctx.quadraticCurveTo(172, 146, 188, 204);
      ctx.fill();
      ctx.fillStyle = '#bda68b';
      ctx.beginPath();
      ctx.ellipse(116, 117, 29, 37, -.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#384955';
      ctx.beginPath();
      ctx.ellipse(112, 94, 29, 18, -.35, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dfd6ba';
      ctx.beginPath();
      ctx.moveTo(99, 154);
      ctx.lineTo(119, 181);
      ctx.lineTo(135, 153);
      ctx.fill();
      ctx.fillStyle = '#574944';
      ctx.fillRect(109, 133, 16, 2 + Math.floor(2 * (1 + Math.sin(frame * 1.4))));

      ctx.fillStyle = '#2c4657';
      ctx.fillRect(0, 187, 352, 77);
      ctx.fillStyle = '#e4e6d5';
      ctx.font = 'bold 23px monospace';
      ctx.fillText('EVENING NEWS', 26, 219);
      ctx.font = '13px monospace';
      ctx.fillText('NETWORK BROADCAST', 27, 242);
      ctx.fillStyle = '#a84844';
      ctx.fillRect(274, 24, 55, 23);
      ctx.fillStyle = '#fff0d6';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('LIVE', 284, 40);
    }

    ctx.fillStyle = '#14232a32';
    for (let y = 0; y < 264; y += 4) ctx.fillRect(0, y, 352, 1);
    ctx.fillStyle = '#d7e8eb17';
    ctx.fillRect(0, (frame * 3) % 264, 352, 5);
    ctx.restore();
    texture.needsUpdate = true;
  }
  return { texture, draw };
}

export function buildTelevision(scene) {
  const { texture, draw } = createBroadcast();
  const television = new THREE.Group();
  scene.add(television);
  television.position.set(-.77, 0, -4.34);
  television.rotation.y = .08;

  const cabinet = new THREE.MeshStandardMaterial({
    color: 0x594030, emissive: 0x281a14, roughness: .8, transparent: true
  });
  const trim = new THREE.MeshStandardMaterial({
    color: 0x887962, emissive: 0x24231a, roughness: .61, transparent: true
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x202830, emissive: 0x13181c, roughness: .76, transparent: true
  });
  const glass = new THREE.MeshBasicMaterial({
    map: texture, transparent: true, toneMapped: false,
  });
  const box = new THREE.BoxGeometry(1, 1, 1);
  function block(material, x, y, z, width, height, depth) {
    mesh(television, box, material, x, y, z).scale.set(width, height, depth);
  }

  block(cabinet, 0, 2.44, 0, 5.24, 3.09, .88);
  block(trim, -.49, 2.44, .47, 3.98, 2.87, .12);
  mesh(television, new THREE.PlaneGeometry(3.79, 2.72), glass, -.49, 2.44, .54);

  const dial = new THREE.CylinderGeometry(.203, .22, .13, 14);
  for (const y of [2.93, 3.49]) {
    mesh(television, dial, trim, 2.0, y, .52).rotation.x = Math.PI / 2;
    block(dark, 2, y + .05, .6, .05, .18, .026);
  }
  for (let i = 0; i < 6; i++) block(dark, 2, 1.55 + i * .12, .45, .68, .035, .036);
  for (const x of [-1.77, 1.77]) block(cabinet, x, .46, .06, .25, .92, .48);

  const spill = new THREE.PointLight(0xa6d7f0, 0, 12, 1.8);
  spill.position.set(-1.26, 2.42, -3.1);
  scene.add(spill);

  return {
    texture,
    update(time, opacity) {
      television.visible = opacity > 0;
      spill.intensity = opacity * 24;
      cabinet.opacity = trim.opacity = dark.opacity = glass.opacity = opacity;
      if (television.visible) draw(time);
    }
  };
}
