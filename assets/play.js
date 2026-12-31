/*
 * 만지면 반응하는 것들: 배경의 장난감, 글자, 단추, 옆 선로의 전철.
 * 장식이라 몰라도 되는 것뿐이다. 움직임 줄이기를 켜면 튀거나 날아다니지 않고 불만 켜진다.
 */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover)');
  const all = (q, e = document) => [...e.querySelectorAll(q)];
  const spring = 'cubic-bezier(.3, 1.6, .5, 1)';
  const move = (el, frames, time = 600, easing = 'ease-out') => { if (!calm.matches) el.animate(frames, { duration: time, easing }); };

  /* 누른 자리에서 튀는 조각. 앞쪽 입체 장면과 같은 재질로 구운 그림이다(island/props.js) */
  const SKIN = { star: ['gold', 'coral', 'sky', 'lilac', 'white'], dot: ['leaf', 'mint'], drop: ['blue', 'sky'] };
  function burst(x, y, { n = 12, shape = 'star', skin = SKIN[shape], fall = 90, wide = 80 } = {}) {
    if (calm.matches) return;
    for (let i = 0; i < n; i++) {
      const b = new Image(), a = i / n * 6.283 + Math.random() * .5, d = wide * (.6 + Math.random() * .8), s = (shape === 'dot' ? 13 : 20) + Math.random() * 14 + (Theme.bit && i % 2 ? 9 : 0), drop = shape === 'drop';
      const own = Theme.bit && i % 2 && (shape === 'star' || shape === 'dot'); b.src = LAND.url(own ? Theme.bit : `bit-${shape}-${skin[i % skin.length]}`); b.alt = ''; b.className = 'bit'; b.style.cssText = `left:${x}px;top:${y}px;width:${s}px;margin:${-s / 2}px`; document.body.append(b);
      const end = `translate(${Math.cos(a) * d}px, ${drop ? fall + Math.random() * 60 : Math.sin(a) * d + fall * .5}px) rotate(${drop ? 0 : Math.random() * 360 - 180}deg) scale(.3)`;
      const mid = drop ? `translate(${Math.cos(a) * d * .7}px, ${-20 - Math.random() * 30}px) scale(1)` : `translate(${Math.cos(a) * d * .85}px, ${Math.sin(a) * d - 26}px) rotate(${Math.random() * 120 - 60}deg) scale(1)`;
      b.animate([{ transform: 'translate(0, 0) scale(.3)' }, { transform: mid, offset: .4, easing: 'ease-in' }, { opacity: 1, offset: .8 }, { transform: end, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: 'ease-out' }).onfinish = () => b.remove();
    }
  }
  /* 처음 누를 때 늦게 나오지 않도록 미리 받아 둔다 */
  const early = () => ['ring', ...Object.keys(ART).filter(n => /^(bit-|flower|fish)/.test(n))].forEach(n => { new Image().src = LAND.url(n); });
  addEventListener('load', () => (window.requestIdleCallback || setTimeout)(early));

  /* ── 배경의 장난감 ── */
  const hop = el => move(el, [{ transform: 'none' }, { transform: 'scale(1.12, .84)' }, { transform: 'translateY(-26px) scale(.94, 1.1)' }, { transform: 'scale(1.06, .94)' }, { transform: 'none' }], 620);
  const sway = (el, d = 10, time = 900) => move(el, [0, -d, d * .8, -d * .5, d * .25, 0].map(r => ({ transform: `rotate(${r}deg)` })), time, 'ease-in-out');
  const grin = el => { el.classList.add('awake'); clearTimeout(el.nap); el.nap = setTimeout(() => el.classList.remove('awake'), 2200); };
  const drops = { shape: 'drop', wide: 60, fall: 110, n: 10 }, snow = { skin: ['white', 'ice'], shape: 'dot' };
  const gold = { n: 12, skin: ['gold', 'gold', 'white'], wide: 70, fall: 130 };
  /* 나갔다가 반대쪽에서 돌아온다. 다 돌아올 때까지는 다시 누를 수 없다. slope는 줄이 기운 만큼이다 */
  const away = (el, far, time, lift, slope = 0) => { if (el.away || calm.matches) return; el.away = true; const at = d => `translate(${d}px, ${(d * slope + (Math.abs(d) > far / 2 ? lift : 0)).toFixed(1)}px)`; el.animate([{ transform: 'none' }, { transform: at(far), offset: .5 }, { transform: at(-far), offset: .5001 }, { transform: 'none' }], { duration: time, easing: 'ease-in-out' }).onfinish = () => { el.away = false; }; };
  const chain = el => { const line = [...el.parentNode.parentNode.children].map(g => g.firstElementChild).filter(t => t?.dataset.toy === el.dataset.toy).sort((a, b) => a.getBoundingClientRect().x - b.getBoundingClientRect().x), i = line.indexOf(el); line.forEach((t, n) => { const d = Math.abs(n - i); if (d < 4) setTimeout(() => sway(t, 18 - d * 4), d * 80); }); };
  const toys = {
    cloud(el, x, y) { grin(el); hop(el); burst(x, el.getBoundingClientRect().bottom, drops); },
    moon(el) { grin(el); sway(el, 14); },
    star(el, x, y) { move(el, [{ transform: 'none' }, { transform: 'scale(2.4) rotate(180deg)' }, { transform: 'rotate(360deg)' }], 700); burst(x, y, { n: 6, wide: 40, skin: ['gold', 'white'] }); },
    pine(el, x, y) { sway(el, 7); burst(x, y, el.closest('#snow, #weather') ? snow : { shape: 'dot', n: 9 }); },
    peak(el, x, y) { move(el, [0, -5, 5, -4, 3, 0].map(d => ({ transform: `translateX(${d}px)` })), 500); burst(x, y, { ...snow, n: 16, fall: 150 }); },
    /* 줄에 달린 장식은 옆의 것도 함께 흔들린다 */
    ornament(el, x, y) { chain(el); burst(x, y, { n: 8, wide: 60 }); },
    building(el) { el.classList.toggle('lit'); hop(el); },
    lamp(el) { el.classList.toggle('on'); sway(el, 3, 500); },
    window(el) { el.classList.toggle('dark'); },
    frame(el) { sway(el, 9); },
    /* 개인 비서의 방: 시계는 한 바퀴 돌아 지금 시각을 다시 가리킨다 */
    clock(el, x, y) { sway(el, 8, 600); tell(1); burst(x, y, { n: 7, wide: 60 }); }, plant(el, x, y) { sway(el, 5); burst(x, y, { shape: 'dot', n: 9 }); },
    dresser(el, x, y) { hop(el); burst(x, y, { n: 8, wide: 60 }); }, slippers(el) { hop(el); },
    grass(el, x, y) { sway(el, 26); sprout(el.closest('svg').querySelector('[data-zone=grass]'), x, y); },
    seat(el) { el.classList.toggle('sat'); hop(el); }, paper: el => { move(el, [{ transform: 'none' }, { transform: 'translate(20px, -90px) rotate(18deg)' }, { transform: 'translate(-14px, -50px) rotate(-14deg)' }, { transform: 'none' }], 1300, 'ease-in-out'); },
    coin(el, x, y) { move(el, [{ transform: 'none' }, { transform: 'translateY(-110px) scaleX(.1)' }, { transform: 'translateY(-130px)' }, { transform: 'translateY(-70px) scaleX(.1)' }, { transform: 'none' }], 800); burst(x, y - 40, { n: 6, wide: 40, skin: ['gold', 'white'] }); },
    plane(el) { move(el, [{ transform: 'none' }, { transform: 'translate(180px, -60px) rotate(-30deg)' }, { transform: 'translate(120px, -170px) rotate(-190deg)' }, { transform: 'translate(-60px, -70px) rotate(-330deg)' }, { transform: 'rotate(-360deg)' }], 1900, 'ease-in-out'); },
    /* 터지면 묶인 자리에서 새 풍선이 부풀어 오른다 */
    balloon(el, x, y) { burst(x, y, { n: 14, wide: 90 }); if (!calm.matches) el.animate([{ transform: 'none', opacity: 0 }, { transform: 'scale(.1)', opacity: 0, offset: .45 }, { transform: 'scale(.1)', opacity: 1, offset: .46 }, { transform: 'none', opacity: 1 }], { duration: 1900, easing: spring }); },
    pad(el, x, y) { move(el, [{ transform: 'none' }, { transform: 'translateY(9px) scale(1.08, .8)' }, { transform: 'translateY(-5px)' }, { transform: 'none' }], 700); burst(x, y, { ...drops, skin: ['white', 'ice', 'sky'], fall: 30, n: 8 }); },
    reed: el => sway(el, 16), 
    /* 숲에서는 잎이, 오두막에서는 별이, 폭포에서는 물이 튄다 */
    isle(el, x, y) { hop(el); const n = el.src; burst(x, y, n.includes('isle-fall') ? drops : n.includes('isle-wood') ? { shape: 'dot', n: 9 } : { n: 9, wide: 60 }); },
    /* 역마다의 소품. 불이 켜지는 것, 도는 것, 나갔다 오는 것, 튀는 것으로 나뉜다 */
    light(el) { el.classList.toggle('on'); sway(el, 2, 500); }, chorong(el) { el.classList.toggle('on'); chain(el); },
    signal(el) { el.step = ((el.step ?? 2) + 1) % 3; all('.bulb', el).forEach((b, i) => { b.style.opacity = +(i === el.step); }); },
    wheel(el, x, y) { const w = el.querySelector('.turn'); w.lap = (w.lap || 0) + 360; w.style.transform = `rotate(${w.lap}deg)`; burst(x, y, { n: 8, wide: 60 }); },
    airship(el) { away(el, 1200, 3600, -40); }, sled(el) { away(el, 900, 2600, 0); }, gondola(el) { away(el, 1500, 5200, 0, 84 / 1520); }, boat(el, x, y) { away(el, 420, 4200, 0); burst(x, y, { ...drops, skin: ['white', 'ice', 'sky'], fall: 30, n: 7 }); },
    piggy(el, x, y) { hop(el); burst(x, y - 30, gold); }, sack(el, x, y) { hop(el); burst(x, y, gold); }, cointree(el, x, y) { sway(el, 6); burst(x, y, { ...gold, fall: 180 }); },
    drape(el) { move(el, [1, .8, 1.05, .97, 1].map(s => ({ transform: `scaleY(${s})` })), 900, 'ease-in-out'); }, popcorn(el, x, y) { hop(el); burst(x, y - 30, { n: 16, shape: 'dot', skin: ['white'], wide: 90, fall: 140 }); },
    tower(el, x, y) { sway(el, 3); burst(x, y, { n: 8, wide: 60 }); }, entrance(el, x, y) { hop(el); burst(x, y, { n: 8, shape: 'dot' }); }, tent(el, x, y) { hop(el); burst(x, y, { n: 14 }); }, candy(el, x, y) { sway(el, 4); burst(x, y, { n: 12, skin: ['coral', 'lilac', 'sky'] }); }, gifts(el, x, y) { hop(el); burst(x, y, { n: 18, wide: 100 }); },
    /* 지구본은 스물네 방향으로 구운 그림을 넘겨 두 바퀴 돌고 제자리에 선다 */
    globe(el) {
      const im = el.querySelector('.spin'), t0 = performance.now(); if (calm.matches || el.spinning) return; el.spinning = true;
      const step = t => { const q = Math.min(1, (t - t0) / 3200), i = Math.round((1 - (1 - q) ** 3) * 48) % 24; im.setAttribute('x', -49 - i % 6 * 98); im.setAttribute('y', -199.9 - Math.floor(i / 6) * 98); if (q < 1) requestAnimationFrame(step); else el.spinning = false; }; requestAnimationFrame(step);
    },
    bin(el, x, y) { sway(el, 9, 600); burst(x, y - 20, { n: 8, shape: 'dot', skin: ['white'], wide: 90, fall: 120 }); },
    icecart(el, x, y) { hop(el); burst(x, y, { n: 10, skin: ['coral', 'sky', 'white'] }); }, gumball(el, x, y) { sway(el, 4, 500); burst(x, y, { n: 16, skin: ['gold', 'coral', 'sky', 'lilac'], fall: 170 }); }, mailbox(el, x, y) { move(el, [0, -7, 7, -5, 4, 0].map(d => ({ transform: `translateX(${d}px)` })), 500); burst(x, y - 20, { n: 7, skin: ['white', 'gold'], wide: 60 }); }, planter(el, x, y) { sway(el, 2, 500); burst(x, y, { n: 10, skin: ['coral', 'gold', 'white', 'lilac'] }); },
    hut(el, x, y) { hop(el); burst(x, y - 40, snow); }, skis(el, x, y) { sway(el, 9); burst(x, y, snow); }, penguin(el) { move(el, [['0', 0], ['-14px', -10], ['0', 8], ['-16px', -8], ['0', 6], ['0', 0]].map(([y, r]) => ({ transform: `translateY(${y}) rotate(${r}deg)` })), 1100, 'ease-in-out'); },
    mushroom(el, x, y) { move(el, [{ transform: 'none' }, { transform: 'scale(1.16, .72)' }, { transform: 'scale(.94, 1.12)' }, { transform: 'none' }], 620); burst(x, y, { shape: 'dot', skin: ['white', 'mint'], n: 10 }); }, bridge(el) { move(el, [0, 8, -4, 2, 0].map(d => ({ transform: `translateY(${d}px)` })), 600); },
    duck(el, x, y) { move(el, [{ transform: 'none' }, { transform: 'translate(40px, 5px) rotate(5deg)' }, { transform: 'translate(70px, 0)' }, { transform: 'translate(70px, 0) scaleX(-1)' }, { transform: 'translate(20px, 5px) scaleX(-1) rotate(5deg)' }, { transform: 'scaleX(-1)' }, { transform: 'none' }], 3000, 'ease-in-out'); burst(x, y, { ...drops, skin: ['white', 'ice', 'sky'], fall: 20, n: 6 }); },
    dragonfly(el) { move(el, [{ transform: 'none' }, { transform: 'translate(150px, -50px) rotate(-14deg)' }, { transform: 'translate(230px, 50px) rotate(16deg)' }, { transform: 'translate(-90px, 30px) rotate(8deg)' }, { transform: 'none' }], 2200, 'ease-in-out'); },
    camera(el, x, y) { hop(el); burst(x, y - 20, { n: 12, skin: ['white', 'gold'] }); }, clapper(el, x, y) { move(el, [0, -14, 5, 0].map(r => ({ transform: `rotate(${r}deg)` })), 380); burst(x, y, { n: 9, wide: 60 }); }, filmcan(el) { move(el, [0, 34, -8, 0].map(d => ({ transform: `translateX(${d}px) rotate(${d / 5}deg)` })), 1000, 'ease-in-out'); }, hotair(el) { move(el, [{ transform: 'none' }, { transform: 'translate(40px, -110px) rotate(4deg)' }, { transform: 'translate(70px, -30px) rotate(-3deg)' }, { transform: 'none' }], 3600, 'ease-in-out'); },
    /* 서울 이야기의 마당, 캐릭터샵, 버스 안 */
    house(el, x, y) { hop(el); burst(x, y, { n: 8, wide: 60 }); }, sonamu(el, x, y) { sway(el, 5); burst(x, y, { shape: 'dot', n: 9 }); }, jars(el, x, y) { hop(el); burst(x, y - 20, { n: 8, skin: ['white', 'gold'] }); },
    rack(el, x, y) { sway(el, 3, 500); burst(x, y, { n: 10, skin: ['coral', 'lilac', 'gold'] }); }, cabinet(el, x, y) { hop(el); burst(x, y, { n: 14, wide: 90 }); }, bags(el, x, y) { hop(el); burst(x, y - 20, { n: 16, wide: 90 }); }, display(el, x, y) { hop(el); burst(x, y - 20, { n: 14, wide: 100 }); }, mascot(el, x, y) { hop(el); burst(x, y, { n: 12, skin: ['gold', 'coral', 'white'] }); },
    busseat(el) { hop(el); },
    /* 오른쪽으로 달려 나갔다가 왼쪽에서 돌아온다 */
    car(el, x, y) { burst(x, y, { n: 6, wide: 40, skin: ['white', 'ice'], shape: 'dot' }); if (el.away || calm.matches) return; el.away = true; const k = el.classList.contains('lefty') ? -1 : 1, far = 1600 * k / el.parentNode.transform.baseVal[1].matrix.a; el.animate([{ transform: 'none' }, { transform: `translateX(${-22 * k}px) scale(.94, 1.06)`, offset: .1 }, { transform: `translateX(${far}px)`, offset: .5 }, { transform: `translateX(${-far}px)`, offset: .5001 }, { transform: `translateX(${16 * k}px) scale(1.04, .96)`, offset: .94 }, { transform: 'none' }], { duration: 3200, easing: 'ease-in-out' }).onfinish = () => { el.away = false; }; },
  };

  /* 벽시계 */
  let laps = 0; const tell = (more = 0) => { laps += more; const d = new Date(), m = d.getMinutes(), h = d.getHours() % 12; all('.land .hour').forEach(e => { e.style.transform = `rotate(${laps * 360 + h * 30 + m / 2}deg)`; }); all('.land .minute').forEach(e => { e.style.transform = `rotate(${laps * 360 + m * 6}deg)`; }); };
  tell(); setInterval(tell, 20000); addEventListener('scenery', () => tell());

  /* ── 넓은 곳: 누른 자리에서 반응한다 ── */
  const draw = (html, x, y, s = 1) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`); g.innerHTML = `<g class="made">${html}</g>`; return g; };
  const spot = (zone, x, y) => new DOMPoint(x, y).matrixTransform(zone.getScreenCTM().inverse());
  /* 불러오는 동안에도 자리는 정해져 있다 */
  function sprout(zone, x, y) {   // 풀밭에는 꽃이 핀다. 구역마다 열두 송이까지
    const p = spot(zone, x, y), svg = zone.ownerSVGElement, old = all('.flower', svg); if (old.length > 11) old[0].remove();
    const f = draw(LAND.now(`flower${Math.floor(Math.random() * 5)}`), p.x, p.y, .8 + Math.random() * .4);
    f.classList.add('flower'); svg.append(f); move(f.firstChild, [{ transform: 'scale(0)' }, { transform: 'scale(1.25)' }, { transform: 'scale(.92)' }, { transform: 'none' }], 520);
  }
  function ripple(zone, x, y, big = 1) {
    if (calm.matches) return; const p = spot(zone, x, y), g = draw('', p.x, p.y);
    g.classList.add('ring'); g.innerHTML = [0, 1, 2].slice(0, big > .7 ? 3 : 1).map(() => `<g class="made">${LAND.now('ring')}</g>`).join(''); zone.after(g);
    [...g.children].forEach((e, i) => { const a = e.animate([{ transform: 'scale(.05)', opacity: .95 }, { transform: `scale(${big * (1 + i * .35)})`, opacity: 0 }], { duration: 1100, delay: i * 170, easing: 'ease-out', fill: 'both' }); if (i === g.children.length - 1) a.onfinish = () => g.remove(); });
  }
  const zones = {
    grass(zone, x, y) { sprout(zone, x, y); stir(x, y, 1, 150); },
    snow(zone, x, y) { burst(x, y, { ...snow, n: 14 }); },
    water(zone, x, y) {
      ripple(zone, x, y); stir(x, y, 1, 230); burst(x, y, { ...drops, skin: ['white', 'ice', 'sky'], fall: 20, n: 8 }); if (calm.matches) return;
      const p = spot(zone, x, y), fish = draw(LAND.now(`fish${Math.floor(Math.random() * 3)}`), p.x, p.y); zone.ownerSVGElement.append(fish);
      fish.firstChild.animate([{ transform: 'translate(-60px, 20px) rotate(-60deg)', opacity: 0 }, { transform: 'translate(-44px, -50px) rotate(-45deg)', opacity: 1, offset: .2 }, { transform: 'translate(0, -110px) rotate(0deg)', offset: .5 }, { transform: 'translate(44px, -50px) rotate(50deg)', opacity: 1, offset: .82 }, { transform: 'translate(60px, 20px) rotate(65deg)', opacity: 0 }], { duration: 950 }).onfinish = () => { fish.remove(); if (zone.isConnected) ripple(zone, x + 50, y, .7); };
    },
    road(zone, x, y) {   // 새 차가 그 자리를 지나간다. 한 번에 네 대까지
      const svg = zone.ownerSVGElement, p = spot(zone, x, y); burst(x, y, { n: 6, wide: 40, skin: ['white', 'ice'], shape: 'dot' }); if (calm.matches || all('.passing', svg).length > 3) return;
      const left = Math.random() < .5, c = draw(`<g transform="scale(${left ? -1 : 1} 1)">${LAND.now(`car${Math.floor(Math.random() * 3)}`)}</g>`, 720, Math.max(560, Math.min(764, p.y)));
      c.classList.add('passing'); svg.append(c); c.firstChild.animate([{ transform: `translateX(${left ? 860 : -860}px)` }, { transform: `translateX(${left ? -860 : 860}px)` }], { duration: 2300 + Math.random() * 900 }).onfinish = () => c.remove();
    },
    night(zone, x, y) {   // 별똥별
      stir(x, y, 1, 260); burst(x, y, { n: 6, wide: 34, skin: ['gold', 'white'] }); if (calm.matches) return; const p = spot(zone, x, y), s = draw('<path d="M0 0L-170-74" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><path d="M0 0L-80-35" stroke="#ffd75e" stroke-width="8" stroke-linecap="round"/><g transform="scale(1.5)">' + LAND.now('bit-star-gold') + '</g>', p.x, p.y);
      zone.ownerSVGElement.append(s); s.firstChild.animate([{ transform: 'translate(-60px, -26px)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translate(520px, 226px)', opacity: 0 }], { duration: 1100, easing: 'ease-in' }).onfinish = () => s.remove();
    },
  };

  /* 스치기만 해도 둘레의 풀, 갈대, 깃발, 연잎, 별이 흔들린다 */
  const soft = '[data-toy=grass], [data-toy=reed], [data-toy=chorong], [data-toy=ornament], [data-toy=pad], [data-toy=star]';
  function stir(x, y, dir, reach = 80) {
    if (calm.matches) return; const land = document.elementsFromPoint(x, y).map(n => n.closest?.('.hero, .stop, footer')).find(Boolean)?.querySelector('.land'); if (!land) return; const now = performance.now();
    for (const el of land.soft ??= all(soft, land)) {
      if (now - (el.stirred || 0) < 700) continue; const r = el.getBoundingClientRect(), d = Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y); if (d > reach) continue; el.stirred = now; const k = 1 - d / reach * .6;
      if (el.dataset.toy === 'pad') move(el, [{ transform: 'none' }, { transform: `translateY(${6 * k}px) scale(1.04, .9)` }, { transform: `translateY(${-3 * k}px)` }, { transform: 'none' }], 800); else if (el.dataset.toy === 'star') move(el, [{ transform: 'none' }, { transform: 'scale(1.9) rotate(90deg)' }, { transform: 'none' }], 650); else sway(el, -dir * (el.dataset.toy === 'reed' ? 9 : 24) * k, 850);
    }
  }
  const brush = { seat: el => move(el, [{ transform: 'none' }, { transform: 'scale(1.05, .9)' }, { transform: 'translateY(-9px)' }, { transform: 'none' }], 380), car: el => { if (!el.away) move(el, [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-3deg)' }, { transform: 'translateY(0) rotate(2deg)' }, { transform: 'none' }], 420); }, balloon: el => sway(el, 7, 1500) };
  /* 3D 화면이 배경 위에 있어도 그 자리에 있는 장난감을 찾는다. 3D 물건을 누른 것은 건드리지 않는다 */
  const free = 'a, button, input, dialog, .text, .hours, .reel-list, .book3d, .sign, .end-board, .hero-copy > *, .stops, .stops-go, .train3d, .drawer';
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

  /* 휴대폰에서는 손가락이 스치거나 화면을 넘길 때, 또 기기를 기울일 때 같은 반응을 한다. 3D 무대에는 lean으로 알린다 */
  if (!mouse.matches) {
    const place = n => { const s = !n?.closest?.('.book3d') && n?.closest?.('.hero, .stop, footer'); if (s) target = s.querySelector('.land'); };
    const lean = (x, y) => { pan.tx = x; pan.ty = y; dispatchEvent(new CustomEvent('lean', { detail: { x, y } })); if (!raf) raf = requestAnimationFrame(glide); };
    const touch = e => { const t = e.touches[0], n = document.elementFromPoint(t.clientX, t.clientY); if (!n) return; at = { clientX: t.clientX, clientY: t.clientY, target: n }; place(n); lean(t.clientX / innerWidth * 2 - 1, t.clientY / innerHeight * 2 - 1); };
    const lift = () => { at = null; over?.classList.remove('over'); over = null; lean(0, 0); };
    let held = false, looked = 0, base = null; const unit = v => Math.max(-1, Math.min(1, v / 16));
    addEventListener('touchstart', e => { held = true; touch(e); }, { passive: true }); addEventListener('touchmove', touch, { passive: true });
    for (const end of ['touchend', 'touchcancel']) addEventListener(end, e => { if (!e.touches.length) { held = false; lift(); } }, { passive: true });
    /* shortcut: 아이폰은 기울기를 쓰려면 허락 창을 띄워야 해서 손가락 반응만 한다. 원하면 단추를 만들어 DeviceOrientationEvent.requestPermission()을 부른다 */
    addEventListener('deviceorientation', e => {
      if (held || calm.matches || e.gamma === null) return; const side = (screen.orientation?.angle || 0) % 180, now = [side ? e.beta : e.gamma, side ? e.gamma : e.beta];
      base = base ? base.map((b, i) => (Math.abs(now[i] - b) > 60 ? now[i] : b + (now[i] - b) * .015)) : now;   // 쥐고 있는 자세를 가운데로 삼는다
      if (performance.now() - looked > 300) { looked = performance.now(); place(document.elementFromPoint(innerWidth / 2, innerHeight / 2)); } lean(unit(now[0] - base[0]), unit(now[1] - base[1]));
    });
  }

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
  /* 노선도와 역 번호의 동그라미. 무지개 차례로 이어지는 여덟 색을 되풀이한다 */
  const TINT = ['#ff9d90', '#ffbd7a', '#ffdc6b', '#b5e38a', '#7fdcb4', '#8ad3f5', '#a9b8fa', '#f7a8cf'];
  all('.stops a').forEach((a, i) => { a.dataset.no = i + 1; const c = TINT[i % TINT.length]; a.style.setProperty('--c', c); sections[i].style.setProperty('--no', c); });
  const line = document.querySelector('.rail');
  function lay() {   // 첫 화면의 휘어진 선로
    const w = line.clientWidth, h = line.clientHeight, r = 78, x = 30, y = 30; if (!w) return;
    const p = d => `M${w} ${y + d}H${x + r}A${r - d} ${r - d} 0 0 0 ${x + d} ${y + r}V${h + 4}`;
    line.innerHTML = `<svg width="${w}" height="${h}"><g fill="none"><path d="${p(0)}" stroke="#25224d" stroke-width="58" stroke-dasharray="20 14"/><path d="${p(0)}" style="stroke:var(--tie, #d99a63)" stroke-width="50" stroke-dasharray="12 22" stroke-dashoffset="-4"/>${[-14, 14].map(d => `<path d="${p(d)}" stroke="#25224d" stroke-width="13"/><path d="${p(d)}" stroke="#fff" stroke-width="5"/>`).join('')}</g></svg>`;
  }
  lay(); new ResizeObserver(lay).observe(line);
  window.PLAY = { burst };

  /* 전철을 누르면 경적을 울리듯 말한다 */
  const say = Object.assign(document.createElement('p'), { className: 'toot' }), talk = ['뿌뿌!', '꽉 잡으세요', '경치 좋죠?', '개굴! 저도 탔어요', '다음 역으로 출발!']; let n = 0, hush = 0;
  const box = rider.querySelector('.train3d'); box.append(say);
  function toot(text) { say.textContent = text; say.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => say.classList.remove('on'), 1900); }
  box.addEventListener('click', e => { const words = [...Theme.talk, ...talk]; toot(words[n++ % words.length]); burst(e.clientX, e.clientY, { n: 8, wide: 60 }); window.train?.honk(); window.trolley?.honk(); if (!window.train && !window.trolley) hop(box.querySelector('.still') || box.querySelector('svg')); });
  let now = null;   // 지금 역의 번호판이 켜진다
  const mark = () => { const mid = innerHeight / 2, s = sections.find(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }); if (s === now) return; now?.querySelector('.marker').classList.remove('on'); now = s; if (s) { s.querySelector('.marker').classList.add('on'); toot(`${s.dataset.name}역!`); } };
  let soon = 0; addEventListener('scroll', () => { soon ||= requestAnimationFrame(() => { soon = 0; mark(); }); }, { passive: true });
})();
