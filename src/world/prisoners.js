import * as THREE from 'three';
import { mesh } from '../core/scene.js';

export function buildPrisoners(scene) {
  const stone = new THREE.MeshStandardMaterial({ color: 0x574339, roughness: .89, flatShading: true });
  const seat = new THREE.MeshStandardMaterial({ color: 0x3c302b, roughness: 1, flatShading: true });
  const form = new THREE.IcosahedronGeometry(1, 1);
  const limb = new THREE.CylinderGeometry(.8, 1, 1, 7);
  const axis = new THREE.Vector3(0, 1, 0);

  function part(figure, material, x, y, z, sx, sy, sz) {
    const piece = mesh(figure, form, material, x, y, z);
    piece.scale.set(sx, sy, sz);
    piece.receiveShadow = true;
    return piece;
  }

  function bone(figure, a, b, radius) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...b);
    const direction = to.sub(from);
    const piece = mesh(figure, limb, stone);
    piece.position.copy(from).addScaledVector(direction, .5);
    piece.scale.set(radius, direction.length(), radius);
    piece.quaternion.setFromUnitVectors(axis, direction.normalize());
    piece.receiveShadow = true;
  }

  for (const [x, z, scale, angle] of [[-2.94, -2.05, 1, .13], [-1.23, -1.83, 1.12, -.04], [.52, -2.12, .95, -.15]]) {
    const figure = new THREE.Group();
    scene.add(figure);
    figure.position.set(x, 0, z);
    figure.scale.setScalar(scale);
    figure.rotation.y = angle;
    part(figure, seat, 0, .22, .09, .49, .29, .44);
    part(figure, stone, 0, .53, 0, .34, .23, .29);
    const back = part(figure, stone, 0, .91, -.065, .4, .49, .25);
    back.rotation.x = -.21;
    bone(figure, [0, 1.16, -.12], [0, 1.33, -.18], .14);
    const head = part(figure, stone, 0, 1.51, -.21, .235, .29, .23);
    head.rotation.x = -.19;
    part(figure, stone, 0, 1.48, -.405, .089, .08, .078);
    for (const side of [-1, 1]) {
      const hip = [side * .19, .54, -.02];
      const knee = [side * .26, .53, -.68];
      const ankle = [side * .25, .12, -.57];
      const elbow = [side * .39, .74, -.23];
      const hand = [side * .28, .61, -.59];
      bone(figure, hip, knee, .145);
      bone(figure, knee, ankle, .105);
      bone(figure, [side * .29, 1.12, -.14], elbow, .104);
      bone(figure, elbow, hand, .081);
      part(figure, stone, ...hand, .092, .074, .1);
      part(figure, stone, side * .25, .075, -.66, .113, .078, .22);
    }
  }
}
