import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

// 모든 움직임의 주기는 LENGTH의 약수라서 영상이 끊김 없이 이어진다
export const LENGTH = 360;
const INK = '#2f2a48';
const line = { stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
const wave = (frame, cycles, shift = 0) => Math.sin((frame / LENGTH) * cycles * Math.PI * 2 + shift);

/* 캐릭터: 64x66 */
const Face = ({ y }) => (
  <g>
    <circle cx="25" cy={y} r="2.4" fill={INK} /><circle cx="39" cy={y} r="2.4" fill={INK} />
    <ellipse cx="20" cy={y + 5} rx="3.4" ry="2.1" fill="#f59bb0" /><ellipse cx="44" cy={y + 5} rx="3.4" ry="2.1" fill="#f59bb0" />
    <path d={`M29 ${y + 5}q3 3.5 6 0`} fill="none" {...line} />
  </g>
);
const Feet = ({ step }) => <path d={`M25 52v${9 + step}h-4M39 52v${9 - step}h4`} fill="none" {...line} />;
const cloudPath = 'M17 52a12 12 0 0 1-1-24 17 17 0 0 1 32-3 13.5 13.5 0 0 1 1 27z';

const PALS = {
  sun: () => (<g><path d="M32 3v6M3 32h6M55 32h6M11 11l5 5M48 48l5 5M11 53l5-5M48 16l5-5" {...line} /><circle cx="32" cy="32" r="18" fill="#ffd66b" {...line} /><Face y={30} /></g>),
  moon: () => (<g><path d="M38 7a26 26 0 1 0 19 34A23 23 0 0 1 38 7z" fill="#fbe59a" {...line} /><Face y={32} /></g>),
  star: () => (<g><path d="M32 5l8 17 19 2-14 13 4 19-17-10-17 10 4-19L5 24l19-2z" fill="#fff0a8" {...line} /><Face y={31} /></g>),
  cloud: () => (<g><path d={cloudPath} fill="#fff" {...line} /><Face y={37} /></g>),
  greyCloud: () => (<g><path d={cloudPath} fill="#d5d1e8" {...line} /><Face y={37} /></g>),
  drop: () => (<g><path d="M32 6c8 12 19 21 19 33a19 15 0 0 1-38 0C13 27 24 18 32 6z" fill="#a9c8f5" {...line} /><Face y={38} /></g>),
  umbrella: () => (<g><path d="M32 30v22q0 6-6 5" fill="none" {...line} /><path d="M4 34C6 17 18 8 32 8s26 9 28 26q-7-5-14 0-7-5-14 0-7-5-14 0-7-5-14 0z" fill="#f7a8bb" {...line} /><Face y={20} /></g>),
  flake: () => (<g><path d="M32 4v56M8 18l48 28M8 46l48-28" stroke={INK} strokeWidth="9" strokeLinecap="round" /><path d="M32 4v56M8 18l48 28M8 46l48-28" stroke="#e6f3ff" strokeWidth="4.5" strokeLinecap="round" /><circle cx="32" cy="32" r="17" fill="#e6f3ff" {...line} /><Face y={30} /></g>),
  snowman: () => (<g><circle cx="32" cy="42" r="19" fill="#fff" {...line} /><circle cx="32" cy="21" r="14" fill="#fff" {...line} /><path d="M20 32q12 7 24 0" fill="none" stroke="#e0607a" strokeWidth="5" strokeLinecap="round" /><Face y={18} /></g>),
  bolt: () => (<g><path d="M38 3L12 37h15l-5 26 30-37H36l8-23z" fill="#ffd66b" {...line} /><Face y={27} /></g>),
  wind: () => (<g><path d="M6 24h34a8 8 0 1 0-8-8M4 48h40a7 7 0 1 1-7 7" fill="none" {...line} /><ellipse cx="32" cy="35" rx="22" ry="13" fill="#cdeedd" {...line} /><Face y={32} /></g>),
};
const NO_FEET = new Set(['umbrella', 'bolt']);

function cast(data) {
  const sky = data.night ? 'moon' : 'sun';
  const base = {
    clear: data.night ? ['moon', 'star', 'star'] : ['sun', 'cloud'],
    partly: [sky, 'cloud', 'cloud'],
    clouds: ['cloud', 'greyCloud', 'cloud'],
    rain: ['umbrella', 'drop', 'drop', 'greyCloud'],
    snow: ['snowman', 'flake', 'flake', 'cloud'],
    thunder: ['bolt', 'greyCloud', 'drop'],
    fog: ['greyCloud', 'cloud', 'cloud'],
  }[data.kind];
  return data.wind >= 4 ? [...base, 'wind'] : base;
}

const SKY = {
  clear: ['#bfe3ff', '#ffeec2'], partly: ['#c6e2fb', '#e9e2fa'], clouds: ['#cfd8ee', '#e9e6f5'],
  rain: ['#b8c9ee', '#d8d4f1'], snow: ['#d3e6fa', '#f4f0fc'], thunder: ['#b9b4e2', '#d5cdef'], fog: ['#d9d8e8', '#eeecf4'],
};
const NIGHT = ['#b7b4ec', '#e3d4f4'];

const glass = {
  position: 'absolute', borderRadius: 26, color: INK,
  background: 'rgba(255,255,255,.36)', border: '1px solid rgba(255,255,255,.75)',
  backdropFilter: 'blur(14px) saturate(1.5)', WebkitBackdropFilter: 'blur(14px) saturate(1.5)',
  boxShadow: '0 12px 32px rgba(64,52,120,.16), inset 0 1px 0 rgba(255,255,255,.8)',
};

function Pal({ kind, x, y, size, step, tilt }) {
  const Art = PALS[kind];
  return (
    <svg width={size} height={size * 1.03} viewBox="0 0 64 66" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', transform: `rotate(${tilt}deg)` }}>
      {NO_FEET.has(kind) ? null : <Feet step={step} />}
      <Art />
    </svg>
  );
}

function Particles({ data, width, height }) {
  const frame = useCurrentFrame();
  const type = data.kind === 'rain' || data.kind === 'thunder' ? 'rain' : data.kind === 'snow' ? 'snow' : data.kind === 'clear' && data.night ? 'star' : null;
  if (!type) return null;
  const count = width > 620 ? 44 : 26;
  return (
    <svg width={width} height={height} style={{ position: 'absolute' }}>
      {Array.from({ length: count }, (_, i) => {
        const x = (i * 137.5) % width;
        if (type === 'star') return <circle key={i} cx={x} cy={(i * 61) % (height * .7)} r={1.6 + (i % 3) * .6} fill="#fff" opacity={.55 + .45 * wave(frame, 4, i)} />;
        const falls = type === 'rain' ? 8 + (i % 3) : 2 + (i % 2);
        const y = ((i * 83) % height + (frame / LENGTH) * falls * (height + 30)) % (height + 30) - 15;
        return type === 'rain'
          ? <path key={i} d={`M${x} ${y}l-4 14`} stroke="#5b86d0" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
          : <circle key={i} cx={x + wave(frame, 3, i) * 10} cy={y} r={2.5 + (i % 3)} fill="#fff" />;
      })}
    </svg>
  );
}

export function WeatherScene({ data, place }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const wide = width > 620;
  const [top, bottom] = data.night && !['thunder', 'rain'].includes(data.kind) ? NIGHT : SKY[data.kind];
  const pals = cast(data);
  const clock = at => new Date(at).toLocaleTimeString('ko-KR', { hour: 'numeric', hourCycle: 'h23' });
  // 캐릭터가 돌아다니는 구역: 넓은 화면은 오른쪽 위, 좁은 화면은 두 유리판 사이
  const zone = wide ? { x0: 380, x1: width - 56, y: 150, sway: 42 } : { x0: 44, x1: width - 44, y: 285, sway: 30 };
  const walker = (kind, i, behind) => {
    const shift = (i / pals.length) * Math.PI * 2 + (behind ? 1.3 : 0);
    const cycles = behind ? 1 : 1 + (i % 2);
    const [x0, x1] = behind ? [20, width - 20] : [zone.x0, zone.x1];
    const x = x0 + ((wave(frame, cycles, shift) + 1) / 2) * (x1 - x0);
    const baseY = behind ? (i % 2 ? height - (wide ? 72 : 80) : wide ? 110 : 120) : zone.y + (i % 2 ? zone.sway : -zone.sway);
    const y = baseY + wave(frame, 3 + (i % 3), shift) * 16 - Math.abs(wave(frame, 18, shift)) * 5;
    const size = behind ? (wide ? 84 : 64) : i === 0 ? (wide ? 118 : 84) : wide ? 78 : 58;
    return <Pal key={`${kind}${i}${behind}`} kind={kind} x={x} y={y} size={size} step={wave(frame, 18, shift) * 3} tilt={wave(frame, cycles, shift + Math.PI / 2) * 9} />;
  };

  return (
    <AbsoluteFill style={{ background: `linear-gradient(150deg, ${top}, ${bottom})`, fontFamily: '"IBM Plex Sans KR", "Malgun Gothic", sans-serif', fontVariantNumeric: 'tabular-nums', wordBreak: 'keep-all' }}>
      {[['#ffc9d9', .12, .2], ['#bff0d8', .72, .85], ['#fff1b8', .86, .15], ['#d3c4ff', .35, .9]].map(([color, px, py], i) => (
        <div key={i} style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: color, filter: 'blur(48px)', opacity: .8,
          left: width * px - 150 + wave(frame, 1, i * 1.7) * 60, top: height * py - 150 + wave(frame, 2, i) * 34 }} />
      ))}
      <Particles data={data} width={width} height={height} />
      {pals.slice(0, 2).map((k, i) => walker(k, i, true))}

      <div style={{ ...glass, left: wide ? 24 : 14, top: wide ? 62 : 58, width: wide ? 300 : width - 28, padding: wide ? '18px 24px 20px' : '12px 20px 14px', boxSizing: 'border-box' }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>{place}</div>
        <div style={{ fontSize: wide ? 64 : 48, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-.02em' }}>{data.temp.toFixed(1)}°</div>
        <div style={{ fontSize: 18, fontWeight: 500 }}>{data.label}</div>
        <div style={{ fontSize: 14, marginTop: wide ? 10 : 2 }}>체감 {Math.round(data.feels)}°, 습도 {Math.round(data.humidity)}%, 바람 {data.wind.toFixed(1)}m/s</div>
      </div>

      {pals.map((k, i) => walker(k, i, false))}

      <div style={{ ...glass, left: wide ? 348 : 14, right: wide ? 24 : 14, bottom: wide ? 20 : 14, padding: '10px 8px', display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
        {data.hours.map(h => {
          const Mini = PALS[{ clear: h.night ? 'moon' : 'sun', partly: 'cloud', clouds: 'greyCloud', fog: 'greyCloud', rain: 'drop', snow: 'flake', thunder: 'bolt' }[h.kind]];
          return (
            <div key={h.at}>
              <div style={{ fontSize: 13 }}>{clock(h.at)}</div>
              <svg width="34" height="35" viewBox="0 0 64 66" style={{ display: 'block', margin: '2px auto' }}><Mini /></svg>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{Math.round(h.temp)}°</div>
              <div style={{ fontSize: 11 }}>{h.label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}
