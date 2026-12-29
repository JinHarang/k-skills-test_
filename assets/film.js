/*
 * 3D를 못 쓰는 브라우저에서 섬과 역을 움직이는 재생기.
 * 같은 장면을 미리 찍어 둔 투명한 영상(assets/film)을 돌리고, 함께 적어 둔 자리(film.json)로 누른 물건을 찾는다.
 */
const V = new URL(import.meta.url).search, file = n => new URL(`film/${n}${V}`, import.meta.url).href;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 사파리는 투명한 webm을 검게 그린다. 거기서는 멈춘 그림을 그대로 둔다 */
const able = !!document.createElement('video').canPlayType('video/webm; codecs="vp9"') && !/^((?!chrome|chromium|android|firefox).)*safari/i.test(navigator.userAgent);
/* 통째로 받아 두어야 다른 때로 바로 건너뛴다 */
const kept = new Map(), fetched = n => { if (!kept.has(n)) kept.set(n, fetch(file(n + '.webm')).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(b))); return kept.get(n); };
let book; const facts = () => (book ||= fetch(file('film.json')).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }));

/* 그림 위에 영상과, 장면이 바뀔 때 앞 장면을 잠깐 남겨 두는 판을 겹친다 */
function reel(box, name, info) {
  const blank = () => Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', disablePictureInPicture: true }), make = n => { const v = blank(); fetched(n).then(u => { v.src = u; }).catch(() => {}); return v; };
  const base = blank(), veil = document.createElement('canvas'), shots = new Map(); let now = base, seen = false, held = false, fade = null, wait = 0;
  base.loop = true; veil.className = 'veil'; veil.width = info.w; veil.height = info.h; box.append(base, veil); for (const v of [base, veil]) v.setAttribute('aria-hidden', 'true');
  const go = () => { if (seen && !document.hidden && !held && (!calm || now !== base)) now.play().catch(() => {}); else now.pause(); };
  const ready = () => { box.classList.add('moving'); go(); };
  base.addEventListener('loadeddata', ready, { once: true }); base.addEventListener('error', () => box.classList.remove('moving'));
  const keep = () => { if (now.readyState < 2) return; const x = veil.getContext('2d'); x.clearRect(0, 0, veil.width, veil.height); x.drawImage(now, 0, 0, veil.width, veil.height); fade?.cancel(); veil.style.opacity = 1; };
  const melt = ms => { fade = veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); veil.style.opacity = 0; };
  const settled = (v, done) => { let once = false; const f = () => { if (!once) { once = true; done(); } }; v.addEventListener('seeked', f, { once: true }); setTimeout(f, 500); };
  function show(v) { if (now !== v) { now.pause(); now.style.visibility = 'hidden'; now = v; } v.style.visibility = 'visible'; }
  /* 영상의 다른 때로 건너뛴다. hold면 거기서 멈춘다 */
  function to(t, { hold = false, ms = 260 } = {}) { clearTimeout(wait); keep(); held = hold; base.pause(); base.currentTime = t; settled(base, () => { show(base); melt(ms); go(); }); }
  const shot = n => { let v = shots.get(n); if (!v) { v = make(n); v.style.visibility = 'hidden'; shots.set(n, v); box.insertBefore(v, veil); } return v; };
  /* 눌렀을 때의 짧은 영상. 끝나면 도는 영상으로 이어진다 */
  function clip(n, then) {
    const v = shot(n), run = () => { keep(); if (now !== base && now !== v) now.pause(); held = false; show(v); v.currentTime = 0; melt(140); v.onended = () => to(then, { ms: 200 }); v.play().catch(() => {}); };
    if (v.readyState >= 2) run(); else v.addEventListener('loadeddata', run, { once: true });
  }
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fetched(name).then(u => { if (!base.src) base.src = u; }).catch(() => {}); } }, { rootMargin: '900px' }).observe(box);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }, { rootMargin: '80px' }).observe(box); document.addEventListener('visibilitychange', go);
  return {
    base, to, clip, warm: names => names.forEach(shot), swap(n) { name = n; fetched(n).then(u => { if (name !== n) return; const t = base.currentTime; keep(); base.addEventListener('loadeddata', () => { base.currentTime = t; settled(base, () => { melt(400); go(); }); }, { once: true }); base.src = u; }).catch(() => {}); },
    release() { if (held) { held = false; go(); } }, time: () => now === base ? base.currentTime : 0, loop: () => now === base,
  };
}
/* 그림이 상자 안에서 실제로 차지하는 자리로 고쳐, 누른 곳의 물건을 찾는다 */
function finder(box, info) {
  return (e, t, slack = 0) => {
    const r = box.getBoundingClientRect(), k = Math.min(r.width / info.w, r.height / info.h), x = (e.clientX - r.left - (r.width - info.w * k) / 2) / (info.w * k) * 1000, y = (e.clientY - r.top - (r.height - info.h * k) / 2) / (info.h * k) * 1000;
    let best = -1, near = 1e9; info.box.forEach((row, i) => { const b = row[Math.min(row.length - 1, Math.floor(t / info.step))]; if (x >= b[0] - slack && x <= b[2] + slack && y >= b[1] - slack && y <= b[3] + slack && b[4] < near) { best = i; near = b[4]; } });
    return best;
  };
}

/* 역 한 곳 */
export async function scene(box, id, { play, open, section }) {
  if (!able) return; const info = (await facts())[id]; if (!info) return;
  const film = reel(box, id, info), find = finder(box, info), at = e => find(e, film.time());
  const range = section.querySelector('.hour'), out = section.querySelector('.hour-out');
  const hour = (i, hold) => { out.textContent = info.hours[i]; if (hold) { range.value = +range.min + i; film.to(info.acts[i].to, { hold: true }); } };
  if (info.hours && range) {
    section.classList.add('timed'); let last = -1, own = false; const pick = i => { own = true; hour(i, true); };
    range.addEventListener('input', () => { if (box.offsetParent) pick(range.value - range.min); });
    film.pick = pick; film.base.addEventListener('timeupdate', () => { if (own || !box.offsetParent) return; const t = film.time(); let i = 0, d = 1e9; info.acts.forEach((a, n) => { const g = Math.abs(a.to - t); if (g < d) { d = g; i = n; } }); if (i !== last) { last = i; hour(i); range.value = +range.min + i; } });
  }
  box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') box.style.cursor = at(e) >= 0 ? 'pointer' : ''; });
  box.addEventListener('click', e => {
    const i = at(e), a = info.acts[i]; if (!a) return; e.preventDefault();
    if (a.play) play(); else if (a.open !== undefined) open(a.open); else if (film.pick) film.pick(i); else if (a.clip) film.clip(a.clip, a.then);
    else if (a.next) { const t = film.time(), n = a.next.find(x => x > t) ?? a.next[0]; if (n !== undefined) film.to(n, { ms: 200 }); } else film.to(a.to);
  });
  /* 가까이 오면 누를 때 쓸 영상을 미리 받는다 */
  const clips = info.acts.filter(a => a.clip).map(a => a.clip);
  if (clips.length) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); film.warm(clips); } }).observe(box);
}

/* 첫 화면의 섬 */
export async function island(box, { onPick, onHover, onTrain, night }) {
  if (!able) return null; const info = (await facts()).island, film = reel(box, night ? 'island-night' : 'island', info), find = finder(box, info), W = info.w, H = info.h;
  const hit = e => { const i = find(e, film.time()); return i < 0 ? null : info.hit[i]; };
  let over = null, halt = 0, soon = 0, dark = night, frozen = false;
  box.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const k = hit(e); box.style.cursor = k === null ? '' : 'pointer'; if (k !== over) { over = k; onHover(typeof k === 'number' ? k : null); } });
  box.addEventListener('pointerleave', () => { over = null; onHover(null); });
  box.addEventListener('click', e => { const k = hit(e); if (k !== null) onPick(k); });
  /* 말풍선이 전철을 따라다니고, 고른 역에 닿으면 멈춘다 */
  const say = () => {
    requestAnimationFrame(say); if (!box.offsetParent || !box.classList.contains('moving')) return;
    const t = film.time(), f = t * info.fps, i = Math.floor(f) % info.train.length, a = info.train[i], b = info.train[(i + 1) % info.train.length], q = f % 1, k = Math.min(box.clientWidth / W, box.clientHeight / H);
    onTrain(box.offsetLeft + (box.clientWidth - W * k) / 2 + (a[0] + (b[0] - a[0]) * q) / 1000 * W * k, box.offsetTop + (box.clientHeight - H * k) / 2 + (a[1] + (b[1] - a[1]) * q) / 1000 * H * k);
    if (halt && Math.abs(t - halt) < .12) film.base.pause();
  };
  requestAnimationFrame(say);
  return {
    /* 테마의 멈춘 그림을 얹었을 때. 첫 장면에 세워 두면 누르는 자리가 그림과 맞는다 */
    freeze(on) { if (on === frozen) return; frozen = on; clearTimeout(soon); halt = 0; if (on) film.to(0, { hold: true }); else { film.to(0); } },
    goTo(i) { if (frozen) return; clearTimeout(soon); soon = setTimeout(() => { const n = info.hit.filter(h => h !== 'train').length, T = info.dur, stop = ((i - 1 + n) % n + .9) * info.leg % T; halt = stop; film.to((stop - info.leg * .62 + T) % T, { ms: 220 }); }, 130); },
    release() { if (frozen) return; clearTimeout(soon); halt = 0; if (film.base.paused && box.offsetParent && !calm) film.base.play().catch(() => {}); },
    setNight(on) { if (on !== dark) { dark = on; film.swap(on ? 'island-night' : 'island'); } },
  };
}

/* 옆 선로의 전철. 스물네 방향으로 찍은 그림을 넘겨 가며 돈다 (움직임은 island/rider.js와 같다) */
export async function rider(box) {
  const sheet = Object.assign(new Image(), { src: file('train.webp') }); await sheet.decode(); const N = 24, COL = 6, FW = 420, FH = 372;
  const c = Object.assign(document.createElement('canvas'), { width: FW, height: FH, className: 'still' }), x = c.getContext('2d'); box.querySelector('img.still')?.remove(); box.prepend(c);
  let raf = 0, last = 0, seen = false, y = scrollY, speed = 0, yaw = 0, spin = 0, face = 0, way = 0, idle = 0, honk = 9, roll = 0, drawn = -1;
  const draw = () => { const i = Math.max(0, Math.min(N - 1, Math.round(yaw / Math.PI * (N - 1)))); if (i === drawn) return; drawn = i; x.clearRect(0, 0, FW, FH); x.drawImage(sheet, i % COL * FW, Math.floor(i / COL) * FH, FW, FH, 0, 0, FW, FH); };
  function tick(t) {
    raf = 0; const dt = Math.max(.001, Math.min(.05, (t - last) / 1000)); last = t; honk += dt; const step = scrollY - y; y = scrollY; speed += (Math.max(-2400, Math.min(2400, step / dt)) - speed) * (1 - Math.exp(-dt * 6));
    if (step) { way = Math.sign(step) === Math.sign(way) ? way + step : step; idle = 0; if (Math.abs(way) > 140) face = way < 0 ? Math.PI : 0; } else if ((idle += dt) > 1) { face = 0; way = 0; }
    spin += ((face - yaw) * 70 - spin * 15) * dt; yaw += spin * dt; draw(); const go = Math.min(1, Math.abs(speed) / 1400), hop = honk < .6 ? Math.sin(honk / .6 * Math.PI) * 20 : 0; roll += dt * (2 + go * 9);
    c.style.transform = `translate3d(${(Math.sin(roll) * go * 1.2).toFixed(2)}px, ${(-hop - (1 - Math.cos(roll * 2)) * (.5 + go * 1.1)).toFixed(2)}px, 0) rotate(${(Math.sin(roll) * (.7 + go * 1.1)).toFixed(2)}deg)`; kick();
  }
  const kick = () => { if (!raf && seen && !document.hidden && !calm && c.offsetParent !== undefined && !box.classList.contains('live')) raf = requestAnimationFrame(tick); };
  const wake = () => { last = performance.now(); kick(); }; draw(); new IntersectionObserver(([e]) => { seen = e.isIntersecting; y = scrollY; wake(); }).observe(box); document.addEventListener('visibilitychange', wake);
  return { honk() { honk = 0; wake(); }, wake };
}
