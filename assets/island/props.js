/*
 * 배경 풍경(land.js)에 놓는 입체 소품. 역의 입체 장면과 같은 조각, 재질, 빛, 겉선으로 그려 그림체가 같다.
 * 브라우저가 바로 읽는 파일이 아니다. 여기서 구운 그림이 assets/land/*.webp, 자리표가 assets/land/art.js다.
 * 다시 굽는 방법은 README에 있다.
 */
import * as THREE from 'three';
import { Kit, box, cyl, ball, torus, star, toon, lamp, line, TAU, INK, WHITE, SUN, CORAL, BLUE, LILAC, PURPLE, MINT, PINK, CREAM, frog } from './island.js';
const { PI, sin, cos } = Math, cone = (r, h, n = 18) => new THREE.ConeGeometry(r, h, n);
const LEAF = ['#57c99a', '#6ad6a8'], NIGHT = ['#6f7cc4', '#8490d6'], ICE = ['#4a92d8', '#67aaea'];

/* 겉선은 멀수록 옅다. 앞쪽 입체 장면만 진한 남색이라 배경이 뒤로 물러나 보인다 */
const mix = (a, b, t) => `#${new THREE.Color(a).convertLinearToSRGB().lerp(new THREE.Color(b).convertLinearToSRGB(), t).convertSRGBToLinear().getHexString()}`, NEAR = '#3b3769', far = (c, t = .5) => mix(c, INK, t);

/* 크기는 1칸이 배경 그림의 40이고, (0, 0)이 land.js에서 놓는 자리다 */
const pine = ([a, b], snow) => k => {
  k.add(cyl(.2, .26, 1, 10), '#b9764a', { p: [0, .4, 0] });
  for (let i = 0; i < 3; i++) {
    const r = 1.42 - i * .33, h = 1.6, y = .72 + i * .92;
    k.add(cone(r, h), i % 2 ? b : a, { p: [0, y + h / 2, 0] });
    if (snow) k.add(cone(r * .62, h * .62), WHITE, { p: [0, y + h * .69 + .05, 0], s: 1.04, edge: false, glow: true });
  }
};
const bush = ([a, b], snow) => k => {
  for (const [x, y, r, c, z] of [[-.78, .5, .66, a, 0], [.05, .82, .92, b, -.1], [.86, .5, .68, a, .05]]) {
    k.add(ball(r, 22), c, { p: [x, y, z] });
    if (snow) k.add(ball(r * .9, 40), WHITE, { p: [x, y + r * .42, z + .06], s: [.94, .66, 1], edge: false });
  }
};
const house = (wall, h) => k => {
  k.add(box(2.1, h, 1.3, .1), wall, { p: [0, h / 2, 0] }).add(box(2.2, .2, 1.4, .08), mix(wall, WHITE, .45), { p: [0, h + .06, 0] }); if (h > 4) k.add(box(.7, .5, .6, .08), mix(wall, WHITE, .2), { p: [-.4, h + .36, 0] });
};
const windows = (h, c, glow) => k => { for (let y = h - .72; y > .5; y -= .92) for (const x of [-.5, .5]) k.add(box(.52, .5, .06, .06), c, { p: [x, y, .66], glow, edge: false }); };
const mound = c => k => k.add(ball(1, 40), c, { s: [9, 3, 2] });
const car = c => k => {
  k.add(box(2.9, .85, 1.3, .28), c, { p: [0, .78, 0] }).add(box(1.65, .8, 1.14, .24), c, { p: [-.1, 1.42, 0] }).add(box(2.96, .2, 1.36, .08), WHITE, { p: [0, .52, 0] });
  for (const x of [-.46, .27]) k.add(box(.58, .44, .06, .08), '#dff2ff', { p: [x, 1.46, .57], edge: false });
  for (const x of [-.82, .82]) k.add(cyl(.38, .38, .26, 20), '#4b4690', { p: [x, .38, .6], r: [PI / 2, 0, 0] }).add(cyl(.16, .16, .3, 14), WHITE, { p: [x, .38, .62], r: [PI / 2, 0, 0], edge: false });
  k.add(ball(.13, 10), SUN, { p: [1.42, .82, .4], glow: true });
};
const seat = c => k => {
  k.add(box(2.4, 2.7, .5, .3), c, { p: [0, .45, 0] }).add(box(1.9, .9, .1, .2), new THREE.Color(c).lerp(new THREE.Color('#fff'), .16), { p: [0, 1.1, .26], edge: false });
  for (const e of [-1, 1]) k.add(box(.42, 1.6, .9, .16), c, { p: [e * 1.35, -.4, .15] });
};
const fan = c => k => { k.add(ball(.8, 22), c, { p: [0, .95, 0], s: [1, .92, .9] }); for (const e of [-1, 1]) k.add(ball(.28, 14), c, { p: [e * .5, 1.56, 0] }).add(ball(.1, 10), CORAL, { p: [e * .48, .8, .62], s: [1, .6, .5], edge: false, glow: true }); k.eyes(0, 1.02, .7, .52, .085); };
const flag = (c, yaw) => k => { const s = new THREE.Shape(); s.moveTo(-.6, 0); s.lineTo(.6, 0); s.lineTo(0, -1.3); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }), c, { r: [.06, yaw, 0] }); };
const balloon = c => k => { k.add(ball(.86, 26), c, { s: [1, 1.18, 1] }).add(cone(.17, .24, 12), c, { p: [0, -1.1, 0] }).add(ball(.15, 12), WHITE, { p: [-.36, .42, .72], s: [.8, 1.4, .4], glow: true, edge: false }); };
const cloud = k => { for (const [x, y, r] of [[-1.55, .1, .68], [-.62, .5, .92], [.55, .62, 1.05], [1.55, .14, .74], [0, -.02, .8]]) k.add(ball(r, 26), WHITE, { p: [x, y, 0], s: [1, 1, .8] }); };
const drift = c => k => k.add(ball(1, 40), c, { s: [2.7, .62, 1.5], edge: false }).add(ball(1, 36), c, { p: [1.7, 0, .35], s: [1.7, .4, 1.1], edge: false });
/* 면마다 밝기가 다른 산. 눈은 들쭉날쭉하게 덮인다 */
const crag = (k, r, h, light, dark, drop, grow = 1) => {
  const n = 9, at = i => { const a = i / n * TAU + .25, f = drop(i % n); return [sin(a) * r * f * grow, -h * f, cos(a) * r * f * grow]; };
  for (let i = 0; i < n; i++) {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, .02, 0, ...at(i), ...at(i + 1)], 3)); g.computeVertexNormals();
    const a = (i + .5) / n * TAU + .25, lit = Math.round((.5 - .5 * sin(a + .35)) * 4) / 4; k.add(g, mix(dark, light, lit), { glow: true, edge: false });
  }
};
const petal = (k, c, x, y, z, r, s) => k.add(ball(.3, 16), c, { p: [x, y, z], r, s });
/* 떠 있는 작은 섬. 바위는 깎인 면마다 밝기가 다르고, 풀이 가장자리로 흘러내린다. 위에 얹는 것(top)만 섬마다 다르다 */
const isle = (seed, top) => k => {
  const n = 11, rnd = i => { const v = sin((i + seed * 17) * 127.1) * 43758.5; return v - Math.floor(v); };
  const rings = [[1.66, -.1], [1.5, -.62], [1.06, -1.12], [.62, -1.62], [.2, -2.08]].map(([r, y], q) => Array.from({ length: n }, (_, i) => { const a = (i + q * .5) / n * TAU, f = q ? .86 + rnd(i + q * 13) * .26 : 1; return [sin(a) * r * f, y - (q ? rnd(i + q * 31) * .2 : 0), cos(a) * r * f]; }));
  const core = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...rings.flat(2), 0, -2.2, 0], 3)), index = [];
  const tri = (a, b, c, q, i) => { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([a, b, c].flatMap(([x, y, z]) => [x * 1.012, y, z * 1.012]), 3)); g.computeVertexNormals(); const v = g.attributes.normal, lit = Math.round(Math.max(0, Math.min(1, .5 - v.getX(0) * .5 + v.getY(0) * .3 + (rnd(i + q * 7) - .5) * .16)) * 5) / 5; k.add(g, mix('#a8704a', '#eab982', lit), { glow: true, edge: false }); };
  for (let q = 0; q < rings.length; q++) for (let i = 0; i < n; i++) {
    const m = (i + 1) % n, a = q * n + i, b = q * n + m, A = rings[q][i], B = rings[q][m];
    if (q === rings.length - 1) { index.push(a, n * rings.length, b); tri(A, [0, -2.2, 0], B, q, i); continue; }
    const c = a + n, d = b + n, C = rings[q + 1][i], D = rings[q + 1][m]; index.push(a, c, b, b, c, d); tri(A, C, B, q, i); tri(B, C, D, q, i + 5);
  }
  core.setIndex(index); core.computeVertexNormals(); k.add(core, '#c98d5b', { glow: true });
  k.add(cyl(1.74, 1.8, .3, 40), LEAF[0], { p: [0, .02, 0] }).add(cyl(1.62, 1.74, .1, 40), LEAF[1], { p: [0, .2, 0], edge: false });
  for (let i = 0; i < 12; i++) { const a = (i + rnd(i) * .5) / 12 * TAU; k.add(ball(.25, 16), LEAF[0], { p: [sin(a) * 1.62, -.14 - rnd(i + 40) * .1, cos(a) * 1.62], s: [1, .9 + rnd(i + 50) * .7, .8] }); }
  for (const [x, y, r] of [[1.5, -1.5, .15], [-1.32, -1.78, .11]]) k.add(new THREE.IcosahedronGeometry(r, 0), '#d79f6b', { p: [x, y, .2], r: [.4, .7, .2] });
  top(k);
};
const fir = (k, x, z, s) => { k.add(cyl(.16 * s, .2 * s, .6 * s, 10), '#b9764a', { p: [x, .24 + .2 * s, z] }); for (let i = 0; i < 3; i++) k.add(cone((.78 - i * .17) * s, .84 * s, 18), LEAF[i % 2], { p: [x, .24 + (.8 + i * .46) * s, z] }); };
const oak = (k, x, z, s) => k.add(cyl(.12 * s, .17 * s, .8 * s, 10), '#b9764a', { p: [x, .24 + .35 * s, z] }).add(ball(.62 * s, 22), LEAF[0], { p: [x, .24 + 1.12 * s, z] }).add(ball(.36 * s, 18), LEAF[1], { p: [x - .4 * s, .24 + .86 * s, z + .22 * s] });
const bud = (k, x, z, c) => k.add(ball(.12, 12), c, { p: [x, .34, z] });
const stone = (k, x, z, r) => k.add(ball(r, 14), '#e4e2f4', { p: [x, .24, z], s: [1.2, .8, 1] });
const wood = k => { fir(k, -.5, -.35, 1.12); fir(k, .52, -.5, .86); fir(k, .02, .32, .68); k.add(cyl(.1, .13, .3, 12), CREAM, { p: [.92, .34, .52] }).add(ball(.27, 20), CORAL, { p: [.92, .52, .52], s: [1, .72, 1] }).add(ball(.06, 8), WHITE, { p: [.84, .62, .73], glow: true, edge: false }).add(ball(.045, 8), WHITE, { p: [1.02, .58, .75], glow: true, edge: false }); stone(k, -1.05, .62, .2); bud(k, -.62, .98, SUN); };
const home = k => {
  k.add(box(1.14, .84, .9, .08), CREAM, { p: [-.28, .62, -.1] }).add(cone(1.02, .78, 4).rotateY(PI / 4), CORAL, { p: [-.28, 1.4, -.1], s: [1, 1, .86] }).add(box(.2, .5, .2, .04), WHITE, { p: [.12, 1.56, -.25] });
  k.add(box(.28, .5, .06, .05), '#b9764a', { p: [-.5, .48, .37], edge: false }).add(box(.28, .28, .06, .05), SUN, { p: [.02, .68, .37], glow: true, edge: false });
  for (const [x, y, r] of [[.2, 2.04, .13], [.36, 2.32, .18]]) k.add(ball(r, 14), WHITE, { p: [x, y, -.25] });
  for (const [x, z, r] of [[-.48, .72, .15], [-.38, 1.04, .17], [-.2, 1.36, .19]]) k.add(cyl(r, r, .05, 16), CREAM, { p: [x, .27, z], edge: false });
  oak(k, .98, -.12, .84); for (const [x, z, c] of [[.42, .98, PINK], [.72, .82, SUN], [-1.12, .7, LILAC]]) bud(k, x, z, c);
};
const fall = k => {
  k.add(cyl(.86, .86, .05, 32), '#d9f3fe', { p: [.2, .26, .42], s: [1.08, 1, 1.02], edge: false, glow: true }).add(cyl(.76, .76, .06, 32), '#7cc8f4', { p: [.2, .27, .44], s: [1.08, 1, 1.06], edge: false, glow: true });
  k.add(box(.8, .14, .78, .06), '#7cc8f4', { p: [.3, .24, 1.52], edge: false, glow: true }).add(box(.8, 1.66, .16, .07), '#7cc8f4', { p: [.3, -.52, 1.88], glow: true });
  for (const [x, y, h] of [[.08, -.3, .8], [.34, -.62, 1], [.54, -.2, .5]]) k.add(box(.08, h, .04, .02), WHITE, { p: [x, y, 1.98], edge: false, glow: true });
  for (const [x, y, r] of [[-.04, -1.36, .2], [.28, -1.46, .25], [.62, -1.36, .19]]) k.add(ball(r, 16), WHITE, { p: [x, y, 1.9] });
  oak(k, -.86, -.42, 1.06); fir(k, .74, -.82, .72); stone(k, -.52, 1.12, .22); stone(k, 1.12, .92, .17); bud(k, -1.12, .74, PINK); k.add(cyl(.2, .2, .05, 18), LEAF[0], { p: [.5, .33, .3], edge: false });
};
const ISLE = { ground: false, e: .34, rim: 3, res: 2.4 };
/* 누르면 튀어나오는 것 */
const drop = c => k => k.add(ball(.42, 24), c, { p: [0, -.1, 0] }).add(cone(.355, .62, 24), c, { p: [0, .37, 0] }).add(ball(.1, 10), WHITE, { p: [-.15, 0, .36], s: [.8, 1.4, .5], glow: true, edge: false });
const flower = c => k => {
  k.add(cyl(.07, .09, 1.1, 10), LEAF[0], { p: [0, .5, 0] }); petal(k, LEAF[1], .32, .28, .05, [0, 0, -.9], [.55, 1.2, .4]); petal(k, LEAF[0], -.28, .2, .05, [0, 0, .9], [.5, 1.05, .4]);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + PI / 2; k.add(ball(.27, 18), c, { p: [cos(a) * .32, 1.28 + sin(a) * .32, 0], s: [1, 1, .6] }); } k.add(ball(.22, 16), '#ffb84d', { p: [0, 1.28, .12], s: [1, 1, .7] });
};
const fish = (c, fin) => k => {
  k.add(ball(.62, 28), c, { s: [1.3, .82, .62] }).add(cone(.42, .6, 20), fin, { p: [-1, 0, 0], r: [0, 0, -PI / 2], s: [1, 1, .4] }).add(cone(.26, .42, 16), fin, { p: [-.05, .58, 0], r: [0, 0, .35], s: [1, 1, .4] });
  k.add(ball(.085, 12), INK, { p: [.42, .1, .34], edge: false }).add(ball(.09, 10), CORAL, { p: [.34, -.12, .34], s: [1, .6, .5], edge: false, glow: true }).add(torus(.09, .024, PI, 12), INK, { p: [.55, -.05, .3], r: [0, .5, PI], edge: false });
};
const face = (z, y, gap, r) => k => { k.eyes(0, y, z, gap, r); for (const e of [-1, 1]) k.add(ball(r * 1.7, 12), '#ffb0a3', { p: [e * gap * .85, y - gap * .3, z], s: [1, .6, .3], edge: false, glow: true }); };

/* 개인 비서의 방 */
const WOOD = ['#e2a56e', '#f0bd8a', '#c98a5e'];
const portrait = k => {   // 못에 걸린 몽글이 초상화
  k.add(ball(.13, 12), SUN, { p: [1.62, .62, 0] }); for (const e of [-1, 1]) k.add(cyl(.035, .035, 1.3, 6), INK, { p: [1.62 + e * .55, .31, -.05], r: [0, 0, e * 1.06], edge: false });
  k.add(box(2.7, 3.2, .1, .04), '#cfeafc', { p: [1.62, -1.87, -1.3], glow: true, edge: false }).add(ball(1, 26), '#a5e6c9', { p: [1.62, -3.25, -1.2], s: [1.45, .5, .1], glow: true, edge: false }).add(ball(.3, 18), SUN, { p: [2.45, -.95, -1.2], s: [1, 1, .2], glow: true, edge: false });
  for (const y of [0, -3.75]) k.add(box(3.4, .42, .44, .14), WOOD[0], { p: [1.62, y, .1] }); for (const x of [0, 3.25]) k.add(box(.42, 4.1, .44, .14), WOOD[0], { p: [x, -1.87, .1] });
  for (const y of [-.25, -3.5]) k.add(box(2.86, .1, .3, .04), WOOD[1], { p: [1.62, y, .16], edge: false }); for (const x of [.25, 3]) k.add(box(.1, 3.2, .3, .04), WOOD[1], { p: [x, -1.87, .16], edge: false });
  frog(k, 1.62, -3.35, -.45, 1.75);
};
const sash = k => {   // 커튼을 묶어 둔 창
  for (const y of [-.2, -4.05]) k.add(box(5.75, .42, .4, .14), WHITE, { p: [2.87, y, 0] }); for (const x of [.2, 5.55]) k.add(box(.42, 4.2, .4, .14), WHITE, { p: [x, -2.12, 0] });
  k.add(box(.24, 3.7, .24, .08), WHITE, { p: [2.87, -2.12, 0] }).add(box(5.2, .24, .24, .08), WHITE, { p: [2.87, -2.12, 0] }).add(box(6.7, .34, 1.1, .12), WOOD[0], { p: [2.87, -4.42, .3] });
  k.add(cyl(.11, .11, 8.1, 12).rotateZ(PI / 2), WOOD[2], { p: [2.87, .52, .45] }); for (const e of [-1, 1]) k.add(ball(.24, 16), SUN, { p: [2.87 + e * 4.1, .52, .45] });
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) {
    const c = i % 2 ? '#ffab9d' : CORAL, x = 2.87 + e * (3.72 - i * .4), tie = 2.87 + e * (3.72 - i * .17), dx = tie - x, h = Math.hypot(dx, 2.7);
    k.add(cyl(.24, .15, h, 14), c, { p: [(x + tie) / 2, .45 - 1.35, .5 + (i % 2) * .08], r: [0, 0, Math.atan2(dx, 2.7)] }); const x2 = 2.87 + e * (3.78 - i * .3), d2 = x2 - tie; k.add(cyl(.14, .23, 1.5, 14), c, { p: [(x2 + tie) / 2, -3, .5 + (i % 2) * .08], r: [0, 0, Math.atan2(d2, 1.5)] }).add(ball(.23, 14), c, { p: [x2, -3.74, .5 + (i % 2) * .08], s: [1, .5, 1] });
  }
  for (const e of [-1, 1]) k.add(box(.86, .24, .6, .11), SUN, { p: [2.87 + e * 3.46, -2.26, .52] });
  /* 창턱의 작은 화분 */
  k.add(cyl(.36, .27, .52, 18), MINT, { p: [2.05, -3.98, .55] }).add(cyl(.4, .4, .13, 18), WHITE, { p: [2.05, -3.72, .55] }).add(ball(.42, 20), LEAF[0], { p: [2.05, -3.24, .55], s: [.86, 1.12, .86] }); for (const [x, y] of [[-.16, .1], [.16, .22], [0, -.12]]) k.add(ball(.045, 6), WHITE, { p: [2.05 + x, -3.24 + y, .93], glow: true, edge: false }); k.add(ball(.13, 12), PINK, { p: [2.05, -2.72, .58] });
};
const view = k => {   // 창밖 풍경. 넘치는 곳은 land.js에서 창틀에 맞춰 자른다
  k.add(ball(1, 40), '#a5e6c9', { p: [1.3, -4.5, -2], s: [3, 1.9, .5], glow: true }).add(ball(1, 40), '#7fdcae', { p: [4.7, -4.7, -1], s: [2.8, 1.75, .5], glow: true });
  for (const [x, y, s] of [[3.7, -3.3, .6], [4.45, -3.2, .78]]) { k.add(cyl(.1 * s, .14 * s, .5 * s, 8), '#b9764a', { p: [x, y, 0] }); for (let i = 0; i < 3; i++) k.add(cone((.66 - i * .15) * s, .8 * s, 16), LEAF[0], { p: [x, y + (.5 + i * .45) * s, 0] }); }
  k.add(box(.62, .5, .3, .04), CREAM, { p: [.98, -3.0, 0] }).add(cone(.56, .46, 4).rotateY(PI / 4), CORAL, { p: [.98, -2.53, 0], s: [1, 1, .6] });
  for (const [x, y, r] of [[1.1, -1.12, .24], [1.42, -1.0, .33], [1.8, -1.12, .24]]) k.add(ball(r, 18), WHITE, { p: [x, y, 0], s: [1, 1, .6] });
};
const clock = k => {   // 바늘은 land.js에서 그려 진짜 시각을 가리킨다
  for (const e of [-1, 1]) k.add(ball(.46, 20), MINT, { p: [e * .86, 1.12, -.05], s: [1, 1, .6] }).add(ball(.24, 16), '#d4f6e4', { p: [e * .86, 1.14, .2], s: [1, 1, .4], edge: false });
  k.add(cyl(1.42, 1.42, .4, 48).rotateX(PI / 2), MINT, {}).add(cyl(1.14, 1.14, .1, 48).rotateX(PI / 2), WHITE, { p: [0, 0, .2], glow: true, edge: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.add(ball(i % 3 ? .05 : .09, 10), i % 3 ? '#b7a4ee' : CORAL, { p: [sin(a) * .93, cos(a) * .93, .27], glow: true, edge: false }); }
};
const rug = k => {   // 엮은 고리를 이어 붙인 러그
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU; k.add(ball(.42, 14), i % 2 ? '#fff3dc' : '#b7a4ee', { p: [cos(a) * 8.15, .06, sin(a) * 8.15], s: [1, .4, 1] }); }
  k.add(cyl(8.1, 8.1, .2, 72), '#b7a4ee', { p: [0, .1, 0] }); [[7.7, LILAC], [7.1, '#fff3dc'], [6.5, LILAC], [5.9, '#b7a4ee'], [5.3, LILAC], [4.7, '#ffc7da'], [4.1, '#fff3dc'], [3.5, LILAC]].forEach(([r, c]) => k.add(torus(r, .31, TAU, 80).rotateX(PI / 2), c, { p: [0, .16, 0], s: [1, .5, 1], edge: false }));
  k.add(cyl(3.3, 3.3, .1, 60), '#e6dcff', { p: [0, .2, 0], edge: false });
};
const plant = k => {   // 큰 잎 화분
  for (const [x, z] of [[-.55, .4], [.55, .4], [0, -.6]]) k.add(cyl(.09, .07, .6, 8), WOOD[2], { p: [x, .3, z] });
  k.add(cyl(1, .78, 1.35, 30), CREAM, { p: [0, 1.12, 0] }).add(cyl(.955, .9, .3, 30), CORAL, { p: [0, 1.18, 0], s: 1.012, edge: false }).add(cyl(1.08, 1.08, .2, 30), CREAM, { p: [0, 1.78, 0] }).add(cyl(.9, .9, .06, 24), '#a8704a', { p: [0, 1.88, 0], edge: false });
  [[-.3, 3.5, .82, 0, -.55], [.36, 3.35, .8, 1, -.5], [-1.05, 2.0, .78, 1, -.35], [1.08, 1.9, .76, 0, -.3], [-.7, 2.75, .88, 0, -.15], [.74, 2.6, .86, 1, -.1], [.02, 2.75, .95, 1, .1], [-.5, 1.55, .7, 1, .45], [.52, 1.45, .66, 0, .5]].forEach(([a, h, s, c, z]) => {
    const x = sin(a) * h, y = 1.8 + cos(a) * h, l = Math.hypot(x, y - 1.8); k.add(cyl(.05, .07, l, 8), LEAF[0], { p: [x / 2, 1.8 + (y - 1.8) / 2, z * .6], r: [0, 0, -a] });
    k.add(ball(1, 26), LEAF[c], { p: [x, y, z], r: [.25, 0, -a * 1.25], s: [.62 * s, .98 * s, .16] }).add(box(.05, 1.4 * s, .04, .02), c ? '#a5e6c9' : '#86e2bb', { p: [x, y, z + .17], r: [.02, 0, -a * 1.25], glow: true, edge: false });
  });
};
const dresser = k => {   // 서랍장, 책, 전등
  for (const e of [-1, 1]) k.add(cyl(.16, .11, .6, 10), WOOD[2], { p: [e * 1.4, .3, .3] });
  k.add(box(3.7, 2.5, 1.5, .16), WOOD[0], { p: [0, 1.75, 0] }).add(box(4, .26, 1.74, .1), WOOD[1], { p: [0, 3.08, 0] });
  for (const y of [1.18, 2.28]) { k.add(box(3.1, .86, .12, .1), WOOD[1], { p: [0, y, .76] }); for (const e of [-1, 1]) k.add(ball(.13, 14), SUN, { p: [e * .75, y, .92] }); }
  let y = 3.21; for (const [w, h, c, r] of [[1.7, .3, BLUE, 0], [1.5, .26, SUN, .12], [1.35, .28, CORAL, -.1]]) { k.add(box(w, h, 1, .06), c, { p: [-.85, y + h / 2, .1], r: [0, r, 0] }).add(box(w * .5, .07, .04, .02), WHITE, { p: [-.85, y + h / 2, .64], r: [0, r, 0], edge: false }); y += h; }
  k.add(cyl(.4, .46, .14, 20), WHITE, { p: [.95, 3.28, 0] }).add(cyl(.08, .08, 1.1, 10), WHITE, { p: [.95, 3.85, 0] }).add(cyl(.5, .9, .95, 26), LILAC, { p: [.95, 4.75, 0] }).add(cyl(.905, .925, .12, 26), WHITE, { p: [.95, 4.3, 0], edge: false });
};
const slippers = k => { for (const [x, z] of [[-.74, 0], [.74, .3]]) {   // 개구리 슬리퍼
  k.add(ball(.6, 28), LEAF[0], { p: [x, .1, z - .55], s: [1, .24, 2.05] }).add(ball(.6, 28), '#ffc7da', { p: [x, .2, z - .62], s: [.8, .16, 1.72], glow: true, edge: false }).add(ball(.6, 24), MINT, { p: [x, .3, z + .22], s: [1.06, .68, .92] });
  for (const e of [-1, 1]) k.add(ball(.2, 16), MINT, { p: [x + e * .33, .62, z + .02] }).add(ball(.075, 12), INK, { p: [x + e * .33, .75, z + .16], glow: true, edge: false }).add(ball(.09, 10), CORAL, { p: [x + e * .4, .47, z + .56], s: [1, .8, .8], glow: true, edge: false });
  k.add(torus(.11, .03, PI, 14), INK, { p: [x, .6, z + .66], r: [-.72, 0, PI], glow: true, edge: false });
} };

const PROPS = {
  cloud: [cloud, { ground: false, ink: '#6f76ad' }], 'cloud-face': [face(1.05, .28, .8, .11), { ground: false }], 'moon-face': [face(1.3, .1, .8, .11), { ground: false, e: 0 }],
  pine: [pine(LEAF)], 'pine-night': [pine(NIGHT, true)], 'pine-ice': [pine(ICE, true)],
  bush: [bush(LEAF)], 'bush-night': [bush(NIGHT, true)], 'bush-ice': [bush(ICE, true)],
  tree: [k => k.add(cyl(.18, .24, 1.4, 10), '#b9764a', { p: [0, .6, 0] }).add(ball(1.02, 24), LEAF[0], { p: [0, 1.95, 0] }).add(ball(.55, 18), LEAF[1], { p: [-.62, 1.45, .4] })],
  grass: [k => [[-.46, .62, .75], [.5, .56, -.8], [-.2, .95, .3], [.24, .88, -.34], [.02, 1.15, 0]].forEach(([x, h, r], i) => petal(k, LEAF[i > 1 ? 1 : 0], x, h * .42, i > 1 ? .1 : 0, [0, 0, r], [.62, h * 1.7, .5])), { e: .3, rim: 1.8, ink: far(LEAF[0], .42), dim: .12 }],
  'grass-lime': [k => [[-.46, .62, .75], [.5, .56, -.8], [-.2, .95, .3], [.24, .88, -.34], [.02, 1.15, 0]].forEach(([x, h, r], i) => petal(k, i > 1 ? '#a9e07c' : '#86cf72', x, h * .42, i > 1 ? .1 : 0, [0, 0, r], [.62, h * 1.7, .5])), { e: .3, rim: 1.8, ink: '#4f8a62', dim: .12 }],
  coin: [k => k.add(cyl(.66, .66, .24, 28), SUN, { p: [0, .12, 0] }).add(cyl(.44, .44, .06, 24), '#ffb84d', { p: [0, .24, 0], edge: false }).add(star(.3, .06), SUN, { p: [0, .3, 0], r: [-PI / 2, 0, 0], edge: false }), { e: .5 }],
  'isle-wood': [isle(3, wood), ISLE], 'isle-home': [isle(8, home), ISLE], 'isle-fall': [isle(5, fall), ISLE],
  peak: [k => { k.add(cone(5.3, 6, 9), '#8fc0f0', { p: [0, -3.02, 0], r: [0, .25, 0], glow: true }); crag(k, 5.3, 6, '#a9d0f6', '#79aee6', () => 1, 1.004); crag(k, 5.3, 6, '#ffffff', '#d6e6fb', i => [.3, .42, .27, .4, .32, .44, .28, .38, .34][i], 1.03); }, { ground: false, unit: 100, res: 1.2, rim: 3, ink: '#6f96cf', haze: ['#cdeafc', .14] }],
  lamp: [k => k.add(cyl(.34, .42, .4, 16), PURPLE, { p: [0, .2, 0] }).add(cyl(.13, .15, 5.2, 12), PURPLE, { p: [0, 2.8, 0] }).add(torus(.6, .13, PI), PURPLE, { p: [.6, 5.36, 0] }).add(cyl(.24, .72, .55, 20), '#6d64c0', { p: [1.2, 5.1, 0] }).add(ball(.36, 16), '#fff6c9', { p: [1.2, 4.78, 0], glow: true })],
  spot: [k => k.add(cyl(.1, .1, 1.4, 10), PURPLE, { p: [0, -.4, 0] }).add(cyl(.5, 1.22, 1.15, 26), PURPLE, { p: [0, -1.5, 0] }).add(cyl(1.1, 1.1, .12, 26), '#fff6c9', { p: [0, -2.1, 0], glow: true }), { ground: false, e: .06 }],
  moon: [k => { k.add(ball(1.36, 34), '#ffe9a8'); for (const [x, y, r] of [[-.6, .55, .24], [.62, -.6, .32], [.6, .68, .17]]) k.add(ball(r, 16), '#f3cf7a', { p: [x, y, Math.sqrt(1.8 - x * x - y * y)], s: [1, 1, .35], edge: false }); }, { ground: false, e: 0 }],
  star: [k => k.add(star(.34, .14), SUN), { ground: false, e: 0, res: 3, rim: 1.6 }], 'star-white': [k => k.add(star(.34, .14), WHITE), { ground: false, e: 0, res: 3, rim: 1.6 }],
  pad: [k => k.add(new THREE.CylinderGeometry(1.62, 1.62, .16, 36, 1, false, .95, 5.75), LEAF[0], { p: [0, .08, 0] }).add(new THREE.CylinderGeometry(1.3, 1.3, .03, 32, 1, false, .95, 5.75), LEAF[1], { p: [0, .17, 0], edge: false }), { e: .34 }],
  lotus: [k => { for (const [n, r, h, c] of [[7, .5, .75, '#ff9fc0'], [5, .24, .95, '#ffc7da']]) for (let i = 0; i < n; i++) { const a = i / n * TAU + .3; k.add(ball(.3, 14), c, { p: [cos(a) * r, h * .45, sin(a) * r], r: [sin(a) * .65, 0, -cos(a) * .65], s: [.72, h * 1.5, .72] }); } k.add(ball(.16, 10), SUN, { p: [0, .7, .1] }); }, { e: .3 }],
  reed: [k => k.add(cyl(.07, .1, 3, 8), LEAF[0], { p: [0, 1.4, 0], r: [0, 0, -.03] }).add(cyl(.2, .2, .9, 14), '#b9703f', { p: [.05, 3, 0] }).add(ball(.2, 12), '#b9703f', { p: [.05, 3.45, 0] }), { ground: false }],
  paper: [k => { k.add(box(2, .06, 1.3, .02), WHITE, { p: [0, .05, 0], r: [0, .25, 0] }); for (const z of [-.3, 0, .3]) k.add(box(1.3, .02, .09, .01), '#b9c8dd', { p: [z * .25, .1, z], r: [0, .25, 0], edge: false }); }, { e: .5 }],
  shelf: [k => {
    k.add(box(5.6, .3, 1, .08), '#d99a63', { p: [2.7, -2.5, 0] }); for (const x of [.7, 4.7]) k.add(box(.3, .5, .7, .06), '#b9764a', { p: [x, -2.85, 0] });
    let x = .5; for (const [c, w, h] of [[CORAL, .5, 1.75], [SUN, .4, 1.45], ['#8fd3f7', .55, 1.9], [LILAC, .45, 1.6], [LEAF[0], .55, 1.8]]) { k.add(box(w, h, .8, .06), c, { p: [x + w / 2, -2.35 + h / 2, 0] }).add(box(w + .01, .16, .82, .03), WHITE, { p: [x + w / 2, -2.35 + h * .76, 0], edge: false }); x += w + .05; }
    k.add(cyl(.42, .32, .65, 18), CORAL, { p: [4.4, -2.02, 0] }); for (const [a, h] of [[-.6, .9], [0, 1.25], [.6, .95]]) k.add(ball(.3, 14), LEAF[a ? 0 : 1], { p: [4.4 + sin(a) * .62, -1.55 + cos(a) * h * .5, 0], r: [0, 0, -a], s: [.7, h * 1.5, .6] });
  }, { ground: false, e: .16 }],
  frame: [portrait, { ground: false, e: .08, rim: 3 }], sash: [sash, { ground: false, e: .1, rim: 3 }], view: [view, { ground: false, e: .04, ink: '#5f9f9a', rim: 1.8 }], clock: [clock, { ground: false, e: .06, rim: 3 }],
  rug: [rug, { e: .2, res: 1.6, rim: 3 }], plant: [plant, { rim: 3 }], dresser: [dresser, { rim: 3, e: .16 }], slippers: [slippers, { e: .72, yaw: -.22, rim: 2.4, res: 3 }],
  'drift-night': [drift('#f3f5ff'), { e: .3, cut: true, dim: .1 }], 'drift-ice': [drift('#ffffff'), { e: .3, cut: true, dim: .08 }],
};
for (const [n, c] of Object.entries({ mint: '#a5e6c9', green: '#83dcb5', lilac: '#b9a8f2', night: '#5f69a6' })) PROPS[`hill-${n}`] = [mound(c), { ground: false, res: 1.2, ink: far(c, .32) }];
['#ff8a78', SUN, BLUE].forEach((c, i) => { PROPS[`car${i}`] = [car(c), { yaw: -.22, e: .2 }]; });
['#5a5299', '#4d4789', '#403b78'].forEach((c, i) => { PROPS[`seat${i}`] = [seat(c), { ground: false }]; });
['#83dcb5', '#e8b27a', '#ffb3c7', '#8fd3f7'].forEach((c, i) => { PROPS[`fan${i}`] = [fan(c), { ground: false }]; });
[WHITE, SUN, '#7fdcae', '#8fc4ff'].forEach((c, i) => { PROPS[`flag${i}`] = [flag(c, i % 2 ? .45 : -.35), { ground: false, e: 0, ink: '#575391' }]; PROPS[`balloon${i}`] = [balloon(c), { ground: false, e: 0 }]; });
for (const [set, list, pane, sky] of [['market', ['#ffc46b', '#ffb27a', '#ffdb8a'], CREAM, '#ffe9a8'], ['city', ['#7fd3c4', '#8fd3f7', '#b9b0f0'], '#f1fffa', '#c4f0dd'], ['street', ['#ffb59a', '#ffc98f', '#f79aa8'], '#fff0dc', '#ffc9b8']])
  list.forEach((c, i) => [3, 4.5, 6].forEach((h, j) => { PROPS[`${set}${i}${j}`] = [k => { house(c, h)(k); windows(h, pane)(k); }, { yaw: -.42, ground: false, ink: far(c, .4), haze: [sky, .26] }]; }));
[3, 4.5, 6].forEach((h, j) => { PROPS[`lit${j}`] = [windows(h, SUN, true), { yaw: -.42, ground: false }]; });

for (const [n, c] of Object.entries({ gold: SUN, coral: CORAL, sky: '#8fd3f7', lilac: LILAC, white: WHITE })) PROPS[`bit-star-${n}`] = [k => k.add(star(.5, .24), c), { ground: false, e: .1, yaw: .4, res: 3 }];
for (const [n, c] of Object.entries({ leaf: LEAF[0], mint: MINT, white: WHITE, ice: '#e6f3ff' })) PROPS[`bit-dot-${n}`] = [k => k.add(ball(.42, 24), c), { ground: false, res: 3, ink: n === 'leaf' || n === 'mint' ? NEAR : '#7f8fc4' }];
for (const [n, c] of Object.entries({ blue: BLUE, sky: '#8fd3f7', white: WHITE, ice: '#c9eefc' })) PROPS[`bit-drop-${n}`] = [drop(c), { ground: false, res: 3, ink: '#4a6fb5' }];
[WHITE, '#ffb3c7', SUN, LILAC, CORAL].forEach((c, i) => { PROPS[`flower${i}`] = [flower(c), { e: .16 }]; });
[[CORAL, '#ff6f61'], [SUN, '#ffb84d'], [WHITE, CORAL]].forEach((c, i) => { PROPS[`fish${i}`] = [fish(...c), { ground: false, e: .1 }]; });
PROPS.ring = [k => k.add(torus(1.7, .07, TAU, 60).rotateX(PI / 2), WHITE, { glow: true }), { ground: false, e: .28, ink: '#5fa9d6', rim: 1.6 }];

/* 소품마다 한 장씩 굽는다. { 이름: [webp, [x, y, w, h]] } */
export async function bake(only) {
  const canvas = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; const out = {};
  for (const [name, [make, { ground = true, e = .2, yaw = 0, unit = 40, res = 2, rim = 2.4, ink = NEAR, haze, cut, dim = .2 } = {}]] of Object.entries(PROPS)) {
    if (only && !only.includes(name)) continue;
    const scene = new THREE.Scene(), k = new Kit(); make(k); const g = k.build(); g.rotation.y = yaw; scene.add(g);
    const sun = new THREE.DirectionalLight('#ffffff', 2.5), sky = new THREE.HemisphereLight('#ffffff', '#e4e2ff', 1); sun.position.set(-12, 24, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04;
    g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), R = b.getSize(new THREE.Vector3()).length() / 2 + 1.5, mid = b.getCenter(new THREE.Vector3());
    sun.position.add(mid); sun.target.position.copy(mid); Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 70 }); scene.add(sun, sun.target, sky);
    if (ground) { const p = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-PI / 2), new THREE.ShadowMaterial({ color: INK, opacity: dim })); p.receiveShadow = true; scene.add(p); }
    /* 원근 없이, 살짝 위에서 본다. 자리표를 내기 쉽게 (0, 0)이 그림 한가운데다 */
    const half = (Math.max(Math.abs(b.min.x), Math.abs(b.max.x), Math.abs(b.min.y), Math.abs(b.max.y)) + 2.6), size = Math.min(4000, Math.ceil(half * 2 * unit * res)), D = 60;
    const cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 200); cam.position.set(0, sin(e) * D, cos(e) * D); cam.lookAt(0, 0, 0);
    line.uniforms.w.value = rim / unit / D; renderer.setSize(size, size, false); renderer.setClearColor(0, 0); line.uniforms.ink.value.set(ink); renderer.clippingPlanes = cut ? [new THREE.Plane(new THREE.Vector3(0, 1, 0), .001)] : []; renderer.render(scene, cam);
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(canvas, 0, 0); if (haze) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = haze[1]; x.fillStyle = haze[0]; x.fillRect(0, 0, size, size); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    const px = x.getImageData(0, 0, size, size).data; let l = size, t = size, r = 0, d = 0; for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (px[(j * size + i) * 4 + 3] > 6) { if (i < l) l = i; if (i > r) r = i; if (j < t) t = j; if (j > d) d = j; }
    l = Math.max(0, l - 2); t = Math.max(0, t - 2); const w = r - l + 3, h = d - t + 3, o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, -l, -t);
    const s = half * 2 * unit / size, f = v => +(v * s).toFixed(1); out[name] = [o.toDataURL('image/webp', .9), [f(l - size / 2), f(t - size / 2), f(w), f(h)]];
    g.traverse(m => m.geometry?.dispose());
  }
  renderer.dispose(); return out;
}
