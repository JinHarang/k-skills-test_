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
  const EDGE = 'light signal wheel hut car frame cointree piggy popcorn entrance tent candy globe gumball icecart planter balloon penguin mushroom bridge boat camera filmcan clapper hotair sled sonamu jars cabinet mascot busseat'.split(' ');
  const toy = (kind, x, y, s, inner, cls = '') => { const g = `<g transform="translate(${x} ${y}) scale(${s})"><g class="toy ${cls}" data-toy="${kind}">${inner}</g></g>`; return EDGE.includes(kind) && (x < 130 || x > 1230) ? `<g class="at-${x < 720 ? 'l' : 'r'}">${g}</g>` : g; };
  const INK = '#25224d', tone = (color, t = .62) => mix(color, INK, t);
  /* 테마를 고르면 나무, 덤불, 언덕, 풀, 소품 몇 가지를 철에 맞는 것으로 바꿔 놓는다. 값은 theme.js가 준다 */
  let look = null, seat = 0, here = '';   // seat: 몇 번째 구역인지. 역마다 다른 손님이 온다
  const CENTER = { fair: 'gifts', street: 'mailbox', goods: 'bags', atelier: 'brushes', trip: 'globe', museum: 'musvase' }, LIKE = { trip: 'fair', goods: 'street', atelier: 'room', window: 'room', hanok: 'fair', paris: 'fair', museum: 'street' }, spotOf = kind => look?.spot?.[LIKE[kind] || kind];   // 원래 물건 대신 테마의 것이 놓이는 자리
  const art = (given, w = 1) => { const dressed = [look?.id, look?.ice ? 'snow' : look?.deck || look?.leaf].map(n => `${given}-${n}`).find(n => ART[n]), name = look?.swap[given] || dressed || given; const [x, y, a, b] = ART[name]; return `<image data-art="${name}" x="${x * w}" y="${y}" width="${a * w}" height="${b}" preserveAspectRatio="none"/>`; };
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
  const ground = (c, y = HORIZON, bits = true) => `<path data-zone="${bits ? 'grass' : 'snow'}" d="M-40 ${y + 26}Q360 ${y - 4} 760 ${y + 14}T1480 ${y + 8}V800H-40Z" fill="${c.near}" stroke="${tone(c.near, .5)}" stroke-width="7"/><path d="M-40 ${y + 26}Q360 ${y - 4} 760 ${y + 14}T1480 ${y + 8}v12Q1120 ${y + 36} 760 ${y + 26}T-40 ${y + 40}Z" fill="${c.mid}"/><path data-zone="${bits ? 'grass' : 'snow'}" d="M-40 ${y + 176}Q420 ${y + 128} 880 ${y + 170}T1480 ${y + 150}V800H-40Z" fill="${c.front}"/>${bits ? meadow(c, y) : ''}` + '<!--floor-->';
  /* 원근이 있는 바닥 */
  const floor = (c, y = HORIZON) => `<path d="M-40 ${y}H1480V800H-40Z" fill="${c.near}"/><path d="M-40 ${y + 92}H1480V800H-40Z" fill="${c.front}" opacity=".5"/>${many(25, i => `<path d="M${720 + (i - 12) * 66} ${y}L${720 + (i - 12) * 170} 800" stroke="${c.joint}" stroke-width="4"/>`)}${[34, 92, 190].map(d => `<path d="M-40 ${y + d}H1480" stroke="${c.joint}" stroke-width="4"/>`).join('')}<path d="M-40 ${y - 16}H1480V${y + 5}H-40Z" fill="${c.hi}"/>${edge(tone(c.near, .45), 3.5, `M-40 ${y - 17}H1480M-40 ${y + 6}H1480`)}` + '<!--floor-->';
  const rays = c => up(`<g class="layer l0"><g transform="translate(985 330)" fill="${c.ray}">${many(14, i => { const a = i / 14 * 6.2832, b = a + .2244, p = v => `${(1500 * Math.cos(v)).toFixed()} ${(1500 * Math.sin(v)).toFixed()}`; return `<path d="M0 0L${p(a)}L${p(b)}Z"/>`; })}</g></g>`) + '<!--sky-->';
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
  /* 눈 덮인 먼 산줄기. 봉우리마다 볕 드는 쪽과 그늘진 쪽, 갈라진 눈 모자를 그린다 */
  const alps = c => { const lit = mix(c.bg, '#a9b4ea', .55), dim = mix(c.bg, '#8792d4', .68), snow = mix('#ffffff', c.bg, .12), cool = mix('#dfe4fb', c.bg, .15), edge = mix(c.bg, '#6f78bd', .75);
    return [[-20, 330, 190], [250, 282, 210], [470, 320, 170], [1010, 196, 250], [820, 262, 210], [1190, 240, 230], [1440, 280, 210]].map(([x, y, w]) => { const h = 530 - y, p = (u, v) => `${(x + u * w).toFixed(0)} ${(y + v * h).toFixed(0)}`;
      return `<path d="M${p(-1, 1)}L${p(-.62, .66)} ${p(-.5, .6)} ${p(-.2, .18)} ${p(0, 0)} ${p(.16, .2)} ${p(.28, .27)} ${p(.58, .64)} ${p(1, 1)}Z" fill="${lit}" stroke="${edge}" stroke-width="3" stroke-linejoin="round"/><path d="M${p(0, 0)}L${p(.16, .2)} ${p(.28, .27)} ${p(.58, .64)} ${p(1, 1)} ${p(.2, 1)} ${p(.02, .7)} ${p(.13, .46)} ${p(-.03, .24)}Z" fill="${dim}"/><path d="M${p(0, 0)}L${p(-.2, .18)} ${p(-.3, .32)} ${p(-.21, .29)} ${p(-.17, .42)} ${p(-.09, .3)} ${p(-.02, .38)} ${p(-.03, .24)}Z" fill="${snow}"/><path d="M${p(0, 0)}L${p(.16, .2)} ${p(.28, .27)} ${p(.33, .35)} ${p(.22, .34)} ${p(.19, .45)} ${p(.1, .32)} ${p(-.02, .38)} ${p(-.03, .24)}Z" fill="${cool}"/>`; }).join(''); };
  const plane = (c, x, y, r, s) => toy('plane', x, y, s, `<g transform="rotate(${r})"><path d="M-70 6L78-34 6 44-8 16Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M-70 6L78-34 6 44-8 16Z" fill="#fff"/><path d="M-8 16L78-34 6 44Z" fill="#b9d9f0"/></g>`);
  /* 의자 뒤에 숨어 있다가 누르면 올라오는 관객 */
  const fan = i => `<g class="fan" transform="translate(0 28)">${art(`fan${i % 4}`)}</g>`;
  const pad = (c, x, y, s) => (look?.ice ? toy('drift', x, y, s * .8, art('drift-ice')) : toy('pad', x, y, s, art('pad')));
  const reeds = (x, y) => many(4, i => toy('reed', x + i * 24, y + (i % 2) * 10, (.85 + i * .12).toFixed(2), art('reed')));

  const snowfield = (set, shade) => many(5, i => `<g transform="translate(${(rnd(i + 5) * 1440).toFixed()} ${(570 + rnd(i + 15) * 170).toFixed()}) scale(${(.6 + rnd(i + 25) * .6).toFixed(2)})">${art(`drift-${set}`)}</g>`)
    + many(13, i => `<ellipse cx="${640 + i * 27 + (i % 2) * 6}" cy="${(735 - i * 5.5 + (i % 2) * 11).toFixed()}" rx="8" ry="4.5" transform="rotate(-14 ${640 + i * 27} ${735 - i * 5})" fill="${shade}"/>`)
    + [[250, 690, .8], [640, 590, .62]].map(([x, y, s]) => toy('pine', x, y, s, art(`bush-${set}`))).join('');
  const lotus = (x, y, s) => (look?.ice ? '' : toy('pad', x, y, s, art('lotus')));
  const tree = (x, y, s) => toy('pine', x, y, s, art('tree'));

  /* 역마다의 소품. 넓은 화면에서 비는 곳(왼쪽 끝, 오른쪽 끝, 간판과 장면 위)에 놓는다 */
  const item = (name, x, y, s, kind = name, cls = '') => (look?.hide?.includes(name) ? '' : spotOf(here) && CENTER[here] === name ? guest(spotOf(here), x, Math.min(y, 678), 112) : toy(kind, x, y, s, art(name), cls));
  /* 테마의 손님. 크기가 제각각인 소품을 size칸 안에 맞춘다 */
  const guest = (name, x, y, size) => { const [, , w, h] = ART[name]; return toy('gifts', x, y, (size / Math.max(w * .72, h)).toFixed(3), art(name)); };
  /* 테마의 소품은 역마다 많아야 하나, 어울리는 자리에만 둔다. 계절은 하늘과 땅, 나무와 장식 줄로 보여 준다 */
  const PLACES = { paris: [672, 700, 84], hanok: [1130, 716, 92], window: [1010, 698, 92], market: [384, 742, 100], room: [694, 684, 104], night: [716, 680, 104], alps: [372, 742, 96], sky: [1300, 606, 150] };
  const glow = (x, y, r, color = '#fff0a8') => `<circle class="beam" cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const lit = (name, x, y, s, light) => toy('light', x, y, s, light + art(name));
  /* 영사실의 커튼. 위 역의 물결(seam)에 단 금색 봉에서 주름이 그대로 이어져 내려온다. 가로 자리가 물결과 같아 이음매가 없다 */
  const pleats = id => `<defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 0H40V40H0Z" fill="#e2455a"/><path d="M3 0H24V40H3Z" fill="#f0647a"/><path d="M8 0H14V40H8Z" fill="#ff8b9c"/><path d="M35 0H40V40H35Z" fill="#c23350"/></pattern></defs>`;
  const curtain = id => pleats(id) + many(6, i => { const x = i * 240, hem = `M${x} 34C${x + 52} 74 ${x + 80} 88 ${x + 120} 88S${x + 188} 74 ${x + 240} 34`; return `<g class="toy" data-toy="drape"><path d="${hem}V-2H${x}Z" fill="url(#${id})"/><path d="${hem}" transform="translate(0 -13)" fill="none" stroke="#8f2444" stroke-opacity=".28" stroke-width="12"/><path d="${hem}" fill="none" stroke="#3b3769" stroke-width="13" stroke-linecap="round"/><path d="${hem}" fill="none" stroke="#ffd75e" stroke-width="7" stroke-linecap="round"/></g>`; })
    + many(7, i => `<g transform="translate(${i * 240} 34)" stroke="#3b3769" stroke-width="3.5" stroke-linejoin="round"><path d="M-9 14C-11 28-13 38-15 50Q0 58 15 50C13 38 11 28 9 14Z" fill="#ffd75e"/><path d="M-5 24L-7 48M0 24V51M5 24L7 48" stroke="#e0a63a" stroke-width="3" stroke-linecap="round"/><circle cy="5" r="12" fill="#ffd75e"/><circle cx="-4" cy="1" r="3" fill="#fff6d6" stroke="none"/></g>`);
  const lanterns = c => sagline(c, [60, 395, 520, 800, 1040, 1290].map(x => ['chorong', 'chorong', x, .72, '<circle class="beam" cx="0" cy="65" r="74" fill="#ffd98a"/>']));
  const festoon = c => sagline(c, [...MIDS.map((x, i) => ['chorong', ['bulb-gold', 'bulb-mint', 'bulb-coral'][i % 3], x, .9, '<circle class="beam" cx="0" cy="14" r="34" fill="#fff6c9"/>']), ...SPOTS.slice(1, 7).map((x, i) => ['chorong', ['fest-coral', 'fest-star', 'fest-blue', 'fest-star'][i % 4], x, .82, '<circle class="beam" cx="0" cy="52" r="66" fill="#fff6c9"/>'])]);
  const charms = c => sagline(c, SPOTS.map((x, i) => ['ornament', ['orn-star', 'orn-coin', 'orn-frog', 'orn-bag'][i % 4], x, .86]));
  /* 파리의 거리. 집의 폭만큼 옮겨 가며 벽을 맞댄다. 언덕과 에펠탑 자리는 비우고, 끝에는 돔 지붕 집이 선다 */
  const STREET = [[-74, [0, 3, 1, 2, 0]], [798, [2]], [1112, [1, 3, 0, 2]]].flatMap(([x, row]) => row.map(i => { const w = [113, 150, 113, 77][i], at = x + w / 2; x += w; return [at, i]; }));
  const ropeway = c => up(`<path d="M-40 34L1480 118" stroke="${c.ink}" stroke-width="4"/>` + [[790, 0], [1250, 1]].map(([x, i]) => toy('gondola', x, 34 + (x + 40) * 84 / 1520, .78, art(`gondola${i}`))).join(''));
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
    alps: c => layer(0, cloud(c, 470, 150, .6) + cloud(c, 1010, 130, .6)) + up(layer(1, peak(c, 90, 190, 520) + peak(c, 1330, 170, 560) + peak(c, 700, 250, 480))) + ropeway(c) + layer(2, many(6, i => pine(c, [40, 130, 690, 750, 1330, 1410][i], 514 + i % 2 * 10, [1.1, .8, .9, .7, .8, 1.1][i], 'ice'))) + ground({ ...c, near: '#dceeff', mid: '#fff', front: '#edf6ff' }, HORIZON, false) + snowfield('ice', '#c9e2f8') + toy('hut', 58, 584, .82, art('chalet')) + item('penguin', 1382, 700, 1) + item('skis', 744, 700, .6),
    pond: c => layer(0, cloud(c, 560, 84, .8) + cloud(c, 1310, 80, .7)) + hill(c, 470) + [[40, 1], [250, .6], [716, .8], [1300, .7], [1410, 1.1]].map(([x, s]) => bush(c, x, 497, s)).join('') + item('bridge', 1392, 506, .8) + `<path data-zone="water" d="M-40 ${HORIZON + 6}H1480V800H-40Z" fill="${c.water}"/><path d="M-40 ${HORIZON + 6}Q360 ${HORIZON - 8} 760 ${HORIZON + 6}T1480 ${HORIZON + 4}v10H-40Z" fill="#c9eefc"/>${edge('#5a9cc4', 3.5, `M-40 ${HORIZON + 5}Q360 ${HORIZON - 9} 760 ${HORIZON + 5}T1480 ${HORIZON + 3}`)}${many(14, i => `<path d="M${(i * 211 + 50) % 1400} ${540 + (i * 47) % 220}q18-9 36 0t36 0" fill="none" stroke="#c9eefc" stroke-width="5" stroke-linecap="round"/>`)}` + many(8, i => pad(c, [50, 700, 250, 780, 1380, 1130, 640, 1300][i], [590, 580, 742, 716, 610, 740, 690, 690][i], [1, .8, 1.1, 1, 1, 1.1, .7, .8][i])) + lotus(66, 584, .8) + lotus(262, 734, 1) + lotus(1378, 602, .95) + lotus(792, 708, .8) + reeds(4, 760) + reeds(676, 560) + item('mushroom', 58, 548, .82) + item('duck', 716, 640, .72) + item('duck', 640, 742, .5) + item('boat', 1372, 700, .78) + up(item('dragonfly', 1040, 130, .9, 'dragonfly', 'drift') + item('dragonfly', 428, 100, .66, 'dragonfly', 'drift')),
    studio: c => up(many(16, i => `<path d="M${i * 96} 0h48v${HORIZON}h-48z" fill="${c.hi}" opacity=".35"/>`) + layer(1, spot(c, 420) + spot(c, 1330)) + onair(985, 92, .9)) + floor(c) + item('camera', 62, 596, .9) + lit('softbox', 1382, 590, .86, `<path class="beam" d="M-60-300L-420-180V40L50-196Z" fill="#fff6dc"/>`) + item('filmcan', 44, 716, .74) + item('clapper', 1380, 712, .8),
    /* 북촌의 한옥 마을. 산과 남산타워, 성문이 멀리 보이고 돌담 앞이 마당이다 */
    hanok: c => layer(0, cloud(c, 470, 84, .7) + cloud(c, 1180, 74, .6)) + layer(1, `<g transform="translate(716 486)">${art(`peaks-${wood()}`)}</g><g transform="translate(1374 548) scale(.82)">${art(`namsan-${wood()}`)}</g>` + item('namtower', 1374, 362, .44, 'tower'))
      + layer(1, village()) + ground(c, HORIZON + 14) + many(11, i => `<g transform="translate(${i * 146 - 10} 534) scale(.6)">${art('doldam')}</g>`)
      /* 기와집은 담 앞마당에 선다. 담 뒤에 두면 주춧돌이 가려 떠 보인다 */
      + [[-6, 2], [262, 0], [560, 1], [838, 0], [1140, 2], [1424, 1]].map(([x, i]) => `<path d="M${x - 112} 566H${x + 118}L${x + 158} 546H${x + 60}Z" fill="${INK}" opacity=".16"/>` + item(`hanok${i}`, x, 562, .84, 'house')).join('')
      + lanterns(c) + item('sonamu', 62, 612, 1.06, 'sonamu') + item('jangdok', 1372, 668, .92, 'jars') + lit(look?.ice ? 'stonelamp-snow' : 'stonelamp', 712, 640, .74, glow(0, -106, 62)),
    /* 디지털 광고 거리. 네온빛이 번진 밤하늘에 광고 비행선이 뜨고, 전광판 건물의 불빛이 광장 바닥에 비친다 */
    neon: (c, n = NEON[look?.id] || NEON['']) => up(`<path data-zone="night" d="M-40-20H1480V500H-40Z" fill="transparent"/>` + many(18, i => toy('star', (i * 173 + 40) % 1440, (i * 61 + 20) % 170, .3 + i % 3 * .16, art('star-white'))) + item('adblimp', 520, 72, .5, 'airship', 'drift'))
      + `<defs><linearGradient id="neon-sky" x2="0" y2="1"><stop stop-color="${n.sky[0]}" stop-opacity="0"/><stop offset=".6" stop-color="${n.sky[0]}" stop-opacity=".5"/><stop offset="1" stop-color="${n.sky[1]}" stop-opacity=".95"/></linearGradient><linearGradient id="neon-beam" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".34"/></linearGradient><linearGradient id="neon-floor" x2="0" y2="1"><stop stop-color="${n.tiles[0]}" stop-opacity=".5"/><stop offset="1" stop-color="${n.tiles[1]}" stop-opacity="0"/></linearGradient></defs><path d="M-40 130H1480V446H-40Z" fill="url(#neon-sky)"/>`
      + [[214, 90], [650, 560], [1204, 1330]].map(([x, t]) => `<path d="M${x - 8} 330L${t - 60} -20H${t + 60}L${x + 8} 330Z" fill="url(#neon-beam)"/>`).join('') + skyline({ ...c, bg: n.city }, 446, 1.5)
      + layer(1, [['adtower1', 470, .5], ['adtower0', 880, .5], ['adtower2', 1062, .56], ['adtower2', 236, .6], ['adtower0', 706, .72], ['adtower0', 1206, .58], ['adtower0', 52, .84], ['adtower1', 1372, .82]].map(([n, x, s]) => item(n, x, 446, s, 'house')).join('')) + floor({ ...c, ...n.floor }, 440)
      /* 켜진 바닥 타일. 원근선(floor)의 칸에 맞춘다 */
      + [[-9, 0, 0], [-7, 1, 1], [-5, 0, 2], [-4, 1, 0], [-2, 0, 1], [0, 1, 3], [2, 0, 2], [4, 1, 0], [6, 0, 1], [7, 1, 2], [9, 0, 3], [-1, 2, 0], [3, 2, 1], [-4, 2, 3]].map(([q, r, f]) => { const [a, b] = [[34, 92], [92, 190], [190, 360]][r], at = (k, d) => (720 + k * (66 + 104 * d / 360)).toFixed(1); return `<path d="M${at(q, a)} ${440 + a}H${at(q + 1, a)}L${at(q + 1, b)} ${440 + b}H${at(q, b)}Z" fill="${n.tiles[f]}" opacity=".42"/>`; }).join('')
      + `<path d="M-40 446H1480V640H-40Z" fill="url(#neon-floor)"/>`
      + lit('adkiosk', 56, 706, .84, glow(0, -130, 124, '#8fe3ff')) + lit('adcube', 1376, 704, .92, glow(0, -112, 92, '#ff9ac4')) + item('adselfie', 638, 722, .6, 'mascot') + item('adtruck', 440, 728, .5, 'car', 'lefty'),
    /* 밤의 미술관 앞 광장. 달빛 아래 둥근 지붕의 본관과 기둥이 늘어선 별관에 불이 켜져 있고, 조각상과 이젤이 광장을 지킨다 */
    museum: c => { const snowy = look?.ice, p = { ...c, near: mix(c.bg, snowy ? '#ffffff' : '#c9bcff', snowy ? .72 : .36), front: mix(c.bg, snowy ? '#e6eeff' : '#8f86dd', snowy ? .72 : .3), joint: mix(c.bg, snowy ? '#c3d2f2' : '#ddd3ff', snowy ? .7 : .48), hi: mix(c.bg, '#ffe9bf', .75) };
      return up(`<path data-zone="night" d="M-40-20H1480V500H-40Z" fill="transparent"/>` + many(26, i => toy('star', (i * 173 + 40) % 1440, (i * 71 + 24) % 330, .3 + i % 3 * .17, art('star-white'))) + toy('moon', 1376, 122, .8, `${art('moon')}<g class="face">${art('moon-face')}</g>`))
      + `<defs><linearGradient id="mus-sky" x2="0" y2="1"><stop stop-color="#ffcf8a" stop-opacity="0"/><stop offset="1" stop-color="#ffcf8a" stop-opacity=".5"/></linearGradient><radialGradient id="mus-pool"><stop stop-color="#ffe6a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></radialGradient></defs><path d="M-40 190H1480V470H-40Z" fill="url(#mus-sky)"/>` + skyline({ ...c, bg: mix(c.bg, '#8f86dd', .3) }, 466, 1.1)
      + layer(1, [['muswing', 372, .62], ['muswing', 1064, .62], ['musdome', 714, .8], ['muswing', 40, .74], ['muswing', 1400, .74]].map(([n, x, s]) => item(n, x, 470, s, 'house')).join('')) + floor(p, 462)
      + [[60, 560, 190], [700, 610, 230], [1380, 560, 190]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .3}" fill="url(#mus-pool)"/>`).join('')
      + lit('parislamp', 214, 610, 1, glow(0, -112, 80)) + lit('parislamp', 1262, 610, 1, glow(0, -112, 80)) + item('musstatue', 62, 712, 1.02, 'mascot') + item('musvase', 702, 716, .86, 'jars') + item('muspaint', 1372, 712, .94, 'frame'); },
    /* 파리의 센강 가. 강 건너에 파란 지붕 집들이 늘어서고, 가운데 언덕 위에 사크레쾨르 성당이 보인다 */
    paris: c => layer(0, cloud(c, 430, 84, .8) + cloud(c, 1060, 60, .7) + item('parisballoon', 566, 196, .5, 'hotair', 'drift') + item('parisballoon', 1400, 226, .56, 'hotair', 'drift') + item('parisballoon', 34, 226, .56, 'hotair', 'drift')) + `<g opacity=".34">${many(22, i => `<g transform="translate(${i * 68 - 6} 462) scale(${i % 3 ? .5 : .54})">${art(`haus${i % 3}`)}</g>`)}</g>`
      + layer(1, item('butte', 716, 446, .76, 'tower'))
      + layer(1, STREET.map(([x, i]) => item(`haus${i}`, x, 464, .8, 'house')).join('') + many(13, i => i === 6 ? '' : item('blossom', i * 118 + 8, 466, i % 2 ? .5 : .56, 'pine')))
      + `<path d="M-60 460H1500V480H-60Z" fill="${mix(c.near, '#ffffff', .25)}"/><path data-zone="water" d="M-60 478H1500V556H-60Z" fill="${look?.water || '#7cc3f2'}"/><path d="M-60 460H1500M-60 479H1500" stroke="${INK}" stroke-width="3" opacity=".55"/>${many(16, i => `<path d="M${i * 96 + rnd(i) * 40 - 20} ${492 + (i % 3) * 13}h${34 + rnd(i + 8) * 40}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`)}`
      + item('bateau', 716, 522, .6, 'boat') + floor(c, 552)
      + [[34, 664, 1.5], [1408, 660, 1.5]].map(([x, y, s]) => item('blossom', x, y, s, 'pine')).join('') + lit('parislamp', 238, 700, 1.2, glow(0, -112, 74)),
    /* 몽글이 브랜드 제작소의 작업실. 벽에는 밑그림과 팔레트, 물감 선반이 걸리고 바닥에는 물감이 튀어 있다 */
    atelier: c => up(many(15, i => `<path d="M${i * 100} 0h50v${HORIZON}h-50z" fill="${c.hi}" opacity=".3"/>`) + item('sketches', 800, 62, .8, 'frame') + item('palette', 1050, 112, .82, 'frame') + item('paintrack', 1282, 150, .86, 'rack')) + floor(c)
      + [[330, 690, 62, '#ff9db0'], [860, 742, 74, '#8fdcb4'], [1130, 700, 52, '#ffd75e'], [1236, 756, 58, '#8fc4f4'], [600, 640, 40, '#b9a8f2']].map(([x, y, r, f]) => `<g fill="${f}" opacity=".75"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * .3).toFixed()}"/><ellipse cx="${x + r * .85}" cy="${y + r * .2}" rx="${(r * .32).toFixed()}" ry="${(r * .12).toFixed()}"/><ellipse cx="${x - r * 1.15}" cy="${y - r * .1}" rx="${(r * .2).toFixed()}" ry="${(r * .08).toFixed()}"/></g>`).join('')
      + item('easel', 48, 606, .96, 'frame') + item('paintcart', 1386, 640, .96, 'jars') + item('brushes', 722, 690, .8, 'jars'),
    /* 캐릭터샵 안. 벽 선반과 진열장에 몽글이, 볼발가사리, BTC, HAMA가 있다 */
    goods: c => up(many(19, i => `<path d="M${i * 80 - 20} 0h40v${HORIZON}h-40z" fill="${c.hi}" opacity=".5"/>`) + many(24, i => `<path transform="translate(${(i % 12) * 124 + (i > 11 ? 66 : 4)} ${i > 11 ? 330 : 150})" d="M0 5C-6-5-17 2-10 11L0 20 10 11C17 2 6-5 0 5Z" fill="${mix(c.bg, '#ff5f93', .28)}"/>`) + (look ? '' : sagline(c, [60, 170, 280, 390].map((x, i) => ['ornament', ['orn-star', 'orn-frog', 'orn-bag', 'orn-coin'][i], x, .74]), 1)) + [[614, 0], [1010, 1], [1410, 0]].map(([x, i]) => toy('light', x, 0, .92, `<path class="beam" d="M-34 94L-120 420H120L34 94Z" fill="#fff6c9"/>${art(`pendant${i}`)}`, 'on')).join('') + item('rack0', 806, 178, .98, 'rack') + item('rack1', 1226, 178, .98, 'rack'))
      + floor(c) + `<ellipse cx="1010" cy="690" rx="400" ry="66" fill="#fff" opacity=".6"/><ellipse cx="1010" cy="690" rx="368" ry="56" fill="none" stroke="#ff8fb3" stroke-width="6" stroke-dasharray="20 14"/>` + item('cabinet', 58, 604, .96, 'cabinet') + item('gumball', 1388, 590, .9) + item('bigmongle', 1366, 704, .8, 'mascot') + item('bags', 716, 706, .72, 'bags') + item('display', 1010, 716, .72, 'display'),
    /* 버스 안 창가. 창밖(하늘 쪽 그림)은 강과 다리, 지나가는 가로수이고 창틀과 좌석은 땅 쪽 그림이다 */
    window: c => {
      const [high, low, water] = look ? [mix(c.bg, INK, .1), mix(c.bg, '#ffffff', .62), mix(c.bg, '#5b8fd0', .42)] : ['#ff9f86', '#ffe3a6', '#f0a596'], tree = look?.swap.tree || 'ginkgo', body = '#fff3dc', side = '#6fa8f3';
      const row = many(8, i => (i % 4 === 2 ? item(`street${i % 3}1`, i * 190 + 60, 520, .92, 'building') : i % 4 === 0 ? toy('lamp', i * 190 + 60, 520, .9, `<path class="beam" d="M30-196L-34 6H130L66-196Z" fill="#fff6c9"/>${art('lamp')}`) : toy('pine', i * 190 + 60, 512, (230 / ART[tree][3]).toFixed(2), art(tree)))), hung = look ? look.hang : [];
      return up(`<defs><linearGradient id="dusk-sky" x2="0" y2="1"><stop stop-color="${high}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><path d="M-60-20H1500V400H-60Z" fill="url(#dusk-sky)"/>${look?.scene?.orb ? guest(look.scene.orb, 780, 250, 150) : `<circle cx="738" cy="262" r="96" fill="#fff" opacity=".28"/><circle cx="738" cy="262" r="58" fill="#ffe07a" stroke="#f08a5c" stroke-width="4"/>`}${cloud(c, 470, 150, .6)}${cloud(c, 1240, 160, .7)}`
          + `<g transform="translate(0 -46)">${skyline(c, 410, .8)}</g><path data-zone="water" d="M-60 362H1500V1400H-60Z" fill="${water}"/><path d="M-60 360H1500" stroke="${tone(water, .4)}" stroke-width="4"/>${many(12, i => `<path d="M${620 + (i * 67) % 230} ${372 + i * 9}h${70 - i * 2}" stroke="#fff3c4" stroke-width="5" stroke-linecap="round" opacity=".8"/>`)}`
          + `<g fill="none" stroke="${tone(c.bg, .5)}" stroke-width="5">${many(8, i => `<path d="M${i * 210 - 60} 346Q${i * 210 + 45} 276 ${i * 210 + 150} 346M${i * 210 + 45} 312V346M${i * 210 - 8} 326V346M${i * 210 + 98} 326V346"/>`)}</g><path d="M-60 346H1500v13H-60Z" fill="#8f86dd" stroke="${INK}" stroke-width="3.5"/>${many(8, i => `<path d="M${i * 210 - 70} 359h20v34h-20z" fill="#8f86dd" stroke="${INK}" stroke-width="3.5"/>`)}`
          + `<g class="pass">${row}<g transform="translate(1520 0)">${row}</g></g>`
          + `<path d="M-60-20H1500V44H-60Z" fill="${body}"/><path d="M-60 44H1500" stroke="${INK}" stroke-width="5"/><path d="M-60 62H1500" stroke="${INK}" stroke-width="16"/><path d="M-60 62H1500" stroke="#ffd75e" stroke-width="8"/>` + [60, 262, 420, 600, 850, 1010, 1170, 1360].map((x, i) => toy('ornament', x, 60, .86, art(hung.length && i % 2 ? hung[(i >> 1) % hung.length] : `strap${i % 2}`))).join(''))
        + `<path fill-rule="evenodd" d="M-60-900H1500V506H-60Z${[[-40, 232], [262, 694], [724, 1196], [1226, 1480]].map(([a, b]) => `M${a + 26} -880H${b - 26}V424Q${b - 26} 450 ${b - 52} 450H${a + 52}Q${a + 26} 450 ${a + 26} 424Z`).join('')}" fill="${body}" stroke="${INK}" stroke-width="5"/>${[[262, 694], [724, 1196]].map(([a, b]) => `<path d="M${a + 70} 420L${a + 190} 110M${a + 104} 420L${a + 196} 180" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".3"/>`).join('')}`
        + `<path d="M-60 456H1500v16H-60Z" fill="${side}"/><path d="M-60 500H1500V800H-60Z" fill="#c9cbe8"/><path d="M-60 500H1500v16H-60Z" fill="#8f93cc"/><path d="M-60 498H1500M-60 517H1500" stroke="${INK}" stroke-width="3.5"/>${many(46, i => `<ellipse cx="${(i % 23) * 66 + (i > 22 ? 33 : 0)}" cy="${i > 22 ? 646 : 580}" rx="9" ry="4" fill="#afb2da"/>`)}<path d="M-60 712H1500v22H-60Z" fill="#ffd75e"/><path d="M-60 712H1500M-60 734H1500" stroke="#d9a93a" stroke-width="3"/>`
        + `<path d="M709-900V694" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M709-900V692" stroke="#ffd75e" stroke-width="11" stroke-linecap="round"/><ellipse cx="709" cy="696" rx="24" ry="8" fill="#8f86dd" stroke="${INK}" stroke-width="4"/>` + toy('light', 709, 330, 1.1, `<circle class="beam" r="62" fill="#ff6f61"/>${art('stopbell')}`)
        + item('busseat', 50, 664, 1.06, 'busseat') + item('busseat1', 1386, 676, 1.06, 'busseat');
    },
    air: c => rays(c) + layer(1, cloud(c, 520, 70, .7) + cloud(c, 1120, 60, .5) + cloud(c, 90, 560, .8)),
    /* 고양이의 세계여행. 기차가 지나온 도시의 명소가 언덕 너머에 늘어서고, 비행기가 발자국 길을 그리며 난다 */
    trip: c => up(`<defs><linearGradient id="trip-sky" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/></linearGradient></defs><path d="M-60 0H1500V520H-60Z" fill="url(#trip-sky)"/><path d="M-40 150Q220 20 520 74T1080 70T1480 20" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="3 18" stroke-linecap="round" opacity=".95"/>`) + layer(0, cloud(c, 330, 120, .7) + cloud(c, 1220, 130, .8) + plane(c, 610, 84, 4, .62))
      + layer(0, alps(c)) + layer(1, `<path d="M640 520Q720 330 960 344T1330 372Q1440 420 1500 520Z" fill="${mix(look?.lawn?.near || '#b4e8b4', c.bg, .35)}"/>` + [['taj', 836, 372, .66], ['mosque', 1176, 372, .66], ['citybridge', 470, 500, .62], ['pyramids', 6, 512, .84], ['pagoda', 112, 500, .84], ['bigben', 712, 500, .84], ['wat', 1420, 500, .84], ['eiffeltower', 1306, 500, .92]].map(([n, x, y, k]) => item(n, x, y, k, 'tower')).join(''))
      + hill(c, 520) + ground(look?.lawn ? c : { ...c, near: '#8fd9a0', mid: '#c9f0c0', front: '#74c98c' }, 520)
      + item('worldsign', 58, 690, 1.05, 'frame') + item('globe', 1352, 724, .8),
    sky: c => layer(0, cloud(c, 60, 110, .8) + cloud(c, 1010, 70, .9) + cloud(c, 1370, 190, .8) + item('hotair', 66, 292, .6, 'hotair', 'drift')) + hill(c, 560) + layer(2, windmill(1376, 596, .62) + pine(c, 50, 590, 1) + pine(c, 1286, 590, .8)) + ground(look?.lawn ? c : { ...c, near: '#6ad6a8', mid: '#a5e6c9', front: '#57c99a' }, 570),
  };
  /* 역마다의 색. near·mid·front는 땅, joint는 바닥 줄눈, town은 집, mound는 먼 언덕 */
  const GRASS = { near: '#7ddba4', mid: '#baf0c2', front: '#68d09a' };
  /* 광고 거리의 테마별 빛. sky: 지평선의 노을 [위, 아래], city: 먼 도시, tiles: 켜진 바닥 타일. 하늘색은 theme.js의 neon이다 */
  const NEON = {
    '': { sky: ['#d65cc0', '#ff9a8b'], city: '#6a4fb8', floor: {}, tiles: ['#ff6fa5', '#5fe0ff', '#ffd75e', '#7dffb8'] },
    newyear: { sky: ['#b35fb0', '#ffc65c'], city: '#6a4fa0', floor: { near: '#5f4fa6', front: '#4a3d8c', joint: '#8f79d6', hi: '#ffd98a' }, tiles: ['#ffb52e', '#ff8a78', '#ffe08a', '#8fd3f7'] },
    seollal: { sky: ['#7fa6e8', '#e6eeff'], city: '#5673b8', floor: { near: '#dbe6f9', front: '#bfd0f0', joint: '#a3b8e2', hi: '#ffffff' }, tiles: ['#ff9d90', '#8fb4ff', '#ffe08a', '#ffffff'] },
    spring: { sky: ['#f08fc4', '#ffd6e0'], city: '#a070c0', floor: { near: '#e3add2', front: '#cc90c4', joint: '#f3c9e0', hi: '#ffe3ed' }, tiles: ['#ff86b3', '#c9f0d2', '#fff0a8', '#ffffff'] },
    summer: { sky: ['#45c4e0', '#ffd48a'], city: '#2f86b8', floor: { near: '#3f9fc0', front: '#2f86ab', joint: '#7accdf', hi: '#fff0c4' }, tiles: ['#ffe08a', '#7df0ea', '#ff9f80', '#ffffff'] },
    chuseok: { sky: ['#e0705c', '#ffc46b'], city: '#8a4a70', floor: { near: '#b0704e', front: '#935540', joint: '#d99a68', hi: '#ffdf9a' }, tiles: ['#ffb84d', '#ff7f5c', '#ffe08a', '#d6e08a'] },
    halloween: { sky: ['#7a3fa0', '#ff8a3d'], city: '#4b3080', floor: { near: '#4f3d88', front: '#3c2e6c', joint: '#765eb8', hi: '#9a80de' }, tiles: ['#ff9a3d', '#b7f08a', '#cdbdf7', '#ffb347'] },
    christmas: { sky: ['#3f9f98', '#ffd9c4'], city: '#386f8c', floor: { near: '#e2edfa', front: '#c8daf1', joint: '#a9c0e2', hi: '#ffffff' }, tiles: ['#ff8a80', '#8fe0b8', '#ffe08a', '#ffffff'] },
  };
  const THEME = {
    hills: { ...GRASS },
    market: { ...GRASS, grass: 'grass-lime', near: '#a3dd84', mid: '#d5f29b', front: '#8bd080', town: 'market' },
    city: { near: '#d9f6e6', mid: '#fff', town: 'city', road: '#8f93cc' },
    fair: { ...GRASS, mound: 'lilac', near: '#8fdcb4', mid: '#c6f2d2', front: '#7ad2a6' },
    desk: { near: '#f6cfa2', front: '#f0c08c', joint: '#e2ac78', hi: '#fff' },
    street: { near: '#ffdcb5', front: '#ffcf9f', joint: '#f3b98c', town: 'street', hi: '#fff' },
    hanok: { near: '#f6ddb0', mid: '#fdeecb', front: '#edcf9a' },
    paris: { near: '#f3e6d2', front: '#e6d3ba', joint: '#dcc8ae', hi: '#fffaf0' },
    neon: { near: '#5d52b8', front: '#4b4199', joint: '#7a6fd6', hi: '#a79df0' },
    atelier: { near: '#f8d9b4', front: '#f2c998', joint: '#e2b07e', hi: '#fff' },
    goods: { near: '#ffdbe6', front: '#ffc9da', joint: '#f5a9c3', hi: '#fff' },
    window: { front: '#ffd75e' },
    pond: { water: '#8fd6f5' },
    theater: { front: '#403b78' },
    room: { near: '#f0c08c', front: '#e8b27a', joint: '#d99f68', hi: '#fff' },
    alps: { far: '#9ccdf4', near: '#7fb6ea', front: '#edf6ff', side: '#9fcdf5' },
    sky: { ...GRASS },
    night: { mound: 'night', front: '#e9edfd', side: '#a9b1e6' },
    studio: { near: '#d9cdfb', front: '#cdbdf7', joint: '#bba9ee', hi: '#fff' },
  };
  const palette = (bg, kind) => { const lawn = look?.lawn && ['hills', 'market', 'fair', 'sky', 'trip'].includes(kind) ? look.lawn : look?.floor && ['street', 'city', 'hanok', 'paris'].includes(kind) ? (kind === 'city' ? { near: look.floor.near } : look.floor) : look?.water && kind === 'pond' ? { water: look.water } : {}; const dark = rgb(bg).reduce((a, b) => a + b) < 330, k = INK, t = THEME[kind] || {}; const c = { bg, ink: k, roof: mix(bg, '#ffffff', .72), joint: mix(bg, k, .1), hi: mix(bg, '#ffffff', dark ? .5 : .72), mid: mix(bg, '#ffffff', dark ? .12 : .34), far: mix(bg, dark ? '#8f86dd' : k, dark ? .2 : .1), near: mix(bg, dark ? '#17143a' : k, dark ? .3 : .17), front: mix(bg, k, .23), deep: mix(bg, k, dark ? .5 : .45), ray: mix(bg, '#ffffff', .2), ...t, ...lawn }; return c; };
  /* 바깥 풍경은 지평선으로 갈수록 하늘이 밝다 */
  /* 하늘에는 해나 달, 나는 것 가운데 하나만. 장식 줄 아래, 간판과 작품 사이의 빈 곳이라 가려지지 않는다 */
  const SLOTS = { hanok: ['orb', 640, 190], market: ['orb', 722, 184], pond: ['orb', 742, 190], fair: ['fly', 735, 186], night: ['fly', 1080, 172], sky: ['fly', 1290, 230] };
  const weather = kind => {
    const w = look?.scene, [what, x, y] = SLOTS[kind] || []; if (!w) return ''; const name = kind === 'night' && w.day ? '' : w[what];
    return up((name ? guest(name, x, y, what === 'orb' ? 128 : w.size || 90) : '') + (w.corner?.[3].includes(kind) ? `<g class="at-r"><g transform="translate(1444 ${w.corner[1]}) scale(-1 1)">${guest(w.corner[0], 0, 0, w.corner[2])}</g></g>` : ''));
  };
  /* 땅에 흩어진 꽃잎, 낙엽, 눈송이 */
  const strewn = kind => { const w = look?.scene; if (!w?.strew || !['hills', 'market', 'fair', 'street', 'sky', 'hanok', 'paris'].includes(kind)) return ''; return many(9, i => { const n = w.strew[i % w.strew.length], s = 22 + rnd(i + seat * 5) * 16; return `<g transform="translate(${(rnd(i + seat * 11 + 2) * 1440).toFixed()} ${(566 + rnd(i + seat * 3 + 40) * 190).toFixed()}) rotate(${(rnd(i + 9) * 120 - 60).toFixed()}) scale(${(s / Math.max(ART[n][2], ART[n][3])).toFixed(3)} ${(s * .72 / Math.max(ART[n][2], ART[n][3])).toFixed(3)})">${art(n)}</g>`; }); };
  const air = (kind, bg) => (['theater', 'room', 'studio', 'air', 'goods', 'window'].includes(kind) ? '' : up(`<defs><linearGradient id="haze-${kind}" x2="0" y2="1"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="${rgb(bg).reduce((a, b) => a + b) < 330 ? .2 : .5}"/></linearGradient></defs><path d="M-40 0H1480V${kind === 'sky' ? 600 : 520}H-40Z" fill="url(#haze-${kind})"/>`));
  /* 테마의 장식 줄. 이미 다른 것이 걸린 영사실(커튼), 케이블카, 첫 화면은 비워 둔다 */
  const TAKEN = { neon: [480], market: [960], pond: [420], night: [600], hills: [420] }, INDOOR = ['desk', 'room', 'studio', 'goods', 'atelier'];   // 비행선, 잠자리, 달이 있는 자리는 비우고, 벽에 액자가 걸린 실내에서는 왼쪽 한 칸만 건다
  const garland = (kind, c) => { if (!look || ['theater', 'alps', 'air', 'window'].includes(kind)) return ''; const short = INDOOR.includes(kind), at = short ? [60, 170, 280, 390] : SPOTS; return sagline(c, { themed: at.map((x, i) => ['ornament', look.hang[i % look.hang.length], x, .74]).filter(h => !TAKEN[kind]?.includes(h[2])) }, short ? 1 : 3); };
  const extra = kind => { const name = spotOf(kind); return name && PLACES[kind] ? guest(name, ...PLACES[kind]) : ''; };
  /* 첫 화면의 뒤 풍경: 능선이나 바다, 하늘에 뜬 해와 달, 모서리의 장식 */
  /* 뒷줄 기와집이 딛고 선 언덕. 집과 담 사이로 하늘이 보이지 않게 땅을 채운다 */
  const village = () => { const [f, e] = { mint: ['#9fe0bd', '#5fae8c'], bloom: ['#b5e8bd', '#7cbf92'], snow: ['#f3f8ff', '#a9b8dd'], autumn: ['#f0cd85', '#c39548'], violet: ['#a68fe0', '#6f5ab0'] }[wood()]; return `<path d="M-60 432Q80 412 230 426T520 424 800 430 1080 420 1330 424 1500 418V620H-60Z" fill="${f}" stroke="${e}" stroke-width="3.5"/>`; };
  const wood = () => look?.ice ? 'snow' : look?.deck || (/autumn|violet/.exec(look?.swap['hill-mint']) || ['mint'])[0];   // 남산과 먼 산의 색
  const ridge = (y, h, n, kind) => { let d = `M-40 ${y}`; const w = 1520 / n; for (let i = 0; i < n; i++) { const x = -40 + i * w, u = h * (.7 + rnd(i * 3 + n) * .5); v = y - h * .18; d += kind === 'pine' ? `L${(x + w * .5).toFixed()} ${(y - u).toFixed()}L${(x + w).toFixed()} ${y}` : kind === 'roof' ? `v-${(u * .5).toFixed()}q${(w * .2).toFixed()} -4 ${(w * .26).toFixed()} -${(u * .5).toFixed()}h${(w * .4).toFixed()}q${(w * .06).toFixed()} ${(u * .5 - 4).toFixed()} ${(w * .26).toFixed()} ${(u * .5).toFixed()}V${y}h${(w * .08).toFixed()}` : `${i ? '' : `V${v.toFixed()}`}C${(x + w * .2).toFixed()} ${v.toFixed()} ${(x + w * .28).toFixed()} ${(y - u).toFixed()} ${(x + w * .5).toFixed()} ${(y - u).toFixed()}S${(x + w * .8).toFixed()} ${v.toFixed()} ${(x + w).toFixed()} ${v.toFixed()}`; } return d + 'V820H-40Z'; };
  const backdrop = () => {
    const b = look?.back; if (!b) return ''; const at = ([name, x, y, size, flip]) => `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">${guest(name, 0, 0, size)}</g>`;
    return `<svg class="back orb" viewBox="0 0 1440 780" preserveAspectRatio="xMidYMin slice">${(b.orb || []).map(o => (/-sun$/.test(o[0]) ? `<g class="by-day">${at(o)}</g><g class="by-night">${at(['ch-moon', ...o.slice(1)])}</g>` : at(o))).join('')}</svg><svg class="back low" viewBox="0 0 1440 780" preserveAspectRatio="xMidYMax slice">${(b.ridge || []).map(([y, h, n, color, kind]) => `<path d="${ridge(y, h, n, kind)}" fill="${color}" stroke="${tone(color, .5)}" stroke-width="4" stroke-linejoin="round"/>`).join('')}${(b.stand || []).map(at).join('')}</svg><svg class="back" viewBox="0 0 1440 780" preserveAspectRatio="xMaxYMin slice">${(b.right || []).map(at).join('')}</svg>`;
  };
  const draw = (kind, bg) => { const k = kinds[kind] ? kind : 'hills', c = palette(bg, k); here = k; const drawn = kinds[k](c), sky = weather(k); return air(kind, bg) + (drawn.includes('<!--sky-->') ? drawn.replace('<!--sky-->', sky) : sky + drawn).replace('<!--floor-->', () => strewn(k)) + garland(k, c) + extra(k); }, wrap = (s, fit) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 780" preserveAspectRatio="xMid${fit} slice"><style>.face,.beam,.lights,.bulb,.air{opacity:0}.b2,.on .air{opacity:1}.on .beam{opacity:.4}</style>${s}</svg>`;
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
    const t = look?.trim; if (!t) return ''; let d = '', x = 1440, i = 0; const f = v => v.toFixed(1);
    while (x > 0) {
      const q = rnd(i++ + seat * 7), w = t.kind === 'snow' ? 30 + q * 52 : t.w || 36, u = x - w < 14 ? 0 : x - w, a = crest(x), b = crest(u), low = (h, m) => Math.min(m + h * 1.33, 59);
      if (t.kind === 'drip') { const m = x - (x - u) * .5, y = crest(m), deep = Math.max(3, Math.min(4 + q * 20, 48 - y)); d += `C${f(x - 2)} ${f(low(7, a))} ${f(m + 2)} ${f(low(7, y))} ${f(m)} ${f(y + 5)}V${f(y + 5 + deep)}C${f(m)} ${f(Math.min(y + deep + 17, 60))} ${f(u)} ${f(Math.min(y + deep + 17, 60))} ${f(u)} ${f(y + 5 + deep)}V${f(b + 4)}`; }
      else { const h = t.kind === 'snow' ? 6 + w * .13 : t.h; d += `C${f(x)} ${f(low(h, a))} ${f(u)} ${f(low(h, b))} ${f(u)} ${f(b + 1)}`; }
      x = u;
    }
    return `<path d="${wave}${d}Z" fill="${t.color}" stroke="${t.edge}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  };
  /* 다음 역의 하늘이 물결처럼 올라와 역과 역을 잇는다. 위 역의 땅은 간판과 글씨처럼 두께가 있다 */
  const seam = (bg, kind, own, below) => { const c = palette(own, kind), wave = 'M0 34Q120 2 260 26T560 24 860 30 1160 20 1440 32', ink = `fill="none" stroke="${INK}" stroke-width="5" vector-effect="non-scaling-stroke"`; return `<svg class="seam" viewBox="0 -16 1440 77" preserveAspectRatio="none" aria-hidden="true"><path d="${wave}V61H0Z" transform="translate(0 -14)" fill="${c.side || tone(c.road || c.water || c.front, .26)}"/><path d="${wave}" transform="translate(0 -14)" fill="none" stroke="${tone(c.road || c.water || c.front, .12)}" stroke-width="3" vector-effect="non-scaling-stroke"/>${below === 'theater' ? `${pleats('pleat-top')}<path d="${wave}V61H0Z" fill="url(#pleat-top)"/><path d="${wave}" transform="translate(0 15)" fill="none" stroke="#8f2444" stroke-opacity=".35" stroke-width="12"/><path d="${wave}" transform="translate(0 6)" fill="none" stroke="${INK}" stroke-width="14"/><path d="${wave}" transform="translate(0 6)" fill="none" stroke="#ffd75e" stroke-width="7"/>` : `<path d="${wave}V61H0Z" fill="${bg}"/>${trim(wave)}`}<path d="${wave}" ${ink}/></svg>`; };
  /* 누를 때 나오는 것(play.js)은 곧바로 불러온다 */
  const now = name => art(name).replace(`data-art="${name}"`, `href="${url(name)}"`);
  /* 첫 화면의 작은 섬. 화면 크기가 달라도 제목과 단추를 피해 뜨도록 자리는 style.css에서 정한다 */
  const isles = () => `<div class="isles"><svg width="0" height="0"><filter id="dusk" color-interpolation-filters="sRGB"><feColorMatrix values=".5 0 0 0 0 0 .55 0 0 0 0 0 .92 0 .03 0 0 0 1 0"/></filter></svg>${['fall', 'wood', 'home'].map(n => `<div class="isle at-${n}"><img class="toy" data-toy="isle" src="${url(`isle-${n}${look?.isle || ''}`)}" width="${Math.round(ART[`isle-${n}`][2])}" height="${Math.round(ART[`isle-${n}`][3])}" alt=""></div>`).join('')}</div>`;
  return { wear(next) { look = next; }, backdrop, svg, page, seam, load, url, now, isles, kinds: Object.keys(kinds) };
})();
/* 그림의 양옆이 잘린 만큼을 잰다. 휴대전화에서는 글이 화면을 채우므로 양 끝 소품을 밖에 둔다 */
const fit = new ResizeObserver(list => list.forEach(({ target: e, contentRect: { width: w, height: h } }) => { const over = 720 - w / 2 / Math.max((w + 44) / 1440, h / 780); e.style.setProperty('--cut', w < 900 ? 0 : `${Math.max(0, over).toFixed(1)}px`); }));
/* 첫 화면, 책, 작품 구역, 종점 뒤에 풍경을 깐다. 화면 가까이에 있는 풍경만 움직이고, 하늘과 땅을 따로 그려 스크롤이 가볍다 */
const ready = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { LAND.load(e.target); ready.unobserve(e.target); } }), { rootMargin: '1500px' });
const near = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('near', e.isIntersecting)), { rootMargin: '200px' });
const views = [...document.querySelectorAll('.hero, .stop, footer')].map(s => ({ s, inline: s.style.getPropertyValue('--bg'), bg: getComputedStyle(s).backgroundColor, land: Object.assign(document.createElement('div'), { className: 'land' }) }));
views.forEach(({ s, land }) => { land.setAttribute('aria-hidden', 'true'); s.prepend(land); near.observe(land); fit.observe(land); });
/* 첫 화면의 능선은 풀밭 바로 위에 선다. 풀밭의 높이는 화면마다 다르다 */
new ResizeObserver(([e]) => e.target.parentNode.style.setProperty('--yard', `${e.target.offsetHeight}px`)).observe(document.querySelector('.hero .yard'));
/* 풍경을 그린다. 테마가 바뀌면 theme.js가 다시 부른다. sky는 첫 화면의 하늘색 */
function scenery(look = null, sky = '') {
  LAND.wear(look); let turn = 0;
  /* 테마에는 역의 하늘색이 따로 있다. 영사실과 눈 오는 날의 밤은 그대로 둔다 */
  views.forEach((v, i) => { const own = ['neon', 'museum'].includes(v.s.dataset.land) ? look?.neon || '' : look?.skies && i && !v.bg.match(/\d+/g).slice(0, 3).every(n => n < 150) ? look.skies[v.s.dataset.land === 'alps' ? 0 : turn++ % look.skies.length] : ''; v.now = own || v.bg; v.s.style.backgroundColor = own; own || v.inline ? v.s.style.setProperty('--bg', own || v.inline) : v.s.style.removeProperty('--bg'); });
  views.forEach(({ s, now: bg, land }, i) => {
    const next = views[i + 1], kind = s.dataset.land;
    land.innerHTML = LAND.page(kind, i ? bg : sky || bg, i) + (i ? '' : LAND.backdrop() + LAND.isles()) + (next && i ? LAND.seam(next.now, kind, bg, next.s.dataset.land) : ''); land.soft = null;
    ready.unobserve(land); ready.observe(land);
  });
  dispatchEvent(new Event('scenery'));
}
scenery(Theme.look, Theme.sky);
