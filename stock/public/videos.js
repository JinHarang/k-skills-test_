// 회사 관련 유튜브 영상. 공식 IFrame Player API로 한 번에 하나만 재생한다.
const $ = id => document.getElementById(id);
const watch = id => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
let turn = 0;    // 종목을 바꾸면 이전 요청을 버린다
let playing = 0; // 다른 영상을 고르면 이전 재생 준비를 버린다
let player;

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const link = (href, text, className = '') => el('a', { href, target: '_blank', rel: 'noopener', className }, text, el('span', { className: 'sr' }, ' (새 탭에서 열림)'));

function say(box, text, { error = false, href, label } = {}) {
  const p = el('p', { className: error ? 'news-note error' : 'news-note' }, text);
  if (href) p.append(el('br'), link(href, label, 'video-link'));
  box.replaceChildren(p);
}

/* 플레이어 */
let apiReady;
function loadPlayerApi() {
  apiReady ??= new Promise((resolve, reject) => {
    const script = el('script', { src: 'https://www.youtube.com/iframe_api' });
    const fail = () => { script.remove(); reject(new Error('YouTube player load failed')); };
    const timer = setTimeout(fail, 12000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); fail(); };
    document.head.append(script);
  }).catch(e => { apiReady = undefined; throw e; });
  return apiReady;
}

function stop() {
  playing++;
  try { player?.destroy(); } catch { /* 이미 사라진 플레이어 */ }
  player = undefined;
  $('player').hidden = true;
  $('player-box').replaceChildren();
  for (const b of $('video-list').querySelectorAll('.play')) b.textContent = '재생';
}

const PLAYER_ERRORS = {
  100: '영상이 삭제됐거나 비공개로 바뀌었어요.',
  101: '이 영상은 다른 사이트에서 재생할 수 없어요.',
  150: '이 영상은 다른 사이트에서 재생할 수 없어요.',
};

async function play(video, button) {
  stop();
  const mine = playing;
  const original = { error: true, href: watch(video.id), label: '원본 영상 열기' };
  $('player').hidden = false;
  $('player-title').textContent = video.title;
  say($('player-box'), '이용 조건을 다시 확인하고 있어요');
  button.textContent = '재생 중';
  $('player').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const fail = text => {
    if (mine !== playing) return;
    button.textContent = '재생';
    say($('player-box'), text, original);
  };
  try {
    const res = await fetch(`/api/video-check/${encodeURIComponent(video.id)}`);
    const body = await res.json();
    if (mine !== playing) return;
    if (!res.ok || !body.ok) return fail(body.message ?? '이용 조건을 확인하지 못해 재생하지 않았어요.');
    await loadPlayerApi();
    if (mine !== playing) return;
    const slot = el('div');
    $('player-box').replaceChildren(slot);
    player = new YT.Player(slot, {
      width: '100%', height: '100%',
      host: 'https://www.youtube-nocookie.com',
      videoId: video.id,
      playerVars: { autoplay: 1, playsinline: 1, origin: location.origin },
      events: {
        onError: e => {
          if (mine !== playing) return;
          try { player?.destroy(); } catch { /* 이미 사라진 플레이어 */ }
          player = undefined;
          fail(PLAYER_ERRORS[e.data] ?? '영상을 재생하지 못했어요.');
        },
      },
    });
  } catch {
    fail('영상을 재생하지 못했어요. 인터넷 연결을 확인해 주세요.');
  }
}

/* 카드 */
const day = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium' });

function card(video) {
  const img = el('img', { src: video.thumb ?? '', alt: '', loading: 'lazy' });
  const picture = link(watch(video.id), img, 'video-thumb');
  picture.setAttribute('aria-label', `${video.title}, YouTube에서 열기`);
  img.onerror = () => img.replaceWith(el('span', {}, '이미지 없음'));

  const check = el('input', { type: 'checkbox' });
  const button = el('button', { type: 'button', className: 'play', disabled: true }, '재생');
  button.setAttribute('aria-label', `${video.title} 재생`);
  check.onchange = () => { button.disabled = !check.checked; };
  button.onclick = () => play(video, button);

  return el('li', {},
    picture,
    el('h3', {}, video.title),
    el('p', { className: 'when' }, link(video.channelUrl, video.channel), `, ${day.format(new Date(video.at))}`),
    el('p', { className: 'when' }, link('https://support.google.com/youtube/answer/2797468?hl=ko', 'CC BY 라이선스'), ', 퍼가기 허용'),
    link(watch(video.id), '원본에서 이용 조건 보기', 'video-link'),
    el('label', {}, check, '원본의 이용 조건을 확인했어요'),
    button);
}

async function loadVideos(code, name) {
  const mine = ++turn;
  stop();
  $('videos').hidden = false;
  $('videos-title').textContent = `${name} 유튜브 영상`;
  say($('video-list'), '영상을 찾고 있어요');
  try {
    const res = await fetch(`/api/videos/${code}`);
    const body = await res.json();
    if (mine !== turn) return;
    const more = { href: body.searchUrl, label: 'YouTube에서 직접 찾아보기' };
    if (!res.ok) return say($('video-list'), body.message ?? '영상을 가져오지 못했어요.', { error: true, ...more });
    if (!body.items.length) return say($('video-list'), 'CC 라이선스와 퍼가기가 모두 허용된 영상을 찾지 못했어요.', more);
    $('video-list').replaceChildren(el('ul', {}, ...body.items.map(card)));
  } catch {
    if (mine === turn) {
      say($('video-list'), '영상을 가져오지 못했어요. 서버가 켜져 있는지 확인하고 종목 버튼을 다시 눌러 주세요.', {
        error: true, href: `https://www.youtube.com/results?search_query=${encodeURIComponent(name)}`, label: 'YouTube에서 직접 찾아보기',
      });
    }
  }
}

$('player-close').onclick = stop;
const tabs = $('tabs');
const open = b => loadVideos(b.dataset.code, b.querySelector('span').textContent);
tabs.addEventListener('click', e => {
  const b = e.target.closest('.tab');
  if (b) open(b);
});
const chosen = tabs.querySelector('[aria-pressed="true"]');
if (chosen) open(chosen);
