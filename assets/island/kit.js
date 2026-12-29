/*
 * 섬, 역, 테마가 함께 쓰는 조각과 재질.
 * 박공지붕 코드는 Lemo-Opuscar의 lowpoly-island 데모를 고쳐 썼다.
 * https://github.com/lemomo-ai/lemo-opuscar  MIT License. 전문: assets/island/LICENSE-Lemo-Opuscar.txt
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const INK = '#25224d', WHITE = '#ffffff', GRASS = '#57c99a', SUN = '#ffd75e', CORAL = '#ff8a78', RED = '#ff6f61',
  BLUE = '#5b9df5', LILAC = '#cdbdf7', PURPLE = '#8f86dd', MINT = '#a5e6c9', PINK = '#ff8fb3', EARTH = '#ffcf9c', CREAM = '#fff3cf';
export const TAU = Math.PI * 2, { sin, cos, PI } = Math;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const hash = n => { const s = sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/* ── 모양 ── */
export const box = (w, h, d, r = .1) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (r0, r1, h, n = 20) => new THREE.CylinderGeometry(r0, r1, h, n);
export const ball = (r, n = 16) => new THREE.SphereGeometry(r, n, Math.round(n * .7));
export const torus = (r, t, arc = TAU, n = 28) => new THREE.TorusGeometry(r, t, 8, n, arc);
export function gable(w, d, h) {   // 박공지붕 (Lemo-Opuscar lowpoly-island)
  const W = w / 2, D = d / 2, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([
    -W, 0, -D, W, h, 0, W, 0, -D, -W, 0, -D, -W, h, 0, W, h, 0, -W, 0, D, W, h, 0, -W, h, 0, -W, 0, D, W, 0, D, W, h, 0,
    -W, 0, -D, W, 0, D, -W, 0, D, -W, 0, -D, W, 0, -D, W, 0, D, W, 0, -D, W, h, 0, W, 0, D, -W, 0, D, -W, h, 0, -W, 0, -D], 3));
  g.computeVertexNormals(); return g;
}
export function star(r, d) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r * .52 : r; s[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1 }).translate(0, 0, -d / 2);
}

/* ── 조각을 모아 한 번에 그린다. 겉선은 뒤집은 껍데기로 그려 2D 그림과 같은 선을 낸다 ── */
const steps = new THREE.DataTexture(new Uint8Array([176, 222, 255]), 3, 1, THREE.RedFormat);
steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
export const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
export const lamp = new THREE.MeshBasicMaterial({ vertexColors: true });
export const line = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { ink: { value: new THREE.Color(INK) }, w: { value: .002 } },
  vertexShader: 'uniform float w; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); p.xyz += normalize(normalMatrix * normal) * w * -p.z; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform vec3 ink; void main(){ gl_FragColor = vec4(ink, 1.);\n#include <colorspace_fragment>\n}',
});
export class Kit {
  constructor() { this.body = []; this.glow = []; this.edge = []; }
  add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = 1, glow = false, edge = true, flat = false } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.clearGroups();
    if (flat) g.computeVertexNormals();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
      Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)));
    const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    (glow ? this.glow : this.body).push(g);
    if (edge) {
      const e = new THREE.BufferGeometry(); e.setAttribute('position', g.attributes.position.clone());
      const m = mergeVertices(e, 1e-3); m.computeVertexNormals(); this.edge.push(m);
    }
    return this;
  }
  eyes(x, y, z, gap = .3, r = .055) {   // 이 사이트의 그림에 나오는 얼굴
    for (const k of [-1, 1]) this.add(ball(r, 10), INK, { p: [x + k * gap / 2, y, z], edge: false });
    return this.add(torus(gap * .2, .02, PI, 10), INK, { p: [x, y - r * .8, z], r: [0, 0, PI], edge: false });
  }
  build() {
    const g = new THREE.Group();
    const mesh = (list, mat, shadow) => {
      if (!list.length) return;
      const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = m.receiveShadow = shadow; g.add(m);
    };
    mesh(this.body, toon, true); mesh(this.glow, lamp, false); mesh(this.edge, line, false);
    return g;
  }
}
