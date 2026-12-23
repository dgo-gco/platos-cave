import * as THREE from 'three';
import { mesh } from '../core/scene.js';

const posts = [
  { title: 'Where the hills open', author: 'fieldnotes', topic: 'Outside', sky: '#efb896', ink: '#35534e', sun: '#f9e1a3', motif: 'ridge' },
  { title: 'The bird in the frame', author: 'afterimage', topic: 'Cinema', sky: '#b3abd7', ink: '#3e315d', sun: '#eee1b9', motif: 'bird' },
  { title: 'A shadow with two handles', author: 'wallstudy', topic: 'Shadows', sky: '#ec9c77', ink: '#5d3136', sun: '#ffd0a1', motif: 'urn' },
  { title: 'Clouds over the valley', author: 'fieldnotes', topic: 'Outside', sky: '#86c5c6', ink: '#294c56', sun: '#cde4c8', motif: 'ridge' },
  { title: 'A second take', author: 'afterimage', topic: 'Cinema', sky: '#c28da4', ink: '#41324c', sun: '#f0d0a6', motif: 'bird' },
  { title: 'What the fire draws', author: 'wallstudy', topic: 'Shadows', sky: '#c27463', ink: '#38202f', sun: '#efb078', motif: 'urn' },
];

function makeFeed() {
  const canvas = document.createElement('canvas');
  canvas.width = 224;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;

  function draw(post, next, label) {
    ctx.fillStyle = '#181321';
    ctx.fillRect(0, 0, 224, 384);
    ctx.fillStyle = '#f6e2d5';
    ctx.font = 'bold 21px system-ui';
    ctx.fillText('For you', 16, 32);
    ctx.fillStyle = '#c9aac9';
    ctx.font = '12px system-ui';
    ctx.fillText(label, 16, 52);
    ctx.fillStyle = post.sky;
    ctx.fillRect(12, 66, 200, 190);
    ctx.fillStyle = post.sun;
    ctx.beginPath();
    ctx.arc(147, 130, 39, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = post.ink;
    ctx.beginPath();
    if (post.motif === 'ridge') {
      ctx.moveTo(12, 227);
      ctx.lineTo(65, 155);
      ctx.lineTo(103, 191);
      ctx.lineTo(151, 168);
      ctx.lineTo(212, 219);
      ctx.lineTo(212, 256);
      ctx.lineTo(12, 256);
    } else if (post.motif === 'bird') {
      ctx.moveTo(45, 181);
      ctx.quadraticCurveTo(83, 171, 106, 170);
      ctx.quadraticCurveTo(78, 124, 66, 114);
      ctx.quadraticCurveTo(104, 119, 124, 157);
      ctx.quadraticCurveTo(152, 162, 181, 139);
      ctx.quadraticCurveTo(162, 187, 140, 180);
      ctx.quadraticCurveTo(91, 214, 45, 181);
    } else {
      ctx.moveTo(87, 124);
      ctx.lineTo(137, 124);
      ctx.lineTo(132, 141);
      ctx.bezierCurveTo(190, 161, 150, 236, 112, 231);
      ctx.bezierCurveTo(73, 236, 34, 161, 92, 141);
      ctx.lineTo(87, 124);
    }
    ctx.fill();
    ctx.fillStyle = '#eedbe9';
    ctx.font = 'bold 14px system-ui';
    ctx.fillText(post.title, 15, 281, 194);
    ctx.fillStyle = '#bfa5c0';
    ctx.font = '12px system-ui';
    ctx.fillText('@' + post.author + '  ·  ' + post.topic, 15, 302);
    ctx.fillStyle = '#392845';
    ctx.fillRect(12, 327, 200, 42);
    ctx.fillStyle = '#e2c7df';
    ctx.fillText('Up next', 20, 343);
    ctx.fillText(next.title, 20, 359, 176);
    texture.needsUpdate = true;
  }
  return { texture, draw };
}

export function buildSocial(scene, controls, signal, repaint) {
  const group = new THREE.Group();
  scene.add(group);
  const frame = new THREE.MeshStandardMaterial({
    color: 0x3f3348, emissive: 0x39263d, roughness: .7, transparent: true,
  });
  const shell = new THREE.BoxGeometry(1, 1, 1);
  const face = new THREE.PlaneGeometry(1.52, 2.63);
  const feeds = [];
  for (const [x, y, angle] of [[-3.63, 2.58, .26], [-1.30, 2.60, .12], [1.01, 2.60, -.08]]) {
    const display = new THREE.Group();
    group.add(display);
    display.position.set(x, y, -4.18);
    display.rotation.y = angle;
    mesh(display, shell, frame).scale.set(1.75, 2.91, .21);
    mesh(display, shell, frame, 0, -(y + 1.45) / 2, -.06).scale.set(.13, y - 1.45, .2);
    const feed = makeFeed();
    const material = new THREE.MeshBasicMaterial({ map: feed.texture, transparent: true, toneMapped: false });
    mesh(display, face, material, 0, .025, .112);
    feeds.push({ ...feed, material });
  }
  feeds[0].draw(posts[2], posts[5], 'Viewer 1');
  feeds[2].draw(posts[1], posts[4], 'Viewer 3');

  const spill = new THREE.PointLight(0xe4ace6, 0, 13, 1.8);
  spill.position.set(-1.32, 2.64, -3.08);
  scene.add(spill);
  const status = controls.querySelector('[data-social-status]');
  const weights = new Map();
  let current = posts[0];
  function rankedNext() {
    const score = (post) => weights.get(post.topic) ?? 0;
    return posts.filter((post) => post !== current)
      .reduce((first, post) => score(post) > score(first) ? post : first);
  }

  function refresh() {
    const next = rankedNext();
    status.textContent = current.title + ' · ' + current.topic + '. Up next: ' + next.title + '.';
    feeds[1].draw(current, next, 'Your feed');
    repaint();
  }

  controls.addEventListener('click', (event) => {
    const action = event.target.closest('button')?.dataset.reaction;
    if (!action) return;
    if (action === 'reset') {
      weights.clear();
      current = posts[0];
    } else {
      const weight = weights.get(current.topic) ?? 0;
      weights.set(current.topic, weight + (action === 'like' ? 2 : -1));
      current = rankedNext();
    }
    refresh();
  }, { signal });
  refresh();

  return {
    textures: feeds.map((feed) => feed.texture),
    update(opacity) {
      group.visible = opacity > 0;
      frame.opacity = opacity;
      for (const feed of feeds) feed.material.opacity = opacity;
      spill.intensity = opacity * 25;
    }
  };
}
