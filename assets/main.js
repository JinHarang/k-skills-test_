// 첫 화면의 전철과 섬, 역 이동, 역 도착 동작, 영상 플레이어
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
const chat = () => speak(lines[turn++ % lines.length]);

/* ── 노선도 ── */
function drive(stop) {   // 2D 전철
  here = stop;
  if (!wide.matches || root.classList.contains('has-island')) { ride.style.transform = ''; return; }
  const max = ride.parentElement.clientWidth - ride.offsetLeft - ride.offsetWidth - 12;
  const x = stop.parentElement.offsetLeft + stop.offsetLeft + stop.offsetWidth / 2 - ride.offsetLeft - ride.offsetWidth / 2;
  ride.style.transform = `translateX(${Math.min(Math.max(x, 0), max)}px)`;
}
function arrive(i) {
  drive(stops[i]); island?.goTo(i); speak(`이번 역은 ${name(i)}입니다`);
  stops.forEach((s, n) => s.classList.toggle('on', n === i));
}
function depart() { island?.release(); stops.forEach(s => s.classList.remove('on')); }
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

/* ── 3D 섬. 불러오지 못하면 2D 노선도로 돌아간다 ── */
function flatMap() { island = null; root.classList.remove('has-island'); hero.classList.remove('island-on', 'night'); flatArt(); }
function flatArt() { document.querySelectorAll('.staged').forEach(s => s.classList.remove('staged')); }
/* 역마다의 입체 장면. 원래 그림은 3D가 안 될 때 쓴다 */
const staged = root.classList.contains('has-island') ? sections.filter(s => s.dataset.scene).map(section => {
  const art = section.querySelector('.art'), images = [...art.querySelectorAll('img')], canvas = document.createElement('canvas');
  canvas.className = 'scene'; canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', art.getAttribute('aria-label') || art.querySelector('svg')?.getAttribute('aria-label') || images.map(i => i.alt).filter(Boolean).join('. ') || section.dataset.name);
  section.querySelector('.text').after(canvas); section.classList.add('staged');
  const reel = [...section.querySelectorAll('.reel-list a')].map(a => { const [w, h] = (a.dataset.ratio || '16/9').split('/'); return { poster: a.querySelector('img'), clip: a.dataset.clip, ratio: w / h, open: () => a.click() }; });
  return { canvas, section, images, reel, kind: section.dataset.scene, play: () => section.querySelector('a[href$=".mp4"]')?.click(), fail: flatArt };
}) : [];
if (root.classList.contains('has-island')) {
  import(`./island/island.min.js${V}`).then(({ createIsland, createStages, createRider }) => {
    const stage = $('stage'), say = $('islandSay'), canvas = $('island');
    let hovered = null;
    island = createIsland(canvas, {
      stations: sections.map(s => s.dataset.build || s.id),
      still: calm.matches,
      onPick: i => { if (i === 'train') chat(); else visit(i); },
      onHover: i => { if (i !== null) arrive(i); else if (hovered !== null) depart(); hovered = i; },
      onTrain: (x, y) => {
        const w = say.offsetWidth / 2 + 8;
        say.style.transform = `translate(${Math.max(w, Math.min(stage.clientWidth - w, x))}px, ${Math.max(0, y - say.offsetHeight - 14)}px) translateX(-50%)`;
      },
    });
    const fit = () => island?.resize(wide.matches ? { x: .675, y: .56, w: .63, h: .98 } : { x: .5, y: .5, w: .98, h: .98 });
    fit(); new ResizeObserver(fit).observe(stage);
    canvas.addEventListener('island-lost', flatMap);
    const button = $('night');
    let dark = false; try { dark = localStorage.getItem('night') === '1'; } catch {}
    const paint = now => { hero.classList.toggle('night', dark); island?.setNight(dark, now); button.setAttribute('aria-pressed', dark); button.textContent = dark ? '낮 풍경 보기' : '밤 풍경 보기'; };
    paint(true);
    button.addEventListener('click', () => { dark = !dark; try { localStorage.setItem('night', dark ? '1' : '0'); } catch {} paint(false); });
    hero.classList.add('island-on');
    try { window.stages = createStages(staged, { calm: calm.matches }); dispatchEvent(new Event('stages')); } catch (e) { console.warn('입체 장면 대신 그림을 보여 줍니다.', e); flatArt(); }
    const box = document.querySelector('.train3d'), track = document.createElement('canvas'); box.prepend(track); box.classList.add('live');
    track.addEventListener('rider-lost', () => { box.classList.remove('live'); track.remove(); window.train = null; });
    try { window.train = createRider(track, { calm: calm.matches }); } catch { box.classList.remove('live'); track.remove(); }
  }).catch(e => { console.warn('3D 섬을 불러오지 못해 노선도로 보여 줍니다.', e); flatMap(); });
}

/* ── 역 도착: 그림을 움직이고, 느린 무료 서버는 미리 깨운다 ── */
const seen = new IntersectionObserver(list => {
  for (const e of list) if (e.isIntersecting) { e.target.closest('.stop').classList.add('here'); seen.unobserve(e.target); }
}, { threshold: .35 });
sections.forEach(s => seen.observe(s.querySelector('.scene') || s.querySelector('.art')));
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
