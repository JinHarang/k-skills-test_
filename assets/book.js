/*
 * 넘겨 보는 그림책: 책장 넘김과 돋보기
 * Adapted from "Sketchbook" (public/landing-pages/meng-to-sketchbook.html) in ThreeUI Community
 * https://github.com/MengTo/threeui  Copyright (c) 2026 Meng To, MIT License. 전문: assets/book/LICENSE-ThreeUI.txt
 * 원작의 그림, 글, 글꼴은 쓰지 않았다. 확대 단추를 빼고 키보드, 터치, 불러오는 시점을 이 페이지에 맞게 고쳤다.
 */
(() => {
  const PAGES = [
    ['stock', '주가', '오늘 주가 어때? 표정이 있는 빨간색, 파란색 주가 막대 다섯 개'],
    ['cinema', '영화', '영사실. 커튼이 열린 상영관에서 관객들이 화면을 보는 그림'],
    ['subway', '지하철', '서울 지하철 시간대별 흐름. 평일 승차와 하차 인원 그래프'],
    ['cards', '판례 카드', '판례 비교 카드뉴스. 카드 세 장'],
    ['article', '기사 쓰기', '블로그 글로 기사 쓰기. 연필이 종이에 기사를 쓰는 그림'],
    ['shop', '캐릭터샵', '헤이시 HSYH 캐릭터샵. 쇼핑백에서 개구리와 분홍 별이 얼굴을 내민 그림'],
    ['assistant', '개인 비서', 'HSYH-D 인형 개인 비서. 개인 비서 화면 세 장'],
    ['snow', '눈 오는 날', '눈 오는 날. 지붕에 눈이 쌓인 한옥과 감나무, 장독, 눈사람이 있는 마당 그림'],
    ['weather', '날씨', '신림동 눈 예보. 눈 내리는 밤 날씨 영상 장면 세 장'],
    ['mongle', '몽글이', '몽글이 이야기. 연잎 개구리 몽글이 영상 장면 세 장'],
    ['videos', '영상 모음', '영상 여섯 편과 스미싱 예방 영상. 뉴스, 차트, 릴스, 카드뉴스, 광고, 지도 영상의 장면'],
  ].map(([id, name, alt]) => ({ id, name, alt, url: `assets/book/${id}.webp` }));
  const $ = id => document.getElementById(id), M = PAGES.length;
  const box = $('book3d'), book = $('bookPages'), glass = $('bookGlass'), zoom = $('bookZoom'), copy = $('bookCopy');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), coarse = matchMedia('(pointer: coarse)');
  const el = c => Object.assign(document.createElement('div'), { className: c });

  /* 넘어가는 책장: 얇은 띠를 이어 붙여 종이처럼 휘게 한다 */
  const N = 18, SPAN = .449, BETA = .6;   // 띠 개수, 책 가운데에서 종이 끝까지의 비율, 휘는 정도
  let idx = 0, turn = null, strips = [];
  function half(side, i) {
    const d = el('half ' + side), im = new Image();
    im.alt = ''; im.draggable = false; im.src = PAGES[i].url; d.append(im, el('gutter')); return d;
  }
  function curl(dir, from, to) {
    strips = [];
    const root = el('curl ' + dir); let host = root;
    for (let i = 0; i < N; i++) {
      const s = el('strip'), w = `calc(var(--bw) * ${SPAN} / ${N})`;
      const a = `calc(-1 * (var(--bw) * .5 + ${i} * ${w}))`, b = `calc(${i + 1} * ${w} - var(--bw) * .5)`;
      for (const [name, page, x] of [['front', from, dir === 'next' ? a : b], ['back', to, dir === 'next' ? b : a]]) {
        const f = el('face ' + name); f.style.backgroundImage = `url(${PAGES[page].url})`; f.style.backgroundPositionX = x; f.append(el('sh')); s.append(f);
      }
      host.append(s); host = s; strips.push(s);
    }
    return root;
  }
  function pose(t) {
    const th = Math.PI * t, beta = BETA * Math.sin(th), D = 180 / Math.PI, tt = th + beta, td = 2 * beta / N;
    box.style.setProperty('--tt', (tt * D).toFixed(2) + 'deg');
    box.style.setProperty('--td', (td * D).toFixed(3) + 'deg');
    box.style.setProperty('--shade', Math.sin(th).toFixed(3));
    strips.forEach((s, i) => {
      s.style.setProperty('--a1', ((1 - Math.abs(Math.cos(tt - i * td))) * .5).toFixed(3));
      s.style.setProperty('--a2', ((1 - Math.abs(Math.cos(tt - (i + 1) * td))) * .5).toFixed(3));
    });
  }
  function paint() {
    if (!turn) {
      const im = new Image(); im.src = PAGES[idx].url; im.alt = PAGES[idx].alt; im.draggable = false; im.className = 'full';
      book.replaceChildren(im); box.style.setProperty('--shade', 0);
    } else {
      const next = turn.dir === 'next';
      book.replaceChildren(half('left', next ? turn.from : turn.to), half('right', next ? turn.to : turn.from), curl(turn.dir, turn.from, turn.to));
      pose(turn.t);
    }
    box.style.setProperty('--bw', book.clientWidth + 'px');
    if (!coarse.matches) { copy.replaceChildren(...[...book.children].map(c => c.cloneNode(true))); placeGlass(); }
  }
  function label() {
    const p = PAGES[idx];
    $('bookName').textContent = `${p.name}역`; $('bookCount').textContent = `${idx + 1} / ${M}`;
    $('bookGo').href = '#' + p.id;
  }

  /* 움직임 */
  let move = null, raf = 0, last = 0;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(at) {
    raf = 0; const dt = Math.min(.032, (at - last) / 1000 || .016); last = at;
    if (move && turn) {
      const m = move; let done;
      if (m.time) { m.e += dt; turn.t = Math.min(1, m.e / m.time); done = turn.t >= 1; }
      else { m.v += (-160 * (turn.t - m.to) - 25 * m.v) * dt; turn.t += m.v * dt; done = Math.abs(turn.t - m.to) < .002 && Math.abs(m.v) < .02; }
      if (done) { turn.t = m.to; move = null; }
      pose(turn.t); if (done) m.done();
    }
    let busy = false;
    for (const k of ['x', 'y']) { const d = lean['t' + k] - lean[k]; if (Math.abs(d) > .002) { lean[k] += d * .14; busy = true; } }
    if (busy) { box.style.setProperty('--rx', lean.x.toFixed(2) + 'deg'); box.style.setProperty('--ry', lean.y.toFixed(2) + 'deg'); }
    if (slide) { gx += (slide.x - gx) * .17; gy += (slide.y - gy) * .17; if (Math.abs(slide.x - gx) + Math.abs(slide.y - gy) < 1) slide = null; placeGlass(); }
    if (move || busy || slide) kick();
  }
  const settle = keep => { if (keep) idx = turn.to; turn = null; move = null; paint(); label(); };
  function start(dir) {
    if (turn) settle(true);
    turn = { dir, from: idx, to: (idx + (dir === 'next' ? 1 : M - 1)) % M, t: 0 }; shove(); paint();
  }
  function finish(go) {
    if (calm.matches) return settle(go);
    move = { v: 0, to: go ? 1 : 0, done: () => settle(go) }; kick();
  }
  function step(dir) { intro = false; start(dir); finish(true); }

  /* 끌어서 넘기기. 살짝 누르면 한 장 넘어간다 */
  let drag = null;
  book.addEventListener('pointerdown', e => {
    if (e.button || !ready) return;
    if (e.pointerType === 'mouse') e.preventDefault();
    intro = false; const r = book.getBoundingClientRect(), dir = e.clientX > r.left + r.width / 2 ? 'next' : 'prev';
    book.setPointerCapture(e.pointerId); start(dir);
    drag = { dir, x: e.clientX, w: r.width * .62, moved: 0, v: 0, at: performance.now() };
  });
  book.addEventListener('pointermove', e => {
    if (!drag || !turn) return;
    const dx = (drag.dir === 'next' ? -1 : 1) * (e.clientX - drag.x), t = Math.max(0, Math.min(1, dx / drag.w)), at = performance.now();
    drag.moved = Math.max(drag.moved, Math.abs(dx)); drag.v = (t - turn.t) / Math.max(.001, (at - drag.at) / 1000); drag.at = at;
    turn.t = t; pose(t);
  });
  const release = tap => { const d = drag; drag = null; if (d && turn) finish(d.moved < 6 ? tap : turn.t > .42 || d.v > 1.1); };
  book.addEventListener('pointerup', () => release(true));
  book.addEventListener('pointercancel', () => release(false));   // 세로로 스크롤하면 책장을 되돌린다
  box.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || drag || calm.matches) return;
    const r = box.getBoundingClientRect(); lean.ty = ((e.clientX - r.left) / r.width - .5) * 9; lean.tx = -((e.clientY - r.top) / r.height - .5) * 6; kick();
  });
  box.addEventListener('pointerleave', () => { lean.tx = lean.ty = 0; kick(); });

  /* 돋보기: 책을 한 벌 더 그려 놓고 유리 아래만 크게 보여 준다 */
  const MAG = 2; let gx = null, gy = null, slide = null, hold = null;
  const rest = () => [book.clientWidth * .93, book.clientHeight * .72];   // 글과 단추를 가리지 않는 자리
  function placeGlass() {
    const w = book.clientWidth, h = book.clientHeight, r = Math.max(56, Math.min(92, w * .088));
    if (!w) return; if (gx === null) [gx, gy] = rest();
    glass.style.setProperty('--lr', r * 2 + 'px'); glass.style.transform = `translate(${gx - r}px, ${gy - r}px)`;
    const edge = Math.min(gx - w * .051, w * .949 - gx, gy - h * .04, h * .96 - gy);   // 종이 밖으로 나가면 그냥 유리다
    zoom.style.opacity = Math.max(0, Math.min(1, (edge + r * .3) / (r * .55)));
    zoom.style.clipPath = `circle(${r * .88}px at ${gx}px ${gy}px)`;
    copy.style.transform = `translate(${gx * (1 - MAG)}px, ${gy * (1 - MAG)}px) scale(${MAG})`;
  }
  function shove() {   // 책장을 넘기면 돋보기는 제자리로 비켜난다
    if (gx === null || hold) return;
    const [x, y] = rest(); if (calm.matches) { gx = x; gy = y; return; }
    slide = { x, y }; kick();
  }
  glass.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); slide = null; hold = { x: e.clientX - gx, y: e.clientY - gy }; glass.setPointerCapture(e.pointerId); });
  glass.addEventListener('pointermove', e => {
    if (!hold) return;
    gx = Math.max(0, Math.min(book.clientWidth, e.clientX - hold.x)); gy = Math.max(0, Math.min(book.clientHeight, e.clientY - hold.y)); placeGlass();
  });
  for (const type of ['pointerup', 'pointercancel']) glass.addEventListener(type, () => { hold = null; });
  $('bookLens').addEventListener('click', e => { const on = box.classList.toggle('no-glass'); e.currentTarget.setAttribute('aria-pressed', !on); });

  $('bookPrev').addEventListener('click', () => step('prev'));
  $('bookNext').addEventListener('click', () => step('next'));
  $('book').addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault(); if (ready) step(e.key === 'ArrowRight' ? 'next' : 'prev');
  });
  addEventListener('resize', () => { if (ready) { gx = null; slide = null; box.style.setProperty('--bw', book.clientWidth + 'px'); if (!coarse.matches) placeGlass(); } });

  /* 책이 가까워지면 그림을 받고, 처음 보일 때 한 바퀴 넘겨 준다 */
  let ready = false, intro = false;
  function riffle(left) {
    if (!intro || !left) { intro = false; return; }
    start('next'); move = { e: 0, time: .12 + .16 * Math.abs(left / M - .5), to: 1, done: () => { settle(true); riffle(left - 1); } }; kick();
  }
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; near.disconnect();
    await Promise.all(PAGES.map(p => { const im = new Image(); im.src = p.url; return im.decode().catch(() => {}); }));
    ready = true; box.classList.add('ready'); paint(); label();
    const seen = new IntersectionObserver(([s]) => {
      if (!s.isIntersecting) return; seen.disconnect();
      if (!calm.matches && !coarse.matches && !turn && idx === 0) { intro = true; riffle(M); }
    }, { threshold: .6 });
    seen.observe(box);
  }, { rootMargin: '600px' });
  near.observe(box);
})();
