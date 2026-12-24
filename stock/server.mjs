// 실행: node server.mjs  ->  http://localhost:4310
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { weather, WeatherError } from './weather.mjs';
import { market, MarketError } from './market.mjs';
import { videos, checkVideo, searchPage, VideoError } from './videos.mjs';
import { news, thumbnail, NewsError, NEWS_CODES } from './news.mjs';

process.loadEnvFile(new URL('.env', import.meta.url));
const KEY = process.env.DATA_GO_KR_KEY;
const PORT = Number(process.env.PORT) || 4310;
const CODES = new Set(['005930', '035420', '035720']); // 실시간 시세를 보여주는 종목
const ANY_CODE = /^\d[0-9A-Z]{5}$/; // 일별 주가는 모든 종목을 조회할 수 있다

const cache = new Map();
async function cached(key, ttl, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value;
  const value = await load();
  cache.set(key, { at: Date.now(), value });
  return value;
}

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`upstream HTTP ${res.status}`);
  return res.json();
}

function num(v) {
  const n = v === null || v === undefined || v === '' ? NaN : Number(v);
  if (!Number.isFinite(n)) throw new Error('upstream returned a non-numeric value');
  return n;
}

// 공공데이터포털(금융위원회) 일별 시세: 최근 5거래일
const daily = code => cached(`d${code}`, 10 * 60_000, async () => {
  const q = new URLSearchParams({ serviceKey: KEY, numOfRows: '5', pageNo: '1', resultType: 'json', srtnCd: code });
  const { response } = await getJson(`https://apis.data.go.kr/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3?${q}`);
  if (response?.header?.resultCode !== '00') throw new Error(`data.go.kr resultCode ${response?.header?.resultCode}`);
  return [response.body?.items?.item ?? []].flat()
    .filter(r => r.srtnCd === code)
    .map(r => ({ name: r.itmsNm, date: r.basDt, close: num(r.clpr), change: num(r.vs), rate: num(r.fltRt), open: num(r.mkp), high: num(r.hipr), low: num(r.lopr), volume: num(r.trqu) }))
    .sort((a, b) => a.date.localeCompare(b.date));
});

// 네이버 증권 현재가 (KRX 정규장 기준)
const quote = code => cached(`q${code}`, 5000, async () => {
  const d = (await getJson(`https://polling.finance.naver.com/api/realtime/domestic/stock/${code}`)).datas?.[0];
  if (d?.itemCode !== code) throw new Error('quote missing');
  const dir = d.compareToPreviousPrice?.name;
  const sign = ['FALLING', 'LOWER_LIMIT'].includes(dir) ? -1 : 1;
  return {
    price: num(d.closePriceRaw),
    change: sign * Math.abs(num(d.compareToPreviousClosePriceRaw)),
    rate: sign * Math.abs(num(d.fluctuationsRatioRaw)),
    tradedAt: d.localTradedAt,
    open: d.marketStatus === 'OPEN',
  };
});

// 네이버 증권 1분 단위 가격: 마지막으로 거래된 날
const minutes = async code => {
  const day = (await quote(code)).tradedAt.slice(0, 10).replaceAll('-', '');
  return cached(`m${code}${day}`, 30_000, async () => {
    const rows = await getJson(`https://api.stock.naver.com/chart/domestic/item/${code}/minute?startDateTime=${day}0900&endDateTime=${day}1530`);
    return { day, points: rows.map(r => ({ time: r.localDateTime.slice(8, 12), price: num(r.currentPrice) })) };
  });
};

const api = { daily, quote, minutes };
const files = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css'],
  '/extra.js': ['extra.js', 'text/javascript'],
  '/extra.css': ['extra.css', 'text/css'],
  '/videos.js': ['videos.js', 'text/javascript'],
  '/videos.css': ['videos.css', 'text/css'],
  '/market.js': ['market.js', 'text/javascript'],
  '/market.css': ['market.css', 'text/css'],
  '/weather-player.js': ['weather-player.js', 'text/javascript'],
  '/weather.css': ['weather.css', 'text/css'],
  '/vendor/lightweight-charts.js': ['../node_modules/lightweight-charts/dist/lightweight-charts.standalone.production.js', 'text/javascript'],
  '/friends.jpg': ['friends.jpg', 'image/jpeg'],
  '/vendor/echarts.min.js': ['../node_modules/echarts/dist/echarts.min.js', 'text/javascript'],
  '/vendor/echarts-gl.min.js': ['../node_modules/echarts-gl/dist/echarts-gl.min.js', 'text/javascript'],
};

// 브라우저가 영상을 나눠 요청(Range)할 수 있게 한다
async function sendVideo(req, res) {
  const body = await readFile(new URL('public/friends.mp4', import.meta.url));
  const base = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (!m) {
    res.writeHead(200, { ...base, 'Content-Length': body.length });
    return res.end(body);
  }
  const start = Number(m[1]), end = Math.min(m[2] ? Number(m[2]) : Infinity, body.length - 1);
  if (start > end) {
    res.writeHead(416, { 'Content-Range': `bytes */${body.length}` });
    return res.end();
  }
  res.writeHead(206, { ...base, 'Content-Range': `bytes ${start}-${end}/${body.length}`, 'Content-Length': end - start + 1 });
  res.end(body.subarray(start, end + 1));
}

http.createServer(async (req, res) => {
  const send = (status, type, body) => {
    res.writeHead(status, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' });
    res.end(body);
  };
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');
  const [, root, kind, code] = pathname.split('/');
  if (pathname === '/api/weather') {
    const [lat, lon] = ['lat', 'lon'].map(k => Number(searchParams.get(k) || NaN));
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return send(400, 'application/json', '{"message":"위치 좌표가 올바르지 않아요."}');
    try {
      return send(200, 'application/json', JSON.stringify(await weather(lat, lon)));
    } catch (e) {
      if (!(e instanceof WeatherError)) console.error('weather', e);
      return send(502, 'application/json', JSON.stringify({ message: e instanceof WeatherError ? e.message : undefined }));
    }
  }
  if (pathname === '/api/market') {
    try {
      return send(200, 'application/json', JSON.stringify(await market()));
    } catch (e) {
      if (!(e instanceof MarketError)) console.error('market', e);
      return send(502, 'application/json', JSON.stringify({ message: e instanceof MarketError ? e.message : undefined }));
    }
  }
  if (root === 'api' && kind === 'news' && NEWS_CODES.has(code)) {
    try {
      return send(200, 'application/json', JSON.stringify(await news(code)));
    } catch (e) {
      console.error('news', code, e.message);
      return send(502, 'application/json', JSON.stringify({ message: e instanceof NewsError ? e.message : undefined }));
    }
  }
  if (root === 'api' && ((kind === 'videos' && CODES.has(code)) || kind === 'video-check')) {
    const searchUrl = kind === 'videos' ? searchPage(code) : undefined;
    try {
      const body = kind === 'videos' ? { items: await videos(code), searchUrl } : await checkVideo(code);
      return send(200, 'application/json', JSON.stringify(body));
    } catch (e) {
      if (!(e instanceof VideoError)) console.error(kind, e);
      return send(502, 'application/json', JSON.stringify({ message: e instanceof VideoError ? e.message : undefined, searchUrl }));
    }
  }
  if (root === 'api' && kind === 'thumb') return send(200, 'application/json', JSON.stringify(await thumbnail(code)));
  if (pathname === '/friends.mp4') return sendVideo(req, res);
  if (root === 'api') {
    if (!Object.hasOwn(api, kind) || !(kind === 'daily' ? ANY_CODE.test(code) : CODES.has(code))) return send(404, 'application/json', '{"error":"not found"}');
    try {
      return send(200, 'application/json', JSON.stringify(await api[kind](code)));
    } catch (e) {
      console.error(kind, code, e.message);
      return send(502, 'application/json', '{"error":"upstream"}');
    }
  }
  const file = Object.hasOwn(files, pathname) && files[pathname];
  if (!file) return send(404, 'text/plain', 'Not found');
  send(200, file[1], await readFile(new URL(`public/${file[0]}`, import.meta.url)));
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}`));
