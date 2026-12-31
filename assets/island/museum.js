/*
 * 밤의 미술관. 영상 연습 역의 입체 전시실(stations.js)과 배경 그림(props.js)이 함께 쓴다.
 * 벽 #6a5fc4, 돌 #ffeed3·#fff6e4·#ffe3cf, 지붕 #7088d8·#566ec0, 깃발 #ff6fa5·#5fe0d0은 places.js의 paint가 테마 색으로 바꾼다.
 */
import * as THREE from 'three';
import { box, cyl, ball, torus, frog, star, TAU, INK, WHITE, SUN, MINT, CREAM, PINK, CORAL, hash } from './island.js';
import { put, taper, beam, cat, cattail } from './places.js';
import { niche, four, point, dome, lathe, cypress, shrub } from './marks.js';
const { PI, sin, cos, abs } = Math, F = { edge: false }, G = { edge: false, glow: true }, UPX = [PI / 2, 0, 0], GOLD = '#f2b84b', DEEP = '#c98a2e', WALL = '#6a5fc4', STONE = '#ffeed3', PALE = '#fff6e4', SHADE = '#ffe3cf', SLATE = '#7088d8', TOP = '#566ec0', LIT = '#ffdf8a', DADO = '#8a5a7c';

/* 홈이 파인 기둥 */
const column = (k, x, y, z, r, h, n = 9) => { k.add(box(r * 2.9, r * .5, r * 2.9, .03), PALE, { p: [x, y + r * .25, z] }).add(torus(r * 1.08, r * .2, TAU, 24), PALE, { p: [x, y + r * .7, z], r: UPX, ...F }).add(cyl(r * .86, r, h - r * 1.6, 24), STONE, { p: [x, y + h / 2, z] }); for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2.4; beam(k, [x + sin(a) * r, y + r, z + cos(a) * r], [x + sin(a) * r * .87, y + h - r, z + cos(a) * r * .87], r * .12, SHADE, F); } k.add(cyl(r * 1.3, r * .86, r * .55, 24), PALE, { p: [x, y + h - r * .75, z] }).add(box(r * 2.9, r * .45, r * 2.9, .03), PALE, { p: [x, y + h - r * .22, z] }); };
/* 세모 박공. 가운데에 초승달과 별을 새긴다 */
const wedge = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); };
const crescent = r => { const s = new THREE.Shape(); s.absarc(0, 0, r, .5, TAU - .5, false); s.absarc(r * .62, 0, r * .56, TAU - 1.05, 1.05, true); return new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false, curveSegments: 20 }); };
const gable = (k, y, z, w, h, d) => { k.add(wedge(w, h, d), PALE, { p: [0, y, z] }).add(wedge(w * .84, h * .76, .08), SLATE, { p: [0, y + h * .09, z + d / 2 + .02], ...F }).add(crescent(h * .23), LIT, { p: [0, y + h * .38, z + d / 2 + .06], r: [0, 0, -.5], ...G }); for (const [x, r] of [[-.17, .1], [.17, .1], [-.27, .065], [.27, .065]]) k.add(star(h * r, .06), LIT, { p: [x * w, y + h * .27, z + d / 2 + .1], ...G }); };

/* ── 앞이 열린 전시실. 액자 자리는 HANG이다: [x, y, 너비] ── */
export const HANG = [[-2.78, 2.86, 4.9], [2.78, 2.86, 4.9], [0, 6.62, 6.3]];
export const gallery = k => {
  const Z = -1.2, W = 11.9;
  k.add(box(16.6, .26, 5.4, .05), SHADE, { p: [0, .0, .2] }).add(box(15.8, .28, 4.6, .05), PALE, { p: [0, .26, .1] }); for (let i = 0; i < 14; i++) k.add(box(.86, .04, 2.9, .01), i % 2 ? '#d99a6a' : '#c98658', { p: [-5.59 + i * .86, .42, .25], ...F }); k.add(box(5.4, .05, 2.5, .03), '#ff6fa5', { p: [0, .45, .4], ...F }).add(box(5, .06, 2.1, .02), DADO, { p: [0, .455, .4], ...F });
  k.add(box(W + .8, 8.9, .5, .03), WALL, { p: [0, 4.75, Z - .25] }).add(box(W, .62, .1, .02), DADO, { p: [0, .72, Z + .05], ...F }).add(box(W, .09, .16, .02), GOLD, { p: [0, 1.06, Z + .07], ...F }).add(box(W, .16, .2, .02), GOLD, { p: [0, 8.86, Z + .1], ...F }); for (let i = 0; i < 12; i++) k.add(box(.78, .36, .05, .02), WALL, { p: [-5.45 + i * .99, .72, Z + .1], ...F });
  /* 위 그림 양옆의 창으로 밤하늘이 보인다 */
  for (const e of [-1, 1]) { const x = e * 4.72; k.add(point(1.7, 3.15, .08), GOLD, { p: [x, 5.02, Z], ...F }).add(point(1.44, 2.88, .08), '#27306b', { p: [x, 5.14, Z + .04], ...G }); for (let i = 0; i < 7; i++) k.add(ball(.035 + hash(i + e) * .03, 8), i % 3 ? WHITE : LIT, { p: [x + (hash(i * 3 + e) - .5) * 1.05, 5.5 + hash(i * 5 + e * 2) * 1.7, Z + .14], ...G }); if (e > 0) k.add(ball(.24, 18), '#fff0a8', { p: [x + .2, 6.9, Z + .1], s: [1, 1, .2], ...G }); k.add(box(.07, 2.75, .06, .01), GOLD, { p: [x, 6.5, Z + .16], ...F }).add(box(1.42, .07, .06, .01), GOLD, { p: [x, 6.2, Z + .16], ...F }).add(box(1.9, .14, .3, .02), PALE, { p: [x, 4.98, Z + .12] }); }
  for (const e of [-1, 1]) { k.add(box(.5, 8.9, 2.6, .03), STONE, { p: [e * (W / 2 + .25), 4.75, -.1] }); column(k, e * 6.95, .4, 1, .42, 8.75); }
  /* 그림마다 이름표와 그림등 */
  for (const [x, y, w] of HANG) { const h = w * 9 / 16; k.add(box(.62, .2, .05, .02), PALE, { p: [x, y - h / 2 - .3, Z + .04], ...F }).add(cyl(.03, .03, .4, 8), DEEP, { p: [x, y + h / 2 + .34, Z + .3], r: [.9, 0, 0], ...F }).add(cyl(.075, .075, w * .3, 12), GOLD, { p: [x, y + h / 2 + .42, Z + .46], r: [0, 0, PI / 2] }).add(box(w * .27, .035, .09, .01), LIT, { p: [x, y + h / 2 + .35, Z + .47], ...G }); }
  k.add(box(15.2, .85, 3.3, .04), STONE, { p: [0, 9.56, -.1] }).add(box(15.8, .22, 3.8, .04), PALE, { p: [0, 10.08, -.05] }).add(box(15.25, .08, 3.36, .02), GOLD, { p: [0, 9.2, -.1], ...F }); for (let i = 0; i < 38; i++) k.add(box(.2, .15, .16, .01), PALE, { p: [-7.4 + i * .4, 9.9, 1.64], ...F });
  gable(k, 10.18, -.05, 15.8, 1.75, 3.5); for (const e of [-1, 1]) k.add(ball(.24, 14), GOLD, { p: [e * 7.6, 10.42, 1.3] });
};
/* 관람 의자와 안내 줄 */
export const bench = k => { k.add(box(2.6, .2, .75, .08), '#ff6fa5', { p: [0, .52, 0] }).add(box(2.6, .1, .75, .03), DEEP, { p: [0, .38, 0] }); for (const x of [-1.05, 1.05]) k.add(box(.12, .36, .6, .02), DEEP, { p: [x, .18, 0] }); };
export const rope = (k, a, b, y, z) => { for (const x of [a, b]) k.add(cyl(.2, .24, .08, 18), GOLD, { p: [x, y + .04, z] }).add(cyl(.045, .045, .95, 10), GOLD, { p: [x, y + .5, z] }).add(ball(.1, 12), GOLD, { p: [x, y + 1.02, z] }); let last; for (let i = 0; i <= 10; i++) { const t = i / 10, q = [a + (b - a) * t, y + .88 - .32 * 4 * t * (1 - t), z]; if (last) beam(k, last, q, .09, '#ff6fa5', F); last = q; } };

/* ── 광장의 조각과 그림 ── */
const base = (k, w, h) => k.add(box(w * 1.3, .2, w * 1.3, .03), SHADE, { p: [0, .1, 0] }).add(box(w, h, w, .03), STONE, { p: [0, .2 + h / 2, 0] }).add(box(w * 1.22, .16, w * 1.22, .03), PALE, { p: [0, .28 + h, 0] }).add(box(w * .56, .26, .05, .02), GOLD, { p: [0, .2 + h * .55, w / 2 + .02], ...F });
/* 월계관을 쓴 대리석 몽글이 */
const MARBLE = { [MINT]: '#f6f2fc', [CREAM]: '#ffffff', '#38a67a': '#ded5ee', '#6d4f96': '#e9e2f5', [PINK]: '#f3ecfa', [CORAL]: '#ddd2ec', [INK]: '#8d83b4' };
export const marble = k => { const add = k.add; k.add = function (g, c, o) { return add.call(this, g, MARBLE[c] || c, o); }; frog(k, 0, 0, 0, 1); delete k.add; for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const a = .35 + i * .3; k.add(ball(.09, 8), GOLD, { p: [e * sin(a) * .46, .78 + cos(a) * .12 - i * .012, .32 - i * .11], r: [0, 0, -e * a], s: [.55, 1.2, .5], ...F }); } };
/* 고양이 여행 역의 고양이를 대리석으로 깎은 모습. 어두운 색은 새긴 자국으로 남긴다 */
const carved = make => k => { const add = k.add, tone = new THREE.Color(); k.add = function (g, c, o) { const { r, g: v, b } = tone.set(c), l = r * .3 + v * .5 + b * .2; return add.call(this, g, l < .12 ? '#8d83b4' : l < .36 ? '#d6cce8' : l < .6 ? '#f1ecf9' : WHITE, { ...o, glow: false }); }; make(k); delete k.add; };
export const statue = k => { base(k, 1.9, 1.3); put(k, q => { carved(cat)(q); put(q, carved(cattail), .62, .2, -.2); }, 0, 1.66, 0, .92, -.2); };
export const vase = k => { base(k, 1.1, .8); lathe(k, [[.001, 1.16], [.3, 1.16], [.34, 1.24], [.2, 1.34], [.5, 1.8], [.6, 2.2], [.5, 2.55], [.24, 2.78], [.2, 3], [.34, 3.12], [.3, 3.16], [.001, 3.1]], '#d9714f', [0, 0, 0]); for (const [y, r] of [[1.86, .54], [2.44, .56]]) k.add(torus(r, .035, TAU, 30), INK, { p: [0, y, 0], r: UPX, ...F }); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.7; k.add(ball(.075, 10), LIT, { p: [sin(a) * .6, 2.15, cos(a) * .6], ...F }); } for (const e of [-1, 1]) k.add(torus(.3, .05, PI * 1.1, 14), '#b9583c', { p: [e * .4, 2.72, 0], r: [0, 0, e > 0 ? -PI * .62 : PI * .52] }); };
/* 이젤에 세운 별밤 그림. 소용돌이와 마을은 새로 그렸다 */
export const nightpaint = k => {
  for (const e of [-1, 1]) beam(k, [e * .5, 4.1, -.2], [e * 1.35, 0, .25], .14, '#a5623c'); beam(k, [0, 4, -.3], [0, 0, -1.1], .14, '#8a4b34'); k.add(box(3.1, .16, .45, .04), '#a5623c', { p: [0, 1.02, .22] });
  k.add(box(3.7, 2.8, .2, .1), GOLD, { p: [0, 2.5, .15] }).add(box(3.36, 2.46, .1, .04), DEEP, { p: [0, 2.5, .24], ...F }).add(box(3.2, 2.3, .1, .02), '#2f3f94', { p: [0, 2.5, .27], ...G }); for (const x of [-1.72, 1.72]) for (const y of [1.24, 3.76]) k.add(ball(.18, 12), GOLD, { p: [x, y, .24], s: [1, 1, .6] });
  const z = .34; for (const [x, y, r] of [[-.35, 2.85, .42], [.42, 2.62, .28]]) for (let i = 0; i < 4; i++) k.add(torus(r * (1 - i * .24), .035, PI * 1.6, 20), ['#8fb4ff', '#dfe9ff', '#5f86dd', LIT][i], { p: [x, y, z], r: [0, 0, i * 1.3 + (x > 0 ? 2 : 0)], ...G });
  for (const [x, y, r] of [[1.15, 3.25, .2], [-1.2, 3.2, .1], [-.9, 2.35, .07], [1.25, 2.4, .08], [.35, 3.35, .08], [-1.35, 2.7, .06]]) k.add(ball(r, 14), '#ffe08a', { p: [x, y, z], s: [1, 1, .2], ...G }).add(torus(r * 1.55, .022, TAU, 18), '#ffc94a', { p: [x, y, z], ...G });
  k.add(ball(1, 24), '#24306f', { p: [-.62, 1.4, z - .02], s: [.92, .34, .03], ...G }).add(ball(1, 24), '#1d2760', { p: [.68, 1.4, z], s: [.86, .28, .03], ...G }); for (let i = 0; i < 7; i++) k.add(box(.13, .11, .04, .01), i % 2 ? LIT : '#ff9f6b', { p: [-1.2 + i * .4, 1.52 + sin(i * 2) * .06, z + .03], ...G }); k.add(taper(.34, .04, .02, .04, 1.5), '#18204f', { p: [-1.38, 1.37, z + .01], ...G });
};

/* ── 배경의 건물 ── */
/* 기둥이 늘어선 별관. 칸마다 불 켜진 창, 두 칸에는 전시 깃발 */
export const wing = k => {
  k.add(box(13, .3, 3.4, .04), SHADE, { p: [0, .15, .2] }).add(box(12.5, .3, 3, .04), PALE, { p: [0, .42, .1] }).add(box(12, 4.4, 2.2, .03), STONE, { p: [0, 2.7, -.2] });
  for (let i = 0; i < 9; i++) { const x = -5.2 + i * 1.3; niche(k, x, .75, .9, .92, 2.75, PALE, '#8fb0ea', LIT); k.add(box(.62, .06, .05, .01), PALE, { p: [x, 1.9, 1.02], ...F }); if (i === 2 || i === 6) k.add(box(.62, 2.3, .06, .02), i < 4 ? '#ff6fa5' : '#5fe0d0', { p: [x, 2.6, 1.42] }).add(crescent(.2), PALE, { p: [x, 3.1, 1.42], ...G }).add(box(.36, .06, .06, .01), PALE, { p: [x, 2.3, 1.44], ...F }).add(box(.36, .06, .06, .01), PALE, { p: [x, 2.1, 1.44], ...F }).add(cyl(.04, .04, .8, 8), GOLD, { p: [x, 3.78, 1.42], r: [0, 0, PI / 2], ...F }); }
  for (let i = 0; i < 10; i++) column(k, -5.85 + i * 1.3, .56, 1.2, .17, 3.7, 5);
  k.add(box(12.5, .55, 2.9, .03), STONE, { p: [0, 4.52, .1] }).add(box(12.9, .16, 3.3, .03), PALE, { p: [0, 4.86, .1] }); for (let i = 0; i < 32; i++) k.add(box(.17, .12, .1, .01), PALE, { p: [-6.05 + i * .39, 4.73, 1.6], ...F }); for (let i = 0; i < 30; i++) k.add(cyl(.06, .08, .42, 8), PALE, { p: [-5.95 + i * .41, 5.15, 1.45], ...F }); k.add(box(12.6, .12, .26, .02), PALE, { p: [0, 5.42, 1.45] }); for (let i = 0; i < 5; i++) k.add(box(.34, .66, .36, .03), STONE, { p: [-6 + i * 3, 5.22, 1.45] }).add(ball(.18, 12), GOLD, { p: [-6 + i * 3, 5.7, 1.45] });
  /* 유리 천창 */
  k.add(taper(10.6, 2, 9, .5, 1), SLATE, { p: [0, 4.95, -.5] }); for (let i = 0; i < 13; i++) k.add(taper(.56, .05, .46, .05, .62), i % 3 ? '#bcd2ff' : LIT, { p: [-4.62 + i * .77, 5.18, .38], r: [-.62, 0, 0], ...G });
  for (const x of [-6.1, 6.1]) cypress(k, x, 1.9, 2); for (const x of [-3.3, 0, 3.3]) shrub(k, x, 2, .8);
};
/* 둥근 지붕의 본관 */
export const rotunda = k => {
  k.add(box(9, .3, 5, .04), SHADE, { p: [0, .15, .2] }).add(box(8.4, .3, 4.6, .04), PALE, { p: [0, .42, .1] }).add(box(7.4, 4.6, 3.4, .03), STONE, { p: [0, 2.85, -.4] }); for (let i = 0; i < 4; i++) k.add(box(3.4, .14, .34, .02), PALE, { p: [0, .07 + i * .14, 3.2 - i * .22], ...F });
  for (const e of [-1, 1]) { niche(k, e * 2.95, .9, 1.32, .95, 2.5, PALE, '#8fb0ea', LIT); k.add(box(.7, 2.6, .06, .02), e < 0 ? '#5fe0d0' : '#ff6fa5', { p: [e * 2.05, 3, 1.5] }).add(star(.2, .05), PALE, { p: [e * 2.05, 3.5, 1.58], ...G }); } niche(k, 0, .56, 1.32, 1.5, 3.3, PALE, DADO, LIT);
  for (const x of [-1.65, -.95, .95, 1.65]) column(k, x, .56, 2.1, .22, 4.1, 5); k.add(box(4.2, .5, 1.9, .03), STONE, { p: [0, 4.9, 1.5] }); gable(k, 5.14, 1.5, 4.7, 1.2, 2); k.add(box(7.8, .2, 3.8, .03), PALE, { p: [0, 5.2, -.4] });
  k.add(cyl(2.6, 2.7, .4, 40), PALE, { p: [0, 5.5, -.5] }).add(cyl(2.3, 2.3, 1.9, 40), STONE, { p: [0, 6.6, -.5] }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; if (cos(a) < -.2) continue; put(k, q => niche(q, 0, 0, 0, .46, 1.2, PALE, '#8fb0ea', LIT), sin(a) * 2.3, 5.9, -.5 + cos(a) * 2.3, 1, a); const b = a + PI / 16; k.add(cyl(.1, .12, 1.7, 8), PALE, { p: [sin(b) * 2.42, 6.6, -.5 + cos(b) * 2.42] }); }
  k.add(cyl(2.62, 2.5, .26, 40), PALE, { p: [0, 7.62, -.5] }); dome(k, 0, 7.72, -.5, 2.35, SLATE, '#8fb0ea', 20); k.add(cyl(.42, .46, .7, 12), PALE, { p: [0, 9.95, -.5] }).add(cyl(.3, .3, .5, 10), LIT, { p: [0, 9.98, -.2], ...G }); dome(k, 0, 10.3, -.5, .46, TOP, GOLD, 8);
  for (const e of [-1, 1]) { cypress(k, e * 3.9, 2.2, 2.2); shrub(k, e * 2.8, 2.7, .8); }
};
