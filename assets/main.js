// 전철을 누르면 말하고, 노선도에서 역을 가리키면 그 역으로 간다.
const ride = document.getElementById('ride');
const say = document.getElementById('say');
const stops = [...document.querySelectorAll('.stops a')];
const wide = matchMedia('(min-width: 861px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const lines = ['칙칙폭폭! 반가워요', '다음 역은 놀이터역입니다', '오늘도 좋은 하루 보내세요', '출입문 닫습니다'];
let turn = 0;
let here = stops[0];

function drive(stop) {
  here = stop;
  if (!wide.matches) { ride.style.transform = ''; return; }
  const max = ride.parentElement.clientWidth - ride.offsetLeft - ride.offsetWidth - 12;
  const x = stop.parentElement.offsetLeft + stop.offsetLeft + stop.offsetWidth / 2 - ride.offsetLeft - ride.offsetWidth / 2;
  ride.style.transform = `translateX(${Math.min(Math.max(x, 0), max)}px)`;
}

document.getElementById('train').addEventListener('click', () => {
  say.textContent = lines[turn++ % lines.length];
});

for (const stop of stops) {
  const arrive = () => { drive(stop); say.textContent = `이번 역은 ${stop.textContent}입니다`; };
  stop.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') arrive(); });
  stop.addEventListener('focus', arrive);
  // 역 표시가 화면 가운데의 전철과 만나도록 맞춘다
  stop.addEventListener('click', e => {
    if (!wide.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState(null, '', stop.hash);
    const section = document.querySelector(stop.hash);
    section.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    section.querySelector('.btn').focus({ preventScroll: true });
  });
}
addEventListener('resize', () => drive(here));
