/*
 * 철과 행사에 맞춘 테마. 섬과 전철(island/themes.js), 역마다의 배경(land.js), 첫 화면의 색, 흩날리는 것, 글자의 모자가 함께 바뀐다.
 * 따로 고르지 않으면 오늘 날짜(한국 시각)에 맞는 테마가 저절로 나온다. 설날과 한가위는 음력으로 찾는다.
 * 순서는 한 해의 흐름이다. 새 테마는 LIST에 한 칸, island/themes.js의 LOOKS에 한 칸을 더하면 된다.
 */
const Theme = (() => {
  const V = new URL(document.currentScript.src).search, $ = id => document.getElementById(id), file = n => new URL(`assets/land/${n}.webp${V}`, document.baseURI).href;
  const SNOW = { near: '#dceeff', mid: '#fff', front: '#edf6ff', side: '#a9cdee' };
  /*
   * from~to: 저절로 나오는 날(월*100+일). lunar: 음력 날짜와 그 앞뒤 며칠
   * sky: 첫 화면 하늘, lawn: [풀밭 위쪽, 아래쪽, 가장자리, 풀포기], fall: 흩날리는 것
   * tie: 침목 색, perch: 간판 위에 앉는 것, talk: 전철이 하는 말
   * look: 배경에 쓰는 값. cord는 줄의 모양, hang은 줄에 매다는 것, spot은 역마다 하나씩 놓는 소품 {배경 종류: 이름}
   *   skies는 역마다 돌아가는 하늘색, scene은 하늘의 해와 달(orb), 나는 것(fly), 꽃가지(corner), day는 밤에 날지 않는 것, 땅의 꽃잎(strew)
   *   floor와 water는 거리와 연못의 색, hide는 안 어울려 빼는 것, ice는 언 연못과 눈 쌓인 지붕, deck: 'bloom'은 꽃이 내려앉은 지붕, leaf는 파리 나무의 색, isle은 첫 화면 작은 섬의 철
   *   neon은 광고 거리의 밤하늘 색
   *   trim은 역 사이 물결의 장식, swap은 바꿔 놓을 소품, back은 첫 화면의 뒤 풍경 [이름, x, y, 크기, 좌우 뒤집기]
   */
  const LIST = [
    { id: '', name: '기본', icon: 'isle-home', when: '늘 푸른 놀이터' },
    { id: 'newyear', name: '새해', icon: 'ny-popper', when: '12월 27일부터', from: 1227, to: 110, line: '새해 복 많이 받으세요!', talk: ['소원 빌었어요?', '올해도 잘 부탁해요'], sky: '#ffc4a1', lawn: ['#8fe0bb', '#62c9a4', '#ffe08a', 'grass'], tie: ['#ffcf4d', '#e0a02e'], fall: 'confetti', perch: ['ny-chick', 'ny-cake'],
      look: { id: 'newyear', neon: '#2f2f7a', skies: ['#ffd9a0', '#ffc8b4', '#ffe6bd', '#ffd3d0'], floor: { near: '#ffe6c2', front: '#ffd8a6', joint: '#eabb88' }, hide: ['dragonfly'], scene: { orb: 'ny-sun', fly: 'ny-fire2', size: 104 }, cord: 'flags', flag: ['#ff8a78', '#ffd75e', '#8fd3f7', '#fff', '#cdbdf7'], hang: ['orn-star', 'ny-ball'], spot: { fair: 'ny-cake', street: 'ny-popper', room: 'xm-gift', sky: 'ny-bell' }, trim: { color: '#ffd75e', edge: '#e0a02e', h: 9, w: 40 }, swap: { mushroom: 'ny-bell' },
        back: { orb: [['ny-sun', 945, 190, 330]], ridge: [[700, 120, 5, '#ffab8f'], [748, 90, 7, '#f58f86']] } } },
    { id: 'seollal', name: '설날', icon: 'sl-bag', when: '음력 1월 1일 즈음', lunar: [1, 1, 7, 3], line: '떡국 한 그릇 드셨어요?', talk: ['윷이요!', '까치가 왔어요'], sky: '#c3dcf5', lawn: ['#b5e6bd', '#8ed39a', '#ffffff', 'grass'], tie: ['#7fa6f2', '#5b7fd0'], fall: 'snow', perch: ['sl-magpie', 'sl-bag'],
      look: { id: 'seollal', neon: '#34508f', lawn: { near: '#dcefee', mid: '#f9fdff', front: '#cbe5e2', side: '#a3c9d6' }, floor: { near: '#eaf2fc', front: '#dbe7f6', joint: '#bccfe8' }, water: '#c9e6f8', skies: ['#cfe3f8', '#dedaf8', '#d5efe9', '#f8e0e4'], hide: ['dragonfly', 'duck', 'planter'], ice: true, isle: '-snow', scene: { fly: 'sl-kite', size: 108 }, cord: 'bulbs', bulbs: ['#ff8a78', '#7fa6f2', '#ffd75e'], hang: ['chorong', 'sl-pouch', 'sl-pouch2'], spot: { fair: 'sl-yut', street: 'sl-bag', room: 'sl-soup', night: 'sl-top', sky: 'sl-hanok' }, trim: { kind: 'snow', color: '#ffffff', edge: '#a9bfe0' }, swap: { mushroom: 'sl-hanok', hotair: 'sl-kite', bush: 'xm-bush', tree: 'xm-round', pine: 'pine-ice', grass: 'drift-ice', 'grass-lime': 'drift-ice', 'hill-mint': 'hill-snow', 'hill-green': 'hill-snow', 'hill-lilac': 'hill-snow' },
        back: { ridge: [[690, 150, 4, '#a9c4e8'], [742, 90, 6, '#e4eefb']], stand: [['sl-hanok', 1370, 776, 130]] } } },
    { id: 'spring', name: '벚꽃', icon: 'sp-tree', when: '3월 20일부터', from: 320, to: 420, line: '벚꽃역입니다. 창문을 열어 보세요', talk: ['꽃잎 잡았어요?', '도시락 싸 왔어요'], sky: '#b9e6fb', lawn: ['#a9ecb0', '#8edb9c', '#ffd3e0', 'grass-lime'], tie: ['#ff9fc0', '#e27fa4'], fall: 'petal', perch: ['sp-bird', 'sp-butterfly'],
      look: { id: 'spring', neon: '#7a5fb8', deck: 'bloom', lawn: { near: '#b4ecae', mid: '#ffdbe6', front: '#a0e0a0' }, floor: { near: '#ffe6ec', front: '#ffd3df', joint: '#efb3c6' }, skies: ['#c3e8fb', '#ffdbe6', '#daf3d2', '#e7ddfb'], scene: { day: true, fly: 'sp-butterfly', size: 58, corner: ['sp-twig', 96, 250, ['street', 'pond', 'sky']], strew: ['bit-spring'] }, cord: 'vine', hang: ['sp-flower', 'orn-frog', 'sp-flower'], spot: { market: 'sp-tulip', fair: 'sp-bench', street: 'sp-bird', room: 'sp-basket', sky: 'sp-tree' }, trim: { color: '#ffd3e0', edge: '#e893b1', h: 9, w: 30 }, swap: { tree: 'sp-tree', pine: 'sp-tree', bush: 'sp-bush', grass: 'grass-lime', dragonfly: 'sp-butterfly', mushroom: 'sp-tulip' },
        back: { right: [['sp-twig', 1450, 70, 330, 1], ['sp-twig', 640, 14, 210]], ridge: [[705, 110, 5, '#c5ecc0'], [750, 70, 12, '#ffc1d6']], stand: [['sp-tree', 1392, 776, 170]] } } },
    { id: 'summer', name: '여름 바다', icon: 'su-parasol', when: '7월과 8월', from: 701, to: 831, line: '바다 냄새가 나요!', talk: ['풍덩!', '수박 먹고 갈까요?'], sky: '#6fd0f5', lawn: ['#fff0c4', '#ffe0a0', '#ffffff', 'grass-lime'], tie: ['#7fd6f7', '#4fb0dc'], fall: 'bubble', perch: ['su-gull', 'su-ice'],
      look: { id: 'summer', neon: '#1f6fb0', leaf: 'leaf', lawn: { near: '#ffe7ab', mid: '#fff4d2', front: '#ffdb8f' }, floor: { near: '#ffeab8', front: '#ffdd98', joint: '#f0c67a' }, water: '#5fcdf3', skies: ['#8fdcf8', '#aeeeea', '#c2e8ff', '#ffecbd'], scene: { day: true, orb: 'su-sun', fly: 'su-fly', size: 92 }, cord: 'flags', flag: ['#5b9df5', '#fff', '#ff8a78', '#fff'], hang: ['su-shell', 'su-star'], spot: { market: 'su-castle', fair: 'su-parasol', street: 'su-ring', room: 'su-melon', sky: 'su-palm' }, trim: { color: '#ffffff', edge: '#7cc4e6', h: 9, w: 48 }, swap: { tree: 'su-palm', pine: 'su-palm', grass: 'grass-lime', dragonfly: 'su-fly', mushroom: 'su-castle', boat: 'su-boat' },
        back: { orb: [['su-sun', 945, 175, 270]], ridge: [[655, 14, 16, '#4fb8ea'], [690, 16, 12, '#6fcdf2'], [728, 14, 14, '#a4e4fa']], stand: [['su-boat', 1385, 676, 96], ['su-palm', 1420, 790, 190]] } } },
    { id: 'chuseok', name: '한가위', icon: 'ch-rabbit', when: '음력 8월 15일 즈음', lunar: [8, 15, 7, 3], line: '보름달처럼 넉넉한 하루!', talk: ['송편 하나 드세요', '덩더꿍!'], sky: '#ffc27a', lawn: ['#cfe08c', '#a9cf7a', '#ffe3a0', 'grass-autumn'], tie: ['#ff9a4d', '#d9743a'], fall: 'leaf', perch: ['ch-rabbit', 'ch-fruit'],
      look: { id: 'chuseok', neon: '#5b3a7a', leaf: 'autumn', floor: { near: '#f9dca6', front: '#f1ca88', joint: '#dcae68' }, water: '#86c3df', skies: ['#ffd596', '#ffc8a0', '#ffe5b3', '#f8d3b4'], isle: '-autumn', scene: { orb: 'ch-moon', strew: ['ch-leaf', 'ch-leaf2'] }, cord: 'bulbs', bulbs: ['#ffb84d', '#ff7f5c', '#ffe08a'], hang: ['ch-persimmon', 'ch-leaf', 'ch-leaf2'], lawn: { near: '#c9d983', mid: '#ecf0ae', front: '#b3cc74' }, spot: { market: 'ch-crow', fair: 'ch-drum', street: 'ch-fruit', room: 'ch-songpyeon', night: 'ch-rabbit', sky: 'ch-house' }, trim: { color: '#ffb84d', edge: '#d9743a', h: 8, w: 26 }, swap: { tree: 'ch-tree', pine: 'ch-tree', bush: 'ch-bush', reed: 'ch-reed', grass: 'grass-autumn', 'grass-lime': 'grass-autumn', 'hill-mint': 'hill-autumn', 'hill-green': 'hill-autumn', 'hill-lilac': 'hill-autumn' },
        back: { orb: [['ch-moon', 945, 205, 330]], ridge: [[690, 140, 4, '#f5a262'], [745, 80, 7, '#e58a58']], stand: [['ch-house', 1352, 776, 130], ['ch-reed', 1428, 782, 130]] } } },
    { id: 'halloween', name: '할로윈', icon: 'ha-jack', when: '10월 15일부터', from: 1015, to: 1031, line: '사탕 안 주면 장난칠 거예요', talk: ['으스스~', '사탕 주세요!'], sky: '#a893e8', lawn: ['#b3a3ee', '#9a87de', '#b7f08a', 'grass-violet'], tie: ['#ff9a3d', '#d9742a'], fall: 'bat', perch: ['ha-spook', 'ha-cat'],
      look: { id: 'halloween', neon: '#2a1f4d', leaf: 'violet', floor: { near: '#c6b5f2', front: '#b29ee6', joint: '#9a86d6' }, water: '#8576d8', skies: ['#b9a7f0', '#ffbd92', '#a897e8', '#d0bcf5'], isle: '-violet', scene: { orb: 'ch-moon', fly: 'bit-halloween', size: 52, corner: ['ha-web', -4, 190, ['alps']], strew: ['ch-leaf'] }, cord: 'web', hang: ['ha-pumpkin', 'ha-bat', 'ha-ghost'], lawn: { near: '#a08be0', mid: '#c4b5f5', front: '#8f7ad4' }, spot: { market: 'ha-tomb', fair: 'ha-candy', street: 'ha-jack', room: 'ha-cat', night: 'ha-jack', sky: 'ha-house' }, trim: { kind: 'drip', color: '#b7f08a', edge: '#5fa046', w: 44 }, swap: { tree: 'ha-tree', pine: 'ha-tree', bush: 'ha-bush', mushroom: 'ha-jack', dragonfly: 'ha-bat', grass: 'grass-violet', 'grass-lime': 'grass-violet', 'hill-mint': 'hill-violet', 'hill-green': 'hill-violet', 'hill-lilac': 'hill-violet' },
        back: { orb: [['ch-moon', 945, 205, 320]], right: [['ha-web', 1440, 0, 170, 1]], ridge: [[700, 130, 5, '#7d68c9'], [750, 90, 22, '#5d4b9f', 'pine']], stand: [['ha-house', 1362, 778, 190]] } } },
    { id: 'christmas', name: '크리스마스', icon: 'xm-tree', when: '12월 1일부터', from: 1201, to: 1226, line: '메리 크리스마스!', talk: ['징글벨~', '선물 뭐 받고 싶어요?'], sky: '#93c4ee', lawn: ['#ffffff', '#dcebfb', '#ffffff', ''], tie: ['#ff6f61', '#d94f4f'], fall: 'snow', perch: ['xm-snowman', 'xm-wreath'],
      look: { id: 'christmas', neon: '#1f3f6e', floor: { near: '#f3f8ff', front: '#e0ecfa', joint: '#bfd3ec' }, water: '#c4e4f8', skies: ['#b3d6f5', '#d2e8fc', '#c3e6db', '#d6dcf8'], hide: ['dragonfly', 'duck', 'planter'], ice: true, isle: '-snow', scene: { fly: 'xm-fly', size: 128 }, cord: 'pine', hang: ['xm-red', 'xm-sock', 'xm-gold', 'xm-cane'], lawn: SNOW, spot: { market: 'xm-snowman', fair: 'xm-gift', street: 'xm-gift', room: 'xm-gift', night: 'xm-deer', sky: 'xm-house' }, trim: { kind: 'snow', color: '#ffffff', edge: '#a9bfe0' }, swap: { tree: 'xm-round', pine: 'pine-ice', bush: 'xm-bush', mushroom: 'xm-house', grass: 'drift-ice', 'grass-lime': 'drift-ice', 'hill-mint': 'hill-snow', 'hill-green': 'hill-snow', 'hill-lilac': 'hill-snow' },
        back: { ridge: [[690, 150, 4, '#c5def6'], [738, 110, 24, '#5fae9a', 'pine'], [768, 46, 6, '#ffffff']], stand: [['xm-house', 1352, 778, 150], ['xm-tree', 1428, 782, 170]] } } },
  ];

  /* ── 오늘에 맞는 테마 ── */
  const seoul = (d, calendar = '') => { const p = new Intl.DateTimeFormat(`en-u-nu-latn${calendar && `-ca-${calendar}`}`, { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'Asia/Seoul' }).formatToParts(d), of = t => p.find(e => e.type === t)?.value; return { y: +of('year'), m: of('month'), d: +of('day') }; };
  function today(date = new Date()) {
    const now = seoul(date), day = now.m * 100 + now.d;
    const lunar = ([m, d, before, after]) => { try { for (let i = -after; i <= before; i++) { const l = seoul(new Date(+date + i * 864e5), 'dangi'); if (l.m === `${m}` && l.d === d) return true; } } catch {} return false; };   // 윤달은 '8bis'처럼 나와 걸리지 않는다
    return (LIST.find(t => t.lunar && lunar(t.lunar)) || LIST.find(t => t.from && (t.from <= t.to ? day >= t.from && day <= t.to : day >= t.from || day <= t.to)) || LIST[0]).id;
  }
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const want = new URLSearchParams(location.search).get('theme'), known = v => v === 'auto' || LIST.some(t => (t.id || 'basic') === v);   // ?theme=christmas 처럼 주소로도 고를 수 있다
  let choice = [want, store.get('theme')].find(v => v && known(v)) || 'auto', falling = store.get('falling') !== '0';
  const chosen = () => { const id = choice === 'auto' ? today() : choice === 'basic' ? '' : choice; return LIST.find(t => t.id === id); };
  const now = seoul(new Date()), year = +now.m > 6 ? now.y + 1 : now.y;   // 새해 테마의 숫자. 하반기에는 다가올 해를 쓴다
  let theme = chosen();

  /* ── 첫 화면의 색 ── */
  const hero = document.querySelector('.hero');
  const bank = (a, b) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 34' preserveAspectRatio='none'><path d='M0 10Q90 6 180 16T360 18 540 12 720 10V34H0Z' fill='${a}'/><path d='M0 10Q90 6 180 16T360 18 540 12 720 10' fill='none' stroke='#25224d' stroke-width='4'/><path d='M0 15Q90 11 180 21T360 23 540 17 720 15V34H0Z' fill='${b}'/></svg>`).replace(/'/g, '%27')}")`;
  const dim = c => '#' + [[1, 196], [3, 200], [5, 238]].map(([i, k]) => Math.round(parseInt(c.slice(i, i + 2), 16) * k / 255).toString(16).padStart(2, '0')).join('');   // 밤의 풀밭. 아래쪽 풀밭과 같은 곱하기다
  let track = '';
  function colors() {
    const set = (k, v) => (v ? hero.style.setProperty(k, v) : hero.style.removeProperty(k)), l = theme.lawn, full = c => (c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c);
    set('--hero-sky', theme.sky); set('--lawn-top', l?.[0]); set('--lawn-low', l?.[1]); set('--bank', l && bank(l[2], l[0])); set('--bank-night', l && bank(dim(full(l[2])), dim(full(l[0])))); set('--tuft', l && (l[3] ? `url("${file(l[3])}")` : 'none'));
    const root = document.documentElement.style; if (theme.tie) { track ||= getComputedStyle(document.documentElement).getPropertyValue('--track'); root.setProperty('--track', track.replace('%23d99a63', encodeURIComponent(theme.tie[0])).replace('%23a5683f', encodeURIComponent(theme.tie[1]))); root.setProperty('--tie', theme.tie[0]); } else { root.removeProperty('--track'); root.removeProperty('--tie'); }
    document.documentElement.dataset.theme = theme.id || 'basic'; document.querySelector('meta[name=theme-color]').content = theme.sky || '#8fd3f7';
  }
  colors();

  /* ── 흩날리는 것. 글자와 간판 뒤, 배경 앞의 얇은 판 하나에 그리고, 움직임 줄이기나 끄기를 고르면 그리지 않는다 ── */
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), TAU = Math.PI * 2, INK = '#25224d';
  const SHAPES = {
    snow: { n: 34, size: [5, 13], speed: [26, 60], sway: 26, turn: 0, color: ['#fff'], draw: (x, r) => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke(); }, edge: '#8fa9d8' },
    petal: { n: 26, size: [9, 15], speed: [30, 62], sway: 60, turn: 1.4, color: ['#ffc1d6', '#ffd9e5', '#ff9fc0'], draw: (x, r) => { x.beginPath(); x.moveTo(0, r); x.bezierCurveTo(-r * 1.2, r * .2, -r * .8, -r, -r * .2, -r * .8); x.lineTo(0, -r * .5); x.lineTo(r * .2, -r * .8); x.bezierCurveTo(r * .8, -r, r * 1.2, r * .2, 0, r); x.fill(); x.stroke(); } },
    leaf: { n: 20, size: [11, 18], speed: [34, 66], sway: 70, turn: 1.6, color: ['#ff9a4d', '#ffc14d', '#f0704f'], draw: (x, r) => { x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(r * .95, -r * .1, 0, r); x.quadraticCurveTo(-r * .95, -r * .1, 0, -r); x.fill(); x.stroke(); x.beginPath(); x.moveTo(0, -r * .5); x.lineTo(0, r * 1.4); x.stroke(); } },
    confetti: { n: 30, size: [7, 12], speed: [40, 84], sway: 40, turn: 3, color: ['#ff8a78', '#ffd75e', '#5b9df5', '#cdbdf7', '#57c99a'], draw: (x, r, i) => { x.beginPath(); if (i % 3) x.rect(-r, -r * .55, r * 2, r * 1.1); else x.arc(0, 0, r * .75, 0, TAU); x.fill(); x.stroke(); } },
    bubble: { n: 18, size: [8, 24], speed: [-62, -26], sway: 30, turn: 0, color: ['rgba(255,255,255,.35)'], draw: (x, r) => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(-r * .35, -r * .35, r * .22, 0, TAU); x.fillStyle = '#fff'; x.fill(); }, edge: '#fff' },
    bat: { n: 13, size: [13, 24], speed: [18, 40], sway: 130, turn: 0, flap: true, color: ['#4b3a86', '#6d5bb5', '#ff9a3d'], draw: (x, r, i) => { if (i % 3 === 2) return SHAPES.leaf.draw(x, r * .7); x.beginPath(); x.moveTo(0, -r * .35); x.lineTo(r * .18, -r * .6); x.lineTo(r * .28, -r * .2); x.quadraticCurveTo(r * .8, -r * .85, r * 1.4, -r * .1); x.quadraticCurveTo(r * 1.05, -r * .1, r * .95, r * .2); x.quadraticCurveTo(r * .65, 0, r * .45, r * .32); x.lineTo(0, r * .55); x.lineTo(-r * .45, r * .32); x.quadraticCurveTo(-r * .65, 0, -r * .95, r * .2); x.quadraticCurveTo(-r * 1.05, -r * .1, -r * 1.4, -r * .1); x.quadraticCurveTo(-r * .8, -r * .85, -r * .28, -r * .2); x.lineTo(-r * .18, -r * .6); x.closePath(); x.fill(); x.stroke(); } },
  };
  const sheet = Object.assign(document.createElement('canvas'), { className: 'falling' }), pen = sheet.getContext('2d'); sheet.setAttribute('aria-hidden', 'true');
  let bits = [], raf = 0, last = 0, W = 0, H = 0, scroll = 0;
  const rand = ([a, b]) => a + Math.random() * (b - a);
  function measure() { const k = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; sheet.width = W * k; sheet.height = H * k; pen.setTransform(k, 0, 0, k, 0, 0); }
  function fall(t) {
    raf = 0; const s = SHAPES[theme.fall]; if (!s || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000), moved = scrollY - scroll; last = t; scroll = scrollY; pen.clearRect(0, 0, W, H);
    const thin = scrollY > hero.offsetHeight * .8;   // 작품을 읽는 동안에는 반만 날린다
    bits.forEach((b, i) => {
      b.t += dt; b.y += b.v * dt - Math.max(-60, Math.min(60, moved)) * b.r / 40; const span = H + 80; b.y = ((b.y + 40) % span + span) % span - 40; if (thin && i % 2) return;
      pen.save(); pen.translate(b.x * W + Math.sin(b.t * b.w + b.a) * s.sway, b.y); pen.rotate(s.turn ? b.a + b.t * b.w * s.turn : Math.sin(b.t * b.w) * .2); if (s.turn) pen.scale(1, .45 + .55 * Math.abs(Math.cos(b.t * b.w * 1.7 + b.a))); if (s.flap) pen.scale(1, .75 + .25 * Math.sin(b.t * 9 + b.a));
      pen.globalAlpha = .92; pen.fillStyle = b.c; pen.strokeStyle = s.edge || INK; pen.lineWidth = 2; pen.lineJoin = 'round'; s.draw(pen, b.r, i); pen.restore();
    });
    raf = requestAnimationFrame(fall);
  }
  function scatter() {
    const s = SHAPES[theme.fall], on = s && falling && !calm.matches; cancelAnimationFrame(raf); raf = 0; sheet.hidden = !on; if (!on) return; measure();
    bits = Array.from({ length: Math.round(s.n * Math.min(1, Math.max(.45, W / 1400))) }, (_, i) => ({ x: Math.random(), y: Math.random() * H, r: rand(s.size) * (W < 600 ? .8 : 1), v: rand(s.speed), w: .5 + Math.random() * .7, a: Math.random() * TAU, t: Math.random() * 9, c: s.color[i % s.color.length] })); last = performance.now(); scroll = scrollY; raf = requestAnimationFrame(fall);
  }

  /* ── 고르기 ── */
  const hat = Object.assign(new Image(), { className: 'hat', alt: '' }); hat.setAttribute('aria-hidden', 'true');
  function perch() {   // 첫 화면과 종점의 간판 위에만 손님이 앉는다
    document.querySelectorAll('.perch').forEach(p => p.remove()); if (!theme.perch) return;
    document.querySelectorAll('.hero-copy > p:not(.go), .end-board').forEach((s, i) => { const p = Object.assign(new Image(), { className: `perch ${theme.perch[i % 2]}`, alt: '', loading: 'lazy', src: file(theme.perch[i % 2]) }); p.setAttribute('aria-hidden', 'true'); s.append(p); });
  }
  function wear() { perch(); hat.hidden = !theme.id; if (theme.id) { hat.src = file(`hat-${theme.id}`); [...document.querySelectorAll('h1 .ch')].at(-1)?.append(hat); } }
  function label() { const b = $('themeOpen'); if (b) { b.querySelector('img').src = file(theme.icon); b.title = `지금은 ${theme.name}`; } }
  function apply(next, keep = true) {
    choice = next; if (keep) store.set('theme', next); const was = theme; theme = chosen(); label(); if (was === theme) return;
    colors(); scenery(theme.look, theme.sky || '#8fd3f7'); wear(); scatter(); dispatchEvent(new CustomEvent('theme', { detail: { name: theme.id, year, line: theme.line } }));
  }
  function build() {
    const box = $('drawer'), row = $('themeList'), open = $('themeOpen'), auto = LIST.find(t => t.id === today());
    const tile = (value, name, icon, when) => { const l = document.createElement('label'), i = Object.assign(document.createElement('input'), { type: 'radio', name: 'theme', value, checked: value === choice }), b = document.createElement('b'), s = document.createElement('small'); b.textContent = name; s.textContent = when; l.append(i, Object.assign(new Image(), { src: file(icon), alt: '', loading: 'lazy' }), b, s); return l; };
    row.append(tile('auto', '오늘에 맞게', 'clock', `지금은 ${auto.name}`), ...LIST.map(t => tile(t.id || 'basic', t.name, t.icon, t.when)));
    row.addEventListener('change', e => apply(e.target.value));
    const flag = $('themeFall'); flag.checked = falling; flag.addEventListener('change', () => { falling = flag.checked; store.set('falling', falling ? '1' : '0'); scatter(); });
    let from = open; const show = on => { box.hidden = !on; open.setAttribute('aria-expanded', on); document.documentElement.classList.toggle('picking', on); if (on) { const i = row.querySelector('input:checked'); i.focus({ preventScroll: true }); i.parentNode.scrollIntoView({ block: 'nearest', inline: 'center' }); } else from.focus({ preventScroll: true }); };
    open.addEventListener('click', () => { from = open; show(box.hidden); }); $('themeAgain').addEventListener('click', e => { from = e.currentTarget; show(true); }); $('themeClose').addEventListener('click', () => show(false));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden && !document.querySelector('dialog[open]')) show(false); });
    document.body.append(sheet); wear(); label(); scatter(); calm.addEventListener('change', scatter); document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf && !sheet.hidden) { last = performance.now(); raf = requestAnimationFrame(fall); } });
    let size = 0; addEventListener('resize', () => { clearTimeout(size); size = setTimeout(() => { if (!sheet.hidden) measure(); }, 150); });
  }
  document.addEventListener('DOMContentLoaded', build);
  return { get name() { return theme.id; }, get look() { return theme.look; }, get sky() { return theme.sky || '#8fd3f7'; }, get line() { return theme.line; }, get talk() { return theme.talk || []; }, get bit() { return theme.id && `bit-${theme.id}`; }, year, today, apply, list: LIST.map(t => t.id || 'basic') };
})();
