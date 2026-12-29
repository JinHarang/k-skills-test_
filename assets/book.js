/*
 * 넘겨 보는 그림책: 책장 넘김과 돋보기
 * Adapted from "Sketchbook" (public/landing-pages/meng-to-sketchbook.html) in ThreeUI Community
 * https://github.com/MengTo/threeui  Copyright (c) 2026 Meng To, MIT License. 전문: assets/book/LICENSE-ThreeUI.txt
 * 원작의 그림, 글, 글꼴은 쓰지 않았다. 확대 단추를 빼고 키보드, 터치, 불러오는 시점을 이 페이지에 맞게 고쳤다.
 */
(() => {
  /* 책장 그림: 미리 그려 둔 assets/book/역이름.webp를 쓴다. data-book이 없는 새 역은 그 자리에서 paper()가 그린다 */
  const PAGES = [...document.querySelectorAll('.stop[data-name]')].map(s => ({ s, id: s.id, name: s.dataset.name, alt: s.dataset.book || s.querySelector('h2').textContent, url: s.dataset.book ? `assets/book/${s.id}.webp${V}` : '' }));
  async function paper(p) {
    const W = 1600, H = 860, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'), ink = '#25224d', bg = getComputedStyle(p.s).backgroundColor;
    const load = async src => { const im = new Image(); im.src = src; await im.decode(); return im; };
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.drawImage(await load('data:image/svg+xml,' + encodeURIComponent((await LAND.svg(p.s.dataset.land, bg)).replace('<svg ', `<svg width="${W}" height="${H}" `))), 0, 0, W, H);
    if (document.documentElement.classList.contains('has-island') && !window.stages) await new Promise(r => { addEventListener('stages', r, { once: true }); setTimeout(r, 6000); });
    const art = await window.stages?.snap(p.id, 1000, 790).catch(() => null), pic = p.s.querySelector('.art img');
    if (art) x.drawImage(art, 590, 45);
    else if (pic) { const im = await load(pic.src), k = Math.min(620 / im.width, 640 / im.height), w = im.width * k, h = im.height * k; x.lineWidth = 14; x.strokeStyle = ink; x.strokeRect(1180 - w / 2, 430 - h / 2, w, h); x.drawImage(im, 1180 - w / 2, 430 - h / 2, w, h); }
    /* 왼쪽 간판 */
    const display = '"Bagel Fat One"', body = '"Gothic A1", "Malgun Gothic"', head = p.s.querySelector('h2').cloneNode(true), line = (p.s.dataset.line || '').split('|').filter(Boolean);
    head.querySelectorAll('br').forEach(b => b.replaceWith('\n')); const title = head.textContent.trim(), fixed = title.includes('\n') && title.split('\n').map(r => r.trim());   // 제목에 <br>이 있으면 그 자리에서만 줄을 바꾼다
    await Promise.all([document.fonts.load(`40px ${display}`, title), document.fonts.load(`700 34px ${body}`, line.join('') + p.name)]);
    const side = '#8f86dd', plate = (px, y, w, h, r, fill, deep = 26) => { x.beginPath(); x.roundRect(px, y, w, h + deep, r); x.fillStyle = ink; x.fill(); if (deep > 8) { x.beginPath(); x.roundRect(px + 8, y + 8, w - 16, h + deep - 16, r - 8); x.fillStyle = side; x.fill(); x.beginPath(); x.roundRect(px, y, w, h, r); x.fillStyle = ink; x.fill(); } x.beginPath(); x.roundRect(px + 8, y + 8, w - 16, h - 16, Math.max(4, r - 8)); x.fillStyle = fill; x.fill(); };
    let size = 84, rows; do { x.font = `${size -= 2}px ${display}`; rows = fixed || title.split(/\s+/).reduce((a, w) => { const j = `${a.at(-1)} ${w}`.trim(); x.measureText(j).width < 440 ? a[a.length - 1] = j : a.push(w); return a; }, ['']).filter(Boolean); } while (rows.length > 3 || rows.some(r => x.measureText(r).width > 450));
    const h = 116 + rows.length * size * 1.16 + line.length * 50, y = 420 - h / 2;
    for (const px of [170, 500]) { x.fillStyle = ink; x.fillRect(px, y + h, 34, 150); x.fillStyle = '#e0a878'; x.fillRect(px + 8, y + h, 18, 142); }
    plate(82, y, 540, h, 38, '#fff'); x.font = `700 32px ${body}`; plate(122, y - 34, x.measureText(p.name).width + 72, 68, 34, '#ffd75e', 8);
    x.fillStyle = ink; x.textBaseline = 'middle'; x.fillText(p.name, 158, y + 2); x.font = `${size}px ${display}`; rows.forEach((r, i) => x.fillText(r, 128, y + 58 + size * (.62 + i * 1.16)));
    x.font = `700 34px ${body}`; line.forEach((r, i) => x.fillText(r, 130, y + 98 + rows.length * size * 1.16 + i * 50));
    /* 책 표지 안쪽에 맞게 줄이고 종이 테두리를 두른다 */
    const out = Object.assign(document.createElement('canvas'), { width: W, height: H }), o = out.getContext('2d');
    o.beginPath(); o.roundRect(84, 37, 1432, 786, 20); o.save(); o.clip(); o.drawImage(c, 63, 34, 1474, 792); o.restore(); o.lineWidth = 7; o.strokeStyle = ink; o.stroke();
    return out;
  }
  document.getElementById('book').paper = id => paper(PAGES.find(p => p.id === id));   // README의 '책장 다시 그리기'에서 쓴다
  const $ = id => document.getElementById(id), M = PAGES.length;
  const box = $('book3d'), book = $('bookPages'), glass = $('bookGlass'), view = $('bookView'), lens = $('bookLensView');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), coarse = matchMedia('(pointer: coarse)');
  const wrap = n => ((n % M) + M) % M, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /*
   * 책 전체를 그림판 하나에 그린다. 그림을 미리 풀어 두므로 넘어가는 도중에 빈 종이가 보이지 않는다.
   * 책장 L은 L쪽의 오른쪽 반(앞면)과 L+1쪽의 왼쪽 반(뒷면)이다. p가 0이면 오른쪽, 1이면 왼쪽에 놓인다.
   * 빨리 누르면 앞의 책장이 다 넘어가기 전에 다음 책장이 따라 넘어간다.
   */
  const SPAN = .449, PAD = .07, EYE = 2.5, FINE = 150;   // 종이 너비, 위아래 여백, 보는 거리(책 너비 기준), 종이를 나눈 수(여러 장이 함께 넘어가면 줄인다)
  const art = [], leaves = new Map(); let now = 0, dark = null, W = 0, H = 0, dpr = 1;
  const xs = new Float32Array(FINE + 1), zs = new Float32Array(FINE + 1);
  function leaf(x, L, p, c) {
    const N = leaves.size > 3 ? 64 : FINE;
    /* 들릴 때는 책등 쪽이 붙은 채 끝부터 말려 올라가고, 내려앉을 때는 끝이 늦게 따라온다 */
    const th = Math.PI * p, sn = Math.sin(th), beta = clamp(-1.06 * sn * Math.cos(th) + .3 * sn * sn * sn, -th, Math.PI - th), ds = SPAN / N; let px = 0, pz = 0; xs[0] = zs[0] = 0;
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, a = th + beta * (1 - 2 * u * u * (3 - 2 * u)); px += Math.cos(a) * ds; pz += Math.sin(a) * ds; xs[i + 1] = px; zs[i + 1] = pz; }
    const front = art[wrap(L)], back = art[wrap(L + 1)], { ox, oy, k } = c, mid = H * .5;
    /* 화면의 점에 맞춰 잘라 붙여 틈도 겹침도 없다 */
    const at = i => Math.round(ox + (W * .5 + xs[i] * W * EYE / (EYE - zs[i])) * k); let i0 = 0, X0 = at(0);
    for (let i = 1; i <= N; i++) {
      const X = at(i); if (X === X0) continue;
      const right = X > X0, im = right ? front : back, f = EYE / (EYE - (zs[i0] + zs[i]) / 2), y = oy + (mid - mid * f) * k, h = H * f * k, a = i0 / N * SPAN, b = i / N * SPAN;
      const sx = (right ? .5 + a : .5 - b), sw = b - a, slope = (xs[i] - xs[i0]) / (b - a), shade = (1 - Math.min(1, Math.abs(slope))) * (right ? .3 : .44);
      x.drawImage(im, sx * im.width, 0, sw * im.width, im.height, Math.min(X, X0), y, Math.abs(X - X0), h);
      if (shade > .01) { x.globalAlpha = shade; x.drawImage(dark, sx * dark.width, 0, sw * dark.width, dark.height, Math.min(X, X0), y, Math.abs(X - X0), h); x.globalAlpha = 1; }
      i0 = i; X0 = X;
    }
  }
  function render(x, c) {
    const { ox, oy, k } = c, keys = [...leaves.keys()], lo = keys.length ? Math.min(...keys) : now, hi = keys.length ? Math.max(...keys) + 1 : now;
    const put = (im, left) => { const m = Math.round(ox + W * .5 * k), e = left ? ox : ox + W * k; x.drawImage(im, left ? 0 : im.width / 2, 0, im.width / 2, im.height, left ? e : m, oy, Math.abs(m - e), H * k); };
    if (lo === hi) { x.drawImage(art[wrap(now)], ox, oy, W * k, H * k); return; }
    put(art[wrap(lo)], true); put(art[wrap(hi)], false);
    const list = []; for (let L = lo; L < hi; L++) list.push([L, leaves.get(L)?.p ?? (L < now ? 1 : 0)]);
    /* 떠 있는 책장이 아래 종이에 드리우는 그늘 */
    for (const side of [-1, 1]) {
      const s = Math.max(...list.map(([, p]) => Math.sin(Math.PI * p) * (side < 0 ? p : 1 - p) * 1.3)); if (s < .02) continue;
      const m = ox + W * .5 * k, w = SPAN * W * k * .8, g = x.createLinearGradient(m, 0, m + side * w, 0); g.addColorStop(0, `rgba(37,34,77,${(.34 * Math.min(1, s)).toFixed(3)})`); g.addColorStop(1, 'rgba(37,34,77,0)');
      x.fillStyle = g; x.fillRect(Math.min(m, m + side * w), oy + H * .046 * k, w, H * .908 * k);
    }
    for (const [L, p] of list.filter(l => l[1] < .5).reverse()) leaf(x, L, p, c);
    for (const [L, p] of list.filter(l => l[1] >= .5)) leaf(x, L, p, c);
  }
  function draw() {
    if (!W || !dark) return; const x = view.getContext('2d'); x.clearRect(0, 0, view.width, view.height); render(x, { ox: 0, oy: Math.round(W * PAD * dpr), k: dpr }); placeGlass();
  }
  function size() {
    W = book.clientWidth; H = book.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); view.width = Math.round(W * dpr); view.height = Math.round((H + W * PAD * 2) * dpr); [gx, gy] = rest(); slide = null; draw();
  }
  function label() {
    const p = PAGES[wrap(now)]; view.setAttribute('aria-label', p.alt);
    $('bookName').textContent = `${p.name}역`; $('bookCount').textContent = `${wrap(now) + 1} / ${M}`; $('bookGo').href = '#' + p.id;
  }

  /* 움직임 */
  let raf = 0, last = 0;
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(at) {
    raf = 0; const dt = clamp((at - last) / 1000, .001, .05); last = at;
    for (const [L, l] of leaves) {
      const to = L < now ? 1 : 0;
      if (l.held) { const p = l.p; l.p += (l.aim - l.p) * (1 - Math.exp(-dt * l.pull)); l.v = (l.p - p) / dt; l.to = null; continue; }
      if (l.to !== to) {   // 지금 자리와 빠르기에서 이어서, 천천히 출발해 부드럽게 멈추는 길을 잡는다
        const d = to - l.p, T = l.time || .42 + .56 * Math.abs(d), V = clamp(l.v, -4, 4) * T; Object.assign(l, { to, from: l.p, T, e: 0, V, c3: 10 * d - 6 * V, c4: -15 * d + 8 * V, c5: 6 * d - 3 * V });
      }
      l.e = Math.min(1, l.e + dt / l.T); const e = l.e; l.p = clamp(l.from + l.V * e + l.c3 * e ** 3 + l.c4 * e ** 4 + l.c5 * e ** 5, 0, 1); l.v = (l.V + 3 * l.c3 * e * e + 4 * l.c4 * e ** 3 + 5 * l.c5 * e ** 4) / l.T;
      if (e >= 1) leaves.delete(L);
    }
    if (slide) { const e = 1 - Math.exp(-dt * 9); gx += (slide[0] - gx) * e; gy += (slide[1] - gy) * e; if (Math.hypot(slide[0] - gx, slide[1] - gy) < .5) slide = null; }
    draw(); if (leaves.size || slide) kick();
  }
  const lift = L => { if (!leaves.has(L)) leaves.set(L, { p: L < now ? 1 : 0, v: 0, aim: 0, held: false, pull: 26, to: null }); return leaves.get(L); };
  function step(dir) {
    if (!ready) return; peek = false; const L = dir === 'next' ? now : now - 1;
    if (calm.matches) { now += dir === 'next' ? 1 : -1; draw(); return label(); }
    lift(L).held = false; now += dir === 'next' ? 1 : -1; shove(); label(); kick();
  }

  /* 끌면 종이 끝이 손끝을 따라온다. 살짝 누르면 한 장 넘어간다 */
  let drag = null;
  book.addEventListener('pointerdown', e => {
    if (e.button || !ready || drag) return; if (e.pointerType === 'mouse') e.preventDefault();
    peek = false; const r = book.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, next = x > 0, L = next ? now : now - 1;
    book.setPointerCapture(e.pointerId); drag = { next, L, x: e.clientX, reach: Math.max(Math.abs(x), r.width * .25), moved: 0 };
  });
  book.addEventListener('pointermove', e => {
    if (!drag) return; const d = drag, dx = (d.next ? -1 : 1) * (e.clientX - d.x); d.moved = Math.max(d.moved, Math.abs(dx)); if (d.moved < 6 || calm.matches) return;
    if (!d.leaf) { d.leaf = lift(d.L); d.leaf.held = true; d.leaf.pull = 26; shove(); }
    const t = Math.acos(clamp(1 - dx / d.reach, -1, 1)) / Math.PI; d.leaf.aim = d.next ? t : 1 - t; kick();
  });
  function release(ok) {
    const d = drag; drag = null; if (!d) return; const dir = d.next ? 'next' : 'prev'; if (d.moved < 6) { if (ok) step(dir); return; }
    if (!d.leaf) return; const l = d.leaf, done = d.next ? l.aim : 1 - l.aim, v = d.next ? l.v : -l.v; l.held = false; 
    if (ok && (done > .4 || v > 1)) { now += d.next ? 1 : -1; label(); } kick();
  }
  book.addEventListener('pointerup', () => release(true));
  book.addEventListener('pointercancel', () => release(false));   // 세로로 스크롤하면 책장을 되돌린다

  /* 돋보기: 유리 안에 책을 두 배로 다시 그린다. 확대할 곳이 늘 책 안에 있게 해서 밑그림이 비치지 않는다 */
  const MAG = 2; let gx = 0, gy = 0, slide = null, hold = null;
  const radius = () => clamp(W * .088, 56, 92);
  const inside = (x, y) => { const m = radius() / MAG; return [clamp(x, W * .036 + m, W * .964 - m), clamp(y, H * .012 + m, H * .988 - m)]; };
  const rest = () => inside(W * .93, H * .72);   // 글과 단추를 가리지 않는 자리
  function placeGlass() {
    if (coarse.matches || box.classList.contains('no-glass')) return; const r = radius(), n = Math.round(r * 2 * dpr);
    glass.style.setProperty('--lr', r * 2 + 'px'); glass.style.transform = `translate(${(gx - r).toFixed(2)}px, ${(gy - r).toFixed(2)}px)`;
    if (lens.width !== n) lens.width = lens.height = n; const x = lens.getContext('2d'), k = MAG * dpr;
    x.fillStyle = '#ff8a78'; x.fillRect(0, 0, n, n); render(x, { ox: (r - gx * MAG) * dpr, oy: (r - gy * MAG) * dpr, k });
  }
  function shove() { if (!hold && !coarse.matches) { slide = rest(); kick(); } }   // 책장을 넘기면 돋보기는 제자리로 비켜난다
  glass.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); slide = null; hold = { x: e.clientX - gx, y: e.clientY - gy }; glass.setPointerCapture(e.pointerId); });
  glass.addEventListener('pointermove', e => { if (!hold) return; [gx, gy] = inside(e.clientX - hold.x, e.clientY - hold.y); if (!leaves.size) placeGlass(); });
  for (const type of ['pointerup', 'pointercancel']) glass.addEventListener(type, () => { hold = null; });
  $('bookLens').addEventListener('click', e => { const off = box.classList.toggle('no-glass'); e.currentTarget.setAttribute('aria-pressed', !off); placeGlass(); });

  $('bookPrev').addEventListener('click', () => step('prev'));
  $('bookNext').addEventListener('click', () => step('next'));
  $('book').addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault(); step(e.key === 'ArrowRight' ? 'next' : 'prev');
  });

  /* 책이 가까워지면 그림을 모두 풀어 두고, 처음 보일 때 한 바퀴를 휘리릭 넘겨 보인다 */
  let ready = false, peek = false;
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; near.disconnect();
    for (const p of PAGES) if (!p.url) p.url = URL.createObjectURL(await new Promise(async r => (await paper(p)).toBlob(r, 'image/webp', .85)));
    const wide = Math.min(1600, Math.ceil(Math.max(screen.width, screen.height) * Math.min(devicePixelRatio || 1, 2)));
    const got = await Promise.all(PAGES.map(async p => {
      const im = new Image(); im.src = p.url; await im.decode(); if (!window.createImageBitmap) return im;
      return createImageBitmap(im, { resizeWidth: wide, resizeHeight: Math.round(wide * 860 / 1600), resizeQuality: 'high' }).catch(() => im);
    })).catch(() => null);
    if (!got) return; art.push(...got);   // 그림을 못 받으면 첫 장 그림을 그대로 둔다
    dark = Object.assign(document.createElement('canvas'), { width: 800, height: 430 }); const x = dark.getContext('2d'); x.scale(.5, .5); x.fillStyle = '#25224d'; x.beginPath(); x.roundRect(80.5, 33.5, 1439, 793, 23); x.fill();
    ready = true; size(); label(); box.classList.add('ready'); new ResizeObserver(() => { if (book.clientWidth !== W || Math.min(devicePixelRatio || 1, 2) !== dpr) size(); }).observe(book);
    const seen = new IntersectionObserver(([s]) => {
      if (!s.isIntersecting) return; seen.disconnect(); if (calm.matches || leaves.size || now) return;
      peek = true; let n = 0;
      const flip = () => {   // 처음과 끝은 느긋하게, 가운데는 빠르게. 손을 대면 거기서 멈춘다
        if (!peek) return label(); const far = Math.abs(n / (M - 1) - .5) * 2, l = lift(now); l.time = .5 + .3 * far; now++; n++; $('bookCount').textContent = `${wrap(now) + 1} / ${M}`; kick();
        if (n < M) setTimeout(flip, 75 + 110 * far * far); else { peek = false; label(); }
      };
      flip();
    }, { threshold: .6 });
    seen.observe(box);
  }, { rootMargin: '900px' });
  near.observe(box);
})();
