// 첫 화면의 전철과 섬, 역 이동, 역 도착 동작, 영상 플레이어
/* 이 파일의 버전(?v=). 다른 파일이 예전 것이어도 멈추지 않게 스스로 읽는다 */
const VER = new URL(document.currentScript.src).search;
const $ = id => document.getElementById(id);
const root = document.documentElement;
const hero = document.querySelector('.hero');
const ride = $('ride');
// 작품 구역이 원본이다. 노선도, 섬, 표지판, 역 개수는 모두 여기서 만든다
const sections = [...document.querySelectorAll('.stop[data-name]')];
const stops = sections.map(s => Object.assign(document.createElement('a'), { href: `#${s.id}`, textContent: s.dataset.name }));
document.querySelector('.stops').append(...stops);
const korean = n => (n > 99 ? `${n}` : ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'][Math.floor(n / 10)] + ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'][n % 10]).replace(/^스물$/, '스무');
document.querySelectorAll('[data-count]').forEach(e => { e.textContent = korean(e.dataset.count === 'reel' ? document.querySelectorAll('.reel-list li').length : stops.length); });
const wide = matchMedia('(min-width: 861px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const lines = ['칙칙폭폭! 반가워요', '다음 역은 놀이터역입니다', '오늘도 좋은 하루 보내세요', '출입문 닫습니다'];
const name = i => stops[i].textContent;
let turn = 0;
let here = stops[0];
let island = null;

function speak(text) { $('say').textContent = text; $('islandSay').textContent = text; }
const chat = () => { const list = Theme.line ? [Theme.line, ...lines] : lines; speak(list[turn++ % list.length]); };

/* ── 노선도 ── */
function drive(stop) {   // 2D 전철
  here = stop;
  if (!wide.matches || root.classList.contains('has-island')) { ride.style.transform = ''; return; }
  const max = ride.parentElement.clientWidth - ride.offsetLeft - ride.offsetWidth - 12;
  const x = stop.parentElement.offsetLeft + stop.offsetLeft + stop.offsetWidth / 2 - ride.offsetLeft - ride.offsetWidth / 2;
  ride.style.transform = `translateX(${Math.min(Math.max(x, 0), max)}px)`;
}
function arrive(i) {
  drive(stops[i]); guide()?.goTo(i); speak(`이번 역은 ${name(i)}입니다`);
  stops.forEach((s, n) => s.classList.toggle('on', n === i));
}
/* 역이 한 줄에 다 안 들어가면 화살표, 마우스 끌기, 휠로 넘긴다 */
const bar = document.querySelector('.stops'), arrows = document.querySelector('.stops-go'), [back, next] = arrows.children;
const room = () => bar.scrollWidth - bar.clientWidth;
function ends() { const far = room(); arrows.hidden = far < 2; bar.classList.toggle('long', far >= 2); back.disabled = bar.scrollLeft < 2; next.disabled = bar.scrollLeft > far - 2; bar.classList.toggle('more-l', !back.disabled && far >= 2); bar.classList.toggle('more-r', !next.disabled && far >= 2); }
const slide = n => bar.scrollBy({ left: n * bar.clientWidth * .6, behavior: calm.matches ? 'auto' : 'smooth' });
back.addEventListener('click', () => slide(-1)); next.addEventListener('click', () => slide(1));
bar.addEventListener('scroll', ends, { passive: true }); new ResizeObserver(ends).observe(bar);
bar.addEventListener('wheel', e => {   // 끝까지 넘기면 평소처럼 페이지가 움직인다
  if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const to = Math.min(room(), Math.max(0, bar.scrollLeft + e.deltaY * (e.deltaMode ? 30 : 1)));
  if (Math.abs(to - bar.scrollLeft) >= 1) { e.preventDefault(); bar.scrollLeft = to; }
}, { passive: false });
let grab = null, dragged = false;
bar.addEventListener('dragstart', e => e.preventDefault());
bar.addEventListener('pointerdown', e => { dragged = false; if (e.pointerType === 'mouse' && !e.button && room() > 1) grab = { x: e.clientX, left: bar.scrollLeft }; });
addEventListener('pointermove', e => { if (!grab) return; const d = e.clientX - grab.x; if (Math.abs(d) > 5) { dragged = true; bar.classList.add('pull'); } if (dragged) bar.scrollLeft = grab.left - d; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { grab = null; bar.classList.remove('pull'); });
bar.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);   // 끌다가 놓은 것은 누른 것이 아니다
function depart() { guide()?.release(); stops.forEach(s => s.classList.remove('on')); }
function visit(i) {   // 역 표시가 화면 가운데의 전철과 만나도록 맞춘다
  const section = sections[i];
  history.pushState(null, '', stops[i].hash);
  section.scrollIntoView({ block: wide.matches && section.offsetHeight <= innerHeight ? 'center' : 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  section.querySelector('.btn').focus({ preventScroll: true });
}
const plain = e => !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey);
$('train').addEventListener('click', chat);
stops.forEach((stop, i) => {
  stop.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') arrive(i); });
  stop.addEventListener('pointerleave', depart);
  stop.addEventListener('focus', () => arrive(i));
  stop.addEventListener('blur', depart);
  stop.addEventListener('click', e => { if (plain(e)) { e.preventDefault(); visit(i); } });
});
addEventListener('resize', () => drive(here));

/* ── 3D 섬과 역의 입체 장면. 3D를 못 쓰거나 도중에 끊기면 같은 모습의 그림(assets/still)을 보여 주고, 돌아오면 이어서 움직인다 ── */
root.classList.add('has-island');
const picture = (file, alt = '') => Object.assign(new Image(), { className: 'still', alt, decoding: 'async', src: `assets/still/${file}.webp${VER}` });
const staged = sections.filter(s => s.dataset.scene).map(section => {
  const art = section.querySelector('.art'), images = [...art.querySelectorAll('img')], canvas = document.createElement('canvas');
  const alt = art.getAttribute('aria-label') || art.querySelector('svg')?.getAttribute('aria-label') || images.map(i => i.alt).filter(Boolean).join('. ') || section.dataset.name;
  canvas.className = 'scene'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', alt);
  section.querySelector('.text').after(canvas); section.classList.add('staged');
  const reel = [...section.querySelectorAll('.reel-list a')].map(a => { const [w, h] = (a.dataset.ratio || '16/9').split('/'); return { poster: a.querySelector('img'), clip: a.dataset.clip, ratio: w / h, open: () => a.click() }; });
  const play = () => section.querySelector('a[href*=".mp4"]')?.click();
  for (const im of images) if (im.dataset.video) im.open = () => (section.querySelector(`a[href="${im.dataset.video}"]`) || im).click();   // 그림마다 여는 영상이 다른 역
  return { canvas, section, images, reel, alt, kind: section.dataset.scene, play };
});
/* 구워 둔 그림은 필요할 때 한 번만 넣는다. 그림이 없는 새 역은 원래 그림을 쓴다 */
let filled = false, filming = null;
const films = () => (filming ||= import(`./film.js${VER}`));   // 멈춘 그림을 움직이게 하는 재생기 (film.js)
const frame = p => { const w = document.createElement('div'); w.className = 'still'; w.append(p); p.className = ''; return w; };
const flatScenes = on => {
  root.classList.toggle('flat-scenes', on); if (!on || filled) return; filled = true;
  for (const s of staged) {
    const w = frame(picture(s.section.id, s.alt)), p = w.firstChild; w.classList.add('scene', 'on'); w.setAttribute('role', 'img'); w.setAttribute('aria-label', s.alt); p.loading = 'lazy'; p.onerror = () => { w.remove(); s.section.classList.remove('staged'); }; s.canvas.after(w); seen.observe(w);
    films().then(f => f.scene(w, s.section.id, { section: s.section, play: s.play, open: i => (s.reel[i] || s.images[i]).open() })).catch(() => {});
  }
};
let moving = null, hovered = null;   // moving: 3D 대신 도는 섬 영상
const guide = () => hero.classList.contains('flat') ? moving : island;
const hands = {
  onPick: i => { if (i === 'train') chat(); else visit(i); },
  onHover: i => { if (i !== null) arrive(i); else if (hovered !== null) depart(); hovered = i; },
  onTrain: (x, y) => {
    const say = $('islandSay'), w = say.offsetWidth / 2 + 8;
    say.style.transform = `translate(${Math.max(w, Math.min($('stage').clientWidth - w, x))}px, ${Math.max(0, y - say.offsetHeight - 14)}px) translateX(-50%)`;
  },
};
const flatIsland = on => { hero.classList.toggle('island-on', !on); hero.classList.toggle('flat', on); if (!on || $('stage').querySelector('.still')) return;
  const w = frame(picture('island')); w.setAttribute('role', 'img'); w.setAttribute('aria-label', $('island').getAttribute('aria-label')); $('stage').prepend(w); dressStill(); films().then(f => f.island(w, { ...hands, night: dark })).then(f => { moving = f; f?.setNight(dark); dressStill(); }).catch(() => {});
};
/* 3D 대신 도는 섬 영상은 기본 모습뿐이다. 테마를 고르면 그 테마의 멈춘 그림을 위에 얹는다 */
const dressStill = () => {
  const w = $('stage').querySelector('.still'); if (!w) return; let im = w.querySelector('.dressed'); moving?.freeze(!!Theme.name); w.classList.toggle('themed', !!Theme.name);
  if (!Theme.name) return im?.remove(); if (!im) { im = new Image(); im.className = 'dressed'; im.alt = ''; w.append(im); } im.src = `assets/still/island-${Theme.name}.webp${VER}`;
};
addEventListener('theme', ({ detail: { name, year, line } }) => { island?.setTheme(name, year); window.train?.setTheme?.(name); dressStill(); turn = line ? 1 : 0; speak(line || '저를 눌러 보세요'); });
const box = document.querySelector('.train3d'); let trolley = null;
const flatRider = on => { box.classList.toggle('live', !on); if (!on) return; if (trolley) return trolley.wake(); if (box.querySelector('.still')) return; box.prepend(picture('train')); films().then(f => f.rider(box)).then(t => { trolley = t; window.trolley = t; }).catch(() => {}); };

const nightButton = $('night');
let dark = false; try { dark = localStorage.getItem('night') === '1'; } catch {}
const paint = now => { hero.classList.toggle('night', dark); island?.setNight(dark, now); moving?.setNight(dark); nightButton.setAttribute('aria-pressed', dark); nightButton.textContent = dark ? '낮 풍경 보기' : '밤 풍경 보기'; };
paint(true);
nightButton.addEventListener('click', () => { dark = !dark; try { localStorage.setItem('night', dark ? '1' : '0'); } catch {} paint(false); });

window.train = null;   // id가 train인 단추와 이름이 겹쳐서 먼저 비워 둔다
let kit = null, tries = 0;
async function start() {
  try { kit ||= await import(`./island/island.min.js${VER || '?'}${tries ? `&r=${tries}` : ''}`); } catch (e) { console.warn('3D 파일을 불러오지 못했습니다.', e); }
  const part = (done, make, flat) => { if (done) return true; try { make(); flat(false); return true; } catch (e) { console.warn('3D 대신 그림을 보여 줍니다.', e); flat(true); return false; } };
  const need = () => { if (!kit) throw Error('3D 파일 없음'); };
  const ok = [
    part(island, () => {
      need(); const stage = $('stage'), canvas = $('island');
      island = kit.createIsland(canvas, {
        stations: sections.map(s => s.dataset.build || s.id),
        still: calm.matches, theme: Theme.name, year: Theme.year,
        ...hands,
      });
      const fit = () => island.resize(wide.matches ? { x: .675, y: .56, w: .63, h: .98 } : { x: .5, y: .5, w: .98, h: .98 });
      fit(); new ResizeObserver(fit).observe(stage); paint(true);
      canvas.addEventListener('island-lost', () => flatIsland(true)); canvas.addEventListener('island-back', () => flatIsland(false));
    }, flatIsland),
    part(window.stages, () => { need(); window.stages = kit.createStages(staged, { theme: () => Theme.name, dress: () => (Theme.look?.ice ? 'snow' : Theme.look?.deck || Theme.look?.leaf || ''), calm: calm.matches, onLost: () => flatScenes(true), onBack: () => flatScenes(false) }); dispatchEvent(new Event('stages')); }, flatScenes),
    part(window.train, () => {
      need(); const track = document.createElement('canvas'); box.prepend(track);
      try { window.train = kit.createRider(track, { calm: calm.matches }); window.train.setTheme(Theme.name); } catch (e) { track.remove(); throw e; }
      track.addEventListener('rider-lost', () => flatRider(true)); track.addEventListener('rider-back', () => flatRider(false));
    }, flatRider),
  ];
  /* 그래픽 장치가 잠깐 바쁜 것일 수 있어 몇 번 더 해 본다 */
  if (!ok.every(Boolean) && tries < 3) setTimeout(start, [4000, 15000, 60000][tries++]);
}

/* ── 역 도착: 그림을 움직이고, 느린 무료 서버는 미리 깨운다 ── */
const seen = new IntersectionObserver(list => {
  for (const e of list) if (e.isIntersecting) { e.target.closest('.stop').classList.add('here'); seen.unobserve(e.target); }
}, { threshold: .35 });
sections.forEach(s => seen.observe(s.querySelector('.scene') || s.querySelector('.art')));
start();
const wake = new IntersectionObserver(list => {
  for (const e of list) if (e.isIntersecting) { wake.unobserve(e.target); if (!navigator.connection?.saveData) fetch(e.target.dataset.wake, { mode: 'no-cors', credentials: 'omit' }).catch(() => {}); }
});
document.querySelectorAll('[data-wake]').forEach(s => wake.observe(s));

/* ── 역명판 ── */
const sign = $('sign'), signs = [$('signPrev'), $('signHere'), $('signNext')];
let now = -1;
function label(i) {
  if (i === now) return; now = i;
  const at = [i - 1, i + 1].map(n => (n < 0 ? ['노선도', '#top'] : n >= stops.length ? ['종점', '#end'] : [name(n), stops[n].hash]));
  signs[0].querySelector('span').textContent = at[0][0]; signs[0].hash = at[0][1]; signs[0].setAttribute('aria-label', `이전: ${at[0][0]}`);
  signs[2].querySelector('span').textContent = at[1][0]; signs[2].hash = at[1][1]; signs[2].setAttribute('aria-label', `다음: ${at[1][0]}`);
  signs[1].querySelector('b').textContent = name(i); signs[1].querySelector('small').textContent = `${i + 1} / ${stops.length}`;
  signs[1].setAttribute('aria-label', `이번 역 ${name(i)}, ${stops.length}개 중 ${i + 1}번째. 노선도로 가기`);
}
label(0); sign.hidden = false;
function track() {
  const mid = innerHeight / 2, i = sections.findIndex(s => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
  if (i >= 0) label(i);
  sign.classList.toggle('away', i < 0);
}
let queued = false;
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; track(); }); } }, { passive: true });
addEventListener('resize', track); track();
[signs[0], signs[2]].forEach(a => a.addEventListener('click', e => {
  const i = stops.findIndex(s => s.hash === a.hash);
  if (i < 0 || !plain(e)) return;
  e.preventDefault(); visit(i); a.focus({ preventScroll: true });   // 이어서 누를 수 있게 단추에 머문다
}));

/* ── 영상 플레이어. 스크립트가 없으면 링크가 파일을 연다 ── */
const player = $('player'), video = $('playerVideo');
const reel = [...document.querySelectorAll('.reel-list a')].map(a => ({ href: a.href, title: a.querySelector('b').textContent }));
let clip = -1;
function play(href, title) {
  clip = reel.findIndex(r => r.href === href);
  $('playerTitle').textContent = title; $('playerFile').href = href; $('playerError').hidden = true;
  for (const id of ['playerPrev', 'playerNext', 'playerCount']) $(id).hidden = clip < 0;
  $('playerCount').textContent = clip < 0 ? '' : `${clip + 1} / ${reel.length}`;
  video.src = href; if (!player.open) player.showModal();
  video.play().catch(() => {});   // 자동 재생이 막히면 재생 단추를 누르면 된다
}
const skip = d => { const r = reel[(clip + d + reel.length) % reel.length]; play(r.href, r.title); };
if (player.showModal) {
  document.addEventListener('click', e => {
    const a = e.target.closest('a:is([href$=".mp4"], [href*=".mp4?"])');
    if (!a || a.id === 'playerFile' || !plain(e)) return;
    e.preventDefault(); play(a.href, a.dataset.title || a.querySelector('b')?.textContent || a.textContent.trim());
  });
  video.addEventListener('loadedmetadata', () => player.classList.toggle('tall', video.videoHeight > video.videoWidth));
  video.addEventListener('error', () => { if (video.getAttribute('src')) $('playerError').hidden = false; });
  $('playerPrev').addEventListener('click', () => skip(-1)); $('playerNext').addEventListener('click', () => skip(1));
  $('playerClose').addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) { const r = player.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) player.close(); } });
  player.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); player.classList.remove('tall'); });
}
