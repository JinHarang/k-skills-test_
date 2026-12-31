/*
 * 고양이의 세계여행 배경에 서는 세계의 명소. 구운 그림(props.js)에만 쓰여 화면에는 이 코드가 실리지 않는다.
 * 모두 바닥이 y 0이고 +z가 앞이다. 실제 건물의 특징을 따왔지만 비례는 장난감에 맞춰 줄였다.
 */
import * as THREE from 'three';
import { Kit, box, cyl, ball, torus, TAU, INK, WHITE, SUN, hash } from './island.js';
import { put, beam, taper } from './places.js';
const { PI, sin, cos, abs, max } = Math, F = { edge: false }, G = { edge: false, glow: true }, UPX = [PI / 2, 0, 0], GOLD = '#f2b84b', V2 = (x, y) => new THREE.Vector2(x, y);
const cone = (r, h, n = 18) => new THREE.ConeGeometry(r, h, n);

/* ── 공통 조각 ── */
/* 끝이 뾰족한 아치 모양. w 너비, h 전체 높이, d 두께 */
export const point = (w, h, d = .06, s = new THREE.Shape()) => { const a = w / 2, b = max(h - w * .95, h * .35); s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, b); s.quadraticCurveTo(a * .95, b + (h - b) * .62, 0, h); s.quadraticCurveTo(-a * .95, b + (h - b) * .62, -a, b); return s instanceof THREE.Path && !(s instanceof THREE.Shape) ? s : new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); };
/* 테두리와 그늘이 있는 아치 창. 안쪽에 불빛이나 살을 넣을 수 있다 */
export const niche = (k, x, y, z, w, h, frame, dark, lit) => { k.add(point(w, h, .05), frame, { p: [x, y, z], ...F }).add(point(w * .72, h * .86, .05), dark, { p: [x, y, z + .02], ...F }); if (lit) k.add(point(w * .5, h * .7, .05), lit, { p: [x, y, z + .035], ...G }).add(box(.035, h * .72, .04, .01), dark, { p: [x, y + h * .36, z + .08], ...F }); };
/* 네 면에 같은 것을 두른다 */
export const four = (k, make, at = [0, 0, 0]) => { for (let i = 0; i < 4; i++) put(k, make, ...at, 1, i * PI / 2); };
export const lathe = (k, pts, c, p, n = 32, o) => k.add(new THREE.LatheGeometry(pts.map(q => V2(...q)), n), c, { p, ...o });
const finial = (k, x, y, z, s = 1) => { k.add(cyl(.025 * s, .05 * s, .9 * s, 8), GOLD, { p: [x, y + .4 * s, z], ...F }); for (const [h, r] of [[.12, .11], [.34, .08], [.52, .055]]) k.add(ball(r * s, 10), GOLD, { p: [x, y + h * s, z], ...F }); };
/* 나무들. 명소의 발치를 땅과 이어 준다 */
const LEAVES = ['#5fc29a', '#7ad3a8', '#4caf8c'];
export const cypress = (k, x, z, h = 1.6) => k.add(cyl(.05, .06, .3, 6), '#a5704e', { p: [x, .12, z], ...F }).add(ball(.5, 16), LEAVES[2], { p: [x, .2 + h / 2, z], s: [h * .3, h, h * .3] }).add(ball(.5, 14), LEAVES[1], { p: [x - h * .03, .24 + h * .52, z + h * .06], s: [h * .16, h * .72, h * .16], ...F });
export const shrub = (k, x, z, s = 1, c = LEAVES) => { for (const [dx, dy, r, i] of [[-.32, .24, .3, 0], [.32, .22, .28, 2], [0, .36, .36, 1]]) k.add(ball(r * s, 16), c[i], { p: [x + dx * s, dy * s, z + i * .04] }); };
const tree = (k, x, z, s = 1, c = LEAVES) => { k.add(cyl(.07 * s, .1 * s, .9 * s, 8), '#a5704e', { p: [x, .45 * s, z] }); for (const [dx, dy, r, i] of [[-.34, 1.05, .4, 0], [.36, 1.1, .38, 2], [0, 1.42, .46, 1]]) k.add(ball(r * s, 18), c[i], { p: [x + dx * s, dy * s, z + i * .05] }); };
const palm = (k, x, z, h = 2, lean = .15) => { k.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, h * .6, z), new THREE.Vector3(x + lean * h, h, z)), 10, .07, 7), '#c08a58'); for (let i = 0; i < 7; i++) { const a = -.35 + i / 6 * (PI + .7), dx = cos(a), dy = sin(a); k.add(ball(.5, 12), LEAVES[i % 3], { p: [x + lean * h + dx * .36, h + dy * .2 - .05, z + (i % 2) * .1], r: [0, 0, Math.atan2(dy * .7 - .25, dx)], s: [.95, .2, .3] }); } k.add(ball(.09, 8), '#d98a4f', { p: [x + lean * h, h - .12, z + .16], ...F }); };
/* 네 모서리가 들린 기와지붕. 아래 (w, d)에서 위 (tw, td)로 오목하게 모인다 */
const hip = (k, y, w, d, tw, td, h, lift, c, rib, n = 9) => {
  const N = 14, M = 6, at = (s, u, v) => { const [A, B, a, b] = s % 2 ? [d, w, td, tw] : [w, d, tw, td], X = u * (A + (a - A) * v) / 2, Z = (B + (b - B) * v) / 2, Y = y + h * (.4 * v + .6 * v * v) + lift * abs(u) ** 3 * (1 - v) ** 2, t = s * PI / 2; return [X * cos(t) + Z * sin(t), Y, -X * sin(t) + Z * cos(t)]; }, pos = [], q = (a, b, e, f) => pos.push(...a, ...b, ...e, ...a, ...e, ...f), low = ([a, b, e], t = .13) => [a, b - t, e];
  for (let s = 0; s < 4; s++) for (let i = 0; i < N; i++) { const u = i / N * 2 - 1, U = (i + 1) / N * 2 - 1; for (let j = 0; j < M; j++) q(at(s, u, j / M), at(s, U, j / M), at(s, U, (j + 1) / M), at(s, u, (j + 1) / M)); q(low(at(s, u, 0)), low(at(s, U, 0)), at(s, U, 0), at(s, u, 0)); q([0, y - .05, 0], [0, y - .05, 0], low(at(s, U, 0)), low(at(s, u, 0))); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); k.add(g, c);
  const up = ([a, b, e], t = .025) => [a * 1.005, b + t, e * 1.005];
  for (let s = 0; s < 4; s++) { for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1; for (let j = 0; j < 4; j++) beam(k, up(at(s, u, j / 4)), up(at(s, u, (j + 1) / 4)), .045, rib, F); } for (let j = 0; j < 4; j++) beam(k, up(at(s, 1, j / 4), .05), up(at(s, 1, (j + 1) / 4), .05), .1, rib, F); }
};

/* ── 도쿄와 교토: 오층탑과 벚나무 ── */
export const pagoda = k => {
  const R = '#e0644f', D = '#b8473d', W = '#fff3e2', T = '#5868ad', L = '#8291d6', lit = '#ffdf8a';
  k.add(box(4, .22, 3.6, .04), '#c9c2e0', { p: [0, .11, 0] }).add(box(3.4, .26, 3, .04), '#e4dff2', { p: [0, .34, 0] }); for (let i = 0; i < 3; i++) k.add(box(.95, .12, .26, .02), '#f3f0fb', { p: [0, .08 + i * .12, 2 - i * .2], ...F });
  for (let i = 0; i < 5; i++) {
    const w = 2.2 - i * .24, y = .47 + i * 1.12, b = w + .34;
    k.add(box(w, .82, w, .02), W, { p: [0, y + .41, 0] });
    four(k, q => {
      const z = w / 2; for (const x of [-.5, -.18, .18, .5]) q.add(box(.1, .82, .08, .01), R, { p: [x * (w - .08), y + .41, z + .02], ...F });
      q.add(box(w * .3, .56, .05, .01), D, { p: [0, y + .32, z + .01], ...F }).add(box(w * .24, .46, .05, .01), lit, { p: [0, y + .32, z + .03], ...G }).add(box(.03, .5, .05, .01), D, { p: [0, y + .32, z + .045], ...F });
      for (const e of [-1, 1]) { q.add(box(w * .22, .34, .05, .01), '#6fae93', { p: [e * w * .34, y + .4, z + .01], ...F }); for (let j = -1; j <= 1; j++) q.add(box(.025, .34, .05, .005), '#3f8a72', { p: [e * w * .34 + j * .07, y + .4, z + .025], ...F }); }
      q.add(box(w + .06, .08, .08, .01), R, { p: [0, y + .74, z + .03], ...F }); for (let j = 0; j < 6; j++) q.add(box(.09, .14, .34, .01), j % 2 ? D : R, { p: [(j / 5 - .5) * (w + .1), y + .85, z + .12], ...F });
      if (i) { q.add(box(b, .05, .05, .01), D, { p: [0, y + .24, b / 2], ...F }).add(box(b, .04, .04, .01), D, { p: [0, y + .12, b / 2], ...F }); for (let j = 0; j < 6; j++) q.add(box(.05, .28, .05, .01), D, { p: [(j / 5 - .5) * b, y + .13, b / 2], ...F }); }
    });
    hip(k, y + .94, w + 1.5, w + 1.5, i < 4 ? w - .1 : .24, i < 4 ? w - .1 : .24, i < 4 ? .42 : .95, .24, T, L, 9 - i);
    for (const e of [-1, 1]) k.add(cone(.07, .16, 8), GOLD, { p: [e * (w + 1.42) / 2, y + .96, (w + 1.42) / 2], ...F });
  }
  k.add(box(.36, .2, .36, .03), GOLD, { p: [0, 6.9, 0] }).add(cyl(.04, .06, 1.7, 8), GOLD, { p: [0, 7.7, 0] }); for (let i = 0; i < 7; i++) k.add(torus(.2 - i * .016, .035, TAU, 16), GOLD, { p: [0, 7.15 + i * .15, 0], r: UPX, ...F }); k.add(ball(.09, 10), GOLD, { p: [0, 8.55, 0] });
  const P = ['#ffb3cf', '#ff9fc3', '#ffd0e0']; tree(k, -2.25, .9, 1.15, P); tree(k, 2.3, .7, .95, P); shrub(k, -1.45, 1.9, .7); shrub(k, 1.5, 1.95, .7);
};

/* ── 방콕: 세 겹 지붕의 법당과 황금 탑 ── */
/* 오목한 맞배지붕. 용마루가 z로 놓인다. solid면 속이 찬 합각이다 */
const swoop = (w, h, d, t = .14, solid) => { const s = new THREE.Shape(), a = w / 2; s.moveTo(-a, 0); s.quadraticCurveTo(-a * .36, h * .3, 0, h); s.quadraticCurveTo(a * .36, h * .3, a, 0); if (!solid) { s.lineTo(a - t * 1.6, 0); s.quadraticCurveTo(a * .3, h * .24, 0, h - t * 2.2); s.quadraticCurveTo(-a * .3, h * .24, -a + t * 1.6, 0); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -d / 2); };
export const wat = k => {
  const O = '#f58b4c', O2 = '#e0703a', E = '#3fa27c', W = '#fff6ea', R = '#c9503f';
  k.add(box(9, .26, 5, .04), '#e8e2f2', { p: [0, .13, 0] });
  const hall = q => {
    q.add(box(4, .4, 5, .04), W, { p: [0, .2, 0] }).add(box(4.1, .08, 5.1, .02), GOLD, { p: [0, .42, 0], ...F }).add(box(2.6, 2, 4, .03), W, { p: [0, 1.4, -.2] }); for (let i = 0; i < 4; i++) q.add(box(1.3, .12, .3, .02), '#e8e2f2', { p: [0, .06 + i * .1, 3.1 - i * .2], ...F });
    for (const x of [-1.6, -.62, .62, 1.6]) { q.add(cyl(.12, .14, 2, 12), GOLD, { p: [x, 1.42, 2.2] }).add(box(.36, .14, .36, .03), GOLD, { p: [x, .5, 2.2], ...F }).add(cyl(.22, .12, .22, 10), '#ffd98a', { p: [x, 2.36, 2.2], ...F }); for (const y of [.9, 1.5]) q.add(torus(.135, .025, TAU, 14), R, { p: [x, y, 2.2], r: UPX, ...F }); }
    for (let i = 0; i < 5; i++) for (const e of [-1, 1]) { q.add(cyl(.11, .13, 2, 10), W, { p: [e * 1.62, 1.42, 1.5 - i * .85] }); q.add(point(.4, 1.15, .06), GOLD, { p: [e * 1.3, .7, 1.1 - i * .75], r: [0, e * PI / 2, 0], ...F }).add(point(.26, .92, .08), R, { p: [e * 1.31, .72, 1.1 - i * .75], r: [0, e * PI / 2, 0], ...F }); }
    q.add(point(.86, 1.75, .1), GOLD, { p: [0, .44, 1.78], ...F }).add(point(.58, 1.45, .1), R, { p: [0, .44, 1.82], ...F }).add(box(.03, 1.2, .05, .01), GOLD, { p: [0, 1.05, 1.95], ...F }); for (const e of [-1, 1]) q.add(point(.44, 1.2, .1), GOLD, { p: [e * .92, .7, 1.78], ...F }).add(point(.28, .96, .1), R, { p: [e * .92, .72, 1.82], ...F });
    [[4.5, 1.5, 5.1, 2.35, 0], [3.5, 1.75, 4.3, 2.95, -.1], [2.6, 1.95, 3.4, 3.6, -.2]].forEach(([w, h, d, y, z], i) => {
      q.add(swoop(w, h, d), E, { p: [0, y, z] }).add(swoop(w - .22, h, d - .3), O, { p: [0, y + .2, z] }); for (let j = 0; j < 11; j++) q.add(swoop(w - .22, h, .05), O2, { p: [0, y + .23, z + (j / 10 - .5) * (d - .5)], ...F });
      const f = z + d / 2; q.add(swoop(w - .3, h - .12, .1, .1, true), R, { p: [0, y, f - .12], ...F }).add(swoop(w * .62, h * .62, .1, .1, true), GOLD, { p: [0, y + .1, f - .08], ...F }).add(swoop(w * .36, h * .36, .1, .1, true), '#4a6fc4', { p: [0, y + .16, f - .04], ...F }).add(swoop(w + .06, h + .06, .14), GOLD, { p: [0, y + .02, f + .02] });
      for (const e of [-1, 1]) q.add(cone(.09, .5, 8), GOLD, { p: [e * (w / 2 + .05), y + .22, f + .02], r: [0, 0, -e * .7] }); q.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, y + h - .1, f), new THREE.Vector3(0, y + h + .32, f - .02), new THREE.Vector3(.26, y + h + .74, f + .16)), 8, .055, 7), GOLD); if (i > 1) q.add(box(.12, .1, d, .03), GOLD, { p: [0, y + h + .02, z], ...F });
    });
  };
  put(k, hall, -1.35, .24, -.3, .92, .5);
  /* 종 모양의 황금 탑 */
  const x = 2.75, z = -.2; for (const [w, h, y, c] of [[2.7, .3, .4, W], [2.3, .28, .68, GOLD], [2, .28, .95, '#ffd98a'], [1.7, .26, 1.2, GOLD]]) k.add(box(w, h, w, .03), c, { p: [x, y, z] });
  lathe(k, [[.001, 1.3], [.86, 1.3], [.86, 1.42], [.78, 1.46], [.8, 1.56], [.7, 1.62], [.68, 1.9], [.56, 2.4], [.4, 2.78], [.34, 2.86], [.36, 2.98], [.26, 3.04], [.24, 3.2], [.001, 3.2]], '#f7c65c', [x, 0, z]); for (let i = 0; i < 9; i++) k.add(torus(.24 - i * .02, .055, TAU, 16), i % 2 ? '#ffe09a' : GOLD, { p: [x, 3.26 + i * .12, z], r: UPX, edge: i % 3 === 0 }); k.add(cone(.09, 1.5, 10), GOLD, { p: [x, 5.05, z] }).add(ball(.06, 8), WHITE, { p: [x, 5.82, z], ...F });
  for (const e of [-1, 1]) { k.add(box(.5, .5, .5, .02), W, { p: [x + e * 1.15, .5, z + 1.2] }).add(cone(.24, 1.1, 8), GOLD, { p: [x + e * 1.15, 1.3, z + 1.2] }); }
  palm(k, -4.1, 1.4, 2.5, -.12); palm(k, 4.25, .9, 2.1, .14); shrub(k, .9, 2.1, .8); shrub(k, 2.7, 2.2, .7); shrub(k, -3.3, 2.3, .8);
};

/* ── 아그라: 타지마할 ── */
/* 연꽃 봉오리 모양의 지붕 */
const bulb = (k, x, y, z, r, c, band) => { const P = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t < .34 ? .84 + .16 * sin(t / .34 * PI / 2) : cos((t - .34) / .66 * PI / 2) ** .72 * (1 - .12 * sin((t - .34) / .66 * PI)); P.push([max(.001, a * r), t * r * 1.95]); } lathe(k, P, c, [x, y, z], 40); if (band) { k.add(torus(r * .87, r * .035, TAU, 36), band, { p: [x, y + r * .06, z], r: UPX, ...F }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; k.add(cone(r * .13, r * .3, 4), band, { p: [x + sin(a) * r * .16, y + r * 1.74, z + cos(a) * r * .16], r: [cos(a) * .7, 0, -sin(a) * .7], ...F }); } } finial(k, x, y + r * 1.9, z, r * 1.05); };
const chhatri = (k, x, y, z, s, c, d) => { k.add(cyl(.5 * s, .54 * s, .1 * s, 8), d, { p: [x, y, z] }); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; k.add(cyl(.05 * s, .05 * s, .5 * s, 6), c, { p: [x + sin(a) * .4 * s, y + .3 * s, z + cos(a) * .4 * s], ...F }); } k.add(cyl(.27 * s, .27 * s, .5 * s, 8), d, { p: [x, y + .3 * s, z], ...F }).add(cyl(.6 * s, .5 * s, .1 * s, 16), c, { p: [x, y + .6 * s, z] }); bulb(k, x, y + .64 * s, z, .42 * s, c); };
export const taj = k => {
  const M = '#fffaf4', S = '#ebe1f3', H = '#b3a4dc', D = '#8f7fc4', I = '#e8b878';
  k.add(box(9, .3, 5, .03), '#e3b69a', { p: [0, .15, 0] }).add(box(8, .55, 4.4, .03), S, { p: [0, .55, 0] }).add(box(8.1, .07, 4.5, .02), M, { p: [0, .83, 0], ...F }); for (let i = 0; i < 17; i++) if (abs(i - 8) > 1) niche(k, -3.76 + i * .47, .3, 2.2, .32, .42, M, H); for (let i = 0; i < 4; i++) k.add(box(1.1, .13, .3, .02), M, { p: [0, .36 + i * .14, 2.75 - i * .15], ...F });
  /* 모서리를 깎은 팔각 몸채 */
  const s = new THREE.Shape(), a = 2.15, b = 1.35; [[-a, -b], [-b, -a], [b, -a], [a, -b], [a, b], [b, a], [-b, a], [-a, b]].forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](...q)); const slab = (q, h) => new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-PI / 2).scale(q, 1, q);
  k.add(slab(1, 2.3), M, { p: [0, .84, 0] }).add(slab(1.03, .1), S, { p: [0, 2.92, 0], ...F }).add(slab(1.02, .08), I, { p: [0, .96, 0], ...F });
  four(k, q => { q.add(box(1.7, 2.85, .3, .02), M, { p: [0, 2.26, 2.1] }).add(box(1.5, 2.6, .04, .01), S, { p: [0, 2.22, 2.27], ...F }).add(box(1.38, 2.46, .04, .01), M, { p: [0, 2.2, 2.285], ...F }); q.add(point(1.12, 2.15, .04), I, { p: [0, .86, 2.3], ...F }).add(point(1.02, 2.04, .05), H, { p: [0, .86, 2.31], ...F }).add(point(.72, 1.5, .05), D, { p: [0, .86, 2.33], ...F }); niche(q, 0, .86, 2.38, .4, .8, S, '#6f5fa8'); for (const e of [-1, 1]) { q.add(cyl(.055, .055, 3.1, 8), S, { p: [e * .86, 2.4, 2.26], ...F }).add(ball(.1, 10), GOLD, { p: [e * .86, 4, 2.26], ...F }).add(ball(.09, 10), I, { p: [e * .5, 3.02, 2.31], s: [1, 1, .3], ...F }); for (const y of [.98, 1.95]) niche(q, e * 1.1, y, 2.14, .42, .82, I, H); } });
  for (const e of [-1, 1]) for (const f of [-1, 1]) put(k, q => { for (const y of [.98, 1.95]) niche(q, 0, y, 0, .62, .85, I, H); }, e * 1.75, 0, f * 1.75, 1, e * f > 0 ? (f > 0 ? PI / 4 : -PI * .75) : f > 0 ? -PI / 4 : PI * .75);
  k.add(cyl(1.1, 1.14, .95, 40), M, { p: [0, 3.55, 0] }).add(torus(1.11, .05, TAU, 40), I, { p: [0, 3.98, 0], r: UPX, ...F }); for (let i = 0; i < 20; i++) { const t = i / 20 * TAU; put(k, q => niche(q, 0, 0, 0, .24, .42, S, H), sin(t) * 1.1, 3.42, cos(t) * 1.1, 1, t); } bulb(k, 0, 4.05, 0, 1.3, M, '#dccdf0');
  for (const x of [-1.42, 1.42]) for (const z of [-1.1, 1.1]) chhatri(k, x, 3.1, z, 1, M, S);
  for (const [x, z] of [[-3.55, 1.7], [3.55, 1.7], [-3.1, -1.8], [3.1, -1.8]]) { k.add(cyl(.17, .27, 4.3, 18), M, { p: [x, 2.95, z] }).add(cyl(.36, .4, .3, 8), S, { p: [x, .95, z] }); for (const y of [2.2, 3.5, 4.85]) k.add(cyl(.33, .22, .14, 16), S, { p: [x, y, z] }).add(torus(.32, .025, TAU, 18), I, { p: [x, y + .1, z], r: UPX, ...F }); chhatri(k, x, 5.02, z, .55, M, S); }
  for (const [x, h] of [[-4.2, 1.5], [-3.55, 1.25], [-2.85, 1.05], [2.85, 1.05], [3.55, 1.25], [4.2, 1.5]]) cypress(k, x, 2.75, h); shrub(k, -1.7, 2.8, .7); shrub(k, 1.7, 2.8, .7);
};

/* ── 카이로: 피라미드와 스핑크스 ── */
export const pyramids = k => {
  const C = ['#f7cd80', '#f2c06c', '#fbd894', '#e9b25f'];
  const heap = (x, z, r, h, turn, cap) => put(k, q => {
    q.add(cone(r * Math.SQRT2, h, 4).rotateY(PI / 4), '#c98f48', { p: [0, h / 2, 0], flat: true }); const tones = C.map(() => []), rows = Math.round(h * 3.4), n = V2(h, r).normalize();
    for (let f = 0; f < 4; f++) for (let j = 0; j < rows; j++) { const y0 = j / rows, y1 = (j + .88) / rows, w0 = r * (1 - y0), w1 = r * (1 - y1), cols = max(1, Math.round(w0 * 2.6)); for (let i = 0; i < cols; i++) { const off = j % 2 ? .5 / cols : 0, a = max(0, i / cols - off + .012), b = Math.min(1, (i + 1) / cols - off - .012); if (b - a < .02) continue; const t = f * PI / 2, P = (u, w, y) => { const X = (u * 2 - 1) * w, Z = w + .02 * n.x, Y = y * h + .02 * n.y; return [X * cos(t) + Z * sin(t), Y, -X * sin(t) + Z * cos(t)]; }; const A = P(a, w0, y0), B = P(b, w0, y0), D = P(b, w1, y1), E = P(a, w1, y1); tones[cap && y0 > .7 ? 2 : Math.floor(hash(i * 7.3 + j * 3.1 + f * 17 + x) * 4)].push(...A, ...B, ...D, ...A, ...D, ...E); } }
    tones.forEach((p, i) => { if (!p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); q.add(g, C[i], F); }); if (cap) q.add(cone(r * .3 * Math.SQRT2 * 1.06, h * .3, 4).rotateY(PI / 4), '#fff0cf', { p: [0, h * .855, 0], flat: true, edge: false });
  }, x, 0, z, 1, turn);
  heap(-3.6, -1.4, 1.9, 2.8, .5); heap(3.7, -.9, 1.5, 2.1, .5); heap(.1, -1, 2.8, 4.3, .5, true); heap(5.5, .1, .7, .95, .5); k.add(ball(1, 26), '#f6d79b', { p: [0, 0, 1.4], s: [6.4, .34, 1.5] });
  /* 스핑크스 */
  const S = '#ffe3ab', T = '#c98247'; put(k, q => { q.add(box(3, .2, 1.4, .04), '#e0ad62', { p: [.2, .1, 0] }).add(box(2, .7, .9, .26), S, { p: [.5, .55, 0] }).add(ball(.5, 18), S, { p: [1.35, .6, 0], s: [.9, .95, 1] }); for (const e of [-1, 1]) q.add(box(1.4, .26, .3, .09), S, { p: [-.95, .33, e * .32] }); q.add(box(.6, .85, .72, .14), S, { p: [-.42, .85, 0] }).add(taper(.62, 1.15, .5, .66, .86), T, { p: [-.4, 1.08, 0] }).add(box(.5, .62, .52, .16), S, { p: [-.58, 1.5, 0] }); for (let i = 0; i < 4; i++) q.add(box(.64, .05, 1.1 - i * .11, .01), GOLD, { p: [-.4, 1.2 + i * .18, 0], ...F }); for (const e of [-1, 1]) q.add(ball(.05, 8), INK, { p: [-.84, 1.56, e * .13], ...F }); }, -1.5, .26, 2.5, 1.35, .7);
  palm(k, 2.5, 2.1, 1.9, .14); palm(k, 3.15, 2.3, 1.4, -.12); palm(k, -4.7, 1.7, 1.6, -.12); shrub(k, 3.9, 2.2, .6); shrub(k, 1.9, 2.4, .5);
};

/* ── 이스탄불: 겹겹의 돔과 여섯 첨탑 ── */
export const dome = (k, x, y, z, r, c, rib, n = 16) => { k.add(new THREE.SphereGeometry(r, 36, 16, 0, TAU, 0, PI / 2), c, { p: [x, y, z], s: [1, .86, 1] }).add(torus(r * 1.01, r * .04, TAU, 36), rib, { p: [x, y + .02, z], r: UPX, ...F }); for (let i = 0; i < n; i++) { const a = i / n * TAU; let last; for (let j = 0; j <= 6; j++) { const t = j / 6 * PI / 2 * .94, q = [x + sin(a) * cos(t) * r * 1.005, y + sin(t) * r * .866, z + cos(a) * cos(t) * r * 1.005]; if (last) beam(k, last, q, r * .022, rib, F); last = q; } } finial(k, x, y + r * .85, z, r * .6); };
const lights = (k, x, y, z, r, n, w, h, W, D, L) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; if (cos(a) < -.2) continue; put(k, q => niche(q, 0, 0, 0, w, h, W, D, L), x + sin(a) * r, y, z + cos(a) * r, 1, a); } };
export const mosque = k => {
  const W = '#fff0e0', S = '#f0cdbb', S2 = '#dcae9e', D = '#8fa3e4', R = '#b9c6f5', H = '#9a6a92', L = '#ffdf8a';
  k.add(box(9, .24, 5.4, .04), '#e6d5e2', { p: [0, .12, 0] }).add(box(6, 1.9, 4, .04), W, { p: [0, 1.15, -.5] }).add(box(6.12, .12, 4.12, .02), S, { p: [0, 2.12, -.5], ...F }); for (let i = 0; i < 9; i++) if (abs(i - 4) > 1) niche(k, -2.6 + i * .65, 1.35, 1.5, .34, .62, S, H, L);
  /* 앞마당 회랑: 기둥과 아치마다 작은 돔 */
  k.add(box(7, .95, 1.1, .03), W, { p: [0, .72, 1.75] }).add(box(7.1, .1, 1.2, .02), S, { p: [0, 1.22, 1.75], ...F }); for (let i = 0; i < 9; i++) { const x = -3.08 + i * .77; if (i === 4) continue; niche(k, x, .25, 2.3, .56, .82, S2, H); k.add(cyl(.045, .05, .6, 8), WHITE, { p: [x - .385, .52, 2.36], ...F }).add(cyl(.27, .27, .1, 16), S, { p: [x, 1.3, 1.75], ...F }); dome(k, x, 1.34, 1.75, .3, D, R, 0); }
  k.add(box(1.05, 1.75, 1.3, .03), W, { p: [0, 1.1, 1.75] }).add(box(1.16, .12, 1.4, .02), S, { p: [0, 2, 1.75], ...F }); niche(k, 0, .25, 2.4, .72, 1.45, S2, '#4f74c0', '#a9c4f6'); k.add(box(.7, .1, .05, .01), GOLD, { p: [0, 1.82, 2.42], ...F }); dome(k, 0, 2.05, 1.75, .42, D, R, 10); for (let i = 0; i < 3; i++) k.add(box(1.3, .08, .24, .02), WHITE, { p: [0, .06 + i * .08, 2.75 - i * .14], ...F });
  /* 반돔이 큰 돔을 받친다 */
  k.add(box(4, .85, 3.4, .04), W, { p: [0, 2.55, -.5] }).add(box(4.1, .1, 3.5, .02), S, { p: [0, 2.98, -.5], ...F }); for (const x of [-1.25, -.75, -.25, .25, .75, 1.25]) niche(k, x, 2.3, 1.2, .3, .52, S, H, L);
  for (const [x, z] of [[-2, -.5], [2, -.5], [0, 1.1]]) { const r = z > 0 ? 1.15 : 1.05; k.add(cyl(r, r, .5, 32), W, { p: [x, z > 0 ? 3.05 : 2.4, z - (z > 0 ? .7 : 0)] }); lights(k, x, z > 0 ? 2.86 : 2.22, z - (z > 0 ? .7 : 0), r, 16, .2, .36, S, H, L); dome(k, x, z > 0 ? 3.3 : 2.65, z - (z > 0 ? .7 : 0), r, D, R, 14); }
  for (const e of [-1, 1]) for (const z of [-1.9, .9]) { k.add(cyl(.34, .34, 1.4, 8), W, { p: [e * 1.72, 3.1, z] }).add(cyl(.39, .39, .1, 8), S, { p: [e * 1.72, 3.78, z], ...F }); dome(k, e * 1.72, 3.82, z, .36, D, R, 8); }
  k.add(cyl(1.42, 1.46, .72, 40), W, { p: [0, 3.95, -.6] }).add(torus(1.44, .05, TAU, 40), S2, { p: [0, 4.28, -.6], r: UPX, ...F }); lights(k, 0, 3.66, -.6, 1.44, 22, .24, .48, S, H, L); dome(k, 0, 4.3, -.6, 1.46, D, R, 22);
  /* 난간이 세 겹인 첨탑 */
  const spire = (x, z, h) => { k.add(box(.5, 1.5, .5, .03), W, { p: [x, .8, z] }).add(taper(.5, .5, .32, .32, .24), S, { p: [x, 1.54, z] }).add(cyl(.12, .17, h - 1.6, 14), W, { p: [x, 1.6 + (h - 1.6) / 2, z] }); [.46, .66, .86].forEach((t, i) => { const y = h * t, r = .32 - i * .03; k.add(cyl(r, r * .55, .18, 16), S, { p: [x, y, z] }).add(cyl(r, r, .13, 16), W, { p: [x, y + .15, z] }).add(torus(r, .022, TAU, 16), S2, { p: [x, y + .22, z], r: UPX, ...F }); }); k.add(cone(.2, 1.15, 16), D, { p: [x, h + .56, z] }); finial(k, x, h + 1.05, z, .45); };
  spire(-3.45, 1.7, 5.2); spire(3.45, 1.7, 5.2); spire(-3.25, -2, 5.9); spire(3.25, -2, 5.9); spire(-4.15, -.2, 4.6); spire(4.15, -.2, 4.6);
  for (const [x, h] of [[-4.1, 1.5], [-3.9, 1], [4.1, 1.5], [3.9, 1]]) cypress(k, x, 2.35, h); shrub(k, -2.2, 2.85, .65); shrub(k, 2.2, 2.85, .65);
};

/* ── 런던: 시계탑과 궁전 ── */
export const bigben = k => {
  const W = '#f7d7a4', S = '#dfae74', S2 = '#c08e5c', H = '#7a5c58', R = '#7486c4', R2 = '#a3b1e6', L = '#ffe39a';
  const pin = (q, x, y, z, s = 1) => q.add(box(.16 * s, .34 * s, .16 * s, .02), W, { p: [x, y + .17 * s, z] }).add(cone(.13 * s, .55 * s, 4).rotateY(PI / 4), S, { p: [x, y + .6 * s, z] }).add(ball(.04 * s, 8), GOLD, { p: [x, y + .92 * s, z], ...F });
  /* 궁전: 버팀기둥 사이로 두 줄의 뾰족창 */
  put(k, q => {
    q.add(box(5.6, 2.1, 1.8, .03), W, { p: [2.8, 1.05, 0] }).add(taper(5.6, 1.7, 5.2, .24, .95), R, { p: [2.8, 2.1, 0] }); for (let i = 0; i < 15; i++) beam(q, [.2 + i * .37, 2.14, .86], [.4 + i * .343, 3.02, .13], .035, R2, F); q.add(box(5.2, .07, .07, .01), GOLD, { p: [2.8, 3.1, 0], ...F });
    for (const y of [1.02, 1.98]) q.add(box(5.7, .09, 1.9, .01), S, { p: [2.8, y, 0], ...F }); for (let i = 0; i < 14; i++) q.add(box(.2, .16, .1, .01), W, { p: [.24 + i * .4, 2.14, .9], ...F });
    for (let i = 0; i < 7; i++) { const x = .55 + i * .75; niche(q, x, .16, .9, .46, .78, S, H, i % 3 ? L : 0); niche(q, x, 1.12, .9, .46, .78, S, H, i % 2 ? 0 : L); } for (let i = 0; i < 8; i++) { const x = .18 + i * .75; q.add(box(.14, 2.2, .18, .02), S, { p: [x, 1.1, .96], ...F }); pin(q, x, 2.18, .94, .8); }
    q.add(cyl(.34, .34, 1.1, 8), W, { p: [3.55, 3.3, 0] }).add(cone(.42, 1.2, 8), R, { p: [3.55, 4.4, 0] }); lights(q, 3.55, 2.98, 0, .35, 8, .18, .6, S, H, L); finial(q, 3.55, 4.95, 0, .5);
    q.add(box(1.3, 4, 1.7, .03), W, { p: [6, 2, 0] }); for (const y of [1.3, 2.6, 3.8]) q.add(box(1.4, .1, 1.8, .01), S, { p: [6, y, 0], ...F }); for (const e of [-1, 1]) for (const y of [.2, 1.45, 2.72]) niche(q, 6 + e * .28, y, .86, .38, .95, S, H, y > 2 || e < 0 ? L : 0); for (const e of [-1, 1]) for (const z of [-.75, .8]) pin(q, 6 + e * .56, 3.95, z, 1.15); q.add(cyl(.02, .03, 1, 6), S2, { p: [6, 4.5, 0], ...F });
  }, .75, 0, -.5, 1, 0);
  /* 시계탑. 네 면이 같다 */
  k.add(box(2, .5, 2, .03), S, { p: [0, .25, 0] }).add(box(1.6, 5.6, 1.6, .03), W, { p: [0, 3.1, 0] });
  four(k, q => {
    for (const x of [-.72, -.24, .24, .72]) q.add(box(.11, 5.1, .1, .01), S, { p: [x, 3.1, .81], ...F }); for (let j = 0; j < 5; j++) { q.add(box(1.6, .07, .06, .01), S, { p: [0, 1.4 + j * .98, .82], ...F }); for (const x of [-.48, 0, .48]) niche(q, x, .56 + j * .98, .8, .28, .74, S, H, (j + Math.round(x * 2)) % 3 ? 0 : L); }
    const z = .97; q.add(box(1.72, 1.7, .05, .01), S, { p: [0, 6.6, z - .01], ...F }).add(box(1.56, 1.56, .05, .01), '#4f5f9e', { p: [0, 6.6, z + .01], ...F }); for (const a of [-1, 1]) for (const b of [-1, 1]) q.add(ball(.13, 10), GOLD, { p: [a * .62, 6.6 + b * .62, z + .03], s: [1, 1, .4], ...F });
    q.add(cyl(.74, .74, .06, 40), GOLD, { p: [0, 6.6, z + .03], r: UPX, ...F }).add(cyl(.65, .65, .06, 40), '#fffdf2', { p: [0, 6.6, z + .05], r: UPX, ...G }).add(torus(.45, .018, TAU, 36), '#c9b7a0', { p: [0, 6.6, z + .08], ...F }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; q.add(box(.045, i % 3 ? .1 : .16, .03, .005), INK, { p: [sin(a) * .54, 6.6 + cos(a) * .54, z + .085], r: [0, 0, -a], ...F }); }
    q.add(box(.055, .48, .03, .01), INK, { p: [.1, 6.8, z + .1], r: [0, 0, -.45], ...F }).add(box(.07, .34, .03, .01), INK, { p: [-.14, 6.66, z + .1], r: [0, 0, 1.15], ...F }).add(ball(.06, 10), GOLD, { p: [0, 6.6, z + .11], ...F });
    q.add(box(1.96, .5, .06, .01), W, { p: [0, 7.72, .86], ...F }); for (let i = 0; i < 7; i++) niche(q, -.72 + i * .24, 7.5, .88, .19, .44, S, H, L);
    for (let i = 0; i < 6; i++) beam(q, [-.75 + i * .3, 8.06, .93], [-.4 + i * .16, 9, .5], .04, R2, F); for (const x of [-.36, .36]) q.add(box(.2, .3, .16, .02), GOLD, { p: [x, 8.32, .82], ...F }).add(cone(.15, .24, 4).rotateY(PI / 4), R, { p: [x, 8.58, .82], ...F });
    for (let i = 0; i < 4; i++) niche(q, -.33 + i * .22, 9.06, .5, .17, .4, GOLD, H, L); for (let i = 0; i < 4; i++) beam(q, [-.33 + i * .22, 9.55, .52], [0, 11.1, .05], .03, R2, F);
  });
  k.add(box(1.9, 1.9, 1.9, .03), W, { p: [0, 6.6, 0] }); for (const y of [5.68, 7.5]) k.add(box(2.06, .14, 2.06, .02), S, { p: [0, y, 0] }); k.add(box(1.7, .5, 1.7, .02), W, { p: [0, 7.74, 0] }).add(box(2, .1, 2, .02), S, { p: [0, 8.02, 0] }); for (const a of [-1, 1]) for (const b of [-1, 1]) pin(k, a * .94, 7.58, b * .94, .95);
  k.add(taper(1.84, 1.84, .98, .98, .96), R, { p: [0, 8.06, 0] }).add(box(1, .5, 1, .02), W, { p: [0, 9.26, 0] }).add(box(1.12, .08, 1.12, .02), GOLD, { p: [0, 9.52, 0] }).add(cone(.76, 1.7, 4).rotateY(PI / 4), R, { p: [0, 10.4, 0] }); finial(k, 0, 11.1, 0, .9);
  tree(k, 2, 1.15, .72); tree(k, 4.6, 1.1, .8); shrub(k, -1.2, 1.2, .7); shrub(k, 1.2, 1.35, .6); shrub(k, 3.3, 1.2, .7); shrub(k, 6.2, 1.1, .7);
};

/* ── 뉴욕: 돌탑 다리와 마천루 ── */
export const citybridge = k => {
  const B = '#e39a76', S = '#c46f54', C = ['#eaa986', '#d98a68', '#f0b796'], T = '#7f86c9', T2 = '#a9b0ea', L = '#ffe39a', N = '#4b4478';
  /* 뒤에 선 빌딩 */
  const tower = (x, w, h, c, top) => { k.add(box(w, h, w * .8, .03), c, { p: [x, h / 2 + 1, -3] }); const n = Math.round(w / .26), m = Math.round(h / .42); for (let i = 0; i < n; i++) { k.add(box(.03, h, .03, .005), '#ffffff', { p: [x - w / 2 + i * w / n, h / 2 + 1, -3 + w * .4 + .01], ...F }); for (let j = 1; j < m; j++) if (hash(i * 5.1 + j * 3.7 + x) > .35) k.add(box(w / n * .5, .2, .03, .01), hash(i + j * 9 + x) > .5 ? L : '#dfe6ff', { p: [x - w / 2 + (i + .5) * w / n, 1 + j * h / m, -3 + w * .4 + .01], ...G }); } if (top) { let y = 1 + h, q = w; for (let i = 0; i < 3; i++) { q *= .7; k.add(box(q, .6, q * .8, .02), c, { p: [x, y + .3, -3] }); y += .6; } k.add(cone(q * .5, 1.8, 8), T2, { p: [x, y + .9, -3] }); } else k.add(box(w * .6, .2, w * .4, .02), c, { p: [x, h + 1.1, -3] }); };
  tower(-4.3, 1.1, 3, '#b8b3e6'); tower(-1.3, 1, 3.6, '#c9b8ea'); tower(.05, 1.5, 4.6, '#b3bdf0', true); tower(1.4, .9, 3, '#d4bfe8'); tower(4.4, 1.2, 3.6, '#b8b3e6');
  /* 상판과 트러스 */
  k.add(box(11, .16, 1.5, .02), T, { p: [0, 2.35, 0] }).add(box(11, .1, 1.5, .02), T, { p: [0, 1.85, 0] }); for (let i = 0; i < 44; i++) beam(k, [-5.5 + i * .25, i % 2 ? 1.88 : 2.3, .76], [-5.25 + i * .25, i % 2 ? 2.3 : 1.88, .76], .04, T2, F); for (let i = 0; i < 12; i++) k.add(cyl(.02, .02, .45, 6), N, { p: [-5 + i * .91, 2.65, .7], ...F }).add(ball(.07, 8), L, { p: [-5 + i * .91, 2.9, .7], ...G });
  for (const x of [-2.75, 2.75]) {
    /* 뾰족 아치 두 개가 뚫린 돌탑 */
    const s = new THREE.Shape(); s.moveTo(-1.1, 0); s.lineTo(1.1, 0); s.lineTo(1.02, 3.9); s.lineTo(-1.02, 3.9); s.closePath(); for (const e of [-1, 1]) { const h = new THREE.Path(), a = .29, c = e * .47; h.moveTo(c - a, .02); h.lineTo(c + a, .02); h.lineTo(c + a, 2.3); h.quadraticCurveTo(c + a * .95, 2.75, c, 3.1); h.quadraticCurveTo(c - a * .95, 2.75, c - a, 2.3); s.holes.push(h); }
    k.add(box(2.4, 2.3, 1.7, .03), B, { p: [x, 1.15, 0] }).add(new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -.6), B, { p: [x, 2.42, 0] }).add(box(2.3, .16, 1.4, .02), S, { p: [x, 6.1, 0] }).add(box(2.4, .3, 1.5, .02), B, { p: [x, 6.34, 0] }).add(box(2.54, .12, 1.64, .02), S, { p: [x, 6.54, 0] });
    for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (hash(i * 3 + j * 11 + x) > .3) k.add(box(.4, .24, .04, .02), C[(i + j * 2) % 3], { p: [x - .92 + i * .46 + (j % 2 ? .1 : -.06), .2 + j * .31, .86], ...F }); for (let j = 0; j < 11; j++) for (const u of [-.89, 0, .89]) if (hash(j * 3.3 + u * 7 + x) > .25) k.add(box(.2, .22, .04, .02), C[(j + Math.round(u + 1)) % 3], { p: [x + u, 2.65 + j * .31, .61], ...F });
    for (const e of [-1, 1]) for (const a of [0, 1]) beam(k, a ? [x + e * .47, 5.58, .62] : [x + e * .47 - .33, 4.75, .62], a ? [x + e * .47 + .33, 4.75, .62] : [x + e * .47, 5.58, .62], .07, S, F);
    for (let i = 1; i < 7; i++) for (const e of [-1, 1]) beam(k, [x, 6.1, .72], [x + e * i * .42, 2.42, .72], .022, T2, F);
  }
  const Y = x => { const a = abs(x); return a < 2.75 ? 2.9 + 3.4 * (a / 2.75) ** 2 : 6.3 - 3.8 * ((a - 2.75) / 2.75) ** .85; };
  for (const z of [-.72, .74]) for (let i = 0; i < 44; i++) { const a = -5.5 + i * .25, b = a + .25; beam(k, [a, Y(a), z], [b, Y(b), z], .085, N, F); if (z > 0 && Y(a) > 2.5) beam(k, [a, 2.4, z], [a, Y(a), z], .024, N, F); if (z > 0 && i % 3 === 0) k.add(ball(.07, 8), SUN, { p: [a, Y(a) + .07, z + .04], ...G }); }
};

/* ── 파리: 에펠탑 ── */
/* 어두운 속살 위에 밝은 철골을 얹어, 작게 보여도 격자가 읽힌다. 파리 비행 역의 탑(places.js)과는 따로 둔다 */
export const eiffeltower = k => {
  const I = '#d99566', L = '#f0b98c', D = '#9a5a41', half = y => 2.15 * Math.exp(-.36 * y) + .13;
  /* y0에서 y1까지 한 칸. 앞면에 X자 살과 가로대를 댄다. c는 가운데 자리, w는 반너비 */
  const bay = (at0, at1, w0, w1, y0, y1, t) => { const h = y1 - y0, g = taper(w0 * 1.8, w0 * 1.8, w1 * 1.8, w1 * 1.8, h), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / h; p.setX(i, p.getX(i) + at0[0] + (at1[0] - at0[0]) * v); p.setZ(i, p.getZ(i) + at0[1] + (at1[1] - at0[1]) * v); } g.computeVertexNormals(); k.add(g, D, { p: [0, y0, 0], ...F });
    const P = (a, b, v) => [at0[0] + (at1[0] - at0[0]) * v + a * (w0 + (w1 - w0) * v), y0 + h * v, at0[1] + (at1[1] - at0[1]) * v + b * (w0 + (w1 - w0) * v)];
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beam(k, P(a, b, 0), P(a, b, 1), t, I);
    for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, 1, 1, -1], [-1, -1, -1, 1]]) { beam(k, P(a, b, .02), P(c, d, .98), t * .5, L, F); beam(k, P(c, d, .02), P(a, b, .98), t * .5, L, F); beam(k, P(a, b, 1), P(c, d, 1), t * .62, I, F); } };
  const legs = (y0, y1, n, q0, q1) => { for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < n; i++) { const u = y0 + (y1 - y0) * i / n, v = y0 + (y1 - y0) * (i + 1) / n, r = y => q0 + (q1 - q0) * (y - y0) / (y1 - y0), c = y => half(y) - r(y); bay([a * c(u), b * c(u)], [a * c(v), b * c(v)], r(u), r(v), u, v, .1); } };
  /* 난간과 작은 아치를 두른 전망대 */
  const deck = (y, w, h, n) => { k.add(box(w * 2, h, w * 2, .02), I, { p: [0, y, 0] }).add(box(w * 2 + .16, .08, w * 2 + .16, .02), L, { p: [0, y + h / 2, 0] }).add(box(w * 2 + .1, .06, w * 2 + .1, .01), L, { p: [0, y - h / 2, 0], ...F }); four(k, q => { for (let i = 0; i < n; i++) { const x = (i + .5) / n * 2 * w - w; q.add(point(w * 1.5 / n, h * .72, .04), D, { p: [x, y - h * .4, w], ...F }); if (i % 2 === 0) q.add(point(w * .9 / n, h * .52, .04), '#ffdf8a', { p: [x, y - h * .36, w + .015], ...G }); } q.add(box(w * 2 + .14, .04, .04, .01), L, { p: [0, y + h / 2 + .24, w + .06], ...F }); for (let i = 0; i <= n; i++) q.add(box(.035, .24, .035, .005), I, { p: [(i / n * 2 - 1) * (w + .05), y + h / 2 + .13, w + .06], ...F }); }); };
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const c = half(.45) - .42; k.add(box(1.25, .22, 1.25, .03), '#cfc6e2', { p: [a * c, .11, b * c] }).add(box(1.05, .26, 1.05, .03), '#ece6f5', { p: [a * c, .34, b * c] }); }
  legs(.45, 2.3, 4, .42, .3); legs(2.72, 4.35, 4, .27, .17);
  /* 다리 사이의 둥근 아치 */
  { const z = half(1.5) - .02, A = (r, t) => [cos(t) * r, .62 + sin(t) * r * 1.12, z]; for (let i = 0; i < 20; i++) { const a = PI * i / 20, b = PI * (i + 1) / 20; beam(k, A(1.12, a), A(1.12, b), .085, I); beam(k, A(1.36, a), A(1.36, b), .06, I, F); beam(k, A(1.12, a), A(1.36, b), .032, L, F); beam(k, A(1.36, a), A(1.12, b), .032, L, F); } }
  deck(2.5, half(2.5) + .16, .4, 11); deck(4.52, half(4.52) + .13, .32, 7);
  for (let i = 0; i < 13; i++) { const y = 4.7 + 4.3 * (1 - (1 - i / 13) ** 1.12), v = 4.7 + 4.3 * (1 - (1 - (i + 1) / 13) ** 1.12); bay([0, 0], [0, 0], half(y) * .92, half(v) * .92, y, v, .075); }
  k.add(box(.62, .1, .62, .02), L, { p: [0, 9.04, 0] }).add(box(.46, .32, .46, .03), I, { p: [0, 9.24, 0] }).add(box(.66, .08, .66, .02), L, { p: [0, 9.42, 0] }).add(cyl(.17, .2, .26, 12), I, { p: [0, 9.58, 0] }).add(ball(.18, 14), L, { p: [0, 9.72, 0] }).add(cyl(.025, .05, .95, 8), D, { p: [0, 10.25, 0] }).add(ball(.07, 10), SUN, { p: [0, 10.75, 0], ...G }); four(k, q => q.add(box(.3, .14, .03, .01), '#ffdf8a', { p: [0, 9.25, .235], ...G }));
  /* 샹드마르스의 나무 */
  tree(k, -2.75, 1.5, .85); tree(k, 2.8, 1.5, .78); shrub(k, -1.95, 2.5, .62); shrub(k, 2, 2.5, .62); shrub(k, -.55, 1.7, .5); shrub(k, .6, 1.7, .5);
};
