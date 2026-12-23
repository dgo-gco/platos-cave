import * as THREE from 'three';
import { mesh } from '../core/scene.js';

function createFilm() {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 270;
  const film = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  let previousFrame = -1;

  function ridge(color, height, phase, amplitude) {
    film.fillStyle = color;
    film.beginPath();
    film.moveTo(0, 270);
    for (let x = 0; x <= 480; x += 16) {
      const y = height + Math.sin(x * .016 + phase) * amplitude + Math.cos(x * .037) * 7;
      film.lineTo(x, y);
    }
    film.lineTo(480, 270);
    film.fill();
  }

  function draw(time) {
    const frame = Math.floor(time * 16);
    if (frame === previousFrame) return;
    previousFrame = frame;
    const t = frame / 16;
    const flight = (t / 8 + .46) % 1;
    film.fillStyle = '#171712';
    film.fillRect(0, 0, 480, 270);
    film.save();
    film.translate(Math.sin(frame * 2.9) * 1.3, Math.sin(frame * 1.4) * .9);
    film.beginPath();
    film.ellipse(240, 133, 216, 116, 0, 0, Math.PI * 2);
    film.clip();
    film.fillStyle = '#c9bea0';
    film.fillRect(0, 0, 480, 270);
    film.fillStyle = '#f6e5bb';
    film.beginPath();
    film.arc(337, 93, 30, 0, Math.PI * 2);
    film.fill();
    ridge('#9a9177', 158, 1, 21);
    ridge('#6a6656', 183, 3, 19);
    ridge('#35372f', 217, 8, 24);

    film.save();
    film.translate(-30 + flight * 540, 133 - flight * 48 + Math.sin(t * 3) * 7);
    film.scale(1.05, 1.05);
    const flap = Math.sin(t * 10) * 16;
    film.fillStyle = '#191b17';
    film.beginPath();
    film.moveTo(-26, 5);
    film.quadraticCurveTo(-9, 2, 0, -4);
    film.quadraticCurveTo(-10, -11 - flap, -23, -29 - flap);
    film.quadraticCurveTo(-5, -25 - flap, 9, -9);
    film.quadraticCurveTo(22, -9, 33, -24 + flap);
    film.quadraticCurveTo(32, -7 + flap, 19, -3);
    film.lineTo(29, -1);
    film.lineTo(17, 3);
    film.quadraticCurveTo(2, 13, -26, 5);
    film.fill();
    film.restore();

    for (let i = 0; i < 38; i++) {
      const x = (frame * 53 + i * 139) % 480;
      const y = (frame * 31 + i * 97) % 270;
      film.fillStyle = i % 2 ? '#f5e9c32e' : '#17171236';
      film.fillRect(x, y, 1 + i % 3, 1);
    }
    if (frame % 11 < 3) {
      film.fillStyle = '#f5e9c338';
      film.fillRect(71 + frame % 73, 0, 1, 270);
    }
    film.restore();
    texture.needsUpdate = true;
  }
  return { texture, draw };
}

export function buildCinema(scene) {
  const { texture, draw } = createFilm();
  const screen = new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false, toneMapped: false,
  });
  const image = mesh(scene, new THREE.PlaneGeometry(7.65, 4.30), screen, -1.0, 2.66, -5.05);
  image.renderOrder = 1;

  const projector = new THREE.Group();
  scene.add(projector);
  projector.position.set(.05, 0, 4.45);
  const housing = new THREE.MeshStandardMaterial({ color: 0x514b44, emissive: 0x241c14, emissiveIntensity: .85, roughness: .67, transparent: true });
  const lens = new THREE.MeshBasicMaterial({ color: 0xffe6af, transparent: true, toneMapped: false });
  const support = new THREE.BoxGeometry(1, 1, 1);
  mesh(projector, support, housing, 0, .45, 0).scale.set(.65, .9, .51);
  mesh(projector, support, housing, 0, 1.15, 0).scale.set(.67, .5, .88);
  mesh(projector, support, housing, 0, 1.28, -.49).scale.set(.31, .26, .24);
  mesh(projector, support, lens, 0, 1.28, -.62).scale.set(.19, .17, .025);

  const disc = new THREE.CylinderGeometry(.32, .32, .09, 16);
  const hub = new THREE.TorusGeometry(.23, .046, 6, 16);
  const reels = [];
  for (const [height, depth, scale] of [[1.75, -.25, 1], [1.71, .37, .82]]) {
    mesh(projector, disc, housing, .08, height, depth).rotation.z = Math.PI / 2;
    const rim = mesh(projector, hub, housing, .14, height, depth);
    rim.rotation.y = Math.PI / 2;
    rim.scale.setScalar(scale);
    const reel = new THREE.Group();
    reel.position.set(.146, height, depth);
    projector.add(reel);
    for (let i = 0; i < 3; i++) {
      const spoke = mesh(reel, support, housing);
      spoke.scale.set(.05, .065, .42 * scale);
      spoke.rotation.x = i * Math.PI / 3;
    }
    reels.push(reel);
  }

  const spill = new THREE.PointLight(0xffe2b3, 0, 12, 1.8);
  spill.position.set(-1.3, 3.0, -4.4);
  scene.add(spill);
  return {
    texture,
    update(time, opacity) {
      image.visible = projector.visible = opacity > 0;
      screen.opacity = housing.opacity = lens.opacity = opacity;
      spill.intensity = opacity * 24;
      if (!image.visible) return;
      draw(time);
      reels[0].rotation.x = time * 2;
      reels[1].rotation.x = time * 2.5;
    }
  };
}
