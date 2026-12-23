import * as THREE from 'three';
import { mesh } from '../core/scene.js';

const subjects = {
  bird: /\b(birds?|raven|crow|eagle)\b/i,
  tree: /\b(trees?|forest|pine|pines)\b/i,
  urn: /\b(urns?|vase|pottery|jar)\b/i,
};
const settings = {
  coast: /\b(coast|sea|ocean|shore|water|lake)\b/i,
  desert: /\b(desert|dunes?|sand)\b/i,
  mountains: /\b(mountains?|hills?|valley|peaks?)\b/i,
};
const palettes = {
  night: { words: /\b(night|moon|moonlight|midnight)\b/i, sky: '#14283e', horizon: '#7f88b7', sun: '#e8eefc', layers: ['#555f85', '#273c59', '#182b3c'] },
  dusk: { words: /\b(dusk|sunset|evening)\b/i, sky: '#4d4264', horizon: '#e0a17e', sun: '#ffe2b3', layers: ['#985e77', '#594060', '#302738'] },
  dawn: { words: /\b(dawn|sunrise|morning)\b/i, sky: '#71a2ac', horizon: '#f4cba2', sun: '#ffebbd', layers: ['#889982', '#4b6c66', '#283f40'] },
};
const initialPrompt = 'A bird over mountains at dawn';

function matchKeyword(choices, prompt) {
  return Object.keys(choices).find((key) => (choices[key].words ?? choices[key]).test(prompt));
}

function createProjection() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;

  function draw(prompt, subject, setting, timeOfDay, variation) {
    const palette = palettes[timeOfDay];
    let seed = variation + 1;
    for (const character of prompt) seed = (Math.imul(seed, 31) + character.codePointAt(0)) >>> 0;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    ctx.fillStyle = '#0c1826';
    ctx.fillRect(0, 0, 640, 360);
    ctx.save();
    ctx.beginPath();
    ctx.rect(10, 35, 620, 280);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 36, 0, 247);
    sky.addColorStop(0, palette.sky);
    sky.addColorStop(1, palette.horizon);
    ctx.fillStyle = sky;
    ctx.fillRect(10, 35, 620, 280);
    const sunX = 396 + random() * 139;
    const sunY = 91 + random() * 27;
    ctx.fillStyle = palette.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 31 + random() * 20, 0, Math.PI * 2);
    ctx.fill();

    if (timeOfDay === 'night') {
      ctx.fillStyle = '#eff5ffbb';
      for (let i = 0; i < 47; i++) ctx.fillRect(20 + random() * 600, 41 + random() * 103, 1 + random(), 1);
    }
    for (let layer = 0; layer < palette.layers.length; layer++) {
      const phase = random() * 6;
      ctx.fillStyle = palette.layers[layer];
      ctx.beginPath();
      ctx.moveTo(10, 315);
      for (let x = 10; x <= 635; x += 5) {
        const wave = Math.sin(x * .012 + phase);
        const peaks = Math.abs(Math.sin(x * .022 + phase)) * 27 + Math.sin(x * .047 + phase) * 7;
        const relief = setting === 'mountains' ? wave * 28 - peaks
          : setting === 'desert' ? wave * 22 + Math.sin(x * .006 + phase) * 13
          : wave * (layer + 1) * 3;
        ctx.lineTo(x, 184 + layer * 46 + relief);
      }
      ctx.lineTo(630, 315);
      ctx.fill();
    }
    if (setting === 'coast') {
      ctx.fillStyle = '#e4f6ed55';
      for (let i = 0; i < 13; i++) {
        const width = 8 + random() * (33 + i * 5);
        ctx.fillRect(sunX - width / 2 + random() * 16, 196 + i * 8, width, 1.5);
      }
    }

    ctx.translate(216 + random() * 74, subject === 'bird' ? 154 : 253);
    ctx.fillStyle = '#172731';
    ctx.beginPath();
    if (subject === 'bird') {
      ctx.moveTo(-64, 13);
      ctx.quadraticCurveTo(-22, 1, -7, 0);
      ctx.quadraticCurveTo(-24, -23, -44, -51);
      ctx.quadraticCurveTo(-8, -45, 17, -10);
      ctx.quadraticCurveTo(51, -14, 77, -44);
      ctx.quadraticCurveTo(67, -1, 42, 3);
      ctx.quadraticCurveTo(0, 28, -64, 13);
    } else if (subject === 'tree') {
      ctx.moveTo(-8, 24);
      ctx.lineTo(-7, -8);
      for (let branch = 0; branch < 3; branch++) {
        const height = -12 - branch * 25;
        ctx.lineTo(-53 + branch * 12, height);
        ctx.lineTo(-20 + branch * 5, height - 31);
      }
      ctx.lineTo(0, -117);
      for (let branch = 2; branch >= 0; branch--) {
        const height = -12 - branch * 25;
        ctx.lineTo(53 - branch * 12, height);
        ctx.lineTo(20 - branch * 5, height - 2);
      }
      ctx.lineTo(8, 24);
    } else {
      ctx.moveTo(-27, -104);
      ctx.lineTo(27, -104);
      ctx.lineTo(20, -86);
      ctx.bezierCurveTo(72, -58, 52, 16, 0, 20);
      ctx.bezierCurveTo(-52, 16, -72, -58, -20, -86);
    }
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#102437e8';
    ctx.fillRect(447, 64, 170, 23);
    ctx.fillStyle = '#bdebf4';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('AI IMAGE GENERATION', 454, 80);
    ctx.fillStyle = '#92b2c5';
    ctx.font = '13px monospace';
    ctx.fillText('PROMPT  ' + prompt, 16, 342, 604);
    texture.needsUpdate = true;
  }
  return { texture, draw };
}

export function buildIntelligence(scene, controls, signal, repaint) {
  const { texture, draw } = createProjection();
  const panel = new THREE.Group();
  scene.add(panel);
  panel.position.set(-1.11, 2.57, -4.87);
  const border = new THREE.MeshBasicMaterial({ color: 0x7dcced, transparent: true });
  const image = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false });
  mesh(panel, new THREE.PlaneGeometry(7.46, 4.2), border);
  mesh(panel, new THREE.PlaneGeometry(7.34, 4.09), image, 0, 0, .018);

  const scanMaterial = new THREE.MeshBasicMaterial({
    color: 0xbbf5ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const scan = mesh(panel, new THREE.PlaneGeometry(7.3, .075), scanMaterial, 0, 0, .038);
  scan.renderOrder = 2;
  const spill = new THREE.PointLight(0x9bdffc, 0, 13, 1.8);
  spill.position.set(-1.11, 2.72, -3.88);
  scene.add(spill);

  const form = controls.querySelector('form');
  const input = form.querySelector('input');
  const status = controls.querySelector('[data-ai-status]');
  let variation = 0;
  let scanTime = 0;

  function generate(prompt, animate) {
    const subject = matchKeyword(subjects, prompt);
    const setting = matchKeyword(settings, prompt);
    const timeOfDay = matchKeyword(palettes, prompt);
    if (!subject && !setting && !timeOfDay) {
      status.textContent = 'Try a bird, tree, or urn. Add mountains, coast, or desert and a time of day.';
      return;
    }
    draw(prompt, subject ?? 'bird', setting ?? 'mountains', timeOfDay ?? 'dawn', variation++);
    status.textContent = 'Projected: ' + (subject ?? 'bird') + ' · ' + (setting ?? 'mountains') + ' · ' + (timeOfDay ?? 'dawn') + '.';
    scanTime = animate ? .7 : 0;
    repaint();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    generate(input.value.trim(), true);
  }, { signal });
  controls.addEventListener('click', (event) => {
    const prompt = event.target.closest('button')?.dataset.prompt;
    if (!prompt) return;
    input.value = prompt;
    generate(prompt, true);
  }, { signal });

  input.value = initialPrompt;
  generate(initialPrompt, false);
  return {
    texture,
    update(opacity, delta, paused) {
      panel.visible = opacity > 0;
      border.opacity = opacity * .58;
      image.opacity = opacity;
      spill.intensity = opacity * 25;
      if (panel.visible) scanTime = paused ? 0 : Math.max(0, scanTime - delta);
      scan.visible = scanTime > 0 && !paused;
      scan.position.y = -1.92 + scanTime / .7 * 3.84;
      scanMaterial.opacity = opacity * scanTime / .7 * .58;
    }
  };
}
