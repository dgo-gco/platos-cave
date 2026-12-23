import * as THREE from 'three';
import { mesh } from '../core/scene.js';

function stone(seed) {
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const positions = geometry.attributes.position;
  const colors = [];
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
    const scale = 1 + .13 * Math.sin(x * 13 + y * 8 + z * 5 + seed);
    positions.setXYZ(i, x * scale, y * scale, z * scale);
    const shade = .73 + .24 * (.5 + .5 * Math.sin(Math.floor(i / 3) * 1.91 + seed));
    colors.push(shade, shade * .91, shade * .83);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function buildCave(scene) {
  const rock = new THREE.MeshStandardMaterial({ color: 0x514139, vertexColors: true, roughness: 1, flatShading: true });
  const stones = [stone(1), stone(7), stone(15)];
  const floor = mesh(scene, new THREE.BoxGeometry(32, .35, 29),
    new THREE.MeshStandardMaterial({ color: 0x322622, roughness: 1 }), 0, -.2, 1);
  floor.receiveShadow = true;

  let index = 0;
  function boulder(x, y, z, width, height, depth, tilt = 0) {
    const piece = mesh(scene, stones[index++ % stones.length], rock, x, y, z);
    piece.scale.set(width, height, depth);
    piece.rotation.z = tilt;
    piece.receiveShadow = true;
    return piece;
  }

  // A continuous, shallow rock face keeps the silhouettes legible.
  boulder(-1.6, 3.2, -7.65, 7.15, 5.3, 1.75, -.08);
  boulder(-5.4, 2.4, -7.1, 3.3, 3.05, 1.15, .16);
  boulder(3.75, 2.05, -7.1, 1.05, 3.5, 1.1, -.23);
  boulder(8.62, 2.68, -7.25, 1.54, 4.2, 1.28, -.17);
  boulder(7.5, .15, -5.7, 1.7, .72, 1.6, -.2);
  boulder(4.5, .05, -6.3, 1.2, .4, 1.4);
  boulder(6.6, 5.9, -7.1, 3.5, 2.2, 1.9, .23);

  // Overlapping ceiling masses seal the roof in tall viewports.
  boulder(-8, 8.6, -6.0, 9.7, 4.4, 6.2, -.14);
  boulder(3.0, 10.1, -5.7, 8.6, 4.2, 5.8, .13);
  boulder(0, 11.6, 1, 14, 5.8, 8.1, .05);
  for (let i = 0; i < 10; i++) {
    const x = -8.8 + i * 1.77;
    boulder(x, 6.85 + .48 * Math.sin(i * 2.7), -4.7, 2.3, 2.15, 3.4, i * .17);
  }
  for (let i = 0; i < 6; i++) {
    boulder(-8.1 + .43 * Math.sin(i), 2.5, -6.4 + i * 2.7, 2.2, 4.4, 2.31, .3);
  }
  for (let i = 0; i < 34; i++) {
    const x = Math.sin(i * 31.7) * 8;
    const z = Math.cos(i * 22.9) * 7;
    const size = .15 + .35 * (.5 + .5 * Math.sin(i * 13));
    boulder(x, .015, z, size, size * .39, size * .8, i);
  }
  boulder(-6.9, .45, 5, 2.1, 1.2, 2);
  boulder(8.6, .24, 3.9, 1.4, .58, 1.45);
}
