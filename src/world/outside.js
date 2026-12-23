import * as THREE from 'three';
import { mesh } from '../core/scene.js';

export function buildOutside(scene) {
  const sky = mesh(scene, new THREE.PlaneGeometry(150, 65), new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        vec3 sky = mix(vec3(0.94, 0.79, 0.52), vec3(0.34, 0.60, 0.65), smoothstep(0.17, 0.69, vUv.y));
        vec2 delta = (vUv - vec2(.55, .395)) * vec2(2.3, 1.0);
        sky += vec3(.24, .20, .12) * exp(-length(delta) * 10.0);
        gl_FragColor = vec4(sky, 1.);
        #include <colorspace_fragment>
      }`
  }), 8, 8, -54);
  sky.frustumCulled = false;

  for (let layer = 0; layer < 3; layer++) {
    const ridge = new THREE.Shape();
    ridge.moveTo(-26, -8);
    for (let k = 0; k <= 36; k++) {
      const height = 1.0 + layer + Math.sin(k * .66 + layer * 3) * 1.15 + Math.cos(k * 1.63) * .59;
      ridge.lineTo(-26 + k * 1.65, height);
    }
    ridge.lineTo(33.4, -8);
    mesh(scene, new THREE.ShapeGeometry(ridge), new THREE.MeshBasicMaterial({
      color: [0x627f7c, 0x89a6a0, 0xa5bcaf][layer]
    }), 0, -1.3, -18 - layer * 8);
  }

  // A narrow spill keeps the cool light localized around the opening.
  const spill = new THREE.SpotLight(0xbbd8e7, 160, 17, .47, .76);
  spill.position.set(7.5, 5.5, -9);
  spill.target.position.set(4.0, 0, -2.0);
  scene.add(spill, spill.target);
}
