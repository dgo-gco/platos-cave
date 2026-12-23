import * as THREE from 'three';
import { mesh } from '../core/scene.js';

export function buildPlato(scene) {
  const objects = new THREE.Group();
  scene.add(objects);
  const fire = new THREE.Vector3(.05, .83, 4.45);
  const projection = new THREE.SpotLight(0xffad6b, 465, 24, .55, .54, 1.7);
  projection.position.copy(fire);
  projection.target.position.set(-.6, 2.45, -6.1);
  projection.castShadow = true;
  projection.shadow.mapSize.set(1024, 1024);
  projection.shadow.camera.near = .65;
  projection.shadow.camera.far = 19;
  projection.shadow.bias = -.00025;
  projection.shadow.normalBias = .018;
  scene.add(projection, projection.target);

  const glow = new THREE.PointLight(0xff913f, 27, 9, 2);
  glow.position.copy(fire);
  scene.add(glow);

  const charcoal = new THREE.MeshStandardMaterial({ color: 0x291913, roughness: 1, flatShading: true });
  const ceramic = new THREE.MeshStandardMaterial({ color: 0x623620, roughness: .89, flatShading: true });
  const pebble = new THREE.IcosahedronGeometry(1, 0);
  const wood = new THREE.CylinderGeometry(.072, .11, 1.17, 7);
  const flameGeometry = new THREE.IcosahedronGeometry(1, 1);
  const flames = [];

  for (let i = 0; i < 9; i++) {
    const angle = i * Math.PI * 2 / 9;
    const rock = mesh(objects, pebble, charcoal, fire.x + Math.cos(angle) * .62, .09, fire.z + Math.sin(angle) * .62);
    rock.scale.set(.23, .16, .19);
  }
  for (let i = 0; i < 4; i++) {
    const log = mesh(objects, wood, charcoal, fire.x, .14 + i * .04, fire.z);
    log.rotation.set(Math.PI / 2, i * .84, 0, 'YXZ');
  }
  for (let i = 0; i < 7; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: [0xff822c, 0xf75017, 0xffb33e, 0xffd489][i % 4],
      toneMapped: false
    });
    const flame = mesh(objects, flameGeometry, material);
    flames.push(flame);
  }

  const supportGeometry = new THREE.CylinderGeometry(.026, .037, 1, 6);
  function mount(x, y, z) {
    const pole = mesh(objects, supportGeometry, charcoal, x, y / 2, z);
    pole.scale.y = y;
    const group = new THREE.Group();
    group.position.set(x, y, z);
    objects.add(group);
    return group;
  }
  function prop(parent, geometry, material, x = 0, y = 0, z = 0) {
    const piece = mesh(parent, geometry, material, x, y, z);
    piece.castShadow = true;
    return piece;
  }

  const urn = mount(-1.16, 1.65, .25);
  prop(urn, new THREE.LatheGeometry([
    new THREE.Vector2(.11, -.23), new THREE.Vector2(.2, -.15),
    new THREE.Vector2(.28, .04), new THREE.Vector2(.23, .23),
    new THREE.Vector2(.11, .33), new THREE.Vector2(.15, .38)
  ], 12), ceramic);
  for (const side of [-1, 1]) {
    const handle = prop(urn, new THREE.TorusGeometry(.117, .026, 6, 12), ceramic, side * .21, .2);
    handle.scale.y = 1.13;
  }

  const bird = mount(.19, 1.98, .46);
  const body = prop(bird, pebble, ceramic);
  body.scale.set(.24, .15, .10);
  const head = prop(bird, pebble, ceramic, .18, .16);
  head.scale.set(.11, .105, .085);
  const beak = prop(bird, new THREE.ConeGeometry(.053, .18, 5), ceramic, .3, .15);
  beak.rotation.z = -Math.PI / 2;
  const wing = prop(bird, new THREE.ConeGeometry(.145, .48, 4), ceramic, -.12, .17);
  wing.rotation.z = .72;
  wing.scale.z = .48;

  const ring = mount(1.48, 1.58, .20);
  prop(ring, new THREE.TorusGeometry(.24, .045, 7, 20), ceramic).rotation.y = .14;

  return function flicker(time, opacity) {
    objects.visible = opacity > 0;

    objects.position.y = -(1 - opacity) * 2.1;
    const pulse = Math.sin(time * 10.4) * .53 + Math.sin(time * 16.8) * .28 + Math.sin(time * 4.2) * .19;
    projection.intensity = (465 + pulse * 34) * opacity;
    glow.intensity = (27 + pulse * 5) * opacity;
    for (let i = 0; i < flames.length; i++) {
      const angle = i * 2.4;
      const wave = Math.sin(time * (7.2 + i * .81) + i * 1.4);
      const height = .24 + i * .046 + wave * .073;
      const flame = flames[i];
      flame.position.set(fire.x + Math.cos(angle) * .23 + wave * .033, .17 + height * .77, fire.z + Math.sin(angle) * .21);
      flame.scale.set(.15 - i * .011, height, .14 - i * .008);
      flame.rotation.z = wave * .25;
    }
  };
}
