// The outfit rules. Plain functions, no screen code, so they can be tested on their own.
//
// Two steps, from the colour and dress code research: first drop anything that breaks a firm rule (what belongs
// together, occasion, time of day, how dressy the pieces are, weather, clothes in the wash), then score what is left:
//   0.26 colour + 0.17 occasion + 0.16 calm + 0.14 dressiness match + 0.13 weather + 0.07 time of day + 0.04 rest + 0.03 fit
// The colour table and the weights are starting points based on convention, not published standards.

export const KINDS = {
  tee:        { label: 'T-shirt', group: 'Tops', slot: 'top', dress: 3, warm: .08, wash: 1 },
  polo:       { label: 'Polo', group: 'Tops', slot: 'top', dress: 4.5, warm: .10, wash: 2 },
  shirt:      { label: 'Shirt', group: 'Tops', slot: 'top', dress: 5, warm: .15, wash: 2 },
  active:     { label: 'Running top', group: 'Tops', slot: 'top', dress: 1.5, warm: .07, wash: 1 },
  jeans:      { label: 'Jeans', group: 'Bottoms', slot: 'bottom', dress: 4.2, warm: .28, wash: 6 },
  chino:      { label: 'Chinos or trousers', group: 'Bottoms', slot: 'bottom', dress: 5.3, warm: .24, wash: 4 },
  dress:      { label: 'Dress trousers', group: 'Bottoms', slot: 'bottom', dress: 7, warm: .24, wash: 4 },
  cargo:      { label: 'Cargo trousers', group: 'Bottoms', slot: 'bottom', dress: 3.2, warm: .24, wash: 4 },
  jogger:     { label: 'Joggers or track pants', group: 'Bottoms', slot: 'bottom', dress: 2, warm: .24, wash: 2 },
  shorts:     { label: 'Shorts', group: 'Bottoms', slot: 'bottom', dress: 2, warm: .10, wash: 2 },
  suit:       { label: 'Suit', group: 'Suits', slot: 'bottom', dress: 8, warm: .55, wash: 5 },
  sweater:    { label: 'Sweater or sweatshirt', group: 'Layers', slot: 'mid', dress: 5, warm: .30, wash: 4 },
  hoodie:     { label: 'Hoodie', group: 'Layers', slot: 'mid', dress: 3, warm: .32, wash: 3 },
  jacket:     { label: 'Casual jacket', group: 'Layers', slot: 'outer', dress: 3.8, warm: .30, wash: 25 },
  overshirt:  { label: 'Overshirt', group: 'Layers', slot: 'outer', dress: 4.6, warm: .22, wash: 6 },
  blazer:     { label: 'Blazer', group: 'Layers', slot: 'outer', dress: 6.6, warm: .28, wash: 12 },
  coat:       { label: 'Coat', group: 'Layers', slot: 'outer', dress: 6, warm: .60, wash: 40 },
  waistcoat:  { label: 'Waistcoat', group: 'Layers', slot: 'outer', dress: 7, warm: .16, wash: 6 },
  shawl:      { label: 'Shawl', group: 'Layers', slot: 'outer', dress: 6, warm: .35, wash: 12 },
  runner:     { label: 'Running shoes', group: 'Shoes', slot: 'shoes', dress: 2, warm: 0, wash: 0 },
  sneaker:    { label: 'Sneakers', group: 'Shoes', slot: 'shoes', dress: 4, warm: 0, wash: 0 },
  slipon:     { label: 'Slip-ons', group: 'Shoes', slot: 'shoes', dress: 3, warm: 0, wash: 0 },
  casualshoe: { label: 'Casual lace-ups', group: 'Shoes', slot: 'shoes', dress: 5, warm: 0, wash: 0 },
  loafer:     { label: 'Loafers', group: 'Shoes', slot: 'shoes', dress: 6, warm: 0, wash: 0, leather: 1 },
  chukka:     { label: 'Suede or desert boots', group: 'Shoes', slot: 'shoes', dress: 5, warm: 0, wash: 0, suede: 1 },
  boot:       { label: 'Leather boots', group: 'Shoes', slot: 'shoes', dress: 5.6, warm: 0, wash: 0, leather: 1 },
  derby:      { label: 'Derbies or brogues', group: 'Shoes', slot: 'shoes', dress: 6.8, warm: 0, wash: 0, leather: 1 },
  oxford:     { label: 'Oxfords', group: 'Shoes', slot: 'shoes', dress: 8, warm: 0, wash: 0, leather: 1 },
  sandal:     { label: 'Sandals or slides', group: 'Shoes', slot: 'shoes', dress: 1.5, warm: 0, wash: 0 },
  chappal:    { label: 'Peshawari chappal', group: 'Shoes', slot: 'shoes', dress: 5, warm: 0, wash: 0, leather: 1 },
  khussa:     { label: 'Khussa', group: 'Shoes', slot: 'shoes', dress: 7.5, warm: 0, wash: 0, leather: 1 },
  kameez:     { label: 'Shalwar kameez', group: 'Eastern', slot: 'full', dress: 5.5, warm: .58, wash: 1 },
  sherwani:   { label: 'Sherwani or prince coat', group: 'Eastern', slot: 'full', dress: 9, warm: .9, wash: 6 },
  belt:       { label: 'Belt', group: 'Extras', slot: 'extra', dress: 5, warm: 0, wash: 0 },
  watch:      { label: 'Watch', group: 'Extras', slot: 'extra', dress: 5, warm: 0, wash: 0 },
  cap:        { label: 'Cap', group: 'Extras', slot: 'extra', dress: 2, warm: 0, wash: 8 },
  sunglasses: { label: 'Sunglasses', group: 'Extras', slot: 'extra', dress: 3, warm: 0, wash: 0 },
  scarf:      { label: 'Scarf', group: 'Extras', slot: 'extra', dress: 5, warm: .12, wash: 8 }
};
export const GROUPS = ['Tops', 'Bottoms', 'Layers', 'Suits', 'Shoes', 'Eastern', 'Extras'];

// label, typical LAB, strong colour or not
export const COLOURS = {
  white: ['White', [92, 0, 1]], cream: ['Cream', [85, 1, 8]], beige: ['Beige or stone', [74, 2, 11]], tan: ['Tan', [62, 9, 24]],
  brown: ['Brown', [33, 9, 14]], lightgrey: ['Light grey', [74, 0, 0]], grey: ['Grey', [52, 0, 0]], charcoal: ['Charcoal', [32, 0, -1]],
  black: ['Black', [15, 0, 0]], navy: ['Navy', [23, 4, -14]], indigo: ['Dark denim', [32, 1, -14]], greydenim: ['Grey denim', [34, 0, 0]],
  lightblue: ['Light blue', [76, -2, -13]], midblue: ['Mid blue', [54, 1, -18]], royal: ['Royal blue', [32, 18, -48], 1], teal: ['Teal', [42, -22, -9], 1],
  olive: ['Olive', [44, -2, 14]], green: ['Green', [40, -20, 6], 1], burgundy: ['Burgundy', [26, 26, 5], 1], plum: ['Plum', [33, 18, -8], 1],
  red: ['Red', [44, 48, 26], 1], rust: ['Rust', [48, 30, 32], 1], orange: ['Orange', [64, 38, 58], 1], mustard: ['Mustard', [66, 8, 52], 1],
  yellow: ['Yellow', [84, 0, 50], 1], pink: ['Pink', [78, 14, 1]], peach: ['Peach', [82, 8, 12]], lilac: ['Lilac', [72, 12, -16]]
};
// Top (row) against bottom (column), 0 avoid to 3 classic. Rows marked * were added by analogy with their nearest neighbour.
//                mid ind blk gdn khk nvy gry chr olv btr wht brn
const LOWERS = ['mid', 'indigo', 'blackdenim', 'greydenim', 'khaki', 'navy', 'grey', 'charcoal', 'olive', 'black', 'white', 'brown'];
const TABLE = {
  white: '333333333313', black: '222321322231', navy: '222331322132', lightgrey: '333123132322', grey: '233123122332', charcoal: '222232312232',
  beige: '332213233233', cream: '332223233213', olive: '333232231232', brown: '331223222131', tan: '332213332232', burgundy: '332333331221',
  lightblue: '232233332233', pink: '331233332132', green: '332232321232', mustard: '332223332123', red: '222222220221',
  midblue: '122332332233' /* * */, royal: '122331322131' /* * */, rust: '332223232131' /* * */, peach: '331223332132' /* * */, plum: '332332331221' /* * */,
  teal: '232232322132' /* * */, orange: '222222221121' /* * */, yellow: '332223332123' /* * */, lilac: '332233332132' /* * */,
  indigo: '112331322232' /* * */, greydenim: '233132122322' /* * */
};
const lowerColumn = i => {
  const c = i.colour, denim = i.kind === 'jeans';
  if (c === 'midblue' || c === 'lightblue') return 'mid';
  if (c === 'black') return denim ? 'blackdenim' : 'black';
  if (c === 'beige' || c === 'tan' || c === 'mustard') return 'khaki';
  if (c === 'lightgrey' || c === 'grey') return denim ? 'greydenim' : 'grey';
  if (c === 'green') return 'olive';
  if (c === 'cream') return 'white';
  if (c === 'royal' || c === 'teal') return 'navy';
  if (['burgundy', 'rust', 'plum'].includes(c)) return 'brown';
  return LOWERS.includes(c) ? c : 'grey';
};

export const OCCASIONS = {
  o: { name: 'Office', low: 3, mid: 5.1, high: 8.2 },
  s: { name: 'Smart casual', low: 4.2, mid: 5.5, high: 7.4 },
  c: { name: 'Casual', low: 2, mid: 3.9, high: 5.8 },
  d: { name: 'Dinner out', low: 4, mid: 5.6, high: 7.6, evening: 1 },
  y: { name: 'Party or get-together', low: 3.8, mid: 5.2, high: 7.4, evening: 1 },
  v: { name: 'Family visit', low: 3.6, mid: 4.9, high: 7.2 },
  m: { name: 'Formal', low: 5.4, mid: 6.9, high: 9 },
  w: { name: 'Wedding', low: 5.2, mid: 7, high: 10, evening: 1 },
  e: { name: 'Eid', low: 4.6, mid: 6, high: 9 },
  p: { name: 'Friday prayers', low: 3.6, mid: 5.2, high: 8 },
  f: { name: 'Condolence visit', low: 4, mid: 5.4, high: 8 },
  t: { name: 'Travelling', low: 2, mid: 3.7, high: 5.8 },
  k: { name: 'Outdoors or a hike', low: 1.8, mid: 3.1, high: 5 },
  g: { name: 'Gym or a run', low: 1, mid: 1.9, high: 3.2 },
  j: { name: 'Rough jobs', low: 1, mid: 2.6, high: 5.2 },
  h: { name: 'At home', low: 1.5, mid: 2.9, high: 5 }
};
export const EVENTS = ['Mehndi', 'Nikah', 'Barat', 'Walima'];
// Every category the Outfits screen shows, in its groups. A wedding is four categories, one for each event.
export const CATEGORIES = [
  ['Every day', ['o', 's', 'c', 'v', 't', 'h']],
  ['Evenings out', ['d', 'y']],
  ['Formal and weddings', ['m', 'w:Mehndi', 'w:Nikah', 'w:Barat', 'w:Walima']],
  ['Faith and family', ['p', 'e', 'f']],
  ['Active and hands-on', ['k', 'g', 'j']]
];
export const category = key => { const [occ, event] = key.split(':'); return { key, occ, event: event ? { event } : null, name: event || OCCASIONS[occ].name }; };
export const TELLS = {
  o: 'Neat and comfortable, and never shorts.', s: 'A shirt or polo with good trousers, and often a blazer.', c: 'Jeans or chinos with whatever feels easy.', v: 'Tidy and relaxed, nothing loud.', t: 'Soft trousers and shoes that are easy to take off.', h: 'The most comfortable things you own.',
  d: 'A step up from the office, a little darker.', y: 'Dinner clothes with some colour in them.', m: 'For interviews, ceremonies and big meetings. A plain shirt, dress trousers and leather shoes.',
  'w:Mehndi': 'The most colourful and relaxed of the four.', 'w:Nikah': 'Lighter colours, neat and modest.', 'w:Barat': 'The dressiest evening. Dark and formal.', 'w:Walima': 'Formal, in darker or cooler colours.',
  p: 'Clean, modest and loose enough to pray in.', e: 'The best you have. A shalwar kameez comes first when there is one.', f: 'Plain and quiet colours only.', k: 'Things that can get dusty, with room to move.', g: 'A T-shirt, joggers or shorts, and running shoes.', j: 'For the mechanic, repairs and anything that can ruin clothes.'
};
export const STATUS = { clean: 'Clean', wash: 'In the wash', iron: 'Needs ironing', tailor: 'At the tailor', lent: 'Lent out', stored: 'Stored for the season', gone: 'Given away' };
// What state a piece is in decides where it may be seen.
export const CONDITIONS = { good: 'Good', worn: 'Showing wear', rough: 'Rough jobs only' };
const WORN_FOR = ['c', 't', 'k', 'g', 'h', 'j'];
// Pieces kept for workouts stay out of everything else.
export const USES = { all: 'Everything', gym: 'Workouts only' };
export const fitFor = (i, occ) => !i || (i.gym && occ !== 'g' ? false :  !i.cond || i.cond === 'good' || (i.cond === 'worn' ? WORN_FOR.includes(occ) : occ === 'j'));
const spare = i => i?.cond === 'rough' ? 1 : i?.cond === 'worn' ? .6 : 0;
export const FITS = { snug: 'Snug', right: 'Right', loose: 'Loose', tight: 'Too tight to wear' };

// ---------- small helpers ----------
export const DAY = 86400000;
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
const hash = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return ((h >>> 0) % 1000) / 1000; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const listOf = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
export const said = i => i.proper ? i.name : i.name.charAt(0).toLowerCase() + i.name.slice(1);
export const kindOf = i => KINDS[i.kind] || KINDS.tee;
export const groupOf = i => kindOf(i).group;
export const slotOf = i => kindOf(i).slot;
// The types a wardrobe is counted in, in the order they are shown.
const TYPES = { shirt: 'Shirts', polo: 'Polo shirts', tee: 'T-shirts', active: 'Sports tops', jeans: 'Jeans', chino: 'Chinos', dress: 'Dress trousers', cargo: 'Cargo trousers', jogger: 'Joggers', shorts: 'Shorts', sweater: 'Sweaters', sweatshirt: 'Sweatshirts', hoodie: 'Hoodies', jacket: 'Jackets', overshirt: 'Overshirts', blazer: 'Blazers', waistcoat: 'Waistcoats', coat: 'Coats', shawl: 'Shawls', suit: 'Suits', oxford: 'Oxfords', derby: 'Derbies and brogues', loafer: 'Loafers', boot: 'Leather boots', chukka: 'Suede boots', casualshoe: 'Casual lace-ups', slipon: 'Slip-ons', sneaker: 'Sneakers', runner: 'Running shoes', sandal: 'Sandals', chappal: 'Chappals', khussa: 'Khussas', kameez: 'Shalwar kameez', sherwani: 'Sherwanis', scarf: 'Scarves', belt: 'Belts', watch: 'Watches', cap: 'Caps', sunglasses: 'Sunglasses' };
export const typeOf = i => i.sweatshirt ? 'sweatshirt' : i.kind;
// [{ type, name, items, count }]. A reversible jacket is shown twice but counted once.
export const byType = list => Object.keys(TYPES).map(type => { const items = list.filter(i => typeOf(i) === type); return { type, name: TYPES[type], items, count: new Set(items.map(i => i.same || i.id)).size }; }).filter(t => t.count);
export const shirtKinds = list => { const n = f => list.filter(f).length, some = (c, t) => c ? `${c} ${t}` : null, long = n(i => i.long); return cap(listOf([some(n(i => i.pattern === 'plain'), 'plain'), some(n(i => i.pattern === 'check'), 'checked'), some(n(i => !['plain', 'check'].includes(i.pattern)), 'striped or printed')].filter(Boolean))) + '. ' + listOf([some(long, 'long sleeve'), some(list.length - long, 'short sleeve')].filter(Boolean)) + '.'; };
const plural = i => ['Bottoms', 'Shoes'].includes(groupOf(i)) && i.kind !== 'suit';
export const isAre = i => plural(i) ? 'are' : 'is';
const strong = i => !!COLOURS[i.colour]?.[2];
const chroma = l => Math.hypot(l[1], l[2]);
const dE = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const hueGap = (p, q) => { const d = Math.abs(Math.atan2(p[2], p[1]) - Math.atan2(q[2], q[1])) * 180 / Math.PI; return d > 180 ? 360 - d : d; };

export function washLimit(item, warmest) {
  const base = item.limit ?? kindOf(item).wash;
  if (!base) return 0;
  return warmest >= 30 && !['Layers', 'Suits'].includes(groupOf(item)) ? Math.max(1, Math.floor(base / 2)) : base;
}

// ---------- colour ----------
export function topBottom(top, bottom) {
  let v = +(TABLE[top.colour] || TABLE.grey)[LOWERS.indexOf(lowerColumn(bottom))];
  const dL = Math.abs(top.lab[0] - bottom.lab[0]);
  if (top.denim && bottom.kind === 'jeans') v = dL > 18 ? 1.6 : .6;
  if (dL >= 25 && dL <= 62) v += .5;
  else if (dL < 10 && dE(top.lab, bottom.lab) < 16) v -= .8;
  if (strong(top) && strong(bottom) && hueGap(top.lab, bottom.lab) > 40) v -= 1;
  return clamp(v, 0, 3.5) / 3.5;
}
function neighbours(x, y) {
  const set = [x.colour, y.colour];
  if (set.includes('black') && set.includes('navy')) return .5;
  if (set.includes('black') && set.includes('brown')) return .4;
  const d = dE(x.lab, y.lab);
  if (strong(x) && strong(y)) return hueGap(x.lab, y.lab) < 35 && d > 12 ? .8 : .3;
  return d < 11 ? .5 : 1;
}
const SHOE = {
  black:  { black: 1, charcoal: 1, grey: .95, navy: .9, greydenim: .95, indigo: .75, blackdenim: .95, mid: .65, olive: .6, khaki: .5, white: .5, brown: .3 },
  brown:  { black: .35, charcoal: .8, grey: .9, navy: 1, greydenim: .8, indigo: 1, blackdenim: .5, mid: .95, olive: 1, khaki: 1, white: .8, brown: .6 },
  tan:    { black: .3, charcoal: .6, grey: .8, navy: 1, greydenim: .7, indigo: 1, blackdenim: .5, mid: .9, olive: .95, khaki: .85, white: .9, brown: .6 },
  navy:   { black: .45, charcoal: .8, grey: 1, navy: .7, greydenim: .95, indigo: .8, blackdenim: .6, mid: .8, olive: .75, khaki: 1, white: 1, brown: .6 },
  white:  { black: .85, charcoal: .9, grey: .95, navy: 1, greydenim: .95, indigo: 1, blackdenim: .9, mid: 1, olive: .95, khaki: .95, white: .8, brown: .7 }
};
const shoeBottom = (shoe, bottom) => (SHOE[{ cream: 'white', beige: 'tan', burgundy: 'brown', midblue: 'navy', royal: 'navy', indigo: 'navy' }[shoe.colour] || shoe.colour] || {})[lowerColumn(bottom)] ?? .8;

function colourScore(p) {
  const bits = [];
  if (p.full) {
    if (p.outer) bits.push([neighbours(p.outer, p.full), .6]);
    if (p.shoes) bits.push([p.shoes.leather || kindOf(p.shoes).leather ? .9 : .7, .4]);
    if (!bits.length) bits.push([.85, 1]);
  } else {
    bits.push([topBottom(p.top, p.bottom), .55]);
    for (const l of [p.mid, p.outer]) if (l && p.bottom.kind !== 'suit') bits.push([neighbours(l, p.top), .14], [topBottom(l, p.bottom), .14]);
    if (p.mid && p.outer) bits.push([neighbours(p.mid, p.outer), .12]);
    if (p.shoes) bits.push([shoeBottom(p.shoes, p.bottom), .2]);
  }
  let v = bits.reduce((n, [s, w]) => n + s * w, 0) / bits.reduce((n, b) => n + b[1], 0);
  const loud = [p.top, p.mid, p.outer, p.bottom, p.full].filter(i => i && strong(i)).length;
  if (loud > 1) v -= .16 * (loud - 1);
  return clamp(v);
}

// ---------- weather ----------
export function targetWarmth(feels) {
  const at = [[-5, 1.6], [5, 1.35], [10, 1.15], [15, .98], [20, .80], [25, .66], [30, .56], [35, .48], [45, .42]];
  if (feels <= at[0][0]) return at[0][1];
  for (let k = 1; k < at.length; k++) if (feels <= at[k][0]) { const [a, b] = at[k - 1], [c, d] = at[k]; return b + (d - b) * (feels - a) / (c - a); }
  return .42;
}
const warmthOf = p => p.full ? p.full.warm + (p.outer?.warm || 0) : .26 + p.top.warm + p.bottom.warm + (p.mid?.warm || 0) + (p.outer?.warm || 0);
export const isNight = (occ, time) => time ? time === 'night' : !!OCCASIONS[occ].evening;
export const usualTime = occ => OCCASIONS[occ].evening ? 'night' : 'day';
export const feelsFor = (w, occ, time) => w ? (isNight(occ, time) ? w.eve : w.day) : null;

function weatherScore(p, occ, w, time) {
  if (!w) return .75;
  const feels = feelsFor(w, occ, time), gap = warmthOf(p) - targetWarmth(feels);
  let v = 1 - (gap > 0 ? gap / .45 : -gap / .75);
  if (occ === 'g') v = .8;
  if (w.rain >= 50) {
    if (p.outer?.rain) v = Math.min(v, .85) + (p.outer.rain > 1 ? .35 : .1);
    if (p.bottom && p.bottom.lab[0] > 68) v -= .3;
    if (['runner', 'casualshoe', 'slipon', 'sneaker'].includes(p.shoes?.kind)) v -= .12;
  } else if (p.outer?.rain > 1) v -= .2;
  if (feels >= 32 && p.top && p.top.lab[0] < 22) v -= .15;
  return clamp(v, 0, 1.2);
}

// ---------- what belongs together ----------
// These hold for every outfit in the app, whatever the occasion. An outfit that breaks one is never shown.
const NEUTRAL = ['white', 'cream', 'beige', 'tan', 'brown', 'lightgrey', 'grey', 'charcoal', 'black', 'navy', 'indigo', 'greydenim', 'lightblue', 'midblue', 'olive'];
const accent = i => !!i && !NEUTRAL.includes(i.colour);
const quiet = i => !i || (!accent(i) && i.bold < 2 && i.pattern !== 'graphic' && i.pattern !== 'stripe');
const is = (i, ...kinds) => kinds.includes(i?.kind);
const darkJeans = i => is(i, 'jeans') && i.lab[0] < 40;
const smartShoe = s => is(s, 'boot', 'oxford', 'derby', 'loafer', 'chukka', 'casualshoe');
const dressy = s => is(s, 'oxford', 'derby');
const goodShirt = i => is(i, 'shirt') && i.long && i.dress >= 5.2 && i.bold < 2;
const knitTop = i => is(i, 'polo') && i.dress >= 4.8;

function topWithBottom(t, b) {
  if (topBottom(t, b) < .52) return false;                                                         // the colours have to work first
  if (is(b, 'suit')) return goodShirt(t);
  if (is(b, 'dress')) return goodShirt(t) || (is(t, 'polo') && t.dress >= 5);
  if (is(b, 'cargo', 'jogger', 'shorts')) return !is(t, 'shirt') && !(is(t, 'polo') && is(b, 'jogger'));   // buttoned shirts and cargo pockets do not mix
  if (is(b, 'chino')) return !is(t, 'active') && t.pattern !== 'graphic';
  return !is(t, 'active');
}
function shoeWith(s, t, b, mid, outer) {
  if (!s) return true;
  if (shoeBottom(s, b) < .5) return false;
  if (is(s, 'khussa')) return false;
  if (is(s, 'chappal')) return is(b, 'jeans', 'chino');
  if (is(s, 'runner')) return is(b, 'jeans', 'cargo', 'jogger', 'shorts') && !is(t, 'shirt') && !is(outer, 'blazer', 'coat', 'waistcoat') && !is(mid, 'sweater');
  if (is(s, 'slipon', 'sneaker')) return is(b, 'jeans', 'cargo', 'chino', 'shorts') && (is(s, 'sneaker') || !is(outer, 'blazer', 'coat', 'waistcoat')) && !(is(t, 'shirt') && t.dress >= 5.5);
  if (is(s, 'sandal')) return is(b, 'shorts', 'cargo', 'jeans');
  if (is(s, 'casualshoe')) return is(b, 'jeans', 'chino') && !is(mid, 'hoodie') && t.pattern !== 'graphic' && !is(outer, 'coat', 'waistcoat');
  if (dressy(s)) return is(b, 'dress', 'suit') || (is(b, 'chino') && b.lab[0] < 40 && goodShirt(t));
  return is(b, 'jeans', 'chino', 'dress') && !is(mid, 'hoodie') && t.pattern !== 'graphic' && !(is(t, 'tee') && !mid && !outer);      // leather boots, loafers: never with cargos or gym clothes
}
function layerWith(mid, outer, t, b) {
  if (is(b, 'suit')) return !mid && (!outer || is(outer, 'coat'));
  if (mid) {
    if (is(mid, 'hoodie')) { if (!is(t, 'tee', 'active') || (accent(t) && !mid.gym) || (t.pattern === 'graphic' && mid.zip) || !is(b, 'jeans', 'cargo', 'jogger', 'shorts')) return false; }      // a print is out of sight under a closed hoodie
    else {
      if (is(t, 'polo', 'active') || (is(t, 'tee') && (accent(t) || t.pattern === 'graphic'))) return false;
      if ((mid.over === 'shirt' && !is(t, 'shirt')) || (mid.over === 'tee' && !is(t, 'tee'))) return false;
      if (is(t, 'shirt') && (!t.long || t.dress < 5)) return false;
      if (is(b, 'cargo', 'jogger', 'shorts') || (is(b, 'dress') && (mid.dress < 5 || !is(t, 'shirt')))) return false;
    }
    if (mid.bold && t.bold && !is(mid, 'hoodie')) return false;
    if (topBottom(mid, b) < .52 && !mid.gym) return false;
  }
  if (is(t, 'shirt') && !t.long && outer) return false;                                              // short sleeve shirts are worn on their own
  if (!outer) return true;
  if (outer.sport) return !mid && is(t, 'tee', 'polo', 'active') && is(b, 'jeans', 'jogger', 'shorts');
  if (is(outer, 'blazer')) {
    if (mid ? !(is(mid, 'sweater') && mid.dress >= 5 && is(t, 'shirt') && !outer.linen) : !(is(t, 'shirt') && t.dress >= 4.8) && !knitTop(t)) return false;
    if (!is(b, 'chino', 'dress') && !darkJeans(b)) return false;
    if (!is(b, 'jeans') && (outer.colour === b.colour || dE(outer.lab, b.lab) < 13)) return false;    // too close to tell apart, it looks like a suit that does not match
  } else if (is(outer, 'coat')) {
    if (!(is(mid, 'sweater') || (is(t, 'shirt') && t.dress >= 5)) || !(is(b, 'chino', 'dress') || darkJeans(b))) return false;
  } else if (is(outer, 'waistcoat')) { if (mid || !goodShirt(t) || !is(b, 'dress')) return false; }
  else if (is(outer, 'shawl')) return false;
  else {                                                                                             // casual jackets
    if (!mid && ((outer.lab[0] > 40 && dE(outer.lab, t.lab) < 12) || (outer.colour === t.colour && outer.lab[0] > 60))) return false;                        // two pieces of the same pale colour run together
    if (is(b, 'dress') || t.dress >= 6.2) return false;
    if (is(b, 'cargo') && outer.dress >= 4.8) return false;
    if ((outer.rough || outer.hood || outer.rain) && (is(b, 'chino') || (is(t, 'shirt') && !mid) || is(b, 'dress'))) return false;
    if (is(mid, 'hoodie') && (outer.hood || mid.pattern === 'graphic')) return false;
  }
  if (outer.bold && (t.bold || mid?.bold)) return false;
  return is(b, 'jeans') || topBottom(outer, b) >= .4;
}
// One colour that is not a neutral, one pattern, and nothing loud next to anything else that asks for attention.
function calm(p) {
  const seen = [p.top, p.mid, p.outer, p.bottom].filter(i => i && !(i === p.top && p.mid && is(p.top, 'tee', 'active')));
  const accents = seen.filter(accent), patterns = seen.filter(i => i.bold > 0), bold = patterns.filter(i => i.bold > 1), loud = seen.filter(i => i.loud);
  if (p.mid?.gym) return 1;                                                                          // workout clothes only have to work
  if (accents.length > 1 || patterns.length > 1) return null;
  if (accents.length && seen.some(i => i.colour === 'olive') && !['burgundy', 'mustard', 'rust'].includes(accents[0].colour)) return null;
  if ((bold.length || loud.length) && accents.some(i => i !== (bold[0] || loud[0]))) return null;
  return 1 - (accents.length ? strong(accents[0]) ? .3 : .15 : 0) - (bold.length ? .4 : patterns.length ? .1 : 0) - (loud.length ? .5 : 0);
}
// The heaviest weather each layer is right for, from how warm it is.
const warmestFor = l => is(l, 'waistcoat') ? 30 : is(l, 'blazer') ? (l.linen ? 28 : l.warm >= .4 ? 16 : 22) : is(l, 'coat') ? 18 : is(l, 'sweater', 'hoodie') ? (l.warm >= .4 ? 12 : 18) : l.warm >= .6 ? 4 : l.warm >= .5 ? 8 : l.warm >= .42 ? 13 : l.warm >= .33 ? 16 : 19;
function weatherAllows(p, occ, w, time) {
  if (!w) return true;
  const { top, bottom, mid, outer, shoes, full } = p, feels = feelsFor(w, occ, time), wet = w.rain >= 50;
  if (outer?.rain > 1 && w.rain < 40) return false;
  for (const l of [mid, outer]) if (l && !is(l, 'shawl') && !(wet && l.rain && feels < 26) && feels > warmestFor(l)) return false;
  if (mid && outer && feels > 13) return false;                                                      // two layers only when it is really cold
  if (outer?.linen && feels < 18) return false;
  if (feels >= 38 && (full || (top && bottom)) && warmthOf(p) > .8) return false;
  if (wet && shoes && (kindOf(shoes).suede || shoes.suede || is(shoes, 'khussa'))) return false;
  if (bottom && feels < 18 && is(bottom, 'shorts') && occ !== 'g') return false;
  if (is(top, 'shirt') && !top.long && feels < 20) return false;
  if (occ === 'j' && w && feels < 8 && !mid && !outer) return false;
  return !(full && outer && feels > 26 && !is(outer, 'waistcoat', 'blazer'));
}
// After dark: darker trousers, darker jackets and proper shoes. By day: nothing that belongs to the evening.
const DAY_ONLY = ['o', 'p', 'k', 'j'], LIGHT_LOWERS = ['mid', 'khaki', 'white'];
export const hasTime = (occ, time) => !(time === 'night' && DAY_ONLY.includes(occ));
function timeAllows(p, occ, time) {
  if (!time) return true;
  if (!hasTime(occ, time)) return false;
  const { top, bottom, outer, shoes, full } = p;
  if (time === 'day') return !(full || occ === 'w' || occ === 'g' || occ === 'h') ? !(top.lab[0] < 24 && bottom.lab[0] < 24 && (!outer || outer.lab[0] < 30)) : true;
  if (full || ['g', 'h'].includes(occ)) return true;
  if (LIGHT_LOWERS.includes(lowerColumn(bottom)) || outer?.linen || (outer && outer.lab[0] > 56 && !outer.loud)) return false;
  return !is(bottom, 'cargo') && !is(shoes, 'runner', 'sandal') && !(is(shoes, 'slipon') && !['c', 't'].includes(occ)) && !(is(top, 'shirt') && !top.long && top.lab[0] > 60);
}
// For the mechanic or a repair: old and plain things that can be ruined, and shoes that can take it.
const roughWith = (t, b, s, mid, outer) => is(t, 'tee', 'polo') && t.dress < 4.6 && is(b, 'jeans', 'cargo', 'jogger', 'chino') && (!s || is(s, 'runner', 'slipon', 'sneaker', 'sandal')) && (!mid || is(mid, 'hoodie')) && (!outer || (is(outer, 'jacket') && outer.dress < 4.2)) && !(mid && outer) && ![t, mid, outer].some(i => i && i.lab[0] > 75);
function allowed(p, occ, w, ev, time) {
  const { top, bottom, mid, outer, shoes, full } = p;
  if ([top, mid, outer, bottom, full, shoes].some(i => !fitFor(i, occ))) return false;
  if ([top, mid, outer, bottom, full, shoes].some(i => i?.fit === 'tight')) return false;
  if (!timeAllows(p, occ, time) || !weatherAllows(p, occ, w, time)) return false;
  if (full) {
    if (['g', 'h', 't', 'k'].includes(occ) && full.kind !== 'kameez') return false;
    if (occ === 'g' || occ === 'k' || (occ === 'm' && !outer && full.kind === 'kameez')) return false;
    if (full.kind === 'sherwani' && (occ !== 'w' || ev?.role !== 'family')) return false;
    if (outer && !is(outer, 'waistcoat', 'shawl', 'coat', 'blazer')) return false;
    if (mid || (shoes && !is(shoes, 'chappal', 'khussa', 'loafer', 'derby', 'oxford', 'sandal', 'boot'))) return false;
    if (is(shoes, 'sandal') && !['h', 'p'].includes(occ)) return false;
    return !(occ === 'f' && (!quiet(full) || !quiet(outer) || is(shoes, 'khussa')));
  }
  const casualJacket = is(outer, 'jacket', 'overshirt'), hoodie = is(mid, 'hoodie'), plainTee = is(top, 'tee') && top.pattern !== 'graphic', neat = outer ? outer.dress >= 4.2 : true;
  const smartTop = is(top, 'shirt') || knitTop(top), smartBottom = is(bottom, 'chino', 'dress') || darkJeans(bottom), covered = is(mid, 'sweater') && mid.dress >= 4.5;
  if (is(bottom, 'suit') && !['m', 'w', 'd', 'e'].includes(occ)) return false;
  if (is(outer, 'waistcoat') && !['w', 'e', 'd', 'y'].includes(occ)) return false;
  if (casualJacket && ['m', 'w', 'e', 'f', 'h'].includes(occ)) return false;
  if (is(outer, 'blazer', 'coat') && ['g', 'h', 'k'].includes(occ)) return false;
  if (is(outer, 'blazer') && ['c', 't'].includes(occ)) return false;
  switch (occ) {
    case 'o': return !is(bottom, 'shorts', 'cargo', 'jogger') && (is(top, 'shirt', 'polo') || plainTee) && !is(shoes, 'sandal') && !(hoodie && (mid.pattern === 'graphic' || !is(bottom, 'jeans'))) && !(casualJacket && !neat);
    case 's': return (smartTop || is(top, 'polo') || (plainTee && covered)) && smartBottom && smartShoe(shoes) && !hoodie && !(casualJacket && !neat) && !(is(outer, 'blazer') && is(top, 'polo') && !knitTop(top));
    case 'c': return !is(bottom, 'dress', 'jogger') && !dressy(shoes) && !(is(top, 'tee') && top.bold > 1 && is(outer, 'coat')) && !is(shoes, 'sandal');
    case 'd': return (smartTop || (time === 'day' && is(top, 'polo')) || (plainTee && covered)) && smartBottom && smartShoe(shoes) && !hoodie && !(casualJacket && !neat);
    case 'y': return (smartTop || is(top, 'polo') || (plainTee && covered)) && smartBottom && smartShoe(shoes) && !hoodie && !(casualJacket && !neat);
    case 'v': return (is(top, 'shirt', 'polo') || (plainTee && covered)) && !is(bottom, 'cargo', 'jogger', 'shorts') && top.bold < 3 && !is(shoes, 'runner', 'sandal') && !hoodie && !(casualJacket && !neat);
    case 'm': return goodShirt(top) && !mid && (is(bottom, 'dress', 'suit') || (is(bottom, 'chino') && bottom.lab[0] < 40 && is(outer, 'blazer'))) && is(shoes, 'oxford', 'derby', 'loafer', 'boot') && !(is(bottom, 'suit') && is(shoes, 'boot'));
    case 'p': return (is(top, 'shirt', 'polo') || (plainTee && covered)) && top.bold < 3 && !is(bottom, 'shorts', 'cargo', 'jogger') && !is(shoes, 'runner') && !hoodie && !dressy(shoes) && !(casualJacket && !neat);
    case 'f': return quiet(top) && quiet(mid) && quiet(outer) && (smartTop || knitTop(top)) && smartBottom && !is(top, 'tee') && smartShoe(shoes) && !hoodie;
    case 'e': return is(top, 'shirt') && top.long && top.dress >= 5 && top.bold < 2 && !mid && is(bottom, 'dress', 'chino', 'suit') && smartShoe(shoes);
    case 'w':
      if (!goodShirt(top) || mid || !is(shoes, 'oxford', 'derby', 'loafer', 'boot')) return false;
      if (is(bottom, 'suit') && is(shoes, 'boot')) return false;
      return ['Barat', 'Walima'].includes(ev?.event) || !ev?.event ? is(bottom, 'dress', 'suit') && !is(shoes, 'boot') : is(bottom, 'dress', 'suit') || (is(bottom, 'chino') && is(outer, 'blazer', 'waistcoat'));
    case 't': return (is(top, 'tee', 'polo') || (is(top, 'shirt') && top.dress < 5.5)) && is(bottom, 'jeans', 'cargo', 'chino', 'jogger') && is(shoes, 'slipon', 'runner', 'sneaker', 'casualshoe') && !is(outer, 'coat');
    case 'k': return is(top, 'tee', 'polo', 'active') && is(bottom, 'cargo', 'jeans', 'jogger', 'shorts') && is(shoes, 'runner', 'boot', 'sneaker', 'chukka');
    case 'j': return roughWith(top, bottom, shoes, mid, outer);
    case 'g': return is(top, 'tee', 'active') && is(bottom, 'jogger', 'shorts') && is(shoes, 'runner') && (!mid || !!mid.gym) && (!outer || outer.sport);
    case 'h': return is(top, 'tee', 'polo') && is(bottom, 'cargo', 'jogger', 'shorts', 'jeans') && (!shoes || is(shoes, 'sandal', 'slipon')) && !outer;
  }
  return true;
}

export function dressOf(p) {
  if (p.full) return clamp((p.full.dress * .55 + (p.outer ? p.outer.dress + .4 : p.full.dress - .2) * .3 + (p.shoes?.dress ?? p.full.dress) * .15), 0, 10);
  const parts = [[p.top.dress, .35], [p.bottom.dress, .3], [p.shoes?.dress, .2], [p.mid?.dress, .2], [p.outer?.dress, .2]].filter(x => x[0] !== undefined);
  return parts.reduce((n, [v, w]) => n + v * w, 0) / parts.reduce((n, x) => n + x[1], 0);
}
const ramp = (x, pts) => { for (let k = 1; k < pts.length; k++) if (x <= pts[k][0]) { const [a, b] = pts[k - 1], [c, d] = pts[k]; return b + (d - b) * (x - a) / (c - a); } return pts[pts.length - 1][1]; };

// One outfit, scored. Returns null when a firm rule is broken.
export function score(p, occ, ctx = {}) {
  const w = ctx.weather || null, ev = ctx.event || null, votes = ctx.votes || {};
  const time = ctx.time || null;
  if (!allowed(p, occ, w, ev, time)) return null;
  if (occ === 'j') {                                                                                 // nothing to match here: the older the better
    if (p.full) return null;
    const weather = weatherScore(p, occ, w, time), old = [p.top, p.mid, p.outer, p.bottom, p.shoes].reduce((n, i) => n + spare(i), 0);
    const total = .66 + .1 * weather + Math.min(.12, .08 * old) + (p.top.lab[0] < 40 ? .05 : 0) + (is(p.top, 'tee') ? .04 : 0) - (p.mid || p.outer ? .03 : 0) + .04 * colourScore(p);
    return { total, colour: 1, formal: 1, occasion: 1, weather, plain: 1, level: dressOf(p), spread: 0 };
  }
  const plain = p.full ? 1 : calm(p);
  if (plain === null) return null;
  const under = p.mid && is(p.top, 'tee', 'active');                                                 // a T-shirt under a sweater hardly shows
  const worn = [under ? null : p.top, p.mid, p.bottom, p.full, p.shoes, p.outer?.rain && w ? null : p.outer].filter(Boolean);
  const d = worn.map(i => i.dress), spread = Math.max(...d) - Math.min(...d);
  if (spread >= (p.full ? 5 : ['g', 'h', 'k'].includes(occ) ? 4 : 3.3)) return null;
  const O = OCCASIONS[occ], lift = occ === 'w' ? (ev?.role === 'family' ? .8 : 0) + (['Mehndi', 'Nikah'].includes(ev?.event) ? -.8 : 0) : 0;
  const level = dressOf(p), mid = O.mid + lift;
  if (level < O.low - .3 || level > O.high + .3) return null;

  const colour = colourScore(w?.rain >= 50 && p.outer?.rain ? { ...p, outer: null } : p);      // in the rain a jacket is there to keep dry, not to match
  if (!p.full && colour < .5) return null;
  const formal = ramp(spread, [[0, 1], [1.4, 1], [2.4, .7], [3.3, .35], [5, 0]]);
  let occasion = clamp(1 - Math.abs(level - mid) / (level < mid ? mid - O.low + .6 : O.high + lift - mid + .6));
  if (['p', 'e', 'w', 'f'].includes(occ)) occasion = clamp(occasion * .6 + (p.full ? .4 : 0) + (p.full && p.outer?.kind === 'waistcoat' && occ !== 'p' && occ !== 'f' ? .15 : 0));
  if (occ === 'p' && ['chappal', 'loafer', 'slipon', 'sandal'].includes(p.shoes?.kind)) occasion = clamp(occasion + .15);
  if (occ === 't' && ['slipon', 'runner', 'sneaker'].includes(p.shoes?.kind)) occasion = clamp(occasion + .2);
  if (occ === 'h' && p.bottom?.easy) occasion = clamp(occasion + .25);
  if (occ === 'o' && p.top?.pattern === 'graphic') occasion -= .35;
  if (['o', 'd', 'v'].includes(occ) && p.shoes?.kind === 'runner') occasion -= .25;
  if (['m', 'w', 'e', 's', 'd', 'y'].includes(occ) && !p.full && ['blazer', 'waistcoat'].includes(p.outer?.kind)) occasion = clamp(occasion + ({ m: .3, w: .18, e: .05, s: .2, d: .1, y: .12 })[occ]);
  if (['o', 'v', 'p', 'f'].includes(occ) && p.outer?.kind === 'blazer') occasion -= .22;                        // welcome, but not every day
  if (p.outer?.linen && ['Barat', 'Walima'].includes(ev?.event)) occasion -= .35;                               // linen is for the day events
  if (p.bottom?.kind === 'suit') occasion = clamp(occasion + ({ m: .3, w: { Mehndi: 0, Nikah: .1, Barat: .12 }[ev?.event] ?? .3, e: -.1, d: -.15 })[occ]);
  if (occ === 'y' && p.top && (strong(p.top) || p.top.bold)) occasion = clamp(occasion + .12);
  if (occ === 'k' && (p.bottom?.easy || p.shoes?.kind === 'boot')) occasion = clamp(occasion + .15);
  if (ev?.event === 'Mehndi' && p.top && (strong(p.top) || p.top.colour === 'pink')) occasion = clamp(occasion + .15);
  if (ev?.event === 'Nikah' && p.top && p.top.lab[0] > 65) occasion = clamp(occasion + .15);
  if (['Barat', 'Walima'].includes(ev?.event) && (p.full || p.bottom).lab[0] < 40) occasion = clamp(occasion + .1);

  const weather = weatherScore(p, occ, w, time);
  let fit = 1, hour = .7;
  if (!p.full && time === 'night') hour = clamp(1.1 - Math.max(0, p.bottom.lab[0] - 26) / 40 - (p.outer ? Math.max(0, p.outer.lab[0] - 34) / 50 : 0) - (is(p.shoes, 'slipon') ? .3 : 0));
  if (!p.full && time === 'day') hour = clamp(1 - (p.top.lab[0] < 30 && p.bottom.lab[0] < 34 && !(p.mid?.lab[0] > 45) ? .5 : 0) - (dressy(p.shoes) && !['m', 'w', 'e', 'o'].includes(occ) ? .3 : 0));
  if (is(p.outer, 'coat') && goodShirt(p.top) && is(p.bottom, 'dress', 'chino') && ['o', 's', 'd', 'y', 'm', 'e'].includes(occ)) occasion += .2;
  if (occ === 'o' && (is(p.top, 'tee') && !p.mid || is(p.mid, 'hoodie') || is(p.shoes, 'runner', 'slipon'))) occasion -= .25;
  const loose = worn.filter(i => i.fit === 'loose' && i !== p.outer).length;
  if (loose > 1) fit -= .6;
  if (p.top?.fit === 'snug') fit -= .15;

  let liking = 0;
  for (const k of voteKeys(p)) liking += votes[k] || 0;
  liking = clamp(liking, -.15, .15);
  const total = .26 * colour + .14 * formal + .17 * clamp(occasion) + .13 * weather + .16 * plain + .07 * hour + .03 * clamp(fit) + .04 * rest(p, ctx) + liking + (is(p.bottom, 'suit') && (['Barat', 'Walima'].includes(ev?.event) || occ === 'm') ? .05 : 0) + (p.full && is(p.outer, 'waistcoat') && ['w', 'e'].includes(occ) ? .05 : 0);
  return { total, colour, formal, occasion, weather, plain, level, spread };
}
export const voteKeys = p => p.full
  ? [`f:${p.full.id}`, `fo:${p.full.colour}-${p.outer?.colour || 0}`]
  : [`t:${p.top.id}`, `tb:${p.top.colour}-${lowerColumn(p.bottom)}`, `x:${p.top.id}-${p.bottom.id}`, `s:${p.shoes?.id}-${p.bottom.id}`];

function rest(p, ctx) {
  const today = ctx.date, main = p.top || p.full;
  if (!today) return .5;
  const since = i => !i?.last ? 60 : ctx.since ? ctx.since.get(i.id) : daysBetween(i.last, today);
  let v = clamp(since(main) / 14) * .6 + clamp(since(p.bottom || main) / 4) * .2 + clamp(since(p.shoes) / 2) * .2;
  return v;
}

// A reversible jacket is two entries for one garment: wearing or washing one side does the same to the other.
export const garment = i => i.same || i.id;

// The aim is to wear everything. Pieces that have not had a turn, or not for a long while, come forward.
const waited = (i, date) => !i.last ? 1 : clamp((daysBetween(i.last, date) - 7) / 60);
const SHARE = { top: .16, full: .30, mid: .11, outer: .11, bottom: .08, shoes: .03 };
export const turn = (p, date) => Object.entries(SHARE).reduce((n, [slot, w]) => { const i = p[slot]; return !i || (slot === 'top' && p.mid && is(i, 'tee')) ? n : n + w * (waited(i, date) - .5); }, 0);
export const unworn = items => items.filter((i, k) => !i.last && !i.wears && i.status !== 'gone' && i.fit !== 'tight' && i.cond !== 'rough' && (slotOf(i) !== 'extra' || i.kind === 'scarf') && items.findIndex(x => garment(x) === garment(i)) === k && !items.some(x => garment(x) === garment(i) && (x.last || x.wears)));

// ---------- building outfits ----------
export const idsOf = p => ({ top: p.top?.id, mid: p.mid?.id, outer: p.outer?.id, bottom: p.bottom?.id, full: p.full?.id, shoes: p.shoes?.id });
export const keyOf = p => [p.top, p.mid, p.outer, p.bottom, p.full, p.shoes].map(i => i ? i.id : '').join('.');
export const partsOf = p => [p.top, p.full, p.mid, p.outer, p.bottom, p.shoes].filter(Boolean);
export const coreKey = p => [(p.top || p.full)?.id, p.bottom?.id].join('.');

// ctx: items, date, weather, event, votes, log, anchor (item id), any (ignore the wash), layers (false = none)
export function build(occ, ctx) {
  const { items, anchor, date } = ctx, votes = ctx.votes || {};
  if (date) ctx = { ...ctx, since: new Map(items.filter(i => i.last).map(i => [i.id, daysBetween(i.last, date)])) };
  const wet = i => i.wetUntil && date && i.wetUntil >= date;
  const usable = i => i.id === anchor || (ctx.any ? !['gone', 'stored', 'lent', 'tailor'].includes(i.status) : (i.status === 'clean' || (i.status === 'iron' && ctx.ironOk)) && !wet(i));
  if (anchor && !fitFor(items.find(i => i.id === anchor), occ)) return [];
  const hasRough = occ === 'j' && items.some(i => slotOf(i) === 'bottom' && spare(i) && usable(i));
  const have = slot => items.filter(i => slotOf(i) === slot && usable(i) && fitFor(i, occ) && !(hasRough && slot === 'bottom' && !spare(i)));
  const lock = anchor && items.find(i => i.id === anchor), lockSlot = lock && slotOf(lock);
  const pick = slot => lockSlot === slot ? [lock] : have(slot);
  const layers = ctx.layers !== false;
  const recent = new Set(), tops = new Map(), group = new Set();
  for (const l of ctx.log || []) {
    if (!date || l.date >= date) continue;
    const gap = daysBetween(l.date, date), main = l.ids.top || l.ids.full;
    if (gap <= 14) recent.add([main, l.ids.bottom].join('.'));
    if (gap <= 3) tops.set(main, gap);
    if (ctx.event?.group && l.group === ctx.event.group && gap < 400) group.add(main);
  }
  // The fewer pieces are still waiting for a first turn, the harder they are pushed forward.
  const quietOnes = date && !ctx.any ? items.filter(i => !i.loud && i.cond !== 'rough' && slotOf(i) !== 'extra') : [], done = quietOnes.length > 5 ? quietOnes.filter(i => i.last).length / quietOnes.length : 0, push = 1 + clamp((done - .5) / .35);
  const out = [];
  const add = p => {
    const s = score(p, occ, ctx);
    if (!s || (votes['v:' + keyOf(p)] || 0) < 0) return;
    let v = s.total;
    const main = (p.top || p.full).id;
    if (!ctx.any && main !== anchor) {
      if (recent.has(coreKey(p))) return;
      if (tops.has(main)) v -= .12;
      if (group.has(main)) v -= .3;
    }
    if (date && !anchor) v += hash(date + keyOf(p)) * .035;
    if (date && !anchor && !ctx.any && s.total >= .7) v += turn(p, date) * push;                       // only outfits that are good anyway
    out.push({ p, occ, key: keyOf(p), core: coreKey(p), score: v, parts: s });
  };
  const shoes = pick('shoes'), outers = lockSlot === 'outer' ? [lock] : [null, ...(layers ? have('outer') : [])], mids = lockSlot === 'mid' ? [lock] : [null, ...(layers ? have('mid') : [])];
  const feet = lockSlot === 'shoes' ? shoes : occ === 'h' ? [null, ...shoes.filter(s => ['sandal', 'slipon', 'chappal'].includes(s.kind))] : shoes;
  // Loud pieces wait to be asked for, until most of the quiet ones have been worn. Then they get a casual day too.
  const turnOfLoud = done >= .5 && ['c', 't'].includes(occ);
  const loudOk = i => !i?.loud || (anchor && (i.id === anchor || i.side === anchor)) || ['g', 'h', 'k', 'j'].includes(occ) || ctx.all || (turnOfLoud && waited(i, date) > .9);
  const pairs = mids.flatMap(mid => outers.map(outer => ({ mid, outer }))).filter(l => loudOk(l.mid) && loudOk(l.outer) && weatherAllows({ ...l, full: null }, occ, ctx.weather, ctx.time));
  if (!['top', 'bottom', 'mid'].includes(lockSlot)) for (const full of pick('full')) for (const outer of outers) for (const s of feet) add({ full, outer, shoes: s });
  if (lockSlot !== 'full') for (const top of pick('top')) {
    if (ctx.first && out.length) break;
    if (!loudOk(top) || (votes['t:' + top.id] || 0) < -.12) continue;
    for (const bottom of pick('bottom')) {
      if (!(occ === 'j' ? roughWith(top, bottom) : topWithBottom(top, bottom)) || (top.id !== anchor && bottom.id !== anchor && (votes[`x:${top.id}-${bottom.id}`] || 0) < 0)) continue;
      let sets = pairs.filter(l => occ === 'j' ? roughWith(top, bottom, null, l.mid, l.outer) : layerWith(l.mid, l.outer, top, bottom));
      const put = l => { for (const s of feet) if (occ === 'j' || shoeWith(s, top, bottom, l.mid, l.outer)) add({ top, bottom, ...l, shoes: s }); };
      if (sets.length > 6 && !anchor && !ctx.all) {                         // the bare outfit, and the best few layers for it
        const rated = sets.map(l => { for (const s of feet) if (occ === 'j' || shoeWith(s, top, bottom, l.mid, l.outer)) { const v = score({ top, bottom, ...l, shoes: s }, occ, ctx); if (v) return [v.total, l]; } return null; }).filter(Boolean).sort((a, b) => b[0] - a[0]);
        sets = rated.slice(0, 5).map(x => x[1]);
      }
      sets.forEach(put);
    }
  }
  // Your own outfits join in as they are, whatever the rules say, as long as the pieces are here and the weather allows.
  for (const m of anchor ? [] : ctx.mine || []) if (m.occ === occ) {
    const p = Object.fromEntries(Object.entries(m.ids).filter(([, id]) => id).map(([k, id]) => [k, items.find(i => i.id === id)])), key = keyOf(p);
    if (!Object.values(p).every(i => i && usable(i)) || !((p.top && p.bottom) || p.full) || !weatherAllows(p, occ, ctx.weather, ctx.time) || (!ctx.any && recent.has(coreKey(p)))) continue;
    const at = out.findIndex(o => o.key === key); if (at >= 0) out.splice(at, 1);
    out.push({ p, occ, key, core: coreKey(p), score: 1 + (date && !ctx.any ? turn(p, date) : 0), mine: 1, parts: score(p, occ, {}) || { level: dressOf(p) } });
  }
  return out.sort((a, b) => b.score - a.score);
}

// ---------- making one yourself ----------
// Do these pieces belong together, as far as they are chosen?
const SOME_LOWERS = [['jeans', 'indigo'], ['chino', 'beige'], ['chino', 'navy'], ['dress', 'grey'], ['dress', 'navy'], ['cargo', 'navy']].map(([kind, colour]) => ({ kind, colour, lab: COLOURS[colour][1], dress: KINDS[kind].dress, warm: KINDS[kind].warm, bold: 0, pattern: 'plain' }));
export function goes(p) {
  if (p.full) return !p.shoes || is(p.shoes, 'chappal', 'khussa', 'loafer', 'derby', 'oxford', 'sandal', 'boot');
  if (p.top && p.bottom && (!topWithBottom(p.top, p.bottom) || !layerWith(p.mid || null, p.outer || null, p.top, p.bottom))) return false;
  if (p.bottom && p.shoes && !(p.top ? shoeWith(p.shoes, p.top, p.bottom, p.mid, p.outer) : shoeBottom(p.shoes, p.bottom) >= .5)) return false;
  if (p.top && !p.bottom && (p.mid || p.outer) && !SOME_LOWERS.some(b => topWithBottom(p.top, b) && layerWith(p.mid || null, p.outer || null, p.top, b))) return false;
  if (p.bottom && !p.top) for (const l of [p.mid, p.outer]) if (l && !is(p.bottom, 'jeans') && topBottom(l, p.bottom) < .4) return false;
  return calm(p) !== null;
}
// Which occasions an outfit is right for, best first.
export const goodFor = p => Object.keys(OCCASIONS).map(occ => { const s = Math.max(...['day', 'night'].map(time => score(p, occ, { time })?.total || 0)); return [occ, s]; }).filter(x => x[1] >= .72).sort((a, b) => b[1] - a[1]).map(x => x[0]);

// Every good outfit for an occasion, once each: today's weather first, then the ones for other weather.
const lookOf = o => [o.p.top, o.p.bottom, o.p.mid, o.p.outer, o.p.full].map(i => i?.id || '').join('.');
export function everyOutfit(occ, ctx, first = []) {
  const seen = new Set(first.map(lookOf)), out = [...first];
  for (const weather of ctx.weather ? [ctx.weather, null] : [null]) for (const o of build(occ, { ...ctx, weather, all: true, any: true })) {
    const k = lookOf(o); if (seen.has(k) || o.score < .72) continue;
    seen.add(k); out.push(o);
  }
  return out;
}

// Picks n that are properly different from each other.
export function variety(all, n) {
  const got = [], keep = o => got.length < n && !got.includes(o) && got.push(o);
  const main = o => (o.p.top || o.p.full).id, low = o => o.p.bottom?.id || o.p.outer?.id, most = Math.max(2, Math.ceil(n * .3));
  const tired = o => !o.p.full && o.p.outer && got.filter(g => g.p.outer && garment(g.p.outer) === garment(o.p.outer)).length >= most;       // not the same jacket every time
  for (const o of all) if (got.length < n && !got.some(g => main(g) === main(o)) && got.filter(g => low(g) === low(o)).length < Math.max(2, n / 5) && !tired(o)) keep(o);
  for (const o of all) if (got.length < n && !got.some(g => g.core === o.core) && !tired(o)) keep(o);
  for (const o of all) if (got.length < n && !got.some(g => g.core === o.core)) keep(o);
  for (const o of all) if (got.length < n) keep(o);
  return got;
}
// Keeps the order roughly as it is, but never the same trousers, jacket or top close together when that can be avoided.
export function spaced(list) {
  const left = [...list], out = [], parts = o => [o.p.bottom, o.p.outer, o.p.mid, o.p.top, o.p.full].filter(Boolean).map(garment);
  while (left.length) {
    const near = out.slice(-3).flatMap(parts); let at = 0, least = 9;
    for (let k = 0; k < Math.min(70, left.length) && least; k++) { const n = parts(left[k]).filter(x => near.includes(x)).length; if (n < least) { least = n; at = k; } }
    out.push(left.splice(at, 1)[0]);
  }
  return out;
}
// Quick yes or no: is there anything at all for this occasion?
export const anything = (occ, ctx) => build(occ, { ...ctx, first: true }).length > 0;
export const dayOptions = (occ, ctx, n = 10) => variety(build(occ, ctx), n);

// Up to twenty ways to wear one piece, by day or after dark. Fewer when there are not twenty good ones.
const LOOK = ['o', 's', 'd', 'c', 'y', 'v', 'm', 'w', 'e', 'p', 't', 'k', 'h', 'g', 'j'];
export function waysToWear(id, ctx, n = 20) {
  const item = ctx.items.find(i => i.id === id), slot = slotOf(item);
  if (item.kind === 'scarf') return waysWithScarf(item, ctx, n);
  if (slot === 'extra') return [];
  const best = new Map(), look = lookOf;
  for (const occ of LOOK) if (hasTime(occ, ctx.time) && (occ !== 'j' || spare(item))) for (const o of build(occ, { ...ctx, anchor: id, any: true, weather: null, event: null })) {
    if (!ctx.all && o.p.mid && o.p.outer && slot !== 'mid' && slot !== 'outer') continue;                          // keep these simple: one layer
    const s = o.score - (occ === 'j' ? 0 : LOOK.indexOf(occ)) * .003 - (['t', 'k', 'h'].includes(occ) ? .04 : 0), k = look(o), had = best.get(k);
    if (!had || had.rank < s) best.set(k, { ...o, rank: s });
  }
  const all = [...best.values()].sort((a, b) => b.rank - a.rank), got = [], count = {}, bar = item.loud ? .56 : .74;
  if (ctx.all) return all.filter(o => o.rank >= bar - .02);                        // everything good, best first
                          // a loud piece still gets its quietest matches
  const parts = o => Object.entries(o.p).filter(([k, i]) => i && i.id !== id && k !== 'shoes' && !(k === 'top' && o.p.mid && is(i, 'tee'))).map(([, i]) => garment(i));
  for (const most of [2, 3, 4]) for (const o of all) {
    if (got.length >= n) break;
    if (o.rank < bar || got.includes(o) || parts(o).some(i => (count[i] || 0) >= most)) continue;
    got.push(o); parts(o).forEach(i => { count[i] = (count[i] || 0) + 1; });
  }
  // best first, but never two of the same colour side by side when that can be avoided
  const left = got.sort((a, b) => b.rank - a.rank), out = [], shade = o => (slot === 'bottom' || slot === 'shoes' ? o.p.top || o.p.full : o.p.bottom || o.p.outer)?.colour;
  while (left.length) { const last = out[out.length - 1], k = last ? left.findIndex(o => shade(o) !== shade(last)) : 0; out.push(...left.splice(Math.max(0, k), 1)); }
  return out;
}

// The outfits a scarf finishes: cold weather ones, with a jacket or a sweater for it to go over.
function waysWithScarf(scarf, ctx, n) {
  const best = new Map();
  for (const occ of LOOK) if (hasTime(occ, ctx.time)) for (const o of build(occ, { ...ctx, any: true, weather: null, event: null })) {
    const s = scarfWith(scarf, o.p, occ); if (s < .6 || o.score < .74) continue;
    const rank = o.score + s * .06 + (is(o.p.outer, 'coat') ? .05 : 0) - LOOK.indexOf(occ) * .003, k = lookOf(o), had = best.get(k);
    if (!had || had.rank < rank) best.set(k, { ...o, rank, scarf });
  }
  const all = [...best.values()].sort((a, b) => b.rank - a.rank);
  return ctx.all ? all : spaced(variety(all, n));
}

// What is stopping an occasion from having any outfit.
export function missingFor(occ, items, event) {
  const own = slot => items.filter(i => slotOf(i) === slot && !['gone'].includes(i.status));
  const has = kinds => items.some(i => kinds.includes(i.kind) && i.status !== 'gone');
  if (occ === 'g') return listOf([!has(['jogger', 'shorts']) && 'joggers or shorts', !has(['runner']) && 'running shoes', !has(['tee', 'active']) && 'a T-shirt'].filter(Boolean)) || null;
  if (occ === 'w' || occ === 'e' || occ === 'm') return has(occ === 'm' ? ['suit', 'dress'] : ['kameez', 'suit', 'sherwani']) ? null : occ === 'm' ? 'dress trousers or a suit' : 'a shalwar kameez or a suit';
  return listOf([!own('top').length && 'a top', !own('bottom').length && 'trousers', occ !== 'h' && !own('shoes').length && 'shoes'].filter(Boolean)) || null;
}

// ---------- words ----------
export const outfitName = p => cap(listOf([p.full, p.top, p.mid, p.outer, p.bottom, p.shoes].filter(Boolean).map(said)));
export function why(o, w, time) {
  const { p, occ } = o, bits = [];
  if (occ === 'j') { const old = [p.bottom, p.top, p.mid, p.outer, p.shoes].filter(i => spare(i)); return old.length ? `${cap(listOf(old.map(i => 'the ' + said(i))))} can take the dirt.` : 'Nothing here is marked for rough jobs yet, so these are the simplest you own.'; }
  if (p.full) {
    if (p.outer) bits.push(`The ${kindOf(p.outer).label.toLowerCase()} makes it more formal${w && feelsFor(w, occ, time) < 20 ? ' and adds warmth' : ''}.`);
    else bits.push(`${cap(COLOURS[p.full.colour][0].toLowerCase())} on its own is plain and right for this.`);
  } else {
    const d = p.top.lab[0] - p.bottom.lab[0], loud = [p.top, p.bottom].find(strong);
    if (p.mid?.bold > 1) bits.push(`The ${said(p.mid)} is the only pattern, so everything around it is plain.`);
    else if (p.bottom.kind === 'suit') { if (d > 30) bits.push('A light shirt keeps the suit crisp.'); }
    else if (loud) bits.push(`The ${COLOURS[loud.colour][0].toLowerCase()} is the one strong colour, and the rest stays quiet.`);
    else if (d > 16) bits.push('Light on top and darker below keeps it clear and easy.');
    else if (d < -16) bits.push('Dark on top and lighter below, a relaxed contrast.');
    else bits.push('Close in tone, so it looks quiet and pulled together.');
    if (p.outer?.kind === 'blazer') bits.push(p.bottom.kind === 'jeans' ? 'The blazer lifts the jeans.' : 'The blazer makes it properly smart.');
    if (p.bottom.kind === 'suit') bits.push('A full suit is the most formal thing you own.');
    if (p.outer?.kind === 'waistcoat') bits.push('The waistcoat gives it a wedding look without a full suit.');
    if (p.top.bold >= 2) bits.push(`The ${p.top.pattern === 'graphic' ? 'print' : p.top.pattern} is the only pattern, so everything else is plain.`);
  }
  if (w) {
    const f = Math.round(feelsFor(w, occ, time)), short = targetWarmth(f) - warmthOf(p), l = p.outer || p.mid;
    if (occ !== 'g' && occ !== 'h' && short > .2 && !(w.rain >= 50 && p.outer?.rain !== 1 && !p.outer)) bits.push(l ? `It feels like ${f}°, so wear something warm under the ${kindOf(l).label.toLowerCase().replace('casual ', '')}.` : ['m', 'w', 'e', 'f', 'd', 's', 'y'].includes(occ) ? `It feels like ${f}°, so wear a jacket on the way.` : `It feels like ${f}°, so take a jacket.`);
    else if (l && f < 22 && !p.full) bits.push(`The ${kindOf(l).label.toLowerCase().replace('casual ', '')} is enough for ${f}°.`);
    if (w.rain >= 50 && p.outer?.rain) bits.push(`The ${kindOf(p.outer).label.toLowerCase().replace('casual ', '')} keeps the rain off.`);
    else if (w.rain >= 50 && occ !== 'h') bits.push('Rain is likely, so take a rain jacket.');
  }
  return bits.join(' ');
}
// How to put it on: tucked or not, belt, socks, sleeves.
export function howTo(o, w) {
  const { p, occ } = o, bits = [];
  if (p.full) return p.outer?.kind === 'waistcoat' ? 'Keep the waistcoat buttoned and shorter than the kameez.' : null;
  const smart = ['o', 's', 'd', 'y', 'v', 'm', 'w', 'e', 'f'].includes(occ), s = p.shoes;
  const tuck = smart && p.top.kind === 'shirt' && p.bottom.kind !== 'jeans' && p.bottom.kind !== 'cargo' && (p.top.dress >= 5 || occ === 'm') || p.bottom.kind === 'dress';
  const leather = s && (s.leather || kindOf(s).leather);
  const belt = leather ? (s.colour === 'black' ? 'a black belt' : 'a brown belt') : p.bottom.colour === 'black' || p.bottom.colour === 'charcoal' ? 'a black belt' : null;
  if (tuck) bits.push(`Tuck the ${p.top.kind === 'shirt' ? 'shirt' : 'top'} in${belt ? ', with ' + belt : ''}`);
  else if (smart || occ === 'c') bits.push(`Leave the ${p.top.kind === 'shirt' ? 'shirt' : 'top'} out`);
  const socks = !s ? null : leather ? 'dark socks' : ['runner', 'sneaker', 'slipon', 'casualshoe'].includes(s.kind) ? 'low socks' : null;
  if (bits.length && socks) bits[0] += `${tuck && belt ? ' and ' : ', with '}${socks}`;
  if (p.top.long && p.top.kind === 'shirt' && w && feelsFor(w, occ) >= 25 && occ !== 'm') bits.push('Roll the sleeves twice in this heat');
  return bits.length ? bits.join('. ') + '.' : null;
}

// ---------- extras that finish an outfit ----------
// How well a scarf suits an outfit, 0 when it does not: one pattern, one strong colour, and something for it to sit on.
export function scarfWith(s, p, occ) {
  if (['g', 'h', 'k', 'j'].includes(occ)) return 0;
  const on = p.outer || p.mid, seen = [p.top, p.mid, p.outer, p.bottom, p.full].filter(i => i && !(i === p.top && p.mid && is(i, 'tee')));
  if (!on || is(p.mid, 'hoodie') || is(on, 'waistcoat', 'shawl') || on.linen || on.hood || on.rain > 1 || seen.some(i => i.loud)) return 0;
  if (s.bold && (seen.some(i => i.bold) || ['m', 'w', 'f'].includes(occ))) return 0;
  if (accent(s) && (occ === 'f' || seen.some(accent) || seen.some(i => i.colour === 'olive'))) return 0;
  return s.bold ? .95 : neighbours(s, on) * (accent(s) ? 1 : .92);
}
export function extrasFor(o, items, w) {
  const { p, occ } = o, ok = i => slotOf(i) === 'extra' && i.status === 'clean', leather = p.shoes && (p.shoes.leather || kindOf(p.shoes).leather), out = [];
  const near = (list, v) => list.sort((a, b) => Math.abs(a.dress - v) - Math.abs(b.dress - v))[0];
  if (!p.full && !['g', 'h'].includes(occ)) {
    const belts = items.filter(i => ok(i) && i.kind === 'belt' && (!leather || (i.colour === 'black') === (p.shoes.colour === 'black')));
    if (belts.length) out.push(near(belts, o.parts.level));
  }
  const watches = items.filter(i => ok(i) && i.kind === 'watch' && Math.abs(i.dress - o.parts.level) < 4);
  if (watches.length) out.push(near(watches, o.parts.level));
  if (['c', 'g', 't'].includes(occ)) { const c = items.filter(i => ok(i) && i.kind === 'cap'); if (c.length) out.push(near(c, 2)); }
  if (['c', 't'].includes(occ) && w && w.rain < 30) { const c = items.filter(i => ok(i) && i.kind === 'sunglasses'); if (c.length) out.push(c[0]); }
  if (o.scarf) out.push(items.find(i => i.id === o.scarf.id) || o.scarf);
  else if (w && feelsFor(w, occ, o.time) < 13) {                                                     // they take turns, the ones not worn yet first
    const c = items.filter(i => ok(i) && i.kind === 'scarf').map(i => [i, scarfWith(i, p, occ)]).filter(x => x[1] >= .6).map(([i, v]) => [i, v + (i.last ? 0 : .15) + hash(i.id + keyOf(p)) * .4]).sort((a, b) => b[1] - a[1]);
    if (c.length) out.push(c[0][0]);
  }
  return out.filter(Boolean);
}

// ---------- the week ----------
// days: [{ date, occ, event, weather, fixed }]. Each day uses up clean clothes, so later days only get what is left.
export function planDays(days, ctx) { const next = planner(ctx); return days.map(next); }
// The same, a day at a time, so the first day can be shown before the rest is worked out.
export function planner(ctx) {
  const items = ctx.items.map(i => ({ ...i })), log = [...(ctx.log || [])];
  let last = null, begun = false; const coats = [];                                                                              // which jacket on which day
  return d => {
    const c = { ...ctx, items, log, time: d.time || usualTime(d.occ), date: d.date, weather: d.weather, event: d.event, ironOk: begun }; begun = true;
    let pick = null, options = [];
    if (d.fixed) {
      const by = id => items.find(i => i.id === id), f = Object.fromEntries(Object.entries(d.fixed).filter(([, v]) => v).map(([k, v]) => [k, by(v)]));
      if ((f.full || (f.top && f.bottom)) && Object.values(f).every(i => i && i.status === 'clean')) pick = { p: f, occ: d.occ, key: keyOf(f), core: coreKey(f), score: 1, parts: score(f, d.occ, c) || { level: dressOf(f) }, fixed: true };
    }
    const all = build(d.occ, c).map(o => {
      let v = o.score;
      if (last) { if (o.p.bottom && o.p.bottom.id === last.bottom?.id) v -= .1; for (const l of [o.p.outer, o.p.mid]) if (l) { const back = [...coats].reverse().findIndex(c => c.includes(garment(l))); if (back >= 0) v -= [.10, .06, .04, .03][back] || .02; } if (o.p.shoes && o.p.shoes.id === last.shoes?.id) v -= o.p.shoes.leather ? .1 : .05; }
      return { ...o, score: v };
    }).sort((a, b) => b.score - a.score);
    options = variety(all, 10);
    if (pick) options = [pick, ...options.filter(o => o.key !== pick.key)].slice(0, 10);
    else pick = options[0] || null;
    if (pick) {
      last = pick.p; coats.push([pick.p.outer, pick.p.mid].filter(Boolean).map(garment));
      log.push({ date: d.date, occ: d.occ, ids: idsOf(pick.p) });
      for (const i of partsOf(pick.p)) {
        const limit = washLimit(i, d.weather?.max ?? 20), worn = (i.worn || 0) + 1;
        for (const x of items) if (garment(x) === garment(i)) { x.last = d.date; if (limit) { x.worn = worn; if (worn >= limit) x.status = 'wash'; } }
      }
    }
    return { ...d, pick, options };
  };
}

// ---------- packing for a trip: few things, many outfits ----------
export function packTrip(days, ctx) {
  const chosen = new Map(), items = ctx.items.map(i => ({ ...i })), out = [], weight = { top: .02, bottom: .10, shoes: .16, outer: .10, mid: .08, full: .04 };
  let used = [];
  for (const d of days) {
    const all = build(d.occ, { ...ctx, items, time: usualTime(d.occ), date: d.date, weather: d.weather, log: used, ironOk: true });
    let best = null;
    for (const o of all.slice(0, 1500)) {
      let v = o.score;
      for (const [slot, i] of Object.entries(o.p)) if (i && !chosen.has(i.id) && !chosen.has(i.side)) v -= slot === 'outer' && feelsFor(d.weather, d.occ) < 19 ? .045 : weight[slot] || 0;
      if (!best || v > best.v) best = { ...o, v };
    }
    out.push({ ...d, pick: best });
    if (!best) continue;
    used = [...used, { date: d.date, ids: idsOf(best.p) }];
    for (const i of partsOf(best.p)) {
      if (![...chosen.values()].some(x => garment(x) === garment(i))) chosen.set(i.id, i);
      const limit = washLimit(i, d.weather?.max ?? 20), worn = (i.worn || 0) + 1;
      if (limit) for (const x of items) if (garment(x) === garment(i)) { x.worn = worn; if (worn >= limit) x.status = 'wash'; }
    }
  }
  return { days: out, items: [...chosen.values()] };
}

// ---------- what is missing ----------
const make = (kind, colour, name, x = {}) => ({ id: 'idea-' + kind + '-' + colour, name, kind, colour, lab: COLOURS[colour][1], pattern: 'plain', bold: 0, dress: KINDS[kind].dress, warm: KINDS[kind].warm, fit: 'right', status: 'clean', ...x });
export const IDEAS = [
  make('kameez', 'white', 'White shalwar kameez', { first: .3, why: 'Friday prayers, Eid and weddings all start here.' }),
  make('kameez', 'charcoal', 'Charcoal shalwar kameez', { why: 'A darker one for evening weddings and winter Fridays.' }),
  make('waistcoat', 'black', 'Black waistcoat', { why: 'It turns a plain shalwar kameez into wedding clothes.' }),
  make('chappal', 'brown', 'Brown Peshawari chappal', { why: 'The natural shoe for shalwar kameez, and fine with jeans.' }),
  make('sweater', 'charcoal', 'Charcoal crew neck sweater', { why: 'A warm layer to wear under a jacket in the cold weeks.' }),
  make('sweater', 'cream', 'Cream sweater', { why: 'Warm, and light enough to go over a dark shirt.' }),
  make('blazer', 'navy', 'Navy blazer', { why: 'It lifts chinos and plain shirts for dinners and meetings.' }),
  make('coat', 'charcoal', 'Charcoal coat', { why: 'For the cold weeks, when a light jacket is not enough.' }),
  make('shirt', 'white', 'Plain white shirt', { dress: 6.5, long: 1, why: 'It goes with every pair of trousers.' }),
  make('shirt', 'lightblue', 'Plain light blue shirt', { dress: 6.2, long: 1, why: 'Smart without being stiff, and easy with navy or grey.' }),
  make('dress', 'charcoal', 'Charcoal dress trousers', { why: 'For formal days, with a plain shirt and leather shoes.' }),
  make('dress', 'grey', 'Grey wool trousers', { why: 'They sit well under almost any shirt.' }),
  make('loafer', 'brown', 'Brown leather loafers', { why: 'Smart, and quick to slip off at the mosque.' }),
  make('sneaker', 'white', 'Plain white sneakers', { why: 'Cleaner looking than running shoes with jeans and chinos.' }),
  make('jogger', 'charcoal', 'Charcoal joggers', { why: 'For the gym, with running shoes and a T-shirt.' }),
  make('overshirt', 'olive', 'Olive overshirt', { why: 'A light layer for spring and autumn evenings.' }),
  make('tee', 'white', 'Plain white T-shirt', { dress: 3.2, why: 'A plain one goes with everything, on its own or under a layer.' }),
  make('suit', 'navy', 'Navy suit', { why: 'For a Walima or a formal dinner.' })
];
const GOOD = .84, CARE = { o: 1.1, c: 1, d: .8, m: .5, p: 1, e: .8, w: 1, t: .2, g: .8, h: .3 };
const COLD = { day: 9, eve: 7, max: 14, min: 4, rain: 10 };
// A new outfit here means a new top and trousers pairing, whichever shoes suit it best.
export function newOutfits(item, ctx) {
  const mine = { ...item, status: 'clean' }, seen = new Set(), with_ = { ...ctx, items: [...ctx.items.filter(i => i.id !== item.id), mine], anchor: item.id, any: true, weather: null, event: null, layers: false };
  const mates = { Tops: new Set(), Bottoms: new Set(), Shoes: new Set(), Layers: new Set(), Eastern: new Set() }, by = {};
  for (const occ of ['o', 's', 'c', 'd', 'm', 'p', 'e', 'w', 'g', 'h', 'k']) for (const o of build(occ, with_)) if (o.score >= (['g', 'h', 'k'].includes(occ) ? .74 : GOOD)) {
    seen.add(o.core); by[occ] = Math.max(by[occ] || 0, o.score);
    for (const i of partsOf(o.p)) if (i.id !== item.id && (!ctx.counted || ctx.counted.has(i.id))) mates[groupOf(i)]?.add(i.id);
  }
  return { count: seen.size, by, mates: Object.fromEntries(Object.entries(mates).map(([k, v]) => [k, v.size])) };
}
// Greedy: add the piece that helps most, then look again, as in the capsule wardrobe research.
export function whatIsMissing(ctx, n = 6) {
  const items = ctx.items.filter(i => i.status !== 'gone' && slotOf(i) !== 'extra').map(i => ({ ...i, status: 'clean' }));
  const tops = items.filter(i => slotOf(i) === 'top'), step = Math.max(1, Math.ceil(tops.length / 12));
  let list = items.filter(i => slotOf(i) !== 'top' || tops.indexOf(i) % step === 0);           // a sample of tops keeps this quick on a phone
  const base = { ...ctx, any: true, event: null, votes: {}, log: [], date: null }, keys = [...Object.keys(CARE), 'cold'];
  const look = (key, all, anchor) => {
    const cold = key === 'cold', occ = cold ? 'c' : key, seen = new Set(); let best = 0;
    for (const o of build(occ, { ...base, items: all, anchor, weather: cold ? COLD : null, layers: cold || key === 'w' || key === 'e' })) {
      if (o.score < (cold ? .8 : .7) || (cold && o.parts.weather < .85)) continue;
      seen.add(o.core); best = Math.max(best, o.score);
    }
    return [seen.size, best];
  };
  // How well an occasion is served: a few different outfits, and at least one that is really right.
  const worth = (key, [count, best]) => (CARE[key] ?? 1.1) * (Math.min(1, Math.log(1 + count) / Math.log(25)) + 2.2 * clamp((best - .7) / .28));
  const now = Object.fromEntries(keys.map(k => [k, look(k, list)]));
  const owned = new Set(items.map(i => i.kind + i.colour)), ideas = IDEAS.filter(i => !owned.has(i.kind + i.colour)), out = [];
  for (let k = 0; k < n && ideas.length; k++) {
    let best = null;
    for (const i of ideas) {
      const then = {}, all = [...list, i]; let g = 0;
      for (const key of keys) {
        if (['jogger'].includes(i.kind) && !['g', 'h', 'c'].includes(key)) continue;
        const [c, b] = look(key, all, i.id);
        if (!c) continue;
        then[key] = [now[key][0] + c, Math.max(now[key][1], b)];
        g += worth(key, then[key]) - worth(key, now[key]);
      }
      g += (i.first || 0) - (i.kind === 'coat' || i.kind === 'suit' ? .4 : 0);                                     // big purchases need a clearer reason
      if (!best || g > best.g) best = { i, g, then };
    }
    if (best.g < .03) break;
    ideas.splice(ideas.indexOf(best.i), 1);
    list = [...list, best.i]; Object.assign(now, best.then);
    out.push({ item: best.i, gain: best.g });
  }
  const all = [...items, ...out.map(o => o.item)], counted = new Set(items.map(i => i.id));     // only what is owned is counted, never another suggestion
  return out.map(o => ({ ...o, mates: newOutfits(o.item, { ...ctx, votes: {}, log: [], items: all, counted }).mates }));
}
export function similarTo(item, items) {
  return items.filter(i => i.id !== item.id && i.status !== 'gone' && slotOf(i) === slotOf(item) && (i.kind === item.kind || slotOf(i) === 'outer') && i.pattern === item.pattern && dE(i.lab, item.lab) < 15).sort((a, b) => dE(a.lab, item.lab) - dE(b.lab, item.lab))[0] || null;
}

// ---------- reminders about the clothes themselves ----------
export function forgotten(items, date, days = 45) {
  return items.filter(i => i.status === 'clean' && !i.same && !['Extras', 'Eastern'].includes(groupOf(i)) && i.fit !== 'tight' && i.cond !== 'rough' && daysBetween(i.last || i.added || date, date) >= days).sort((a, b) => (a.last || a.added) < (b.last || b.added) ? -1 : 1);
}
export function season(items, date) {
  const m = parse(date).getMonth() * 100 + parse(date).getDate(), warmThings = i => !i.same && (['sweater', 'hoodie', 'coat', 'shawl'].includes(i.kind) || (i.kind === 'jacket' && i.warm > .26 && !(i.rain > 1)) || (i.kind === 'blazer' && i.warm >= .4));
  if (m >= 315 && m <= 515) { const a = items.filter(i => i.status === 'clean' && warmThings(i)); return a.length ? { move: 'store', items: a } : null; }      // mid April to mid June
  if (m >= 910 && m <= 1015) { const a = items.filter(i => i.status === 'stored' && !i.same); return a.length ? { move: 'bring', items: a } : null; }                       // mid October to mid November
  return null;
}

// Usual weather in Rawalpindi and Islamabad by month (night low, day high), used only when there is no forecast.
const USUAL = [[4, 17.5], [7, 19], [11, 24], [16, 30], [21, 36], [24, 38], [24, 35], [24, 33.5], [21, 33], [14, 30.5], [8.5, 25], [4.5, 19.5]];
export function usualWeather(date) {
  const [lo, hi] = USUAL[parse(date).getMonth()];
  return { day: hi - (hi - lo) * .22, eve: lo + (hi - lo) * .42, min: lo, max: hi, rain: 10, text: 'usual for ' + parse(date).toLocaleDateString('en-GB', { month: 'long' }), usual: true };
}
