/*
 * 역마다의 배경 풍경. 구역의 바탕색에서 밝은색과 어두운색을 만들어 쓰므로 색을 바꾸면 풍경도 따라간다.
 * 그림책 책장도 이 풍경 위에 그린다. 새 역은 data-land로 고르고, 없으면 언덕과 구름(hills)이다.
 * 땅과 집, 나무의 색은 THEME에서 역마다 따로 정한다. 없는 값은 바탕색에서 만든다.
 * 나무, 집, 구름 같은 소품은 앞쪽 입체 장면과 같은 조각과 빛으로 구운 그림(assets/land/*.webp)이다. 모양은 island/props.js, 자리는 land/art.js에 있다.
 * 땅은 모두 HORIZON에서 시작한다. 3D 받침과 간판 다리가 그 위에 놓인다.
 * data-toy가 붙은 것은 만지면 반응하고, data-zone이 붙은 넓은 곳(풀밭, 물, 도로, 밤하늘)은 누른 자리에서 반응한다(play.js).
 */
/* 주소 끝의 버전(?v=)을 그림과 다른 파일에도 붙인다. 새로 올린 그림이 예전 것에 가려지지 않는다 */
const V = new URL(document.currentScript.src).search;
const LAND = (() => {
  const HORIZON = 488;
  const rgb = c => (c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number));
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  /* 자리는 바깥 g가, 움직임은 안쪽 g가 맡는다 */
  /* 양 끝에 놓는 소품. 세로로 긴 화면에서 그림의 양옆이 잘리면 그만큼 안쪽으로 옮긴다(아래 fit) */
  const EDGE = 'light signal wheel hut car frame cointree piggy popcorn entrance tent candy globe gumball icecart planter balloon penguin mushroom bridge boat camera filmcan clapper hotair sled'.split(' ');
  const toy = (kind, x, y, s, inner, cls = '') => { const g = `<g transform="translate(${x} ${y}) scale(${s})"><g class="toy ${cls}" data-toy="${kind}">${inner}</g></g>`; return EDGE.includes(kind) && (x < 130 || x > 1230) ? `<g class="at-${x < 720 ? 'l' : 'r'}">${g}</g>` : g; };
  const INK = '#25224d', tone = (color, t = .62) => mix(color, INK, t);
  /* 테마를 고르면 나무, 덤불, 언덕, 풀, 소품 몇 가지를 철에 맞는 것으로 바꿔 놓는다. 값은 theme.js가 준다 */
  let look = null, seat = 0;   // seat: 몇 번째 구역인지. 역마다 다른 손님이 온다
  const CENTER = ['gifts', 'bin', 'mailbox', 'skis'];
  const art = (given, w = 1) => { const name = look?.swap[given] || given; const [x, y, a, b] = ART[name]; return `<image data-art="${name}" x="${x * w}" y="${y}" width="${a * w}" height="${b}" preserveAspectRatio="none"/>`; };
  const edge = (color, w, d) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  /* 하늘 쪽 그림은 구역 위에, 땅은 아래에 붙인다. 넓은 화면에서도 위가 잘리지 않는다 */
  const up = s => `<!--up-->${s}<!--/up-->`, top = s => `<!--top-->${s}<!--/top-->`;   // top은 땅보다 앞에 뜬 것
  const layer = (n, inner) => (n ? s => s : up)(`<g class="layer l${n}">${inner}</g>`);

  const cloud = (c, x, y, s) => toy('cloud', x, y, s, `${art('cloud')}<g class="face">${art('cloud-face')}</g>`, 'drift');
  const pine = (c, x, y, s, snow) => toy('pine', x, y, s, art(snow ? `pine-${snow}` : 'pine'));
  const bush = (c, x, y, s) => toy('pine', x, y, s, art('bush'));
  const hill = (c, y = HORIZON) => layer(1, [[170, 34, 1], [1220, 26, 1.1], [690, 52, .9]].map(([x, d, w]) => `<g transform="translate(${x} ${y + d}) scale(${w})">${art(`hill-${c.mound || 'mint'}`)}</g>`).join(''));
  /* 멀수록 작다. 줄을 세우지 않고 두세 포기씩 모여 난다 */
  const meadow = (c, y) => {
    const list = []; for (let k = 0; k < 12; k++) { const d = rnd(k * 3 + 2), x = 10 + k * 124 + (rnd(k + 60) - .5) * 80, v = y + 50 + d * 180; for (let m = 0; m <= Math.floor(rnd(k + 90) * 2.2); m++) list.push([x + m * (26 + d * 18) * (m % 2 ? 1 : -1), v + (rnd(k * 5 + m) - .5) * 14, (.55 + d * .5) * (m ? .7 : 1)]); }
    return list.sort((a, b) => a[1] - b[1]).map(([x, v, s]) => toy('grass', x.toFixed(), v.toFixed(), s.toFixed(2), art(c.grass || 'grass'))).join('');
  };
  /* 앞쪽 땅: 위가 밝고 아래로 갈수록 진하다 */
  const ground = (c, y = HORIZON, bits = true) => `<path data-zone="${bits ? 'grass' : 'snow'}" d="M-40 ${y + 26}Q360 ${y - 4} 760 ${y + 14}T1480 ${y + 8}V800H-40Z" fill="${c.near}" stroke="${tone(c.near, .5)}" stroke-width="7"/><path d="M-40 ${y + 26}Q360 ${y - 4} 760 ${y + 14}T1480 ${y + 8}v12Q1120 ${y + 36} 760 ${y + 26}T-40 ${y + 40}Z" fill="${c.mid}"/><path data-zone="${bits ? 'grass' : 'snow'}" d="M-40 ${y + 176}Q420 ${y + 128} 880 ${y + 170}T1480 ${y + 150}V800H-40Z" fill="${c.front}"/>${bits ? meadow(c, y) : ''}`;
  /* 원근이 있는 바닥 */
  const floor = (c, y = HORIZON) => `<path d="M-40 ${y}H1480V800H-40Z" fill="${c.near}"/><path d="M-40 ${y + 92}H1480V800H-40Z" fill="${c.front}" opacity=".5"/>${many(25, i => `<path d="M${720 + (i - 12) * 66} ${y}L${720 + (i - 12) * 170} 800" stroke="${c.joint}" stroke-width="4"/>`)}${[34, 92, 190].map(d => `<path d="M-40 ${y + d}H1480" stroke="${c.joint}" stroke-width="4"/>`).join('')}<path d="M-40 ${y - 16}H1480V${y + 5}H-40Z" fill="${c.hi}"/>${edge(tone(c.near, .45), 3.5, `M-40 ${y - 17}H1480M-40 ${y + 6}H1480`)}`;
  const rays = c => up(`<g class="layer l0"><g transform="translate(985 330)" fill="${c.ray}">${many(14, i => { const a = i / 14 * 6.2832, b = a + .2244, p = v => `${(1500 * Math.cos(v)).toFixed()} ${(1500 * Math.sin(v)).toFixed()}`; return `<path d="M0 0L${p(a)}L${p(b)}Z"/>`; })}</g></g>`);
  /* 하늘을 가로지르는 줄. 장식은 줄의 곡선 위에 매달린다 */
  const sagline = (c, own, n = 3) => { if (look && !own.themed) return ''; const hung = own.themed || own; const y = 26, sag = 34, span = 480, at = x => y + 4 * sag * (x / span % 1) * (1 - x / span % 1); return up(`${own.themed ? string(look.cord, n, at, c, y) : ''}<path d="M0 ${y}${many(n, i => `Q${i * span + span / 2} ${y + sag * 2} ${(i + 1) * span} ${y}`)}" fill="none" stroke="${c.ink}" stroke-width="4"/>${n < 3 ? `<circle cx="${n * span}" cy="${y}" r="9" fill="#ffd75e" stroke="${c.ink}" stroke-width="4"/>` : ''}${hung.map(([kind, name, x, s, light = '']) => toy(kind, x, at(x).toFixed(1), s, light + art(name))).join('')}`); };
  /* 테마의 줄: 전구, 솔가지, 꽃 덩굴, 깃발, 거미줄 */
  const string = (kind, n, at, c, y0) => {
    const run = (step, f, from = step / 2) => { let s = ''; for (let x = from, i = 0; x < n * 480; x += step, i++) s += f(x.toFixed(), at(x), i); return s; }, dot = (x, y, r, f) => `<circle cx="${x}" cy="${y.toFixed(1)}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="3"/>`, pick = (a, i) => a[i % a.length];
    if (kind === 'pine') return run(17, (x, y, i) => `<ellipse cx="${x}" cy="${(y + (i % 2 ? 4 : -2)).toFixed(1)}" rx="15" ry="11" fill="${i % 2 ? '#38a67a' : '#57c99a'}" stroke="${INK}" stroke-width="3"/>`) + run(51, (x, y, i) => dot(x, y + 5, 6.5, pick(['#ff6f61', '#ffd75e', '#8fd3f7'], i)));
    if (kind === 'vine') return run(34, (x, y, i) => `<path d="M${x} ${y}q${i % 2 ? 14 : -14} ${i % 3 ? 16 : -14} ${i % 2 ? 24 : -24} ${i % 3 ? 10 : -8}" fill="#7ed39a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`) + run(68, (x, y, i) => `<g transform="translate(${x} ${y.toFixed(1)})">${many(5, k => `<circle cx="${(8 * Math.sin(k * 1.2566)).toFixed(1)}" cy="${(-8 * Math.cos(k * 1.2566)).toFixed(1)}" r="7" fill="${i % 2 ? '#ffc1d6' : '#ffe3ec'}" stroke="${INK}" stroke-width="2.5"/>`)}<circle r="5" fill="#ffd75e"/></g>`);
    if (kind === 'flags') return run(40, (x, y, i) => `<path d="M${x - 16} ${(at(+x - 16)).toFixed(1)}L${+x + 16} ${(at(Math.min(n * 480 - 1, +x + 16))).toFixed(1)}L${x} ${(y + 32).toFixed(1)}Z" fill="${pick(look.flag, i)}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    if (kind === 'web') return many(n, k => { const x = k * 480, L = [[0, 74], [34, 62], [62, 38], [80, 6]], ray = (s) => L.map(([a, b]) => `M${x} ${y0}l${a * s} ${b}`).join('') + [.4, .7, 1].map(q => `M${L.map(([a, b]) => `${(x + a * s * q).toFixed()} ${(y0 + b * q).toFixed()}`).join('Q' + x + ' ' + y0 + ' ').replace(/Q\d+ \d+ /g, 'L')}`).join(''); return `<path d="${ray(1)}${k ? ray(-1) : ''}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round" opacity=".9"/>`; }) + run(60, (x, y, i) => dot(x, y + 6, 7, pick(['#ff9a3d', '#b7f08a', '#cdbdf7'], i)));
    return run(40, (x, y, i) => dot(x, y + 6, 7, pick(look.bulbs || ['#ffd75e', '#ff8a78', '#8fd3f7', '#ffb3cc'], i)));
  };
  const SPOTS = [60, 262, 420, 600, 780, 960, 1140, 1330], MIDS = [122, 366, 510, 690, 870, 1050];
  /* 풍선은 묶인 자리(x, y)를 축으로 흔들린다. dx, dy는 거기서 풍선까지다 */
  const balloon = (c, i, x, y, dx, dy, s = .8) => { const v = dy + 50 * s; return toy('balloon', x, y, 1, `<path d="M0 0C${dx * -.5} ${v * .3} ${dx * 1.5} ${v * .65} ${dx} ${v}" fill="none" stroke="${c.ink}" stroke-width="3" stroke-linecap="round"/><g transform="translate(${dx} ${dy}) scale(${s})">${art(`balloon${i}`)}</g>`, 'tied'); };
  const peak = (c, x, y, w) => toy('peak', x, y, 1, art('peak', w / 520));
  /* 높이는 세 가지다. 불 켜진 창은 겹쳐 두고 누르면 보인다 */
  const house = (c, x, h, w, i, y = HORIZON + 40) => { const n = h < 150 ? 0 : h < 205 ? 1 : 2; return toy('building', x + w / 2, y, 1, `${art(`${c.town}${i % 3}${n}`)}<g class="lights">${art(`lit${n}`)}</g>`); };
  /* 집들 뒤로 흐리게 보이는 먼 도시. 집 사이가 비어 보이지 않는다 */
  const skyline = (c, y, tall = 1) => { let x = -40, d = `M-40 ${y}`; for (let i = 0; x < 1480; i++) { const w = 46 + rnd(i + 3) * 44, h = (70 + rnd(i + 31) * 120) * tall, t = (y - h).toFixed(), r = (x + w).toFixed(); d += i % 4 === 1 ? `V${t}L${(x + w / 2).toFixed()} ${(y - h - 26).toFixed()}L${r} ${t}` : i % 4 === 3 ? `V${t}H${(x + w * .3).toFixed()}V${(y - h - 16).toFixed()}H${(x + w * .7).toFixed()}V${t}H${r}` : `V${t}H${r}`; x += w; } return `<path d="${d}V${y}Z" fill="${mix(c.bg, INK, .16)}" opacity=".34" stroke="${mix(c.bg, INK, .16)}" stroke-width="6" stroke-linejoin="round"/>`; };
  const lamp = (c, x) => toy('lamp', x, HORIZON + 60, 1, `<path class="beam" d="M30-196L-34 6H130L66-196Z" fill="#fff6c9"/>${art('lamp')}`);
  const spot = (c, x) => toy('lamp', x, 0, 1, `<path class="beam" d="M-44 84H44L116 ${HORIZON + 40}H-116Z" fill="#fff6c9"/>${art('spot')}`, 'on');
  const plane = (c, x, y, r, s) => toy('plane', x, y, s, `<g transform="rotate(${r})"><path d="M-70 6L78-34 6 44-8 16Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-70 6L78-34 6 44-8 16Z" fill="#fff"/><path d="M-8 16L78-34 6 44Z" fill="#b9d9f0"/></g>`);
  /* 의자 뒤에 숨어 있다가 누르면 올라오는 관객 */
  const fan = i => `<g class="fan" transform="translate(0 28)">${art(`fan${i % 4}`)}</g>`;
  const pad = (c, x, y, s) => toy('pad', x, y, s, art('pad'));
  const reeds = (x, y) => many(4, i => toy('reed', x + i * 24, y + (i % 2) * 10, (.85 + i * .12).toFixed(2), art('reed')));

  const snowfield = (set, shade) => many(5, i => `<g transform="translate(${(rnd(i + 5) * 1440).toFixed()} ${(570 + rnd(i + 15) * 170).toFixed()}) scale(${(.6 + rnd(i + 25) * .6).toFixed(2)})">${art(`drift-${set}`)}</g>`)
    + many(13, i => `<ellipse cx="${640 + i * 27 + (i % 2) * 6}" cy="${(735 - i * 5.5 + (i % 2) * 11).toFixed()}" rx="8" ry="4.5" transform="rotate(-14 ${640 + i * 27} ${735 - i * 5})" fill="${shade}"/>`)
    + [[250, 690, .8], [640, 590, .62]].map(([x, y, s]) => toy('pine', x, y, s, art(`bush-${set}`))).join('');
  const lotus = (x, y, s) => toy('pad', x, y, s, art('lotus'));
  const tree = (x, y, s) => toy('pine', x, y, s, art('tree'));

  /* 역마다의 소품. 넓은 화면에서 비는 곳(왼쪽 끝, 오른쪽 끝, 간판과 장면 위)에 놓는다 */
  const item = (name, x, y, s, kind = name, cls = '') => (look?.cast && CENTER.includes(name) ? visitor(0, x, y, 118) : toy(kind, x, y, s, art(name), cls));
  /* 테마의 손님. 크기가 제각각인 소품을 size칸 안에 맞춘다 */
  const guest = (name, x, y, size) => { const [, , w, h] = ART[name]; return toy('gifts', x, y, (size / Math.max(w * .72, h)).toFixed(3), art(name)); };
  const visitor = (n, x, y, size) => guest(look.cast[(seat * 2 + n) % look.cast.length], x, y, size), landmark = (n, x, y, size) => guest(look.far[(seat + n) % look.far.length], x, y, size);
  /* 구역의 풍경마다 테마의 것을 놓는 자리 [무엇, x, y, 크기]. far는 멀리 있는 집이나 나무, cast는 앞쪽의 작은 것 */
  const PLACES = {
    hills: [['far', 668, 520, 170], ['cast', 716, 712, 120]], market: [['cast', 385, 742, 96], ['cast', 1180, 752, 92]], theater: [['cast', 640, 520, 104]], city: [['cast', 648, 634, 104], ['cast', 214, 636, 92]],
    fair: [['far', 640, 520, 150], ['cast', 385, 742, 92]], desk: [['cast', 385, 742, 96], ['cast', 1180, 756, 88]], street: [['cast', 385, 742, 92]], room: [['cast', 700, 706, 116], ['cast', 385, 742, 92]],
    night: [['far', 668, 512, 160], ['cast', 700, 704, 118]], alps: [['far', 668, 520, 140], ['cast', 385, 742, 92]], pond: [['far', 668, 496, 150], ['cast', 1250, 486, 92]], studio: [['cast', 716, 706, 120], ['cast', 385, 742, 92]], sky: [['far', 668, 600, 150]],
  };
  const glow = (x, y, r, color = '#fff0a8') => `<circle class="beam" cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const lit = (name, x, y, s, light) => toy('light', x, y, s, light + art(name));
  /* 영사실의 커튼. 위 역의 물결(seam)에 단 금색 봉에서 주름이 그대로 이어져 내려온다. 가로 자리가 물결과 같아 이음매가 없다 */
  const pleats = id => `<defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 0H40V40H0Z" fill="#e2455a"/><path d="M3 0H24V40H3Z" fill="#f0647a"/><path d="M8 0H14V40H8Z" fill="#ff8b9c"/><path d="M35 0H40V40H35Z" fill="#c23350"/></pattern></defs>`;
  const curtain = id => pleats(id) + many(6, i => { const x = i * 240, hem = `M${x} 34C${x + 52} 74 ${x + 80} 88 ${x + 120} 88S${x + 188} 74 ${x + 240} 34`; return `<g class="toy" data-toy="drape"><path d="${hem}V-2H${x}Z" fill="url(#${id})"/><path d="${hem}" transform="translate(0 -13)" fill="none" stroke="#8f2444" stroke-opacity=".28" stroke-width="12"/><path d="${hem}" fill="none" stroke="#3b3769" stroke-width="13" stroke-linecap="round"/><path d="${hem}" fill="none" stroke="#ffd75e" stroke-width="7" stroke-linecap="round"/></g>`; })
    + many(7, i => `<g transform="translate(${i * 240} 34)" stroke="#3b3769" stroke-width="3.5" stroke-linejoin="round"><path d="M-9 14C-11 28-13 38-15 50Q0 58 15 50C13 38 11 28 9 14Z" fill="#ffd75e"/><path d="M-5 24L-7 48M0 24V51M5 24L7 48" stroke="#e0a63a" stroke-width="3" stroke-linecap="round"/><circle cy="5" r="12" fill="#ffd75e"/><circle cx="-4" cy="1" r="3" fill="#fff6d6" stroke="none"/></g>`);
  const lanterns = c => sagline(c, [60, 395, 520, 800, 1040, 1290].map(x => ['chorong', 'chorong', x, .72, '<circle class="beam" cx="0" cy="65" r="74" fill="#ffd98a"/>']));
  const festoon = c => sagline(c, [...MIDS.map((x, i) => ['chorong', ['bulb-gold', 'bulb-mint', 'bulb-coral'][i % 3], x, .9, '<circle class="beam" cx="0" cy="14" r="34" fill="#fff6c9"/>']), ...SPOTS.slice(1, 7).map((x, i) => ['chorong', ['fest-coral', 'fest-star', 'fest-blue', 'fest-star'][i % 4], x, .82, '<circle class="beam" cx="0" cy="52" r="66" fill="#fff6c9"/>'])]);
  const charms = c => sagline(c, SPOTS.map((x, i) => ['ornament', ['orn-star', 'orn-coin', 'orn-frog', 'orn-bag'][i % 4], x, .86]));
  const ropeway = c => up(`<path d="M-40 34L1480 118" stroke="${c.ink}" stroke-width="4"/>` + [[700, 0], [1250, 1]].map(([x, i]) => toy('gondola', x, 34 + (x + 40) * 84 / 1520, .78, art(`gondola${i}`))).join(''));
  const onair = (x, y, s) => toy('light', x, y, s, `<rect class="beam" x="-128" y="-54" width="256" height="108" rx="34" fill="#ff8a78"/>${art('onair')}<rect class="air" x="-99" y="-26" width="198" height="52" rx="9" fill="#ff6f61"/><path transform="translate(-8 0)" d="M-78 0a13 15 0 1 0 26 0a13 15 0 1 0-26 0M-38 15V-15L-14 15V-15M12 15L26-15 40 15M18 5H34M54-15V15M72 15V-15H84a9 9 0 0 1 0 18H72M84 3L95 15" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, 'on');
  const signal = (x, y, s) => toy('signal', x, y, s, art('signal') + [['#ff6f61', -251], ['#ffd75e', -220], ['#6ee0a8', -188]].map(([f, v], i) => `<circle class="bulb b${i}" cx="0" cy="${v}" r="11" fill="${f}"/>`).join(''));
  const ferris = (x, y, s) => toy('wheel', x, y, s, art('wheelbase') + `<g class="turn">${art('wheel')}</g>`);
  const windmill = (x, y, s) => toy('wheel', x, y, s, art('mill') + `<g transform="translate(0 -158)"><g class="turn">${art('blades')}</g></g>`);

  const kinds = {
    hills: c => layer(0, cloud(c, 470, 90, .9) + cloud(c, 1240, 80, .8)) + hill(c) + layer(2, pine(c, 60, 520, 1) + pine(c, 700, 512, .8) + pine(c, 1390, 512, 1.1)) + ground(c),
    market: c => rays(c) + layer(0, cloud(c, 470, 84, .7) + item('airship', 1010, 92, .82, 'airship', 'drift')) + skyline(c, 516) + layer(1, [[-62, 210], [36, 160], [134, 130], [232, 130], [560, 130], [658, 210], [756, 160], [1092, 130], [1190, 160], [1288, 240], [1386, 160]].map(([x, h], i) => house(c, x, h, 88, i, 514)).join('') + [[330, .8], [880, .8], [1064, .7]].map(([x, s]) => tree(x, 512, s)).join('')) + ground(c) + item('cointree', 58, 590, .92) + item('piggy', 1376, 640, .86) + item('sack', 742, 700, .74) + many(4, i => toy('coin', [36, 262, 1316, 640][i], [676, 742, 716, 738][i], 1, art('coin'))),
    theater: c => up(`<path data-zone="night" d="M-40-20H1480V500H-40Z" fill="transparent"/>` + many(26, i => toy('star', (i * 197 + 60) % 1440, (i * 83 + 30) % 400, .4 + i % 3 * .22, art('star'))) + `<path d="M430-20L640 800H1330L760-20Z" fill="${c.hi}" opacity=".08"/><path d="M1440-20L1330 800H640L1240-20Z" fill="${c.hi}" opacity=".08"/>`) + `<path d="M-40 ${HORIZON + 20}H1480V800H-40Z" fill="${c.far}"/><path d="M-40 ${HORIZON + 20}H1480v10H-40Z" fill="${c.mid}"/>` + many(3, r => many(12, i => toy('seat', i * 132 - 10 + r % 2 * 66, 650 + r * 74, 1, `${fan(i + r * 5)}${art(`seat${r}`)}`))) + '<!--curtain-->' + up(item('poster0', 62, 150, .86, 'frame') + item('poster1', 1380, 150, .86, 'frame')) + toy('light', 62, 744, .92, `<path class="beam" d="M66-150L800-480V-300Z" fill="#fff6c9"/>${art('projector')}`, 'on') + item('popcorn', 1380, 736, 1.02),
    city: c => layer(0, cloud(c, 470, 84, .8) + cloud(c, 1110, 84, .6)) + layer(1, skyline(c, 410, 1.25) + item('tower', 716, 404, .92, 'tower') + many(15, i => house(c, i * 102 - 30, [210, 160, 130, 240, 160, 130, 130, 130, 160, 240, 130, 160, 210, 130, 240][i], 82, i + (i > 6), 411))) + `<path data-zone="road" d="M-40 412H1480V800H-40Z" fill="${c.near}"/><path d="M-40 406H1480v14H-40Z" fill="${c.mid}"/>${edge(tone(c.near, .45), 3.5, 'M-40 404H1480')}<path d="${many(25, i => `M${720 + (i - 12) * 74} 420L${720 + (i - 12) * 118} 640`)}M-40 462H1480M-40 532H1480" fill="none" stroke="#c3ecd7" stroke-width="4"/><path d="M-40 640H1480v12H-40Z" fill="#f1fffa"/>${[236, 1290].map((x, i) => tree(x, 432 + i % 2 * 6, .8 + i * .12)).join('')}${item('entrance', 48, 600, .8)}${signal(1384, 628, .92)}<path data-zone="road" d="M-40 652H1480V800H-40Z" fill="${c.road}"/>${edge(tone(c.road, .5), 3.5, 'M-40 638H1480M-40 653H1480')}${many(10, i => `<path d="M${i * 160 + 10} 706h84l-16 14h-84z" fill="#fff"/>`)}` + many(3, i => toy('car', [70, 466, 1372][i], [700, 672, 686][i], 1, art(['bus', 'car1', 'car2'][i]))),
    fair: c => rays(c) + festoon(c) + hill(c) + layer(2, ferris(1338, 292, 1) + bush(c, 706, 516, .9) + bush(c, 1290, 520, .8)) + ground(c) + item('tent', 56, 584, .82) + item('candy', 1378, 690, .84) + balloon(c, 1, 706, 640, 22, -226, .68) + balloon(c, 0, 706, 640, -8, -318, .8) + item('gifts', 716, 690, .66) + balloon(c, 3, 58, 436, -27, -100, .7) + balloon(c, 4, 58, 436, 33, -112, .7) + balloon(c, 1, 58, 436, 3, -160, .76),
    desk: c => layer(0, many(6, i => `<path d="M-40 ${70 + i * 66}H1480" stroke="${c.hi}" stroke-width="4"/>`)) + up(toy('frame', 1152, 70, .96, art('shelf')) + item('pinboard', 790, 30, .84, 'frame') + layer(1, plane(c, 520, 84, -12, .9) + plane(c, 62, 250, -4, .7))) + floor(c) + lit('floorlamp', 56, 590, .92, `<path class="beam" d="M-44-206L-120 8H120L44-206Z" fill="#fff0a8"/>`) + toy('globe', 1382, 612, .96, `${art('globe')}<clipPath id="ball"><path d="M-49-199.9H49V-101.9H-49Z"/></clipPath><g clip-path="url(#ball)"><image class="spin" data-art="globe-spin" x="-49" y="-199.9" width="588" height="392"/></g>`) + item('bin', 728, 690, .7) + many(3, i => toy('paper', [96, 1330, 610][i], [712, 720, 726][i], 1, art('paper'))),
    street: c => rays(c) + charms(c) + skyline(c, 476) + layer(1, [170, 230, 130, 160, 130, 160, 130, 170, 130, 130, 160, 130, 160, 230, 170].map((h, i) => house(c, i * 102 - 34, h, 94, i + (i > 7), 479)).join('')) + floor(c) + layer(2, lamp(c, 676)) + item('gumball', 58, 620, .92) + item('icecart', 1376, 650, .88) + item('mailbox', 736, 716, .74) + item('planter', 1010, 730, .84) + item('planter', 58, 722, .7),
    room: c => up(many(15, i => `<path d="M${i * 100} 0h50v${HORIZON}h-50z" fill="${c.hi}" opacity=".45"/>`) + toy('window', 1118, 62, 1, `<clipPath id="pane"><path d="M10 10h210v152H10z"/></clipPath><rect class="sky" x="10" y="10" width="210" height="152" fill="#bfe6fb"/><circle class="moon" cx="180" cy="42" r="19" fill="#ffd75e" stroke="${c.ink}" stroke-opacity=".35" stroke-width="3"/><g clip-path="url(#pane)">${art('view')}</g><rect class="dusk" x="10" y="10" width="210" height="152" fill="#2f2b70" opacity="0"/>${art('sash')}`) + toy('frame', 690, 96, 1, art('frame')) + toy('clock', 962, 124, .86, `${art('clock')}<g fill="none" stroke="${c.ink}" stroke-linecap="round"><path class="hour" d="M0 0V-20" stroke-width="7" transform="rotate(305)"/><path class="minute" d="M0 0V-32" stroke-width="5" transform="rotate(60)"/></g><circle r="5" fill="#ff8a78"/>`)) + floor(c) + toy('dresser', 46, 578, 1.02, art('dresser')) + `<g class="flat" transform="translate(1015 640)">${art('rug')}</g>` + toy('slippers', 850, 690, 1, art('slippers'), 'flat') + toy('plant', 1390, 600, .98, art('plant')),
    night: c => up(`<path data-zone="night" d="M-40-20H1480V500H-40Z" fill="transparent"/>` + many(20, i => toy('star', (i * 173 + 40) % 1440, (i * 71 + 24) % 300, .34 + i % 3 * .18, art('star-white'))) + toy('moon', 620, 92, 1, `${art('moon')}<g class="face">${art('moon-face')}</g>`)) + hill(c, 440) + layer(2, many(8, i => pine(c, [30, 130, 300, 660, 730, 1290, 1370, 1430][i], 512 + i % 2 * 8, [1.2, .9, .8, 1, .8, .8, 1.2, .9][i], 'night'))) + lanterns(c) + ground({ ...c, near: '#d3daf6', mid: '#fff', front: '#e9edfd' }, HORIZON, false) + snowfield('night', '#c3cbee') + toy('hut', 60, 590, .88, art('cabin')) + lit('seokdeung', 1380, 640, 1, glow(0, -106, 62)) + item('sled', 1236, 712, .8),
    alps: c => layer(0, cloud(c, 470, 150, .6) + cloud(c, 1010, 130, .6)) + up(layer(1, peak(c, 90, 190, 520) + peak(c, 1330, 170, 560) + peak(c, 700, 250, 480))) + ropeway(c) + layer(2, many(6, i => pine(c, [40, 130, 690, 750, 1330, 1410][i], 514 + i % 2 * 10, [1.1, .8, .9, .7, .8, 1.1][i], 'ice'))) + ground({ ...c, near: '#dceeff', mid: '#fff', front: '#edf6ff' }, HORIZON, false) + snowfield('ice', '#c9e2f8') + toy('hut', 58, 584, .82, art('chalet')) + item('penguin', 1382, 700, 1) + item('skis', 720, 676, .66),
    pond: c => layer(0, cloud(c, 560, 84, .8) + cloud(c, 1310, 80, .7)) + hill(c, 470) + [[40, 1], [250, .6], [716, .8], [1300, .7], [1410, 1.1]].map(([x, s]) => bush(c, x, 497, s)).join('') + item('bridge', 1392, 506, .8) + `<path data-zone="water" d="M-40 ${HORIZON + 6}H1480V800H-40Z" fill="${c.water}"/><path d="M-40 ${HORIZON + 6}Q360 ${HORIZON - 8} 760 ${HORIZON + 6}T1480 ${HORIZON + 4}v10H-40Z" fill="#c9eefc"/>${edge('#5a9cc4', 3.5, `M-40 ${HORIZON + 5}Q360 ${HORIZON - 9} 760 ${HORIZON + 5}T1480 ${HORIZON + 3}`)}${many(14, i => `<path d="M${(i * 211 + 50) % 1400} ${540 + (i * 47) % 220}q18-9 36 0t36 0" fill="none" stroke="#c9eefc" stroke-width="5" stroke-linecap="round"/>`)}` + many(8, i => pad(c, [50, 700, 250, 780, 1380, 1130, 640, 1300][i], [590, 580, 742, 716, 610, 740, 690, 690][i], [1, .8, 1.1, 1, 1, 1.1, .7, .8][i])) + lotus(66, 584, .8) + lotus(262, 734, 1) + lotus(1378, 602, .95) + lotus(792, 708, .8) + reeds(4, 760) + reeds(676, 560) + item('mushroom', 58, 548, .82) + item('duck', 716, 640, .72) + item('duck', 640, 742, .5) + item('boat', 1372, 700, .78) + up(item('dragonfly', 1040, 130, .9, 'dragonfly', 'drift') + item('dragonfly', 428, 100, .66, 'dragonfly', 'drift')),
    studio: c => up(many(16, i => `<path d="M${i * 96} 0h48v${HORIZON}h-48z" fill="${c.hi}" opacity=".35"/>`) + layer(1, spot(c, 420) + spot(c, 1330)) + onair(985, 92, .9)) + floor(c) + item('camera', 62, 596, .9) + lit('softbox', 1382, 590, .86, `<path class="beam" d="M-60-300L-420-180V40L50-196Z" fill="#fff6dc"/>`) + item('filmcan', 44, 716, .74) + item('clapper', 1380, 712, .8),
    air: c => rays(c) + layer(1, cloud(c, 520, 70, .7) + cloud(c, 1120, 60, .5) + cloud(c, 90, 560, .8)),
    sky: c => layer(0, cloud(c, 60, 110, .8) + cloud(c, 1010, 70, .9) + cloud(c, 1370, 190, .8) + item('hotair', 66, 292, .6, 'hotair', 'drift')) + hill(c, 560) + layer(2, windmill(1376, 596, .62) + pine(c, 50, 590, 1) + pine(c, 1286, 590, .8)) + ground(look?.lawn ? c : { ...c, near: '#6ad6a8', mid: '#a5e6c9', front: '#57c99a' }, 570),
  };
  /* 역마다의 색. near·mid·front는 땅, joint는 바닥 줄눈, town은 집, mound는 먼 언덕 */
  const GRASS = { near: '#7ddba4', mid: '#baf0c2', front: '#68d09a' };
  const THEME = {
    hills: { ...GRASS },
    market: { ...GRASS, grass: 'grass-lime', near: '#a3dd84', mid: '#d5f29b', front: '#8bd080', town: 'market' },
    city: { near: '#d9f6e6', mid: '#fff', town: 'city', road: '#8f93cc' },
    fair: { ...GRASS, mound: 'lilac', near: '#8fdcb4', mid: '#c6f2d2', front: '#7ad2a6' },
    desk: { near: '#f6cfa2', front: '#f0c08c', joint: '#e2ac78', hi: '#fff' },
    street: { near: '#ffdcb5', front: '#ffcf9f', joint: '#f3b98c', town: 'street', hi: '#fff' },
    pond: { water: '#8fd6f5' },
    theater: { front: '#403b78' },
    room: { near: '#f0c08c', front: '#e8b27a', joint: '#d99f68', hi: '#fff' },
    alps: { far: '#9ccdf4', near: '#7fb6ea', front: '#edf6ff', side: '#9fcdf5' },
    sky: { ...GRASS },
    night: { mound: 'night', front: '#e9edfd', side: '#a9b1e6' },
    studio: { near: '#d9cdfb', front: '#cdbdf7', joint: '#bba9ee', hi: '#fff' },
  };
  const palette = (bg, kind) => { const lawn = look?.lawn && ['hills', 'market', 'fair', 'sky'].includes(kind) ? look.lawn : look?.floor && ['street', 'city'].includes(kind) ? (kind === 'city' ? { near: look.floor.near } : look.floor) : look?.water && kind === 'pond' ? { water: look.water } : {}; const dark = rgb(bg).reduce((a, b) => a + b) < 330, k = INK, t = THEME[kind] || {}; const c = { bg, ink: k, roof: mix(bg, '#ffffff', .72), joint: mix(bg, k, .1), hi: mix(bg, '#ffffff', dark ? .5 : .72), mid: mix(bg, '#ffffff', dark ? .12 : .34), far: mix(bg, dark ? '#8f86dd' : k, dark ? .2 : .1), near: mix(bg, dark ? '#17143a' : k, dark ? .3 : .17), front: mix(bg, k, .23), deep: mix(bg, k, dark ? .5 : .45), ray: mix(bg, '#ffffff', .2), ...t, ...lawn }; return c; };
  /* 바깥 풍경은 지평선으로 갈수록 하늘이 밝다 */
  /* 역의 하늘: 테마의 빛, 해와 달, 나는 것, 모서리 장식. 방 안에는 벽지 무늬 */
  const weather = kind => {
    const w = look?.scene; if (!w || kind === 'theater' || kind === 'air') return '';
    const inside = [...INDOOR].includes(kind), spot = [[1180, 330], [840, 300], [1330, 330], [1010, 290]], at = n => spot[(seat + n) % spot.length], bit = (x, y, s, r) => `<g opacity=".38" transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${art(w.bit)}</g>`;
    return up(`<defs><linearGradient id="glow-${kind}-${seat}" x2="0" y2="1"><stop offset=".04" stop-color="${w.glow}" stop-opacity="0"/><stop offset=".4" stop-color="${w.glow}" stop-opacity="${inside ? .3 : .55}"/><stop offset="1" stop-color="${w.glow}" stop-opacity="${inside ? .35 : .8}"/></linearGradient></defs>${kind === 'night' ? '' : `<path d="M-40 0H1480V600H-40Z" fill="url(#glow-${kind}-${seat})"/>`}`
      + (inside ? many(5, row => many(12, i => bit(i * 126 + (row % 2) * 63 - 10, 150 + row * 82, (30 / Math.max(ART[w.bit][2], ART[w.bit][3])).toFixed(3), (i * 47 + row * 31) % 50 - 25)))
        : (w.orb && kind !== 'night' ? guest(w.orb, ...at(0), 250) : '') + (w.fly || []).slice(0, 3).map((name, i) => guest(name, at(i + 1)[0], at(i + 1)[1] - 90 - i * 14, w.size || 90)).join(''))
      + (w.corner ? `<g class="at-r"><g transform="translate(1444 ${w.corner[1]}) scale(-1 1)">${guest(w.corner[0], 0, 0, w.corner[2])}</g></g>` : ''));
  };
  /* 땅에 흩어진 꽃잎, 낙엽, 눈송이 */
  const strewn = kind => { const w = look?.scene; if (!w?.strew || kind === 'theater') return ''; return many(16, i => { const n = w.strew[i % w.strew.length], s = 22 + rnd(i + seat * 5) * 16; return `<g transform="translate(${(rnd(i + seat * 11 + 2) * 1440).toFixed()} ${(566 + rnd(i + seat * 3 + 40) * 190).toFixed()}) rotate(${(rnd(i + 9) * 120 - 60).toFixed()}) scale(${(s / Math.max(ART[n][2], ART[n][3])).toFixed(3)} ${(s * .72 / Math.max(ART[n][2], ART[n][3])).toFixed(3)})">${art(n)}</g>`; }); };
  const air = (kind, bg) => (['theater', 'room', 'studio', 'air'].includes(kind) ? '' : up(`<defs><linearGradient id="haze-${kind}" x2="0" y2="1"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="${rgb(bg).reduce((a, b) => a + b) < 330 ? .2 : .5}"/></linearGradient></defs><path d="M-40 0H1480V${kind === 'sky' ? 600 : 520}H-40Z" fill="url(#haze-${kind})"/>`));
  /* 테마의 장식 줄. 이미 다른 것이 걸린 영사실(커튼), 케이블카, 첫 화면은 비워 둔다 */
  const TAKEN = { market: [960], pond: [420], night: [600], hills: [420] }, INDOOR = ['desk', 'room', 'studio'];   // 비행선, 잠자리, 달이 있는 자리는 비우고, 벽에 액자가 걸린 실내에서는 왼쪽 한 칸만 건다
  const garland = (kind, c) => { if (!look || ['theater', 'alps', 'air'].includes(kind)) return ''; const short = INDOOR.includes(kind), at = short ? [60, 170, 280, 390] : SPOTS; return sagline(c, { themed: at.map((x, i) => ['ornament', look.hang[i % look.hang.length], x, .74]).filter(h => !TAKEN[kind]?.includes(h[2])) }, short ? 1 : 3); };
  /* 멀리 있는 것은 땅보다 먼저, 앞쪽 것은 나중에 그린다 */
  const extra = (kind, what) => (look?.cast && PLACES[kind] ? PLACES[kind].map(([w, x, y, size], i) => (w !== what ? '' : (w === 'far' ? landmark : visitor)(i + 1, x, y, size))).join('') : '');
  /* 첫 화면의 뒤 풍경: 능선이나 바다, 하늘에 뜬 해와 달, 모서리의 장식 */
  const ridge = (y, h, n, kind) => { let d = `M-40 ${y}`; const w = 1520 / n; for (let i = 0; i < n; i++) { const x = -40 + i * w, u = h * (.7 + rnd(i * 3 + n) * .5); d += kind === 'pine' ? `L${(x + w * .5).toFixed()} ${(y - u).toFixed()}L${(x + w).toFixed()} ${y}` : kind === 'roof' ? `v-${(u * .5).toFixed()}q${(w * .2).toFixed()} -4 ${(w * .26).toFixed()} -${(u * .5).toFixed()}h${(w * .4).toFixed()}q${(w * .06).toFixed()} ${(u * .5 - 4).toFixed()} ${(w * .26).toFixed()} ${(u * .5).toFixed()}V${y}h${(w * .08).toFixed()}` : `Q${(x + w / 2).toFixed()} ${(y - u * 2).toFixed()} ${(x + w).toFixed()} ${y}`; } return d + 'V820H-40Z'; };
  const backdrop = () => {
    const b = look?.back; if (!b) return ''; const at = ([name, x, y, size, flip]) => `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">${guest(name, 0, 0, size)}</g>`;
    return `<svg class="back orb" viewBox="0 0 1440 780" preserveAspectRatio="xMidYMin slice">${(b.orb || []).map(o => (/-sun$/.test(o[0]) ? `<g class="by-day">${at(o)}</g><g class="by-night">${at(['ch-moon', ...o.slice(1)])}</g>` : at(o))).join('')}</svg><svg class="back low" viewBox="0 0 1440 780" preserveAspectRatio="xMidYMax slice">${(b.ridge || []).map(([y, h, n, color, kind]) => `<path d="${ridge(y, h, n, kind)}" fill="${color}" stroke="${tone(color, .5)}" stroke-width="4" stroke-linejoin="round"/>`).join('')}${(b.stand || []).map(at).join('')}</svg><svg class="back" viewBox="0 0 1440 780" preserveAspectRatio="xMaxYMin slice">${(b.right || []).map(at).join('')}</svg>`;
  };
  const draw = (kind, bg) => { const k = kinds[kind] ? kind : 'hills', c = palette(bg, k); const far = extra(k, 'far'), own = kinds[k](c), cut = far ? own.search(/<path data-zone="(grass|snow|water)"/) : -1; return air(kind, bg) + weather(k) + (cut < 0 ? own + far : own.slice(0, cut) + far + own.slice(cut)) + strewn(k) + garland(k, c) + extra(k, 'cast'); }, wrap = (s, fit) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 780" preserveAspectRatio="xMid${fit} slice"><style>.face,.beam,.lights,.bulb,.air{opacity:0}.b2,.on .air{opacity:1}.on .beam{opacity:.4}</style>${s}</svg>`;
  const url = name => `assets/land/${name}.webp${V}`;
  /* 그림책 책장용 한 장. 그림 속 그림은 주소로 불러올 수 없어 안에 넣는다 */
  const svg = async (kind, bg) => {
    const kept = look; look = null;   // 책장은 구워 둔 그림과 같게 테마 없이 그린다
    const out = wrap(draw(kind, bg).replace('<!--curtain-->', () => curtain('pleat')), 'YMax').replace('<style>', '<style>.flat{display:none}'),   // 책에서는 책상이 바닥을 다 가린다
       names = (look = kept, [...new Set([...out.matchAll(/data-art="([^"]+)"/g)].map(m => m[1]))]);
    const data = Object.fromEntries(await Promise.all(names.map(async n => { const b = await (await fetch(url(n))).blob(); return [n, await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); })]; })));
    return out.replace(/data-art="([^"]+)"/g, (_, n) => `href="${data[n]}"`);
  };
  /* 화면에 가까워지면 그림을 불러온다 */
  const load = el => el.querySelectorAll('[data-art]').forEach(i => { i.setAttribute('href', url(i.dataset.art)); i.removeAttribute('data-art'); });
  const page = (kind, bg, index = 0) => {
    seat = index;
    let sky = '', land = '', front = '', depth = 0, ahead = false;
    for (const part of draw(kind, bg).split(/(<!--\/?(?:up|top)-->)/)) { if (part === '<!--up-->') depth++; else if (part === '<!--/up-->') depth--; else if (part === '<!--top-->') ahead = true; else if (part === '<!--/top-->') ahead = false; else if (ahead) front += part; else if (depth) sky += part; else land += part; }
    return wrap(sky, 'YMin') + wrap(land, 'YMax') + (front && wrap(front, 'YMax')) + (land.includes('<!--curtain-->') ? `<svg class="seam curtain" viewBox="0 0 1440 96" preserveAspectRatio="none">${curtain('pleat')}</svg>` : '');
  };
  /* 물결에서 늘어지는 테마 장식. 눈, 끈적이, 거품처럼 물결의 높이를 따라간다 */
  const crest = x => { const P = [[0, 34, 120, 2, 260, 26], [260, 26, 400, 50, 560, 24], [560, 24, 720, -2, 860, 30], [860, 30, 1000, 62, 1160, 20], [1160, 20, 1320, -22, 1440, 32]], [a, p, b, q, c, s] = P.find(k => x <= k[4]) || P[4]; let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const t = (lo + hi) / 2; ((1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c < x) ? lo = t : hi = t; } return (1 - lo) ** 2 * p + 2 * lo * (1 - lo) * q + lo * lo * s; };
  const trim = wave => {
    const t = look?.trim; if (!t) return ''; const w = t.w || 36, n = Math.round(1440 / w); let d = '';
    for (let i = n; i > 0; i--) { const x = i * w, u = x - w, deep = t.even ? t.h : t.h * (.35 + rnd(i + seat * 7) * .9), y = crest((x + u) / 2); d += `Q${x} ${(y + deep).toFixed(1)} ${(x + u) / 2} ${(y + deep).toFixed(1)}T${u} ${(crest(u) + (t.even ? 2 : 5)).toFixed(1)}`; }
    const path = d.replace(/Q([\d.]+) ([\d.-]+) ([\d.]+) ([\d.-]+)T([\d.]+) ([\d.-]+)/g, 'C$1 $2 $1 $2 $3 $4S$5 $4 $5 $6');
    return `<path d="${wave}${path}Z" fill="${t.color}" stroke="${t.edge}" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
  };
  /* 다음 역의 하늘이 물결처럼 올라와 역과 역을 잇는다. 위 역의 땅은 간판과 글씨처럼 두께가 있다 */
  const seam = (bg, kind, own, below) => { const c = palette(own, kind), wave = 'M0 34Q120 2 260 26T560 24 860 30 1160 20 1440 32', ink = `fill="none" stroke="${INK}" stroke-width="5" vector-effect="non-scaling-stroke"`; return `<svg class="seam" viewBox="0 -16 1440 77" preserveAspectRatio="none" aria-hidden="true"><path d="${wave}V61H0Z" transform="translate(0 -14)" fill="${c.side || tone(c.road || c.water || c.front, .26)}"/><path d="${wave}" transform="translate(0 -14)" fill="none" stroke="${tone(c.road || c.water || c.front, .12)}" stroke-width="3" vector-effect="non-scaling-stroke"/>${below === 'theater' ? `${pleats('pleat-top')}<path d="${wave}V61H0Z" fill="url(#pleat-top)"/><path d="${wave}" transform="translate(0 15)" fill="none" stroke="#8f2444" stroke-opacity=".35" stroke-width="12"/><path d="${wave}" transform="translate(0 6)" fill="none" stroke="${INK}" stroke-width="14"/><path d="${wave}" transform="translate(0 6)" fill="none" stroke="#ffd75e" stroke-width="7"/>` : `<path d="${wave}V61H0Z" fill="${bg}"/>${trim(wave)}`}<path d="${wave}" ${ink}/></svg>`; };
  /* 누를 때 나오는 것(play.js)은 곧바로 불러온다 */
  const now = name => art(name).replace(`data-art="${name}"`, `href="${url(name)}"`);
  /* 첫 화면의 작은 섬. 화면 크기가 달라도 제목과 단추를 피해 뜨도록 자리는 style.css에서 정한다 */
  const isles = () => `<div class="isles"><svg width="0" height="0"><filter id="dusk" color-interpolation-filters="sRGB"><feColorMatrix values=".5 0 0 0 0 0 .55 0 0 0 0 0 .92 0 .03 0 0 0 1 0"/></filter></svg>${['fall', 'wood', 'home'].map(n => `<div class="isle at-${n}"><img class="toy" data-toy="isle" src="${url(`isle-${n}`)}" width="${Math.round(ART[`isle-${n}`][2])}" height="${Math.round(ART[`isle-${n}`][3])}" alt=""></div>`).join('')}</div>`;
  return { wear(next) { look = next; }, backdrop, svg, page, seam, load, url, now, isles, kinds: Object.keys(kinds) };
})();
/* 그림의 양옆이 잘린 만큼을 잰다. 휴대전화에서는 글이 화면을 채우므로 양 끝 소품을 밖에 둔다 */
const fit = new ResizeObserver(list => list.forEach(({ target: e, contentRect: { width: w, height: h } }) => { const over = 720 - w / 2 / Math.max((w + 44) / 1440, h / 780); e.style.setProperty('--cut', w < 900 ? 0 : `${Math.max(0, over).toFixed(1)}px`); }));
/* 첫 화면, 책, 작품 구역, 종점 뒤에 풍경을 깐다. 화면 가까이에 있는 풍경만 움직이고, 하늘과 땅을 따로 그려 스크롤이 가볍다 */
const ready = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { LAND.load(e.target); ready.unobserve(e.target); } }), { rootMargin: '1500px' });
const near = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('near', e.isIntersecting)), { rootMargin: '200px' });
const views = [...document.querySelectorAll('.hero, .stop, footer')].map(s => ({ s, bg: getComputedStyle(s).backgroundColor, land: Object.assign(document.createElement('div'), { className: 'land' }) }));
views.forEach(({ s, land }) => { land.setAttribute('aria-hidden', 'true'); s.prepend(land); near.observe(land); fit.observe(land); });
/* 첫 화면의 능선은 풀밭 바로 위에 선다. 풀밭의 높이는 화면마다 다르다 */
new ResizeObserver(([e]) => e.target.parentNode.style.setProperty('--yard', `${e.target.offsetHeight}px`)).observe(document.querySelector('.hero .yard'));
/* 풍경을 그린다. 테마가 바뀌면 theme.js가 다시 부른다. sky는 첫 화면의 하늘색 */
function scenery(look = null, sky = '') {
  LAND.wear(look);
  views.forEach(({ s, bg, land }, i) => {
    const next = views[i + 1], kind = s.dataset.land;
    land.innerHTML = LAND.page(kind, i ? bg : sky || bg, i) + (i ? '' : LAND.backdrop() + LAND.isles()) + (next && i ? LAND.seam(next.bg, kind, bg, next.s.dataset.land) : ''); land.soft = null;
    ready.unobserve(land); ready.observe(land);
  });
  dispatchEvent(new Event('scenery'));
}
scenery(Theme.look, Theme.sky);
