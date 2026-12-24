// 영상과 최신 뉴스. 주가 화면(app.js)과는 따로 움직인다.
const $ = id => document.getElementById(id);

/* 맨 위 영상 */
const video = $('friends');
const toggle = $('friends-toggle');
const label = () => { toggle.textContent = video.paused ? '영상 재생' : '영상 멈추기'; };
video.addEventListener('play', label);
video.addEventListener('pause', label);
toggle.onclick = () => (video.paused ? video.play().catch(label) : video.pause());
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(label);
label();

/* 최신 뉴스: 종목 버튼을 누를 때마다 아직 안 본 최신 기사 3개 */
const seen = new Map(); // code -> 본 기사 id
let turn = 0;

function note(text, error = false) {
  const p = document.createElement('p');
  p.className = error ? 'news-note error' : 'news-note';
  p.textContent = text;
  $('news-list').replaceChildren(p);
}

function pick(code, items) {
  const old = seen.get(code) ?? new Set();
  let next = items.filter(i => !old.has(i.id)).slice(0, 3);
  if (next.length < Math.min(3, items.length)) { // 다 봤으면 최신 기사부터 다시
    old.clear();
    next = items.slice(0, 3);
  }
  for (const i of next) old.add(i.id);
  seen.set(code, old);
  return next;
}

const kst = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'short' });

function card(item) {
  const li = document.createElement('li');
  li.innerHTML = '<div class="thumb"><span>불러오는 중</span></div><div><a target="_blank" rel="noopener noreferrer"></a><p class="summary"></p><p class="when"></p></div>';
  const a = li.querySelector('a');
  a.href = item.url;
  a.textContent = item.title;
  a.insertAdjacentHTML('beforeend', '<span class="sr"> (새 탭에서 열림)</span>');
  li.querySelector('.summary').textContent = item.summary ?? '';
  li.querySelector('.when').textContent = [new URL(item.url).hostname.replace(/^www\./, ''), item.at && `${kst.format(new Date(item.at))} (한국 시각)`].filter(Boolean).join(', ');
  loadThumb(li.querySelector('.thumb'), item.id);
  return li;
}

async function loadThumb(box, id) {
  const none = () => { box.innerHTML = '<span>이미지 없음</span>'; };
  try {
    const { image } = await (await fetch(`/api/thumb/${id}`)).json();
    if (!image) return none();
    const img = new Image();
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => box.replaceChildren(img);
    img.onerror = none;
    img.src = image;
  } catch { none(); }
}

async function loadNews(code, name) {
  const mine = ++turn;
  $('news').hidden = false;
  $('news-title').textContent = `${name} 최신 뉴스`;
  note('뉴스를 가져오고 있어요');
  try {
    const res = await fetch(`/api/news/${code}`);
    const body = await res.json();
    if (mine !== turn) return;
    if (!res.ok) return note(body.message ?? '뉴스를 가져오지 못했어요. 잠시 뒤 다시 눌러 주세요.', true);
    if (!body.length) return note(`${name} 관련 최신 뉴스를 찾지 못했어요.`);
    const ul = document.createElement('ul');
    ul.append(...pick(code, body).map(card));
    $('news-list').replaceChildren(ul);
  } catch {
    if (mine === turn) note('뉴스를 가져오지 못했어요. 서버가 켜져 있는지 확인하고 종목 버튼을 다시 눌러 주세요.', true);
  }
}

const tabs = $('tabs');
const open = b => loadNews(b.dataset.code, b.querySelector('span').textContent);
tabs.addEventListener('click', e => {
  const b = e.target.closest('.tab');
  if (b) open(b);
});
// 주소에 종목이 들어 있어 이미 선택된 채로 열렸을 때
const chosen = tabs.querySelector('[aria-pressed="true"]');
if (chosen) open(chosen);
