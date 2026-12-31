/*
 * 배경 풍경(land.js)에 놓는 입체 소품. 역의 입체 장면과 같은 조각, 재질, 빛, 겉선으로 그려 그림체가 같다.
 * 브라우저가 바로 읽는 파일이 아니다. 여기서 구운 그림이 assets/land/*.webp, 자리표가 assets/land/art.js다.
 * 다시 굽는 방법은 README에 있다.
 */
import * as THREE from 'three';
import { Kit, box, cyl, ball, torus, star, gable, toon, lamp, line, TAU, INK, WHITE, SUN, CORAL, BLUE, LILAC, PURPLE, MINT, PINK, CREAM, frog } from './island.js';
import { THEME_PROPS } from './themes.js';
import * as PLACE from './places.js';
import * as MARK3D from './marks.js';
import * as MUSEUM from './museum.js';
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
/* 배경의 집. 아래층은 가게나 현관이고, 지붕은 세 가지다: 물탱크 옥상, 박공지붕(높은 집은 계단식 꼭대기), 나무 심은 옥상 */
const ROWS = h => { const y = []; for (let v = h - .72; v > 1.55; v -= .92) y.push(v); return y; };
const house = (wall, h, type, roof, pane) => k => {
  const pale = mix(wall, WHITE, .5), deep = mix(wall, INK, .28), soft = { edge: false };
  k.add(box(2.1, h, 1.3, .1), wall, { p: [0, h / 2, 0] }).add(box(2.16, .12, 1.36, .05), pale, { p: [0, 1.3, 0], ...soft });
  if (h > 5) k.add(box(1.5, .84, .08, .08), pale, { p: [0, .44, .64], ...soft }).add(box(.5, .72, .1, .05), deep, { p: [-.27, .38, .66], ...soft }).add(box(.5, .72, .1, .05), deep, { p: [.27, .38, .66], ...soft }).add(box(1.8, .14, .6, .06), roof, { p: [0, 1.02, .86] });
  else {
    k.add(box(1.02, .62, .08, .06), pane, { p: [-.38, .56, .64], ...soft }).add(box(.5, .84, .1, .06), deep, { p: [.62, .43, .64], ...soft }).add(ball(.05, 8), SUN, { p: [.5, .42, .72], ...soft });
    for (let i = 0; i < 6; i++) k.add(box(.345, .1, .62, .03), i % 2 ? WHITE : roof, { p: [-.8625 + i * .345, 1.06, .9], r: [.42, 0, 0], edge: !i || i > 4 });
  }
  for (const y of ROWS(h)) { for (const x of [-.5, .5]) k.add(box(.64, .09, .14, .03), pale, { p: [x, y - .31, .68], ...soft }); for (const z of [-.3, .3]) k.add(box(.06, .46, .32, .03), mix(pane, wall, .35), { p: [1.05, y, z], ...soft }); }
  if (type === 1 && h < 5) { k.add(gable(2.4, 1.66, .95), roof, { p: [0, h - .04, 0], flat: true }).add(box(.32, .8, .32, .05), pale, { p: [.55, h + .62, -.2] }); return; }
  k.add(box(2.24, .24, 1.44, .08), pale, { p: [0, h + .06, 0] });
  if (type === 1) k.add(box(1.5, .6, .95, .08), wall, { p: [0, h + .46, 0] }).add(box(1.62, .16, 1.06, .06), roof, { p: [0, h + .8, 0] }).add(cyl(.04, .05, .9, 8), pale, { p: [.3, h + 1.3, 0] }).add(ball(.1, 10), CORAL, { p: [.3, h + 1.8, 0] });
  else if (type === 0) k.add(cyl(.34, .34, .5, 18), roof, { p: [-.45, h + .5, 0] }).add(cone(.42, .3, 18), pale, { p: [-.45, h + .9, 0] }).add(box(.5, .34, .5, .06), pale, { p: [.5, h + .34, -.1] });
  else { k.add(box(1.7, .2, .5, .06), '#c98a5c', { p: [0, h + .26, .3] }); for (const [x, r] of [[-.55, .28], [0, .36], [.52, .26]]) k.add(ball(r, 14), '#7fd8ac', { p: [x, h + .32 + r * .7, .28] }); }
};
const windows = (h, c, glow) => k => { for (const y of ROWS(h)) for (const x of [-.5, .5]) k.add(box(.52, .5, .06, .06), c, { p: [x, y, .66], glow, edge: false }); };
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
/* 아래로 갈수록 좁아지는 풍선. 꼭지 아래로 줄이 이어진다(land.js) */
const drop3 = (r, h, neck, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * PI; return new THREE.Vector2(Math.max(neck * (1 - i / n), sin(t) * r * (t < PI / 2 ? 1 - .24 * cos(t) ** 2 : 1)), -cos(t) * h * (t < PI / 2 ? 1.24 : 1)); });
const balloon = (c, dark) => k => {
  k.add(new THREE.LatheGeometry(drop3(.88, .94, .05), 44), c, {}).add(cone(.17, .2, 16), dark, { p: [0, -1.24, 0] }).add(torus(.09, .045, TAU, 16).rotateX(PI / 2), dark, { p: [0, -1.16, 0], edge: false });
  k.add(ball(.2, 18), WHITE, { p: [-.36, .4, .68], s: [.62, 1.25, .25], r: [-.3, -.45, -.42], ...lit }).add(ball(.08, 12), WHITE, { p: [-.52, .02, .68], s: [.8, 1, .3], ...lit });
};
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
/* 초록을 철에 맞게 물들인다. 0이면 눈으로 덮는다 */
const dyed = (make, hue) => k => { const add = k.add, hsl = {}; k.add = function (g, color, o) { const c = new THREE.Color(color); c.getHSL(hsl); return add.call(this, g, typeof color === 'string' && hsl.h > .3 && hsl.h < .5 && hsl.s > .15 ? '#' + (hue ? c.setHSL(hue / 360, hue > 200 ? hsl.s * .8 : .8, Math.min(.72, hsl.l + (hue > 200 ? .08 : .04))) : c.setHSL(.58, .6, hsl.l > .5 ? .95 : .86)).getHexString() : color, o); }; make(k); k.add = add; };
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

/* ── 역마다의 소품 ── */
const RED2 = '#ff6f61', GREEN = LEAF[0], PIG = '#ffb3c7', STEEL = '#cfd6ee', TIN = '#b7bfe0', flat = { edge: false }, lit = { edge: false, glow: true }, UPX = [PI / 2, 0, 0];
const token = (k, x, y, z, r = .34, rot = UPX) => k.add(cyl(r, r, .14, 22), SUN, { p: [x, y, z], r: rot }).add(cyl(r * .62, r * .62, .16, 18), '#ffb84d', { p: [x, y, z], r: rot, edge: false });
/* 주가 */
const airship = k => {
  k.add(ball(1, 40), '#fff3dc', { s: [3, 1.25, 1.25] }); for (const e of [-1, 0, 1]) k.add(torus(e ? 1.12 : 1.25, .07, TAU, 48).rotateY(PI / 2), CORAL, { p: [e * 1.25, 0, 0], s: [1, e ? 1.02 : 1, e ? 1.02 : 1], edge: false });
  k.add(ball(.42, 20), CORAL, { p: [2.75, 0, 0], s: [.8, 1, 1] }); for (const [y, z] of [[1, 0], [-1, 0], [0, 1]]) k.add(box(1.1, .9, .16, .07), CORAL, { p: [-2.55, y * .85, z * .85], r: [z ? PI / 2 : 0, 0, 0] });
  k.add(box(1.7, .55, .75, .2), PURPLE, { p: [.2, -1.5, 0] }); for (const x of [-.25, .2, .65]) k.add(ball(.13, 12), '#fff6c9', { p: [x, -1.45, .38], ...lit }); token(k, .62, .05, 1.2, .52);
};
const piggy = k => {
  for (const [x, z] of [[-.65, .45], [.65, .45], [-.65, -.4], [.65, -.4]]) k.add(cyl(.24, .2, .6, 14), '#ff9db8', { p: [x, .28, z] });
  k.add(ball(1.15, 34), PIG, { p: [0, 1.25, 0], s: [1.22, .95, 1] }).add(cyl(.4, .42, .36, 22), '#ff9db8', { p: [1.42, 1.2, .1], r: [0, 0, PI / 2] }); for (const z of [-.05, .25]) k.add(ball(.07, 10), '#c2577a', { p: [1.62, 1.22, z], ...flat });
  for (const z of [-.42, .5]) k.add(cone(.27, .5, 14), '#ff9db8', { p: [.68, 2.2, z], r: [z * .5, 0, -.35] }); k.add(ball(.095, 12), INK, { p: [1.02, 1.62, .7], ...flat }).add(ball(.15, 12), CORAL, { p: [.72, 1.22, 1.0], s: [1, .7, .3], ...lit });
  k.add(torus(.17, .06, TAU * .8, 18), '#ff9db8', { p: [-1.5, 1.5, 0] }).add(box(.75, .08, .16, .03), INK, { p: [-.12, 2.33, 0], ...flat }); token(k, -.12, 2.62, 0, .42);
};
const cointree = k => {
  k.add(cyl(.24, .36, 2, 14), '#b9764a', { p: [0, .95, 0] }); for (const [x, y, z, r, c] of [[0, 3.5, 0, 1.25, 0], [-1.05, 2.7, .1, .85, 1], [1.05, 2.75, 0, .9, 0], [.1, 2.5, .5, .8, 1]]) k.add(ball(r, 26), LEAF[c], { p: [x, y, z] });
  for (const [x, y, z] of [[-.45, 4, 1.05], [.62, 3.6, 1.1], [-1.15, 2.75, .98], [1.25, 2.7, .92], [.08, 2.55, 1.34]]) token(k, x, y, z, .33);
};
const sack = k => {
  k.add(ball(1.1, 30), '#e2b27e', { p: [0, 1, 0], s: [1.08, .98, .95] }).add(cone(.7, .9, 20), '#e2b27e', { p: [0, 2, 0] }).add(cyl(.62, .3, .5, 18), '#edc597', { p: [0, 2.45, 0] }).add(torus(.38, .1, TAU, 22).rotateX(PI / 2), CORAL, { p: [0, 2.18, 0] }); token(k, 0, 1.05, 1.02, .5);
  for (let i = 0; i < 4; i++) token(k, 1.5 + (i % 2) * .06, .08 + i * .15, .5, .46, [0, 0, 0]); for (let i = 0; i < 2; i++) token(k, -1.45, .08 + i * .15, .65, .46, [0, 0, 0]);
};
/* 영화 */
const drape = k => { for (let i = 0; i < 18; i++) { const u = (i + .5) / 18, h = 1.5 + sin(u * PI) * 1.05; k.add(cyl(.32, .28, h, 14), i % 2 ? '#e2455a' : '#f0647a', { p: [u * 9, -h / 2, (i % 2) * .12] }).add(ball(.13, 10), SUN, { p: [u * 9, -h - .08, .2] }); } for (const x of [0, 9]) k.add(cyl(.42, .34, 3.1, 16), '#c93a52', { p: [x, -1.55, .3] }).add(torus(.4, .1, TAU, 20).rotateX(PI / 2), SUN, { p: [x, -2.3, .3] }); };
const poster = (bg, draw) => k => { k.add(box(2.7, 3.6, .2, .1), SUN, { p: [0, -1.8, 0] }).add(box(2.3, 3.2, .1, .04), bg, { p: [0, -1.8, .1], ...lit }); draw(k); k.add(box(1.7, .2, .06, .03), WHITE, { p: [0, -3.0, .18], ...lit }); };
const rocket = k => { k.add(cyl(.4, .46, 1.1, 20), WHITE, { p: [0, -1.6, .4], r: [0, 0, -.35] }).add(cone(.41, .6, 20), CORAL, { p: [.28, -.82, .4], r: [0, 0, -.35] }).add(ball(.17, 14), BLUE, { p: [.04, -1.45, .84], ...lit }).add(cone(.24, .6, 14), SUN, { p: [-.34, -2.4, .4], r: [0, 0, PI - .35], ...lit }); for (const [x, y] of [[-.75, -.7], [.8, -1.9], [-.8, -1.75]]) k.add(ball(.07, 8), WHITE, { p: [x, y, .2], ...lit }); };
const hero = k => { frog(k, 0, -2.65, .1, 1.35); };
const projector = k => {
  for (const [x, z] of [[-.9, .5], [.9, .5], [0, -.7]]) k.add(cyl(.09, .11, 3, 10), TIN, { p: [x * .75, 1.4, z * .7], r: [-z * .22, 0, x * .24] }); k.add(cyl(.5, .5, .2, 20), TIN, { p: [0, 2.9, 0] });
  k.add(box(2.3, 1.35, 1.1, .2), '#8f86dd', { p: [0, 3.7, 0] }).add(cyl(.36, .46, .7, 20), TIN, { p: [1.45, 3.75, 0], r: [0, 0, -PI / 2] }).add(cyl(.3, .3, .1, 20), '#fff6c9', { p: [1.83, 3.75, 0], r: [0, 0, -PI / 2], ...lit });
  for (const [x, r] of [[-.72, .78], [.75, .62]]) { k.add(cyl(r, r, .22, 30), STEEL, { p: [x, 5.05, .1], r: UPX }); for (let i = 0; i < 5; i++) k.add(cyl(r * .2, r * .2, .26, 12), '#4b4690', { p: [x + cos(i / 5 * TAU) * r * .56, 5.05 + sin(i / 5 * TAU) * r * .56, .1], r: UPX, ...flat }); k.add(ball(r * .16, 10), CORAL, { p: [x, 5.05, .24], ...flat }); }
  for (const [x, c] of [[-.6, CORAL], [-.2, SUN], [.2, MINT]]) k.add(ball(.12, 12), c, { p: [x, 3.55, .57], ...lit });
};
const filmcan = k => { k.add(cyl(1.35, 1.35, .3, 40), STEEL, { p: [0, 1.35, 0], r: [PI / 2 - .12, 0, 0] }); for (let i = 0; i < 6; i++) k.add(cyl(.27, .27, .34, 16), '#4b4690', { p: [cos(i / 6 * TAU) * .82, 1.35 + sin(i / 6 * TAU) * .82, .02 - sin(i / 6 * TAU) * .1], r: [PI / 2 - .12, 0, 0], ...flat }); k.add(ball(.17, 12), CORAL, { p: [0, 1.35, .17], ...flat }); for (let i = 0; i < 5; i++) k.add(box(.62, .09, .5, .03), i % 2 ? '#6d64c0' : '#5a5299', { p: [1.15 + i * .55, .08 + (i % 2) * .05, .5], r: [0, .1 * i, 0] }); };
const popcorn = k => { for (let i = 0; i < 12; i++) k.add(cyl(1, .74, 2, 12), WHITE, { p: [0, 1, 0], edge: !i }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .2; k.add(box(.4, 1.95, .06, .02), RED2, { p: [sin(a) * .85, 1, cos(a) * .85], r: [.13 * cos(a), a, -.13 * sin(a) * 0], edge: false }); } for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .2 * Math.sqrt(i); k.add(ball(.32, 14), i % 3 ? '#fff3cf' : SUN, { p: [cos(a) * r, 2.1 + (1 - r) * .5 + (i % 3) * .08, sin(a) * r] }); } };
/* 지하철 */
const tower = (k, hill = true) => {
  if (hill) k.add(ball(1, 36), '#8fdcb4', { p: [0, 0, -.5], s: [4.6, 1.5, 1.5] }); k.add(cyl(.9, 1.15, .7, 28), WHITE, { p: [0, 1.6, 0] }).add(cyl(.26, .46, 4.2, 20), WHITE, { p: [0, 4, 0] });
  k.add(cyl(.95, .5, .5, 28), '#7fb6ea', { p: [0, 6.2, 0] }).add(cyl(1.05, 1.05, .34, 28), WHITE, { p: [0, 6.62, 0] }).add(cyl(.86, .95, .4, 28), '#bfe6fb', { p: [0, 6.98, 0] }).add(cyl(.5, .8, .34, 24), WHITE, { p: [0, 7.34, 0] }).add(cyl(.13, .2, 1.5, 12), CORAL, { p: [0, 8.2, 0] }).add(cyl(.05, .08, 1, 8), WHITE, { p: [0, 9.4, 0] });
};
const entrance = k => {
  k.add(box(3.4, .3, 2, .08), STEEL, { p: [0, .15, 0] }).add(box(2.3, .95, 1.4, .05), '#4b4690', { p: [0, .5, -.05], ...flat }); for (let i = 0; i < 4; i++) k.add(box(2.2, .16, .3, .03), i % 2 ? '#d9def3' : WHITE, { p: [0, .38 + i * .14, .55 - i * .28], ...flat });
  for (const x of [-1.45, 1.45]) k.add(box(.22, 2.9, 1.7, .08), WHITE, { p: [x, 1.7, 0] }); k.add(box(3.7, .3, 2.3, .14), GREEN, { p: [0, 3.2, 0] }).add(box(2.3, .8, .2, .1), GREEN, { p: [0, 2.72, 1.02] }).add(box(1.7, .16, .1, .05), WHITE, { p: [.2, 2.72, 1.14], ...lit }).add(ball(.2, 16), SUN, { p: [-.86, 2.72, 1.12], s: [1, 1, .4], ...lit });
  k.add(cyl(.09, .09, 4.8, 10), TIN, { p: [2.15, 2.4, .3] }).add(cyl(.62, .62, .2, 28), WHITE, { p: [2.15, 4.8, .3], r: UPX }).add(torus(.42, .12, TAU, 28), GREEN, { p: [2.15, 4.8, .42], ...flat });
};
const signal = k => { k.add(cyl(.3, .36, .26, 16), TIN, { p: [0, .13, 0] }).add(cyl(.11, .13, 5, 12), TIN, { p: [0, 2.6, 0] }).add(box(.95, 2.5, .75, .24), '#4b4690', { p: [0, 5.6, .1] }); for (const [y, c] of [[6.4, '#9c5a72'], [5.6, '#9a8464'], [4.8, '#4f8a86']]) k.add(ball(.3, 18), c, { p: [0, y, .44], s: [1, 1, .45], ...flat }).add(cyl(.34, .34, .3, 18, 1, true), '#37336e', { p: [0, y + .12, .6], r: UPX, s: [1, 1, .5], ...flat }); };
const bus = k => {
  k.add(box(5, 1.9, 1.5, .3), BLUE, { p: [0, 1.4, 0] }).add(box(5.06, .24, 1.56, .08), WHITE, { p: [0, .86, 0], ...flat }); for (let i = 0; i < 4; i++) k.add(box(.82, .72, .06, .1), '#dff2ff', { p: [-1.85 + i * 1.02, 1.72, .76], ...flat }); k.add(box(.62, 1.3, .06, .08), '#bfe0fb', { p: [2.02, 1.42, .76], ...flat });
  for (const x of [-1.5, 1.4]) k.add(cyl(.46, .46, .28, 22), '#4b4690', { p: [x, .46, .68], r: UPX }).add(cyl(.2, .2, .32, 14), WHITE, { p: [x, .46, .7], r: UPX, ...flat }); k.add(ball(.14, 10), SUN, { p: [2.5, .95, .45], glow: true });
};
/* 판례 카드 */
const wheel = k => {
  k.add(torus(3, .13, TAU, 64), WHITE, {}).add(torus(2.35, .07, TAU, 56), LILAC, { ...flat }); for (let i = 0; i < 4; i++) k.add(box(6, .1, .1, .03), WHITE, { r: [0, 0, i * PI / 4], ...flat }); k.add(cyl(.42, .42, .5, 24), SUN, { r: UPX });
  const c = [CORAL, SUN, BLUE, '#7fdcae', PINK, '#fff3cf', '#8fd3f7', '#ffb27a']; for (let i = 0; i < 8; i++) k.add(ball(.44, 20), c[i], { p: [cos(i * PI / 4) * 3, sin(i * PI / 4) * 3, .22] });
};
const wheelbase = k => { for (const e of [-1, 1]) k.add(cyl(.13, .17, 5.6, 12), PURPLE, { p: [e * .95, -2.65, -.3], r: [0, 0, e * .35] }); k.add(box(4.6, .4, 1.2, .14), PURPLE, { p: [0, -5.3, -.2] }); };
const tent = k => {
  const n = 10; for (let i = 0; i < n; i++) { const g = new THREE.CylinderGeometry(1.95, 2.05, 2, 6, 1, true, i / n * TAU, TAU / n); k.add(g, i % 2 ? WHITE : CORAL, { p: [0, 1, 0], edge: false }); k.add(new THREE.CylinderGeometry(.05, 2.4, 1.7, 6, 1, true, i / n * TAU, TAU / n), i % 2 ? WHITE : CORAL, { p: [0, 2.82, 0], edge: false }); }
  k.add(cyl(1.93, 2.03, 1.98, 30), WHITE, { p: [0, 1, 0] }).add(cyl(.04, 2.38, 1.68, 30), WHITE, { p: [0, 2.82, 0] }); for (let i = 0; i < 20; i++) k.add(ball(.24, 12), i % 2 ? WHITE : CORAL, { p: [sin(i / 20 * TAU) * 2.3, 1.95, cos(i / 20 * TAU) * 2.3] });
  k.add(cone(.62, 1.6, 3).rotateY(PI), '#4b4690', { p: [0, .8, 1.78], s: [1, 1, .4], ...flat }).add(cyl(.05, .05, .9, 8), PURPLE, { p: [0, 4, 0] }).add(box(.75, .42, .06, .03), SUN, { p: [.4, 4.2, 0] });
};
const candy = k => {
  k.add(box(2.6, 1.3, 1.4, .16), PINK, { p: [0, 1.35, 0] }).add(box(2.8, .2, 1.6, .08), WHITE, { p: [0, 2.05, 0] }).add(box(2.1, .5, .06, .1), WHITE, { p: [0, 1.4, .72], ...flat }); for (const x of [-.6, 0, .6]) k.add(ball(.14, 12), [SUN, '#8fd3f7', CORAL][Math.round(x / .6) + 1], { p: [x, 1.4, .76], ...lit });
  for (const x of [-.85, .85]) k.add(cyl(.62, .62, .18, 26), SUN, { p: [x, .62, .78], r: UPX }).add(cyl(.4, .4, .2, 22), WHITE, { p: [x, .62, .8], r: UPX, ...flat }).add(ball(.12, 10), CORAL, { p: [x, .62, .92], ...flat });
  for (const x of [-1.15, 1.15]) k.add(cyl(.07, .07, 2.3, 10), WHITE, { p: [x, 3.2, -.3] }); for (let i = 0; i < 6; i++) k.add(box(.52, .2, 1.9, .09), i % 2 ? WHITE : CORAL, { p: [-1.3 + i * .52, 4.35, 0], r: [.16, 0, 0] });
  for (const [x, c] of [[-.62, '#ffc7da'], [.05, '#bfe6fb'], [.7, '#e6dcff']]) { k.add(cyl(.05, .05, .8, 8), CREAM, { p: [x, 2.45, .3] }); for (const [a, b, r] of [[0, .1, .33], [-.2, -.1, .24], [.2, -.1, .24], [0, .36, .22]]) k.add(ball(r, 16), c, { p: [x + a, 3 + b, .3] }); }
};
const gifts = k => { for (const [x, y, z, w, h, c, r] of [[-.6, 0, 0, 1.5, 1.2, BLUE, SUN], [.85, 0, .3, 1.15, .9, SUN, CORAL], [-.45, 1.2, 0, 1, .8, CORAL, WHITE]]) { k.add(box(w, h, w * .9, .09), c, { p: [x, y + h / 2, z] }).add(box(.2, h + .02, w * .92, .02), r, { p: [x, y + h / 2, z], ...flat }).add(box(w + .02, h + .02, .2, .02), r, { p: [x, y + h / 2, z], ...flat }); for (const e of [-1, 1]) k.add(torus(.17, .07, TAU, 16), r, { p: [x + e * .2, y + h + .16, z], r: [0, 0, e * .5], s: [1.2, .8, 1] }); } };
/* 기사 쓰기 */
const pinboard = k => {
  k.add(box(6.4, 3.4, .22, .12), WOOD[0], { p: [3.2, -1.7, 0] }).add(box(5.8, 2.8, .1, .05), '#f7d9b4', { p: [3.2, -1.7, .1], glow: true, edge: false });
  const pin = (x, y, c, z = .28) => k.add(ball(.13, 12), c, { p: [x, y, z] }); const note = (x, y, w, h, c, r, p) => { k.add(box(w, h, .05, .03), c, { p: [x, y, .19], r: [0, 0, r] }); pin(x, y + h * .4, p); };
  note(1.25, -1.15, 1.15, 1.05, '#fff0a8', -.08, CORAL); note(1.35, -2.45, 1.25, .85, '#bfe6fb', .06, SUN); note(2.95, -1.75, 1.5, 2, WHITE, .03, BLUE); note(4.75, -1.2, 1.5, 1.15, '#ffc7da', .07, LEAF[0]); note(4.7, -2.5, 1.3, .8, '#c9f2d9', -.06, CORAL);
  for (let i = 0; i < 4; i++) k.add(box(i === 3 ? .6 : 1.05, .09, .03, .01), i ? '#c3cbe6' : INK, { p: [2.95 - (i === 3 ? .22 : 0), -1.75 - i * .28, .24], r: [0, 0, .03], ...flat }); for (let i = 0; i < 3; i++) k.add(box(.2, .3 + i * .16, .03, .01), [CORAL, SUN, BLUE][i], { p: [4.4 + i * .34, -1.45 + i * .08, .24], ...flat });
};
const floorlamp = k => { k.add(cyl(.75, .85, .2, 26), WOOD[2], { p: [0, .1, 0] }).add(cyl(.09, .09, 5.4, 10), WOOD[2], { p: [0, 2.8, 0] }).add(cyl(.62, 1.15, 1.4, 30), '#ffe9a8', { p: [0, 5.9, 0] }).add(cyl(1.16, 1.18, .14, 30), WHITE, { p: [0, 5.25, 0], ...flat }).add(cyl(.02, .02, .8, 6), INK, { p: [.6, 4.8, .6], ...flat }).add(ball(.1, 10), CORAL, { p: [.6, 4.36, .6] }); };
/* 지구본: 대륙은 [경도, 위도]로 어림해 직접 찍은 테두리다. 땅은 바다보다 도드라지고, turn만큼 돌려 여러 장을 굽는다 */
const LANDS = [
  [[-17, 15], [-10, 30], [-6, 35], [10, 37], [32, 31], [43, 11], [51, 12], [40, -5], [40, -16], [32, -28], [20, -35], [12, -17], [9, 3], [-8, 5]],
  [[-10, 37], [-9, 43], [-2, 48], [8, 54], [5, 60], [15, 69], [30, 71], [70, 73], [105, 77], [140, 73], [180, 69], [178, 63], [162, 60], [157, 52], [152, 59], [140, 54], [135, 44], [128, 39], [130, 35], [126, 34], [124, 39], [120, 38], [121, 28], [108, 20], [107, 10], [101, 13], [103, 2], [98, 9], [92, 22], [80, 15], [77, 8], [72, 20], [60, 25], [56, 18], [44, 13], [35, 29], [36, 37], [26, 38], [15, 41], [3, 43], [0, 38]],
  [[-166, 66], [-156, 71], [-125, 70], [-95, 70], [-80, 64], [-65, 60], [-56, 52], [-66, 45], [-75, 36], [-81, 26], [-90, 30], [-97, 26], [-95, 18], [-88, 20], [-82, 9], [-92, 14], [-106, 22], [-115, 31], [-124, 41], [-130, 54], [-150, 60]],
  [[-80, 6], [-62, 11], [-50, 0], [-35, -7], [-40, -22], [-55, -35], [-65, -43], [-68, -54], [-74, -48], [-71, -20], [-81, -5]], [[114, -22], [122, -17], [131, -12], [142, -11], [146, -19], [153, -27], [149, -38], [138, -35], [130, -32], [116, -35]],
  [[-55, 82], [-20, 80], [-22, 70], [-43, 60], [-54, 70]], [[130, 32], [136, 34], [141, 36], [146, 44], [141, 45], [138, 38], [131, 35]], [[44, -14], [50, -14], [48, -26], [44, -25]], [[96, 5], [104, -5], [115, -9], [106, -5], [101, 3]], [[109, 1], [117, 6], [118, -3], [111, -3]], [[131, -1], [150, -8], [138, -8]], [[166, -46], [178, -38], [174, -36], [170, -43]],
];
const isLand = (lon, lat) => lat < -72 || LANDS.some(p => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > lat) !== (d > lat) && lon < (c - a) * (lat - b) / (d - b) + a) on = !on; } return on; });
function earth(k, R, place) {
  const g = new THREE.SphereGeometry(R, 200, 100), P = g.attributes.position, hot = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), lat = Math.asin(y / R) * 180 / PI, lon = Math.atan2(x, z) * 180 / PI; hot[i] = isLand(lon, lat); if (hot[i]) P.setXYZ(i, x * 1.045, y * 1.045, z * 1.045); }
  g.computeVertexNormals(); const land = [], sea = [], ice = [], ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const v = [ix[i], ix[i + 1], ix[i + 2]]; (v.some(n => hot[n]) ? (Math.abs(P.getY(v[0])) > R * .95 ? ice : land) : sea).push(...v); }
  for (const [list, c] of [[sea, '#7cc8f5'], [land, LEAF[0]], [ice, WHITE]]) { const m = g.clone(); m.setIndex(list); k.add(m, c, { ...place, edge: false }); }
}
const TILT = .41, globe = (turn = 0) => k => {
  for (const [x, z] of [[-.6, .4], [.6, .4], [0, -.6]]) k.add(cyl(.12, .09, 2, 10), WOOD[2], { p: [x, 1, z], r: [-z * .12, 0, x * .12] }); k.add(cyl(1.05, 1.05, .24, 30), WOOD[1], { p: [0, 2.1, 0] }).add(cyl(.5, .6, .18, 22), SUN, { p: [0, 2.3, 0] }).add(cyl(.09, .09, .3, 10), SUN, { p: [0, 2.48, 0] });
  const spin = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -TILT).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn - 2.05)));
  earth(k, 1.1, { p: [0, 3.85, 0], r: [spin.x, spin.y, spin.z] }); const rim = new THREE.SphereGeometry(1.12, 40, 28).translate(0, 3.85, 0); rim.deleteAttribute('uv'); k.edge.push(rim);
  k.add(torus(1.28, .07, PI, 40), SUN, { p: [0, 3.85, 0], r: [0, 0, -PI / 2 - TILT] }); for (const e of [-1, 1]) k.add(ball(.13, 14), SUN, { p: [e * sin(TILT) * 1.24, 3.85 + e * cos(TILT) * 1.24, 0] });
};
const bin = k => { k.add(cyl(.95, .7, 1.7, 26), '#8fb8ea', { p: [0, .85, 0] }).add(torus(.95, .1, TAU, 30).rotateX(PI / 2), WHITE, { p: [0, 1.7, 0] }); for (let i = 0; i < 9; i++) k.add(box(.07, 1.35, .05, .02), '#6fa0dc', { p: [sin(i / 9 * PI - PI / 2) * .86, .85, cos(i / 9 * PI - PI / 2) * .86], r: [.14 * cos(i / 9 * PI - PI / 2), 0, -.14 * sin(i / 9 * PI - PI / 2)], ...flat }); for (const [x, y, z, r] of [[-.35, 1.85, .1, .42], [.35, 1.9, -.1, .45], [.05, 2.2, .2, .4], [1.55, .32, .6, .36], [-1.35, .28, .75, .3]]) k.add(new THREE.IcosahedronGeometry(r, 1), WHITE, { p: [x, y, z], r: [x, y, z], flat: true }); };
/* 캐릭터샵 */
const icecart = k => {
  k.add(box(3, 1.5, 1.5, .18), '#a5e6c9', { p: [0, 1.5, 0] }).add(box(3.2, .22, 1.7, .08), WHITE, { p: [0, 2.32, 0] }); for (let i = 0; i < 5; i++) k.add(box(.3, 1.3, .05, .02), WHITE, { p: [-1.2 + i * .6, 1.5, .76], ...flat });
  for (const x of [-.9, .9]) k.add(cyl(.6, .6, .18, 26), CORAL, { p: [x, .62, .85], r: UPX }).add(cyl(.38, .38, .2, 22), WHITE, { p: [x, .62, .87], r: UPX, ...flat }); k.add(cyl(.09, .09, 3, 10), WHITE, { p: [0, 3.7, -.2] });
  for (let i = 0; i < 8; i++) k.add(new THREE.CylinderGeometry(.05, 2.1, .95, 5, 1, true, i / 8 * TAU, TAU / 8), i % 2 ? WHITE : CORAL, { p: [0, 5.2, -.2], edge: false }); k.add(cyl(.04, 2.08, .93, 32), WHITE, { p: [0, 5.2, -.2] }).add(ball(.16, 12), SUN, { p: [0, 5.75, -.2] });
  for (const [x, c] of [[-.95, PINK], [.95, CREAM]]) k.add(cone(.36, .9, 18), '#eab676', { p: [x, 2.85, .3], r: [PI, 0, 0], glow: true }).add(ball(.42, 20), c, { p: [x, 3.45, .3], glow: true }).add(ball(.32, 18), c === PINK ? '#8fd3f7' : CORAL, { p: [x, 3.95, .3], glow: true }).add(ball(.1, 10), RED2, { p: [x, 4.3, .3] });
};
const gumball = k => {
  k.add(cyl(.95, 1.05, .3, 28), RED2, { p: [0, .15, 0] }).add(cyl(.2, .2, 1.9, 14), TIN, { p: [0, 1.2, 0] }).add(cyl(.85, 1.05, 1.1, 28), RED2, { p: [0, 2.6, 0] }).add(box(.55, .5, .2, .08), WHITE, { p: [0, 2.6, .95] }).add(cyl(.16, .16, .16, 14), SUN, { p: [0, 2.68, 1.08], r: UPX });
  k.add(ball(1.3, 34), '#e9f6ff', { p: [0, 4.2, 0], glow: true }); const c = [SUN, CORAL, BLUE, '#7fdcae', PINK, LILAC]; for (let i = 0; i < 26; i++) { const row = i < 9 ? 0 : i < 18 ? 1 : 2, m = i < 18 ? i % 9 : i - 18, a = (m / (row > 1 ? 8 : 9) - .5) * 2.3 + (row % 2) * .12, y = 3.4 + row * .42, r = Math.sqrt(Math.max(0, 1.69 - (y - 4.2) ** 2)); k.add(ball(.235, 14), c[(i * 5 + row) % 6], { p: [sin(a) * r * .84, y, cos(a) * r * .9 + .04] }); }
  k.add(ball(.24, 14), WHITE, { p: [-.5, 4.9, 1.0], s: [.8, 1.2, .4], ...lit }).add(cyl(.45, .75, .34, 24), RED2, { p: [0, 5.45, 0] }).add(ball(.2, 14), SUN, { p: [0, 5.75, 0] });
};
const mailbox = k => { k.add(box(.3, 1.5, .3, .06), WOOD[2], { p: [0, .75, 0] }).add(box(1.5, .95, 1.7, .1), RED2, { p: [0, 1.95, 0] }).add(cyl(.75, .75, 1.7, 30), RED2, { p: [0, 2.4, 0], r: UPX }).add(box(1, .14, .08, .04), INK, { p: [0, 2.55, .87], ...flat }).add(box(.95, .6, .06, .04), WHITE, { p: [0, 1.9, .87] }); for (const e of [-1, 1]) k.add(box(.52, .05, .04, .01), '#b9c8dd', { p: [e * .2, 1.98, .92], r: [0, 0, e * .55], ...flat }); k.add(box(.1, .9, .1, .03), SUN, { p: [.86, 2.85, .3] }).add(box(.1, .35, .5, .04), SUN, { p: [.86, 3.15, .5] }); };
const planter = k => { k.add(box(4, 1, 1.2, .14), WOOD[0], { p: [0, .55, 0] }); for (const y of [.35, .75]) k.add(box(4.04, .06, 1.24, .02), WOOD[2], { p: [0, y, 0], ...flat }); for (let i = 0; i < 9; i++) k.add(ball(.4, 16), LEAF[i % 2], { p: [-1.6 + i * .4, 1.25 + (i % 2) * .16, 0] }); [PINK, WHITE, SUN, CORAL, LILAC].forEach((c, i) => { const x = -1.5 + i * .75, y = 1.95 + (i % 2) * .3; k.add(cyl(.04, .04, .8, 6), LEAF[0], { p: [x, y - .4, .2], ...flat }); for (let j = 0; j < 5; j++) k.add(ball(.18, 12), c, { p: [x + cos(j / 5 * TAU) * .21, y + sin(j / 5 * TAU) * .21, .3], s: [1, 1, .6] }); k.add(ball(.14, 10), '#ffb84d', { p: [x, y, .42], ...lit }); }); };
/* 눈 오는 날 */
const chorong = k => { k.add(cyl(.03, .03, .8, 6), INK, { p: [0, -.4, 0], ...flat }).add(cyl(.44, .44, .16, 20), WOOD[2], { p: [0, -.85, 0] }).add(ball(.85, 28), '#ff7a86', { p: [0, -1.4, 0], s: [1, .72, 1] }).add(ball(.85, 28), '#6f9df0', { p: [0, -1.85, 0], s: [1, .72, 1] }).add(cyl(.86, .86, .16, 28), CREAM, { p: [0, -1.62, 0], ...lit }).add(cyl(.44, .44, .16, 20), WOOD[2], { p: [0, -2.42, 0] }); for (const x of [-.12, 0, .12]) k.add(cyl(.05, .03, .8, 6), SUN, { p: [x, -2.9, 0], ...flat }); };
const cabin = k => {
  k.add(box(3.2, 1.9, 2, .1), '#c98a5e', { p: [0, .95, 0] }); for (const y of [.4, .85, 1.3]) k.add(box(3.24, .07, 2.04, .02), '#a5683f', { p: [0, y, 0], ...flat }); k.add(gable(3.9, 2.8, 1.5), '#a5683f', { p: [0, 1.85, 0] }).add(gable(3.98, 2.9, 1.42), WHITE, { p: [0, 2.14, 0] });
  k.add(box(.5, 1.3, .5, .06), '#b9b0f0', { p: [1, 3.2, -.2] }).add(box(.62, .2, .62, .08), WHITE, { p: [1, 3.92, -.2] }).add(box(.75, 1.2, .1, .06), '#8a4b34', { p: [-.8, .65, 1.02] }).add(ball(.07, 8), SUN, { p: [-.56, .65, 1.1], ...flat }).add(box(1, .8, .1, .06), SUN, { p: [.65, 1.05, 1.02], glow: true }).add(box(.07, .8, .12, .02), '#8a4b34', { p: [.65, 1.05, 1.04], ...flat }).add(box(1, .07, .12, .02), '#8a4b34', { p: [.65, 1.05, 1.04], ...flat }).add(box(1.2, .16, .3, .08), WHITE, { p: [.65, .6, 1.1] });
};
const seokdeung = k => { const c = '#c9cdea', d = '#aab0da'; k.add(cyl(.95, 1.1, .4, 8), d, { p: [0, .2, 0] }).add(cyl(.32, .4, 1.5, 8), c, { p: [0, 1.1, 0] }).add(cyl(.85, .5, .35, 8), d, { p: [0, 2, 0] }).add(cyl(.62, .62, 1, 8), c, { p: [0, 2.65, 0] }).add(box(.5, .62, .1, .06), '#ffe9a8', { p: [0, 2.65, .6], ...lit }).add(cone(1.25, .75, 8), d, { p: [0, 3.5, 0] }).add(cone(1.12, .62, 8), WHITE, { p: [0, 3.68, 0] }).add(ball(.2, 14), WHITE, { p: [0, 4.05, 0] }); };
const sled = k => { for (const z of [-.6, .6]) k.add(box(3.6, .12, .16, .05), CORAL, { p: [0, .12, z] }).add(torus(.42, .07, PI * .6, 16), CORAL, { p: [1.8, .54, z], r: [0, 0, -PI / 2] }); for (const x of [-1, .8]) for (const z of [-.55, .55]) k.add(box(.12, .5, .12, .03), WOOD[2], { p: [x, .4, z] }); for (const z of [-.45, 0, .45]) k.add(box(3.2, .14, .38, .05), WOOD[1], { p: [-.1, .7, z] }); k.add(box(1.1, .9, .95, .08), BLUE, { p: [-.85, 1.25, 0] }).add(box(.18, .92, .97, .02), WHITE, { p: [-.85, 1.25, 0], ...flat }).add(box(.95, .7, .8, .08), SUN, { p: [.45, 1.15, 0] }).add(box(.16, .72, .82, .02), CORAL, { p: [.45, 1.15, 0], ...flat }); for (const [x, y, c] of [[-.85, 1.82, WHITE], [.45, 1.6, CORAL]]) for (const e of [-1, 1]) k.add(torus(.15, .06, TAU, 14), c, { p: [x + e * .18, y, 0], r: [0, 0, e * .5] }); };
/* 날씨 */
const gondola = c => k => { k.add(cyl(.05, .05, 1.2, 8), INK, { p: [0, -.6, 0], ...flat }).add(box(.7, .22, .3, .08), TIN, { p: [0, 0, 0] }).add(box(2.6, 1.9, 1.5, .42), c, { p: [0, -2.1, 0] }).add(box(2.64, .22, 1.54, .08), WHITE, { p: [0, -2.6, 0], ...flat }); for (const x of [-.72, 0, .72]) k.add(box(.58, .75, .06, .12), '#e3f5ff', { p: [x, -1.88, .75], ...flat }); k.add(box(2.3, .22, 1.3, .1), WHITE, { p: [0, -1.12, 0] }); };
const chalet = k => { k.add(box(3.4, 1.3, 2, .08), '#f4e3cf', { p: [0, .65, 0] }).add(box(3.6, 1.4, 2.1, .08), '#c98a5e', { p: [0, 1.95, 0] }).add(gable(2.9, 4.5, 1.5).rotateY(PI / 2), '#8a4b34', { p: [0, 2.6, 0] }).add(gable(3, 4.6, 1.42).rotateY(PI / 2), WHITE, { p: [0, 2.9, 0] }).add(box(3.8, .16, .7, .05), '#8a4b34', { p: [0, 1.42, 1.3] }); for (let i = 0; i < 9; i++) k.add(box(.1, .5, .1, .03), '#8a4b34', { p: [-1.7 + i * .425, 1.7, 1.6], ...flat }); k.add(box(3.7, .12, .14, .04), '#8a4b34', { p: [0, 1.98, 1.6] }); for (const x of [-1, 0, 1]) k.add(box(.6, .7, .08, .05), SUN, { p: [x, 2.2, 1.06], glow: true }); k.add(box(.7, 1, .1, .06), BLUE, { p: [0, .52, 1.02] }); for (const x of [-1.05, 1.05]) k.add(box(.65, .55, .08, .05), '#bfe6fb', { p: [x, .7, 1.02], glow: true }); };
const skis = k => { for (const [x, c, r] of [[-.35, CORAL, .1], [.35, CORAL, -.1]]) k.add(box(.42, 4.4, .12, .06), c, { p: [x, 2.1, 0], r: [0, 0, r] }).add(box(.44, .5, .14, .04), WHITE, { p: [x * .95, 2.3, 0], r: [0, 0, r], ...flat }).add(ball(.21, 14), c, { p: [x - r * 2.2, 4.32, .05], s: [1, 1.1, .4] }); for (const [x, r] of [[-1.15, .12], [1.15, -.12]]) k.add(cyl(.06, .06, 3.4, 8), PURPLE, { p: [x, 1.6, .2], r: [0, 0, r] }).add(cyl(.12, .1, .5, 10), INK, { p: [x - r * 1.6, 3.4, .2], r: [0, 0, r], ...flat }).add(torus(.24, .05, TAU, 16).rotateX(PI / 2), PURPLE, { p: [x + r * 1.1, .55, .2] }); k.add(ball(1, 30), WHITE, { p: [0, -.05, .1], s: [1.8, .5, .9], edge: false }); };
const penguin = k => { k.add(ball(.95, 30), '#4f5fb0', { p: [0, 1.05, 0], s: [.95, 1.15, .9] }).add(ball(.78, 28), WHITE, { p: [0, .9, .3], s: [.86, 1.05, .8], ...flat }).add(ball(.5, 22), WHITE, { p: [-.2, 1.55, .42], s: [.7, .7, .7], ...flat }).add(ball(.5, 22), WHITE, { p: [.2, 1.55, .42], s: [.7, .7, .7], ...flat }); for (const e of [-1, 1]) k.add(ball(.08, 12), INK, { p: [e * .24, 1.62, .78], ...flat }).add(ball(.1, 10), '#ffb0a3', { p: [e * .45, 1.4, .72], s: [1, .6, .4], ...lit }).add(ball(.4, 18), '#4f5fb0', { p: [e * .98, 1.05, .05], s: [.36, 1.1, .7], r: [0, 0, e * .45] }).add(ball(.28, 16), '#ffb84d', { p: [e * .36, .1, .42], s: [1, .4, 1.3] }); k.add(cone(.15, .32, 14), '#ffb84d', { p: [0, 1.45, .95], r: UPX }).add(torus(.66, .16, TAU, 28).rotateX(PI / 2), CORAL, { p: [0, 1.18, .08], s: [1.16, 1, 1.1] }).add(box(.3, .7, .16, .07), CORAL, { p: [.42, .82, .9], r: [-.1, 0, .12] }); };
/* 몽글이 */
const mushroom = k => { k.add(cyl(.95, 1.15, 2.1, 28), CREAM, { p: [0, 1, 0] }).add(new THREE.SphereGeometry(2, 36, 18, 0, TAU, 0, PI / 2), CORAL, { p: [0, 1.9, 0], s: [1.05, .86, 1.05] }).add(cyl(2.1, 1.9, .24, 36), '#ffd9cf', { p: [0, 1.86, 0] }); for (const [x, y, r] of [[-.95, 2.75, .32], [.3, 3.1, .42], [1.25, 2.55, .28], [-.25, 2.35, .22]]) { const z = Math.sqrt(Math.max(.1, 4.2 - x * x - ((y - 1.9) / .86) ** 2)); k.add(ball(r, 18), WHITE, { p: [x, y, z], s: [1, .85, .35], r: [-.5, x * .4, 0], ...lit }); } k.add(cyl(.36, .36, .1, 20), '#a5623c', { p: [0, .72, 1.08], r: UPX }).add(box(.72, .74, .1, .04), '#a5623c', { p: [0, .36, 1.1] }).add(ball(.07, 8), SUN, { p: [.2, .5, 1.18], ...flat }).add(cyl(.22, .22, .1, 18), SUN, { p: [.68, 1.25, .83], r: [PI / 2, 0, -.7], glow: true }); };
const bridge = k => { const n = 15; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, x = u * 3.4, y = (1 - u * u) * 1.15; k.add(box(.44, .16, 1.7, .04), WOOD[i % 2], { p: [x, y, 0], r: [0, 0, -u * .62] }); if (i % 2 === 0) for (const z of [-.8, .8]) k.add(box(.14, .95, .14, .04), WOOD[2], { p: [x, y + .5, z] }); if (i < n - 1) { const v = (i + 1) / (n - 1) * 2 - 1, x2 = v * 3.4, y2 = (1 - v * v) * 1.15; for (const z of [-.8, .8]) k.add(box(Math.hypot(x2 - x, y2 - y) + .06, .14, .16, .05), WOOD[2], { p: [(x + x2) / 2, (y + y2) / 2 + 1, z], r: [0, 0, Math.atan2(y2 - y, x2 - x)], edge: true }); } } };
const duck = k => { k.add(ball(.8, 28), SUN, { p: [0, .35, 0], s: [1.25, .72, .9] }).add(cone(.3, .6, 14), SUN, { p: [-1, .72, 0], r: [0, 0, .85] }).add(ball(.5, 24), SUN, { p: [.62, 1.12, 0] }).add(ball(.2, 14), '#ff9f4a', { p: [1.12, 1.05, .05], s: [1.2, .5, 1] }).add(ball(.07, 10), INK, { p: [.82, 1.25, .42], ...flat }).add(ball(.1, 10), CORAL, { p: [.66, 1.04, .47], s: [1, .6, .3], ...lit }).add(ball(.42, 20), '#ffc94a', { p: [-.2, .48, .62], s: [1.25, .62, .35], r: [0, 0, .2] }); };
const boat = k => { const g = new THREE.SphereGeometry(1, 36, 16, 0, TAU, PI / 2, PI / 2); k.add(g, CORAL, { p: [0, .75, 0], s: [2.6, .95, 1.05] }).add(torus(1, .07, TAU, 48).rotateX(PI / 2), WHITE, { p: [0, .78, 0], s: [2.6, 1.6, 1.05] }).add(cyl(1, 1, .06, 40), '#a5623c', { p: [0, .66, 0], s: [2.45, 1, .95], ...flat }); for (const x of [-1, .5]) k.add(box(.5, .12, 1.7, .04), WOOD[1], { p: [x, .82, 0] }); k.add(cyl(.05, .05, 3.2, 8), WOOD[2], { p: [.1, 1.1, .8], r: [.5, 0, 1.15] }).add(ball(.32, 16), WOOD[1], { p: [-1.45, .45, 1.1], s: [1.4, .6, .3], r: [0, 0, -.42] }); };
const dragonfly = k => { for (let i = 0; i < 6; i++) k.add(ball(.17 - i * .012, 14), i % 2 ? '#8fd3f7' : BLUE, { p: [-.3 - i * .24, -i * .05, 0] }); k.add(ball(.3, 18), BLUE, { p: [.05, .04, 0] }).add(ball(.27, 18), '#8fd3f7', { p: [.45, .1, 0] }); for (const z of [-.14, .16]) k.add(ball(.13, 12), INK, { p: [.6, .2, z], ...flat }); for (const [x, r] of [[.12, -.35], [-.12, .3]]) for (const e of [1]) k.add(ball(1, 22), '#eaf8ff', { p: [x - r * .9, .85, .1], s: [.24, .85, .06], r: [0, 0, r], glow: true }); };
/* 영상 모음 */
const camera = k => {
  for (const [x, z] of [[-.95, .5], [.95, .5], [0, -.8]]) k.add(cyl(.1, .12, 3.5, 10), PURPLE, { p: [x * .75, 1.65, z * .7], r: [-z * .22, 0, x * .24] }); k.add(cyl(.45, .55, .3, 20), PURPLE, { p: [0, 3.4, 0] });
  k.add(box(2.3, 1.6, 1.3, .26), '#6d64c0', { p: [-.1, 4.4, 0] }).add(cyl(.52, .62, .8, 26), '#4b4690', { p: [1.35, 4.4, 0], r: [0, 0, -PI / 2] }).add(cyl(.4, .4, .1, 24), '#8fd3f7', { p: [1.78, 4.4, 0], r: [0, 0, -PI / 2], ...lit }).add(box(.9, .6, .7, .14), '#6d64c0', { p: [-.4, 5.45, 0] }).add(cyl(.12, .12, .5, 12), TIN, { p: [.6, 5.4, 0] }).add(ball(.26, 16), '#4b4690', { p: [.6, 5.75, 0], s: [1.6, .8, .8] });
  k.add(ball(.13, 12), RED2, { p: [.6, 4.95, .66], glow: true }).add(box(1, .6, .06, .1), WHITE, { p: [-.4, 4.35, .67], ...flat }).add(ball(.09, 10), INK, { p: [-.6, 4.4, .72], ...flat }).add(ball(.09, 10), INK, { p: [-.2, 4.4, .72], ...flat }).add(torus(.09, .025, PI, 12), INK, { p: [-.4, 4.3, .72], r: [0, 0, PI], ...flat });
};
const onair = k => { for (const e of [-1, 1]) k.add(cyl(.05, .05, 1.7, 8), INK, { p: [e * 2, 1.6, 0], ...flat }); k.add(box(5.6, 1.9, .5, .3), '#5a5299', { p: [0, 0, 0] }).add(box(5, 1.35, .1, .2), '#a34a62', { p: [0, 0, .24], ...lit }); };
const softbox = k => { for (const [x, z] of [[-.9, .5], [.9, .5], [0, -.7]]) k.add(cyl(.08, .1, 1.5, 8), PURPLE, { p: [x * .6, .6, z * .6], r: [-z * .5, 0, x * .62] }); k.add(cyl(.09, .11, 5, 10), PURPLE, { p: [0, 3.1, 0] }).add(box(2.7, 2.7, .7, .2), '#4b4690', { p: [0, 6.2, 0], r: [.12, -.3, 0] }).add(box(2.35, 2.35, .16, .1), '#fff6dc', { p: [-.1, 6.18, .36], r: [.12, -.3, 0], ...lit }); };
const clapper = k => { k.add(box(3, 2, .22, .1), '#4b4690', { p: [0, 1.05, 0], r: [-.1, 0, 0] }).add(box(2.5, .1, .06, .02), WHITE, { p: [0, 1.35, .1], ...lit }).add(box(2.5, .1, .06, .02), WHITE, { p: [0, .85, .15], ...lit }); for (const [r, y] of [[0, 2.22], [.3, 2.85]]) { k.add(box(3, .42, .24, .06), WHITE, { p: [r ? -.02 : 0, y, -.1], r: [-.1, 0, r] }); for (let i = 0; i < 4; i++) { const x = -1.1 + i * .75; k.add(box(.32, .4, .27, .02), '#4b4690', { p: [x * cos(r), y + x * sin(r), -.09], r: [-.1, 0, r + .0], ...flat }); } } };
/* 언덕 */
const mill = k => { k.add(cyl(.85, 1.35, 3.8, 24), CREAM, { p: [0, 1.9, 0] }).add(cone(1.15, 1.2, 24), CORAL, { p: [0, 4.3, 0] }).add(box(.75, 1.15, .2, .08), '#a5623c', { p: [0, .6, 1.24] }); for (const y of [2, 3]) k.add(cyl(.2, .2, .16, 16), SUN, { p: [0, y, 1.16 - (y - 2) * .13], r: UPX, glow: true }); };
const blades = k => { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; k.add(box(.14, 2.7, .12, .04), WOOD[2], { p: [sin(a) * 1.35, cos(a) * 1.35, 0], r: [0, 0, -a] }).add(box(.72, 1.9, .06, .05), WHITE, { p: [sin(a) * 1.65 + cos(a) * .3, cos(a) * 1.65 - sin(a) * .3, 0], r: [0, 0, -a] }); } k.add(ball(.26, 16), SUN, { p: [0, 0, .12] }); };
const hotair = k => {   // 열기구: 줄무늬 풍선, 치마, 밧줄 넷, 바구니
  const n = 12, line = drop3(1.95, 1.95, .52), c = [CORAL, '#fff3dc', SUN, '#fff3dc', '#8fd3f7', '#fff3dc'];
  k.add(new THREE.LatheGeometry(line, 60), '#fff3dc', {}); for (let i = 0; i < n; i++) k.add(new THREE.LatheGeometry(line, 8, i / n * TAU, TAU / n), c[i % 6], { s: 1.008, edge: false });
  for (let i = 0; i < 24; i++) k.add(ball(.17, 12), i % 2 ? WHITE : CORAL, { p: [sin(i / 24 * TAU) * 1.84, -.72, cos(i / 24 * TAU) * 1.84], s: [1, 1.15, .6], r: [0, i / 24 * TAU, 0], edge: false });
  k.add(cyl(.56, .44, .34, 26), CORAL, { p: [0, -2.44, 0] }).add(ball(.16, 12), SUN, { p: [0, -2.78, 0], s: [.8, 1.5, .8], ...lit });
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(cyl(.028, .028, 1.02, 6), INK, { p: [x * .44, -3.02, z * .36], ...flat });
  k.add(box(1.12, .8, .92, .16), WOOD[0], { p: [0, -3.86, 0] }).add(box(1.26, .17, 1.06, .08), WOOD[2], { p: [0, -3.48, 0] }); for (const y of [-3.74, -3.98]) k.add(box(1.14, .05, .94, .02), WOOD[2], { p: [0, y, 0], ...flat }); for (const x of [-.4, .4]) k.add(ball(.14, 12), CREAM, { p: [x, -3.78, .54], s: [.9, 1.3, .7] });
};
/* 줄에 매다는 장식. (0, 0)이 줄에 걸리는 자리다 */
const hang = (k, h = .55) => k.add(cyl(.03, .03, h, 6), INK, { p: [0, -h / 2, 0], ...flat }).add(ball(.09, 10), SUN, { p: [0, -.02, .04], ...flat });
const tassel = (k, y, c) => { k.add(ball(.11, 12), SUN, { p: [0, y, 0] }).add(cone(.15, .5, 12), c, { p: [0, y - .3, 0] }); };
const stripes = (a, b, t) => k => { hang(k); k.add(cyl(.3, .34, .16, 20), SUN, { p: [0, -.6, 0] }).add(ball(.8, 32), a, { p: [0, -1.32, 0], s: [1, .92, 1] }); for (let i = 0; i < 12; i += 2) k.add(new THREE.SphereGeometry(.8, 6, 24, i / 12 * TAU, TAU / 12), b, { p: [0, -1.32, 0], s: [1.012, .93, 1.012], edge: false }); k.add(cyl(.34, .3, .16, 20), SUN, { p: [0, -2.04, 0] }); tassel(k, -2.2, t); };
const starlamp = k => { hang(k, .5); k.add(star(.82, .4), SUN, { p: [0, -1.3, -.15] }).add(star(.46, .1), '#fff0a8', { p: [0, -1.3, .3], ...lit }); };
const bulb = c => k => { k.add(cyl(.12, .14, .22, 12), PURPLE, { p: [0, -.08, 0] }).add(ball(.24, 18), c, { p: [0, -.36, 0], s: [1, 1.2, 1], glow: true }).add(ball(.06, 8), WHITE, { p: [-.08, -.3, .22], ...lit }); };
const smile = (k, y, z) => { for (const e of [-1, 1]) k.add(ball(.075, 12), INK, { p: [e * .22, y, z], ...flat }).add(ball(.09, 10), '#ff8a78', { p: [e * .38, y - .12, z - .02], s: [1, .6, .4], ...lit }); k.add(torus(.08, .024, PI, 12), INK, { p: [0, y - .07, z + .02], r: [0, 0, PI], ...flat }); };
const ornstar = k => { hang(k); k.add(star(.86, .42), PINK, { p: [0, -1.36, -.18] }); smile(k, -1.36, .11); };
const orncoin = k => { hang(k); k.add(cyl(.82, .82, .3, 40), SUN, { p: [0, -1.36, 0], r: UPX }).add(cyl(.62, .62, .34, 36), '#ffc94a', { p: [0, -1.36, 0], r: UPX, ...flat }); smile(k, -1.32, .2); };
const ornbag = k => { hang(k, .3); k.add(torus(.3, .06, PI, 22), WHITE, { p: [0, -.72, 0], s: [1, 1.3, 1] }).add(box(1.36, 1.3, .6, .1), '#8fd3f7', { p: [0, -1.4, 0] }).add(box(1.38, .2, .62, .04), WHITE, { p: [0, -.92, 0], ...flat }); smile(k, -1.42, .32); };
const ornfrog = k => { hang(k, .8); k.add(ball(.82, 30), '#7fdcae', { p: [0, -1.4, 0], s: [1.08, .86, .8] }); for (const e of [-1, 1]) k.add(ball(.25, 18), '#7fdcae', { p: [e * .42, -.82, .05] }).add(ball(.09, 12), INK, { p: [e * .42, -.8, .28], ...flat }).add(ball(.12, 10), CORAL, { p: [e * .5, -1.4, .55], s: [1, .65, .4], ...lit }); k.add(torus(.14, .03, PI, 14), INK, { p: [0, -1.24, .66], r: [0, 0, PI], ...flat }); };

const HANG = { ground: false, e: 0, yaw: -.16, rim: 3 };
const PROPS = {
  cloud: [cloud, { ground: false, ink: '#6f76ad' }], 'cloud-face': [face(1.05, .28, .8, .11), { ground: false }], 'moon-face': [face(1.3, .1, .8, .11), { ground: false, e: 0 }],
  pine: [pine(LEAF)], 'pine-night': [pine(NIGHT, true)], 'pine-ice': [pine(ICE, true)],
  bush: [bush(LEAF)], 'bush-night': [bush(NIGHT, true)], 'bush-ice': [bush(ICE, true)],
  tree: [k => k.add(cyl(.18, .24, 1.4, 10), '#b9764a', { p: [0, .6, 0] }).add(ball(1.02, 24), LEAF[0], { p: [0, 1.95, 0] }).add(ball(.55, 18), LEAF[1], { p: [-.62, 1.45, .4] })],
  grass: [k => [[-.46, .62, .75], [.5, .56, -.8], [-.2, .95, .3], [.24, .88, -.34], [.02, 1.15, 0]].forEach(([x, h, r], i) => petal(k, LEAF[i > 1 ? 1 : 0], x, h * .42, i > 1 ? .1 : 0, [0, 0, r], [.62, h * 1.7, .5])), { e: .3, rim: 1.8, ink: far(LEAF[0], .42), dim: .12 }],
  'grass-lime': [k => [[-.46, .62, .75], [.5, .56, -.8], [-.2, .95, .3], [.24, .88, -.34], [.02, 1.15, 0]].forEach(([x, h, r], i) => petal(k, i > 1 ? '#a9e07c' : '#86cf72', x, h * .42, i > 1 ? .1 : 0, [0, 0, r], [.62, h * 1.7, .5])), { e: .3, rim: 1.8, ink: '#4f8a62', dim: .12 }],
  coin: [k => k.add(cyl(.66, .66, .24, 28), SUN, { p: [0, .12, 0] }).add(cyl(.44, .44, .06, 24), '#ffb84d', { p: [0, .24, 0], edge: false }).add(star(.3, .06), SUN, { p: [0, .3, 0], r: [-PI / 2, 0, 0], edge: false }), { e: .5 }],
  ...Object.fromEntries(Object.entries({ autumn: 38, violet: 258, snow: 0 }).flatMap(([n, h]) => [['wood', 3, wood], ['home', 8, home], ['fall', 5, fall]].map(([m, seed, top]) => [`isle-${m}-${n}`, [dyed(isle(seed, top), h), ISLE]]))),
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
  /* 주가, 영화 */
  airship: [airship, { ground: false, e: .06, yaw: -.18 }], piggy: [piggy, { yaw: -.5, rim: 3 }], cointree: [cointree, { rim: 3 }], sack: [sack, { rim: 3 }],
  drape: [drape, { ground: false, e: .04, rim: 3 }], poster0: [poster('#6d64c0', rocket), { ground: false, e: .06, rim: 3 }], poster1: [poster('#ffc7da', hero), { ground: false, e: .06, rim: 3 }], projector: [projector, { yaw: -.3, rim: 3, dim: .3 }], filmcan: [filmcan, { rim: 3, yaw: .15, dim: .3 }], popcorn: [popcorn, { rim: 3, dim: .3 }],
  /* 지하철, 판례 카드 */
  tower: [tower, { ground: false, e: .05, ink: far(LEAF[0], .4), haze: ['#c4f0dd', .3] }], namtower: [k => tower(k, false), { ground: false, e: .05, ink: '#6f679c', haze: ['#e6def5', .22] }], entrance: [entrance, { yaw: .3, rim: 3 }], signal: [signal, { rim: 3 }], bus: [bus, { yaw: -.16, e: .16 }],
  wheel: [wheel, { ground: false, e: 0, ink: '#6a5fa8' }], wheelbase: [wheelbase, { ground: false, e: 0, ink: '#6a5fa8' }], tent: [tent, { yaw: .1, rim: 3, e: .16 }], candy: [candy, { yaw: -.25, rim: 3 }], gifts: [gifts, { yaw: .3, rim: 3 }],
  /* 기사 쓰기, 캐릭터샵 */
  pinboard: [pinboard, { ground: false, e: .06, rim: 3 }], floorlamp: [floorlamp, { rim: 3 }], globe: [globe(), { rim: 3 }], bin: [bin, { rim: 3 }],
  icecart: [icecart, { yaw: .25, rim: 3 }], gumball: [gumball, { rim: 3 }], mailbox: [mailbox, { yaw: -.45, rim: 3 }], planter: [planter, { rim: 3 }],
  /* 눈 오는 날, 날씨 */
  ...Object.fromEntries([['autumn', '#e0b34f', '#f3cf73', '#9a6b34'], ['violet', '#7a63b8', '#a08be0', '#4b3a86']].map(([n, a, b, ink]) => [`grass-${n}`, [k => [[-.46, .62, .75], [.5, .56, -.8], [-.2, .95, .3], [.24, .88, -.34], [.02, 1.15, 0]].forEach(([x, h, r], i) => petal(k, i > 1 ? b : a, x, h * .42, i > 1 ? .1 : 0, [0, 0, r], [.62, h * 1.7, .5])), { e: .3, rim: 1.8, ink, dim: .12 }]])),
  chorong: [chorong, { ground: false, e: 0, rim: 3 }], cabin: [cabin, { yaw: .35, rim: 3, dim: .12 }], seokdeung: [seokdeung, { rim: 3, dim: .12 }], sled: [sled, { yaw: .3, rim: 3, dim: .12 }],
  gondola0: [gondola(CORAL), { ground: false, e: .06, yaw: -.25, rim: 3 }], gondola1: [gondola(SUN), { ground: false, e: .06, yaw: -.25, rim: 3 }], chalet: [chalet, { yaw: -.3, rim: 3, dim: .12 }], skis: [skis, { rim: 3, dim: .12, cut: true }], penguin: [penguin, { yaw: -.2, rim: 3, dim: .14 }],
  /* 몽글이, 영상 모음, 언덕 */
  mushroom: [mushroom, { rim: 3 }], bridge: [bridge, { ground: false, e: .16, yaw: .12, rim: 3 }], duck: [duck, { ground: false, yaw: -.25, e: .16, res: 2.4, cut: true }], boat: [boat, { ground: false, e: .3, yaw: .2, rim: 3 }], dragonfly: [dragonfly, { ground: false, e: 0, res: 2.6 }],
  camera: [camera, { yaw: -.3, rim: 3 }], onair: [onair, { ground: false, e: .04, rim: 3 }], softbox: [softbox, { rim: 3 }], clapper: [clapper, { yaw: .15, rim: 3 }],
  'fest-coral': [stripes(WHITE, CORAL, CORAL), HANG], 'fest-blue': [stripes(WHITE, BLUE, BLUE), HANG], 'fest-star': [starlamp, HANG], 'bulb-gold': [bulb(SUN), HANG], 'bulb-mint': [bulb(MINT), HANG], 'bulb-coral': [bulb(CORAL), HANG],
  'orn-star': [ornstar, HANG], 'orn-coin': [orncoin, HANG], 'orn-bag': [ornbag, HANG], 'orn-frog': [ornfrog, HANG],
  mill: [mill, { ground: false, rim: 3 }], blades: [blades, { ground: false, e: 0, rim: 3 }], hotair: [hotair, { ground: false, e: .02, yaw: .3, rim: 3 }],
  'drift-night': [drift('#f3f5ff'), { e: .3, cut: true, dim: .1 }], 'drift-ice': [drift('#ffffff'), { e: .3, cut: true, dim: .08 }],
};
for (const [n, c] of Object.entries({ mint: '#a5e6c9', green: '#83dcb5', lilac: '#b9a8f2', night: '#5f69a6', snow: '#eaf4ff', autumn: '#f3c877', violet: '#8d76cc' })) PROPS[`hill-${n}`] = [mound(c), { ground: false, res: 1.2, ink: far(c, .32) }];
['#ff8a78', SUN, BLUE].forEach((c, i) => { PROPS[`car${i}`] = [car(c), { yaw: -.22, e: .2 }]; });
['#5a5299', '#4d4789', '#403b78'].forEach((c, i) => { PROPS[`seat${i}`] = [seat(c), { ground: false }]; });
['#83dcb5', '#e8b27a', '#ffb3c7', '#8fd3f7'].forEach((c, i) => { PROPS[`fan${i}`] = [fan(c), { ground: false }]; });
[[CORAL, '#e86a5c'], [SUN, '#efb93a'], ['#7fdcae', '#4fbf8c'], ['#8fc4ff', '#5f9be8'], [PINK, '#ee86a6']].forEach((c, i) => { PROPS[`balloon${i}`] = [balloon(...c), { ground: false, e: 0, rim: 3 }]; });
for (const [set, list, pane, sky, roofs] of [['market', ['#ffc46b', '#ffb27a', '#ffdb8a'], '#fff8e2', '#ffe9a8', ['#f0906a', '#e8806c', '#79c79a']], ['city', ['#7fd3c4', '#8fd3f7', '#b9b0f0'], '#f1fffa', '#c4f0dd', ['#5fa9d6', '#8f86dd', '#ff9d8c']], ['street', ['#ffb59a', '#ffd59f', '#f79aa8'], '#fff6e6', '#ffd9c0', ['#6fb7c9', '#ea7f77', '#9a90e0']]])
  list.forEach((c, i) => [3, 4.5, 6].forEach((h, j) => { PROPS[`${set}${i}${j}`] = [k => { house(c, h, i, roofs[i], pane)(k); windows(h, pane)(k); }, { yaw: -.42, ground: false, ink: far(c, .45), haze: [sky, .2] }]; }));
[3, 4.5, 6].forEach((h, j) => { PROPS[`lit${j}`] = [windows(h, SUN, true), { yaw: -.42, ground: false }]; });

for (const [n, c] of Object.entries({ gold: SUN, coral: CORAL, sky: '#8fd3f7', lilac: LILAC, white: WHITE })) PROPS[`bit-star-${n}`] = [k => k.add(star(.5, .24), c), { ground: false, e: .1, yaw: .4, res: 3 }];
for (const [n, c] of Object.entries({ leaf: LEAF[0], mint: MINT, white: WHITE, ice: '#e6f3ff' })) PROPS[`bit-dot-${n}`] = [k => k.add(ball(.42, 24), c), { ground: false, res: 3, ink: n === 'leaf' || n === 'mint' ? NEAR : '#7f8fc4' }];
for (const [n, c] of Object.entries({ blue: BLUE, sky: '#8fd3f7', white: WHITE, ice: '#c9eefc' })) PROPS[`bit-drop-${n}`] = [drop(c), { ground: false, res: 3, ink: '#4a6fb5' }];
[WHITE, '#ffb3c7', SUN, LILAC, CORAL].forEach((c, i) => { PROPS[`flower${i}`] = [flower(c), { e: .16 }]; });
[[CORAL, '#ff6f61'], [SUN, '#ffb84d'], [WHITE, CORAL]].forEach((c, i) => { PROPS[`fish${i}`] = [fish(...c), { ground: false, e: .1 }]; });
PROPS.ring = [k => k.add(torus(1.7, .07, TAU, 60).rotateX(PI / 2), WHITE, { glow: true }), { ground: false, e: .28, ink: '#5fa9d6', rim: 1.6 }];

/* 서울 이야기, 캐릭터샵, 창가 자리 (places.js) */
Object.assign(PROPS, {
  hanok0: [PLACE.hanok(4.6), { ground: false, e: .14, yaw: -.3, ink: '#6d5f92', haze: ['#ffe2c4', .14] }], hanok1: [PLACE.hanok(6, { brick: true }), { ground: false, e: .14, yaw: -.3, ink: '#6d5f92', haze: ['#ffe2c4', .14] }], hanok2: [PLACE.hanok(4.6, { wall: '#ffd9b8' }), { ground: false, e: .14, yaw: .3, ink: '#6d5f92', haze: ['#ffe2c4', .14] }],
  doldam: [PLACE.wall, { ground: false, e: .1 }], jangdok: [PLACE.jars, { yaw: .2, rim: 3 }], sonamu: [PLACE.sonamu, { rim: 3 }], stonelamp: [PLACE.stonelamp, { rim: 3 }],
  rack0: [PLACE.rack(0, 2), { ground: false, e: .1, rim: 2.6 }], rack1: [PLACE.rack(1, 3), { ground: false, e: .1, rim: 2.6 }], cabinet: [PLACE.cabinet, { yaw: .2, e: .1, rim: 3 }], bags: [PLACE.bags, { rim: 3 }], display: [PLACE.display, { rim: 3, e: .24 }], bigmongle: [k => frog(k, 0, 0, 0, 2.9), { yaw: -.25, rim: 3 }],
  pendant0: [PLACE.pendant(PINK), { ground: false, e: 0, rim: 3 }], pendant1: [PLACE.pendant(MINT), { ground: false, e: 0, rim: 3 }],
  busseat: [PLACE.busseat(), { yaw: .5, rim: 3 }], busseat1: [PLACE.busseat(), { yaw: -.5, rim: 3 }], strap0: [PLACE.strap(CORAL), { ground: false, e: 0, yaw: .3, rim: 3 }], strap1: [PLACE.strap(BLUE), { ground: false, e: 0, yaw: .3, rim: 3 }], adtruck: [PLACE.adtruck, { yaw: .3, rim: 3 }], adcube: [PLACE.adcube, { yaw: -.6, rim: 3 }], adselfie: [PLACE.adselfie, { yaw: -.15, rim: 3 }], adblimp: [PLACE.adblimp, { ground: false, e: .04, yaw: -.12, rim: 3 }], adtower0: [PLACE.adtower0, { ground: false, e: .06, yaw: .22, rim: 2.4, haze: ['#5a4fb0', .14] }], adtower1: [PLACE.adtower1, { ground: false, e: .06, yaw: -.16, rim: 2.4, haze: ['#5a4fb0', .14] }], adtower2: [PLACE.adtower2, { ground: false, e: .06, rim: 2.4, haze: ['#5a4fb0', .14] }], adkiosk: [PLACE.adkiosk, { yaw: .28, rim: 3 }],
  haus0: [PLACE.immeuble(), { ground: false, e: .02, rim: 2, ink: far('#8f86dd', .5), haze: ['#fdeee6', .2] }], haus1: [PLACE.immeuble({ n: 4, wall: '#ffe3cf', shop: '#8a5a7c', awn: '#7fa8f0' }), { ground: false, e: .02, rim: 2, ink: far('#8f86dd', .5), haze: ['#fdeee6', .2] }], haus2: [PLACE.immeuble({ n: 3, wall: '#fff6e4', shop: '#3f7f74', awn: SUN }), { ground: false, e: .02, rim: 2, ink: far('#8f86dd', .5), haze: ['#fdeee6', .2] }], haus3: [PLACE.immeuble({ n: 2, wall: '#fff1dc', shop: '#4f6fc4', awn: CORAL, dome: true }), { ground: false, e: .02, rim: 2, ink: far('#8f86dd', .5), haze: ['#fdeee6', .2] }],
  butte: [PLACE.butte, { ground: false, e: .16, rim: 2, ink: far('#8f86dd', .5), haze: ['#fdeee6', .1] }], blossom: [PLACE.blossom(1.3), { rim: 3 }], parislamp: [PLACE.parislamp, { rim: 3 }], parisballoon: [PLACE.pinkballoon(), { ground: false, e: .04, yaw: .2, rim: 3 }], bateau: [PLACE.bateau, { ground: false, e: .14, rim: 2.6 }], easel: [PLACE.easel, { yaw: .3, rim: 3 }], paintcart: [PLACE.paintcart, { yaw: -.3, rim: 3 }], paintrack: [PLACE.paintrack, { ground: false, e: .1, rim: 3 }], palette: [PLACE.palette, { ground: false, e: .04, rim: 3 }], sketches: [PLACE.sketches, { ground: false, e: .04, rim: 3 }], brushes: [PLACE.brushes, { rim: 3 }], stopbell: [PLACE.bell, { ground: false, e: .06, yaw: -.2, rim: 3 }], ginkgo: [PLACE.ginkgo, { ground: false, e: .08, ink: '#8a6a4c' }],
});
/* 한옥 마을 뒤의 남산과 먼 산. 매끈한 산등성이에 수풀(bush)과 같은 둥근 나무가 드문드문 선다. 이름 뒤는 언덕(hill)의 색 이름과 같다 */
const slope = (r, R, H) => H * (Math.cos(Math.PI * Math.min(1, r / R)) + 1) / 2;
const mount = (k, c, R, H, x = 0, z = 0) => { const g = new THREE.LatheGeometry(Array.from({ length: 41 }, (_, i) => new THREE.Vector2(Math.max(.001, R * (1 - i / 40)), slope(R * (1 - i / 40), R, H))), 72); k.add(g, c, { p: [x, 0, z], s: [1, 1, .3] }); };
const namsan = (body, a, b, snow) => k => {
  const R = 12.5, H = 6.6; mount(k, body, R, H);
  const wood = (x, d, s) => { const r = Math.hypot(x, d), y = slope(r, R, H), z = d * .3; [[-.62, .3, .62, a], [.62, .26, .58, a], [0, .62, .82, b]].forEach(([dx, dy, q, c], i) => { k.add(ball(q * s, 22), c, { p: [x + dx * s, y + dy * s, z + (i > 1 ? .12 : 0)] }); if (snow) k.add(ball(q * s * .8, 18), WHITE, { p: [x + dx * s, y + (dy + q * .42) * s, z + (i > 1 ? .2 : .06)], s: [1, .62, 1], edge: false }); }); };
  for (const [x, d, s] of [[-2.7, 1, .62], [2.8, 1, .66], [-4.5, 1.4, .8], [4.7, 1.6, .78], [-1.5, 4.2, .72], [1.9, 4.5, .78], [-6.6, 1.6, .86], [6.7, 1.2, .9], [-3.7, 4.6, .86], [4.1, 5, .84], [0, 6.4, .84], [-8.6, 1.6, .9], [8.7, 1.8, .92], [-5.8, 5, .92], [6.3, 5, .9], [-2.4, 7.4, .9], [2.7, 7.6, .92]]) wood(x, d, s);
};
/* 먼 산은 뒤로 갈수록 옅은 두 겹의 산줄기 */
const peaks = (c, pale) => k => { for (const [x, R, H] of [[-19, 9, 4.4], [-10.5, 9.5, 6.2], [-1.5, 8.5, 5.2], [7.5, 9.5, 6.4], [16.5, 9, 5]]) mount(k, pale, R, H, x, -3); for (const [x, R, H] of [[-15.5, 8, 3.7], [-6, 8.5, 4.3], [2.8, 8, 3.5], [12, 8.5, 4.2], [20, 7, 3.2]]) mount(k, c, R, H, x, 0); };
for (const [n, body, a, b, peak, pale] of [['mint', '#8fdcb4', LEAF[0], LEAF[1], '#a3d3d8', '#b4dcea'], ['bloom', '#a9e3b4', '#ff9fc6', '#ffc0da', '#cdbbea', '#dccff3'], ['snow', '#f1f7ff', '#4fae92', '#66c4a6', '#c9d6f3', '#d3dcf5'], ['autumn', '#f0c674', '#f08f4a', '#ffb65c', '#e8b98f', '#f0caa6'], ['violet', '#9a83d8', '#7a5fc0', '#8f76d4', '#a893e2', '#b9a6ea']]) {
  PROPS[`namsan-${n}`] = [namsan(body, a, b, n === 'snow'), { ground: false, e: .1, res: 1.3, rim: 2.2, ink: far(a, .42) }]; PROPS[`peaks-${n}`] = [peaks(peak, pale), { ground: false, e: .06, res: 1, rim: 1.8, ink: far(peak, .3) }];
}
/* 테마에 따라 옷을 갈아입는 배경 건물. 이름 뒤에 -snow(설날, 크리스마스)나 -bloom(벚꽃)이 붙은 그림으로 바뀐다 */
const DRESSED = [...['market', 'city', 'street'].flatMap(s => [0, 1, 2].flatMap(i => [0, 1, 2].map(j => `${s}${i}${j}`))), 'tower', 'entrance', 'tent', 'mill', 'bridge'];
for (const n of DRESSED) for (const kind of ['snow', 'bloom']) PROPS[`${n}-${kind}`] = [PLACE.settled(PROPS[n][0], kind), PROPS[n][1]];
for (const [n, s] of [['hanok0', 1.3], ['hanok1', 1.3], ['hanok2', 1.3], ['doldam', 1.2], ['jangdok', 1], ['stonelamp', 1]]) PROPS[`${n}-bloom`] = [PLACE.settled(PROPS[n][0], 'bloom', .34 * s, s), PROPS[n][1]];
/* 눈 쌓인 한옥. 얼음이 어는 테마(설날, 크리스마스)에서 이름 뒤에 -snow가 붙은 것으로 바뀐다 */
for (const n of ['hanok0', 'hanok1', 'hanok2', 'doldam', 'jangdok', 'sonamu', 'stonelamp']) PROPS[`${n}-snow`] = [PLACE.snowed(PROPS[n][0]), { ...PROPS[n][1], ...(PROPS[n][1].haze && { haze: ['#dfe8fb', PROPS[n][1].haze[1]] }) }];
/* 파리 거리. 눈이 쌓이고, 벚나무와 언덕은 여름에 푸르고 가을에 물들고 핼러윈에는 보랏빛이 된다 */
/* 고양이의 세계여행: 기차가 지나는 명소와 플랫폼의 소품. 명소는 테마의 빛에 물들고, 눈이나 꽃이 내려앉는다 */
const FAR = { ground: false, e: .06, rim: 2.2, ink: far('#8f86dd', .4) }, MARKS = { pagoda: MARK3D.pagoda, wat: MARK3D.wat, taj: MARK3D.taj, pyramids: MARK3D.pyramids, mosque: MARK3D.mosque, bigben: MARK3D.bigben, citybridge: MARK3D.citybridge, eiffeltower: MARK3D.eiffeltower };
const DUSK = { '': ['#ffe3d6', .14], newyear: ['#ffd28f', .24], seollal: ['#dfe8fb', .22], spring: ['#ffd3e2', .24], summer: ['#d5f4ff', .12], chuseok: ['#ffb766', .3], halloween: ['#8a6fd0', .46], christmas: ['#dfe8fb', .22] };
for (const n in MARKS) for (const id in DUSK) { const kind = { seollal: 'snow', christmas: 'snow', spring: 'bloom' }[id]; PROPS[id ? `${n}-${id}` : n] = [kind === 'bloom' ? PLACE.settled(MARKS[n], kind, .56, .95) : MARKS[n], { ...FAR, haze: DUSK[id], snow: kind === 'snow' && (n === 'eiffeltower' ? .8 : .44) }]; }
Object.assign(PROPS, { worldsign: [PLACE.worldsign, { yaw: -.12, rim: 3 }] });
/* 광고 거리와 파리의 집은 테마마다 색과 장식까지 갈아입는다. 이름 뒤에 테마 이름이 붙는다 */
const RIMS = { adtower0: [5, 10.35, 1.8, .55, .17], adtower1: [7, 7.35, 1.8, .55, .17], haus0: [3.4, 4.86, 1.08], haus1: [4.6, 4.86, 1.08], haus2: [3.4, 4.86, 1.08], haus3: [2.3, 4.86, 1.08] }, NIGHTS = { newyear: '#5a4a9e', seollal: '#6f8fd0', spring: '#c98cc0', summer: '#3a93b5', chuseok: '#a8623f', halloween: '#3a2b66', christmas: '#5f8fb0' };
for (const id in NIGHTS) for (const n of ['adtower0', 'adtower1', 'adtower2', 'adcube', 'adtruck', 'adblimp', 'haus0', 'haus1', 'haus2', 'haus3', 'parisballoon']) { const [make, o] = PROPS[n], rim = RIMS[n]; PROPS[`${n}-${id}`] = [PLACE.festive(make, id, rim && ((k, t) => PLACE.garland(k, t, ...rim)), !/blimp|balloon/.test(n), n === 'adcube' || n === 'adtruck' ? .5 : undefined, undefined, { adcube: .9, adtruck: .64, adtower0: .9, adtower1: .8, adtower2: .8 }[n]), n.startsWith('adtower') ? { ...o, haze: [NIGHTS[id], .12] } : o]; }
for (const n of ['haus0', 'haus1', 'haus2', 'haus3']) PROPS[`${n}-snow`] = [PLACE.settled(PROPS[n][0], 'snow'), PROPS[n][1]];
for (const n of ['blossom', 'butte']) for (const kind of ['leaf', 'autumn', 'violet', 'snow']) { const make = PLACE.seasoned(PROPS[n][0], kind); PROPS[`${n}-${kind}`] = [kind === 'snow' && n === 'butte' ? PLACE.settled(make, 'snow') : make, PROPS[n][1]]; }
Object.assign(PROPS, THEME_PROPS);

/* 소품마다 한 장씩 굽는다. { 이름: [webp, [x, y, w, h]] } */
/* 밤의 미술관. 밤빛이 옅게 덮이고, 눈은 얇게 쌓인다 */
const HALLS = { muswing: [MUSEUM.wing, { ground: false, e: .07, rim: 2.4 }, [12.4, 4.6, 1.72, .5, .11]], musdome: [MUSEUM.rotunda, { ground: false, e: .07, rim: 2.4 }, [7.6, 5.1, 1.55, .4, .1]], musstatue: [MUSEUM.statue, { yaw: .25, rim: 3 }], musvase: [MUSEUM.vase, { rim: 3 }], muspaint: [MUSEUM.nightpaint, { yaw: -.3, rim: 3 }] };
for (const n in HALLS) { const [make, o, rim] = HALLS[n], dusk = (c, t) => (rim ? { haze: [c, t] } : {}); PROPS[n] = [make, { ...o, ...dusk('#5a4fb0', .1) }]; for (const id in NIGHTS) PROPS[`${n}-${id}`] = [PLACE.festive(make, id, rim && ((k, t) => PLACE.garland(k, t, ...rim)), id === 'spring', .62, 1), { ...o, ...dusk(NIGHTS[id], .16), snow: /seollal|christmas/.test(id) && .5 }]; }
/* 위를 향한 면만 눈으로 희게 덮는다. 덩어리를 얹지 않아 섬세한 건물의 모양이 묻히지 않는다. snow 값이 클수록 평평한 면에만 쌓인다 */
const steep = { value: .44 }, white = toon.clone(); white.onBeforeCompile = s => {
  s.uniforms.steep = steep; s.vertexShader = 'varying vec3 up3, at3;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nup3 = mat3(modelMatrix) * normal; at3 = (modelMatrix * vec4(position, 1.)).xyz;');
  s.fragmentShader = 'uniform float steep; varying vec3 up3, at3;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat edge = normalize(up3).y - steep - .09 * sin(at3.x * 5.3 + at3.y * 2.) - .06 * sin(at3.x * 11.7 - at3.z * 4.); diffuseColor.rgb = mix(diffuseColor.rgb, edge > .07 ? vec3(.97, .985, 1.) : vec3(.6, .68, .93), step(0., edge));');
};
export async function bake(only) {
  const canvas = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; const out = {};
  for (const [name, [make, { ground = true, e = .2, yaw = 0, unit = 40, res = 2, rim = 2.4, ink = NEAR, haze, cut, snow, dim = .2 } = {}]] of Object.entries(PROPS)) {
    if (only && !only.includes(name)) continue;
    const scene = new THREE.Scene(), k = new Kit(); make(k); const g = k.build(); g.rotation.y = yaw; scene.add(g); if (snow) steep.value = snow, g.traverse(m => { if (m.material === toon) m.material = white; });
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

/* 지구본이 도는 스물네 장. 공이 있는 네모(배경 그림의 자로 98칸)만 잘라 가로 여섯, 세로 네 줄로 붙인다 */
export async function spinSheet() {
  const N = 24, C = 6, Q = 196, o = document.createElement('canvas'), x = o.getContext('2d'); o.width = Q * C; o.height = Q * N / C;
  for (let i = 0; i < N; i++) { PROPS.turning = [globe(i / N * TAU), { rim: 3 }]; const [u, [l, t]] = (await bake(['turning'])).turning, m = new Image(); m.src = u; await m.decode(); const s = document.createElement('canvas'); s.width = s.height = Q; s.getContext('2d').drawImage(m, (l + 49) * 2, (t + 199.9) * 2); x.drawImage(s, i % C * Q, Math.floor(i / C) * Q); }
  delete PROPS.turning; return o.toDataURL('image/webp', .86);
}
