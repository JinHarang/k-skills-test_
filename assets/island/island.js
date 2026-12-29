/*
 * 하늘에 뜬 장난감 섬: 열세 역과 꼬마 전철
 * 박공지붕, 나무, 전철 배치 코드는 Lemo-Opuscar의 lowpoly-island, tilt-shift 데모를 고쳐 썼다.
 * https://github.com/lemomo-ai/lemo-opuscar  MIT License. 전문: assets/island/LICENSE-Lemo-Opuscar.txt
 * three.js  MIT License. 전문: assets/island/LICENSE-three.txt
 * 브라우저는 이 파일을 묶은 island.min.js를 읽는다. 묶는 방법은 README에 있다.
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

/* ── 되풀이해서 쓰는 소품 ── */
export function tree(k, x, z, s = 1, y = 0) {
  k.add(cyl(.07, .1, .5 * s, 8), '#a5623c', { p: [x, y + .25 * s, z] });
  if (hash(x * 3 + z) > .5) {
    k.add(new THREE.ConeGeometry(.5, .8, 9), '#38a67a', { p: [x, y + .8 * s, z], s });
    k.add(new THREE.ConeGeometry(.38, .7, 9), '#46b98a', { p: [x, y + 1.25 * s, z], s });
  } else k.add(new THREE.IcosahedronGeometry(.52, 1), '#7fdcae', { p: [x, y + .9 * s, z], s, r: [x, z, 0] });
}
export function frog(k, x, y, z, s = 1) {   // 몽글이
  k.add(ball(.5), MINT, { p: [x, y + .38 * s, z], s: [s * 1.12, s * .82, s] });
  for (const e of [-1, 1]) k.add(ball(.16), MINT, { p: [x + e * .27 * s, y + .74 * s, z + .08 * s], s });
  k.eyes(x, y + .5 * s, z + .49 * s, .34 * s, .055 * s);
  for (const e of [-1, 1]) k.add(ball(.08, 8), CORAL, { p: [x + e * .34 * s, y + .37 * s, z + .4 * s], s: [s, s * .6, s * .4], edge: false });
  k.add(ball(.36), CREAM, { p: [x, y + .27 * s, z + .2 * s], s: [s * 1.02, s * .72, s * .86], edge: false });
  k.add(cyl(.3, .3, .06, 16), '#38a67a', { p: [x, y + .82 * s, z], s: [s, 1, s] });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.add(ball(.15, 10), '#6d4f96', { p: [x + cos(a) * .15 * s, y + .98 * s, z + sin(a) * .15 * s], r: [sin(a) * .6, 0, -cos(a) * .6], s: [s * .7, s * 1.25, s * .7] }); }
  k.add(ball(.13, 10), PINK, { p: [x, y + 1.04 * s, z + .04 * s], s: [s * .8, s * 1.5, s * .8] });
}
const flakes = (k, list) => list.forEach(([x, y, z]) => k.add(ball(.08, 8), WHITE, { p: [x, y, z] }));

/* ── 열세 역. 노선도와 같은 순서다 ── */
export const BUILDINGS = {
  stock: k => [[-1.15, 1.1, .5, RED], [-.38, .8, .35, BLUE], [.38, 1.5, .6, RED], [1.15, 1.0, .8, BLUE]].forEach(([x, h, y, c]) => {   // 주가
    k.add(cyl(.05, .05, h + .8, 8), INK, { p: [x, y + h / 2, 0], edge: false });
    k.add(box(.62, h, .62, .16), c, { p: [x, y + h / 2, 0] }); k.eyes(x, y + h * .66, .33, .24, .045);
  }),
  cinema: k => {   // 영화
    k.add(box(2.7, 1.9, 1.3, .12), PURPLE, { p: [0, .95, 0] });
    k.add(box(1.7, 1.15, .1, .04), CREAM, { p: [0, .95, .66], glow: true });
    for (const e of [-1, 1]) { k.add(box(.48, 1.5, .22, .1), '#e2455a', { p: [e * 1.02, .82, .72] }); k.add(box(.2, 1.5, .2, .09), '#e2455a', { p: [e * .72, .86, .7] }); }
    for (let i = 0; i < 6; i++) k.add(cyl(.27, .27, .34, 14), i % 2 ? '#ff7484' : WHITE, { p: [-1.18 + i * .472, 1.72, .72], r: [PI / 2, 0, 0] });
    k.add(star(.42, .16), SUN, { p: [0, 2.36, .3] });
  },
  subway: k => {   // 지하철
    k.add(cyl(1.15, 1.15, 1.7, 26), WHITE, { p: [0, .35, -.1], r: [PI / 2, 0, 0], s: [1, 1, 1] });
    k.add(cyl(.86, .86, .2, 24), INK, { p: [0, .35, .72], r: [PI / 2, 0, 0], edge: false });
    k.add(box(.95, .62, .16, .1), GRASS, { p: [0, .5, .84] }); k.add(box(.66, .28, .1, .05), CREAM, { p: [0, .6, .92], glow: true });
    k.add(box(.95, .16, .18, .05), SUN, { p: [0, .28, .85], edge: false });
    k.add(cyl(.05, .05, 2.2, 8), INK, { p: [1.45, 1.1, .4], edge: false });
    k.add(cyl(.42, .42, .12, 24), WHITE, { p: [1.45, 2.2, .4], r: [PI / 2, 0, 0] }); k.add(torus(.25, .07), RED, { p: [1.45, 2.2, .48], edge: false });
  },
  cards: k => [[.62, -.22, -.28, LILAC], [-.02, 0, 0, SUN], [-.66, .22, .28, WHITE]].forEach(([x, tilt, z, c]) => {   // 판례 카드
    const at = (dx, dy, dz) => [x + dx * cos(tilt) - dy * sin(tilt), .1 + dx * sin(tilt) + dy * cos(tilt), z + dz];
    k.add(box(1.3, 1.75, .12, .1), c, { p: at(0, .95, 0), r: [0, 0, tilt] });
    k.add(box(.9, .16, .06, .03), INK, { p: at(0, 1.45, .06), r: [0, 0, tilt], edge: false });
    k.add(box(.9, .5, .06, .03), CORAL, { p: at(0, 1.0, .06), r: [0, 0, tilt], edge: false });
    k.add(box(.7, .1, .06, .03), INK, { p: at(-.1, .5, .06), r: [0, 0, tilt], edge: false });
  }),
  article: k => {   // 기사 쓰기
    k.add(box(2.1, .16, 1.7, .05), WHITE, { p: [-.2, .1, .1], r: [0, .16, 0] });
    for (let i = 0; i < 4; i++) k.add(box(i === 3 ? .8 : 1.5, .04, .1, .02), INK, { p: [-.25 - (i === 3 ? .3 : 0), .2, -.4 + i * .32], r: [0, .16, 0], edge: false });
    const r = [0, 0, -.42], at = d => [.1 + sin(.42) * d, .22 + cos(.42) * d, .35];
    k.add(new THREE.ConeGeometry(.24, .5, 6).rotateX(PI), CREAM, { p: at(.25), r }); k.add(new THREE.ConeGeometry(.09, .19, 6).rotateX(PI), INK, { p: at(.1), r, edge: false });
    k.add(cyl(.24, .24, 1.6, 6), CORAL, { p: at(1.3), r, flat: true }); k.add(cyl(.25, .25, .16, 12), WHITE, { p: at(2.18), r }); k.add(cyl(.22, .24, .26, 12), PINK, { p: at(2.38), r });
  },
  shop: k => {   // 캐릭터샵
    k.add(box(2.4, 1.5, 1.4, .1), WHITE, { p: [0, .75, 0] });
    k.add(box(1.1, .7, .08, .05), CREAM, { p: [-.45, .62, .7], glow: true }); k.add(box(.5, .95, .1, .06), CORAL, { p: [.68, .5, .7] });
    for (let i = 0; i < 6; i++) k.add(box(.44, .16, .95, .07), i % 2 ? WHITE : RED, { p: [-1.1 + i * .44, 1.42, .85], r: [.5, 0, 0] });
    k.add(star(.62, .24), '#ffc2d4', { p: [.5, 2.05, 0] }); k.eyes(.5, 2.1, .2, .26, .05); frog(k, -.62, 1.48, 0, .8);
  },
  assistant: k => {   // 개인 비서
    k.add(box(2.2, 1.45, .2, .12), WHITE, { p: [0, 1.1, 0] }); k.add(box(1.9, 1.12, .08, .05), '#cfeef0', { p: [0, 1.13, .1], glow: true });
    k.add(box(.9, .22, .06, .08), WHITE, { p: [-.35, 1.42, .16], edge: false }); k.add(box(1.0, .22, .06, .08), SUN, { p: [.32, 1.1, .16], edge: false }); k.add(box(.7, .22, .06, .08), WHITE, { p: [-.45, .78, .16], edge: false });
    k.add(box(.3, .4, .2, .05), LILAC, { p: [0, .25, -.02] }); k.add(box(1.0, .1, .5, .04), LILAC, { p: [0, .06, 0] });
    k.add(box(1.5, .12, .5, .05), LILAC, { p: [-.2, .1, .85] }); frog(k, 1.05, .05, .75, .95);
  },
  snow: k => {   // 눈 오는 날
    k.add(box(2.5, .2, 1.6, .05), LILAC, { p: [.2, .1, 0] }); k.add(box(2.1, .95, 1.2, .05), '#ffc2a8', { p: [.2, .65, 0] });
    for (let i = 0; i < 3; i++) k.add(box(.52, .62, .06, .03), SUN, { p: [-.4 + i * .6, .65, .61], glow: true });
    k.add(gable(2.9, 2.1, .95), PURPLE, { p: [.2, 1.1, 0] }); k.add(gable(2.6, .95, .48), WHITE, { p: [.2, 1.66, 0] });
    k.add(ball(.4), WHITE, { p: [-1.45, .32, .75] }); k.add(ball(.28), WHITE, { p: [-1.45, .84, .75] }); k.add(torus(.24, .08), RED, { p: [-1.45, .64, .75], r: [PI / 2, 0, 0] }); k.eyes(-1.45, .9, 1.02, .2, .035);
  },
  weather: k => {   // 날씨
    k.add(new THREE.ConeGeometry(1.1, 1.7, 7), '#7fb4e8', { p: [-.45, .85, -.2], flat: true }); k.add(new THREE.ConeGeometry(.5, .78, 7), WHITE, { p: [-.45, 1.36, -.2], flat: true });
    k.add(new THREE.ConeGeometry(.75, 1.1, 7), '#5b9df5', { p: [.6, .55, .1], flat: true }); k.add(new THREE.ConeGeometry(.34, .5, 7), WHITE, { p: [.6, .89, .1], flat: true });
    for (const [x, y, r] of [[.35, 2.35, .38], [.85, 2.5, .5], [1.4, 2.33, .36]]) k.add(ball(r), WHITE, { p: [x, y, .2] });
    k.eyes(.86, 2.46, .7, .28, .05); flakes(k, [[.4, 1.7, .5], [.9, 1.75, .6], [1.35, 1.6, .4], [1.1, 1.25, .6]]);
  },
  mongle: k => {   // 몽글이
    k.add(cyl(1.5, 1.5, .12, 32), '#6cc6f2', { p: [0, .04, .1], s: [1, 1, .74] });
    for (const [x, z, r] of [[-.95, .45, .34], [.95, .55, .3], [.75, -.45, .36]]) k.add(cyl(r, r, .08, 18), '#38a67a', { p: [x, .14, z] });
    k.add(cyl(.72, .72, .1, 24), '#46b98a', { p: [-.1, .15, -.05], s: [1, 1, .8] }); frog(k, -.1, .18, -.05, 1.35);
    k.add(ball(.14, 10), PINK, { p: [.95, .28, .55], s: [1, 1.2, 1] });
  },
  videos: k => {   // 영상 모음
    k.add(box(2.1, 1.5, .95, .22), '#ffd3dd', { p: [0, .95, 0] }); k.add(box(1.45, 1.05, .1, .14), CREAM, { p: [-.2, .98, .47], glow: true });
    k.add(new THREE.ConeGeometry(.32, .2, 3).rotateX(PI / 2).rotateZ(PI / 2), RED, { p: [-.22, .98, .56], s: [1, 1, .6] });
    for (const y of [1.25, .9]) k.add(cyl(.1, .1, .1, 12), INK, { p: [.78, y, .48], r: [PI / 2, 0, 0], edge: false });
    for (const e of [-1, 1]) { k.add(cyl(.035, .035, .95, 6), INK, { p: [e * .32, 2.05, 0], r: [0, 0, -e * .6], edge: false }); k.add(ball(.1, 10), SUN, { p: [e * .59, 2.45, 0] }); k.add(cyl(.09, .06, .3, 8), INK, { p: [e * .7, .1, 0], edge: false }); }
  },
  bus: k => {   // 창가 자리
    k.add(box(2.9, 1.5, 1.2, .24), BLUE, { p: [0, 1.05, 0] }).add(box(2.94, .2, 1.24, .08), SUN, { p: [0, .62, 0], edge: false });
    for (const x of [-.98, 0]) k.add(box(.8, .66, .08, .1), '#ffb27a', { p: [x, 1.24, .6], glow: true });
    k.add(box(.56, 1.02, .08, .08), CREAM, { p: [.92, 1.02, .6], glow: true }); frog(k, 0, 1.0, .62, .5);
    for (const x of [-.85, .85]) k.add(cyl(.3, .3, .2, 18), INK, { p: [x, .3, .56], r: [PI / 2, 0, 0] }).add(cyl(.13, .13, .22, 12), WHITE, { p: [x, .3, .58], r: [PI / 2, 0, 0], edge: false });
    k.add(cyl(.05, .05, 2.2, 8), INK, { p: [-1.75, 1.1, .5], edge: false }).add(cyl(.34, .34, .1, 20), SUN, { p: [-1.75, 2.2, .5], r: [PI / 2, 0, 0] }).add(box(.3, .18, .06, .04), INK, { p: [-1.75, 2.2, .57], edge: false });
  },
  studio: k => {   // 제작소
    k.add(cyl(1.15, 1.15, .16, 32), LILAC, { p: [-.45, 1.35, -.35], r: [PI / 2 - .12, 0, 0], s: [1.15, 1, 1] });
    for (const [x, y, c] of [[-1.3, 1.5, RED], [-1.05, 2.05, SUN], [-.4, 2.25, '#38a67a'], [.2, 2.05, BLUE], [.45, 1.5, PINK]]) k.add(ball(.19, 12), c, { p: [x, y, -.24 - (y - 1.35) * .12], s: [1, 1, .5] });
    k.add(cyl(.85, .95, .26, 28), PURPLE, { p: [-.4, .13, .55] }).add(cyl(.7, .7, .06, 28), WHITE, { p: [-.4, .28, .55], edge: false }); frog(k, -.4, .3, .55, 1);
    const r = [0, 0, -.28], at = d => [.95 + sin(.28) * d, cos(.28) * d, .3]; k.add(cyl(.09, .12, 1.7, 10), '#a5623c', { p: at(.95), r }).add(cyl(.17, .15, .26, 12), SUN, { p: at(1.85), r }).add(ball(.2, 12), CORAL, { p: at(2.12), r, s: [.8, 1.5, .8] });
  },
};
/* 전용 건물이 없는 새 작품은 색이 저마다 다른 집을 받는다 */
function cottage(k, n) {
  const roof = [CORAL, BLUE, PURPLE, '#38a67a', PINK][n % 5], wall = [WHITE, '#ffe9b8', '#dff2ff', '#ffd3dd'][n % 4];
  k.add(box(2, 1.3, 1.5, .08), wall, { p: [0, .65, 0] }); k.add(gable(2.5, 2, .95), roof, { p: [0, 1.28, 0] });
  k.add(box(.44, .8, .1, .06), roof, { p: [-.5, .42, .76] }); k.add(box(.6, .5, .08, .05), CREAM, { p: [.4, .72, .76], glow: true });
  k.add(cyl(.04, .04, 1, 6), INK, { p: [.6, 2.3, 0], edge: false }); k.add(new THREE.ConeGeometry(.2, .5, 3).rotateZ(-PI / 2), SUN, { p: [.86, 2.6, 0] });
}

/* ── 선로 ── */
const SIZE = 1.1;
class Loop extends THREE.Curve {
  constructor(rx, rz) { super(); this.rx = rx; this.rz = rz; this.arcLengthDivisions = 600; }
  getPoint(t, out = new THREE.Vector3()) { const a = PI + t * TAU; return out.set(cos(a) * this.rx, 0, sin(a) * this.rz); }
}
function ribbon(loop, w, y, color, h = .1) {
  const n = 160, pos = [], quad = (...v) => { for (const i of [0, 1, 2, 0, 2, 3]) pos.push(...v[i]); };
  const at = i => {
    const p = loop.getPointAt(i / n % 1), t = loop.getTangentAt(i / n % 1), f = (d, yy) => [p.x - t.z * d, yy, p.z + t.x * d];
    return [f(-w / 2, y + h), f(w / 2, y + h), f(-w / 2, y - .1), f(w / 2, y - .1)];
  };
  for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1); quad(a[0], a[1], b[1], b[0]); quad(a[1], a[3], b[3], b[1]); quad(a[2], a[0], b[0], b[2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return [g, color];
}

/* 누를 수 있는 상자가 화면에서 차지하는 자리. [왼쪽, 위, 오른쪽, 아래, 거리]를 화면의 1000분의 1로 센다 */
export function onScreen(mesh, cam) {
  const { width: w, height: h, depth: d } = mesh.geometry.parameters, p = new THREE.Vector3(), r = [1e4, 1e4, -1e4, -1e4]; mesh.updateWorldMatrix(true, false);
  for (let i = 0; i < 8; i++) { p.set(i & 1 ? w / 2 : -w / 2, i & 2 ? h / 2 : -h / 2, i & 4 ? d / 2 : -d / 2).applyMatrix4(mesh.matrixWorld).project(cam); const x = Math.round((p.x + 1) * 500), y = Math.round((1 - p.y) * 500); r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); }
  return [...r, Math.round(mesh.getWorldPosition(p).distanceTo(cam.position) * 10)];
}
export function createIsland(canvas, { stations = Object.keys(BUILDINGS), onPick = () => {}, onHover = () => {}, onTrain = () => {}, still = false, capture = false } = {}) {
  /* 역이 열한 개를 넘으면 섬과 선로가 그만큼 넓어진다 */
  const LEN = stations.length, GROW = Math.max(1, LEN / 11), RX = 8.6 * GROW, RZ = 5.9 * GROW, loop = new Loop(RX, RZ);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: capture });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 1, 200);
  const sun = new THREE.DirectionalLight('#ffffff', 2.5), sky = new THREE.HemisphereLight('#ffffff', '#cfe8ff', .95);
  sun.position.set(-9, 20, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -16 * GROW, right: 16 * GROW, top: 14 * GROW, bottom: -14 * GROW, near: 1, far: 50 + 20 * GROW });
  scene.add(sun, sky);
  const world = new THREE.Group(); scene.add(world);

  /* 땅 */
  const land = new Kit(), side = (list, s) => new THREE.LatheGeometry(list.map(p => new THREE.Vector2(...p)), 44).scale(GROW, 1, s * GROW);
  land.add(side([[0, -4.6], [3, -4.4], [6.5, -3.8], [9.8, -2.9], [11.8, -1.7], [12.3, -.7], [12.2, -.3], [0, -.3]], .76), EARTH);
  land.add(side([[0, -.75], [12.5, -.75], [12.85, -.55], [12.85, -.2], [12.6, 0], [0, 0]], .76), GRASS);
  land.add(...ribbon(loop, 1.0, .02, WHITE)); land.add(...ribbon(loop, .42, .06, INK, .09), { edge: false });
  for (const [x, z, s] of [[-3.4, -2.9, 1.1], [-4.4, -1.8, .9], [4.6, -2.4, 1.15], [5.3, -1.2, .9], [-5.4, .9, .85], [5.3, 1.6, .8], [-11.2, 1.9, .9], [11.3, 1.7, .9], [-9.9, -4.2, 1], [10.1, -4, .95], [.3, -3.9, .9]]) tree(land, x * GROW, z * GROW, s);
  /* 놀이터: 미끄럼틀, 그네, 시소 */
  land.add(cyl(2.1, 2.1, .1, 36), '#ffe9b8', { p: [-2.5, .04, 1.4], s: [1, 1, .8] });
  land.add(box(.9, .12, .9, .04), SUN, { p: [-3.4, 1.4, .9] });
  for (const [x, z] of [[-3.75, .55], [-3.05, .55], [-3.75, 1.25], [-3.05, 1.25]]) land.add(cyl(.055, .055, 1.9, 8), BLUE, { p: [x, .95, z] });
  land.add(box(1.95, .1, .62, .04), RED, { p: [-2.18, .78, .9], r: [0, 0, -.72] }); for (const e of [-1, 1]) land.add(box(1.95, .26, .08, .04), RED, { p: [-2.16, .86, .9 + e * .32], r: [0, 0, -.72] });
  land.add(gable(1.15, 1.15, .5), CORAL, { p: [-3.4, 1.9, .9] });
  land.add(box(1.9, .1, .3, .04), LILAC, { p: [-2.3, .42, 2.2], r: [0, .2, .2] }); land.add(new THREE.ConeGeometry(.26, .42, 10), INK, { p: [-2.3, .22, 2.2], edge: false });
  world.add(land.build());

  /* 대관람차 */
  const wheel = new THREE.Group(), rim = new Kit(), R = 1.9;
  for (const z of [-.26, .26]) { rim.add(torus(R, .07, TAU, 44), WHITE, { p: [0, 0, z] }); for (let i = 0; i < 4; i++) rim.add(cyl(.035, .035, R * 2, 6), WHITE, { p: [0, 0, z], r: [0, 0, i * PI / 4] }); }
  rim.add(cyl(.24, .24, .8, 16), SUN, { r: [PI / 2, 0, 0] }); wheel.add(rim.build());
  const cabins = [RED, SUN, BLUE, PINK, MINT, LILAC, CORAL, WHITE].map((c, i) => {
    const k = new Kit().add(box(.5, .46, .46, .14), c, { p: [0, -.34, 0] }).add(box(.34, .16, .06, .03), CREAM, { p: [0, -.28, .23], glow: true }), g = k.build();
    g.position.set(cos(i * PI / 4) * R, sin(i * PI / 4) * R, 0); wheel.add(g); return g;
  });
  wheel.position.set(1.9, 2.95, -.3); world.add(wheel);
  const legs = new Kit(); for (const e of [-1, 1]) for (const z of [-.55, .55]) legs.add(cyl(.08, .08, 3.15, 8), BLUE, { p: [1.9 + e * .62, 1.48, -.3 + z], r: [0, 0, e * .41] });
  legs.add(box(2.9, .16, 1.7, .06), WHITE, { p: [1.9, .06, -.3] }); world.add(legs.build());

  /* 역 */
  const hit = new THREE.MeshBasicMaterial({ visible: false }), hits = [];
  const stops = stations.map((kind, i) => {
    const p = loop.getPointAt(i / LEN), g = new THREE.Group(), k = new Kit(); BUILDINGS[kind] ? BUILDINGS[kind](k) : cottage(k, i);
    const house = k.build(), a = Math.atan2(p.z / RZ, p.x / RX);
    g.position.set(cos(a) * (RX + 2.15), 0, sin(a) * (RZ + (p.z > 0 ? 1.95 : 1.75))); house.scale.setScalar(SIZE); g.add(house); world.add(g);
    const mark = new Kit().add(cyl(.44, .44, .1, 24), INK, { p: [p.x, .13, p.z], edge: false }).add(cyl(.29, .29, .12, 24), WHITE, { p: [p.x, .14, p.z], edge: false }).build(); world.add(mark);
    const h = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.7, 2.4), hit); h.position.y = 1.2; h.userData.i = i; g.add(h); hits.push(h);
    return { house, at: i / LEN, hop: 9 };
  });

  /* 전철: 앞 칸에 얼굴이 있다. 칸마다 선로 위 두 점을 잡아 방향을 정한다 (Lemo-Opuscar tilt-shift) */
  const CAR = 1.72, cars = [0, 1, 2].map(i => {
    const k = new Kit(), L = 1.55;
    k.add(box(L, .86, .92, .2), GRASS, { p: [0, .72, 0] }).add(box(L + .02, .28, .95, .1), SUN, { p: [0, .42, 0] });
    for (const z of [-.47, .47]) for (const x of [-.42, 0, .42]) k.add(box(.3, .32, .05, .06), CREAM, { p: [x, .84, z], glow: true });
    for (const x of [-.45, .45]) for (const z of [-.32, .32]) k.add(cyl(.17, .17, .14, 14), WHITE, { p: [x, .2, z], r: [PI / 2, 0, 0] });
    if (i === 0) {
      k.add(box(.1, .5, .74, .12), WHITE, { p: [L / 2 - .01, .84, 0] });
      for (const z of [-.17, .17]) { k.add(ball(.06, 10), INK, { p: [L / 2 + .06, .88, z], edge: false }); k.add(ball(.075, 8), CORAL, { p: [L / 2 + .02, .62, z * 2], s: [.4, .7, 1], edge: false }); }
      k.add(torus(.08, .02, PI, 10), INK, { p: [L / 2 + .06, .8, 0], r: [0, PI / 2, PI], edge: false });
    }
    const g = k.build(); world.add(g); return g;
  });
  const grab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 1.8), hit); grab.position.y = .7; grab.userData.train = true; cars[0].add(grab); hits.push(grab);
  const loopLen = loop.getLength(), va = new THREE.Vector3(), vb = new THREE.Vector3(), mod = x => ((x % 1) + 1) % 1;
  function placeTrain(u) {
    cars.forEach((c, i) => {
      const m = u - (i - 1) * CAR / loopLen, d = .55 / loopLen;
      loop.getPointAt(mod(m + d), va); loop.getPointAt(mod(m - d), vb);
      c.position.set((va.x + vb.x) / 2, .12, (va.z + vb.z) / 2); c.rotation.y = Math.atan2(-(va.z - vb.z), va.x - vb.x);
    });
  }

  /* 구름 */
  const clouds = [[-13.5, 2.6, -6, 1.1], [13.4, 4.4, -7, 1.25], [12.4, -3.4, 5, .9], [-11.5, -3.9, 5.5, .8]].map(([x, y, z, s], i) => {
    x *= GROW; z *= GROW; const k = new Kit(); for (const [a, b, r] of [[-1.1, 0, .6], [-.25, .3, .85], [.7, .1, .7], [1.35, -.1, .45]]) k.add(ball(r, 18), WHITE, { p: [a, b, 0] });
    const g = k.build(); g.scale.setScalar(s); g.position.set(x, y, z); g.userData = { x, y, i }; scene.add(g); return g;
  });

  /* 상태 */
  let u = 0, v = 0, target = 0, held = null, dwell = 1.2, night = 0, nightTo = 0, last = 0, raf = 0, time = 0, shown = false, slow = 0, px = 0;
  let yaw = 0, yawTo = 0, tilt = 0, tiltTo = 0, drag = null, W = 1, H = 1;
  const DAY = { sun: new THREE.Color('#ffffff'), sky: new THREE.Color('#ffffff'), ground: new THREE.Color('#cfe8ff') };
  const NIGHT = { sun: new THREE.Color('#8f9bff'), sky: new THREE.Color('#7f7fe0'), ground: new THREE.Color('#3a3680') };
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();

  function advance(dt) {
    time += dt;
    const d = target - u;
    if (Math.abs(d) < .0008 && Math.abs(v) < .004) {
      u = target; v = 0;
      if (held === null && !still) { dwell -= dt; if (dwell <= 0) { target += 1 / LEN; dwell = 1.5; } }
    } else {
      const top = held === null ? .034 : .2, want = clamp(d * 3.2, -top, top);
      v += clamp(want - v, -.32 * dt, .32 * dt) + (want - v) * Math.min(1, dt * 3); u += v * dt;
    }
    placeTrain(u);
    wheel.rotation.z = time * .16; cabins.forEach(c => { c.rotation.z = -wheel.rotation.z + sin(time * 1.3 + c.position.x) * .06; });
    for (const s of stops) { s.hop += dt; const q = s.hop < 1.1 ? Math.exp(-s.hop * 4.2) * sin(s.hop * 15) : 0; s.house.scale.set(SIZE * (1 - q * .1), SIZE * (1 + q * .22), SIZE * (1 - q * .1)); }
    for (const c of clouds) c.position.set(c.userData.x + sin(time * .11 + c.userData.i * 2) * .7, c.userData.y + sin(time * .4 + c.userData.i) * .12, c.position.z);
    world.position.y = sin(time * .7) * .13;
    if (!drag) yawTo *= Math.exp(-dt * .5);
    yaw += (yawTo - yaw) * Math.min(1, dt * 6); tilt += (tiltTo - tilt) * Math.min(1, dt * 4); world.rotation.set(tilt, yaw, 0);
    night += (nightTo - night) * Math.min(1, dt * 3.5);
    sun.color.lerpColors(DAY.sun, NIGHT.sun, night); sky.color.lerpColors(DAY.sky, NIGHT.sky, night); sky.groundColor.lerpColors(DAY.ground, NIGHT.ground, night);
    sun.intensity = 2.5 - night * 1.1; sky.intensity = .95 + night * .5; lamp.color.setRGB(1, 1 - night * .06, 1 - night * .28);
  }
  function draw() {
    renderer.render(scene, camera);
    cars[0].getWorldPosition(va); va.y += 1.7; va.project(camera); onTrain((va.x + 1) / 2 * W, (1 - va.y) / 2 * H);
  }
  function tick(now) {
    raf = 0; if (!shown) return;
    const gap = (now - last) / 1000; last = now;
    advance(Math.min(.05, gap)); draw();
    if (gap > .04 && gap < .5) { if (++slow > 24 && px > 1) { px = Math.max(1, px - .5); slow = 0; resize(); } } else slow = Math.max(0, slow - .5);   // 느린 기기에서는 해상도를 낮춘다
    if (!still) kick();
  }
  function kick() { if (!raf && shown && !capture) raf = requestAnimationFrame(tick); }
  function settle() { if (!still) return kick(); u = target; v = 0; night = nightTo; yaw = yawTo; for (let i = 0; i < 2; i++) advance(0); if (W > 1) draw(); }   // 움직임 줄이기: 바뀐 결과만 그린다
  /* frame: 섬 중심을 둘 자리(0~1)와 섬이 차지할 너비, 높이 비율 */
  let frame = { x: .5, y: .5, w: 1, h: 1 }, focus = { x: 0, z: 0, k: 1 };
  function resize(next) {
    if (next) frame = next;
    [W, H] = capture || [Math.max(1, canvas.parentElement.clientWidth), Math.max(1, canvas.parentElement.clientHeight)];
    if (!px) px = capture ? 1 : Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(px); renderer.setSize(W, H, false);
    const t = Math.tan(12 * PI / 180), dist = GROW * Math.max(27.5 / (2 * t * (W / H) * frame.w), 20.5 / (2 * t * frame.h));
    const e = .52; camera.aspect = W / H; camera.position.set(focus.x, sin(e) * dist * focus.k, focus.z + cos(e) * dist * focus.k); camera.lookAt(focus.x, -.25, focus.z); camera.far = dist + 60 * GROW; camera.near = Math.max(1, dist * focus.k - 40 * GROW);
    camera.setViewOffset(W, H, (.5 - frame.x) * W, (.5 - frame.y) * H, W, H); camera.updateProjectionMatrix();
    line.uniforms.w.value = 2 * t / H * clamp(W * frame.w / 420, 1.3, 2.5);
    if (still) settle(); else kick();
  }
  function goTo(i) { const near = i / LEN; held = i; target = near + Math.round(u - near); if (stops[i].hop > .5) stops[i].hop = 0; settle(); }

  /* 가리키기, 누르기, 돌려 보기 */
  function find(e) {
    const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ptr, camera); return ray.intersectObjects(hits, false)[0]?.object.userData;
  }
  let over = null;
  canvas.addEventListener('pointermove', e => {
    if (drag) { drag.far = Math.max(drag.far, Math.abs(e.clientX - drag.x)); if (drag.far > 6) { yawTo = clamp(drag.yaw + (e.clientX - drag.x) / W * 1.8, -.6, .6); canvas.style.cursor = 'grabbing'; settle(); } return; }
    if (e.pointerType !== 'mouse') return;
    if (!still) { const r = canvas.getBoundingClientRect(); tiltTo = ((e.clientY - r.top) / r.height - .5) * .07; }
    const f = find(e), key = f ? (f.train ? 'train' : f.i) : null;
    canvas.style.cursor = f ? 'pointer' : 'grab';
    if (key !== over) { over = key; onHover(typeof key === 'number' ? key : null); }
  });
  canvas.addEventListener('pointerdown', e => { if (!e.button) { drag = { x: e.clientX, yaw: yawTo, far: 0 }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointerup', e => { const d = drag; drag = null; canvas.style.cursor = 'grab'; if (d && d.far <= 6) { const f = find(e); if (f) onPick(f.train ? 'train' : f.i); } });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerleave', () => { tiltTo = 0; over = null; onHover(null); });
  /* 그래픽 장치가 끊기면 알리고, 돌아오면 이어서 그린다 */
  let lost = false, wake = () => {};
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; shown = false; canvas.dispatchEvent(new CustomEvent('island-lost')); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; resize(); wake(); canvas.dispatchEvent(new CustomEvent('island-back')); });

  if (!capture) {
    let seen = false; wake = () => { const on = seen && !lost && !document.hidden; if (on && !shown) { shown = true; last = performance.now(); still ? settle() : kick(); } else if (!on) shown = false; };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(canvas);
    document.addEventListener('visibilitychange', wake);
  }
  placeTrain(0);
  return {
    resize, goTo, release() { held = null; dwell = 1; settle(); },
    setNight(on, now) { nightTo = on ? 1 : 0; if (now) night = nightTo; settle(); },
    /* 영상용: 정해진 시각의 장면을 그린다 */
    pose({ time: at, u: where, yaw: turn = 0, night: dark = 0, hops = {}, look = { x: 0, z: 0, k: 1 } }) {
      time = at; u = target = where; v = 0; held = 0; yaw = yawTo = turn; night = nightTo = dark; focus = look;
      stops.forEach((s, i) => { s.hop = hops[i] ?? 9; }); resize(); advance(0); draw();
    },
    boxes: () => hits.map(h => [h.userData.train ? 'train' : h.userData.i, onScreen(h, camera)]),
    info: renderer.info,
  };
}
