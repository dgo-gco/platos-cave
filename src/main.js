import * as THREE from 'three';
import './style.css';
import { createScene } from './core/scene.js';
import { buildCave } from './world/cave.js';
import { buildOutside } from './world/outside.js';
import { buildPrisoners } from './world/prisoners.js';
import { buildPlato } from './eras/plato.js';
import { buildCinema } from './eras/cinema.js';
import { buildTelevision } from './eras/television.js';
import { buildInternet } from './eras/internet.js';
import { buildSocial } from './eras/social.js';
import { buildIntelligence } from './eras/intelligence.js';
import { createTimeline } from './core/timeline.js';

const world = document.querySelector('#world');
const status = document.querySelector('#status');
const still = document.querySelector('#still');
const hint = document.querySelector('#hint');
const back = document.querySelector('#era-back');
const next = document.querySelector('#era-next');
const stage = document.querySelector('#stage');
const title = document.querySelector('#chapter-title');
const line = document.querySelector('#chapter-line');
const web = document.querySelector('#web');
const socialControls = document.querySelector('#social');
const aiControls = document.querySelector('#ai');
const chapters = [
  {
    name: 'Firelight',
    heading: 'Plato’s',
    title: 'Cave.',
    line: 'They had only ever seen the shadows.',
    description: world.getAttribute('aria-label'),
  },
  {
    name: 'Cinema',
    heading: '',
    title: 'Cinema.',
    line: 'The shadows began to tell stories.',
    description: 'The same three seated figures watch a silent film. Daylight enters through the opening to their right.',
  },
  {
    name: 'Television',
    heading: '',
    title: 'Television.',
    line: 'One signal reached millions.',
    description: 'The same three figures watch a television news broadcast. Daylight enters through the opening to their right.',
  },
  {
    name: 'Internet',
    heading: '',
    title: 'Internet.',
    line: 'The shadows became searchable.',
    description: 'A computer displays a directory of linked pages for the same three seated figures. Daylight enters through the opening to their right.',
  },
  {
    name: 'Social Media',
    heading: '',
    title: 'Social Media.',
    line: 'Each viewer saw a different feed.',
    description: 'The same three seated figures face individual feeds. Likes and skips change the middle display. The daylight opening remains visible on the right.',
  },
  {
    name: 'AI',
    heading: 'Artificial',
    title: 'Intelligence.',
    line: 'The shadows answered back.',
    description: 'The three seated figures face a generated scene that changes with the viewer’s prompt. Daylight enters through the opening to their right.',
  },
];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reducedMotion.matches;

function start() {
  const { scene, renderer } = createScene(world);
  const events = new AbortController();
  const options = { signal: events.signal };
  const camera = new THREE.PerspectiveCamera(43, 1, .15, 116);
  const origin = new THREE.Vector3(4.0, 3.75, 12.4);
  const aim = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  const offset = new THREE.Vector2();
  buildOutside(scene);
  buildCave(scene);
  buildPrisoners(scene);
  const flicker = buildPlato(scene);
  const cinema = buildCinema(scene);
  const television = buildTelevision(scene);
  const internet = buildInternet(scene, web, events.signal);
  const social = buildSocial(scene, socialControls, events.signal, () => {
    if (paused && !socialControls.hidden) draw();
  });
  const intelligence = buildIntelligence(scene, aiControls, events.signal, () => {
    if (paused && !aiControls.hidden) renderEra();
  });
  const timeline = createTimeline();
  let selectedStage = 0;
  let visibleStage = 0;
  let filmTime = 0;
  let broadcastTime = 0;
  let frame = 0;
  let previous = 0;
  let elapsed = 0;

  function draw() {
    camera.position.copy(origin);
    camera.position.x += offset.x;
    camera.position.y += offset.y;
    camera.lookAt(aim);
    renderer.render(scene, camera);
  }

  function renderEra(delta = 0, transitionDelta = delta) {
    const position = timeline.update(transitionDelta);
    const fire = 1 - THREE.MathUtils.smoothstep(position, .04, .64);
    const projection = THREE.MathUtils.smoothstep(position, .39, .96)
      * (1 - THREE.MathUtils.smoothstep(position, 1.05, 1.63));
    const broadcast = THREE.MathUtils.smoothstep(position, 1.38, 1.95)
      * (1 - THREE.MathUtils.smoothstep(position, 2.04, 2.62));
    const network = THREE.MathUtils.smoothstep(position, 2.42, 2.96)
      * (1 - THREE.MathUtils.smoothstep(position, 3.04, 3.64));
    const feed = THREE.MathUtils.smoothstep(position, 3.4, 3.96)
      * (1 - THREE.MathUtils.smoothstep(position, 4.04, 4.63));
    const generated = THREE.MathUtils.smoothstep(position, 4.42, 4.96);
    flicker(elapsed, fire);
    if (projection > 0) filmTime += delta;
    if (broadcast > 0) broadcastTime += delta;
    cinema.update(filmTime, projection);
    television.update(broadcastTime, broadcast);
    internet.update(network);
    social.update(feed);
    intelligence.update(generated, delta, paused);

    const index = Math.round(position);
    if (visibleStage !== index) {
      visibleStage = index;
      const chapter = chapters[index];
      stage.textContent = `0${index + 1} / 06`;
      title.firstElementChild.textContent = chapter.heading;
      title.lastElementChild.textContent = chapter.title;
      line.textContent = chapter.line;
      world.setAttribute('aria-label', chapter.description);
      web.hidden = chapter.name !== 'Internet';
      socialControls.hidden = chapter.name !== 'Social Media';
      aiControls.hidden = chapter.name !== 'AI';
      title.classList.toggle('long-title', !socialControls.hidden || !aiControls.hidden);
      title.classList.toggle('ai-title', !aiControls.hidden);
    }
    draw();
  }

  function selectEra(index, instant = paused) {
    selectedStage = index;
    timeline.select(index, instant);
    const previousChapter = chapters[index - 1];
    const nextChapter = chapters[index + 1];
    back.lastElementChild.textContent = previousChapter?.name ?? 'Firelight';
    next.firstElementChild.textContent = nextChapter?.name ?? chapters.at(-1).name;
    back.setAttribute('aria-disabled', String(!previousChapter));
    next.setAttribute('aria-disabled', String(!nextChapter));
    if (instant) renderEra();
  }

  function animate(now) {
    const interval = previous ? (now - previous) / 1000 : 0;
    const delta = Math.min(interval, .05);
    previous = now;
    elapsed += delta;
    const easing = 1 - Math.exp(-delta * 5);
    offset.lerp(pointer, easing);
    renderEra(delta, Math.min(interval, .25));
    frame = requestAnimationFrame(animate);
  }

  function resize() {
    const width = world.clientWidth;
    const height = world.clientHeight;
    camera.aspect = width / height;
    const portrait = camera.aspect < 1;
    camera.fov = portrait ? THREE.MathUtils.clamp(78 / (camera.aspect * 1.55), 61, 93) : 43;
    aim.set(portrait ? 1.25 : -1.85, portrait ? 3.15 : 2.65, -2.2);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(2300000 / (width * height))));
    renderer.setSize(width, height, false);
    draw();
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    previous = 0;
    still.setAttribute('aria-pressed', String(paused));
    still.textContent = paused ? 'Resume motion' : 'Pause motion';
    hint.hidden = paused || !matchMedia('(pointer: fine)').matches;
    if (paused) {
      pointer.set(0, 0);
      offset.set(0, 0);
      selectEra(selectedStage, true);
    } else {
      frame = requestAnimationFrame(animate);
    }
  }

  window.addEventListener('resize', resize, options);
  window.addEventListener('pointermove', (event) => {
    if (paused || event.pointerType === 'touch') return;
    pointer.set((event.clientX / innerWidth - .5) * .65, (.5 - event.clientY / innerHeight) * .34);
  }, options);
  document.addEventListener('pointerleave', () => pointer.set(0, 0), options);
  back.addEventListener('click', () => {
    if (selectedStage > 0) selectEra(selectedStage - 1);
  }, options);
  next.addEventListener('click', () => {
    if (selectedStage < chapters.length - 1) selectEra(selectedStage + 1);
  }, options);
  still.addEventListener('click', () => {
    paused = !paused;
    syncMotion();
  }, options);
  reducedMotion.addEventListener('change', (event) => {
    paused = event.matches;
    syncMotion();
  }, options);

  selectEra(0, true);
  back.hidden = next.hidden = false;
  resize();
  syncMotion();

  function dispose() {
    cancelAnimationFrame(frame);
    events.abort();
    const resources = new Set([cinema.texture, television.texture, internet.texture, ...social.textures, intelligence.texture]);
    scene.traverse((object) => {
      if (object.geometry) resources.add(object.geometry);
      if (object.material) resources.add(object.material);
      if (object.shadow?.map) resources.add(object.shadow.map);
    });
    resources.forEach((resource) => resource.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  }
  if (import.meta.hot) import.meta.hot.dispose(dispose);
}

try {
  start();
} catch (error) {
  console.error(error);
  hint.hidden = true;
  still.hidden = true;
  status.hidden = false;
  status.textContent = 'The cave needs a browser with WebGL 2 enabled.';
}
