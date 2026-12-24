const STOCKS = [
  { code: '005930', name: '삼성전자', tab: '#cdc2f2', color: '#7867cf', shape: 'circle' },
  { code: '035420', name: 'NAVER', tab: '#b2e3cb', color: '#23906a', shape: 'square' },
  { code: '035720', name: '카카오', tab: '#f8dc83', color: '#b07a00', shape: 'triangle' },
];
const $ = id => document.getElementById(id);
const won = n => n.toLocaleString('ko-KR');
const tone = n => (n > 0 ? 'up' : n < 0 ? 'down' : '');
const signed = n => (n > 0 ? '▲ ' : n < 0 ? '▼ ' : '') + won(Math.abs(n));
const pct = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(2)}%`;
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(2, 4);
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const dateText = d => `${+d.slice(4, 6)}월 ${+d.slice(6, 8)}일`;

/* 캐릭터: 64x64, 발끝이 아래 가운데. 표정은 전일 대비 등락을 따른다. */
const INK = '#2f2a48';
const stroke = `stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
function face(x, y, mood) {
  const mouth = {
    up: `<path d="M${x - 4} ${y + 4}q4 7 8 0z" fill="${INK}" ${stroke}/>`,
    down: `<path d="M${x - 3.5} ${y + 8}q3.5-4.5 7 0" fill="none" ${stroke}/>`,
    flat: `<path d="M${x - 3} ${y + 5}q3 2.5 6 0" fill="none" ${stroke}/>`,
  }[mood];
  return `<circle cx="${x - 9}" cy="${y}" r="2.3" fill="${INK}"/><circle cx="${x + 9}" cy="${y}" r="2.3" fill="${INK}"/>
    <ellipse cx="${x - 14}" cy="${y + 5.5}" rx="3.4" ry="2.2" fill="#f59bb0"/><ellipse cx="${x + 14}" cy="${y + 5.5}" rx="3.4" ry="2.2" fill="#f59bb0"/>${mouth}`;
}
const feet = `<path d="M25 53v8h-4M39 53v8h4" fill="none" ${stroke}/>`;
const BODY = {
  // 반도체 칩
  '005930': m => `${feet}<path d="M6 25h6M6 34h6M6 43h6M52 25h6M52 34h6M52 43h6M23 10v6M32 10v6M41 10v6" ${stroke}/>
    <rect x="11" y="15" width="42" height="39" rx="10" fill="#bcaef0" ${stroke}/><path d="M18 24q1-3 4-3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>${face(32, 34, m)}`,
  // 돋보기
  '035420': m => `${feet}<path d="M47 18l9-10" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M47 18l9-10" fill="none" stroke="#f6c879" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="32" cy="34" r="21" fill="#8fd8b5" ${stroke}/><circle cx="32" cy="34" r="16.5" fill="#e6f8ef"/>${face(32, 32, m)}`,
  // 말풍선
  '035720': m => `${feet}<path d="M32 13c14 0 24 8 24 20S46 54 32 54c-3 0-6-.4-9-1.200l-9 4 1.500-8.500C10.500 44.500 8 39 8 33c0-12 10-20 24-20z" fill="#fbd45f" ${stroke}/>
    <path d="M17 25q3-5 9-6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>${face(32, 32, m)}`,
};
const character = (code, mood) => `<svg viewBox="0 0 64 64" aria-hidden="true">${BODY[code](mood)}</svg>`;

/* 상태 */
let current = null;   // { stock, quote, minutes, daily, hover, abort, plot }
let timer;

async function get(path, signal) {
  const res = await fetch(`/api/${path}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

for (const s of STOCKS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tab';
  b.dataset.code = s.code;
  b.style.setProperty('--tab', s.tab);
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `${character(s.code, 'flat')}<span>${s.name}</span>`;
  b.onclick = () => select(s);
  $('tabs').append(b);
}

function select(stock) {
  current?.abort.abort();
  clearTimeout(timer);
  const s = current = { stock, abort: new AbortController(), hover: null, minutesAt: 0 };
  document.body.dataset.code = stock.code;
  history.replaceState(null, '', `#${stock.code}`);
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', String(b.dataset.code === stock.code));
  $('empty').hidden = true;
  $('detail').hidden = false;
  $('name').textContent = stock.name;
  $('price').textContent = '';
  $('change').textContent = '';
  $('status').textContent = '가격을 가져오고 있어요';
  $('readout').textContent = '';
  $('live').replaceChildren();
  $('week').innerHTML = '<p class="message">5거래일 주가를 가져오고 있어요</p>';
  loadLive(s);
  loadWeek(s);
}

function message(el, text, retry) {
  el.innerHTML = '<p class="message"></p>';
  el.firstChild.textContent = text;
  if (retry) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = '다시 가져오기';
    b.onclick = retry;
    el.firstChild.append(b);
  }
}

/* 실시간 */
async function loadLive(s) {
  clearTimeout(timer);
  const { code } = s.stock;
  const { signal } = s.abort;
  try {
    const q = await get(`quote/${code}`, signal);
    if (s !== current) return;
    s.moved = s.quote && s.quote.price !== q.price;
    s.quote = q;
    s.failed = false;
  } catch {
    if (s !== current) return;
    s.failed = true;
  }
  if (!s.failed && Date.now() - s.minutesAt > 60_000) {
    try {
      const m = await get(`minutes/${code}`, signal);
      if (s !== current) return;
      s.minutes = m;
      s.minutesAt = Date.now();
    } catch {
      if (s !== current) return;
    }
  }
  drawQuote(s);
  drawLive(s);
  s.moved = false;
  // 장중 7초(제공처 권장 간격), 장이 닫혀 있으면 1분
  if (!document.hidden) timer = setTimeout(() => loadLive(s), s.failed || s.quote?.open ? 7000 : 60_000);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(timer);
  else if (current) loadLive(current);
});

function drawQuote(s) {
  const q = s.quote;
  if (!q) {
    $('status').textContent = '';
    return;
  }
  $('price').textContent = `${won(q.price)}원`;
  $('change').className = `change ${tone(q.change)}`;
  $('change').textContent = q.change ? `${signed(q.change)}원 (${pct(q.rate)})` : '전일과 같아요';
  const at = q.tradedAt;
  const when = `${dateText(at.slice(0, 10).replaceAll('-', ''))} ${at.slice(11, 19)}`;
  const text = s.failed ? `연결이 끊겨 ${when} 가격을 보여주고 있어요. 곧 다시 연결해요.`
    : `${session(q)}, ${when} 기준`;
  if ($('status').textContent !== text) $('status').textContent = text;
  const tab = [...$('tabs').children].find(b => b.dataset.code === s.stock.code).querySelector('svg');
  tab.outerHTML = character(s.stock.code, tone(q.change) || 'flat');
}

// 시간외 거래 중에도 시장 상태는 열림으로 오므로, 거래 시각으로 정규장(09:00~15:30)인지 가린다
const tradedMinute = q => toMin(q.tradedAt.slice(11, 16).replace(':', ''));
function session(q) {
  if (!q.open) return '장 마감';
  const m = tradedMinute(q);
  return m < 540 ? '장 시작 전 거래' : m > 930 ? '시간외 거래' : '장중 실시간';
}

function livePoints(s) {
  const pts = s.minutes.points.map(p => ({ m: toMin(p.time), price: p.price }));
  const at = s.quote.tradedAt;
  if (at.slice(0, 10).replaceAll('-', '') === s.minutes.day) {
    const m = tradedMinute(s.quote);
    if (m >= 540 && m <= 930) {
      while (pts.length && pts.at(-1).m >= m) pts.pop();
      pts.push({ m, price: s.quote.price });
    }
  }
  return pts;
}

function ticks(lo, hi, count) {
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map(k => k * mag).find(v => v >= raw);
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(v);
  return out;
}

function drawLive(s) {
  const el = $('live');
  if (!s.quote) return message(el, '지금 가격을 가져오지 못했어요. 인터넷 연결을 확인해 주세요.', () => loadLive(s));
  if (!s.minutes) return message(el, '분 단위 가격을 가져오지 못했어요.', () => loadLive(s));
  const pts = livePoints(s);
  if (!pts.length) return message(el, '아직 오늘 거래가 없어요. 장은 오전 9시에 열려요.');

  const W = el.clientWidth, H = el.clientHeight;
  const box = { l: 4, r: W - 66, t: 72, b: H - 30 };
  const prev = s.quote.price - s.quote.change;
  const all = [prev, ...pts.map(p => p.price)];
  let lo = Math.min(...all), hi = Math.max(...all);
  const pad = Math.max((hi - lo) * .08, hi * .001);
  lo -= pad; hi += pad;
  const x = m => box.l + (m - 540) / 390 * (box.r - box.l);
  const y = v => box.b - (v - lo) / (hi - lo) * (box.b - box.t);
  const last = pts.at(-1);
  const size = W < 500 ? 48 : 58;
  const cx = Math.max(size / 2, x(last.m));
  const hours = W < 500 ? [540, 660, 780, 930] : [540, 600, 660, 720, 780, 840, 930];

  el.setAttribute('aria-label', `${s.stock.name} ${dateText(s.minutes.day)} 분 단위 가격 차트. 좌우 화살표 키로 시각별 가격을 볼 수 있어요.`);
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">
    ${ticks(lo, hi, 4).map(v => `<line class="grid" x1="${box.l}" x2="${box.r}" y1="${y(v)}" y2="${y(v)}"/>
      ${Math.abs(y(v) - y(prev)) > 17 ? `<text x="${W}" y="${y(v) + 4}" text-anchor="end">${won(v)}</text>` : ''}`).join('')}
    ${hours.map(m => `<text x="${x(m)}" y="${H - 6}" text-anchor="${m === 540 ? 'start' : m === 930 ? 'end' : 'middle'}">${clock(m)}</text>`).join('')}
    <line class="prev" x1="${box.l}" x2="${box.r}" y1="${y(prev)}" y2="${y(prev)}"/>
    <text class="strong" x="${W}" y="${y(prev) + 4}" text-anchor="end">전일 종가</text>
    <path class="price-line" d="M${pts.map(p => `${x(p.m).toFixed(1)} ${y(p.price).toFixed(1)}`).join('L')}"/>
    <g class="${s.moved ? 'hop' : ''}"><svg x="${cx - size / 2}" y="${y(last.price) - size - 5}" width="${size}" height="${size}" viewBox="0 0 64 64">${BODY[s.stock.code](tone(s.quote.change) || 'flat')}</svg></g>
    <circle class="dot" cx="${x(last.m)}" cy="${y(last.price)}" r="5"/>
    <g id="hover"></g></svg><div class="tip" id="tip" hidden></div>`;
  s.plot = { pts, x, y, box, W };
  if (s.hover !== null) drawHover(s);
}

function drawHover(s) {
  const { pts, x, y, box, W } = s.plot;
  const tip = $('tip');
  if (s.hover === null) {
    $('hover').innerHTML = '';
    tip.hidden = true;
    return;
  }
  const p = pts.reduce((a, b) => (Math.abs(b.m - s.hover) < Math.abs(a.m - s.hover) ? b : a));
  $('hover').innerHTML = `<line class="cross" x1="${x(p.m)}" x2="${x(p.m)}" y1="40" y2="${box.b}"/><circle class="dot" cx="${x(p.m)}" cy="${y(p.price)}" r="5"/>`;
  tip.hidden = false;
  tip.innerHTML = `${clock(p.m)}<b>${won(p.price)}원</b>`;
  tip.style.left = `${Math.min(W - tip.offsetWidth, Math.max(0, x(p.m) - tip.offsetWidth / 2))}px`;
  return p;
}

const live = $('live');
live.addEventListener('pointermove', e => {
  if (!current?.plot || !$('tip')) return;
  const { box } = current.plot;
  current.hover = 540 + (e.clientX - live.getBoundingClientRect().left - box.l) / (box.r - box.l) * 390;
  drawHover(current);
});
const clearHover = () => {
  if (!current?.plot || !$('tip')) return;
  current.hover = null;
  drawHover(current);
};
live.addEventListener('pointerleave', clearHover);
live.addEventListener('blur', clearHover);
live.addEventListener('keydown', e => {
  if (e.target !== live || !current?.plot || !$('tip') || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  const { pts } = current.plot;
  const i = current.hover === null ? pts.length - 1
    : pts.indexOf(pts.reduce((a, b) => (Math.abs(b.m - current.hover) < Math.abs(a.m - current.hover) ? b : a))) + (e.key === 'ArrowRight' ? 1 : -1);
  current.hover = pts[Math.min(pts.length - 1, Math.max(0, i))].m;
  const p = drawHover(current);
  $('readout').textContent = `${clock(p.m)} ${won(p.price)}원`;
});

/* 최근 5거래일 */
async function loadWeek(s) {
  try {
    const rows = await get(`daily/${s.stock.code}`, s.abort.signal);
    if (s !== current) return;
    if (!rows.length) return message($('week'), '이 종목의 5거래일 주가가 아직 없어요.', () => loadWeek(s));
    s.daily = rows;
    drawWeek(s);
  } catch {
    if (s === current) message($('week'), '5거래일 주가를 가져오지 못했어요. 잠시 뒤 다시 눌러 주세요.', () => loadWeek(s));
  }
}

function drawWeek(s) {
  const rows = s.daily;
  $('week').innerHTML = `<div class="pair">
    <div><div class="chart" id="candles"></div><p class="note">몸통은 시가와 종가, 가는 선은 저가와 고가예요. 시가보다 오르면 빨강, 내리면 파랑이에요.</p></div>
    <div class="scroll"><table>
      <thead><tr><th scope="col">날짜</th><th scope="col">종가</th><th scope="col">전일 대비</th><th scope="col">등락률</th><th scope="col">거래량</th></tr></thead>
      <tbody>${rows.toReversed().map(r => `<tr><td>${dateText(r.date)}</td><td class="close">${won(r.close)}</td>
        <td class="${tone(r.change)}">${signed(r.change)}</td><td class="${tone(r.change)}">${pct(r.rate)}</td><td>${won(r.volume)}</td></tr>`).join('')}</tbody>
    </table></div></div>`;
  drawCandles(s);
}

function drawCandles(s) {
  const el = $('candles'), rows = s.daily;
  const W = el.clientWidth, H = 230, top = 26, bottom = H - 32;
  const lo = Math.min(...rows.map(r => r.low)), hi = Math.max(...rows.map(r => r.high));
  const y = v => bottom - (v - lo) / (hi - lo || 1) * (bottom - top);
  const slot = W / rows.length, w = 22;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="최근 5거래일 일봉 차트. 값은 옆의 표에 있어요.">
    ${rows.map((r, i) => {
      const cx = slot * (i + .5), a = y(Math.max(r.open, r.close)), b = y(Math.min(r.open, r.close));
      return `<g class="${r.close >= r.open ? 'candle-up' : 'candle-down'}"><title>${dateText(r.date)} 시가 ${won(r.open)}, 고가 ${won(r.high)}, 저가 ${won(r.low)}, 종가 ${won(r.close)}</title>
        <rect x="${cx - slot / 2}" y="0" width="${slot}" height="${H}" style="fill:transparent;stroke:none"/>
        <line x1="${cx}" x2="${cx}" y1="${y(r.high)}" y2="${y(r.low)}" stroke-width="2" stroke-linecap="round"/>
        <rect x="${cx - w / 2}" y="${a}" width="${w}" height="${Math.max(2, b - a)}" rx="${Math.min(4, (b - a) / 2)}" stroke="none"/></g>
        <text class="strong" x="${cx}" y="${y(r.high) - 9}" text-anchor="middle">${won(r.close)}</text>
        <text x="${cx}" y="${H - 6}" text-anchor="middle">${+r.date.slice(4, 6)}/${+r.date.slice(6, 8)}</text>`;
    }).join('')}</svg>`;
}

/* 세 종목 비교 + 직접 추가한 종목. 첫날 종가 = 0% */
// 색과 점 모양은 자리(slot)에 묶여 있어, 다른 종목을 빼도 바뀌지 않는다
const SLOTS = [
  { color: '#2336e8', shape: 'diamond' },
  { color: '#98188c', shape: 'star' },
  { color: '#9a3c12', shape: 'polygon' },
];
const KEY = {
  circle: '<circle cx="7" cy="7" r="5"/>',
  square: '<rect x="2" y="2" width="10" height="10"/>',
  triangle: '<path d="M7 1.500l6 11H1z"/>',
  diamond: '<path d="M7 0l6 7-6 7-6-7z"/>',
  star: '<path d="M7 0l2 4.700 5 .4-3.800 3.300 1.200 5L7 10.700l-4.400 2.700 1.200-5L0 5.100l5-.4z"/>',
  polygon: '<path d="M7 .5l6.500 4.800L11 13H3L.5 5.300z"/>',
};
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

let compare;        // { days, series: [{ stock, rates }] }
let view = '3d';
let chart3d;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = () => { script.remove(); reject(new Error(`load failed: ${src}`)); };
    document.head.append(script);
  });
}
// 성공하면 한 번만 불러오고, 실패하면 다음 호출에서 다시 시도한다
function once(load) {
  let ready;
  return () => ready ??= load().catch(e => { ready = undefined; throw e; });
}
const loaders = {
  '2d': once(async () => {
    await loadScript('https://www.gstatic.com/charts/loader.js');
    await google.charts.load('current', { packages: ['corechart'], language: 'ko' });
  }),
  '3d': once(async () => {
    await loadScript('/vendor/echarts.min.js');
    await loadScript('/vendor/echarts-gl.min.js');
  }),
};

const toRates = (rows, days) => {
  const close = days.map(d => rows.find(r => r.date === d).close);
  return close.map(c => (c / close[0] - 1) * 100);
};

async function loadCompare() {
  $('compare-body').hidden = true;
  message($('compare-state'), '세 종목의 주가를 가져오고 있어요');
  try {
    const all = await Promise.all(STOCKS.map(s => get(`daily/${s.code}`)));
    // 세 종목 모두 거래 기록이 있는 날만 비교한다
    const days = all[0].map(r => r.date).filter(d => all.every(rows => rows.some(r => r.date === d)));
    if (days.length < 2) return message($('compare-state'), '세 종목을 비교할 날짜가 부족해요.', loadCompare);
    compare = { days, series: STOCKS.map((stock, i) => ({ stock, rates: toRates(all[i], days) })) };
  } catch {
    return message($('compare-state'), '비교할 주가를 가져오지 못했어요. 인터넷 연결을 확인해 주세요.', loadCompare);
  }
  $('compare-state').replaceChildren();
  $('compare-note').textContent = `${dateText(compare.days[0])} 종가를 0%로 놓고, 그날보다 얼마나 오르내렸는지 비교해요.`;
  $('compare-body').hidden = false;
  drawCompare();
}

/* 종목 추가와 빼기 */
function say(text, error = false) {
  $('add-message').textContent = text;
  $('add-message').classList.toggle('error', error);
  $('code').setAttribute('aria-invalid', String(error));
}
$('code').addEventListener('input', () => say(''));

$('add').addEventListener('submit', async e => {
  e.preventDefault();
  const button = $('add').querySelector('button');
  if (button.disabled) return;
  const code = $('code').value.trim().toUpperCase();
  const fail = text => { say(text, true); $('code').focus(); };
  // 대부분 숫자 6자리지만, 최근 상장 종목은 0126Z0처럼 영문이 섞이기도 한다
  if (!/^\d[0-9A-Z]{5}$/.test(code)) return fail('종목 코드는 숫자로 시작하는 6자리예요. 예를 들어 SK하이닉스는 000660이에요.');
  const same = compare.series.find(s => s.stock.code === code);
  if (same) return say(`${same.stock.name}(${code})는 이미 비교 그래프에 있어요.`);
  const slot = SLOTS.find(s => !compare.series.some(x => x.stock.color === s.color));
  if (!slot) return fail(`종목은 ${STOCKS.length + SLOTS.length}개까지 비교할 수 있어요. 표에서 하나를 뺀 뒤 추가해 주세요.`);

  button.disabled = true;
  say(`${code} 주가를 가져오고 있어요`);
  try {
    const rows = await get(`daily/${code}`);
    if (!rows.length) return fail(`${code}에 해당하는 주식을 찾지 못했어요. 코드를 확인해 주세요. ETF는 조회되지 않아요.`);
    const { name } = rows[0];
    if (!compare.days.every(d => rows.some(r => r.date === d))) {
      return fail(`${name}(${code})는 비교 기간에 거래 기록이 없는 날이 있어 추가할 수 없어요.`);
    }
    compare.series.push({ stock: { code, name, ...slot }, rates: toRates(rows, compare.days), added: true });
    if ($('code').value.trim().toUpperCase() === code) $('code').value = '';
    say(`${name}(${code})를 추가했어요.`);
    drawCompare();
  } catch {
    fail(`${code} 주가를 가져오지 못했어요. 인터넷 연결을 확인하고 다시 추가해 주세요.`);
  } finally {
    button.disabled = false;
  }
});

$('compare-table').addEventListener('click', e => {
  const code = e.target.closest('button')?.dataset.remove;
  if (!code) return;
  const { stock } = compare.series.find(s => s.stock.code === code);
  compare.series = compare.series.filter(s => s.stock.code !== code);
  say(`${stock.name}(${code})를 뺐어요.`);
  drawCompare();
  $('code').focus();
});

/* 그리기 */
for (const b of $('view').children) {
  b.onclick = () => {
    view = b.dataset.view;
    drawCompare();
  };
}

async function drawCompare() {
  drawCompareTable();
  for (const b of $('view').children) b.setAttribute('aria-pressed', String(b.dataset.view === view));
  $('chart-3d').hidden = $('zoom').hidden = $('hint').hidden = view !== '3d';
  $('chart-2d').hidden = view !== '2d';
  const drawn = view;
  try {
    await loaders[drawn]();
    if (view !== drawn) return;
    (drawn === '3d' ? draw3d : draw2d)();
  } catch (e) {
    console.error(e);
    if (view !== drawn) return;
    chart3d?.dispose();
    chart3d = undefined;
    message($(`chart-${drawn}`), drawn === '3d'
      ? '입체 차트를 그리지 못했어요. 이 브라우저에서 3D(WebGL)가 꺼져 있을 수 있어요. 평면 차트로도 볼 수 있어요.'
      : '평면 차트를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.', drawCompare);
  }
}

function drawCompareTable() {
  const { days, series } = compare;
  $('compare-table').innerHTML = `<table>
    <thead><tr><th scope="col">종목</th>${days.map(d => `<th scope="col">${+d.slice(4, 6)}/${+d.slice(6, 8)}</th>`).join('')}</tr></thead>
    <tbody>${series.map(({ stock, rates, added }) => `<tr><th scope="row"><svg class="key" viewBox="0 0 14 14" fill="${stock.color}" aria-hidden="true">${KEY[stock.shape]}</svg>${esc(stock.name)}${
      added ? `<button type="button" class="remove" data-remove="${stock.code}" aria-label="${esc(stock.name)} 빼기">빼기</button>` : ''}</th>
      ${rates.map(r => `<td class="${tone(r)}">${pct(r)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`;
}

const rateTick = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${+Math.abs(v).toFixed(2)}%`;
const CAMERA = { alpha: 20, beta: 32, center: [0, -12, 0] };
const NEAR = 70, FAR = 420;
// 종목이 많거나 화면이 좁으면 더 멀리서 봐야 전부 들어온다
const homeDistance = () => ($('chart-3d').clientWidth < 500 ? 265 : 170) + (compare.series.length - 3) * 17;
let zoomed = false; // 사용자가 직접 확대·축소했으면 종목이 바뀌어도 그 거리를 유지한다
$('chart-3d').addEventListener('wheel', () => { zoomed = true; }, { capture: true, passive: true });
$('chart-3d').addEventListener('touchmove', e => { if (e.touches.length > 1) zoomed = true; }, { capture: true, passive: true });

function draw3d() {
  const el = $('chart-3d');
  if (!chart3d) {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) throw new Error('WebGL unavailable');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    el.replaceChildren();
    chart3d = echarts.init(el);
  }
  const { days, series } = compare;
  const small = el.clientWidth < 500;
  const label = { color: INK, fontSize: small ? 11 : 13, fontFamily: 'IBM Plex Sans KR' };
  const axis = {
    name: '',
    axisLine: { lineStyle: { color: '#a9a4bd', width: 1 } },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: '#e6e3ef', width: 1 } },
    axisPointer: { show: false },
  };
  const camera = chart3d.getOption()?.grid3D?.[0]?.viewControl;
  chart3d.setOption({
    tooltip: {
      confine: true,
      backgroundColor: INK, borderWidth: 0, textStyle: { color: '#fff', fontSize: 14, fontFamily: 'IBM Plex Sans KR' },
      formatter: ({ value: [d, s, rate] }) => `${esc(series[s].stock.name)}<br>${dateText(days[d])} <b>${pct(rate)}</b>`,
    },
    xAxis3D: { ...axis, type: 'category', data: days.map(d => `${+d.slice(4, 6)}/${+d.slice(6, 8)}`), axisLabel: { interval: 0, textStyle: label } },
    yAxis3D: { ...axis, type: 'category', data: series.map(s => s.stock.name), axisLabel: { interval: 0, textStyle: label } },
    zAxis3D: { ...axis, type: 'value', axisLabel: { textStyle: label, formatter: rateTick } },
    grid3D: {
      boxWidth: small ? 92 : 130, boxHeight: 62, boxDepth: 34 + series.length * 14,
      environment: '#ffffff',
      viewControl: {
        projection: 'perspective',
        minDistance: NEAR, maxDistance: FAR,
        alpha: camera?.alpha ?? CAMERA.alpha,
        beta: camera?.beta ?? CAMERA.beta,
        center: camera?.center ?? CAMERA.center,
        distance: zoomed && camera ? camera.distance : homeDistance(),
        animation: !matchMedia('(prefers-reduced-motion: reduce)').matches,
        animationDurationUpdate: 250,
      },
      light: { main: { intensity: 1, alpha: 45, beta: 25 }, ambient: { intensity: .55 } },
    },
    series: [{
      type: 'bar3D',
      shading: 'lambert',
      barSize: small ? [8, 7] : [11, 7],
      bevelSize: .25,
      data: series.flatMap(({ stock, rates }, s) => rates.map((r, d) => ({ value: [d, s, r], itemStyle: { color: stock.color } }))),
      label: { show: false },
      emphasis: { label: { show: false } },
      animation: false,
    }, ...series.map((_, s) => ({ // 종목마다 0% 기준선
      type: 'line3D',
      data: [[0, s, 0], [days.length - 1, s, 0]],
      lineStyle: { color: '#67627e', width: 1.5 },
      silent: true,
      tooltip: { show: false },
      animation: false,
    }))],
  }, { replaceMerge: ['series'] });
}

function setCamera(change) {
  const now = chart3d?.getOption()?.grid3D?.[0]?.viewControl;
  if (now) chart3d.setOption({ grid3D: { viewControl: change(now) } });
}
const zoomBy = k => setCamera(c => ({ alpha: c.alpha, beta: c.beta, center: c.center, distance: Math.min(FAR, Math.max(NEAR, c.distance * k)) }));
$('zoom-in').onclick = () => { zoomed = true; zoomBy(.8); };
$('zoom-out').onclick = () => { zoomed = true; zoomBy(1.25); };
$('zoom-reset').onclick = () => { zoomed = false; setCamera(() => ({ ...CAMERA, distance: homeDistance() })); };

function draw2d() {
  const { days, series } = compare;
  const data = new google.visualization.DataTable();
  data.addColumn('string', '날짜');
  for (const { stock } of series) data.addColumn('number', stock.name);
  data.addRows(days.map((d, i) => [dateText(d), ...series.map(({ rates }) => ({ v: rates[i], f: pct(rates[i]) }))]));

  const all = series.flatMap(s => s.rates);
  const pad = Math.max((Math.max(...all) - Math.min(...all)) * .1, .1);
  const lo = Math.min(...all) - pad, hi = Math.max(...all) + pad;
  const el = $('chart-2d');
  const small = el.clientWidth < 500;
  const text = { color: '#67627e', fontSize: 13 };
  el.replaceChildren();
  const chart = new google.visualization.LineChart(el);
  google.visualization.events.addListener(chart, 'error', () => message(el, '평면 차트를 그리지 못했어요. 값은 아래 표에서 볼 수 있어요.'));
  chart.draw(data, {
    fontName: 'IBM Plex Sans KR',
    backgroundColor: 'transparent',
    chartArea: { left: small ? 44 : 52, right: small ? 14 : 24, top: 16, bottom: 36 },
    colors: series.map(s => s.stock.color),
    series: series.map(s => ({ pointShape: s.stock.shape })),
    lineWidth: 2,
    pointSize: 9,
    legend: 'none',
    focusTarget: 'category',
    tooltip: { textStyle: { color: INK, fontSize: 14 } },
    hAxis: { textStyle: text },
    vAxis: {
      textStyle: text,
      viewWindow: { min: lo, max: hi },
      ticks: ticks(lo, hi, 8).map(v => ({ v, f: rateTick(v) })),
      gridlines: { color: '#e6e3ef' },
      minorGridlines: { count: 0 },
      baselineColor: '#67627e',
    },
  });
}

let compareWidth = 0;
new ResizeObserver(() => {
  const w = $('compare-body').clientWidth;
  if (!w || w === compareWidth) return;
  compareWidth = w;
  if (view === '3d') {
    if (!chart3d) return;
    chart3d.resize();
    draw3d();
  }
  else if (window.google?.visualization) draw2d();
}).observe($('compare-body'));
loadCompare();

let width = 0;
new ResizeObserver(() => {
  if (!current || live.clientWidth === width) return;
  width = live.clientWidth;
  if (current.quote) drawLive(current);
  if (current.daily) drawCandles(current);
}).observe(live);

const fromHash = STOCKS.find(s => `#${s.code}` === location.hash);
if (fromHash) select(fromHash);
