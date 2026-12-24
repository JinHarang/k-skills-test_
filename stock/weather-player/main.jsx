// 현재 위치의 날씨를 Remotion Player로 그린다. 빌드: npm run build:weather
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { LENGTH, WeatherScene } from './WeatherScene.jsx';

const CITIES = {
  서울: [37.5665, 126.978], 인천: [37.4563, 126.7052], 대전: [36.3504, 127.3845], 대구: [35.8714, 128.6014],
  광주: [35.1595, 126.8526], 부산: [35.1796, 129.0756], 제주: [33.4996, 126.5312],
};
const HERE = '현재 위치';

function App() {
  const box = useRef(null);
  const player = useRef(null);
  const [width, setWidth] = useState(0);
  const [choice, setChoice] = useState(HERE);
  const [spot, setSpot] = useState(null);   // { coords, name, note }
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const observer = new ResizeObserver(() => setWidth(Math.round(box.current.clientWidth)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  // 위치 정하기
  useEffect(() => {
    if (choice !== HERE) {
      setSpot({ coords: CITIES[choice], name: choice, note: '' });
      return undefined;
    }
    let alive = true;
    const useSeoul = note => alive && setSpot({ coords: CITIES.서울, name: '서울', note });
    setSpot(null);
    if (!navigator.geolocation) {
      useSeoul('이 브라우저는 현재 위치를 알 수 없어 서울 날씨를 보여줘요.');
      return undefined;
    }
    // 권한 창에 답하지 않아도 화면이 비어 있지 않게 한다
    const wait = setTimeout(() => useSeoul('위치를 허용하면 현재 위치 날씨로 바뀌어요. 지금은 서울이에요.'), 8000);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        clearTimeout(wait);
        // 소수점 둘째 자리(약 1km)까지만 보낸다
        if (alive) setSpot({ coords: [+coords.latitude.toFixed(2), +coords.longitude.toFixed(2)], name: HERE, note: '' });
      },
      e => {
        clearTimeout(wait);
        useSeoul(e.code === 1 ? '위치 권한이 꺼져 있어 서울 날씨를 보여줘요. 주소창에서 위치를 허용해 주세요.' : '현재 위치를 찾지 못해 서울 날씨를 보여줘요.');
      },
      { timeout: 10000, maximumAge: 600000 },
    );
    return () => { alive = false; clearTimeout(wait); };
  }, [choice]);

  // 날씨 가져오기 (10분마다)
  useEffect(() => {
    if (!spot) return undefined;
    let alive = true;
    let timer;
    setData(null);
    setError('');
    const load = async () => {
      try {
        const res = await fetch(`/api/weather?lat=${spot.coords[0]}&lon=${spot.coords[1]}`);
        const body = await res.json();
        if (!res.ok) throw new Error(body.message);
        if (alive) { setData(body); setError(''); }
      } catch (e) {
        if (alive) setError(e.message && !(e instanceof TypeError) ? e.message : '날씨를 가져오지 못했어요. 서버가 켜져 있는지 확인해 주세요.');
      }
      if (alive) timer = setTimeout(load, 10 * 60_000);
    };
    load();
    return () => { alive = false; clearTimeout(timer); };
  }, [spot, retry]);

  const ready = useCallback(ref => {
    player.current = ref;
    if (ref && !paused) ref.play();
  }, [paused]);

  const toggle = () => {
    if (paused) player.current?.play();
    else player.current?.pause();
    setPaused(!paused);
  };

  const height = width > 620 ? 380 : 500;
  const place = spot && data ? (spot.name === HERE && data.place ? `${data.place} (${HERE})` : spot.name) : '';
  const time = data && new Date(data.at).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  return (
    <div ref={box}>
      <div className="wx-stage" style={{ height }}>
        {data && width > 0 ? (
          <Player key={`${width}`} ref={ready} component={WeatherScene} inputProps={{ data, place }} durationInFrames={LENGTH} fps={30}
            compositionWidth={width} compositionHeight={height} style={{ width, height }} loop autoPlay={!paused} initiallyMuted numberOfSharedAudioTags={0} initiallyShowControls={false}
            controls={false} clickToPlay={false} />
        ) : (
          <p className="wx-message" role="status">
            {error || (spot ? '날씨를 가져오고 있어요' : '현재 위치를 확인하고 있어요. 위치 권한을 물으면 허용해 주세요.')}
            {error ? <button type="button" onClick={() => setRetry(retry + 1)}>다시 가져오기</button> : null}
          </p>
        )}
        <div className="wx-tools">
          <select aria-label="날씨를 볼 위치" value={choice} onChange={e => setChoice(e.target.value)}>
            {[HERE, ...Object.keys(CITIES)].map(c => <option key={c}>{c}</option>)}
          </select>
          {data ? <button type="button" onClick={toggle}>{paused ? '영상 재생' : '영상 멈추기'}</button> : null}
        </div>
      </div>
      {data ? <p className="sr">{place} {data.label}, 기온 {data.temp.toFixed(1)}도, 체감 {Math.round(data.feels)}도, 습도 {Math.round(data.humidity)}퍼센트</p> : null}
      <p className="wx-note">
        {spot?.note ? `${spot.note} ` : ''}{data ? `${data.source}, ${time} 기준.` : ''}{data && error ? ` ${error}` : ''} 위치 좌표는 날씨를 가져올 때만 날씨 서비스로 보내요.
      </p>
    </div>
  );
}

createRoot(document.getElementById('weather-root')).render(<App />);
