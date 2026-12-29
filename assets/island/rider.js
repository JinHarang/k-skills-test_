/*
 * 옆 선로를 달리는 꼬마 전철. 스크롤하는 쪽으로 달리고, 멈추면 이쪽을 본다.
 * 3D는 몸을 돌리거나 뛸 때만 다시 그린다. 달릴 때의 흔들림은 그려 둔 그림을 움직여서 만들어 스크롤을 붙잡지 않는다.
 */
import * as THREE from 'three';
import { Kit, box, cyl, ball, torus, frog, line, lamp, INK, WHITE, GRASS, SUN, CORAL, CREAM } from './island.js';
import { LOOKS, put } from './themes.js';
export function createRider(canvas, { calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 1, 60), all = new THREE.Group();
  scene.add(all); const sun = new THREE.DirectionalLight('#fff', 2.4); sun.position.set(-4, 9, 6); scene.add(sun, new THREE.HemisphereLight('#fff', '#e4e2ff', 1.05));
  const car = (front, z) => {
    const g = new THREE.Group(), k = new Kit();
    k.add(box(1.8, .36, 2.05, .12), INK, { p: [0, .26, 0] }).add(box(1.9, 1.25, 2.15, .32), GRASS, { p: [0, 1, 0] }).add(box(1.94, .34, 2.19, .1), SUN, { p: [0, .62, 0] }).add(box(1.5, .2, 1.75, .1), '#83dcb5', { p: [0, 1.66, 0] });
    for (const e of [-1, 1]) for (const d of [-.6, 0, .6]) k.add(box(.06, .42, .42, .04), CREAM, { p: [e * .95, 1.18, d] });
    if (front) {
      k.add(box(1.4, .72, .1, .16), WHITE, { p: [0, 1.18, 1.07] }); for (const e of [-1, 1]) k.add(ball(.085, 12), INK, { p: [e * .27, 1.24, 1.14], edge: false }).add(ball(.1, 10), '#ff9d8c', { p: [e * .48, 1.06, 1.11], s: [1, .6, .5], edge: false }).add(cyl(.15, .15, .1, 16), '#fff6c9', { p: [e * .6, .6, 1.12], r: [Math.PI / 2, 0, 0] });
      k.add(torus(.13, .035, Math.PI, 12), INK, { p: [0, 1.12, 1.14], r: [0, 0, Math.PI], edge: false }).add(box(1.3, .18, .3, .08), CORAL, { p: [0, .3, 1.12] }).add(cyl(.09, .09, .4, 10), SUN, { p: [.45, 1.85, .35] }).add(cyl(.17, .09, .14, 12), SUN, { p: [.45, 2.06, .35] });
    } else frog(k, 0, 1.72, 0, .95);
    g.add(k.build()); g.position.z = z; all.add(g); return g;
  };
  const cars = [car(true, .95), car(false, -1.5)]; const link = new Kit().add(box(.3, .2, .6, .06), INK, { p: [0, .4, -.28] }).build(); all.add(link);
  let hat = null;   // 테마마다 앞 칸에 모자를 씌운다
  const setTheme = name => { if (hat) { hat.removeFromParent(); hat.traverse(o => o.geometry?.dispose()); hat = null; } if (LOOKS[name]) { hat = put(new Kit(), LOOKS[name].hat, { s: .74 }).build(); hat.position.set(-.12, 1.74, .3); hat.rotation.z = .1; cars[0].add(hat); } dirty = true; };
  /* 화면은 가로 7, 세로 6.2칸이다. 전철 길이가 4.7칸이라 옆으로 돌아도 잘리지 않는다 */
  const WIDE = 7, TALL = 6.2;
  let lost = false, raf = 0, last = 0, shown = false, y = scrollY, speed = 0, yaw = 0, spin = 0, face = 0, way = 0, idle = 0, honk = 9, time = 0, roll = 0, tight = 0, dirty = true;
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); cam.aspect = w / h;
    const d = TALL / 2 / Math.tan(10 * Math.PI / 180); cam.position.set(0, .8 + d * .56, d * .83 - .3); cam.lookAt(0, .8, -.3); cam.updateProjectionMatrix(); dirty = true;
    const r = canvas.getBoundingClientRect(), unit = w / WIDE; tight = Math.max(0, 2.6 - (r.left + w / 2) / unit);   // 휴대폰처럼 왼쪽이 좁으면 돌 때만 안쪽으로 비킨다
  }
  function tick(t) {
    raf = 0; const dt = Math.max(.001, Math.min(.05, (t - last) / 1000)); last = t; time += dt; honk += dt;
    const step = scrollY - y; y = scrollY; speed += (Math.max(-2400, Math.min(2400, step / dt)) - speed) * (1 - Math.exp(-dt * 6));
    /* 같은 쪽으로 어느 정도 가야 몸을 돌린다. 휠이 멈칫하거나 살짝 되돌아가도 흔들리지 않는다 */
    if (step) { way = Math.sign(step) === Math.sign(way) ? way + step : step; idle = 0; if (Math.abs(way) > 140) face = way < 0 ? Math.PI : 0; } else if ((idle += dt) > 1) { face = 0; way = 0; }
    if (calm) yaw = 0; else { spin += ((face - yaw) * 70 - spin * 15) * dt; yaw += spin * dt; }
    const go = Math.min(1, Math.abs(speed) / 1400), side = Math.abs(Math.sin(yaw)); roll += dt * (2 + go * 9);   // 빠르기가 바뀌어도 흔들림이 끊기지 않게 쌓아 간다
    if (Math.abs(face - yaw) < .002 && Math.abs(spin) < .02) { if (yaw !== face) dirty = true; yaw = face; spin = 0; } else dirty = true;
    if (!calm && honk < .75) dirty = true;
    if (dirty) {
      dirty = false; all.rotation.y = yaw; all.position.set(side * tight, side * .25, 0);
      cars.forEach((c, i) => { const h = honk - i * .12; c.position.y = !calm && h > 0 && h < .6 ? Math.sin(h / .6 * Math.PI) * .5 : 0; });
      lamp.color.setRGB(1, 1, 1); const w = line.uniforms.w.value; line.uniforms.w.value = .003; renderer.render(scene, cam); line.uniforms.w.value = w;
    }
    if (!calm) canvas.style.transform = `translate(-50%, -50%) translate3d(${(Math.sin(roll) * go * 1.2).toFixed(2)}px, ${(-(1 - Math.cos(roll * 2)) * (.5 + go * 1.1)).toFixed(2)}px, 0) rotate(${(Math.sin(roll) * (.7 + go * 1.1)).toFixed(2)}deg)`;
    if (shown && !lost && !document.hidden && !calm) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf && shown && !lost) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new ResizeObserver(() => { size(); kick(); }).observe(canvas); new IntersectionObserver(([e]) => { shown = e.isIntersecting; y = scrollY; kick(); }).observe(canvas); document.addEventListener('visibilitychange', kick);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; canvas.dispatchEvent(new Event('rider-lost')); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; size(); kick(); canvas.dispatchEvent(new Event('rider-back')); }); size();
  return { pose(r) { shown = false; all.rotation.y = r; all.position.set(0, Math.abs(Math.sin(r)) * .25, 0); renderer.render(scene, cam); }, honk() { honk = 0; kick(); }, setTheme(name) { setTheme(name); if (calm) renderer.render(scene, cam); kick(); } };
}
