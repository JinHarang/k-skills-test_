/*
 * 만지면 반응하는 것들: 배경의 장난감, 글자, 단추, 옆 선로의 전철.
 * 장식이라 몰라도 되는 것뿐이다. 움직임 줄이기를 켜면 튀거나 날아다니지 않고 불만 켜진다.
 */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover)');
  const all = (q, e = document) => [...e.querySelectorAll(q)];
  const spring = 'cubic-bezier(.3, 1.6, .5, 1)';
  const move = (el, frames, time = 600, easing = 'ease-out') => { if (!calm.matches) el.animate(frames, { duration: time, easing }); };

  /* 누른 자리에서 튀는 조각 */
  function burst(x, y, { n = 12, colors = ['#ffd75e', '#ff8a78', '#8fd3f7', '#cdbdf7', '#fff'], shape = 'star', fall = 90, wide = 80 } = {}) {
    if (calm.matches) return;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i'), a = i / n * 6.283 + Math.random() * .5, d = wide * (.5 + Math.random() * .7), s = 10 + Math.random() * 12;
      b.className = `bit ${shape}`; b.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${colors[i % colors.length]}`; document.body.append(b);
      const end = `translate(${Math.cos(a) * d}px, ${shape === 'drop' ? fall + Math.random() * 60 : Math.sin(a) * d + fall * .5}px) rotate(${shape === 'drop' ? 0 : Math.random() * 500 - 250}deg) scale(.2)`;
      const mid = shape === 'drop' ? `translate(${Math.cos(a) * d}px, 10px)` : `translate(${Math.cos(a) * d * .8}px, ${Math.sin(a) * d - 26}px) rotate(${Math.random() * 200 - 100}deg)`;
      b.animate([{ transform: 'translate(0, 0) scale(.4)' }, { transform: mid, offset: .45 }, { transform: end, opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'ease-out' }).onfinish = () => b.remove();
    }
  }

  /* ── 배경의 장난감 ── */
  const hop = el => move(el, [{ transform: 'none' }, { transform: 'scale(1.12, .84)' }, { transform: 'translateY(-26px) scale(.94, 1.1)' }, { transform: 'scale(1.06, .94)' }, { transform: 'none' }], 620);
  const sway = (el, d = 10, time = 900) => move(el, [0, -d, d * .8, -d * .5, d * .25, 0].map(r => ({ transform: `rotate(${r}deg)` })), time, 'ease-in-out');
  const grin = el => { el.classList.add('awake'); clearTimeout(el.nap); el.nap = setTimeout(() => el.classList.remove('awake'), 2200); };
  const drops = { shape: 'drop', wide: 60, fall: 110, n: 10 }, snow = { colors: ['#fff', '#e6f3ff'], shape: 'dot' };
  const toys = {
    cloud(el, x, y) { grin(el); hop(el); burst(x, y + 14, { ...drops, colors: ['#5b9df5', '#8fd3f7'] }); },
    moon(el) { grin(el); sway(el, 14); },
    star(el, x, y) { move(el, [{ transform: 'none' }, { transform: 'scale(2.4) rotate(180deg)' }, { transform: 'rotate(360deg)' }], 700); burst(x, y, { n: 6, wide: 40, colors: ['#ffd75e', '#fff'] }); },
    pine(el, x, y) { sway(el, 7); burst(x, y, el.closest('#snow, #weather') ? snow : { colors: ['#57c99a', '#a5e6c9'], shape: 'dot', n: 9 }); },
    peak(el, x, y) { move(el, [0, -5, 5, -4, 3, 0].map(d => ({ transform: `translateX(${d}px)` })), 500); burst(x, y, { ...snow, n: 16, fall: 150 }); },
    flag(el) { const line = [...el.parentNode.parentNode.children].filter(g => g.firstElementChild?.dataset.toy === 'flag'), i = line.indexOf(el.parentNode); line.forEach((g, n) => { const d = Math.abs(n - i); if (d < 6) setTimeout(() => sway(g.firstElementChild, 30 - d * 5), d * 60); }); },
    building(el) { el.classList.toggle('lit'); hop(el); },
    lamp(el) { el.classList.toggle('on'); sway(el, 3, 500); },
    window(el) { el.classList.toggle('dark'); },
    frame(el) { sway(el, 9); },
    grass(el, x, y) { sway(el, 26); sprout(el.closest('svg').querySelector('[data-zone=grass]'), x, y); },
    seat(el) { el.classList.toggle('sat'); hop(el); }, paper: el => { move(el, [{ transform: 'none' }, { transform: 'translate(20px, -90px) rotate(18deg)' }, { transform: 'translate(-14px, -50px) rotate(-14deg)' }, { transform: 'none' }], 1300, 'ease-in-out'); },
    coin(el, x, y) { move(el, [{ transform: 'none' }, { transform: 'translateY(-110px) scaleX(.1)' }, { transform: 'translateY(-130px)' }, { transform: 'translateY(-70px) scaleX(.1)' }, { transform: 'none' }], 800); burst(x, y - 40, { n: 6, wide: 40, colors: ['#ffd75e', '#fff'] }); },
    plane(el) { move(el, [{ transform: 'none' }, { transform: 'translate(180px, -60px) rotate(-30deg)' }, { transform: 'translate(120px, -170px) rotate(-190deg)' }, { transform: 'translate(-60px, -70px) rotate(-330deg)' }, { transform: 'rotate(-360deg)' }], 1900, 'ease-in-out'); },
    balloon(el, x, y) { burst(x, y, { n: 14, wide: 90 }); if (!calm.matches) el.animate([{ transform: 'scale(1.3)', opacity: 0 }, { transform: 'translateY(160px) scale(.2)', opacity: 0, offset: .5 }, { transform: 'none', opacity: 1 }], { duration: 2000, easing: spring }); },
    pad(el, x, y) { move(el, [{ transform: 'none' }, { transform: 'translateY(9px) scale(1.08, .8)' }, { transform: 'translateY(-5px)' }, { transform: 'none' }], 700); burst(x, y, { ...drops, colors: ['#fff', '#c9eefc'], fall: 30, n: 8 }); },
    reed: el => sway(el, 16), isle: hop,
    /* 오른쪽으로 달려 나갔다가 왼쪽에서 돌아온다 */
    car(el, x, y) { burst(x, y, { n: 6, wide: 40, colors: ['#fff', '#e6f3ff'], shape: 'dot' }); if (el.away || calm.matches) return; el.away = true; el.animate([{ transform: 'none' }, { transform: 'translateX(-22px) scale(.94, 1.06)', offset: .1 }, { transform: 'translateX(1600px)', offset: .5 }, { transform: 'translateX(-1600px)', offset: .5001 }, { transform: 'translateX(16px) scale(1.04, .96)', offset: .94 }, { transform: 'none' }], { duration: 3200, easing: 'ease-in-out' }).onfinish = () => { el.away = false; }; },
  };

  /* ── 넓은 곳: 누른 자리에서 반응한다 ── */
  const draw = (html, x, y, s = 1) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`); g.innerHTML = `<g class="made">${html}</g>`; return g; };
  const spot = (zone, x, y) => new DOMPoint(x, y).matrixTransform(zone.getScreenCTM().inverse());
  const pick = list => list[Math.floor(Math.random() * list.length)];
  function sprout(zone, x, y) {   // 풀밭에는 꽃이 핀다. 구역마다 열두 송이까지
    const p = spot(zone, x, y), svg = zone.ownerSVGElement, old = all('.flower', svg); if (old.length > 11) old[0].remove();
    const f = draw(`<path d="M0 0Q-4-18 0-34" fill="none" stroke="#2f8f68" stroke-width="5" stroke-linecap="round"/><path d="M0-8q14-12 20-4-6 10-20 4z" fill="#2f8f68"/><g fill="${pick(['#fff', '#ffb3c7', '#ffd75e', '#cdbdf7', '#ff8a78'])}">${[0, 1, 2, 3, 4].map(i => `<circle cx="${(Math.cos(i * 1.257) * 10).toFixed(1)}" cy="${(-42 + Math.sin(i * 1.257) * 10).toFixed(1)}" r="8"/>`).join('')}</g><circle cy="-42" r="6.5" fill="#f2a93b"/>`, p.x, p.y, .8 + Math.random() * .4);
    f.classList.add('flower'); svg.append(f); move(f.firstChild, [{ transform: 'scale(0)' }, { transform: 'scale(1.25)' }, { transform: 'scale(.92)' }, { transform: 'none' }], 520);
  }
  function ripple(zone, x, y, big = 1) {
    if (calm.matches) return; const p = spot(zone, x, y), g = draw('', p.x, p.y);
    g.innerHTML = [0, 1, 2].slice(0, big > .7 ? 3 : 1).map(() => '<ellipse class="made" rx="70" ry="19" fill="none" stroke="#fff" stroke-width="5"/>').join(''); zone.after(g);
    [...g.children].forEach((e, i) => { const a = e.animate([{ transform: 'scale(.05)', opacity: .95 }, { transform: `scale(${big * (1 + i * .35)})`, opacity: 0 }], { duration: 1100, delay: i * 170, easing: 'ease-out', fill: 'both' }); if (i === g.children.length - 1) a.onfinish = () => g.remove(); });
  }
  const zones = {
    grass(zone, x, y) { sprout(zone, x, y); stir(x, y, 1, 150); },
    snow(zone, x, y) { burst(x, y, { ...snow, n: 14 }); },
    water(zone, x, y) {
      ripple(zone, x, y); stir(x, y, 1, 230); burst(x, y, { ...drops, colors: ['#fff', '#c9eefc'], fall: 20, n: 8 }); if (calm.matches) return;
      const p = spot(zone, x, y), fish = draw(`<path d="M-30 0Q-8-20 18-8 30-2 32 2 26 14 6 14-12 14-30 0Z" fill="${pick(['#ff8a78', '#ffd75e', '#fff'])}"/><path d="M-26 0L-46-15-42 0-46 15Z" fill="#ff8a78"/><circle cx="17" cy="-1" r="3.5" fill="#25224d"/>`, p.x, p.y); zone.ownerSVGElement.append(fish);
      fish.firstChild.animate([{ transform: 'translate(-60px, 20px) rotate(-60deg)', opacity: 0 }, { transform: 'translate(-44px, -50px) rotate(-45deg)', opacity: 1, offset: .2 }, { transform: 'translate(0, -110px) rotate(0deg)', offset: .5 }, { transform: 'translate(44px, -50px) rotate(50deg)', opacity: 1, offset: .82 }, { transform: 'translate(60px, 20px) rotate(65deg)', opacity: 0 }], { duration: 950 }).onfinish = () => { fish.remove(); if (zone.isConnected) ripple(zone, x + 50, y, .7); };
    },
    road(zone, x, y) {   // 새 차가 그 자리를 지나간다. 한 번에 네 대까지
      const svg = zone.ownerSVGElement, p = spot(zone, x, y); burst(x, y, { n: 6, wide: 40, colors: ['#fff', '#e6f3ff'], shape: 'dot' }); if (calm.matches || all('.passing', svg).length > 3) return;
      const left = Math.random() < .5, c = draw(`<g transform="scale(${left ? -1 : 1} 1)"><path d="M-62 0V-46q0-10 10-10h70q8 0 12 8l12 20h12q10 0 10 10V0z" fill="${pick(['#cdbdf7', '#ff8a78', '#ffd75e', '#8fd3f7', '#fff'])}"/><path d="M-48-44h22v18h-22zM-18-44h22v18h-22zM14-44l12 18h-12z" fill="#25224d" opacity=".75"/><circle cx="-34" cy="2" r="13" fill="#25224d"/><circle cx="38" cy="2" r="13" fill="#25224d"/><circle cx="-34" cy="2" r="5" fill="#fff"/><circle cx="38" cy="2" r="5" fill="#fff"/></g>`, 720, Math.max(560, Math.min(764, p.y)));
      c.classList.add('passing'); svg.append(c); c.firstChild.animate([{ transform: `translateX(${left ? 860 : -860}px)` }, { transform: `translateX(${left ? -860 : 860}px)` }], { duration: 2300 + Math.random() * 900 }).onfinish = () => c.remove();
    },
    night(zone, x, y) {   // 별똥별
      stir(x, y, 1, 260); burst(x, y, { n: 6, wide: 34, colors: ['#ffd75e', '#fff'] }); if (calm.matches) return; const p = spot(zone, x, y), s = draw('<path d="M0 0L-170-74" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><path d="M0 0L-80-35" stroke="#ffd75e" stroke-width="8" stroke-linecap="round"/><path d="M0-20L6-6 20 0 6 6 0 20-6 6-20 0-6-6Z" fill="#ffd75e"/>', p.x, p.y);
      zone.ownerSVGElement.append(s); s.firstChild.animate([{ transform: 'translate(-60px, -26px)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translate(520px, 226px)', opacity: 0 }], { duration: 1100, easing: 'ease-in' }).onfinish = () => s.remove();
    },
  };

  /* 스치기만 해도 둘레의 풀, 갈대, 깃발, 연잎, 별이 흔들린다 */
  const soft = '[data-toy=grass], [data-toy=reed], [data-toy=flag], [data-toy=pad], [data-toy=star]';
  function stir(x, y, dir, reach = 80) {
    if (calm.matches) return; const land = document.elementsFromPoint(x, y).map(n => n.closest?.('.hero, .stop, footer')).find(Boolean)?.querySelector('.land'); if (!land) return; const now = performance.now();
    for (const el of land.soft ??= all(soft, land)) {
      if (now - (el.stirred || 0) < 700) continue; const r = el.getBoundingClientRect(), d = Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y); if (d > reach) continue; el.stirred = now; const k = 1 - d / reach * .6;
      if (el.dataset.toy === 'pad') move(el, [{ transform: 'none' }, { transform: `translateY(${6 * k}px) scale(1.04, .9)` }, { transform: `translateY(${-3 * k}px)` }, { transform: 'none' }], 800); else if (el.dataset.toy === 'star') move(el, [{ transform: 'none' }, { transform: 'scale(1.9) rotate(90deg)' }, { transform: 'none' }], 650); else sway(el, -dir * (el.dataset.toy === 'reed' ? 9 : 24) * k, 850);
    }
  }
  const brush = { seat: el => move(el, [{ transform: 'none' }, { transform: 'scale(1.05, .9)' }, { transform: 'translateY(-9px)' }, { transform: 'none' }], 380), car: el => { if (!el.away) move(el, [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-3deg)' }, { transform: 'translateY(0) rotate(2deg)' }, { transform: 'none' }], 420); }, balloon: el => move(el, [{ transform: 'none' }, { transform: `translate(${Math.random() < .5 ? -26 : 26}px, -34px) rotate(8deg)` }, { transform: 'translate(8px, -12px) rotate(-5deg)' }, { transform: 'none' }], 1500, 'ease-in-out') };
  /* 3D 화면이 배경 위에 있어도 그 자리에 있는 장난감을 찾는다. 3D 물건을 누른 것은 건드리지 않는다 */
  const free = 'a, button, input, dialog, .text, .hours, .reel-list, .book3d, .sign, .end-board, .hero-copy > *, .stops, .train3d';
  const blocked = e => e.target.closest?.(free) || (e.target.tagName === 'CANVAS' && e.target.style.cursor === 'pointer');
  const find = e => (blocked(e) ? null : e.target.closest?.('.toy') || document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest?.('.toy')).find(Boolean));
  document.addEventListener('click', e => { if (e.defaultPrevented) return; const el = find(e); if (el) return toys[el.dataset.toy]?.(el, e.clientX, e.clientY); if (blocked(e)) return;
    const zone = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.dataset?.zone); if (zone) zones[zone.dataset.zone](zone, e.clientX, e.clientY); });

  /* 마우스를 따라 하늘과 떠 있는 것이 움직인다. 땅은 그대로 두어 풀밭을 다시 그리지 않는다 */
  let stirAt = 0, wetAt = 0, lastX = 0, over = null, target = null, raf = 0, at = null; const pan = { x: 0, y: 0, tx: 0, ty: 0 };
  function glide() {
    raf = 0; if (at) { const el = find(at), now = performance.now();
      if (now - stirAt > 45 && !blocked(at)) { stirAt = now; stir(at.clientX, at.clientY, Math.sign(at.clientX - lastX) || 1); lastX = at.clientX; if (!el && now - wetAt > 260) { const w = document.elementsFromPoint(at.clientX, at.clientY).find(n => n.dataset?.zone === 'water'); if (w) { wetAt = now; ripple(w, at.clientX, at.clientY, .45); } } }
      if (el !== over) { over?.classList.remove('over'); over = el; over?.classList.add('over'); if (over) brush[over.dataset.toy]?.(over); document.documentElement.classList.toggle('on-toy', !!over); } at = null; }
    pan.x += (pan.tx - pan.x) * .1; pan.y += (pan.ty - pan.y) * .1;
    if (target && !calm.matches) { [...target.children].forEach((v, i) => { if (i === 0 || i === 2 && !v.matches('.seam')) v.style.transform = `translate3d(${(pan.x * -(i ? 20 : 12)).toFixed(2)}px, ${(pan.y * -4).toFixed(2)}px, 0)`; }); if (Math.abs(pan.tx - pan.x) + Math.abs(pan.ty - pan.y) > .004) raf = requestAnimationFrame(glide); }
  }
  if (mouse.matches) document.addEventListener('pointermove', e => { at = e; const s = !e.target.closest?.('.book3d') && e.target.closest?.('.hero, .stop, footer'); if (s) { target = s.querySelector('.land'); pan.tx = e.clientX / innerWidth * 2 - 1; pan.ty = e.clientY / innerHeight * 2 - 1; } if (!raf) raf = requestAnimationFrame(glide); }, { passive: true });

  /* ── 글자. 제목은 한 글자씩, 설명은 낱말마다 반응한다. 읽어 주는 이름은 그대로 둔다 ── */
  function letters(node) {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 1) { if (n.tagName !== 'BR' && !n.closest('h1 > span')) letters(n); continue; }
      const out = document.createDocumentFragment();
      n.data.split(/(\s+)/).forEach(word => { if (!word.trim()) return out.append(word); const w = Object.assign(document.createElement('span'), { className: 'word' }); for (const c of word) { const s = Object.assign(document.createElement('span'), { className: 'ch', textContent: c }); s.dataset.c = c; w.append(s); } out.append(w); });
      n.replaceWith(out);
    }
  }
  all('h1, .stop h2, .end-board h2').forEach(h => { h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim()); letters(h); h.classList.add('split'); });
  const bounce = (c, high) => { if (calm.matches || c.busy) return; c.busy = true; c.animate([{ transform: 'none' }, { transform: `translateY(${-high}%) rotate(${Math.random() * 16 - 8}deg) scale(1.06)` }, { transform: 'scale(1.08, .88)', offset: .75 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }).onfinish = () => { c.busy = false; }; };
  const paints = ['#ffd75e', '#ff8a78', '#8fd3f7', '#7fdcae', '#cdbdf7', '#fff'];
  document.addEventListener('pointerover', e => { const c = e.target.closest?.('.ch'); if (c) bounce(c, 22); });
  document.addEventListener('click', e => {
    const c = e.target.closest?.('.ch'); if (!c) return;
    const row = all('.ch', c.closest('.split')), i = row.indexOf(c), color = paints[(c.closest('.split').turn = (c.closest('.split').turn ?? -1) + 1) % paints.length];
    row.forEach((n, k) => setTimeout(() => { bounce(n, 34); n.style.color = color; }, calm.matches ? 0 : Math.abs(k - i) * 45)); burst(e.clientX, e.clientY, { n: 8, wide: 60 });
  });
  all('.stop .text > p:not(.go), .hero-copy > p:not(.go)').forEach(p => { const walk = document.createTreeWalker(p, 4), list = []; while (walk.nextNode()) list.push(walk.currentNode); list.filter(n => !n.parentNode.closest('a, [data-count]')).forEach(n => { const out = document.createDocumentFragment(); n.data.split(/(\s+)/).forEach(w => out.append(w.trim() ? Object.assign(document.createElement('span'), { className: 'w', textContent: w }) : w)); n.replaceWith(out); }); });

  /* ── 단추: 누른 자리에서 별이 튄다 ── */
  document.addEventListener('pointerdown', e => { if (e.target.closest?.('.go a, .go button, .book-bar button, .book-bar a, .sign a, .stops a, .reel-list a') && !e.button) burst(e.clientX, e.clientY, { n: 9, wide: 60 }); });

  /* ── 옆 선로 ── */
  const sections = all('.stop[data-name]'), rider = document.querySelector('.rider');
  sections.forEach((s, i) => { const m = Object.assign(document.createElement('div'), { className: 'marker', textContent: i + 1 }); m.setAttribute('aria-hidden', 'true'); s.append(m); });
  all('.stops a').forEach((a, i) => { a.style.setProperty('--c', getComputedStyle(sections[i]).backgroundColor); a.dataset.no = i + 1; if (sections[i].matches('.cinema, .snow')) a.style.setProperty('--n', '#fff'); });
  const line = document.querySelector('.rail');
  function lay() {   // 첫 화면의 휘어진 선로
    const w = line.clientWidth, h = line.clientHeight, r = 78, x = 30, y = 30; if (!w) return;
    const p = d => `M${w} ${y + d}H${x + r}A${r - d} ${r - d} 0 0 0 ${x + d} ${y + r}V${h + 4}`;
    line.innerHTML = `<svg width="${w}" height="${h}"><g fill="none"><path d="${p(0)}" stroke="#25224d" stroke-width="58" stroke-dasharray="20 14"/><path d="${p(0)}" stroke="#d99a63" stroke-width="50" stroke-dasharray="12 22" stroke-dashoffset="-4"/>${[-14, 14].map(d => `<path d="${p(d)}" stroke="#25224d" stroke-width="13"/><path d="${p(d)}" stroke="#fff" stroke-width="5"/>`).join('')}</g></svg>`;
  }
  lay(); new ResizeObserver(lay).observe(line);
  window.PLAY = { burst };

  /* 전철을 누르면 경적을 울리듯 말한다 */
  const say = Object.assign(document.createElement('p'), { className: 'toot' }), talk = ['뿌뿌!', '꽉 잡으세요', '경치 좋죠?', '개굴! 저도 탔어요', '다음 역으로 출발!']; let n = 0, hush = 0;
  const box = rider.querySelector('.train3d'); box.append(say);
  function toot(text) { say.textContent = text; say.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => say.classList.remove('on'), 1900); }
  box.addEventListener('click', e => { toot(talk[n++ % talk.length]); burst(e.clientX, e.clientY, { n: 8, wide: 60 }); window.train?.honk(); if (!window.train) hop(box.querySelector('svg')); });
  let now = null;   // 지금 역의 번호판이 켜진다
  const mark = () => { const mid = innerHeight / 2, s = sections.find(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }); if (s === now) return; now?.querySelector('.marker').classList.remove('on'); now = s; if (s) { s.querySelector('.marker').classList.add('on'); toot(`${s.dataset.name}역!`); } };
  let soon = 0; addEventListener('scroll', () => { soon ||= requestAnimationFrame(() => { soon = 0; mark(); }); }, { passive: true });
})();
