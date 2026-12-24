// 날씨: OpenWeather(OPENWEATHER_API_KEY)를 먼저 쓰고, 키가 없거나 거절되면 키가 필요 없는 Open-Meteo를 쓴다.
const TTL = 10 * 60_000;

export class WeatherError extends Error {}

const cache = new Map();

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function num(v) {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error('bad weather value');
  return v;
}

const owmKind = id => (id < 300 ? 'thunder' : id < 600 ? 'rain' : id < 700 ? 'snow' : id < 800 ? 'fog' : id === 800 ? 'clear' : id <= 802 ? 'partly' : 'clouds');

// OpenWeather의 한국어 설명은 '실 비', '튼구름'처럼 어색해서 날씨 코드로 직접 이름을 붙인다
function owmLabel(id) {
  if (id < 300) return '천둥번개';
  if (id < 400) return '이슬비';
  if (id === 500) return '약한 비';
  if (id === 511) return '어는 비';
  if (id >= 502 && id <= 504) return '강한 비';
  if (id >= 520 && id < 600) return '소나기';
  if (id < 600) return '비';
  if (id === 600) return '약한 눈';
  if (id === 602) return '많은 눈';
  if (id >= 611 && id <= 616) return '진눈깨비';
  if (id < 700) return '눈';
  if (id === 731 || id === 751 || id === 761) return '먼지';
  if (id === 711) return '연기';
  if (id === 762) return '화산재';
  if (id === 771) return '돌풍';
  if (id === 781) return '회오리바람';
  if (id < 800) return '안개';
  return { 800: '맑음', 801: '구름 조금', 802: '구름 조금', 803: '구름 많음' }[id] ?? '흐림';
}

async function openWeather([lat, lon], key) {
  const q = new URLSearchParams({ lat, lon, units: 'metric', lang: 'kr', appid: key });
  const [now, next, found] = await Promise.all([
    getJson(`https://api.openweathermap.org/data/2.5/weather?${q}`),
    getJson(`https://api.openweathermap.org/data/2.5/forecast?${q}&cnt=4`),
    getJson(`https://api.openweathermap.org/geo/1.0/reverse?${new URLSearchParams({ lat, lon, limit: '1', appid: key })}`).catch(() => []),
  ]);
  return {
    source: 'OpenWeather',
    place: found[0]?.local_names?.ko ?? now.name ?? null,
    wind: num(now.wind.speed),
    at: num(now.dt) * 1000,
    temp: num(now.main.temp), feels: num(now.main.feels_like), humidity: num(now.main.humidity),
    kind: owmKind(now.weather[0].id), label: owmLabel(now.weather[0].id), night: now.weather[0].icon.endsWith('n'),
    hours: next.list.map(h => ({ at: num(h.dt) * 1000, temp: num(h.main.temp), kind: owmKind(h.weather[0].id), label: owmLabel(h.weather[0].id), night: h.weather[0].icon.endsWith('n') })),
  };
}

// WMO 날씨 코드
function wmo(code) {
  if (code === 0) return ['clear', '맑음'];
  if (code <= 2) return ['partly', '구름 조금'];
  if (code === 3) return ['clouds', '흐림'];
  if (code <= 48) return ['fog', '안개'];
  if (code <= 67) return ['rain', code <= 57 ? '이슬비' : '비'];
  if (code <= 77) return ['snow', '눈'];
  if (code <= 82) return ['rain', '소나기'];
  if (code <= 86) return ['snow', '소낙눈'];
  return ['thunder', '천둥번개'];
}

async function openMeteo([lat, lon]) {
  const q = new URLSearchParams({
    latitude: lat, longitude: lon, timeformat: 'unixtime', forecast_hours: '13', wind_speed_unit: 'ms',
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m',
    hourly: 'temperature_2m,weather_code,is_day',
  });
  const { current: c, hourly: h } = await getJson(`https://api.open-meteo.com/v1/forecast?${q}`);
  const describe = (code, day) => { const [kind, label] = wmo(num(code)); return { kind, label, night: day === 0 }; };
  return {
    source: 'Open-Meteo',
    place: null,
    wind: num(c.wind_speed_10m),
    at: num(c.time) * 1000,
    temp: num(c.temperature_2m), feels: num(c.apparent_temperature), humidity: num(c.relative_humidity_2m),
    ...describe(c.weather_code, c.is_day),
    hours: [3, 6, 9, 12].map(i => ({ at: num(h.time[i]) * 1000, temp: num(h.temperature_2m[i]), ...describe(h.weather_code[i], h.is_day[i]) })),
  };
}

export async function weather(lat, lon) {
  const at = [lat, lon].map(v => Math.round(v * 100) / 100);
  const id = at.join();
  const hit = cache.get(id);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const key = process.env.OPENWEATHER_API_KEY;
  let value;
  if (key) {
    try { value = await openWeather(at, key); } catch (e) { console.error('openweather', e.message); }
  }
  try {
    value ??= await openMeteo(at);
  } catch (e) {
    console.error('open-meteo', e.message);
    throw new WeatherError('날씨를 가져오지 못했어요. 인터넷 연결을 확인해 주세요.');
  }
  cache.set(id, { at: Date.now(), value });
  if (cache.size > 100) cache.delete(cache.keys().next().value);
  return value;
}
