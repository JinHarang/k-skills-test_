/*
 * 서울 이야기의 한옥, 캐릭터샵의 굿즈, 창가 자리의 버스 안에 쓰는 조각.
 * 역의 입체 장면(stations.js)과 구운 배경 소품(props.js)이 함께 쓴다.
 */
import * as THREE from 'three';
import { line, Kit, box, cyl, ball, torus, star, gable, frog, TAU, INK, WHITE, SUN, CORAL, RED, BLUE, LILAC, PURPLE, MINT, PINK, CREAM } from './island.js';
const { PI, sin, cos } = Math, cone = (r, h, n = 18) => new THREE.ConeGeometry(r, h, n), F = { edge: false }, G = { edge: false, glow: true }, UPX = [PI / 2, 0, 0];
const TILE = '#4a4580', RIDGE = '#3b3769', WOOD = '#a5523c', DARK = '#8a4b34', PLASTER = '#fff6e2', PAPER = '#ffe9a8', LEAF = '#57c99a', STONE = '#d9d4ea', CLAY = '#9a5542';

/* ── 한옥 ── */
/* 기와지붕. 용마루로 갈수록 가팔라지고 처마 끝은 양쪽이 들린다. u는 가로(-1~1), v는 처마(0)에서 용마루(1)까지 */
let snowy = false;   // 눈 쌓인 모습을 만드는 중인지. 설날과 크리스마스 테마에 쓴다
export const snowed = make => k => { snowy = true; make(k); snowy = false; };
const slope = (w, d, h, lift) => (u, v, side) => [u * w / 2 * (1 - .13 * v), h * (.5 * v + .5 * v * v) + lift * Math.abs(u) ** 3 * (1 - v * .55), side * d / 2 * (1 - v)];
export function giwa(k, w, d, h, { p: [px, py, pz] = [0, 0, 0], lift = h * .24, tile = snowy ? WHITE : TILE, ridge = RIDGE, gap = .52, rim = LEAF } = {}) {
  const at = slope(w, d, h, lift), U = 24, N = 8, T = .16, ring = [], pos = [], idx = [], move = ([x, y, z]) => [x + px, y + py, z + pz];
  for (let j = 0; j <= N; j++) ring.push([j / N, 1]); for (let j = N - 1; j >= 0; j--) ring.push([j / N, -1]); const M = ring.length + 2;
  for (let i = 0; i <= U; i++) { const u = i / U * 2 - 1; for (const [v, s] of ring) pos.push(...move(at(u, v, s))); for (const s of [-1, 1]) { const q = at(u, 0, s); pos.push(...move([q[0], q[1] - T, q[2]])); } }
  for (let i = 0; i < U; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, e = b + M; idx.push(a, c, b, b, c, e); }
  for (const i of [0, U]) { const o = pos.length / 3, mid = at(i ? 1 : -1, 0, 0); for (let j = 0; j < M; j++) pos.push(...pos.slice((i * M + j) * 3, (i * M + j) * 3 + 3)); pos.push(...move([mid[0], mid[1], 0])); for (let j = 0; j < M; j++) { const a = o + j, b = o + (j + 1) % M; i ? idx.push(o + M, b, a) : idx.push(o + M, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); k.add(g, tile);
  const tube = (list, r, n = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list.map(q => new THREE.Vector3(...move(q)))), n, r, 7), up = (q, y) => [q[0], q[1] + y, q[2]], n = Math.round(w / gap);
  for (let i = 0; i <= n; i++) { const u = (i / n * 2 - 1) * .985; k.add(tube([0, .25, .5, .75, 1].map(v => up(at(u, v, 1), .03)), .075), snowy ? '#d5def5' : '#6a64a6', F); const e = at(u, 0, 1); k.add(cyl(.115, .115, .1, 12), '#8d87c4', { p: move([e[0], e[1] - .02, e[2] + .04]), r: UPX, ...F }); }
  /* 처마 아래 초록 서까래 띠, 흰 회칠을 물린 용마루 */
  k.add(tube([-1, -.7, -.35, 0, .35, .7, 1].map(u => { const q = at(u, 0, 1); return [q[0] * .97, q[1] - T - .05, q[2] - .12]; }), .085, 24), rim, F);
  const top = [-1, -.6, -.2, .2, .6, 1].map(u => up(at(u, 1, 1), .1 + .16 * u * u)); k.add(tube(top, .2, 20), ridge).add(tube(top.map(q => up(q, snowy ? .2 : .16)), snowy ? .17 : .11, 20), snowy ? WHITE : '#6a64a6', F);
  for (const e of [0, 5]) k.add(ball(.25, 14), ridge, { p: move(up(top[e], .12)), s: [.8, 1.15, .9] });
  return k;
}
/* 창호문 한 짝. 불이 켜진 한지에 살을 댄다 */
export const changho = (k, x, y, z, w = 1, h = 1.3) => { k.add(box(w + .12, h + .12, .08, .03), DARK, { p: [x, y, z] }).add(box(w, h, .06, .02), PAPER, { p: [x, y, z + .03], ...G }); for (const d of [-.25, 0, .25]) k.add(box(.05, h, .04, .01), DARK, { p: [x + d * w, y, z + .08], ...F }); for (const d of [-.3, .06, .3]) k.add(box(w, .045, .04, .01), DARK, { p: [x, y + d * h, z + .08], ...F }); };
export const hanok = (w = 5, { wall = PLASTER, brick = false, h = 1.2 } = {}) => k => {
  const n = Math.max(2, Math.round(w / 1.5)), s = w / n; k.add(box(w + .7, .4, 2.7, .08), STONE, { p: [0, .2, 0] }).add(box(w, 1.8, 1.9, .05), wall, { p: [0, 1.3, 0] });
  if (brick) { k.add(box(w + .04, .62, 1.94, .04), '#d9826a', { p: [0, .72, 0], ...F }); for (const y of [.6, .82]) k.add(box(w + .06, .04, 1.96, .01), CREAM, { p: [0, y, 0], ...F }); }
  for (let i = 0; i <= n; i++) k.add(cyl(.12, .12, 1.8, 10), WOOD, { p: [-w / 2 + i * s, 1.3, .97] });
  for (let i = 0; i < n; i++) changho(k, -w / 2 + (i + .5) * s, brick ? 1.55 : 1.25, .97, s * .62, brick ? .9 : 1.25);
  k.add(box(w + .4, .2, 2.2, .05), WOOD, { p: [0, 2.24, 0] }); giwa(k, w + 1.7, 3.7, h, { p: [0, 2.42, 0] });
};
/* 두 겹 지붕의 성문. 멀리 서 있다 */
export const gate = k => {
  k.add(box(9, 2.7, 2.6, .1), STONE, { p: [0, 1.35, 0] }); for (const y of [.7, 1.4, 2.1]) k.add(box(9.04, .05, 2.64, .01), '#b9b2d6', { p: [0, y, 0], ...F });
  for (const [x, r] of [[-2.7, .55], [0, .78], [2.7, .55]]) k.add(box(r * 2, 1.2, .1, .02), RIDGE, { p: [x, .6, 1.3], ...F }).add(cyl(r, r, .1, 24), RIDGE, { p: [x, 1.2, 1.3], r: UPX, ...F });
  for (const [w, y, h, d] of [[7.6, 2.7, 1.15, 4], [6, 5, 1.35, 3.4]]) { k.add(box(w, 1.3, 1.8, .05), '#d9826a', { p: [0, y + .65, 0] }); for (let i = 0; i <= 6; i++) k.add(cyl(.12, .12, 1.3, 8), WOOD, { p: [-w / 2 + i * w / 6, y + .65, .95] }); for (let i = 0; i < 6; i++) k.add(box(w / 6 * .6, .7, .06, .02), PAPER, { p: [-w / 2 + (i + .5) * w / 6, y + .6, .93], ...G }); k.add(box(w + .4, .24, 2.2, .05), LEAF, { p: [0, y + 1.38, 0] }); giwa(k, w + 2.2, d, h, { p: [0, y + 1.55, 0], gap: .7 }); }
};
/* 기와를 얹은 돌담 한 칸. 옆으로 이어 붙인다 */
export const wall = k => {
  k.add(box(6, 1.7, .7, .03), '#f3e2c4', { p: [0, .85, 0] }); const c = ['#c9bfe0', '#b9aed6', '#dcd3ec', '#e6c9b4'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) k.add(box(.82 - (i + r) % 3 * .1, .4, .12, .16), c[(i * 3 + r * 2) % 4], { p: [-2.5 + i + (r % 2 ? .12 : -.12), .32 + r * .5, .34], ...F });
  k.add(cyl(.5, .8, .42, 4).rotateY(PI / 4), TILE, { p: [0, 1.92, 0], s: [5.35, 1, .8] }); for (let i = 0; i < 12; i++) k.add(cyl(.1, .1, .62, 8), '#6a64a6', { p: [-2.75 + i * .5, 1.94, .36], r: [PI / 2 - .75, 0, 0], ...F }); k.add(box(6, .2, .3, .08), snowy ? WHITE : RIDGE, { p: [0, 2.18, 0] }); if (snowy) k.add(box(6, .3, .5, .12), WHITE, { p: [0, 2.12, .2], r: [.5, 0, 0], ...F });
};
export const jar = (k, x, z, s = 1) => k.add(new THREE.LatheGeometry([[0, 0], [.4, 0], [.56, .2], [.68, .6], [.62, .98], [.46, 1.16], [.5, 1.24], [0, 1.24]].map(q => new THREE.Vector2(...q)), 26), CLAY, { p: [x, 0, z], s }).add(torus(.64, .025, TAU, 26), '#c27a5f', { p: [x, .72 * s, z], r: UPX, s, ...F }).add(cyl(.42, .58, .16, 22), '#7d4335', { p: [x, 1.31 * s, z], s }).add(ball(.11, 10), '#7d4335', { p: [x, 1.45 * s, z], s });
export const jars = k => { k.add(box(4, .3, 2.1, .12), STONE, { p: [0, .15, 0] }); for (const [x, z, s] of [[-1.15, -.3, 1.25], [.4, -.4, 1.4], [-.4, .55, .8], [1.4, .35, .95]]) { const q = new Kit(); jar(q, 0, 0, s); if (snowy) q.add(ball(.5, 18), WHITE, { p: [0, 1.42 * s, 0], s: [s, s * .42, s] }); for (const n of ['body', 'glow', 'edge']) q[n].forEach(g => k[n].push(g.translate(x, .3, z))); } };
/* 굽은 소나무. 잎은 납작한 구름 모양이다 */
export const sonamu = k => { const P = [[0, 0], [.25, 1.1], [-.3, 2.2], [.2, 3.3], [.05, 4.1]].map(([x, y]) => new THREE.Vector3(x, y, 0)); k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 18, .2, 9), '#a5623c').add(cyl(.09, .13, 1.6, 8), '#a5623c', { p: [-.95, 2.6, 0], r: [0, 0, 1.1] }).add(cyl(.09, .13, 1.5, 8), '#a5623c', { p: [.85, 3.1, 0], r: [0, 0, -1.1] }); for (const [x, y, r, c] of [[-1.6, 3, .85, 0], [1.55, 3.5, .8, 1], [0, 4.6, 1.15, 0], [-.7, 4.1, .8, 1], [.8, 4.2, .7, 0]]) { k.add(ball(r, 22), c ? '#46b98a' : '#38a67a', { p: [x, y, c * .2], s: [1.3, .5, 1] }); if (snowy) k.add(ball(r, 22), WHITE, { p: [x, y + r * .2, c * .2 + .06], s: [1.16, .4, .95], ...F }); } };
export const stonelamp = k => { const c = STONE, d = '#b9b2d6'; k.add(cyl(.95, 1.1, .4, 8), d, { p: [0, .2, 0] }).add(cyl(.32, .4, 1.5, 8), c, { p: [0, 1.1, 0] }).add(cyl(.85, .5, .35, 8), d, { p: [0, 2, 0] }).add(cyl(.62, .62, 1, 8), c, { p: [0, 2.65, 0] }).add(box(.5, .62, .1, .06), PAPER, { p: [0, 2.65, .6], ...G }).add(cone(1.25, .75, 8), d, { p: [0, 3.5, 0] }).add(ball(.24, 14), c, { p: [0, 3.95, 0] }); if (snowy) k.add(cone(1.15, .6, 8), WHITE, { p: [0, 3.7, 0] }); };
/* 청사초롱. (0, 0)이 매달리는 자리다 */
export const chorong = (k, s = 1) => k.add(cyl(.03, .03, .5, 6), INK, { p: [0, -.25 * s, 0], s, ...F }).add(cyl(.3, .3, .1, 18), DARK, { p: [0, -.52 * s, 0], s }).add(cyl(.42, .42, .46, 22), RED, { p: [0, -.8 * s, 0], s, glow: true }).add(cyl(.42, .42, .46, 22), BLUE, { p: [0, -1.26 * s, 0], s, glow: true }).add(cyl(.3, .3, .1, 18), DARK, { p: [0, -1.54 * s, 0], s }).add(cyl(.05, .02, .5, 6), SUN, { p: [0, -1.82 * s, 0], s, ...F });

/* 눈이나 꽃이 내려앉은 모습. 위에서 아래로 광선을 쏘아 맨 위에 드러난 면을 찾고, 거기에 눈덩이나 꽃을 얹는다. 어떤 모양에도 쓸 수 있다. only면 얹은 것만 만든다 */
export const settled = (make, kind, gap = kind === 'snow' ? .27 : .34, size = 1, only = false, low = .16) => k => {
  if (!only) make(k); const base = only ? new Kit() : k; if (only) make(base); const g = base.build(); g.updateMatrixWorld(true); const solid = g.children.filter(m => m.material !== line), b = new THREE.Box3().setFromObject(g), ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), chance = i => { const v = sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); }; let i = 0;
  for (let x = b.min.x + gap * .4; x < b.max.x; x += gap) for (let z = b.min.z + gap * .4; z < b.max.z; z += gap) {
    i++; const n = chance(i), px = x + (n - .5) * gap * .5; ray.set(new THREE.Vector3(px, b.max.y + 1, z), down); const h = ray.intersectObjects(solid, false)[0]; if (!h || h.face.normal.y < .3 || h.point.y < b.min.y + (b.max.y - b.min.y) * low) continue; const { x: hx, y, z: hz } = h.point;
    if (kind === 'snow') k.add(ball(gap * .86, 12), WHITE, { p: [hx, y + .02, hz], s: [1, .5 + n * .22, 1], glow: n > .5 });
    else if (n < .42) { const c = n < .2 ? '#ffb3cc' : n < .34 ? '#ffd9e5' : WHITE, r = (.13 + chance(i + 400) * .06) * size; for (let j = 0; j < 5; j++) k.add(ball(r * .62, 10), c, { p: [hx + cos(j / 5 * TAU + n * 9) * r * .72, y + r * .7 + sin(j / 5 * TAU + n * 9) * r * .72, hz + .1], s: [1, 1, .55] }); k.add(ball(r * .42, 8), SUN, { p: [hx, y + r * .7, hz + .1 + r * .4], ...G }); }
  }
};

/* ── 헤이시 캐릭터샵 ── */
const blush = (k, x, y, z, g, r = .1) => { for (const e of [-1, 1]) k.add(ball(r, 12), '#ff9db0', { p: [x + e * g, y, z], s: [1, .65, .4], ...F }); };
const put = (k, make, x, y, z, s = 1, turn = 0) => { const q = new Kit(); make(q); const m = new THREE.Matrix4().makeRotationY(turn).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z); for (const n of ['body', 'glow', 'edge']) q[n].forEach(g => k[n].push(g.applyMatrix4(m))); return k; };
export const mongle = k => frog(k, 0, 0, 0, 1.5);
/* 볼발가사리: 하늘색 리본, 진주 목걸이, 분홍 치마 */
export const bolbal = k => {
  for (const e of [-1, 1]) k.add(ball(.24, 14), '#ffb3cf', { p: [e * .26, .2, .05], s: [1, 1.1, 1] }).add(ball(.2, 14), '#ffb3cf', { p: [e * .62, .72, .1], r: [0, 0, e * .5], s: [.8, 1.4, .8] });
  k.add(cyl(.34, .68, .42, 24), '#ff74ab', { p: [0, .5, 0] }).add(ball(.46, 22), '#ffb3cf', { p: [0, .84, 0] }); k.add(star(.98, .3), '#ffc2d8', { p: [0, 1.42, -.02] }).add(ball(.6, 24), '#ffc2d8', { p: [0, 1.42, .06], s: [1, .9, .62], ...F });
  for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.4; k.add(ball(.075, 10), WHITE, { p: [sin(a) * .46, .92 - cos(a) * .06, cos(a) * .46], ...F }); }
  k.eyes(0, 1.5, .42, .38, .065); blush(k, 0, 1.36, .4, .36, .11); for (const e of [-1, 1]) k.add(ball(.17, 12), '#9fdcf8', { p: [.42 + e * .17, 1.95, .2], s: [1.1, .8, .6] }); k.add(ball(.08, 10), '#6cc6f2', { p: [.42, 1.95, .32], ...F });
};
/* BTC: 안경을 쓰고 엄지를 든 남색 카디건 아저씨 */
export const btc = k => {
  const skin = '#ffd9b8', navy = '#3f4f8c', hair = '#6b6780'; for (const e of [-1, 1]) k.add(cyl(.16, .15, .6, 14), '#5a78b8', { p: [e * .2, .38, 0] }).add(box(.32, .18, .46, .08), '#8a4b34', { p: [e * .2, .09, .07] });
  k.add(cyl(.38, .42, .74, 20), navy, { p: [0, 1, 0] }).add(box(.3, .7, .12, .05), CREAM, { p: [0, 1.02, .36], ...F }); k.add(cyl(.12, .12, .6, 12), navy, { p: [.52, .98, .05], r: [0, 0, .3] }).add(ball(.13, 12), skin, { p: [.62, .68, .08] });
  k.add(cyl(.12, .12, .5, 12), navy, { p: [-.54, 1.1, .16], r: [.5, 0, -.6] }).add(ball(.15, 12), skin, { p: [-.66, 1.38, .32] }).add(cyl(.05, .06, .24, 8), skin, { p: [-.64, 1.56, .34] });
  k.add(ball(.56, 26), skin, { p: [0, 1.84, 0], s: [1, .98, .94] }).add(ball(.57, 24), hair, { p: [0, 2.04, -.1], s: [1.04, .82, .96] }).add(ball(.26, 16), hair, { p: [.16, 2.36, .3], s: [1.6, .7, .8] }); for (const e of [-1, 1]) k.add(torus(.15, .032, TAU, 20), '#8a4b34', { p: [e * .2, 1.86, .52], ...F }).add(ball(.055, 10), INK, { p: [e * .2, 1.86, .52], ...F });
  k.add(box(.1, .035, .04, .01), '#8a4b34', { p: [0, 1.88, .55], ...F }).add(torus(.12, .025, PI, 12), INK, { p: [0, 1.67, .52], r: [0, 0, PI], ...F }); blush(k, 0, 1.68, .46, .32, .08);
};
/* HAMA: 긴 갈색 머리에 크림색 스웨터 */
export const hama = k => {
  const skin = '#ffe6d6', hair = '#5d4256', knit = '#fff3dc'; for (const e of [-1, 1]) k.add(cyl(.12, .12, .4, 12), skin, { p: [e * .18, .3, 0] }).add(box(.27, .17, .38, .08), hair, { p: [e * .18, .08, .05] }).add(cyl(.11, .13, .5, 12), knit, { p: [e * .42, .86, .1], r: [0, 0, e * .5] }).add(ball(.1, 10), skin, { p: [e * .56, .64, .12] });
  k.add(cyl(.32, .55, .34, 22), '#4b4690', { p: [0, .54, 0] }).add(cyl(.28, .38, .52, 20), knit, { p: [0, .9, 0] }); k.add(ball(.72, 28), hair, { p: [0, 1.72, -.12], s: [1.06, 1, .9] }); for (const e of [-1, 1]) for (const [x, y, r] of [[.64, 1.36, .26], [.7, 1.02, .24], [.62, .72, .2]]) k.add(ball(r, 14), hair, { p: [e * x, y, -.05], s: [.85, 1.25, .8] });
  k.add(ball(.6, 26), skin, { p: [0, 1.62, .1], s: [1, .94, .9] }); for (let i = -2; i <= 2; i++) k.add(ball(.2, 12), hair, { p: [i * .2, 2.02 - Math.abs(i) * .05, .5 - Math.abs(i) * .07], s: [.75, 1.15, .5], ...F });
  for (const e of [-1, 1]) k.add(ball(.1, 12), '#3a2838', { p: [e * .23, 1.62, .62], s: [1, 1.25, .5], ...F }).add(ball(.035, 8), WHITE, { p: [e * .23 + .03, 1.67, .67], ...G }); k.add(ball(.075, 10), RED, { p: [0, 1.42, .62], s: [1.1, .9, .4], ...F }); blush(k, 0, 1.47, .58, .38, .1);
};
export const DOLLS = [mongle, bolbal, btc, hama];
const mug = c => k => k.add(cyl(.3, .27, .56, 18), c, { p: [0, .28, 0] }).add(torus(.16, .05, TAU, 16), c, { p: [.36, .3, 0] }).eyes(0, .34, .29, .2, .04);
const gift = (c, d) => k => k.add(box(.8, .62, .7, .06), c, { p: [0, .31, 0] }).add(box(.16, .64, .72, .02), d, { p: [0, .31, 0], ...F }).add(ball(.13, 10), d, { p: [-.12, .7, 0] }).add(ball(.13, 10), d, { p: [.12, .7, 0] });
/* 인형과 컵이 놓인 벽 선반 */
export const rack = (a, b) => k => { k.add(box(5.2, .2, 1.2, .06), WHITE, { p: [0, -.1, 0] }).add(box(5.2, .1, .1, .03), PINK, { p: [0, -.1, .6], ...F }); for (const x of [-2, 2]) k.add(box(.2, .5, .8, .05), PINK, { p: [x, -.42, -.1] }); put(k, DOLLS[a], -1.55, 0, 0, .8); put(k, DOLLS[b], .15, 0, 0, .8); put(k, mug([MINT, '#ffc2d8', SUN, LILAC][a]), 1.3, 0, .1, .95); put(k, gift(LILAC, WHITE), 2.1, 0, 0, .8); };
/* 키 큰 진열장 */
export const cabinet = k => {
  k.add(box(4.2, 8.2, .3, .1), '#ffe3ec', { p: [0, 4.3, -.6] }); for (const e of [-1, 1]) k.add(box(.26, 8.4, 1.5, .08), WHITE, { p: [e * 2.1, 4.2, 0] }); for (const y of [.5, 3.05, 5.6, 8.3]) k.add(box(4.4, .24, 1.6, .08), y > 8 ? PINK : WHITE, { p: [0, y, 0] }); k.add(box(4.2, .5, 1.4, .06), PINK, { p: [0, .25, 0] });
  DOLLS.forEach((d, i) => put(k, d, i % 2 ? .95 : -.95, i < 2 ? 3.17 : 5.72, .1, .86)); put(k, gift(BLUE, SUN), -1.2, .62, .1, 1.1); put(k, mug(SUN), 0, .62, .2, 1.2); put(k, gift(CORAL, WHITE), 1.15, .62, .1, 1.1); put(k, gift(MINT, CORAL), -.95, 1.4, 0, .8);
  k.add(star(.5, .2), SUN, { p: [0, 8.9, 0] }); k.eyes(0, 8.92, .16, .24, .05);
};
const bag = (c, make) => k => { k.add(torus(.36, .06, PI, 20), WHITE, { p: [0, 1.75, .3], s: [1, 1.3, 1] }).add(box(1.5, 1.75, .8, .07), c, { p: [0, .88, 0] }).add(box(1.52, .22, .82, .03), WHITE, { p: [0, 1.62, 0], ...F }); make(k); };
/* 얼굴이 그려진 쇼핑백 */
export const bags = k => { put(k, bag('#ff8fb3', q => { q.add(star(.42, .08), WHITE, { p: [0, .82, .42], ...F }); q.eyes(0, .86, .5, .2, .04); }), -.65, 0, 0, 1.25, .2); put(k, bag(MINT, q => { q.eyes(0, .95, .42, .5, .07); blush(q, 0, .76, .42, .42, .1); }), 1, 0, .5, 1, -.15); put(k, gift(SUN, CORAL), -.1, 0, 1.25, 1); };
/* 둥근 진열대 위의 네 친구 */
export const display = k => { k.add(cyl(2.5, 2.6, .3, 40), WHITE, { p: [0, .5, 0] }).add(cyl(2.3, 2.4, .5, 40), PINK, { p: [0, .2, 0] }).add(cyl(1.5, 1.6, .5, 34), LILAC, { p: [0, .9, -.3] }); put(k, mongle, -1.75, .65, .5, .8); put(k, btc, -.62, 1.15, -.3, .82); put(k, bolbal, .55, 1.15, -.3, .82); put(k, hama, 1.7, .65, .5, .8); put(k, mug(SUN), 0, .65, 1.3, .9); };
export const pendant = c => k => k.add(cyl(.035, .035, 1.6, 6), INK, { p: [0, -.8, 0], ...F }).add(cyl(.2, .95, .75, 28), c, { p: [0, -1.9, 0] }).add(cyl(.9, .9, .08, 28), '#fff6c9', { p: [0, -2.28, 0], ...G }).add(ball(.24, 14), '#fff6c9', { p: [0, -2.36, 0], glow: true });

/* ── 창가 자리: 버스 안 ── */
export const busseat = (c = BLUE) => k => {
  k.add(box(2.7, 3.4, .7, .3), c, { p: [0, 3.1, -.5] }).add(box(2.2, 1.7, .1, .2), '#8fbdf8', { p: [0, 3, -.12], ...F }).add(box(2.72, .9, .74, .26), WHITE, { p: [0, 4.35, -.5] }); k.eyes(0, 4.42, -.1, .6, .085); blush(k, 0, 4.2, -.1, .55, .12);
  k.add(box(2.8, .75, 2.3, .28), c, { p: [0, 1.35, .45] }).add(box(2.5, 1, 1.5, .1), '#6d679f', { p: [0, .5, .3] }); for (const e of [-1, 1]) k.add(torus(.26, .08, PI, 16), SUN, { p: [e * .85, 4.78, -.5], s: [1, 1.2, 1] });
};
export const strap = c => k => { k.add(box(.24, 1.25, .08, .03), c, { p: [0, -.6, 0] }).add(box(.34, .24, .16, .06), PURPLE, { p: [0, -1.25, 0] }).add(torus(.46, .1, TAU, 28), WHITE, { p: [0, -1.78, 0] }); };
/* 기둥에 달린 하차벨 */
export const bell = k => k.add(box(.74, 1, .34, .14), SUN, { p: [0, 0, 0] }).add(cyl(.25, .25, .16, 22), RED, { p: [0, .06, .2], r: UPX }).add(cyl(.15, .15, .18, 18), '#ff9d90', { p: [0, .06, .22], r: UPX, ...F });
export const ginkgo = k => { k.add(cyl(.2, .3, 2.6, 10), '#a5623c', { p: [0, 1.2, 0] }); for (const [x, y, r, c] of [[0, 4.4, 1.15, 0], [-.95, 3.3, 1, 1], [.95, 3.4, 1.05, 0], [.05, 2.9, .9, 1]]) k.add(ball(r, 22), c ? '#ffc94a' : SUN, { p: [x, y, c * .2] }); };

/* ── 테마를 입는 건물. 광고 거리와 파리의 집이 배경 그림(props.js)과 입체 장면(stations.js)에서 똑같이 갈아입는다 ── */
/* [벽 셋], [지붕 둘], 전광판 둘, 띠, 꺼진 창, 보도 | 파리: [지붕, 용마루], 유리, [벽 넷], [가게 셋], 차양 둘 */
const COAT = {
  newyear: [['#7a4fb5', '#c2557f', '#4d5fc0'], ['#ffd98a', '#ffb866'], '#ff7f6b', '#ffb52e', '#5fc8f2', '#a584d8', '#e6c48a', ['#e58a78', '#c9685f'], '#a9c8f2', ['#fff0d6', '#ffe0c4', '#fff6e4', '#ffe9cc'], ['#c25a6b', '#5b78c8', '#c98a2e'], '#ffb52e', '#ff8a78'],
  seollal: [['#5673c4', '#3f62ad', '#7a6cc0'], ['#e2ecff', '#cfdefb'], '#e8584f', '#5b8ff0', '#e8584f', '#8fa4dd', '#dfe9fa', ['#5f7cc9', '#4a64b0'], '#ffe3a0', ['#fff3e2', '#ffe8dc', '#f6f3ff', '#fff0d8'], ['#4a5fae', '#a3473f', '#3f6f9e'], '#e8584f', '#5b8ff0'],
  spring: [['#b678c9', '#e58ab5', '#9a82d6'], ['#ffd3e2', '#ffc1d6'], '#ff86b3', '#8fdca8', '#ff86b3', '#c9a2dd', '#ffd9e6', ['#ef93b8', '#d9749c'], '#a9d8f5', ['#fff0f3', '#ffe3ea', '#fff8ec', '#f6ecff'], ['#c96b94', '#5fa87c', '#8f7ac9'], '#ff9fc0', '#9fdcae'],
  summer: [['#2f8fc4', '#24a3b0', '#4c78d0'], ['#fff0c4', '#ffe09a'], '#ff8a6b', '#2fd0d8', '#ff8a6b', '#5fb4d9', '#ffe6b0', ['#3fb9c9', '#2b98ad'], '#8fdcf5', ['#fffaf0', '#fff0cf', '#eafaff', '#ffeedd'], ['#2f86c4', '#e0705c', '#2a9d8f'], '#4aa8f0', '#ff8a6b'],
  chuseok: [['#a8553f', '#c9743a', '#87486b'], ['#ffd48a', '#ffbe66'], '#ff8f4a', '#ffc24a', '#e8603c', '#b98768', '#eac48a', ['#cf7440', '#ad5a30'], '#ffe3a0', ['#ffeac4', '#ffdcae', '#fff2d6', '#ffe4b8'], ['#8a4b34', '#a8623a', '#6f7a3f'], '#ff9a4d', '#e8603c'],
  halloween: [['#4d3a8f', '#5d3f86', '#3f3577'], ['#8a6fd0', '#75c95e'], '#ff9a3d', '#8fe06a', '#ff9a3d', '#6c55ad', '#7f69c4', ['#5b459f', '#47357f'], '#ffb347', ['#c3b0ee', '#b49fe6', '#cfc0f2', '#ab95de'], ['#3f3170', '#54408f', '#3b5a4a'], '#ff9a3d', '#8fe06a'],
  christmas: [['#2f7a68', '#b5484f', '#38608f'], ['#e2f0ff', '#d2e4fb'], '#e8584f', '#3fb58a', '#e8584f', '#7fa3b8', '#e6f0fc', ['#4c8a7c', '#3a7065'], '#ffe08a', ['#fff3e2', '#ffe6d8', '#f2fbf4', '#fff0d8'], ['#a83f46', '#2f7a5e', '#8a4b34'], '#e8584f', '#3fb58a'],
};
const paint = ([[a, b, c], [r, q], s1, s2, band, off, walk, [slate, top], glass, W, S, aw1, aw2]) => ({ '#6a5fc4': a, '#4a78cf': b, '#8a63c9': c, [LILAC]: r, [BLUE]: q, '#ff6fa5': s1, '#5fe0d0': s2, [CORAL]: band, '#8f86dd': off, '#a79df0': walk, '#ff8fbd': s1, '#ff9a5c': s2, [PINK]: aw1, '#7fa8f0': aw2, '#6fa0f0': aw2,
  '#7088d8': slate, '#566ec0': top, [ROOF]: slate, '#3f55b0': top, '#8fb0ea': glass, '#ffeed3': W[0], '#ffe3cf': W[1], '#fff6e4': W[2], '#fff1dc': W[3], [WALL]: W[0], '#5b78c8': S[0], '#8a5a7c': S[1], '#3f7f74': S[2], '#4f6fc4': S[0], '#33407f': S[0] });
const BEADS = { newyear: ['#ff8a78', SUN, '#8fd3f7', WHITE], seollal: [RED, SUN, '#5b8ff0'], spring: ['#ff9fc0', WHITE, '#ffc1d6'], summer: [WHITE, '#ff8a6b', '#5b9df5'], chuseok: ['#ffb84d', '#ff7f5c', '#ffe08a'], halloween: ['#ff9a3d', '#b7f08a', '#cdbdf7'], christmas: [RED, SUN, '#57c99a'] };
/* 테마의 표지. 반지름 1쯤의 납작한 그림으로 전광판과 지붕에 건다 */
const rayed = (k, n, c, r0, len, w) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; k.add(box(w, len, .12, .05), c[i % c.length], { p: [sin(a) * (r0 + len / 2), cos(a) * (r0 + len / 2), 0], r: [0, 0, -a], ...G }); } };
const MARK = {
  newyear: k => { rayed(k, 12, [SUN, '#ff8a78', '#8fd3f7'], .3, .55, .13); for (let i = 0; i < 12; i++) k.add(ball(.1, 10), WHITE, { p: [sin(i / 12 * TAU), cos(i / 12 * TAU), 0], ...G }); k.add(ball(.2, 12), WHITE, { s: [1, 1, .5], ...G }); },
  seollal: k => k.add(ball(.8, 24), RED, { p: [0, -.2, 0], s: [1, .86, .35] }).add(box(.9, .34, .3, .1), '#ff9d90', { p: [0, .56, 0] }).add(box(.84, .12, .34, .05), SUN, { p: [0, .4, 0], ...F }).add(cyl(.32, .32, .1, 20), SUN, { p: [0, -.22, .28], r: UPX, ...G }),
  spring: k => { for (let i = 0; i < 5; i++) k.add(ball(.42, 16), i % 2 ? '#ffc1d6' : '#ffd9e5', { p: [sin(i / 5 * TAU) * .5, cos(i / 5 * TAU) * .5, 0], s: [1, 1, .4] }); k.add(ball(.24, 12), SUN, { p: [0, 0, .12], s: [1, 1, .6], ...G }); },
  summer: k => { rayed(k, 10, [SUN, '#ffb84d'], .68, .3, .18); k.add(cyl(.6, .6, .2, 28), SUN, { r: UPX, glow: true }); for (const e of [-1, 1]) k.add(ball(.07, 8), INK, { p: [e * .2, .06, .12], ...F }); k.add(torus(.12, .03, PI, 12), INK, { p: [0, -.08, .12], r: [0, 0, PI], ...F }); },
  chuseok: k => { k.add(cyl(.95, .95, .16, 34), '#ffe08a', { r: UPX, glow: true }).add(ball(.36, 18), WHITE, { p: [0, -.2, .1], s: [1.1, .9, .4] }); for (const e of [-1, 1]) k.add(ball(.13, 12), WHITE, { p: [e * .17, .3, .1], s: [1, 2.5, .5], r: [0, 0, -e * .15] }).add(ball(.045, 8), INK, { p: [e * .13, -.16, .27], ...F }); },
  halloween: k => { for (const [x, w] of [[-.42, .5], [.42, .5], [0, .58]]) k.add(ball(w, 20), '#ff9a3d', { p: [x, -.05, 0], s: [1, 1.2, .4] }); k.add(cyl(.09, .13, .36, 8), '#5fa046', { p: [0, .76, 0] }); for (const e of [-1, 1]) k.add(cyl(.17, .17, .08, 3), INK, { p: [e * .32, .12, .24], r: [PI / 2, PI, 0], ...F }); k.add(box(.62, .13, .08, .05), INK, { p: [0, -.28, .24], ...F }); },
  christmas: k => { for (const [y, r] of [[-.42, .78], [.02, .62], [.42, .44]]) k.add(cone(r, .72, 20), '#57c99a', { p: [0, y, 0], s: [1, 1, .35] }); k.add(box(.22, .3, .16, .03), '#a5623c', { p: [0, -.9, 0] }).add(star(.24, .1), SUN, { p: [0, .86, 0], ...G }); for (const [x, y, c] of [[-.3, -.52, RED], [.26, -.44, SUN], [0, -.1, RED], [.14, .3, SUN]]) k.add(ball(.09, 10), c, { p: [x, y, .24], ...G }); },
};
let fest = '';
/* 처마에 늘어뜨린 알전구 줄 */
export const garland = (k, id, w, y, z, sag = .3, r = .1) => { const n = Math.max(1, Math.round(w / (sag * 6))), c = BEADS[id], m = Math.max(5, Math.round(w / n / (r * 2.7))); for (let i = 0; i <= n * m; i++) { const t = i / m % 1; k.add(ball(r, 10), c[i % c.length], { p: [-w / 2 + w * i / (n * m), y - sag * 4 * t * (1 - t), z], ...G }); } };
export const mark = (id, s = 1) => k => put(k, MARK[id], 0, 0, 0, s);
/* 조각이 쓰는 색을 테마의 색으로 바꾸고 장식을 단다. 설날과 크리스마스에는 눈이, 벚꽃 철에는 꽃이 내려앉는다 */
export const festive = (make, id, trim, settle = true, gap, size, low) => { if (!COAT[id]) return make; const map = paint(COAT[id]), on = k => { const add = k.add; k.add = function (g, c, o) { return add.call(this, g, map[c] || c, o); }; fest = id; make(k); fest = ''; delete k.add; }, kind = { seollal: 'snow', christmas: 'snow', spring: 'bloom' }[id], body = settle && kind ? settled(on, kind, gap, size, false, low) : on; return k => { body(k); trim?.(k, id); }; };

/* ── HTML 영상 역의 디지털 광고 거리 ── */
const lights = (k, w, y0, y1, z, seed = 0) => { for (let y = y0, j = 0; y < y1; y += .8, j++) for (let x = -w / 2 + .5, i = 0; x < w / 2 - .2; x += .75, i++) k.add(box(.34, .42, .06, .02), (i * 3 + j * 5 + seed) % 4 ? SUN : '#8f86dd', { p: [x, y, z], ...G }); };
const led = (k, x, y, z, w, h, c, rim = WHITE) => k.add(box(w + .36, h + .36, .3, .12), rim, { p: [x, y, z] }).add(box(w, h, .1, .06), c, { p: [x, y, z + .14], ...G });
/* 재생 단추가 뜬 세로 전광판 건물 */
export const adtower0 = k => { k.add(box(4.6, 10.4, 3, .12), '#6a5fc4', { p: [0, 5.2, 0] }).add(box(5, .4, 3.4, .1), LILAC, { p: [0, 10.5, 0] }); lights(k, 4.6, .8, 3, 1.52); led(k, 0, 6.5, 1.6, 3.5, 5.6, '#ff6fa5'); if (fest) put(k, MARK[fest], 0, 7, 1.95, 1.4); else k.add(cyl(1.15, 1.15, .14, 34), WHITE, { p: [0, 6.8, 1.85], r: UPX, ...G }).add(cyl(.62, .62, .12, 3), '#ff6fa5', { p: [.1, 6.8, 1.97], r: [PI / 2, PI / 2, 0], ...G }); for (const [w, y] of [[2.4, 4.9], [1.6, 4.4]]) k.add(box(w, .22, .08, .04), WHITE, { p: [0, y, 1.85], ...G }); };
/* 별 광고가 뜬 가로 전광판 건물 */
export const adtower1 = k => { k.add(box(6.6, 7.4, 3, .12), '#4a78cf', { p: [0, 3.7, 0] }).add(box(7, .4, 3.4, .1), BLUE, { p: [0, 7.5, 0] }); lights(k, 6.6, .8, 2.9, 1.52, 2); led(k, 0, 5.2, 1.6, 5.6, 3.1, '#5fe0d0'); if (fest) put(k, MARK[fest], -1.4, 5.2, 1.95, 1.15); else k.add(star(1.05, .12), SUN, { p: [-1.5, 5.2, 1.88], ...G }); for (const [w, y, c] of [[2.4, 5.9, WHITE], [1.8, 5.3, WHITE], [1.3, 4.6, CORAL]]) k.add(box(w, .32, .08, .05), c, { p: [.55 + w / 2 - .2, y, 1.86], ...G }); for (const x of [-2, 2]) k.add(cyl(.05, .05, 1.1, 8), INK, { p: [x, 8.2, 0] }).add(ball(.2, 12), CORAL, { p: [x, 8.8, 0], ...G }); };
/* 띠 전광판을 두른 둥근 건물 */
export const adtower2 = k => { k.add(cyl(2.1, 2.1, 11, 36), '#8a63c9', { p: [0, 5.5, 0] }); [[2.2, CORAL], [5.1, SUN], [8, '#5fe0d0']].forEach(([y, c]) => { k.add(cyl(2.4, 2.4, 1.9, 36), WHITE, { p: [0, y, 0] }).add(cyl(2.44, 2.44, 1.5, 36), c, { p: [0, y, 0], ...G }); for (let i = -2; i <= 2; i++) k.add(ball(.24, 14), WHITE, { p: [sin(i * .5) * 2.46, y, cos(i * .5) * 2.46], s: [1, 1, .4], ...G }); }); k.add(cyl(1.3, 1.9, .7, 30), LILAC, { p: [0, 11.3, 0] }).add(cyl(.07, .07, 1.6, 8), INK, { p: [0, 12.3, 0] }); if (fest) put(k, MARK[fest], 0, 13.6, 0, .95); else k.add(ball(.26, 14), CORAL, { p: [0, 13.1, 0], ...G }); };
/* 몽글이가 뜬 길가의 디지털 광고 기둥 */
export const adkiosk = k => { k.add(box(3, .36, 1.6, .12), '#3b3769', { p: [0, .18, 0] }).add(box(2.7, 5.6, .7, .24), WHITE, { p: [0, 3.1, 0] }).add(box(2.2, 4.4, .1, .1), '#8fe3ff', { p: [0, 3.4, .36], ...G }); put(k, mongle, 0, 2.05, .42, 1.25); for (const [w, y, c] of [[1.6, 5, WHITE], [1, 4.55, '#ff6fa5']]) k.add(box(w, .26, .08, .05), c, { p: [0, y, .44], ...G }); k.add(cyl(.12, .12, .1, 14), CORAL, { p: [0, .75, .36], r: UPX, ...F }); };

/* 짐칸이 전광판인 광고 트럭 */
export const adtruck = k => {
  k.add(box(7.4, .4, 2.3, .1), '#3b3769', { p: [0, .85, 0] }).add(box(5.1, 3.5, 2.2, .16), LILAC, { p: [1.1, 2.8, 0] }); led(k, 1.1, 2.85, 1.12, 4.3, 2.6, '#ff9a5c'); if (fest) put(k, MARK[fest], -.05, 2.9, 1.45, .85); else k.add(cyl(.72, .72, .1, 30), WHITE, { p: [-.05, 2.95, 1.36], r: UPX, ...G }).add(ball(.4, 18), CORAL, { p: [-.05, 2.95, 1.42], s: [1, 1, .2], ...G }); for (const [w, y, c] of [[1.7, 3.5, WHITE], [1.3, 2.95, SUN], [1.6, 2.4, WHITE]]) k.add(box(w, .28, .06, .04), c, { p: [1.05 + w / 2, y, 1.33], ...G });
  k.add(box(1.9, 2.3, 2.1, .3), SUN, { p: [-2.7, 2, 0] }).add(box(1.1, .85, .06, .06), '#8fe3ff', { p: [-2.75, 2.45, 1.06], ...G }).add(box(.3, .3, .5, .08), WHITE, { p: [-3.65, 1.3, .6], ...G }).add(box(1.1, .3, .5, .1), CORAL, { p: [-2.7, 3.3, 0], ...G }); k.eyes(-2.75, 1.65, 1.08, .3, .08);
  for (const x of [-2.5, 2.5]) for (const z of [-.85, .95]) k.add(cyl(.66, .66, .42, 24), INK, { p: [x, .66, z], r: UPX }).add(cyl(.3, .3, .46, 18), WHITE, { p: [x, .66, z], r: UPX, ...F });
};
/* 기둥 위에 비스듬히 선 큐브 전광판. 면마다 다른 광고가 뜬다 */
export const adcube = k => { k.add(cyl(1, 1.15, .3, 28), '#3b3769', { p: [0, .15, 0] }).add(cyl(.22, .22, 1.3, 14), LILAC, { p: [0, .9, 0] }).add(box(2.7, 2.7, 2.7, .2), WHITE, { p: [0, 2.85, 0] }); k.add(box(2.2, 2.2, .08, .06), '#ff6fa5', { p: [0, 2.85, 1.36], ...G }); if (fest) put(k, MARK[fest], 0, 2.85, 1.5, .85); else k.add(star(.75, .1), SUN, { p: [0, 2.85, 1.44], ...G }); k.add(box(.08, 2.2, 2.2, .06), '#5fe0d0', { p: [1.36, 2.85, 0], ...G }); for (const [h, z] of [[.6, .6], [1.05, 0], [1.5, -.6]]) k.add(box(.08, h, .4, .03), WHITE, { p: [1.44, 2.05 + h / 2, z], ...G }); };
/* 전광판 앞에서 셀카를 찍는 볼발가사리 */
export const adselfie = k => { put(k, bolbal, 0, 0, 0, 1.5); k.add(cyl(.06, .06, 1.9, 8), INK, { p: [1.5, 2, .5], r: [0, 0, -.75] }).add(box(.62, 1.05, .14, .1), INK, { p: [2.2, 2.95, .5], r: [0, -.5, -.2] }).add(box(.48, .84, .05, .04), '#8fe3ff', { p: [2.16, 2.95, .6], r: [0, -.5, -.2], ...G }); };
/* 옆구리에 전광판을 단 광고 비행선 */
export const adblimp = k => { k.add(ball(1, 40), '#ff8fbd', { p: [0, 0, 0], s: [4.3, 1.75, 1.7] }); for (const [y, z, r] of [[1, 0, 0], [-1, 0, 0], [0, .95, PI / 2]]) k.add(box(1.3, 1.5, .16, .08), LILAC, { p: [-3.35, y, z], r: [r, 0, 0] }); k.add(box(2, .7, 1.1, .2), WHITE, { p: [.3, -2, 0] }); for (const x of [-.3, .3, .9]) k.add(box(.36, .3, .06, .03), '#8fe3ff', { p: [x, -1.95, .58], ...G }); led(k, .35, .05, 1.62, 4, 1.5, '#3b3769'); if (fest) put(k, MARK[fest], -1, .05, 1.92, .56); else k.add(star(.48, .08), SUN, { p: [-1, .05, 1.86], ...G }); for (const [w, y, c] of [[1.9, .32, '#5fe0ff'], [1.3, -.22, '#ff6fa5']]) k.add(box(w, .26, .06, .04), c, { p: [-.2 + w / 2, y, 1.84], ...G }); };

/* ── 몽글이 브랜드 제작소의 작업실 ── */
const TIMBER = '#d99a62', TINTS = [CORAL, SUN, MINT, BLUE, LILAC, PINK];
const pot = (c, r = .3) => k => k.add(cyl(r, r * .9, r * 1.7, 18), WHITE, { p: [0, r * .85, 0] }).add(cyl(r * 1.02, r * 1.02, r * .7, 18), c, { p: [0, r * .8, 0], ...F }).add(cyl(r * .84, r * .84, .05, 18), c, { p: [0, r * 1.7, 0], ...F });
const brush = (k, x, y, z, a, c, h = 1.5) => k.add(cyl(.05, .05, h, 8), TIMBER, { p: [x + sin(a) * h * .5, y + cos(a) * h * .5, z], r: [0, 0, -a] }).add(ball(.13, 10), c, { p: [x + sin(a) * h * 1.04, y + cos(a) * h * 1.04, z], r: [0, 0, -a], s: [.8, 1.6, .8] });
/* 캐릭터를 그리는 큰 이젤 */
export const easel = k => {
  for (const e of [-1, 1]) k.add(box(.2, 6.2, .2, .05), TIMBER, { p: [e * 1.05, 3, .1], r: [0, 0, e * .14] }); k.add(box(.2, 5.6, .2, .05), TIMBER, { p: [0, 2.7, -.9], r: [.22, 0, 0] }).add(box(3.6, .2, .5, .05), TIMBER, { p: [0, 1.75, .3] });
  k.add(box(3.5, 3.4, .16, .06), WHITE, { p: [0, 3.55, .3] }); k.add(ball(1, 26), MINT, { p: [0, 3.3, .4], s: [1.12, .86, .1], ...F }).add(ball(.62, 22), '#dff8ea', { p: [0, 3.02, .46], s: [1.1, .72, .1], ...F }); for (const e of [-1, 1]) k.add(ball(.3, 16), MINT, { p: [e * .6, 4.05, .4], s: [1, 1, .1], ...F }); k.eyes(0, 3.55, .52, .5, .1); blush(k, 0, 3.28, .52, .78, .14);
  put(k, pot(CORAL, .24), -1.1, 1.85, .35); put(k, pot(SUN, .24), -.5, 1.85, .35); put(k, pot(BLUE, .24), 1.05, 1.85, .35);
};
/* 물감과 붓을 실은 손수레 */
export const paintcart = k => {
  for (const x of [-1.35, 1.35]) for (const z of [-.6, .6]) k.add(cyl(.09, .09, 3.9, 10), WHITE, { p: [x, 2.2, z] }).add(ball(.24, 14), INK, { p: [x, .22, z] }); for (const [y, c] of [[.75, LILAC], [2.2, PINK], [3.7, LILAC]]) k.add(box(3.1, .42, 1.6, .12), c, { p: [0, y, 0] });
  TINTS.slice(0, 3).forEach((c, i) => put(k, pot(c, .36), -.95 + i * .95, .95, .15)); TINTS.slice(3).forEach((c, i) => put(k, pot(c, .36), -.95 + i * .95, 2.4, .15));
  put(k, pot(MINT, .46), -.8, 3.9, .1); for (const [a, c] of [[-.3, CORAL], [0, SUN], [.28, BLUE]]) brush(k, -.8 + a * .5, 4.5, .1, a, c, 1.3); put(k, mongle, .65, 3.9, .1, .78);
};
/* 물감 통이 줄지은 벽 선반 */
export const paintrack = k => { k.add(box(5.6, .2, 1, .06), TIMBER, { p: [0, -.1, 0] }); for (const x of [-2.1, 2.1]) k.add(box(.2, .5, .7, .05), TIMBER, { p: [x, -.42, -.1] }); TINTS.forEach((c, i) => put(k, pot(c, .33), -2.25 + i * .72, 0, .1)); put(k, pot(WHITE, .36), 2.2, 0, .1); for (const [a, c] of [[-.28, PINK], [.02, MINT], [.3, SUN]]) brush(k, 2.2 + a * .4, .45, .1, a, c, 1.05); };
/* 벽에 건 팔레트 */
export const palette = k => { k.add(ball(1, 34), '#f3c793', { p: [0, 0, 0], s: [1.9, 1.35, .14] }).add(ball(.27, 16), '#c98a5c', { p: [.95, -.5, .1], s: [1, 1, .3], ...F }); [[-1.2, .15], [-.75, .7], [0, .88], [.75, .68], [1.25, .15], [-.8, -.5]].forEach(([x, y], i) => k.add(ball(.27, 16), TINTS[i], { p: [x, y, .12], s: [1, .9, .3], ...F })); k.eyes(0, .12, .16, .32, .07); };
/* 줄에 집게로 걸어 둔 캐릭터 밑그림 세 장 */
export const sketches = k => {
  k.add(cyl(.035, .035, 7.4, 6).rotateZ(Math.PI / 2), INK, { p: [0, 0, 0], ...F });
  [['#ffd3dd', -2.4, 'bunny'], ['#e9b98a', 0, 'bear'], ['#fff0b8', 2.4, 'chick']].forEach(([c, x, kind], i) => {
    const t = (i - 1) * -.05; k.add(box(1.9, 2.2, .08, .04), WHITE, { p: [x, -1.2, 0], r: [0, 0, t] }).add(box(.2, .44, .2, .04), TINTS[i], { p: [x, -.08, .08] }); k.add(ball(.62, 22), c, { p: [x, -1.35, .1], s: [1.05, .86, .12], ...F });
    if (kind === 'chick') k.add(ball(.13, 10), CORAL, { p: [x, -1.42, .2], s: [1.2, .8, .4], ...F }); else for (const e of [-1, 1]) k.add(ball(.2, 12), c, { p: [x + e * (kind === 'bunny' ? .26 : .42), kind === 'bunny' ? -.72 : -.88, .1], s: kind === 'bunny' ? [.75, 1.7, .3] : [1, 1, .3], ...F });
    k.eyes(x, -1.28, .2, .26, .055); blush(k, x, -1.46, .2, .4, .08);
  });
};
/* 붓통과 물감 */
export const brushes = k => { put(k, pot(LILAC, .62), 0, 0, 0); for (const [a, c] of [[-.4, CORAL], [-.12, MINT], [.16, SUN], [.42, BLUE]]) brush(k, a * .7, .8, 0, a, c, 1.6); put(k, pot(PINK, .36), 1.15, 0, .45); put(k, pot(SUN, .34), -1.1, 0, .5); };

/* ── 파리 비행 역 ── */
const IRON = '#c07a4e', IRON2 = '#8a4b34', ROOF = '#5673d8', WALL = '#fff0d6', GOLD = '#f2b84b', BLOSSOM = ['#ffb3cf', '#ffc9de', '#ff9fc3'];
/* 파리의 나무와 언덕이 철마다 입는 색 [나뭇잎 셋, 풀밭 셋, 뾰족한 나무]. 그림과 무대가 같은 색을 쓴다 */
const SEASON = { '': [BLOSSOM, ['#8fd8a4', '#a2e0b0', '#b4e8bd'], '#4fb58c'], leaf: [['#6fcf97', '#8fdeab', '#55bd86'], ['#8fd8a4', '#a2e0b0', '#b4e8bd'], '#3fa583'], autumn: [['#ff9f4d', '#ffc256', '#f0804a'], ['#d3dc86', '#dde69a', '#e8eeae'], '#c98a3c'], violet: [['#8468cf', '#9d84e0', '#6d54b8'], ['#a893e2', '#b5a2ea', '#c3b3f0'], '#5d4b9f'], snow: [['#e3eefc', '#ffffff', '#d3e2f7'], ['#e6f0fc', '#f1f7ff', '#ffffff'], '#7fb8b0'] };
let season = ''; export const seasoned = (make, kind) => k => { season = kind; make(k); season = ''; };
/* 두 점을 잇는 막대 */
const beam = (k, a, b, w, c, o = {}) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return k.add(new THREE.BoxGeometry(w, d.length(), w), c, { p: A.addScaledVector(d, .5).toArray(), r: [e.x, e.y, e.z], ...o }); };
/* 네모난 뿔대. 에펠탑의 위쪽과 망사르드 지붕에 쓴다 */
const taper = (w0, d0, w1, d1, h) => { const g = new THREE.BoxGeometry(1, h, 1).translate(0, h / 2, 0).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const up = p.getY(i) > h / 2; p.setX(i, p.getX(i) * (up ? w1 : w0)); p.setZ(i, p.getZ(i) * (up ? d1 : d0)); } g.computeVertexNormals(); return g; };
/* 에펠탑. 높이 9, 바닥 너비 4쯤. 반짝이는 등을 달 자리도 함께 돌려준다 */
export const eiffelHalf = y => 1.95 * Math.exp(-.33 * y) + .03;
export const eiffel = k => {
  const leg = y => .62 * Math.exp(-.2 * y);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    k.add(box(.95, .34, .95, .06), '#d9d4ea', { p: [sx * 1.62, .17, sz * 1.62] });
    for (let i = 0; i < 6; i++) { const y0 = .3 + i * .56, y1 = y0 + .57, c = y => eiffelHalf(y) - leg(y) / 2, a = leg(y0), b = leg(y1), m = c(y1) - c(y0); const g = taper(a, a, b, b, y1 - y0), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / (y1 - y0); p.setX(j, p.getX(j) + sx * m * t); p.setZ(j, p.getZ(j) + sz * m * t); } k.add(g, IRON, { p: [sx * c(y0), y0, sz * c(y0)] });
      if (sz > 0) for (const f of [-1, 1]) beam(k, [sx * c(y0) - f * a * .4, y0 + .04, eiffelHalf(y0) + .015], [sx * c(y1) + f * b * .4, y1 - .04, eiffelHalf(y1) + .015], .05, IRON2, F); }
  }
  for (let i = 0; i < 4; i++) k.add(torus(1, .09, PI, 26).rotateX(-.37).translate(0, 0, 1.44).rotateY(i * PI / 2), IRON2, { p: [0, .84, 0] });
  for (const [y, w, h] of [[2, 2.35, .3], [3.72, 1.42, .26]]) k.add(box(w, h, w, .05), '#d99563', { p: [0, y, 0] }).add(box(w + .16, .08, w + .16, .03), GOLD, { p: [0, y + h / 2, 0], ...F });
  for (let i = 0; i < 6; i++) { const y0 = 3.8 + i * .72, y1 = y0 + .73, a = eiffelHalf(y0) * 1.75, b = eiffelHalf(y1) * 1.75; k.add(taper(a, a, b, b, y1 - y0), IRON, { p: [0, y0, 0] }); for (const f of [-1, 1]) beam(k, [-f * a * .42, y0 + .03, a / 2 + .012], [f * b * .42, y1 - .03, b / 2 + .012], .04, IRON2, F); }
  k.add(box(.52, .2, .52, .05), '#d99563', { p: [0, 8.16, 0] }).add(ball(.2, 14), IRON, { p: [0, 8.36, 0] }).add(cyl(.03, .05, .8, 8), IRON2, { p: [0, 8.86, 0] }).add(ball(.09, 10), SUN, { p: [0, 9.3, 0], ...G });
};
/* 분홍 줄무늬 열기구. (0, 0)이 바구니 바닥이다 */
export const pinkballoon = (rider = true, c = PINK) => k => {
  const pts = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = t * PI; pts.push(new THREE.Vector2(Math.max(.001, sin(a) * 1.5 * (1 - .16 * (1 - t) * (1 - t)) + (1 - t) ** 3 * .36), 3.35 - cos(a) * 1.65)); }
  k.add(new THREE.LatheGeometry(pts, 32), WHITE, { s: [.99, 1, .99] });
  for (let i = 0; i < 12; i++) k.add(new THREE.LatheGeometry(pts, 4, i * TAU / 12, TAU / 12), i % 2 ? WHITE : c, { ...F });
  k.add(cyl(.42, .34, .24, 20), GOLD, { p: [0, 1.62, 0] }).add(torus(1.49, .05, TAU, 40), GOLD, { p: [0, 3.2, 0], r: UPX, ...F });
  for (const x of [-.27, .27]) for (const z of [-.2, .2]) k.add(cyl(.018, .018, .86, 6), INK, { p: [x, 1.12, z], ...F });
  if (rider) frog(k, 0, .5, 0, .5);
  k.add(box(.78, .62, .62, .12), '#c98a5e', { p: [0, .33, 0] }).add(box(.86, .12, .7, .05), IRON2, { p: [0, .64, 0] });
};
/* 망사르드 지붕을 얹은 파리의 집. shop: 아래층 차양 색, bare: 위층 벽을 비운다(그림 액자 자리) */
export const haus = ({ w = 3.2, d = 1.8, floors = 3, shop = PINK, wall = WALL, roof = ROOF, bare = false, fh = 1.02, door = true } = {}) => k => {
  const H = 1.5 + floors * fh, n = Math.round(w / .95), at = i => (i - (n - 1) / 2) * (w - .5) / n;
  k.add(box(w, H, d, .05), wall, { p: [0, H / 2, 0] }).add(box(w + .12, .14, d + .12, .04), WHITE, { p: [0, 1.5, 0] }).add(box(w + .24, .2, d + .24, .05), WHITE, { p: [0, H, 0] });
  k.add(taper(w + .06, d + .06, w - .5, d - .5, 1.05), roof, { p: [0, H + .1, 0] }).add(box(w - .4, .12, d - .4, .04), '#3f55b0', { p: [0, H + 1.18, 0] });
  for (let i = 0; i < n; i++) k.add(box(.46, .66, .34, .08), WHITE, { p: [at(i), H + .48, d / 2 - .08] }).add(box(.26, .4, .05, .02), SUN, { p: [at(i), H + .46, d / 2 + .1], ...G });
  for (const x of [-w / 2 + .5, w / 2 - .5]) { k.add(box(.5, .5, .4, .04), '#ffd9b0', { p: [x, H + 1.42, 0] }); for (const e of [-.12, .12]) k.add(cyl(.07, .08, .2, 10), CORAL, { p: [x + e, H + 1.76, 0], ...F }); }
  if (!bare) for (let f = 0; f < floors; f++) { const y = 1.5 + fh * (f + .52); for (let i = 0; i < n; i++) k.add(box(.44, .72, .06, .03), (i * 3 + f * 2) % 4 ? '#8fb6ee' : SUN, { p: [at(i), y, d / 2 + .01], ...F }).add(box(.04, .7, .04, .01), WHITE, { p: [at(i), y, d / 2 + .05], ...F }); if (f % 2 === 0) k.add(box(w - .3, .07, .3, .02), WHITE, { p: [0, y - .42, d / 2 + .12] }).add(box(w - .34, .04, .04, .01), RIDGE, { p: [0, y - .14, d / 2 + .25], ...F }); }
  k.add(box(w - .4, .92, .06, .04), '#33407f', { p: [0, .56, d / 2 + .01], ...F }); if (door) k.add(box(w - 1.5, .66, .05, .04), CREAM, { p: [-.4, .6, d / 2 + .05], ...G }).add(box(.5, .84, .06, .04), IRON2, { p: [w / 2 - .62, .46, d / 2 + .05], ...F }); if (door) for (let i = 1; i < 4; i++) k.add(box(.05, .66, .05, .01), '#33407f', { p: [-.4 - (w - 1.5) / 2 + i * (w - 1.5) / 4, .6, d / 2 + .07], ...F });
  const m = Math.round((w - .1) / .3), sw = (w - .1) / m; for (let i = 0; i < m; i++) k.add(box(sw, .1, .74, .02), i % 2 ? WHITE : shop, { p: [-(w - .1) / 2 + sw * (i + .5), 1.18, d / 2 + .32], r: [.42, 0, 0], edge: i % 2 === 0 });
};
/* 배경 거리의 집. 옆집과 벽을 맞대고 처마 높이가 같아 한 줄로 이어진다. dome: 거리 끝의 둥근 모서리 집 */
export const immeuble = ({ n = 3, wall = '#ffeed3', shop = '#5b78c8', awn = PINK, dome = false } = {}) => k => {
  const w = n * 1.14 + .16, H = 5, d = 1.6, f = d / 2, pale = '#fffaf0', slate = '#7088d8', glass = '#8fb0ea', at = i => (i - (n - 1) / 2) * 1.14;
  const slab = (y, h, out) => k.add(box(w + out, h, d + out * 2, .03), pale, { p: [0, y, 0], ...(h < .12 && F) });
  k.add(box(w, H, d, .03), wall, { p: [0, H / 2, 0] }); slab(1.42, .12, .04); slab(H, .2, .1);
  /* 1층: 유리창 가게와 짧은 차양 */
  k.add(box(w - .24, 1.12, .06, .04), shop, { p: [0, .58, f + .01], ...F }); for (let i = 0; i < n; i++) i === n - 1 ? k.add(box(.52, .9, .05, .04), '#fff0c4', { p: [at(i), .47, f + .05], ...F }).add(box(.04, .86, .05, .01), shop, { p: [at(i), .47, f + .08], ...F }) : k.add(box(.88, .64, .05, .04), '#ffe9ae', { p: [at(i), .56, f + .05], ...F });
  k.add(box(w - .3, .3, .4, .06), awn, { p: [0, 1.14, f + .16], r: [.3, 0, 0] });
  /* 위층: 창틀과 유리. 2층과 맨 위층에는 긴 난간 */
  for (let j = 0; j < 3; j++) { const y = 2.06 + j * 1.14, h = .76; for (let i = 0; i < n; i++) { k.add(box(.6, h + .14, .06, .04), pale, { p: [at(i), y, f + .01], ...F }).add(box(.44, h, .06, .02), (i * 5 + j * 3 + n) % 7 ? glass : '#ffdf8a', { p: [at(i), y, f + .03], ...F }).add(box(.03, h, .06, .005), pale, { p: [at(i), y, f + .05], ...F }); }
    if (j !== 1) { k.add(box(w - .1, .07, .26, .02), pale, { p: [0, y - .46, f + .1], ...F }).add(box(w - .16, .035, .035, .01), RIDGE, { p: [0, y - .18, f + .2], ...F }); for (let i = 0; i < n * 5; i++) k.add(box(.026, .24, .022, .005), RIDGE, { p: [(i - (n * 5 - 1) / 2) * (w - .2) / (n * 5), y - .31, f + .2], ...F }); } }
  /* 지붕: 가파른 슬레이트와 둥근 지붕창. 모서리 집은 돔을 얹는다 */
if (dome) { k.add(taper(w, d, w - .7, d - .5, .62), slate, { p: [0, H + .1, 0] }).add(box(w - .62, .12, d - .42, .03), pale, { p: [0, H + .76, 0] }).add(ball(1, 32), slate, { p: [0, H + .82, 0], s: [(w - .9) / 2, 1.12, .55] }).add(cyl(.2, .24, .34, 16), pale, { p: [0, H + 2.02, 0] }).add(ball(.21, 16), slate, { p: [0, H + 2.2, 0] }).add(cyl(.025, .04, .4, 8), GOLD, { p: [0, H + 2.52, 0], ...F }); k.add(cyl(.27, .27, .1, 24), pale, { p: [0, H + 1.3, .52], r: UPX, ...F }).add(cyl(.18, .18, .12, 22), '#ffdf8a', { p: [0, H + 1.3, .54], r: UPX, ...F }); return; }
  k.add(taper(w, d, w - .06, d - .8, 1.02), slate, { p: [0, H + .1, 0] }).add(box(w, .1, d - .7, .02), '#566ec0', { p: [0, H + 1.16, 0] });
  for (let i = 0; i < n; i++) k.add(box(.54, .5, .4, .03), pale, { p: [at(i), H + .42, f - .12] }).add(cyl(.27, .27, .4, 20), pale, { p: [at(i), H + .66, f - .12], r: UPX, ...F }).add(box(.32, .46, .05, .02), glass, { p: [at(i), H + .44, f + .1], ...F }).add(cyl(.16, .16, .05, 18), glass, { p: [at(i), H + .66, f + .1], r: UPX, ...F });
  k.add(box(.5, .62, .5, .03), '#f0c9a4', { p: [w / 2 - .3, H + 1.46, 0] }); for (const e of [-.13, .13]) k.add(cyl(.07, .08, .22, 10), CORAL, { p: [w / 2 - .3 + e, H + 1.86, 0], ...F });
};
/* 사크레쾨르 성당. 길쭉한 큰 돔 둘레에 작은 돔 넷, 뒤에 종탑, 앞에 세 아치 현관과 청동 기마상이 있다 */
const sacre = k => {
  const SHADE = '#e6e0f4', HOLE = '#8f86c4', LINE = '#c9c0e6';
  const dome = (x, z, y, r, h, n) => {
    k.add(cyl(r * 1.12, r * 1.16, r * .22, 28), SHADE, { p: [x, y + r * .1, z] }).add(cyl(r, r, h, 28), WHITE, { p: [x, y + h / 2, z] });
    for (let i = -n; i <= n; i++) { const a = i * 1.25 / n; k.add(box(r * .3, h * .58, .06, .02), HOLE, { p: [x + sin(a) * r, y + h * .54, z + cos(a) * r], r: [0, a, 0], ...F }).add(cyl(r * .15, r * .15, .06, 14), HOLE, { p: [x + sin(a) * r, y + h * .83, z + cos(a) * r], r: [PI / 2, 0, -a], ...F }); }
    k.add(cyl(r * 1.14, r * 1.08, r * .2, 28), WHITE, { p: [x, y + h + r * .06, z] });
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(Math.max(.001, r * 1.02 * Math.pow(Math.cos(t * PI / 2), .72)), y + h + r * .12 + t * r * 1.75)); } k.add(new THREE.LatheGeometry(pts, 30), '#fbf8ff', { p: [x, 0, z] });
    for (const t of [.2, .42, .64]) k.add(torus(r * 1.025 * Math.pow(Math.cos(t * PI / 2), .72), .018 + r * .012, TAU, 30), LINE, { p: [x, y + h + r * .12 + t * r * 1.75, z], r: UPX, ...F });
    const top = y + h + r * 1.78; k.add(cyl(r * .2, r * .25, r * .42, 12), WHITE, { p: [x, top + r * .12, z] }).add(cone(r * .25, r * .42, 14), SHADE, { p: [x, top + r * .52, z] }).add(ball(r * .1, 10), GOLD, { p: [x, top + r * .78, z], ...F });
  };
  k.add(box(.95, 5.3, .9, .04), SHADE, { p: [1.15, 2.65, -1.9] }).add(box(1.1, .16, 1.05, .03), WHITE, { p: [1.15, 5.3, -1.9] }); for (const x of [.93, 1.37]) k.add(box(.2, .7, .06, .03), HOLE, { p: [x, 4.75, -1.43], ...F }); k.add(cyl(.36, .42, .5, 16), WHITE, { p: [1.15, 5.6, -1.9] }).add(cone(.44, .8, 18), SHADE, { p: [1.15, 6.25, -1.9] });
  k.add(box(5.6, 1.9, 2.8, .05), WHITE, { p: [0, 1.15, 0] }).add(box(5.85, .16, 3.05, .04), SHADE, { p: [0, 2.12, 0] }).add(box(5.8, .2, 3, .04), SHADE, { p: [0, .22, 0] });
  dome(-1.2, -.9, 2.1, .44, .7, 2); dome(-2.12, .35, 2.1, .5, .72, 2); dome(2.12, .35, 2.1, .5, .72, 2); k.add(box(2.7, .8, 2.3, .04), WHITE, { p: [0, 2.5, -.2] }).add(box(2.85, .12, 2.45, .03), SHADE, { p: [0, 2.92, -.2] }); dome(0, -.2, 2.95, .98, 1.1, 3);
  for (const x of [-2.1, 2.1]) for (const e of [-.34, .34]) k.add(box(.3, .72, .06, .04), HOLE, { p: [x + e, 1.2, 1.41], ...F }).add(cyl(.15, .15, .06, 16), HOLE, { p: [x + e, 1.56, 1.41], r: UPX, ...F });
  /* 현관과 장미창 */
  k.add(box(2.9, 1.65, .8, .04), WHITE, { p: [0, .98, 1.6] }).add(box(3.05, .14, .95, .03), SHADE, { p: [0, 1.86, 1.6] }).add(box(1.9, 1.15, .5, .03), WHITE, { p: [0, 2.4, 1.25] }).add(gable(.6, 2.1, .62).rotateY(PI / 2), SHADE, { p: [0, 2.96, 1.25] });
  k.add(cyl(.36, .36, .08, 26), LINE, { p: [0, 2.46, 1.5], r: UPX, ...F }).add(cyl(.27, .27, .1, 24), '#8fb0ea', { p: [0, 2.46, 1.51], r: UPX, ...F }); for (let i = 0; i < 4; i++) k.add(box(.54, .035, .03, .01), WHITE, { p: [0, 2.46, 1.57], r: [0, 0, i * PI / 4], ...F });
  for (const x of [-.88, 0, .88]) k.add(cyl(.34, .34, .08, 24), LINE, { p: [x, 1.1, 2], r: UPX, ...F }).add(box(.68, .82, .08, .02), LINE, { p: [x, .7, 2], ...F }).add(cyl(.26, .26, .1, 22), HOLE, { p: [x, 1.08, 2.02], r: UPX, ...F }).add(box(.52, .8, .1, .02), HOLE, { p: [x, .68, 2.02], ...F });
  for (const e of [-1, 1]) { const c = '#6fb39c', x = e * 1.2, q = (w, h, dx, dy, r = 0) => k.add(box(w, h, .15, .05), c, { p: [x + e * dx, 2.2 + dy, 1.7], r: [0, 0, e * r], ...F }); k.add(box(.56, .16, .36, .03), SHADE, { p: [x, 2, 1.7] }); q(.42, .19, 0, .27); q(.13, .34, .22, .44, -.5); q(.24, .12, .36, .58, -.3); q(.06, .3, -.22, .22, -.25); for (const l of [-.16, -.07, .12, .19]) q(.05, .24, l, .1); q(.13, .26, -.03, .48); k.add(ball(.085, 10), c, { p: [x - e * .03, 2.86, 1.7], ...F }); }
};
/* 몽마르트르 언덕. 세 단의 풀밭을 돌계단이 오르고, 난간과 꽃밭, 분수, 작은 집들이 있다. 꼭대기에 성당이 선다 */
export const butte = k => {
  const STONE = '#f3e8d8', DEEP = '#dccbb4', [LEAF, LAWN, CONE] = SEASON[season], Z = .42, T = [[0, 1.15, 6.3, 5.9], [1.15, 1.15, 5, 4.65], [2.3, 1.15, 3.95, 3.6]];
  T.forEach(([y, h, r0, r1], j) => {
    k.add(cyl(r1, r0, h, 56), LAWN[j], { p: [0, y + h / 2, 0], s: [1, 1, Z] }).add(cyl(r1 + .06, r1 + .06, .13, 56), STONE, { p: [0, y + h, 0], s: [1, 1, Z] }).add(cyl(r1 - .22, r1 - .22, .15, 56), LAWN[Math.min(2, j + 1)], { p: [0, y + h, 0], s: [1, 1, Z], ...F });
    /* 난간 */
    const rail = []; for (let i = -9; i <= 9; i++) { const a = i * .155; if (Math.abs(sin(a) * r1) < 1.05) continue; const q = [sin(a) * (r1 - .04), y + h + .06, cos(a) * (r1 - .04) * Z]; rail.push([i, q]); k.add(cyl(.045, .06, .3, 8), STONE, { p: [q[0], q[1] + .15, q[2]], ...F }); }
    for (let i = 1; i < rail.length; i++) if (rail[i][0] - rail[i - 1][0] === 1) beam(k, [rail[i - 1][1][0], y + h + .38, rail[i - 1][1][2]], [rail[i][1][0], y + h + .38, rail[i][1][2]], .09, STONE);
    /* 돌계단. 단마다 조금씩 좁아진다 */
    const w = 1.9 - j * .22, n = 7, zf = r1 * Z - .1; for (let i = 0; i < n; i++) k.add(box(w, h * (i + 1) / n, .15, .015), i % 2 ? STONE : '#fff6e8', { p: [0, y + h * (i + 1) / n / 2, zf + (n - i) * .13], edge: i === 0 });
    for (const e of [-1, 1]) { const x = e * (w / 2 + .13); beam(k, [x, y + .24, zf + n * .13], [x, y + h + .22, zf], .22, DEEP); k.add(box(.3, .5, .3, .04), STONE, { p: [x, y + .25, zf + n * .13 + .1] }).add(ball(.16, 14), LEAF[1], { p: [x, y + .62, zf + n * .13 + .1] }); }
    /* 비탈의 꽃밭 */
    for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const a = e * (.36 + i * .1), r = (r0 + r1) / 2 + .02; k.add(ball(.15, 10), [PINK, SUN, WHITE, CORAL][(i + j) % 4], { p: [sin(a) * r, y + h * (.42 + .1 * sin(i * 2)), cos(a) * r * Z + .04], s: [1, .8, .7], ...F }); }
  });
  /* 둥글게 다듬은 나무와 벚나무 */
  const topiary = (x, y, z, s) => k.add(cyl(.07 * s, .07 * s, .3 * s, 8), IRON2, { p: [x, y + .15 * s, z], ...F }).add(cone(.32 * s, 1.05 * s, 18), CONE, { p: [x, y + .78 * s, z] });
  for (const e of [-1, 1]) { topiary(e * 1.7, 1.2, 2.05, .8); topiary(e * 2.35, 1.2, 1.95, .8); topiary(e * 1.55, 2.35, 1.6, .72); put(k, blossom(.62), e * 5.25, 1.2, .4, 1); put(k, blossom(.56), e * 4.25, 2.35, .3, 1); put(k, blossom(.5), e * 3.1, 3.5, .5, 1); }
  /* 언덕 마을의 작은 집 */
  const hut = (x, y, z, wall, roof, s = 1) => { k.add(box(.95 * s, 1.05 * s, .7 * s, .04), wall, { p: [x, y + .52 * s, z] }).add(gable(1.12 * s, .9 * s, .5 * s), roof, { p: [x, y + 1.04 * s, z] }); for (const q of [-.24, .24]) k.add(box(.2 * s, .28 * s, .05, .02), SUN, { p: [x + q * s, y + .66 * s, z + .36 * s], ...F }); k.add(box(.2 * s, .4 * s, .05, .02), IRON2, { p: [x, y + .22 * s, z + .36 * s], ...F }); };
  hut(-3.4, 2.35, 1.02, '#ffd9c2', CORAL, .8); hut(3.4, 2.35, 1.02, '#ffe9b8', '#7088d8', .8); hut(-4.4, 1.2, 1.28, '#fff0d6', '#8a7fd0', .85); hut(4.4, 1.2, 1.28, '#ffd3dd', '#4fa08c', .85);
  /* 계단 아래의 분수 */
  k.add(cyl(1.05, 1.15, .34, 32), STONE, { p: [0, .17, 4.1], s: [1, 1, .6] }).add(cyl(.92, .92, .06, 32), '#8fd3f7', { p: [0, .35, 4.1], s: [1, 1, .6], ...F }).add(cyl(.09, .14, .5, 12), STONE, { p: [0, .55, 4.1] }).add(cyl(.4, .16, .16, 22), STONE, { p: [0, .84, 4.1] }).add(ball(.15, 14), '#d4f0ff', { p: [0, 1.02, 4.1], s: [1, 1.5, 1] });
  put(k, sacre, 0, 3.42, -.35, .92);
};
export const blossom = (s = 1) => k => { k.add(cyl(.09 * s, .15 * s, 1.2 * s, 10), IRON2, { p: [0, .6 * s, 0] }); for (const [x, y, z, r, i] of [[-.42, 1.45, 0, .5, 0], [.44, 1.5, .05, .52, 2], [0, 1.95, -.05, .62, 1], [.05, 1.4, .3, .44, 1]]) k.add(ball(r * s, 20), SEASON[season][0][i], { p: [x * s, y * s, z * s] }); };
/* 두 등이 달린 파리의 가로등 */
export const parislamp = k => { k.add(cyl(.2, .28, .3, 16), RIDGE, { p: [0, .15, 0] }).add(cyl(.06, .08, 2.5, 10), RIDGE, { p: [0, 1.5, 0] }).add(box(1, .08, .08, .03), RIDGE, { p: [0, 2.55, 0] }); for (const x of [-.46, .46]) k.add(taper(.2, .2, .34, .34, .42), CREAM, { p: [x, 2.62, 0], glow: true }).add(cone(.25, .2, 4), RIDGE, { p: [x, 3.14, 0], r: [0, PI / 4, 0] }); k.add(ball(.1, 12), GOLD, { p: [0, 2.72, 0] }); };
/* 센강의 유람선. 뱃머리는 오른쪽이다 */
export const bateau = k => { const hull = new THREE.Shape([[-1.7, -.36], [1.1, -.36], [1.95, 0], [1.1, .36], [-1.7, .36]].map(q => new THREE.Vector2(...q))); k.add(new THREE.ExtrudeGeometry(hull, { depth: .36, bevelEnabled: false }).rotateX(-PI / 2), WHITE).add(box(3, .1, .8, .04), CORAL, { p: [-.3, .1, 0], ...F }).add(box(2.3, .5, .62, .1), '#8fd3f7', { p: [-.4, .6, 0] }).add(box(2.44, .1, .74, .04), WHITE, { p: [-.4, .88, 0] }); for (let i = 0; i < 5; i++) for (const z of [-.32, .32]) k.add(box(.3, .28, .04, .03), CREAM, { p: [-1.28 + i * .44, .6, z], ...G }); k.add(cyl(.03, .03, .6, 6), INK, { p: [1.2, .62, 0], ...F }).add(box(.4, .24, .03, .01), RED, { p: [1.42, .8, 0], ...F }).add(box(.14, .24, .035, .01), BLUE, { p: [1.29, .8, 0], ...F }).add(box(.13, .24, .036, .01), WHITE, { p: [1.42, .8, 0], ...F }); };

/* ── 고양이의 세계여행: 기차가 지나는 도시의 명소. 도시를 본뜬 모양이라 실제와 다르다 ── */
const onion = (k, x, y, z, r, c) => { const pts = []; for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push(new THREE.Vector2(Math.max(.001, r * (t < .3 ? .86 + .46 * t : Math.cos((t - .3) / .7 * PI / 2) ** .8 * .998 + .002)), y + t * r * 1.75)); } k.add(new THREE.LatheGeometry(pts, 26), c, { p: [x, 0, z] }).add(cyl(.02, .05, r * .7, 8), GOLD, { p: [x, y + r * 2, z], ...F }); };
const arch = (k, x, y, z, w, h, c) => k.add(box(w, h, .06, .02), c, { p: [x, y + h / 2, z], ...F }).add(cyl(w / 2, w / 2, .06, 18), c, { p: [x, y + h, z], r: UPX, ...F });
export const pagoda = k => { k.add(box(3.4, .3, 2.6, .05), STONE, { p: [0, .15, 0] }); for (let i = 0; i < 5; i++) { const w = 2.3 - i * .28, y = .3 + i * 1.08; k.add(box(w, .72, w * .8, .03), '#fff3e2', { p: [0, y + .36, 0] }); for (const x of [-.5, 0, .5]) k.add(box(.09, .72, .05, .01), '#d9574a', { p: [x * w * .94, y + .36, w * .4 + .02], ...F }); for (const x of [-.25, .25]) k.add(box(w * .3, .4, .05, .02), '#ffdf8a', { p: [x * w, y + .36, w * .4 + .01], ...G }); k.add(box(w + .1, .1, w * .8 + .1, .02), '#d9574a', { p: [0, y + .74, 0], ...F }).add(taper(w + 1.15, w * .8 + 1, w * .74, w * .56, .42), '#4f5f9e', { p: [0, y + .76, 0] }); } k.add(cyl(.05, .07, 1.3, 8), GOLD, { p: [0, 6.2, 0] }); for (let i = 0; i < 4; i++) k.add(torus(.17 - i * .025, .035, TAU, 16), GOLD, { p: [0, 5.95 + i * .2, 0], r: UPX, ...F }); };
export const wat = k => { k.add(box(5.4, .4, 2.6, .05), WHITE, { p: [0, .2, 0] }).add(box(4.2, 1.5, 1.8, .04), '#fff3e2', { p: [0, 1.1, -.1] }); for (let i = 0; i < 6; i++) k.add(cyl(.12, .14, 1.5, 12), GOLD, { p: [-2.1 + i * .84, 1.1, 1.02] }); for (let i = 0; i < 5; i++) arch(k, -1.68 + i * .84, .5, .82, .4, .62, '#c9574a'); [[5, 2.7, 1.8, 0], [3.9, 2.1, 2.55, .06], [2.7, 1.5, 3.25, .12]].forEach(([w, d, y, z], i) => { k.add(taper(w, d, w * .82, .12, 1.05), '#f08a4b', { p: [0, y, z] }).add(box(w, .12, d + .06, .03), '#3f9f78', { p: [0, y + .04, z], ...F }); for (const e of [-1, 1]) k.add(cone(.1, .55, 8), GOLD, { p: [e * w * .43, y + 1.15, z], r: [0, 0, -e * .35] }); }); k.add(cone(.16, 1.5, 12), GOLD, { p: [0, 4.95, .1] }); };
export const taj = k => { const M = '#fbf6ff', S = '#e6def4', H = '#a79bd0'; k.add(box(7, .4, 3, .05), S, { p: [0, .2, 0] }).add(box(3.6, 2, 2, .06), M, { p: [0, 1.4, 0] }).add(box(1.3, 2.35, 2.2, .04), M, { p: [0, 1.58, 0] }); arch(k, 0, .45, 1.12, .78, 1.15, H); for (const e of [-1, 1]) for (const y of [.5, 1.45]) arch(k, e * 1.2, y, 1.02, .42, .42, H); k.add(cyl(.86, .9, .5, 28), S, { p: [0, 2.85, 0] }); onion(k, 0, 3.05, 0, 1.02, M); for (const e of [-1, 1]) { k.add(cyl(.36, .36, .3, 18), S, { p: [e * 1.3, 2.5, .2] }); onion(k, e * 1.3, 2.62, .2, .4, M); k.add(cyl(.17, .24, 3.7, 16), M, { p: [e * 3.05, 2.2, .3] }); for (const y of [1.6, 2.8, 4]) k.add(cyl(.28, .28, .1, 16), S, { p: [e * 3.05, y, .3], ...F }); onion(k, e * 3.05, 4.1, .3, .26, M); } };
export const pyramids = k => { for (const [x, z, r, h] of [[0, 0, 3.3, 4.1], [3.6, .6, 2.1, 2.5], [-3.3, .9, 1.7, 2]]) { k.add(new THREE.ConeGeometry(r, h, 4, 1).rotateY(PI / 4 + .32), '#f3c777', { p: [x, h / 2, z] }); for (let i = 1; i < 6; i++) { const t = i / 6, q = r * (1 - t); k.add(new THREE.CylinderGeometry(q + .02, q + .05, .035, 4, 1).rotateY(PI / 4 + .32), '#d9a04f', { p: [x, h * t, z], ...F }); } } };
export const mosque = k => { const W = '#ffe9d6', S = '#e9c3b4', D = '#8f9fdc', H = '#a8688a'; k.add(box(6, 1.5, 3, .05), W, { p: [0, .75, 0] }).add(box(6.15, .14, 3.15, .03), S, { p: [0, 1.52, 0], ...F }); for (let i = 0; i < 7; i++) arch(k, -2.4 + i * .8, .1, 1.52, .4, .7, H); k.add(box(3.6, .9, 2.4, .04), W, { p: [0, 2, 0] }); for (const e of [-1, 1]) k.add(ball(.8, 26), D, { p: [e * 1.55, 2.2, .1], s: [1, .8, 1] }); k.add(cyl(1.3, 1.35, .55, 30), W, { p: [0, 2.7, 0] }).add(ball(1.32, 32), D, { p: [0, 2.95, 0], s: [1, .82, 1] }).add(cyl(.03, .05, .7, 8), GOLD, { p: [0, 4.3, 0] }); for (let i = -3; i <= 3; i++) k.add(box(.18, .3, .05, .02), '#ffdf8a', { p: [sin(i * .36) * 1.33, 2.7, cos(i * .36) * 1.33], r: [0, i * .36, 0], ...G }); for (const [x, h] of [[-3.3, 5], [3.3, 5], [-2.35, 4.1], [2.35, 4.1]]) { k.add(cyl(.14, .19, h, 14), W, { p: [x, h / 2, -.2] }).add(cone(.2, .95, 14), D, { p: [x, h + .46, -.2] }); for (const t of [.6, .82]) k.add(cyl(.27, .22, .13, 14), S, { p: [x, h * t, -.2], ...F }); } };
export const bigben = k => { const W = '#f3cf98', S = '#d9a86c', H = '#8a6a55', R = '#6f7fb8'; k.add(box(4.6, 1.7, 1.5, .04), W, { p: [2.3, .85, -.2] }); for (let i = 0; i < 6; i++) k.add(box(.3, .95, .05, .02), i % 3 ? '#ffdf8a' : H, { p: [1.05 + i * .66, .9, .57], ...G }).add(cone(.13, .6, 4), S, { p: [1.05 + i * .66, 2, .35], ...F }); k.add(taper(4.6, 1.5, 4.2, .3, .6), R, { p: [2.3, 1.7, -.2] }); k.add(box(1.5, 5, 1.5, .05), W, { p: [0, 2.5, 0] }); for (const x of [-.42, 0, .42]) k.add(box(.12, 3.5, .05, .01), S, { p: [x, 2, .77], ...F }); k.add(box(1.75, 1.5, 1.75, .05), W, { p: [0, 5.1, 0] }).add(box(1.9, .14, 1.9, .03), S, { p: [0, 4.35, 0], ...F }).add(box(1.9, .14, 1.9, .03), S, { p: [0, 5.88, 0], ...F }).add(cyl(.62, .62, .08, 32), GOLD, { p: [0, 5.1, .89], r: UPX, ...F }).add(cyl(.54, .54, .1, 30), WHITE, { p: [0, 5.1, .9], r: UPX, ...G }).add(box(.06, .4, .04, .01), INK, { p: [0, 5.26, .97], ...F }).add(box(.32, .06, .04, .01), INK, { p: [.13, 5.1, .97], ...F }); k.add(taper(1.75, 1.75, .9, .9, .8), R, { p: [0, 5.95, 0] }).add(box(.95, .4, .95, .03), S, { p: [0, 6.92, 0] }).add(cone(.62, 1.4, 4).rotateY(PI / 4), R, { p: [0, 7.8, 0] }).add(ball(.09, 10), GOLD, { p: [0, 8.55, 0], ...F }); };
export const citybridge = k => { const B = '#d98a6a', S = '#b9684f'; k.add(box(9, .3, 1.1, .05), '#8f7fb8', { p: [0, 1.9, 0] }); for (const x of [-2.6, 2.6]) { k.add(box(1.7, 5.4, 1, .05), B, { p: [x, 2.7, 0] }).add(box(1.95, .28, 1.2, .04), S, { p: [x, 5.45, 0] }).add(box(1.9, .2, 1.15, .03), S, { p: [x, 2.1, 0], ...F }); for (const e of [-.4, .4]) arch(k, x + e, 2.25, .52, .42, 1.7, '#6b4f86'); } const Y = x => { const a = Math.abs(x); return a < 2.6 ? 2.35 + 2.95 * (a / 2.6) ** 2 : 5.3 - 3.2 * ((a - 2.6) / 1.9) ** .8; }; for (let i = 0; i < 36; i++) { const a = -4.5 + i * .25, b = a + .25; beam(k, [a, Y(a), .62], [b, Y(b), .62], .07, INK, F); if (i % 2) beam(k, [a, 2.05, .62], [a, Math.max(2.1, Y(a)), .62], .03, INK, F); if (i % 4 === 0) k.add(ball(.09, 8), SUN, { p: [a, Y(a) + .06, .66], ...G }); } };
/* 주황 줄무늬 고양이. 앉은 키 2.9쯤. 꼬리는 따로 흔들 수 있게 나눈다 */
const FUR = '#f5a65b', STRIPE = '#d97b3c', CREAMY = '#fff3e2';
export const cat = k => {
  k.add(ball(.92, 30), FUR, { p: [0, .82, -.12], s: [1, 1, .95] }).add(ball(.66, 26), FUR, { p: [0, 1.5, 0], s: [.96, 1, .86] }).add(ball(.52, 22), CREAMY, { p: [0, 1.12, .44], s: [.86, 1.25, .62], ...F });
  for (const e of [-1, 1]) { k.add(ball(.42, 18), FUR, { p: [e * .62, .42, .2], s: [.8, .95, 1.15] }).add(cyl(.17, .2, .95, 14), FUR, { p: [e * .27, .58, .62] }).add(ball(.23, 16), WHITE, { p: [e * .28, .15, .74], s: [1, .68, 1.2] }); for (const [y, r] of [[.75, .3], [1.12, .05], [1.46, -.15]]) k.add(box(.09, .44, .07, .03), STRIPE, { p: [e * (.86 - (y - .75) * .28), y, .16], r: [0, e * 1.1, e * (1.15 + r)], ...F }); }
  k.add(ball(.82, 34), FUR, { p: [0, 2.32, .1], s: [1.1, .9, .92] });
  for (const e of [-1, 1]) { k.add(cone(.3, .62, 4), FUR, { p: [e * .52, 3.02, .04], r: [0, 0, -e * .26] }).add(cone(.17, .38, 4), '#ffb3a0', { p: [e * .51, 2.99, .19], r: [0, 0, -e * .26], ...F }).add(ball(.15, 16), '#4f9f63', { p: [e * .33, 2.36, .79], s: [1, 1.1, .5], ...F }).add(ball(.1, 14), INK, { p: [e * .33, 2.36, .85], s: [.8, 1.15, .5], ...F }).add(ball(.035, 8), WHITE, { p: [e * .33 + .04, 2.42, .91], ...G }).add(ball(.2, 16), WHITE, { p: [e * .13, 2.1, .83], s: [1, .8, .6], ...F }).add(ball(.12, 12), '#ff9d90', { p: [e * .58, 2.14, .66], s: [1, .65, .4], ...F }); for (const d of [-.05, .06]) k.add(box(.44, .022, .022, .005), WHITE, { p: [e * .6, 2.1 + d, .82], r: [0, e * .35, e * d * 3], ...F }); for (const y of [2.42, 2.2]) k.add(box(.26, .08, .06, .03), STRIPE, { p: [e * .84, y, .28], r: [0, e * 1.15, 0], ...F }); }
  k.add(ball(.075, 12), '#e8735f', { p: [0, 2.2, .95], s: [1.2, .8, .7], ...F }); for (const x of [-.2, 0, .2]) k.add(box(.09, .34 - Math.abs(x) * .5, .06, .03), STRIPE, { p: [x, 2.84, .56], r: [-.75, 0, 0], ...F });
  k.add(torus(.55, .085, TAU, 28), RED, { p: [0, 1.83, .06], r: [PI / 2 - .12, 0, 0], s: [1, .9, 1] }).add(ball(.13, 14), SUN, { p: [0, 1.7, .62] });
};
export const cattail = k => { const c = new THREE.CatmullRomCurve3([[0, 0, 0], [.5, -.06, .15], [.95, .12, .2], [1.12, .55, .12], [1, .95, .05]].map(q => new THREE.Vector3(...q))); k.add(new THREE.TubeGeometry(c, 26, .16, 12), FUR).add(ball(.18, 14), WHITE, { p: [1, .98, .05] }); for (const t of [.3, .5, .7, .86]) { const q = c.getPoint(t), d = c.getTangent(t), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); k.add(cyl(.17, .17, .1, 14), STRIPE, { p: q.toArray(), r: [e.x, e.y, e.z], ...F }); } };
/* 도시마다 받은 스티커가 붙은 여행 가방 */
export const catcase = k => { k.add(box(2.3, 1.6, .8, .16), '#a5523c', { p: [0, .86, 0] }).add(torus(.32, .07, PI, 18), DARK, { p: [0, 1.66, 0], s: [1.2, 1, 1] }); for (const x of [-.8, .8]) k.add(box(.16, 1.64, .84, .04), DARK, { p: [x, .86, 0], ...F }).add(box(.24, .2, .06, .03), GOLD, { p: [x, 1.2, .43], ...F }); [[-.42, 1.2, '#ff8a78'], [.12, 1.24, '#7fdcae'], [.5, .86, '#8fd3f7'], [-.1, .72, SUN], [-.52, .6, '#cdbdf7'], [.38, .42, '#ff9fc0']].forEach(([x, y, c], i) => k.add(cyl(.25, .25, .05, 22), WHITE, { p: [x, y, .42 + i * .004], r: UPX, ...F }).add(cyl(.19, .19, .06, 20), c, { p: [x, y, .425 + i * .004], r: UPX, ...F }).add(i % 2 ? star(.1, .03) : cone(.1, .17, 3), WHITE, { p: [x, y, .47], ...F })); };
/* 도시 쪽을 가리키는 이정표 */
export const worldsign = k => { k.add(cyl(.13, .16, 5.2, 12), '#a5623c', { p: [0, 2.6, 0] }).add(ball(.24, 16), SUN, { p: [0, 5.25, 0] }); [[4.6, 1, '#ff8a78'], [3.9, -1, '#8fd3f7'], [3.2, 1, SUN], [2.5, -1, '#7fdcae']].forEach(([y, e, c], i) => { k.add(box(1.9, .52, .16, .06), c, { p: [e * .5, y, .16], r: [0, 0, e * (i % 2 ? .05 : -.04)] }).add(cyl(.37, .37, .16, 3), c, { p: [e * 1.55, y - e * e * .02, .16], r: [PI / 2, e * PI / 2, 0] }).add(box(1.05, .11, .05, .03), WHITE, { p: [e * .4, y, .27], ...F }); for (const x of [-.12, 0, .12]) k.add(ball(.045, 8), WHITE, { p: [e * 1.22 + x, y + .1 - Math.abs(x) * .3, .27], ...F }); k.add(ball(.085, 10), WHITE, { p: [e * 1.22, y - .06, .27], s: [1.1, .9, .5], ...F }); }); };
/* 진초록 침대열차의 객차. 창 자리는 비워 둔다 */
export const sleeper = (W = 13, xs = []) => k => {
  const T = '#2f7d6d', D = '#246357'; k.add(box(W, 4.5, 2.4, .22), T, { p: [0, 3.05, 0] }).add(box(W + .06, .16, 2.46, .04), GOLD, { p: [0, 1.62, 0], ...F }).add(box(W + .06, .12, 2.46, .04), GOLD, { p: [0, 4.98, 0], ...F });
  for (let i = 0; i < Math.round(W / .5); i++) k.add(box(.05, .58, .05, .01), D, { p: [-W / 2 + .4 + i * .5, 1.24, 1.21], ...F });
  k.add(box(W + .5, .34, 2.9, .15), CREAM, { p: [0, 5.36, 0] }).add(box(W - .5, .3, 2, .14), '#e9d3ae', { p: [0, 5.62, 0] }).add(box(W + .2, .36, 2, .08), '#3b3769', { p: [0, .72, 0] });
  for (const x of xs) { k.add(box(2.36, 3.36, .16, .1), GOLD, { p: [x, 3.3, 1.2] }).add(box(2.5, .16, .42, .05), '#a5623c', { p: [x, 1.7, 1.36] }); }
  for (const e of [-1, 1]) k.add(box(.5, .3, .5, .08), INK, { p: [e * (W / 2 + .2), .8, 0] }).add(ball(.2, 14), SUN, { p: [e * (W / 2 - .3), 4.4, 1.24], s: [1, 1, .6], ...G });
};
