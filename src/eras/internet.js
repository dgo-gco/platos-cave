import * as THREE from 'three';
import { mesh } from '../core/scene.js';

const pages = [
  { title: 'The cave', address: 'cave', text: 'Fire casts shadows on the wall. Who decides what the prisoners see?', links: [1, 3] },
  { title: 'Moving pictures', address: 'cinema', text: 'A bird becomes a moving image. The shadows begin to tell stories.', links: [2, 0] },
  { title: 'Evening news', address: 'television', text: 'One television signal carries the same story into millions of homes.', links: [1, 3] },
  { title: 'Beyond the opening', address: 'outside', text: 'Daylight falls on the hills beyond the cave.', links: [0, 2] },
];

export function buildInternet(scene, controls, signal) {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const form = controls.querySelector('form');
  const input = controls.querySelector('input');
  const links = controls.querySelector('[data-web-links]');
  const summary = controls.querySelector('[data-web-summary]');
  let current = null;
  let query = '';
  let results = pages;

  function draw() {
    ctx.fillStyle = '#d1ddd9';
    ctx.fillRect(0, 0, 480, 360);
    ctx.fillStyle = '#1f3a5b';
    ctx.fillRect(0, 0, 480, 30);
    ctx.fillStyle = '#e5eee7';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('World Wide Web', 15, 21);
    ctx.fillStyle = '#edf3e7';
    ctx.fillRect(12, 41, 456, 30);
    ctx.fillStyle = '#354b59';
    ctx.font = '15px monospace';
    ctx.fillText('http://cave.local/' + (current?.address ?? ''), 23, 61);
    ctx.fillStyle = '#f0f3e5';
    ctx.fillRect(12, 83, 456, 265);
    ctx.fillStyle = '#203b48';
    ctx.font = 'bold 29px Georgia';
    ctx.fillText(current?.title ?? (query ? 'Search results' : 'The Cave Index'), 30, 133);
    ctx.font = '15px monospace';
    const intro = current?.text ?? (query ? 'Search: ' + query : 'A directory of shadows and other things.');
    const words = intro.split(' ');
    let row = '';
    let y = 163;
    for (const word of words) {
      const candidate = row ? row + ' ' + word : word;
      if (ctx.measureText(candidate).width > 410 && row) {
        ctx.fillText(row, 30, y, 410);
        y += 20;
        row = word;
      } else {
        row = candidate;
      }
    }
    ctx.fillText(row, 30, y, 410);
    y += 26;
    if (!results.length) ctx.fillText('No pages found.', 30, y);
    ctx.fillStyle = '#283b91';
    for (const page of results) {
      ctx.fillText('> ' + page.title, 30, y);
      ctx.fillRect(48, y + 3, ctx.measureText(page.title).width, 1);
      y += 25;
    }
    texture.needsUpdate = true;
  }

  function refresh() {
    const buttons = results.map((page) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.address = page.address;
      button.textContent = page.title;
      return button;
    });
    links.replaceChildren(...buttons);
    summary.textContent = current?.text
      ?? (query ? results.length + (results.length === 1 ? ' page found.' : ' pages found.') : '');
    draw();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    current = null;
    query = input.value.trim();
    const terms = query.toLowerCase().split(/\s+/);
    results = pages.filter((page) => {
      const searchable = (page.title + ' ' + page.text + ' ' + page.address).toLowerCase();
      return terms.every((term) => searchable.includes(term));
    });
    refresh();
  }, { signal });
  links.addEventListener('click', (event) => {
    const address = event.target.closest('button')?.dataset.address;
    if (!address) return;
    current = pages.find((page) => page.address === address);
    query = '';
    input.value = '';
    results = current.links.map((index) => pages[index]);
    refresh();
    input.focus({ preventScroll: true });
  }, { signal });

  const desktop = new THREE.Group();
  scene.add(desktop);
  desktop.position.set(-.86, 0, -4.25);
  desktop.rotation.y = .08;
  const plastic = new THREE.MeshStandardMaterial({
    color: 0x9b947d, emissive: 0x2d2920, roughness: .88, transparent: true,
  });
  const graphite = new THREE.MeshStandardMaterial({
    color: 0x43504f, emissive: 0x162023, roughness: .86, transparent: true,
  });
  const screen = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false });
  const box = new THREE.BoxGeometry(1, 1, 1);
  function block(material, x, y, z, width, height, depth) {
    mesh(desktop, box, material, x, y, z).scale.set(width, height, depth);
  }

  block(graphite, 0, 1, 0, 5.14, .21, 1.65);
  for (const x of [-2.18, 2.18]) block(graphite, x, .45, .05, .18, .9, 1.2);
  block(plastic, -.6, 1.26, 0, 1.54, .31, .76);
  block(plastic, -.6, 2.73, 0, 3.78, 2.7, 1.03);
  block(graphite, -.6, 2.78, .54, 3.46, 2.44, .08);
  mesh(desktop, new THREE.PlaneGeometry(3.29, 2.28), screen, -.6, 2.78, .59);
  block(plastic, 1.85, 2.02, .04, 1.02, 1.84, 1.33);
  for (const y of [2.16, 2.34, 2.52, 2.7]) block(graphite, 1.85, y, .72, .68, .035, .05);
  block(plastic, -.53, 1.14, 1.04, 2.1, .1, .52);
  for (let row = 0; row < 3; row++) block(graphite, -.53, 1.2, .89 + row * .13, 1.84, .025, .04);
  block(plastic, .78, 1.16, 1.05, .25, .13, .32);
  const spill = new THREE.PointLight(0xb4e5e9, 0, 12, 1.8);
  spill.position.set(-1.46, 2.65, -3.1);
  scene.add(spill);
  refresh();

  return {
    texture,
    update(opacity) {
      desktop.visible = opacity > 0;
      plastic.opacity = graphite.opacity = screen.opacity = opacity;
      spill.intensity = opacity * 24;
    }
  };
}
