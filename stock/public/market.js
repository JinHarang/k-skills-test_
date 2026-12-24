// 해외 종목 30일 비교와 원자재·환율·코인 시세 (yfinance)
const $ = id => document.getElementById(id);
const INK = '#2f2a48';
const SERIES = {
  '005930.KS': { color: '#7867cf', shape: '<circle cx="7" cy="7" r="5"/>' },
  NVDA: { color: '#23906a', shape: '<rect x="2" y="2" width="10" height="10"/>' },
  AAPL: { color: '#2336e8', shape: '<path d="M7 1.500l6 11H1z"/>' },
  TSLA: { color: '#b07a00', shape: '<path d="M7 0l6 7-6 7-6-7z"/>' },
};
const tone = n => (n > 0 ? 'up' : n < 0 ? 'down' : '');
const pct = n => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(2)}%`;
const dayText = iso => `${+iso.slice(5, 7)}월 ${+iso.slice(8, 10)}일`;
const number = (n, digits) => n.toLocaleString('ko-KR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const money = (n, currency) => (currency === 'KRW' ? `${number(n, 0)}원` : `${number(n, 2)}달러`);

/* 시세 캐릭터: 주가 캐릭터와 같은 표정 규칙 */
const line = `stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
function face(y, mood) {
  const mouth = {
    up: `<path d="M28 ${y + 4}q4 7 8 0z" fill="${INK}" ${line}/>`,
    down: `<path d="M28.500 ${y + 8}q3.500-4.500 7 0" fill="none" ${line}/>`,
    flat: `<path d="M29 ${y + 5}q3 2.500 6 0" fill="none" ${line}/>`,
  }[mood];
  return `<circle cx="23" cy="${y}" r="2.300" fill="${INK}"/><circle cx="41" cy="${y}" r="2.300" fill="${INK}"/>
    <ellipse cx="18" cy="${y + 5.5}" rx="3.400" ry="2.200" fill="#f59bb0"/><ellipse cx="46" cy="${y + 5.5}" rx="3.400" ry="2.200" fill="#f59bb0"/>${mouth}`;
}
const feet = `<path d="M25 52v9h-4M39 52v9h4" fill="none" ${line}/>`;
const MARKETS = {
  gold: {
    name: '금', unit: '1온스, 뉴욕 선물', digits: 2, suffix: '달러',
    art: m => `${feet}<path d="M14 20h36l9 34H5z" fill="#f8d66d" ${line}/><path d="M18 25h12" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>${face(35, m)}`,
  },
  oil: {
    name: '원유', unit: '1배럴, WTI 선물', digits: 2, suffix: '달러',
    art: m => `${feet}<path d="M32 4c9 13 21 23 21 35a21 16 0 0 1-42 0C11 27 23 17 32 4z" fill="#b9b3d9" ${line}/><path d="M19 37q1-7 6-12" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>${face(36, m)}`,
  },
  fx: {
    name: '환율', unit: '1달러당 원화', digits: 2, suffix: '원',
    art: m => `${feet}<rect x="5" y="17" width="54" height="37" rx="9" fill="#a9ddc4" ${line}/><circle cx="14" cy="26" r="3" fill="#fff"/><circle cx="50" cy="45" r="3" fill="#fff"/>${face(33, m)}`,
  },
  btc: {
    name: '비트코인', unit: '1개', digits: 0, suffix: '달러',
    art: m => `${feet}<circle cx="32" cy="32" r="24" fill="#ffc48a" ${line}/><circle cx="32" cy="32" r="18.500" fill="none" stroke="#fff" stroke-width="2.600"/>${face(30, m)}`,
  },
};

function spark(points) {
  const values = points.map(p => p.close);
  const lo = Math.min(...values), hi = Math.max(...values);
  const xy = values.map((v, i) => `${(i / (values.length - 1) * 196 + 2).toFixed(1)} ${(42 - (v - lo) / (hi - lo || 1) * 38).toFixed(1)}`);
  return `<svg class="spark" viewBox="0 0 200 46" preserveAspectRatio="none" role="img" aria-label="최근 30일 흐름"><path d="M${xy.join('L')}"/></svg>`;
}

function drawMarkets(markets) {
  $('quotes').innerHTML = markets.map(m => {
    const info = MARKETS[m.key];
    if (m.error) {
      return `<li class="quote-${m.key}"><h3>${info.name}</h3><p class="error">${info.name} 시세를 가져오지 못했어요.</p></li>`;
    }
    const change = m.price - m.previous;
    const at = new Date(m.at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    return `<li class="quote-${m.key}">
      <svg class="mascot" viewBox="0 0 64 64" aria-hidden="true">${info.art(tone(change) || 'flat')}</svg>
      <h3>${info.name}</h3>
      <p class="unit">${info.unit}</p>
      <p class="value">${number(m.price, info.digits)}<span>${info.suffix}</span></p>
      <p class="${tone(change)}">${change > 0 ? '▲' : change < 0 ? '▼' : ''} ${number(Math.abs(change), info.digits)} (${pct(change / m.previous * 100)})</p>
      ${spark(m.points)}
      <p class="unit">${at} 기준</p>
    </li>`;
  }).join('');
}

/* 30일 비교 */
let chart;
let chartReady;
function loadChartLibrary() {
  chartReady ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/vendor/lightweight-charts.js';
    script.onload = resolve;
    script.onerror = () => { script.remove(); chartReady = undefined; reject(new Error('chart library')); };
    document.head.append(script);
  });
  return chartReady;
}

// 모든 종목이 거래된 첫날을 0%로 놓는다. 쉬는 날의 값은 만들지 않는다.
function normalize(stocks) {
  const dates = stocks.map(s => new Set(s.points.map(p => p.date)));
  const start = stocks[0].points.map(p => p.date).find(d => dates.every(set => set.has(d)));
  if (!start) return null;
  return {
    start,
    series: stocks.map(s => {
      const points = s.points.filter(p => p.date >= start);
      const base = points[0].close;
      return { ...s, points: points.map(p => ({ time: p.date, value: (p.close / base - 1) * 100, close: p.close })) };
    }),
  };
}

async function drawCompare(stocks) {
  const ok = stocks.filter(s => !s.error);
  const failed = stocks.filter(s => s.error);
  $('world-error').textContent = failed.length ? `${failed.map(s => s.name).join(', ')} 주가를 가져오지 못해 빼고 보여줘요.` : '';
  const data = ok.length ? normalize(ok) : null;
  chart?.remove();
  chart = undefined;
  $('world-chart').replaceChildren();
  $('world-tip').textContent = '';
  if (!data) {
    $('world-note').textContent = '';
    $('world-table').replaceChildren();
    $('world-error').textContent = '비교할 주가를 가져오지 못했어요.';
    return;
  }
  $('world-note').textContent = `${dayText(data.start)} 종가를 0%로 놓고 비교해요. 날짜는 각 거래소의 현지 날짜예요.`;
  $('world-table').innerHTML = `<table>
    <thead><tr><th scope="col">종목</th><th scope="col">${dayText(data.start)} 종가</th><th scope="col">최근 가격</th><th scope="col">등락률</th></tr></thead>
    <tbody>${data.series.map(s => {
      const last = s.points.at(-1);
      return `<tr><th scope="row"><svg class="key" viewBox="0 0 14 14" fill="${SERIES[s.symbol].color}" aria-hidden="true">${SERIES[s.symbol].shape}</svg>${s.name}</th>
        <td>${money(s.points[0].close, s.currency)}</td><td>${money(last.close, s.currency)}<small>${dayText(last.time)}</small></td><td class="${tone(last.value)}">${pct(last.value)}</td></tr>`;
    }).join('')}</tbody></table>`;

  try {
    await loadChartLibrary();
  } catch {
    $('world-error').textContent = '차트를 불러오지 못했어요. 값은 아래 표에서 볼 수 있어요.';
    return;
  }
  const L = window.LightweightCharts;
  chart = L.createChart($('world-chart'), {
    autoSize: true,
    layout: { background: { color: 'transparent' }, textColor: '#67627e', fontFamily: '"IBM Plex Sans KR", sans-serif', fontSize: 13 },
    grid: { vertLines: { visible: false }, horzLines: { color: '#e6e3ef' } },
    rightPriceScale: { borderVisible: false },
    timeScale: { borderVisible: false, fixLeftEdge: true, fixRightEdge: true, tickMarkFormatter: t => `${+t.slice(5, 7)}/${+t.slice(8, 10)}` },
    localization: { timeFormatter: dayText, priceFormatter: pct },
    handleScroll: false,
    handleScale: false,
  });
  const lines = data.series.map(s => {
    const drawn = chart.addSeries(L.LineSeries, { color: SERIES[s.symbol].color, lineWidth: 2, priceLineVisible: false, pointMarkersVisible: true, pointMarkersRadius: 2.5 });
    drawn.setData(s.points.map(({ time, value }) => ({ time, value })));
    return drawn;
  });
  lines[0].createPriceLine({ price: 0, color: '#67627e', lineWidth: 1, lineStyle: 2, axisLabelVisible: false });
  chart.timeScale().fitContent();
  chart.subscribeCrosshairMove(param => {
    if (!param.time) { $('world-tip').textContent = ''; return; }
    const values = data.series.map(s => {
      const point = s.points.find(p => p.time === param.time);
      return `${s.name} ${point ? pct(point.value) : '거래 없음'}`;
    });
    $('world-tip').textContent = `${dayText(param.time)}: ${values.join(', ')}`;
  });
}

/* 가져오기: 1분마다 새로고침 */
let timer;
let loaded = false;
let drawnStocks = '';

function showError(text) {
  const p = document.createElement('p');
  p.className = 'news-note error';
  p.textContent = text;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'retry';
  button.textContent = '다시 가져오기';
  button.onclick = load;
  p.append(document.createElement('br'), button);
  $('market-state').replaceChildren(p);
}

async function load() {
  clearTimeout(timer);
  if (!loaded) $('market-state').innerHTML = '<p class="news-note">Yahoo Finance에서 시세를 가져오고 있어요.</p>';
  try {
    const res = await fetch('/api/market');
    const body = await res.json();
    if (!res.ok) throw new Error(body.message);
    loaded = true;
    $('market-state').replaceChildren();
    $('market-body').hidden = false;
    $('world-body').hidden = false;
    drawMarkets(body.markets);
    const next = JSON.stringify(body.stocks);
    if (next !== drawnStocks) {
      drawnStocks = next;
      await drawCompare(body.stocks);
    }
  } catch (e) {
    const text = e.message && !(e instanceof TypeError) ? e.message : '시세를 가져오지 못했어요. 서버가 켜져 있는지 확인해 주세요.';
    showError(loaded ? `${text} 아래는 마지막으로 가져온 값이에요.` : text);
  }
  if (!document.hidden) timer = setTimeout(load, 60_000);
}
document.addEventListener('visibilitychange', () => (document.hidden ? clearTimeout(timer) : load()));
load();
