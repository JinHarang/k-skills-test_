/*
 * 역마다의 입체 장면. 섬과 같은 조각(island.js)으로 만든다.
 * 장면은 화면에 보일 때만 그리고, 그림판 하나를 돌려 쓴다. 역이 늘어도 WebGL 화면은 섬과 이것 둘뿐이다.
 * 새 장면: SCENES에 이름을 더하고 index.html의 구역에 data-scene="이름"을 적는다.
 * 전용 장면이 없으면 frames가 그 구역의 그림을 겹치지 않게 세워 준다.
 */
import * as THREE from 'three';
import { giwa, snowed, settled, seasoned, festive, garland, mark, chorong, bolbal, busseat, strap, bell, DOLLS, eiffel, eiffelHalf, pinkballoon, haus, blossom, parislamp, bateau, cat, cattail, catcase, sleeper } from './places.js';
import { gallery, HANG, bench, rope, marble } from './museum.js';
import { magpie } from './themes.js';
import { onScreen, Kit, box, cyl, ball, torus, gable, star, tree, frog, lamp, line, clamp, hash, TAU,
  INK, WHITE, GRASS, SUN, CORAL, RED, BLUE, LILAC, PURPLE, MINT, PINK, EARTH, CREAM } from './island.js';

const { sin, cos, PI, abs, exp, min, max } = Math;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const WHITE_C = new THREE.Color('#fff');
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ── 장면 도구 ── */
function kit(parent, make, p = [0, 0, 0]) { const k = new Kit(); make(k); const g = k.build(); g.position.set(...p); parent.add(g); return g; }
/* 땅 조각. 장면마다 같은 받침 위에 선다 */
const plinth = (k, w, d, top = GRASS, side = EARTH) => k.add(box(w, .5, d, .2), top, { p: [0, -.25, 0] }).add(box(w - .3, .7, d - .3, .2), side, { p: [0, -.72, 0] });
/* 누르면 통 튀는 물건 */
function hopper(g, y = g.position.y) {
  let age = 9;
  return { g, hop() { age = 0; }, tick(dt) { age += dt; const h = age < .55 ? sin(age / .55 * PI) * .75 : 0, q = age < 1.3 ? exp(-age * 4) * sin(age * 16) : 0; g.position.y = y + h; g.scale.set(1 - q * .12, 1 + q * .2, 1 - q * .12); return h; } };
}
/* 겉선이 있는 판에 그림이나 영상을 붙인다 */
function panel(parent, map, w, h, { color = WHITE, rim = .12, deep = .14 } = {}) {
  const g = new THREE.Group(); g.add(new Kit().add(box(w + rim * 2, h + rim * 2, deep, .12), color).build());
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map })); face.position.z = deep / 2 + .012; g.add(face); parent.add(g);
  return { g, face };
}
function snowfall(parent, n, w, h, d) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 7, 5), new THREE.MeshBasicMaterial({ color: '#fff' }), n), m = new THREE.Matrix4(); mesh.frustumCulled = false; parent.add(mesh);
  return t => {
    for (let i = 0; i < n; i++) { const a = hash(i), b = hash(i + 90), c = hash(i + 300), y = h - ((t * (.5 + a * .5) + b * h) % h); m.makeScale(.6 + c, .6 + c, .6 + c).setPosition((a - .5) * w + sin(t * .7 + i) * .25, y, (c - .5) * d); mesh.setMatrixAt(i, m); }
    mesh.instanceMatrix.needsUpdate = true;
  };
}
/* 누른 자리에서 터지는 색종이 */
function confetti(parent, colors = [RED, SUN, BLUE, PINK, LILAC, WHITE]) {
  const N = 26, mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .13, .03), new THREE.MeshBasicMaterial(), N), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) mesh.setColorAt(i, new THREE.Color(colors[i % colors.length])); mesh.visible = false; mesh.frustumCulled = false; parent.add(mesh);
  let age = 9; const at = V(0, 0, 0);
  return { fire(p) { at.copy(p); age = 0; }, tick(dt) {
    age += dt; mesh.visible = age < 1.3; if (!mesh.visible) return;
    for (let i = 0; i < N; i++) { const a = i / N * TAU, v = 1.4 + hash(i) * 1.6; e.set(age * 7 + i, age * 5, i); m.compose(V(at.x + cos(a) * v * age * .8, at.y + (2.2 + hash(i + 7) * 2) * age - 3.4 * age * age, at.z + sin(a) * v * age * .6), q.setFromEuler(e), V(1, 1, 1).multiplyScalar(1 - ease((age - .8) / .5))); mesh.setMatrixAt(i, m); }
    mesh.instanceMatrix.needsUpdate = true;
  } };
}

/* ── 장면. 받는 것: root(무대), hit(물체, 동작), tex(그림), clip(움직이는 미리보기), images, play(영상 열기), calm ── */
const SCENES = {
  /* 막대가 오르내린다. 오르면 빨갛게 웃고 내리면 파랗게 시무룩해진다 */
  stock({ root, hit, calm }) {
    kit(root, k => {
      plinth(k, 9, 3.4, '#ffb84d', '#f08a5d');
      k.add(box(8.3, 4.9, .2, .16), WHITE, { p: [0, 2.6, -1.15] });
      for (let i = 0; i < 5; i++) k.add(box(7.7, .035, .03, .01), '#cfd8ee', { p: [0, .85 + i * .9, -1.03], edge: false });
      for (let i = 0; i < 7; i++) k.add(box(.035, 4.3, .03, .01), '#e4e9f6', { p: [-3.6 + i * 1.2, 2.6, -1.035], edge: false });
      for (const [x, n] of [[-3.95, 3], [3.95, 5]]) for (let i = 0; i < n; i++) k.add(cyl(.32, .32, .14, 20), SUN, { p: [x + (i % 2) * .05, .08 + i * .15, 1.15] });
    });
    const sunny = kit(root, k => k.add(ball(.55, 22), CORAL).eyes(0, .06, .54, .3, .055), [3.55, 5.35, -1]);
    const cloud = kit(root, k => { for (const [x, y, r] of [[-.6, 0, .4], [0, .18, .56], [.62, 0, .42]]) k.add(ball(r, 16), WHITE, { p: [x, y, 0] }); }, [2.75, 5.05, -.5]);
    const N = 6, price = i => 2.5 + .95 * sin(i * .9) + .62 * sin(i * .41 + 1) + .34 * sin(i * 2.1), bars = [];
    for (let i = 0; i < N; i++) {
      const g = new THREE.Group(), skin = [[RED, 1], [BLUE, -1]].map(([c, mood]) => {
        const body = kit(g, k => k.add(box(.86, 1, .8, .2), c)), face = kit(g, k => {
          for (const e of [-1, 1]) k.add(ball(.065, 10), INK, { p: [e * .18, .05, .42], edge: false }).add(ball(.075, 8), mood > 0 ? '#ffc2b8' : '#a9cffb', { p: [e * .3, -.09, .38], s: [1, .6, .5], edge: false });
          k.add(torus(.08, .024, PI, 12), INK, { p: [0, mood > 0 ? -.04 : -.13, .42], r: [0, 0, mood > 0 ? PI : 0], edge: false });
        }); return { body, face };
      });
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 8), new THREE.MeshBasicMaterial({ color: INK })); g.add(wick);
      g.position.set(-3 + i * 1.2, 0, 0); root.add(g); const b = { g, skin, wick, kick: 0, v: 0, lo: 2, hi: 3 }; bars.push(b);
      hit(g, () => { b.v = 5; }, [1.1, 4.6, 1.2], [0, 2.3, 0]);
    }
    return { cam: { w: 9.5, h: 7.4, y: 2.45, e: .2 }, tick(dt, t) {
      bars.forEach((b, i) => {
        const s = (calm ? 3 : t) * .55 + i * 1.7, open = price(s), close = price(s + 1.9);
        b.v += (-b.kick * 60 - b.v * 5) * dt; b.kick += b.v * dt;
        const lo = min(open, close), hi = max(open, close), h = max(.86, (hi - lo) * 1.25), mid = (lo + hi) / 2 + b.kick, up = close >= open;
        b.skin.forEach((k, n) => { const on = up === !n; k.body.visible = k.face.visible = on; k.body.position.y = mid; k.body.scale.set(1, h, 1); k.face.position.y = mid + max(0, h / 2 - .42); });
        b.wick.position.y = mid; b.wick.scale.y = h + .75 + .3 * sin(s * 1.3);
      });
      sunny.rotation.z = sin(t * .8) * .12; cloud.position.x = 2.75 + sin(t * .4) * .3;
    } };
  },

  /* 막이 열린 극장. 화면을 누르면 막이 닫혔다 열리며 다음 질문이 나오고, 팝콘은 튄다 */
  cinema({ root, hit, calm, sign }) {
    kit(root, k => {
      plinth(k, 9.8, 5, '#8f86dd', '#5a5299');
      k.add(box(8.8, 5.3, .3, .12), '#453f8c', { p: [0, 2.7, -1.75] }).add(box(5.9, 3.5, .16, .12), INK, { p: [0, 2.75, -1.55] }).add(box(5.6, 3.2, .06, .04), '#fff3cf', { p: [0, 2.75, -1.46], glow: true, edge: false });
      k.add(box(8.6, .5, 1.1, .12), '#c98a5e', { p: [0, .25, -1.1] }); for (let i = 0; i < 11; i++) k.add(ball(.09, 10), SUN, { p: [-4 + i * .8, .3, -.52], glow: true });
      for (const e of [-1, 1]) k.add(cyl(.28, .32, 5, 18), SUN, { p: [e * 4.45, 2.5, -1.2] }).add(ball(.4, 16), SUN, { p: [e * 4.45, 5.2, -1.2] });
      k.add(box(9, .62, .7, .14), '#e2455a', { p: [0, 5.05, -.95] }); for (let i = 0; i < 11; i++) k.add(ball(.45, 14), i % 2 ? '#e2455a' : '#ff7484', { p: [-4 + i * .8, 4.76, -.85], s: [1, .8, .5] });
      k.add(box(3.6, .95, .3, .16), '#6d64c0', { p: [0, 5.72, -.8] });
    });
    const name = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .8), new THREE.MeshBasicMaterial({ map: sign('영사실', 512, 128, '#ffd75e'), transparent: true })); name.position.set(0, 5.72, -.63); root.add(name);
    const asks = ['뭐 볼까?', '웃긴 영화?', '무서운 영화?', '혼자 볼까?', '가족과 함께?'].map(t => sign(t, 1024, 512, INK, 176)), words = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshBasicMaterial({ map: asks[0], transparent: true })); words.position.set(0, 2.75, -1.41); root.add(words);
    const drapes = [-1, 1].map(e => { const g = kit(root, k => { for (let i = 0; i < 8; i++) k.add(cyl(.3, .34, 4.1, 14), i % 2 ? '#e2455a' : '#ff7484', { p: [-e * (.28 + i * .52), 2.55, -1.02 + (i % 2) * .1] }); }); g.position.x = e * 4.15; return g; });
    const fans = [k => frog(k, 0, 0, 0, 1.05), k => k.add(star(.62, .26), '#ffc2d4', { p: [0, .6, 0] }).eyes(0, .64, .2, .28, .055), k => { k.add(ball(.5), '#ffcf9c', { p: [0, .45, 0], s: [1.1, .9, 1] }); for (const e of [-1, 1]) k.add(ball(.16), '#ffcf9c', { p: [e * .33, .9, 0] }); k.eyes(0, .55, .49, .32, .055); }].map((make, i) => {
      const x = -2.5 + i * 2.5; kit(root, k => { k.add(box(1.5, .5, 1, .18), '#e2455a', { p: [x, .38, .95] }).add(box(1.5, .85, .28, .14), '#e2455a', { p: [x, .62, 1.5] }); for (const e of [-1, 1]) k.add(box(.2, .75, 1.1, .08), PURPLE, { p: [x + e * .8, .48, 1.05] }); });
      const h = hopper(kit(root, make, [x, .62, .95])); h.g.rotation.y = PI; hit(h.g, () => { h.hop(); h.peek = 1.6; }, [1.4, 1.5, 1.2], [0, .6, 0]); h.peek = 0; return h;
    });
    const pop = kit(root, k => { for (let i = 0; i < 8; i++) k.add(cyl(.42, .3, .9, 8), WHITE, { p: [0, .45, 0], edge: !i }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.add(box(.17, .86, .05, .02), RED, { p: [sin(a) * .345, .45, cos(a) * .345], r: [.13, a, 0], edge: false }); } for (let i = 0; i < 11; i++) k.add(ball(.16, 9), i % 3 ? '#fff3cf' : SUN, { p: [cos(i * 2.4) * .06 * (i % 6), .93 + (i % 3) * .1, sin(i * 2.4) * .06 * (i % 6)] }); }, [4.2, 0, 1.6]), corn = hopper(pop), burst = confetti(root, ['#fff3cf', WHITE, SUN]);
    hit(pop, () => { corn.hop(); burst.fire(V(4.2, 1.2, 1.6)); fans.forEach(h => h.hop()); }, [1.1, 1.6, 1.1], [0, .7, 0]);
    let c = 1.2, n = 0, turned = false; const next = () => { if (c > 1.7) { c = 0; turned = false; } }; const area = new THREE.Group(); area.position.set(0, 2.75, -1); root.add(area); hit(area, next, [6, 3.4, .2]);
    return { cam: { w: 10.4, h: 8.3, y: 2.65, e: .2 }, light: ['#fff1d6', 2.3, '#d8d2ff', 1.1], tick(dt, t) {
      c += dt; if (!calm && c > 6) next(); const shut = c < .8 ? ease(c / .7) : 1 - ease((c - .95) / .75); if (c > .8 && !turned && c < 1.1) { turned = true; words.material.map = asks[++n % asks.length]; }
      drapes.forEach(g => { g.scale.x = .3 + shut * .72; }); burst.tick(dt); corn.tick(dt);
      fans.forEach((h, i) => { h.tick(dt); h.peek -= dt; h.g.rotation.y += ((h.peek > 0 ? TAU : PI + sin(t * .7 + i * 2) * .3) - h.g.rotation.y) * min(1, dt * 6); });
    } };
  },

  /* 5시부터 24시까지. 전철이 지나가는 시각의 막대가 솟는다 */
  subway({ root, hit, calm, section }) {
    const UP = [15, 33, 90, 109, 63, 43, 43, 46, 48, 50, 59, 72, 105, 133, 66, 51, 47, 37, 16, 4], DOWN = [4, 24, 64, 150, 93, 53, 46, 46, 50, 47, 52, 60, 79, 117, 82, 48, 42, 38, 22, 9], X = i => -4.28 + i * .45;
    kit(root, k => {
      plinth(k, 9.8, 4.2, '#7fdcae', '#e0f5ea');
      k.add(box(9.8, .06, .72, .02), WHITE, { p: [0, .03, 1.35] }); for (const z of [1.18, 1.52]) k.add(box(9.8, .07, .07, .02), INK, { p: [0, .07, z], edge: false });
      for (let i = 0; i < 20; i++) k.add(box(.09, .04, .6, .01), INK, { p: [X(i), .05, 1.35], edge: false });
    });
    const bars = [[DOWN, WHITE, -1.25], [UP, INK, -.1]].map(([list, c, z]) => list.map((n, i) => {
      const peak = n === max(...list), g = kit(root, k => { k.add(box(.36, 1, .5, .08), peak ? RED : c === INK ? '#4b4690' : c, { p: [0, .5, 0] }); }); g.position.set(X(i), 0, z); g.userData.h = n / 40; g.userData.q = 0; return g;
    }));
    const train = kit(root, k => {
      for (const x of [-1.1, 0]) { k.add(box(1.02, .62, .62, .15), GRASS, { p: [x, .56, 0] }).add(box(1.04, .2, .65, .08), SUN, { p: [x, .35, 0] }); for (const d of [-.27, .05, .3]) k.add(box(.2, .22, .04, .04), CREAM, { p: [x + d - .03, .64, .31], edge: false }); }
      k.add(box(.08, .34, .46, .08), WHITE, { p: [.5, .62, 0] }); for (const z of [-.1, .1]) k.add(ball(.045, 8), INK, { p: [.55, .65, z], edge: false });
    });
    /* 시각을 고르는 막대. 가장 붐비는 두 시각 말고는 그래프 높이에서 어림한 값이다 */
    const range = section.querySelector('.hour'), out = section.querySelector('.hour-out'); let picked = false, now = -1, x = 0;
    const man = (n, exact) => exact || `약 ${Math.round(n * .4483)}만 명`;
    function show(i) { if (i === now) return; now = i; if (!picked && range) range.value = i + 5; if (out) out.textContent = `${i + 5}시: ${man(UP[i], i === 13 && '59만 6,296명')} 타고, ${man(DOWN[i], i === 3 && '67만 4,250명')} 내려요`; }
    range?.addEventListener('input', () => { picked = true; now = -1; show(range.value - 5); });
    const pick = i => { picked = true; if (range) range.value = i + 5; now = -1; show(i); };
    for (let i = 0; i < 20; i++) hit(bars[1][i], () => pick(i), [.45, 4, 2.4], [0, 2, -.4], true);
    show(3); x = 3;
    return { cam: { w: 10.4, h: 7.6, y: 1.45, e: .36 }, tick(dt, t) {
      if (picked) x += (range.value - 5 - x) * min(1, dt * 6); else if (!calm) { x = (x + dt * 1.1) % 20.5; show(min(19, Math.round(x))); }
      train.position.set(X(x) + .1, 0, 1.35);
      for (const row of bars) row.forEach((g, i) => { const d = g.userData, q = exp(-((x - i) ** 2) * 1.4); d.q += (q - d.q) * min(1, dt * 9); g.scale.set(1 + d.q * .16, d.h * (1 + d.q * .1) + .04 + d.q * .1, 1 + d.q * .16); });
    } };
  },

  /* 카드를 태운 회전목마. 카드는 봉을 타고 오르내리고, 어디에 있어도 앞을 본다. 누르면 그 카드가 앞으로 온다 */
  cards({ root, hit, tex, images, calm }) {
    const R = 2.5, N = max(1, images.length), turn = TAU / N, n = 16, round = (m, f) => { for (let i = 0; i < m; i++) f(i, i / m * TAU); };
    kit(root, k => {
      k.add(cyl(3.75, 3.85, .5, 56), PURPLE, { p: [0, -.25, 0] }).add(cyl(3.6, 3.6, .12, 56), LILAC, { p: [0, .05, 0] });
      round(20, (i, a) => k.add(ball(.11, 10), i % 2 ? SUN : WHITE, { p: [sin(a) * 3.8, -.22, cos(a) * 3.8] }));
    });
    kit(root, k => k.add(cyl(.09, .09, .5, 12), SUN, { p: [0, 5.6, 0] }).add(ball(.2, 14), CORAL, { p: [0, 5.55, 0] }).add(star(.42, .16), SUN, { p: [0, 6.1, 0] }));   // 꼭대기 별은 돌지 않고 앞을 본다
    const spin = new THREE.Group(); root.add(spin);
    kit(spin, k => {
      round(n, i => k.add(new THREE.CylinderGeometry(3.4, 3.4, .1, 3, 1, false, i / n * TAU, TAU / n), i % 2 ? CREAM : WHITE, { p: [0, .13, 0], edge: false }));
      k.add(cyl(.95, 1.05, .4, 32), PURPLE, { p: [0, .36, 0] }).add(cyl(.72, .72, 3.3, 32), CREAM, { p: [0, 2.1, 0] }).add(cyl(1.1, .8, .5, 32), PURPLE, { p: [0, 3.75, 0] });
      round(8, (i, a) => k.add(box(.2, 2.7, .06, .03), PINK, { p: [sin(a) * .71, 2.05, cos(a) * .71], r: [0, a, 0], edge: false }));
      round(N, (i, a) => { const x = sin(a) * R, z = cos(a) * R; k.add(cyl(.065, .065, 4, 12), SUN, { p: [x, 2.15, z] }).add(cyl(.2, .24, .12, 16), SUN, { p: [x, .23, z] }); });
    });
    const roof = kit(spin, k => {
      k.add(new THREE.ConeGeometry(3.6, 1.3, 48), RED, { p: [0, 4.94, 0], s: .994 });
      round(n, (i, a) => { const c = i % 2 ? WHITE : RED; k.add(new THREE.ConeGeometry(3.6, 1.3, 4, 1, true, a, TAU / n), c, { p: [0, 4.95, 0], edge: false }); for (const d of [.25, .75]) { const b = a + d * TAU / n; k.add(ball(.37, 14), c, { p: [sin(b) * 3.55, 4, cos(b) * 3.55], r: [0, b, 0], s: [1, .82, .16] }); } });
      k.add(cyl(3.68, 3.68, .26, 56), SUN, { p: [0, 4.22, 0] });
    });
    roof.traverse(o => { o.castShadow = false; });   // 지붕 그늘이 카드와 바닥을 덮지 않게
    let a = 0, to = 0, free = 0;
    const cards = images.map((im, i) => {
      const g = new THREE.Group(), p = panel(g, tex(im), 1.8, 2.25, { rim: .08, color: SUN }); p.g.position.z = .16; p.g.traverse(o => { o.castShadow = false; }); g.position.set(sin(i * turn) * R, 2.05, cos(i * turn) * R); spin.add(g);
      hit(g, () => { to = -i * turn + Math.round((a + i * turn) / TAU) * TAU; free = 6; }, [2, 2.45, .3], [0, 0, .16]); return g;
    });
    return { cam: { w: 8.6, h: 8.7, y: 2.38, e: .17 }, tick(dt, t) {
      free -= dt; if (free < 0 && !calm) { to = Math.round(to / turn) * turn - turn; free = 3.4; }
      a += (to - a) * min(1, dt * 3.2); spin.rotation.y = a;
      cards.forEach((g, i) => { g.position.y = 2.05 + sin(t * 1.2 + i * 2.4) * .12; g.rotation.y = sin(a + i * turn) * .42 - a; });
    } };
  },

  /* 블로그 글 한 장이 날아오고 연필이 기사를 쓴다 */
  article({ root, hit, calm }) {
    const page = new THREE.Group();
    kit(root, k => {
      plinth(k, 9, 4, '#ffcf9c', '#e0a878');
      k.add(cyl(.42, .36, .95, 20), BLUE, { p: [3.65, .48, .5] }); for (const [x, z, c, r] of [[-.12, 0, RED, .14], [.14, .06, SUN, -.16], [0, -.12, PINK, .02]]) k.add(cyl(.08, .08, 1.3, 8), c, { p: [3.65 + x, 1.15, .5 + z], r: [0, 0, r] });
      k.add(box(1.7, .22, 1.2, .05), PURPLE, { p: [-3.3, .11, 1] }).add(box(1.5, .2, 1.1, .05), MINT, { p: [-3.25, .32, 1], r: [0, .12, 0] }); frog(k, -3.25, .42, 1, .8);
    });
    kit(page, k => { k.add(box(3.7, 4.5, .1, .06), SUN, { p: [.24, 2.32, -.14], r: [0, 0, -.05] }).add(box(3.7, 4.5, .12, .06), WHITE, { p: [0, 2.35, 0] }); }); page.rotation.x = -.14; page.position.set(.35, 0, -.5); root.add(page);
    const strip = (w, h, y, c, x = -1.5) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .03).translate(w / 2, 0, 0), new THREE.MeshBasicMaterial({ color: c })); g.add(m); g.position.set(x, y, .08); page.add(g); return { g, w, y }; };
    const rows = [strip(3, .26, 4.15, INK), strip(2.1, .26, 3.78, INK), ...[1.5, 1.22, .94, .66].map((y, i) => strip(i === 3 ? 1.7 : 3, .11, y, '#7a78a3'))];
    const photos = [['#a9defa', GRASS], ['#ffd3dd', PURPLE], [CREAM, CORAL]].map(([bg, hill]) => { const g = kit(page, k => { k.add(box(3, 1.55, .05, .04), bg, { p: [0, 2.65, .07] }).add(new THREE.ConeGeometry(.72, .95, 3).rotateY(PI / 6), hill, { p: [-.45, 2.38, .1], s: [1.1, 1, .06], edge: false }).add(new THREE.ConeGeometry(.55, .7, 3).rotateY(PI / 6), hill, { p: [.55, 2.25, .11], s: [1.1, 1, .06], edge: false }).add(cyl(.2, .2, .03, 18), SUN, { p: [1.05, 3.08, .11], r: [PI / 2, 0, 0], edge: false }); }); return g; });
    const pencil = kit(page, k => { const r = [0, 0, -.62], at = d => [sin(.62) * d, cos(.62) * d, .22 + d * .1]; k.add(new THREE.ConeGeometry(.2, .42, 6).rotateX(PI), CREAM, { p: at(.21), r }).add(new THREE.ConeGeometry(.08, .16, 6).rotateX(PI), INK, { p: at(.08), r, edge: false }).add(cyl(.2, .2, 1.5, 6), CORAL, { p: at(1.17), r, flat: true }).add(cyl(.21, .21, .14, 12), WHITE, { p: at(1.99), r }).add(cyl(.19, .2, .24, 12), PINK, { p: at(2.18), r }); });
    const posts = [0, 1, 2].map(i => kit(root, k => k.add(box(1.25, 1.5, .1, .07), [BLUE, PINK, GRASS][i]).add(box(.85, .14, .04, .02), WHITE, { p: [0, .45, .06], edge: false }).add(box(.85, .5, .04, .02), WHITE, { p: [0, -.05, .06], edge: false })));
    let c = calm ? 8 : 0, n = 0; hit(page, () => { c = 0; n++; }, [3.9, 4.8, .6], [0, 2.4, 0]);
    return { cam: { w: 9.8, h: 7.4, y: 2.1, e: .2 }, tick(dt, t) {
      if (!calm) { c += dt; if (c > 10) { c = 0; n++; } }
      const fly = ease(c / 1.1);
      posts.forEach((g, i) => { const k = (i - n % 3 + 3) % 3, f = k ? 0 : fly; g.position.set(-3.55 + (3.9) * f, 2.35 + k * .55 + sin(t + i) * .06 + sin(f * PI) * 1.2, -.75 - k * .28 + f * .55); g.rotation.set(0, .28 * (1 - f), .1 * (1 - f) - f * .3); const left = k ? 1 : 1 - ease((c - .8) / .4); g.visible = left > .03; g.scale.setScalar(max(.03, left)); });
      photos.forEach((g, i) => { const s = i === n % 3 ? ease((c - 1) / .5) : 0; g.visible = s > .01; g.scale.setScalar(max(.01, s)); g.position.y = 2.65 * (1 - s); });
      let tx = 1.9, ty = .3;
      rows.forEach((r, i) => { const p = clamp((c - 1.6 - i * .85) / .78); r.g.scale.x = max(.001, p); if (p > 0 && p < 1) { tx = -1.5 + r.w * p; ty = r.y + sin(c * 34) * .05; } });
      pencil.position.x += (tx - pencil.position.x) * min(1, dt * 14); pencil.position.y += (ty - pencil.position.y) * min(1, dt * 14);
    } };
  },

  /* 문을 연 캐릭터샵. 누르면 뛰어오르고 색종이가 터진다 */
  shop({ root, hit, calm, sign }) {
    kit(root, k => {
      plinth(k, 9.2, 4.2, '#ffe9b8', '#ffcf9c');
      k.add(box(7.2, 4.3, .3, .1), '#ffd3dd', { p: [0, 2.15, -1.6] }); for (const e of [-1, 1]) k.add(box(.3, 4.3, 2, .1), WHITE, { p: [e * 3.55, 2.15, -.7] });
      for (const y of [2.55]) k.add(box(6.6, .14, .8, .05), '#e0a878', { p: [0, y, -1.15] });
      [[-2.6, LILAC], [-1.75, SUN], [1.8, MINT], [2.65, BLUE]].forEach(([x, c], i) => k.add(box(.62, .6, .55, .06), c, { p: [x, 2.93, -1.1] }).add(box(.13, .62, .57, .02), WHITE, { p: [x, 2.93, -1.1], edge: false })); k.add(star(.36, .14), PINK, { p: [-.75, 3.05, -1.1] }); k.add(torus(.26, .1), CORAL, { p: [.2, 2.96, -1.1] }); k.add(ball(.32), GRASS, { p: [1, 2.94, -1.1] });
      k.add(box(6.8, 1.05, 1, .12), WHITE, { p: [0, .52, .2] }).add(box(6.8, .16, 1.15, .06), CORAL, { p: [0, 1.1, .2] });
      for (let i = 0; i < 10; i++) { k.add(box(.76, .14, 1.5, .06), i % 2 ? WHITE : RED, { p: [-3.42 + i * .76, 4.08, -.05], r: [.42, 0, 0] }); k.add(ball(.36, 12), i % 2 ? WHITE : RED, { p: [-3.42 + i * .76, 3.74, .64], s: [1, .62, .35] }); }
      k.add(box(3.5, 1, .22, .16), INK, { p: [0, 5, -.5] }); /* 바닥에는 나무 대신 쇼핑백과 선물 상자 */ for (const [x, c, d] of [[-4.05, PINK, WHITE], [4.05, MINT, SUN]]) k.add(box(.9, 1.05, .5, .06), c, { p: [x, .53, 1.35] }).add(torus(.22, .04, PI, 14), WHITE, { p: [x, 1.05, 1.35] }).add(star(.22, .05), WHITE, { p: [x, .56, 1.62], edge: false }).add(box(.55, .45, .5, .05), d, { p: [x + (x < 0 ? .1 : -.1), .23, 1.95] }).add(box(.12, .47, .52, .02), CORAL, { p: [x + (x < 0 ? .1 : -.1), .23, 1.95], edge: false });
    });
    const name = new THREE.Mesh(new THREE.PlaneGeometry(3.2, .8), new THREE.MeshBasicMaterial({ map: sign('HSYH', 512, 128, '#ffd75e'), transparent: true })); name.position.set(0, 5, -.38); root.add(name);
    const burst = confetti(root), friends = DOLLS.map((make, i) => { const h = hopper(kit(root, make, [-2.35 + i * 1.57, 1.18, .3])); h.g.children.forEach(m => m.scale.setScalar(i ? .6 : .78)); hit(h.g, () => { h.hop(); burst.fire(V(h.g.position.x, 2.2, .5)); }, [1.3, 1.4, 1.2], [0, .6, 0]); return h; });
    let next = 1.5, n = 0;
    return { cam: { w: 9.9, h: 8, y: 2.45, e: .2 }, tick(dt, t) { if (!calm && (next -= dt) < 0) { friends[n++ % 4].hop(); next = 1.7; } friends.forEach((h, i) => { h.tick(dt); h.g.rotation.y = sin(t * .9 + i) * .22; }); burst.tick(dt); } };
  },

  /* 책상 위에 나란히 선 화면 세 개. 누른 화면이 가운데로 커진다 */
  assistant({ root, hit, tex, images, calm }) {
    kit(root, k => { plinth(k, 10, 3.8, '#e0a878', '#c98a5e'); k.add(cyl(.38, .32, .55, 18), WHITE, { p: [-4.2, .28, 1.1] }).add(torus(.2, .06), WHITE, { p: [-4.6, .3, 1.1] }).add(cyl(.32, .32, .06, 18), '#a5623c', { p: [-4.2, .55, 1.1], edge: false }); });
    const doll = hopper(kit(root, k => frog(k, 0, 0, 0, 1), [4.15, 0, 1.15])); hit(doll.g, () => doll.hop(), [1.2, 1.3, 1.2], [0, .6, 0]);
    let front = 0; const all = images.map((im, i) => {
      const p = panel(root, tex(im), 2.3, 3.77, { color: [MINT, LILAC, SUN][i % 3], rim: .13 }); kit(p.g, k => k.add(box(1.3, .14, .8, .05), WHITE, { p: [0, -2.03, .1] }).add(box(.5, .3, .16, .04), WHITE, { p: [0, -1.95, -.1] }));
      p.x = 0; p.s = 1; hit(p.g, () => { front = i; doll.hop(); }, [2.5, 4, .3]); return p;
    });
    let wait = 5;
    return { cam: { w: 10.6, h: 7.2, y: 2.2, e: .13 }, tick(dt, t) {
      if (!calm && (wait -= dt) < 0) { wait = 5.5; front = (front + 1) % all.length; }
      const f = calm ? 1 : min(1, dt * 5);
      all.forEach((p, i) => { const N = all.length, slot = (i - front + N + Math.floor(N / 2)) % N - Math.floor(N / 2), s = slot ? .8 : 1.16; p.s += (s - p.s) * f; p.x += (slot * 2.95 - p.x) * f; p.g.scale.setScalar(p.s); p.g.position.set(p.x, 2.1 * p.s, slot ? -.45 : .15); p.g.rotation.y += (-slot * .16 - p.g.rotation.y) * f; });
      doll.tick(dt); doll.g.rotation.y = -.35 + sin(t) * .12;
    } };
  },

  /* 눈 내리는 한옥. 눈사람과 장독을 누르면 눈이 튄다 */
  snow({ root, hit, calm }) {
    kit(root, k => {
      plinth(k, 9.6, 5, WHITE, '#b9c3ec');
      k.add(box(5.2, .4, 3, .06), '#a9a3d8', { p: [.75, .2, -.4] }); k.add(box(4.5, 1.7, 2.1, .05), '#ffc2a8', { p: [.75, 1.2, -.5] });
      for (let i = 0; i < 4; i++) { const x = -.93 + i * 1.12; k.add(box(.94, 1.2, .06, .03), SUN, { p: [x, 1.18, .58], glow: true }); for (const d of [-.24, 0, .24]) k.add(box(.04, 1.16, .03, .01), '#8a4b34', { p: [x + d, 1.18, .63], edge: false }); for (const d of [-.3, .05, .4]) k.add(box(.9, .04, .03, .01), '#8a4b34', { p: [x, 1.18 + d, .63], edge: false }); }
      for (let i = 0; i < 5; i++) k.add(cyl(.1, .1, 1.75, 10), '#a5523c', { p: [-1.49 + i * 1.12, 1.2, .85] });
      k.add(gable(6.3, 4.1, 1.75), PURPLE, { p: [.75, 2.02, -.4] }).add(gable(5.7, 2.5, 1.08), WHITE, { p: [.75, 2.78, -.4] }); for (const e of [-1, 1]) k.add(box(.3, .26, 4.3, .1), PURPLE, { p: [.75 + e * 3.15, 2.05, -.4] });
      k.add(cyl(.13, .2, 2.4, 8), '#8a4b34', { p: [-3.75, 1.2, -.9] }); for (const [x, y, z] of [[-.7, 2.7, 0], [.6, 2.9, .1], [0, 3.4, -.1]]) k.add(cyl(.05, .1, 1.3, 7), '#8a4b34', { p: [-3.75 + x * .5, y - .3, -.9 + z], r: [0, 0, -x * .8] });
      for (const [x, y] of [[-.95, 2.75], [-.55, 3.35], [.1, 3.75], [.65, 3.2], [.95, 2.7], [-.2, 2.75], [.25, 3.1]]) k.add(ball(.2, 12), '#ff8a4c', { p: [-3.75 + x, y, -.75] }).add(ball(.15, 10), WHITE, { p: [-3.75 + x, y + .14, -.75], s: [1, .5, 1], edge: false });
    });
    const man = hopper(kit(root, k => { k.add(ball(.62), WHITE, { p: [0, .5, 0] }).add(ball(.44), WHITE, { p: [0, 1.32, 0] }).add(torus(.36, .12), RED, { p: [0, 1, 0], r: [PI / 2, 0, 0] }).add(box(.2, .5, .1, .04), RED, { p: [.24, .76, .42] }).add(new THREE.ConeGeometry(.07, .3, 8).rotateX(PI / 2), CORAL, { p: [0, 1.3, .52] }).add(cyl(.3, .36, .4, 16), INK, { p: [0, 1.82, 0] }); k.eyes(0, 1.42, .41, .28, .05); }, [-2.9, 0, 1.25]));
    const puff = confetti(root, [WHITE, '#dfe6ff']); hit(man.g, () => { man.hop(); puff.fire(V(-2.9, 1.7, 1.3)); }, [1.4, 2.2, 1.4], [0, 1, 0]);
    const jars = [[3.2, 1.5, 1], [4.05, 1.25, .8], [3.7, 2, .62]].map(([x, z, s]) => {
      kit(root, k => k.add(cyl(.36, .3, .8, 18), '#a5523c', { p: [0, .4, 0], s }).add(ball(.42, 18), '#a5523c', { p: [0, .45 * s, 0], s: [s, s * .85, s] }), [x, 0, z]); const cap = kit(root, k => k.add(ball(.42, 16), WHITE, { s: [s, s * .5, s] }), [x, .84 * s, z]), j = hopper(cap, .84 * s); hit(cap, () => { j.hop(); puff.fire(V(x, 1, z)); }, [1, 1.3, 1], [0, -.3, 0]); return j;
    });
    const fall = snowfall(root, 130, 11, 6.6, 6); fall(2);
    return { cam: { w: 10.2, h: 7.6, y: 2, e: .24 }, light: ['#dfe3ff', 2.1, '#c9ceff', 1], tick(dt, t) { if (!calm) fall(t); man.tick(dt); jars.forEach(j => j.tick(dt)); puff.tick(dt); } };
  },

  /* 눈 계단 위의 날씨 화면. 누르면 그 화면의 영상이 열린다. 몽글이와 구름은 통 튄다 */
  weather({ root, hit, tex, clip, images, play, calm }) {
    kit(root, k => {
      plinth(k, 11.2, 4.2, WHITE, '#8fc4ee'); for (let i = 1; i < images.length; i++) { const h = i * .42; k.add(box(2.75, h, 3.2, .18), WHITE, { p: [(i - (images.length - 1) / 2) * 2.55, h / 2, -.3] }); }
      for (const [x, z, s, y] of [[-5, -1.2, 1.5, 0], [-5.1, 1.2, .9, 0], [5.15, 1.35, 1.05, 0], [2.55, 1.75, .5, 0], [-2.55, 1.75, .55, 0]]) { k.add(cyl(.1, .13, .4 * s, 8), '#8a4b34', { p: [x, y + .2 * s, z] }); [[.62, .8, .7], [.48, .7, 1.15], [.34, .6, 1.6]].forEach(([r, h, d], i) => k.add(new THREE.ConeGeometry(r, h, 9), i === 2 ? WHITE : ['#3f7fc4', BLUE][i % 2], { p: [x, y + d * s, z], s })); }
    });
    const cloud = hopper(kit(root, k => { for (const [x, y, r] of [[-.95, 0, .55], [-.2, .3, .78], [.65, .12, .66], [1.25, -.08, .42]]) k.add(ball(r, 18), WHITE, { p: [x, y, 0] }); k.eyes(0, .22, .8, .4, .07); }, [-3.3, 5.05, -.2]));
    const doll = hopper(kit(root, k => frog(k, 0, 0, 0, .62), [0, 0, 1.72])); hit(doll.g, () => doll.hop(), [.95, 1, .9], [0, .4, 0]);
    const N = images.length, all = images.map((im, i) => { const p = panel(root, clip(im, im.dataset.clip), 2.02, 3.59, { color: [SUN, BLUE, PURPLE, CORAL][i % 4] }); p.g.position.set((i - (N - 1) / 2) * 2.55, 1.95 + i * .42, .1); hit(p.g, im.open || play, [2.3, 3.9, .3]); return p; });
    let puffs = 0; const drops = snowfall(root, 110, 11, 7.4, 4.6); drops(2); hit(cloud.g, () => { cloud.hop(); puffs = 3; }, [3, 1.7, 1.4]);
    let time = 0;
    return { cam: { w: 11.8, h: 8.2, y: 2.45, e: .16 }, tick(dt, t) { puffs -= dt; doll.tick(dt); if (!calm) { time += dt * (puffs > 0 ? 4 : 1); drops(time); } cloud.tick(dt); cloud.g.position.x = -3.3 + sin(t * .5) * .35; all.forEach((p, i) => { p.g.rotation.z = sin(t * .8 + i * 1.7) * .012; }); } };
  },

  /* 연못에 뜬 둥근 화면 셋. 몽글이가 연잎을 건너뛴다 */
  mongle({ root, hit, tex, clip, images, play, calm }) {
    kit(root, k => {
      k.add(cyl(5.6, 5.6, .35, 56), '#6cc6f2', { p: [0, -.2, 0], s: [1, 1, .52] }).add(cyl(5.85, 5.5, .6, 56), GRASS, { p: [0, -.46, 0], s: [1, 1, .54] });
      for (const [x, z, s] of [[-4.5, 1.05, 1], [4.5, 1.1, .9]]) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.add(ball(.24, 10), i % 2 ? PINK : '#ffd3dd', { p: [x + cos(a) * .24 * s, .16 * s, z + sin(a) * .24 * s], r: [sin(a) * .7, 0, -cos(a) * .7], s: [s * .6, s * 1.4, s * .6] }); }
      for (const x of [-5.35, -5.1, 5.1, 5.4]) k.add(cyl(.05, .06, 2.1, 7), '#38a67a', { p: [x, .8, -1.2 + abs(x) * .05] }).add(cyl(.13, .13, .6, 10), '#a5623c', { p: [x, 1.85, -1.2 + abs(x) * .05] });
    });
    const leaf = (x, z, r) => kit(root, k => k.add(cyl(r, r, .1, 30, 1), '#38a67a').add(cyl(r * .86, r * .86, .04, 28), '#46b98a', { p: [0, .05, 0], edge: false }), [x, .03, z]);
    const at = [[-3.5, -.5, 1.42, .47], [0, -.9, 1.66, .4], [3.5, -.5, 1.42, .42]], order = [1, 0, 2];
    const all = images.map((im, n) => {   // 원 안에는 그림의 가운데만 보인다
      const [x, z, r, cy] = at[order[n] ?? 0], g = new THREE.Group(), map = n === 0 ? clip(im, 'videos/clips/mongle.mp4') : tex(im); leaf(x, z, r * .85);
      g.add(new Kit().add(cyl(r + .13, r + .13, .16, 48), [WHITE, LILAC, SUN][n % 3], { r: [PI / 2, 0, 0] }).add(cyl(.07, .07, .7, 8), '#38a67a', { p: [0, -r - .3, 0] }).build());
      const c = new THREE.CircleGeometry(r, 56), uv = c.attributes.uv, k = 765 / 1360; for (let i = 0; i < uv.count; i++) uv.setY(i, cy + (uv.getY(i) - .5) * k); const face = new THREE.Mesh(c, new THREE.MeshBasicMaterial({ map })); face.position.z = .095; g.add(face);
      g.position.set(x, r + .68, z); root.add(g); hit(g, play, [r * 2, r * 2, .4]); return g;
    });
    const pads = [[-2.6, 1.6], [-.9, 1.95], [.9, 1.95], [2.6, 1.6]]; pads.forEach(([x, z]) => leaf(x, z, .68));
    const doll = kit(root, k => frog(k, 0, 0, 0, .92)), ring = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 40), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true })); ring.rotation.x = -PI / 2; ring.position.y = .0; root.add(ring);
    let from = 1, to = 1, c = 1; const go = () => { if (c < 1) return; from = to; to = from === 3 ? 2 : from === 0 ? 1 : from + (hash(performance.now()) > .5 ? 1 : -1); c = 0; }; hit(doll, go, [1.3, 1.4, 1.2], [0, .6, 0]); let wait = 1.4;
    return { cam: { w: 11.9, h: 6.4, y: 1.6, e: .24 }, tick(dt, t) {
      if (!calm && c >= 1 && (wait -= dt) < 0) { go(); wait = 1.3; } c = min(1, c + dt * 1.7);
      const a = pads[from], b = pads[to], e = ease(c), land = c >= 1 ? 1.3 - wait : 9, q = land < .7 ? exp(-land * 7) * cos(land * 18) : 0;
      doll.position.set(a[0] + (b[0] - a[0]) * e, .1 + sin(c * PI) * 1.05, a[1] + (b[1] - a[1]) * e); doll.scale.set(1 + q * .16, 1 - q * .22, 1 + q * .16); doll.rotation.y = c < 1 ? (b[0] - a[0]) * .3 * sin(c * PI) : 0;
      ring.position.set(b[0], .0, b[1]); const w = clamp(land / 1.1); ring.scale.setScalar(.6 + w * .9); ring.material.opacity = land < 1.1 ? 1 - w : 0;
      all.forEach((g, i) => { g.rotation.z = sin(t * .9 + i * 2) * .035; });
    } };
  },

  /* 버스 안 창가 자리. 창밖 풍경이 차례로 바뀌고, 창을 누르면 영상이 열린다. 하차벨을 누르면 다음 풍경으로 넘어간다 */
  bus({ root, hit, clip, images, play, calm }) {
    const BODY = '#fff3dc', SIDE = '#6fa8f3', soft = { edge: false }, W = 6.7, H = W * 9 / 16, Y = 4.25;
    kit(root, k => {
      plinth(k, 11.6, 5, '#c9cbe8', '#8f93cc'); k.add(box(11.2, .05, .32, .02), SUN, { p: [0, .02, 2.1], ...soft }); for (let i = 0; i < 14; i++) k.add(cyl(.13, .13, .04, 12), '#afb2da', { p: [-4.9 + (i % 7) * 1.63 + (i > 6 ? .4 : 0), .02, i > 6 ? 1.55 : .85], ...soft });
      k.add(box(10.6, 7.3, .5, .5), BODY, { p: [0, 3.7, -1.9] }).add(box(10.64, .3, .54, .06), SIDE, { p: [0, 1.95, -1.9], ...soft }).add(box(10.64, 1.1, .54, .06), '#8f93cc', { p: [0, .58, -1.9], ...soft });
      k.add(box(W + .7, H + .7, .3, .4), INK, { p: [0, Y, -1.68] }).add(box(W + 1, .22, .8, .08), WHITE, { p: [0, Y - H / 2 - .42, -1.45] });
      for (const e of [-1, 1]) k.add(cyl(.1, .1, 7.1, 14), SUN, { p: [e * 5.1, 3.55, .5] }).add(cyl(.3, .34, .16, 20), PURPLE, { p: [e * 5.1, .08, .5] }).add(ball(.17, 14), SUN, { p: [e * 5.1, 7.1, .5] }); k.add(cyl(.1, .1, 10.2, 14), SUN, { p: [0, 7.1, .5], r: [0, 0, PI / 2] });
      k.add(box(1.5, 1, .62, .16), CORAL, { p: [0, .62, .1] }).add(box(.16, 1.02, .64, .03), CREAM, { p: [-.42, .62, .1], ...soft }).add(box(.16, 1.02, .64, .03), CREAM, { p: [.42, .62, .1], ...soft }).add(torus(.24, .055, PI, 16), PURPLE, { p: [0, 1.12, .1] }); for (const e of [-1, 1]) k.add(cyl(.12, .12, .12, 14), INK, { p: [e * .5, .12, .3], r: [PI / 2, 0, 0] });
    });
    const seat = (x, turn, rider, size) => { const g = kit(root, busseat(), [x, 0, .1]); g.rotation.y = turn; g.scale.setScalar(.82); const h = hopper(kit(g, k => rider(k), [0, 1.74, .55])); h.g.children.forEach(m => m.scale.setScalar(size)); hit(h.g, () => h.hop(), [2, 2.2, 1.6], [0, 1, 0]); return h; };
    const friends = [seat(-3.75, .62, k => frog(k, 0, 0, 0, 1.55), 1), seat(3.75, -.62, bolbal, .95)];
    /* 창밖 풍경. 한 번에 한 장면만 보인다 */
    const views = images.slice(0, 4).map(im => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: clip(im, im.dataset.clip) })); m.position.set(0, Y, -1.5); root.add(m); return m; });
    let now = 0, wait = 5; const turn = n => { now = n % views.length; wait = 5; views.forEach((m, i) => { m.visible = i === now; }); }; turn(0);
    const glass = new THREE.Group(); glass.position.set(0, Y, -1.4); root.add(glass); hit(glass, () => (images[now]?.open || play)(), [W, H, .1]);
    const straps = [-2.1, -.7, .7, 2.1].map((x, i) => { const g = kit(root, strap(i % 2 ? BLUE : CORAL), [x, 7.05, .5]); g.scale.setScalar(.72); return g; }); let sway = 0;
    const ding = hopper(kit(root, bell, [5.1, 3.3, .72])), burst = confetti(root, [SUN, RED, WHITE]); ding.g.scale.setScalar(1.1); hit(ding.g, () => { ding.hop(); burst.fire(V(5, 3.6, 1)); sway = 1; turn(now + 1); }, [1.2, 1.4, .8]);
    return { cam: { w: 12.4, h: 9.6, y: 3.35, e: .12 }, light: ['#fff0dc', 2.3, '#fff3e4', 1.1], tick(dt, t) {
      if (!calm && (wait -= dt) < 0) turn(now + 1); sway = max(0, sway - dt * .5); straps.forEach((g, i) => { g.rotation.z = calm ? 0 : sin(t * 2 + i * .35) * .07 + sin(t * 8 + i) * .3 * sway; });
      friends.forEach((h, i) => { h.tick(dt); h.g.rotation.z = calm ? 0 : sin(t * 2 + i) * .025; }); ding.tick(dt); burst.tick(dt);
    } };
  },

  /* 한옥 대청에 걸린 영상 네 편. 누르면 그 영상이 열린다. 까치와 갓 쓴 몽글이는 통 튀고 청사초롱은 흔들린다 */
  seoul({ root, hit, clip, images, play, calm, dress }) {
    const WOOD = '#a5523c', soft = { edge: false };
    kit(root, k => {
      /* 마당에 바로 놓인 돌 기단 */
      k.add(box(10.6, .7, 5, .1), '#cdc5e2', { p: [0, -.35, 0] }).add(box(10.7, .16, 5.1, .06), '#e4def2', { p: [0, -.06, 0], ...soft }).add(box(3.4, .36, .8, .06), '#dcd5ee', { p: [0, -.52, 2.8] }); for (let i = 0; i < 7; i++) k.add(box(.05, .5, .04, .01), '#9d94c0', { p: [-4.2 + i * 1.4, -.42, 2.51], ...soft });
      k.add(box(8.9, .5, 3.5, .08), '#d9d4ea', { p: [0, .25, -.5] }).add(box(3, .26, .6, .06), '#c5bfdd', { p: [0, .13, 1.5] }).add(box(8.3, .16, 3, .04), '#c98a5e', { p: [0, .56, -.5] });
      k.add(box(7.7, 4.5, 1.9, .06), '#fff6e2', { p: [0, 2.8, -.85] }); for (const x of [-3.75, 0, 3.75]) k.add(cyl(.2, .22, 4.55, 14), WOOD, { p: [x, 2.85, .35] });
      k.add(box(7.7, .16, .22, .04), WOOD, { p: [0, 2.8, .2] }).add(box(8.5, .32, 2.7, .06), WOOD, { p: [0, 5.1, -.5] }).add(box(8.54, .12, 2.74, .03), GRASS, { p: [0, 5.26, -.5], ...soft });
    });
    /* 땅에 닿은 그림자. 기단에 딱 붙어 오른쪽으로만 드리운다. 기단 아래로 둥글게 나오면 떠 보인다 */
    const foot = new THREE.Shape([[-5.3, -2.5], [5.3, -2.5], [6.25, -1.7], [6.25, 2.6], [-4.4, 2.6]].map(q => new THREE.Vector2(...q))), shade = new THREE.Mesh(new THREE.ShapeGeometry(foot), new THREE.MeshBasicMaterial({ color: '#6b4a3a', transparent: true, opacity: .3, depthWrite: false })); shade.rotation.x = -PI / 2; shade.position.y = -.69; root.add(shade);
    /* 기단 밑에 돋은 풀과 잔돌, 디딤돌 앞 징검돌. 한옥과 한 몸이라 화면 크기가 달라도 어긋나지 않는다 */
    kit(root, k => { for (const [x, z, s] of [[.1, 4.1, .62]]) k.add(cyl(s, s, .06, 28), '#efe6d6', { p: [x, -.7, z], s: [1.15, 1, .9] }); for (const [x, z, s] of [[-5.25, 2.5, 1], [-3.6, 2.62, .7], [-2.2, 2.6, .55], [2.5, 2.62, .6], [3.9, 2.62, .8], [5.3, 2.4, 1.05]]) for (const [e, h] of [[-.55, .7], [0, 1], [.55, .75]]) k.add(ball(.2 * s, 12), e ? '#57c99a' : '#6ad6a8', { p: [x + e * .42 * s, -.68 + .24 * s * h, z], r: [0, 0, -e * .9], s: [.75, 1.9 * h, .6] }); for (const [x, z, s] of [[-4.5, 2.75, .2], [-2.75, 2.8, .14], [3.2, 2.8, .17], [4.7, 2.7, .13]]) k.add(ball(s, 12), '#e4def2', { p: [x, -.66, z], s: [1.4, .7, 1] }); });
    /* 지붕은 테마를 따라 눈이 쌓이거나 꽃이 내려앉는다. 처음 쓸 때 한 번만 만든다 */
    const roof = k => giwa(k, 11, 5.6, 2, { p: [0, 5.42, -.5], gap: .6 }), tops = {}, top = { '': roof, snow: snowed(k => giwa(k, 11, 5.6, 2, { p: [0, 5.42, -.5], gap: .6, tile: '#e6edff' })), bloom: settled(roof, 'bloom', .62, 1.9) };
    let worn = null; const wear = () => { const now = top[dress()] ? dress() : ''; if (now === worn) return; worn = now; tops[now] ||= kit(root, top[now]); for (const n in tops) tops[n].visible = n === now; }; wear();
    images.slice(0, 4).forEach((im, i) => { const p = panel(root, clip(im, im.dataset.clip), 3.2, 1.8, { color: '#8a4b34', rim: .09, deep: .12 }); p.g.position.set(i % 2 ? 1.87 : -1.87, i < 2 ? 3.86 : 1.76, .3); hit(p.g, im.open || play, [3.35, 1.95, .4]); });
    const lamps = [-4.55, 4.55].map((x, i) => { const g = kit(root, k => chorong(k, 1), [x, 5.45, 1.75]); let kick = 0; hit(g, () => { kick = 1; }, [1, 2.2, 1], [0, -1.1, 0]); return (dt, t) => { kick = max(0, kick - dt * .6); g.rotation.z = calm ? 0 : sin(t * 1.5 + i) * .07 + sin(t * 9) * .4 * kick; }; });
    const bird = hopper(kit(root, magpie, [2.4, 7.72, -.5])); bird.g.rotation.y = -.5; hit(bird.g, () => bird.hop(), [1.5, 1.4, 1.2], [0, .6, 0]);
    const doll = hopper(kit(root, k => { frog(k, 0, 0, 0, 1.05); k.add(cyl(.72, .72, .06, 26), INK, { p: [0, .98, 0] }).add(cyl(.3, .36, .5, 20), INK, { p: [0, 1.24, 0] }); }, [-3.1, 0, 2]));
    const burst = confetti(root, [RED, BLUE, SUN, WHITE]); hit(doll.g, () => { doll.hop(); burst.fire(V(-3.1, 1.6, 2.1)); }, [1.4, 1.6, 1.2], [0, .7, 0]);
    let wait = 3; return { flush: true, cam: { w: 12.8, h: 12.5, y: 3.9, e: .15 }, light: ['#fff3e0', 2.35, '#fff6ea', 1.1], tick(dt, t) { wear(); if (!calm && (wait -= dt) < 0) { bird.hop(); wait = 5; } bird.tick(dt); doll.tick(dt); burst.tick(dt); lamps.forEach(f => f(dt, t)); } };
  },

  /* 캐릭터 작업대. 누르면 동물과 색, 머리 장식이 바뀐다 */
  studio({ root, hit, tex, clip, images, play, calm }) {
    kit(root, k => {
      plinth(k, 11.6, 4.6, '#efe7ff', PURPLE);
      for (const x of [-2.95, 2.95]) { for (const e of [-1, 1]) k.add(cyl(.09, .09, 4.6, 8), '#a5623c', { p: [x + e * 1.25, 2.2, -.75], r: [0, 0, e * .13] }); k.add(box(3.7, .16, .5, .05), '#c98a5c', { p: [x, 1.5, -.5] }); }
      k.add(cyl(1.25, 1.4, .5, 36), PURPLE, { p: [0, .25, 1.05] });
      [[-4.6, RED], [-3.9, SUN], [-3.2, BLUE], [3.2, PINK], [3.9, '#38a67a']].forEach(([x, c]) => k.add(cyl(.27, .23, .5, 16), WHITE, { p: [x, .25, 1.45] }).add(cyl(.22, .22, .06, 16), c, { p: [x, .5, 1.45], edge: false }));
      k.add(cyl(.27, .23, .7, 16), LILAC, { p: [4.7, .35, 1.3] }); for (const [a, c] of [[-.25, CORAL], [.05, SUN], [.3, BLUE]]) k.add(cyl(.045, .045, 1.2, 8), '#a5623c', { p: [4.7 + a * .8, 1.05, 1.3], r: [0, 0, -a] }).add(ball(.12, 10), c, { p: [4.7 + a * 1.45, 1.72, 1.3], s: [.8, 1.6, .8] });
    });
    images.slice(0, 2).forEach((im, i) => { const p = panel(root, im.dataset.clip ? clip(im, im.dataset.clip) : tex(im), 4.5, 2.53, { color: [SUN, CORAL][i] }); p.g.position.set(i ? 2.95 : -2.95, 2.98, -.35); p.g.rotation.x = -.05; hit(p.g, im.open || play, [4.8, 2.8, .3]); });
    const table = hopper(kit(root, k => k.add(cyl(1.08, 1.08, .1, 36), WHITE).add(torus(.9, .03, TAU, 36), SUN, { p: [0, .06, 0], r: [PI / 2, 0, 0], edge: false }), [0, .55, 1.05])), spin = new THREE.Group(); table.g.add(spin);
    const body = (k, c) => { k.add(ball(.5), c, { p: [0, .38, 0], s: [1.12, .82, 1] }).add(ball(.36), CREAM, { p: [0, .27, .2], s: [1.02, .72, .86], edge: false }).eyes(0, .5, .49, .34, .055); for (const e of [-1, 1]) k.add(ball(.08, 8), CORAL, { p: [e * .34, .37, .4], s: [1, .6, .4], edge: false }); };
    const pets = [
      k => { body(k, MINT); for (const e of [-1, 1]) k.add(ball(.16), MINT, { p: [e * .27, .74, .08] }); },
      k => { body(k, '#ffd3dd'); for (const e of [-1, 1]) k.add(ball(.15), '#ffd3dd', { p: [e * .22, 1, 0], r: [0, 0, -e * .15], s: [.8, 2.3, .6] }).add(ball(.09, 10), PINK, { p: [e * .22, 1, .08], r: [0, 0, -e * .15], s: [.7, 2.4, .4], edge: false }); },
      k => { body(k, '#e9b98a'); for (const e of [-1, 1]) k.add(ball(.18), '#e9b98a', { p: [e * .38, .74, 0] }).add(ball(.1, 10), CREAM, { p: [e * .38, .75, .12], s: [1, 1, .5], edge: false }); },
    ].map(f => { const g = kit(spin, f); g.scale.setScalar(1.6); return g; });
    const hats = [
      k => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.add(ball(.15, 10), '#6d4f96', { p: [cos(a) * .15, .12, sin(a) * .15], r: [sin(a) * .6, 0, -cos(a) * .6], s: [.7, 1.25, .7] }); } k.add(ball(.13, 10), PINK, { p: [0, .18, .04], s: [.8, 1.5, .8] }); },
      k => k.add(star(.26, .1), SUN, { p: [0, .2, 0] }),
      k => { k.add(cyl(.24, .22, .16, 20), SUN, { p: [0, .06, 0] }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + PI / 2; k.add(new THREE.ConeGeometry(.07, .2, 8), SUN, { p: [cos(a) * .19, .22, sin(a) * .19] }); } k.add(ball(.05, 8), RED, { p: [0, .07, .23], edge: false }); },
    ].map(f => { const g = kit(spin, f); g.scale.setScalar(1.6); g.position.y = 1.28; return g; });
    const puff = confetti(root); let n = 0, wait = 2, turn = 0; const wear = () => { pets.forEach((g, i) => { g.visible = i === n % 3; }); hats.forEach((g, i) => { g.visible = i === (n + Math.floor(n / 3)) % 3; }); }; wear();
    const next = () => { n = (n + 1) % 9; wear(); table.hop(); turn = 1; wait = 2; }; hit(table.g, () => { next(); puff.fire(V(0, 1.6, 1.6)); }, [2, 2.4, 1.8], [0, 1, 0]);
    return { cam: { w: 12, h: 6.7, y: 2.05, e: .18 }, tick(dt, t) { if (!calm && (wait -= dt) < 0) next(); turn = max(0, turn - dt * 1.6); spin.rotation.y = ease(turn) * TAU + (calm ? 0 : sin(t * 1.1) * .18); table.tick(dt); puff.tick(dt); } };
  },

  /* 텔레비전 벽. 영상이 늘면 줄을 바꿔 가며 더 쌓는다 */
  videos({ root, hit, clip, reel, calm }) {
    const H = 1.5, ratio = r => clamp(r, .5, 1.8), rows = []; for (let i = 0, n; i < reel.length; i += n) { n = (reel.length - i) % 3 === 1 && reel.length > 3 ? 4 : 3; rows.push(reel.slice(i, i + n)); }   // 한 대만 남는 줄이 없게 네 대를 놓는다
    const wide = row => row.reduce((n, r) => n + ratio(r.ratio) * H + .82, 0) + (row.length - 1) * .24, W = max(...rows.map(wide)), SH = 2.62, top = rows.length * SH, colors = ['#ff7484', SUN, BLUE, LILAC, MINT, CORAL, PINK];
    kit(root, k => { plinth(k, W + 1.7, 3, PURPLE, '#6d64c0'); for (let i = 1; i <= rows.length; i++) k.add(box(W + .9, .18, 1.6, .06), WHITE, { p: [0, i * SH - .12, 0] }); for (const e of [-1, 1]) k.add(box(.2, top, 1.5, .06), WHITE, { p: [e * (W / 2 + .5), top / 2, 0] }); });
    const doll = hopper(kit(root, k => frog(k, 0, 0, 0, .9), [-W / 2 + .7, top + .02, 0])); hit(doll.g, () => doll.hop(), [1.2, 1.3, 1.2], [0, .6, 0]);
    const sets = []; rows.forEach((row, j) => {
      let x = -wide(row) / 2; row.forEach(item => {
        const w = ratio(item.ratio) * H, all = w + .82, c = colors[sets.length % colors.length], g = kit(root, k => {
          k.add(box(all, H + .46, .95, .2), c, { p: [0, H / 2 + .3, 0] }).add(box(w + .16, H + .16, .1, .1), INK, { p: [-.2, H / 2 + .3, .45] }); for (const y of [.45, .78]) k.add(cyl(.09, .09, .1, 12), WHITE, { p: [all / 2 - .2, H / 2 + y - .1, .5], r: [PI / 2, 0, 0] }); for (const y of [0, .1, .2]) k.add(box(.2, .035, .03, .01), INK, { p: [all / 2 - .2, .42 + y, .48], edge: false });
          for (const e of [-1, 1]) k.add(cyl(.06, .05, .12, 8), INK, { p: [e * all * .32, .04, .2], edge: false }).add(cyl(.022, .022, .42, 6), INK, { p: [e * .13, H + .68, -.1], r: [0, 0, -e * .55], edge: false }).add(ball(.07, 10), SUN, { p: [e * .24, H + .85, -.1] });
        }, [x + all / 2, (rows.length - 1 - j) * SH, .05]);
        const face = new THREE.Mesh(new THREE.PlaneGeometry(w, H), new THREE.MeshBasicMaterial({ map: clip(item.poster, item.clip, ratio(item.ratio)) })); face.position.set(-.2, H / 2 + .3, .513); g.add(face);
        const h = hopper(g); hit(g, () => { h.hop(); item.open(); }, [all, H + .6, 1], [0, H / 2 + .3, 0]); item.wiggle = () => h.hop(); sets.push(h); x += all + .24;
      });
    });
    return { cam: { w: W + 2.1, h: top + 2.6, y: top / 2 + .25, e: .1 }, tick(dt) { doll.tick(dt); sets.forEach(s => s.tick(dt)); } };
  },

  /* 디지털 광고 전광판. 크기가 다른 전광판이 한 벽을 이루고, 입체 아이콘이 화면 밖으로 떠오른다 */
  /* 에펠탑을 가운데 둔 센강 가의 파리. 열기구가 탑 둘레를 돌고, 건물 벽의 액자에서 장면이 움직인다 */
  paris({ root, hit, clip, images, play, calm, dress, theme }) {
    const STONE = '#eadfce', Z = -1.5, soft = { edge: false };
    kit(root, k => {
      k.add(box(13.8, .55, 5, .08), STONE, { p: [0, -.275, -.9] }).add(box(13.9, .14, .34, .04), WHITE, { p: [0, .02, 1.5] }); for (let i = 0; i < 9; i++) k.add(box(.05, .02, 4.6, .01), '#d5c8b6', { p: [-5.6 + i * 1.4, .005, -.9], ...soft }); for (const z of [-1.9, -.4, .8]) k.add(box(13.4, .02, .05, .01), '#d5c8b6', { p: [0, .005, z], ...soft });
      k.add(box(13.8, .9, 7.1, .1), '#cdbfe0', { p: [0, -1, .15] }).add(box(13.5, .2, 2.1, .06), '#62b4f0', { p: [0, -.5, 2.55] });
      for (let i = 0; i < 9; i++) k.add(box(.7 + hash(i) * .6, .03, .07, .01), '#d4f0ff', { p: [-5.9 + i * 1.45 + hash(i + 4) * .5, -.39, 2 + hash(i + 9) * 1.3], ...soft });
    });
    /* 집과 나무는 테마의 철에 맞춰 갈아입는다. 처음 입을 때 한 번만 만든다 */
    const air = new THREE.Group(); root.add(air);
    const sets = {}, clothe = id => { const now = dress(), kind = now === 'bloom' ? '' : now, home = (x, shop) => kit(root, festive(haus({ w: 4, d: 1.9, floors: 2, fh: 2.12, bare: true, shop }), id, (k, t) => garland(k, t, 4.1, 5.92, 1.16, .2, .085)), [x, 0, Z]); return [kit(air, festive(pinkballoon(), id, null, false)), home(-4.55, PINK), home(4.55, '#6fa0f0'), ...[[-2.2, .2, .82], [2.2, .2, .82], [-6.35, .7, .7], [6.35, .7, .7]].map(([x, z, s]) => kit(root, seasoned(blossom(s), kind), [x, 0, z]))]; };
    let worn = null; const wear = () => { const now = theme(); if (now === worn) return; worn = now; sets[now] ||= clothe(now); for (const n in sets) sets[n].forEach(g => { g.visible = n === now; }); }; wear();
    const tower = hopper(kit(root, eiffel, [0, 0, Z + .1]));
    for (const x of [-3, 3]) kit(root, parislamp, [x, 0, 1.1]).scale.setScalar(.56);
    /* 카페 앞의 둥근 탁자와 의자 */
    kit(root, k => { for (const x of [-5.45, -4.15]) { k.add(cyl(.3, .3, .06, 20), WHITE, { p: [x, .56, .55] }).add(cyl(.04, .04, .54, 8), INK, { p: [x, .28, .55], ...soft }).add(cyl(.07, .05, .1, 10), CORAL, { p: [x, .64, .55], ...soft }); for (const e of [-1, 1]) k.add(cyl(.17, .17, .06, 16), PINK, { p: [x + e * .46, .34, .55] }).add(cyl(.03, .03, .34, 6), INK, { p: [x + e * .46, .17, .55], ...soft }).add(box(.05, .36, .3, .02), PINK, { p: [x + e * .62, .54, .55] }); } });
    images.slice(0, 4).forEach((im, i) => { const p = panel(root, clip(im, im.dataset.clip), 3.2, 1.8, { color: '#f2b84b', rim: .1, deep: .12 }); p.g.position.set(i % 2 ? 4.55 : -4.55, i < 2 ? 4.7 : 2.6, Z + 1.02); hit(p.g, im.open || play, [3.4, 2, .4]); });
    /* 탑의 불빛. 평소에는 잔잔히, 누르면 한꺼번에 반짝인다 */
    const N = 90, spark = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff2a8' }), N), m = new THREE.Matrix4(); spark.frustumCulled = false; tower.g.add(spark); let flash = 0;
    const spots = Array.from({ length: N }, (_, i) => { const y = .4 + (i / N) ** 1.25 * 7.7, h = eiffelHalf(y), up = y > 3.7, e = i % 2 ? 1 : -1; return [up ? (hash(i) - .5) * h * 1.6 : e * (h - hash(i) * .6 * exp(-.2 * y)), y, up ? h * .875 + .03 : h + .04]; });
    const twinkle = t => { spots.forEach(([x, y, z], i) => { const s = max(.12, sin(t * (2 + hash(i) * 3 + flash * 9) + i * 2.4)) * (.75 + flash * .9); m.makeScale(s, s, s).setPosition(x, y, z); spark.setMatrixAt(i, m); }); spark.instanceMatrix.needsUpdate = true; };
    const burst = [0, 1, 2].map(i => confetti(root, [[SUN, WHITE, PINK], [BLUE, WHITE, RED], [PINK, SUN, LILAC]][i]));
    hit(tower.g, () => { flash = 1; burst[0].fire(V(0, 8.6, Z)); burst[1].fire(V(-1.7, 7.4, Z)); burst[2].fire(V(1.7, 7.4, Z)); }, [2.4, 9, 2.4], [0, 4.5, 0]);
    /* 열기구는 탑 둘레를 돌며 오르내린다. 누르면 훌쩍 솟는다 */
    air.scale.setScalar(.74); let lift = 0; hit(air, () => { lift = 1; }, [3, 5, 3], [0, 2.4, 0]);
    const far = kit(root, pinkballoon(false, BLUE), [4.6, 8.6, -3.2]); far.scale.setScalar(.36);
    const ship = kit(root, bateau, [0, -.42, 2.6]); let rush = 0; hit(ship, () => { rush = 1; }, [3.8, 1.4, 1.2], [0, .5, 0]);
    const doll = hopper(kit(root, k => { frog(k, 0, 0, 0, .95); k.add(ball(.5, 20), RED, { p: [.06, .98, 0], r: [0, 0, -.16], s: [1.15, .42, 1.1] }).add(cyl(.03, .03, .16, 6), INK, { p: [.1, 1.2, 0], ...soft }).add(torus(.42, .1, TAU, 24), BLUE, { p: [0, .16, .02], r: [PI / 2, 0, 0], s: [1.1, 1, 1] }); }, [.95, 0, 1])); hit(doll.g, () => { doll.hop(); burst[1].fire(V(.95, 1.4, 1.1)); }, [1.3, 1.5, 1.2], [0, .6, 0]);
    let wait = 3, sail = 0; return { light: ['#fff3e2', 2.4, '#fff4fb', 1.15], cam: { w: 15.4, h: 13.8, y: 4.75, e: .13 }, tick(dt, t) {
      wear(); flash = max(0, flash - dt * .4); lift = max(0, lift - dt * .45); rush = max(0, rush - dt * .4); if (!calm) sail += dt * (.22 + rush * .9);
      const a = calm ? -.6 : t * .32, up = sin(lift * PI) * 1.6; air.position.set(sin(a) * 3, 7 + sin(a * 2 + .6) * .4 + up, Z + .3 + cos(a) * 2.3); air.rotation.set(0, a * .5, calm ? 0 : -cos(a) * .07 + sin(t * 1.3) * .03);
      far.position.y = 8.6 + (calm ? 0 : sin(t * .5) * .3); ship.position.x = sin(sail) * 4.4; ship.position.y = -.42 + (calm ? 0 : sin(t * 1.7) * .035); ship.rotation.y = cos(sail) >= 0 ? 0 : PI; twinkle(calm ? 1 : t);
      if (!calm && (wait -= dt) < 0) { doll.hop(); wait = 5; } doll.tick(dt); tower.tick(dt); burst.forEach(b => b.tick(dt));
    } };
  },
  wagon({ root, hit, clip, images, play, calm, theme }) {
    const XS = [-4.65, -1.55, 1.55, 4.65], soft = { edge: false };
    kit(root, k => { k.add(box(15, .3, 4, .12), '#b9b2d6', { p: [0, -.5, 0] }); for (let i = 0; i < 17; i++) k.add(box(.42, .16, 3.3, .04), '#a5623c', { p: [-7 + i * .875, -.3, 0] }); for (const z of [-.95, .95]) k.add(box(15, .16, .16, .03), '#8f93cc', { p: [0, -.15, z] }); });
    /* 객차와 고양이는 함께 덜컹거린다. 객차의 장식만 테마를 따라 갈아입는다 */
    const car = new THREE.Group(), cars = {}; root.add(car); let worn = null; const wear = () => { const now = theme(); if (now === worn) return; worn = now; cars[now] ||= kit(car, festive(sleeper(13, XS), now, (k, t) => garland(k, t, 13.2, 5.22, 1.5, .24, .1), true, .4, 1.4, .8)); for (const n in cars) cars[n].visible = n === now; }; wear();
    const wheels = [-5.2, -3.7, 3.7, 5.2].map(x => { const g = kit(root, k => { k.add(cyl(.56, .56, .3, 26), INK, { r: [PI / 2, 0, 0] }).add(cyl(.36, .36, .34, 22), '#8f93cc', { r: [PI / 2, 0, 0], ...soft }); for (let i = 0; i < 3; i++) k.add(box(.7, .1, .36, .02), WHITE, { r: [0, 0, i * PI / 3], ...soft }); }, [x, .46, 1.1]); return g; });
    images.slice(0, 4).forEach((im, i) => { const p = panel(car, clip(im, im.dataset.clip, .66), 2.02, 3.06, { color: '#f2b84b', rim: .06, deep: .1 }); p.g.position.set(XS[i], 3.3, 1.32); hit(p.g, im.open || play, [2.3, 3.3, .4]); });
    /* 지붕 위의 고양이와 가방 */
    const top = 5.77, kitty = hopper(kit(car, cat, [.9, top, .1])), tail = kit(kitty.g, cattail, [.62, .2, -.2]); kitty.g.rotation.y = -.28; const bag = hopper(kit(car, catcase, [-1.75, top, .1])); bag.g.rotation.y = .16;
    const burst = confetti(root, [CORAL, SUN, PINK]), cheer = () => { kitty.hop(); burst.fire(V(.9, top + 3, .6)); }; hit(kitty.g, cheer, [2.4, 3.4, 2], [0, 1.6, 0]); hit(bag.g, () => { bag.hop(); cheer(); }, [2.4, 1.9, 1], [0, .9, 0]);
    let wait = 4; return { light: ['#fff1dc', 2.45, '#fff2ea', 1.15], cam: { w: 15.6, h: 11, y: 4.15, e: .1 }, tick(dt, t) {
      wear(); if (!calm) { car.position.y = Math.abs(sin(t * 3.4)) * .045; car.rotation.z = sin(t * 1.7) * .0035; wheels.forEach(w => { w.rotation.z = -t * 1.6; }); tail.rotation.set(0, sin(t * 1.5) * .35, sin(t * 1.1) * .12); if ((wait -= dt) < 0) { kitty.hop(); wait = 6; } } kitty.tick(dt); bag.tick(dt); burst.tick(dt);
    } };
  },
  billboard({ root, hit, clip, reel, sign, calm, theme }) {
    /* shortcut: 여섯 편까지 건다. 더 늘면 자리를 더한다 */
    const CELLS = [[-3.25, 4.55, 5.3, 2.98], [-4.63, 1.82, 2.54, 1.43], [4.75, 3.67, 2.66, 4.73], [1.2, 2.42, 2.64, 2.64], [1.2, 5.3, 2.64, 1.49], [-1.87, 1.82, 2.54, 1.43]], GLOW = ['#5fe0ff', SUN, '#ff6fa5', '#7dffb8', CORAL, LILAC];
    const UP = 1.75;   // 1층 높이만큼 전광판을 올린다
    /* 배경의 건물(places.js의 adtower)과 같은 색, 같은 지붕 테두리로 지은 건물. 받침 없이 거리에 바로 선다 */
    const hall = k => {
      k.add(box(14.3, .22, 3.4, .1), '#a79df0', { p: [0, .02, .2] }).add(box(13.3, 9, 1.8, .14), '#6a5fc4', { p: [0, 4.5, -1.3] }).add(box(13.9, .42, 2.3, .1), LILAC, { p: [0, 9.05, -1.3] }).add(box(13, 5.9, .5, .2), '#2f2b63', { p: [0, 3.68 + UP, -.3] });
      for (const e of [-1, 1]) for (let i = 0; i < 6; i++) k.add(box(.62, .92, .08, .04), (i * 3 + e) % 4 ? SUN : '#8f86dd', { p: [e * (1.85 + i * .84), 1.35, -.38], edge: false, glow: true });
      k.add(box(1.9, 1.75, .16, .06), '#3b3769', { p: [0, .98, -.36] }); for (const e of [-1, 1]) k.add(box(.76, 1.42, .06, .04), '#8fe3ff', { p: [e * .42, .92, -.26], edge: false, glow: true }); k.add(box(2.7, .26, .95, .1), '#ff6fa5', { p: [0, 2.02, .02] });
      for (const x of [-5, -3.6, 3.6, 5]) k.add(cyl(.06, .06, .9, 8), INK, { p: [x, 9.5, -.2], r: [.7, 0, 0] }).add(cyl(.17, .3, .42, 16), WHITE, { p: [x, 9.75, .2], r: [-.7, 0, 0] });
      k.add(box(5.4, 1.15, .4, .3), '#ff6fa5', { p: [0, 9.75, -.7] });
    };
    const halls = {}, build = id => kit(root, festive(hall, id, (k, t) => garland(k, t, 13.7, 8.98, -.05, .34, .12), true, .4, 1.5, .8));
    /* 전광판 불빛이 바닥에 번진다 */
    const spill = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), sx = spill.getContext('2d'), sg = sx.createRadialGradient(64, 64, 4, 64, 64, 64); sg.addColorStop(0, '#fff'); sg.addColorStop(1, 'rgba(255,255,255,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128); const soft = new THREE.CanvasTexture(spill);
    const pools = [[-3.6, '#5fe0ff'], [1.2, '#7dffb8'], [5, '#ff6fa5']].map(([x, c]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 5.4), new THREE.MeshBasicMaterial({ map: soft, color: c, transparent: true, opacity: .4, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x * .86, -.1, 2.4); root.add(m); return m.material; });
    const name = new THREE.Mesh(new THREE.PlaneGeometry(4.8, .96), new THREE.MeshBasicMaterial({ map: sign('DIGITAL AD', 800, 160, '#ffffff', 124), transparent: true, depthTest: false })); name.position.set(0, 9.75, -.48); root.add(name);
    const sets = reel.slice(0, CELLS.length).map((item, i) => {
      const [x, y, w, h] = CELLS[i], g = new THREE.Group(); g.position.set(x, y + UP, .02); root.add(g);
      const rim = new THREE.Mesh(box(w + .16, h + .16, .12, .05), new THREE.MeshBasicMaterial({ color: GLOW[i] })), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: clip(item.poster, item.clip, w / h) })); face.position.z = .075; g.add(rim, face);
      hit(g, () => { pop[i % pop.length].hop(); item.open(); }, [w, h, .4]); return rim.material;
    });
    /* 전광판에서 튀어나온 아이콘: 재생, 하트, 별 */
    const heart = k => { for (const e of [-1, 1]) k.add(ball(.36, 20), CORAL, { p: [e * .27, .16, 0], s: [1, 1, .6] }); k.add(new THREE.ConeGeometry(.56, .8, 24), CORAL, { p: [0, -.34, 0], r: [PI, 0, 0], s: [1, 1, .55] }); };
    const icons = [[k => k.add(cyl(.62, .62, .26, 30), WHITE, { r: [PI / 2, 0, 0] }).add(cyl(.34, .34, .14, 3), '#ff6fa5', { p: [.05, 0, .16], r: [PI / 2, PI / 2, 0], edge: false }), -.62, 5.75 + UP], [heart, 6.1, 1.7 + UP], [() => {}, -5.95, 5.95 + UP]].map(([make, x, y]) => { const g = new THREE.Group(); g.position.set(x, y, .95); root.add(g); const h = hopper(kit(g, make)); hit(g, () => h.hop(), [1.2, 1.2, .8]); return { ...h, g, y }; });
    const doll = hopper(kit(root, k => frog(k, 0, 0, 0, 1), [-3.3, .13, .95])), pal = hopper(kit(root, k => { k.add(cyl(.5, .5, .1, 24), WHITE, { p: [0, .05, 0] }).add(box(1.1, 1.5, .16, .1), WHITE, { p: [0, .85, 0], r: [-.12, 0, 0] }).add(box(.86, 1.2, .05, .04), '#5fe0ff', { p: [0, .86, .1], r: [-.12, 0, 0], edge: false }).add(star(.26, .06), SUN, { p: [0, .9, .16], r: [-.12, 0, 0], edge: false }); }, [3.4, .13, .95]));
    /* 건물과 왼쪽 위 아이콘은 테마를 따라 갈아입는다. 처음 입을 때 한 번만 만든다 */
    const badges = {}; let worn = null; const wear = () => { const now = theme(); if (now === worn) return; worn = now; halls[now] ||= build(now); badges[now] ||= kit(icons[2].g, now ? mark(now, .82) : k => k.add(star(.62, .24), SUN)); for (const n in halls) halls[n].visible = badges[n].visible = n === now; }; wear();
    hit(doll.g, () => doll.hop(), [1.2, 1.3, 1.2], [0, .6, 0]); hit(pal.g, () => pal.hop(), [1.2, 1.7, .8], [0, .8, 0]); const pop = [...icons, doll], base = GLOW.map(c => new THREE.Color(c));
    return { flush: true, light: ['#fff6ff', 2.5, '#ded8ff', 1.25], cam: { w: 14.8, h: 11.7, y: 4.75, e: .08 }, tick(dt, t) { wear(); [...icons, doll, pal].forEach(h => h.tick(dt)); if (calm) return; icons.forEach((h, i) => { h.g.position.y = h.y + sin(t * 1.6 + i * 2) * .12; h.g.rotation.y = sin(t * .9 + i) * .45; }); sets.forEach((m, i) => m.color.copy(base[i]).lerp(WHITE_C, .25 + .25 * sin(t * 2.4 + i * 1.1))); pools.forEach((m, i) => { m.opacity = .36 + .08 * sin(t * 1.8 + i * 2); }); } };
  },

  /* 밤의 미술관: 앞이 열린 전시실 벽에 영상 세 편이 금빛 액자로 걸려 있다. 벽과 지붕은 테마를 따라 갈아입는다 */
  museum({ root, hit, clip, images, play, sign, calm, theme }) {
    const halls = {}, marks = {}, crest = new THREE.Group(); crest.position.set(0, 12.45, .2);
    const wash = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), wx = wash.getContext('2d'), wg = wx.createRadialGradient(32, 10, 2, 32, 26, 36); wg.addColorStop(0, '#fff'); wg.addColorStop(1, 'rgba(255,255,255,0)'); wx.fillStyle = wg; wx.fillRect(0, 0, 64, 64); const soft = new THREE.CanvasTexture(wash);
    let worn = null; const wear = () => { const now = theme(); if (now === worn) return; worn = now; halls[now] ||= kit(root, festive(gallery, now, (k, t) => garland(k, t, 14.6, 9.1, 1.75, .22, .1), true, .4, 1.4, .82)); marks[now] ||= kit(crest, now ? mark(now, .8) : k => k.add(star(.72, .24), SUN)); for (const n in halls) halls[n].visible = marks[n].visible = n === now; }; wear(); root.add(crest);
    const name = new THREE.Mesh(new THREE.PlaneGeometry(6, .9), new THREE.MeshBasicMaterial({ map: sign('밤의 미술관', 1000, 150, INK, 128), transparent: true, depthTest: false })); name.position.set(0, 9.56, 1.62); root.add(name);
    /* 그림등 불빛이 벽에 번진다 */
    const pools = HANG.map(([x, y, w]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.3, w * .95), new THREE.MeshBasicMaterial({ map: soft, color: '#ffe2a0', transparent: true, opacity: .5, depthWrite: false })); m.position.set(x, y, -1.12); root.add(m); return m.material; });
    const frames = images.slice(0, HANG.length).map((im, i) => {
      const [x, y, w] = HANG[i], h = w * 9 / 16, p = panel(root, clip(im, im.dataset.clip, 16 / 9), w - .5, h - .5, { color: '#f2b84b', rim: .25, deep: .2 }); p.g.position.set(x, y, -.95);
      kit(p.g, k => { for (const e of [-1, 1]) k.add(box(w - .34, .07, .1, .02), '#c98a2e', { p: [0, e * (h / 2 - .17), .11], edge: false }).add(box(.07, h - .34, .1, .02), '#c98a2e', { p: [e * (w / 2 - .17), 0, .11], edge: false }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(ball(.17, 12), '#ffd77a', { p: [a * (w / 2 - .06), b * (h / 2 - .06), .1], s: [1, 1, .6] }); });
      hit(p.g, () => { guard.hop(); (im.open || play)(); }, [w, h, .5]); return p.g;
    });
    kit(root, k => { rope(k, -6.1, -3.5, .3, 2.05); rope(k, 3.5, 6.1, .3, 2.05); }); kit(root, bench, [0, .42, 1.15]);
    const guard = hopper(kit(root, k => { frog(k, 0, 0, 0, 1.15); k.add(cyl(.09, .09, .4, 12), INK, { p: [.62, .42, .5], r: [PI / 2 - .25, 0, .3] }).add(cyl(.17, .1, .16, 14), SUN, { p: [.68, .47, .74], r: [PI / 2 - .25, 0, .3] }); }, [2.35, .42, 1.35])), art = hopper(kit(root, k => { k.add(box(1.15, .9, 1.15, .04), '#ffeed3', { p: [0, .45, 0] }).add(box(1.35, .14, 1.35, .03), WHITE, { p: [0, .95, 0] }); const m = new Kit(); marble(m); for (const n of ['body', 'glow', 'edge']) m[n].forEach(g => k[n].push(g.translate(0, 1.02, 0))); }, [-7.2, .14, 2.15]));
    const burst = confetti(root, [SUN, '#ffe08a', WHITE]); hit(guard.g, () => guard.hop(), [1.6, 1.6, 1.4], [0, .7, 0]); hit(art.g, () => { art.hop(); burst.fire(V(-7, 2.6, 2.4)); }, [1.5, 2.3, 1.4], [0, 1.1, 0]);
    let wait = 5; return { flush: true, light: ['#fff3e0', 2.35, '#e6e0ff', 1.2], cam: { w: 17.4, h: 13.9, y: 6.2, e: .07 }, tick(dt, t) { wear(); if (!calm) { if ((wait -= dt) < 0) { guard.hop(); wait = 7; } pools.forEach((m, i) => { m.opacity = .48 + .07 * sin(t * 1.3 + i * 2); }); crest.rotation.y = sin(t * .8) * .35; } guard.tick(dt); art.tick(dt); burst.tick(dt); } };
  },

  /* 새 작품의 기본 장면: 그 구역의 그림을 나란히 세운다. 그림이 없으면 언덕과 표지판을 보여 준다 */
  frames({ root, hit, tex, images, calm }) {
    const list = images.slice(0, 4), w = list.map(im => clamp(im.getAttribute("width") / im.getAttribute("height") || .75, .5, 1.8) * 3.3), W = max(5, w.reduce((a, b) => a + b + .55, 0));
    kit(root, k => { plinth(k, W + 2.4, 3.8); tree(k, -W / 2 - .5, .9, 1.1); tree(k, W / 2 + .5, 1, .95); tree(k, W / 2 + .3, -1.1, 1.3); if (!list.length) { k.add(cyl(.09, .09, 2.6, 10), INK, { p: [0, 1.3, 0] }).add(box(3.6, 1.7, .2, .2), WHITE, { p: [0, 2.9, .05] }).add(star(.5, .15), SUN, { p: [0, 2.9, .25] }); } });
    const doll = hopper(kit(root, k => frog(k, 0, 0, 0, .95), [-W / 2 - .2, 0, 1.3])); hit(doll.g, () => doll.hop(), [1.2, 1.3, 1.2], [0, .6, 0]);
    let x = -W / 2 + .275; const all = list.map((im, i) => { const p = panel(root, tex(im), w[i], 3.3, { color: [SUN, LILAC, MINT, CORAL][i] }), h = hopper(p.g, 1.95); p.g.position.set(x + w[i] / 2, 1.95, 0); x += w[i] + .55; hit(p.g, () => h.hop(), [w[i], 3.5, .4]); return h; });
    let wait = 2; return { cam: { w: W + 2.8, h: 6.6, y: 1.8, e: .18 }, tick(dt) { if (!calm && (wait -= dt) < 0) { doll.hop(); wait = 4; } doll.tick(dt); all.forEach(h => h.tick(dt)); } };
  },
};

/* ── 무대 관리 ── */
export function createStages(list, { dress = () => '', theme = () => '', calm = false, onLost = () => {}, onBack = () => {} } = {}) {
  const handoff = 'OffscreenCanvas' in window && 'transferToImageBitmap' in OffscreenCanvas.prototype, view = handoff ? new OffscreenCanvas(2, 2) : document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas: view, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.setPixelRatio(1);
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), stages = []; let raf = 0, last = 0, bw = 0, bh = 0, dead = false, dpr = min(devicePixelRatio || 1, 2), slow = 0;
  view.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; onLost(); });
  view.addEventListener('webglcontextrestored', () => { dead = false; bw = 0; stages.forEach(s => { s.dirty = true; }); onBack(); kick(); setTimeout(() => idle(prepare), 1200); });
  const loader = new THREE.TextureLoader();
  const tune = t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  function build(s) {
    const scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root); s.scene = scene; s.root = root; s.hits = []; s.videos = []; s.loads = [];
    const def = SCENES[s.kind] || SCENES.frames, redraw = () => { s.dirty = true; kick(); };
    const tex = im => { let done; s.loads.push(new Promise(r => { done = r; })); return tune(loader.load(im.currentSrc || im.src, () => { redraw(); done(); }, undefined, done)); };
    const api = {
      root, dress, theme, calm: s.still ?? calm, tex, section: s.section, images: s.images, reel: s.reel, play: s.play,
      hit(g, act, size, p = [0, 0, 0], fixed) { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ visible: false })); if (fixed) { m.position.set(g.position.x + p[0], p[1], g.position.z + p[2]); root.add(m); } else { m.position.set(...p); g.add(m); } m.userData.act = act; s.hits.push(m); },
      /* 그림을 먼저 보여 주고, 움직이는 클립이 준비되면 바꾼다 */
      clip(im, src, ratio) {
        const t = tex(im); if (calm || !src || navigator.connection?.saveData) { if (ratio) fit(t, im, ratio); return t; }
        if (ratio) fit(t, im, ratio);
        const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none', src }); s.videos.push(v); const vt = tune(new THREE.VideoTexture(v)); vt.generateMipmaps = false;
        v.addEventListener('playing', () => root.traverse(o => { if (o.material?.map === t) { o.material.map = vt; o.material.needsUpdate = true; } }), { once: true }); return t;
      },
      sign(text, w, h, color, size = h * .8) { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), t = tune(new THREE.CanvasTexture(c)), paint = () => { const x = c.getContext('2d'); x.clearRect(0, 0, w, h); x.font = `${size}px "Bagel Fat One"`; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h * .54); t.needsUpdate = true; redraw(); }; paint(); document.fonts.load('80px "Bagel Fat One"', text).then(paint); return t; },
    };
    s.def = def(api); const base = new THREE.Box3().setFromObject(root.children[0]), wide = base.getSize(new THREE.Vector3());   // 받침이 땅에 놓인 그림자
    if (!s.def.flush) { const shade = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: .2, depthWrite: false })); shade.rotation.x = -PI / 2; shade.scale.set(wide.x * .5, wide.z * .6, 1); shade.position.set(0, base.min.y - .02, .25); root.add(shade); }
    const [sc, si, hc, hi] = s.def.light || ['#ffffff', 2.4, '#ffffff', 1.05];
    const sun = new THREE.DirectionalLight(sc, si), sky = new THREE.HemisphereLight(hc, '#e4e2ff', hi), w = s.def.cam.w * .62; sun.position.set(-6, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0008; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 1, far: 34 }); scene.add(sun, sky); s.camera = new THREE.PerspectiveCamera(22, 1, 1, 120); s.def.tick(0, s.time); s.dirty = true;
  }
  /* 포스터 비율이 화면과 다르면 가운데를 잘라 쓴다 */
  function fit(t, im, ratio) { const r = (im.naturalWidth || im.width) / (im.naturalHeight || im.height) || ratio; if (r > ratio) { t.repeat.x = ratio / r; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = r / ratio; t.offset.y = (1 - t.repeat.y) / 2; } }
  /* 함께 보이는 장면은 같은 크기로 그리고 CSS가 제 비율로 되돌린다. 매 장마다 그림판을 새로 잡지 않기 위해서다 */
  function fitView() {
    const on = stages.filter(s => s.shown), w = Math.round(max(2, ...on.map(s => s.canvas.clientWidth)) * dpr), h = Math.round(max(2, ...on.map(s => s.canvas.clientHeight)) * dpr);
    if (w !== bw || h !== bh) { bw = w; bh = h; renderer.setSize(w, h, false); }
  }
  function render(s, w, h, ink) {
    const before = line.uniforms.w.value;
    const { cam } = s.def, t = Math.tan(11 * PI / 180), d = max(cam.w / (2 * t * w / h), cam.h / (2 * t)) + .6, c = s.camera; c.aspect = w / h; c.position.set(0, cam.y + sin(cam.e) * d, cos(cam.e) * d); c.lookAt(0, cam.y, 0); c.far = d + 40; c.near = max(.5, d - 20); c.updateProjectionMatrix();
    s.root.rotation.set(s.tilt, s.yaw, 0); lamp.color.setRGB(1, 1, 1); line.uniforms.w.value = 2 * t / h * ink;
    renderer.render(s.scene, c); line.uniforms.w.value = before;
  }
  function draw(s) {
    const w = Math.round(s.canvas.clientWidth * dpr), h = Math.round(s.canvas.clientHeight * dpr); if (w < 2 || h < 2) return;
    render(s, w, h, clamp(s.canvas.clientWidth / 330, 1.1, 2.3) * dpr);
    /* 그린 장면을 복사하지 않고 통째로 넘긴다. 안 되는 브라우저에서만 옮겨 그린다 */
    if (handoff) s.canvas.getContext('bitmaprenderer').transferFromImageBitmap(view.transferToImageBitmap());
    else { if (s.canvas.width !== bw || s.canvas.height !== bh) { s.canvas.width = bw; s.canvas.height = bh; } const x = s.canvas.getContext('2d'); x.clearRect(0, 0, bw, bh); x.drawImage(view, 0, 0); }
    s.dirty = false; s.canvas.classList.add('on');
  }
  function tick(now) {
    raf = 0; if (now - last < 10.5 && now > last) { raf = requestAnimationFrame(tick); return; }   // 주사율이 높은 화면에서 필요 이상 그리지 않는다
    fitView(); const gap = (now - last) / 1000, dt = min(.05, gap); last = now; let busy = false;
    for (const s of stages) {
      if (!s.shown || dead) continue; if (!s.def) build(s);
      s.time += calm ? 0 : dt; s.yaw += (s.yawTo - s.yaw) * min(1, dt * 5); s.tilt += (s.tiltTo - s.tilt) * min(1, dt * 5); s.def.tick(calm ? .05 : dt, s.time); draw(s); busy = true; if (calm) s.settle--;
    }
    if (gap > .04 && gap < .5) { if (++slow > 40 && dpr > 1) { dpr = max(1, dpr - .5); slow = 0; } } else slow = max(0, slow - .5);
    if (busy && (!calm || stages.some(s => s.shown && (s.settle > 0 || s.dirty)))) raf = requestAnimationFrame(tick);
  }
  /* 움직임 줄이기에서는 누른 뒤 자리를 잡을 만큼만 그린다 */
  function kick() { if (calm) stages.forEach(s => { s.settle = 30; }); if (!raf && !dead && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  for (const o of list) {
    const s = { ...o, time: hash(stages.length) * 5, yaw: 0, yawTo: 0, tilt: 0, tiltTo: 0, shown: false, settle: 30, dirty: true }; stages.push(s); const el = s.canvas;
    const find = e => { if (!s.def) return null; const r = el.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); s.root.updateMatrixWorld(true); ray.setFromCamera(ptr, s.camera); return ray.intersectObjects(s.hits, false)[0]?.object.userData.act; };
    el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (!calm) { const r = el.getBoundingClientRect(); s.yawTo = ((e.clientX - r.left) / r.width - .5) * .5; s.tiltTo = ((e.clientY - r.top) / r.height - .5) * .12; } el.style.cursor = find(e) ? 'pointer' : ''; });
    el.addEventListener('pointerleave', () => { s.yawTo = s.tiltTo = 0; });
    el.addEventListener('click', e => { const act = find(e); if (act) { e.preventDefault(); act(); kick(); } });
    new IntersectionObserver(([e]) => { s.shown = e.isIntersecting; s.videos?.forEach(v => { s.shown ? v.play().catch(() => {}) : v.pause(); }); if (s.shown) { kick(); if (!s.woke) { s.woke = true; requestAnimationFrame(() => setTimeout(() => s.shown && s.videos?.forEach(v => v.play().catch(() => {})), 60)); } } }, { rootMargin: '80px' }).observe(el);
    new ResizeObserver(kick).observe(el);
  }
  addEventListener('lean', ({ detail: { x, y } }) => { if (!calm) for (const s of stages) if (s.shown) { s.yawTo = x * .25; s.tiltTo = y * .06; } });   // 휴대폰의 손가락과 기울기(play.js)
  /* 도착해서 멈칫하지 않게, 브라우저가 한가할 때 장면을 하나씩 만들고 셰이더도 미리 준비한다 */
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 400);
  const prepare = () => { const s = stages.find(s => !s.def); if (!s || dead) return; build(s); renderer.compileAsync(s.scene, s.camera).catch(() => {}).then(() => setTimeout(() => idle(prepare), 120)); };
  setTimeout(() => idle(prepare), 1200);
  document.addEventListener('visibilitychange', kick); addEventListener('scenery', kick);
  /* 그림책 책장에 넣을 장면 한 장. 새 역의 책장은 이걸로 저절로 만든다 */
  async function snap(id, w, h, steps = 90) {
    const s = stages.find(s => s.section.id === id); if (!s || dead) return null; if (!s.def) build(s); h ||= Math.round(w * s.def.cam.h / s.def.cam.w);
    await Promise.all([document.fonts.ready, ...s.loads]); for (let i = 0; i < steps; i++) { s.time += .05; s.def.tick(.05, s.time); }
    const out = Object.assign(document.createElement('canvas'), { width: w, height: h }); bw = w; bh = h; renderer.setSize(w, h, false); render(s, w, h, 1.4 * h / 500); out.getContext('2d').drawImage(view, 0, 0); bw = 0; kick(); return out;
  }
  /* 3D를 못 쓰는 브라우저에 보여 줄 영상을 찍을 때 쓴다 (README의 film) */
  async function film(id, w, wide = 1) {
    const s = stages.find(s => s.section.id === id); dead = true; const fresh = async () => { build(s); await Promise.all([document.fonts.ready, ...s.loads]); s.time = 3; s.yaw = s.tilt = 0; }; await fresh();
    const h = Math.round(w * s.def.cam.h / s.def.cam.w / 2) * 2; w = Math.round(w * wide / 2) * 2; renderer.setSize(w, h, false);
    return { w, h, view, root: () => s.root, videos: () => s.videos, fresh, hits: () => s.hits.length, act: i => s.hits[i].userData.act(), step(dt) { s.time += dt; s.def.tick(dt, s.time); }, draw() { render(s, w, h, 1.4 * h / 500); }, boxes: () => s.hits.map(m => onScreen(m, s.camera)) };
  }
  return { kick, snap, film };
}
