/*
 * 배경 풍경(land.js)에 놓는 입체 소품. 역의 입체 장면과 같은 조각, 재질, 빛, 겉선으로 그려 그림체가 같다.
 * 브라우저가 바로 읽는 파일이 아니다. 여기서 구운 그림이 assets/land/*.webp, 자리표가 assets/land/art.js다.
 * 다시 굽는 방법은 README에 있다.
 */
import * as THREE from 'three';
import { Kit, box, cyl, ball, torus, star, toon, lamp, line, TAU, INK, WHITE, SUN, CORAL, BLUE, LILAC, PURPLE, MINT, PINK, CREAM } from './island.js';
const { PI, sin, cos } = Math, cone = (r, h, n = 18) => new THREE.ConeGeometry(r, h, n);
const LEAF = ['#57c99a', '#6ad6a8'], NIGHT = ['#6f7cc4', '#8490d6'], ICE = ['#4a92d8', '#67aaea'];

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
  k.add(box(2.1, h, 1.3, .1), wall, { p: [0, h / 2, 0] }).add(box(2.34, .26, 1.54, .1), WHITE, { p: [0, h + .08, 0] });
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
const fan = c => k => { k.add(ball(.8, 22), c, { p: [0, .95, 0], s: [1, .92, .9] }); for (const e of [-1, 1]) k.add(ball(.28, 14), c, { p: [e * .5, 1.56, 0] }).add(ball(.1, 10), CORAL, { p: [e * .48, .8, .62], s: [1, .6, .5], edge: false }); k.eyes(0, 1.02, .7, .52, .085); };
const flag = (c, yaw) => k => { const s = new THREE.Shape(); s.moveTo(-.6, 0); s.lineTo(.6, 0); s.lineTo(0, -1.3); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }), c, { r: [.06, yaw, 0] }); };
const balloon = c => k => { k.add(ball(.86, 26), c, { s: [1, 1.18, 1] }).add(cone(.17, .24, 12), c, { p: [0, -1.1, 0] }).add(ball(.15, 12), WHITE, { p: [-.36, .42, .72], s: [.8, 1.4, .4], glow: true, edge: false }); };
const cloud = k => { for (const [x, y, r] of [[-1.55, .1, .68], [-.62, .5, .92], [.55, .62, 1.05], [1.55, .14, .74], [0, -.02, .8]]) k.add(ball(r, 26), WHITE, { p: [x, y, 0], s: [1, 1, .8] }); };
const drift = c => k => k.add(ball(1, 28), c, { s: [2.5, .62, 1.4] }).add(ball(1, 24), c, { p: [1.5, -.05, .3], s: [1.5, .42, 1] });

const PROPS = {
  cloud: [cloud, { ground: false }],
  pine: [pine(LEAF)], 'pine-night': [pine(NIGHT, true)], 'pine-ice': [pine(ICE, true)],
  bush: [bush(LEAF)], 'bush-night': [bush(NIGHT, true)], 'bush-ice': [bush(ICE, true)],
  tree: [k => k.add(cyl(.18, .24, 1.4, 10), '#b9764a', { p: [0, .6, 0] }).add(ball(1.02, 24), LEAF[0], { p: [0, 1.95, 0] }).add(ball(.55, 18), LEAF[1], { p: [-.62, 1.45, .4] })],
  grass: [k => [[-.42, .62, .5], [-.2, .95, .22], [.04, 1.15, -.04], [.28, .85, -.3], [.5, .55, -.55]].forEach(([x, h, r], i) => k.add(cone(.17, h, 10), LEAF[(i + 1) % 2], { p: [x, h / 2 - .05, i % 2 ? .08 : 0], r: [0, 0, r] })), { e: .3, rim: 1.1 }],
  coin: [k => k.add(cyl(.66, .66, .24, 28), SUN, { p: [0, .12, 0] }).add(cyl(.44, .44, .06, 24), '#ffb84d', { p: [0, .24, 0], edge: false }).add(star(.3, .06), SUN, { p: [0, .3, 0], r: [-PI / 2, 0, 0], edge: false }), { e: .5 }],
  isle: [k => { k.add(cone(1.62, 1.9, 24).rotateX(PI), '#e8b27a', { p: [0, -1, 0], glow: true }).add(new THREE.ConeGeometry(1.63, 1.91, 12, 1, true, PI * .6, PI * .8).rotateX(PI), '#c98d5b', { p: [0, -1, 0], glow: true, edge: false }).add(cyl(1.78, 1.66, .34, 28), LEAF[1], { p: [0, 0, 0] }); for (const [x, s] of [[-.6, .5], [.62, .38]]) for (let i = 0; i < 2; i++) k.add(cone(1.1 * s, 1.7 * s, 14), LEAF[i], { p: [x, .3 + (.85 + i * .85) * s, 0] }); }, { ground: false }],
  peak: [k => { const side = (r, h, c, y) => k.add(new THREE.ConeGeometry(r * 1.004, h * 1.004, 16, 1, true, .3, 1.7), c, { p: [0, y, 0], glow: true, edge: false }); k.add(cone(5.2, 6, 40), '#8fc0f0', { p: [0, -3, 0], glow: true }); side(5.2, 6, '#6ea5e2', -3); k.add(cone(1.4, 1.6, 40), WHITE, { p: [0, -.78, 0], glow: true }); side(1.4, 1.6, '#d3e2fa', -.78); }, { ground: false, unit: 100, res: 1.2, rim: 3.4 }],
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
  frame: [k => {
    k.add(box(3.25, 3.75, .3, .16), '#d99a63', { p: [1.62, -1.87, 0] }).add(box(2.6, 3.1, .1, .06), WHITE, { p: [1.62, -1.87, .14], edge: false });
    k.add(ball(.82, 24), MINT, { p: [1.62, -2.15, .2], s: [1, .8, .35] }); for (const e of [-1, 1]) k.add(ball(.28, 14), MINT, { p: [1.62 + e * .46, -1.55, .24], s: [1, 1, .5] }).add(ball(.09, 10), INK, { p: [1.62 + e * .46, -1.52, .42], edge: false }); k.add(torus(.17, .035, PI), INK, { p: [1.62, -2.08, .52], r: [0, 0, PI], edge: false });
  }, { ground: false, e: .06 }],
  sash: [k => { k.add(box(5.75, .4, .3, .12), WHITE, { p: [2.87, -.2, 0] }).add(box(5.75, .4, .3, .12), WHITE, { p: [2.87, -4.05, 0] }); for (const x of [.2, 5.55]) k.add(box(.4, 4.2, .3, .12), WHITE, { p: [x, -2.12, 0] }); k.add(box(.26, 3.7, .2, .06), WHITE, { p: [2.87, -2.12, 0] }).add(box(5.2, .26, .2, .06), WHITE, { p: [2.87, -2.12, 0] }).add(box(6.4, .36, .8, .1), '#d99a63', { p: [2.87, -4.42, .1] }); }, { ground: false, e: .06 }],
  rug: [k => k.add(cyl(8.6, 8.6, .22, 60), '#b7a4ee', { p: [0, .1, 0] }).add(cyl(7.6, 7.6, .04, 60), '#dfd4fb', { p: [0, .22, 0], edge: false }).add(cyl(6.9, 6.9, .04, 60), LILAC, { p: [0, .24, 0], edge: false }), { e: .16, res: 1.4 }],
  'drift-night': [drift('#e6eafc'), { ground: false, e: .3 }], 'drift-ice': [drift('#f6fbff'), { ground: false, e: .3 }],
};
for (const [n, c] of Object.entries({ mint: '#a5e6c9', green: '#83dcb5', lilac: '#b9a8f2', night: '#5f69a6' })) PROPS[`hill-${n}`] = [mound(c), { ground: false, res: 1.2 }];
['#ff8a78', SUN, BLUE].forEach((c, i) => { PROPS[`car${i}`] = [car(c), { yaw: -.22, e: .2 }]; });
['#5a5299', '#4d4789', '#403b78'].forEach((c, i) => { PROPS[`seat${i}`] = [seat(c), { ground: false }]; });
['#83dcb5', '#e8b27a', '#ffb3c7', '#8fd3f7'].forEach((c, i) => { PROPS[`fan${i}`] = [fan(c), { ground: false }]; });
[WHITE, SUN, '#7fdcae', '#8fc4ff'].forEach((c, i) => { PROPS[`flag${i}`] = [flag(c, i % 2 ? .45 : -.35), { ground: false, e: 0 }]; PROPS[`balloon${i}`] = [balloon(c), { ground: false, e: 0 }]; });
for (const [set, list, pane] of [['market', ['#ffc46b', '#ffb27a', '#ffdb8a'], CREAM], ['city', ['#7fd3c4', '#8fd3f7', '#b9b0f0'], '#f1fffa'], ['street', ['#ffb59a', '#ffc98f', '#f79aa8'], '#fff0dc']])
  list.forEach((c, i) => [3, 4.5, 6].forEach((h, j) => { PROPS[`${set}${i}${j}`] = [k => { house(c, h)(k); windows(h, pane)(k); }, { yaw: -.42, ground: false }]; }));
[3, 4.5, 6].forEach((h, j) => { PROPS[`lit${j}`] = [windows(h, SUN, true), { yaw: -.42, ground: false }]; });

/* 소품마다 한 장씩 굽는다. { 이름: [webp, [x, y, w, h]] } */
export async function bake(only) {
  const canvas = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; const out = {};
  for (const [name, [make, { ground = true, e = .2, yaw = 0, unit = 40, res = 2, rim = 2.6 } = {}]] of Object.entries(PROPS)) {
    if (only && !only.includes(name)) continue;
    const scene = new THREE.Scene(), k = new Kit(); make(k); const g = k.build(); g.rotation.y = yaw; scene.add(g);
    const sun = new THREE.DirectionalLight('#ffffff', 2.5), sky = new THREE.HemisphereLight('#ffffff', '#e4e2ff', 1); sun.position.set(-12, 24, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04;
    g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), R = b.getSize(new THREE.Vector3()).length() / 2 + 1.5, mid = b.getCenter(new THREE.Vector3());
    sun.position.add(mid); sun.target.position.copy(mid); Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 70 }); scene.add(sun, sun.target, sky);
    if (ground) { const p = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-PI / 2), new THREE.ShadowMaterial({ color: INK, opacity: .24 })); p.receiveShadow = true; scene.add(p); }
    /* 원근 없이, 살짝 위에서 본다. 자리표를 내기 쉽게 (0, 0)이 그림 한가운데다 */
    const half = (Math.max(Math.abs(b.min.x), Math.abs(b.max.x), Math.abs(b.min.y), Math.abs(b.max.y)) + 2.6), size = Math.min(4000, Math.ceil(half * 2 * unit * res)), D = 60;
    const cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 200); cam.position.set(0, sin(e) * D, cos(e) * D); cam.lookAt(0, 0, 0);
    line.uniforms.w.value = rim / unit / D; renderer.setSize(size, size, false); renderer.setClearColor(0, 0); renderer.render(scene, cam);
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(canvas, 0, 0);
    const px = x.getImageData(0, 0, size, size).data; let l = size, t = size, r = 0, d = 0; for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) if (px[(j * size + i) * 4 + 3] > 6) { if (i < l) l = i; if (i > r) r = i; if (j < t) t = j; if (j > d) d = j; }
    l = Math.max(0, l - 2); t = Math.max(0, t - 2); const w = r - l + 3, h = d - t + 3, o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(c, -l, -t);
    const s = half * 2 * unit / size, f = v => +(v * s).toFixed(1); out[name] = [o.toDataURL('image/webp', .9), [f(l - size / 2), f(t - size / 2), f(w), f(h)]];
    g.traverse(m => m.geometry?.dispose());
  }
  renderer.dispose(); return out;
}
