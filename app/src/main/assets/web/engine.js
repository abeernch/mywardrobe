// The outfit rules. Plain functions, no screen code, so they can be tested on their own.
//
// Two steps, from the colour and dress code research: first drop anything that breaks a firm rule (occasion,
// how dressy the pieces are, weather, clothes in the wash), then score what is left:
//   0.30 colour + 0.20 dressiness match + 0.20 occasion + 0.15 weather + 0.10 pattern and fit + 0.05 rest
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
  sweater:    { label: 'Sweater', group: 'Layers', slot: 'mid', dress: 5, warm: .30, wash: 4 },
  hoodie:     { label: 'Hoodie or sweatshirt', group: 'Layers', slot: 'mid', dress: 3, warm: .32, wash: 3 },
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
  c: { name: 'Casual day out', low: 2, mid: 3.9, high: 5.8 },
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
  h: { name: 'At home', low: 1.5, mid: 2.9, high: 5 }
};
export const EVENTS = ['Mehndi', 'Nikah', 'Barat', 'Walima'];
// Every category the Outfits screen shows, in its groups. A wedding is four categories, one for each event.
export const CATEGORIES = [
  ['Every day', ['o', 's', 'c', 'v', 't', 'h']],
  ['Evenings out', ['d', 'y']],
  ['Formal and weddings', ['m', 'w:Mehndi', 'w:Nikah', 'w:Barat', 'w:Walima']],
  ['Faith and family', ['p', 'e', 'f']],
  ['Active', ['k', 'g']]
];
export const category = key => { const [occ, event] = key.split(':'); return { key, occ, event: event ? { event } : null, name: event || OCCASIONS[occ].name }; };
export const TELLS = {
  o: 'Neat, comfortable, and anything but shorts.', s: 'A shirt or polo with good trousers, and often a blazer.', c: 'Jeans or chinos with whatever feels easy.', v: 'Tidy and relaxed, nothing loud.', t: 'Soft trousers and shoes that are easy to take off.', h: 'The most comfortable things you own.',
  d: 'A step up from the office, a little darker.', y: 'Dinner clothes with some colour in them.', m: 'For interviews, ceremonies and big meetings. A plain shirt, dress trousers and leather shoes.',
  'w:Mehndi': 'The most colourful and relaxed of the four.', 'w:Nikah': 'Lighter colours, neat and modest.', 'w:Barat': 'The dressiest evening. Dark and formal.', 'w:Walima': 'Formal, in darker or cooler colours.',
  p: 'Clean, modest and loose enough to pray in.', e: 'Your best shirt and trousers until there is a shalwar kameez.', f: 'Plain and quiet colours only.', k: 'Things that can get dusty, with room to move.', g: 'A T-shirt, joggers or shorts, and running shoes.'
};
export const STATUS = { clean: 'Clean', wash: 'In the wash', iron: 'Needs ironing', tailor: 'At the tailor', lent: 'Lent out', stored: 'Stored for the season', gone: 'Given away' };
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
export const feelsFor = (w, occ) => w ? (OCCASIONS[occ].evening ? w.eve : w.day) : null;

function weatherScore(p, occ, w) {
  if (!w) return .75;
  const feels = feelsFor(w, occ), gap = warmthOf(p) - targetWarmth(feels);
  let v = 1 - (gap > 0 ? gap / .45 : -gap / .75);
  if (occ === 'g') v = .8;
  if (w.rain >= 50) {
    if (p.outer?.rain) v = Math.min(v, .85) + (p.outer.rain > 1 ? .35 : .1);
    if (p.bottom && p.bottom.lab[0] > 68) v -= .3;
    if (['runner', 'casualshoe', 'slipon', 'sneaker'].includes(p.shoes?.kind)) v -= .12;
  } else if (p.outer?.rain > 1) v -= .2;
  if (feels >= 32 && p.top && p.top.lab[0] < 22) v -= .15;
  if (p.outer?.kind === 'jacket' && occ === 'o' && w.rain < 50 && feels >= 13) v -= .3;
  return clamp(v, 0, 1.2);
}

// ---------- firm rules ----------
const plainish = i => i.pattern === 'plain' || i.bold < 1;
// Jackets, blazers and waistcoats: where they belong and in what weather.
function layerFits(outer, occ, w) {
  const feels = feelsFor(w, occ), k = outer.kind;
  if (k === 'blazer') {
    if (['g', 'h', 'k', 't'].includes(occ)) return false;
    if (w && ((outer.linen && feels < 15) || (outer.warm >= .4 && feels > 22) || (outer.warm >= .3 && feels > 28))) return false;
  }
  if (k === 'coat' && (['g', 'h', 'k'].includes(occ) || (w && feels > 16))) return false;
  if (k === 'waistcoat' && (['g', 'h', 'k', 't', 'o', 'c', 's', 'v', 'm', 'p'].includes(occ))) return false;
  if (k === 'jacket') {                                       // casual jackets stay off smart outfits: worn on the way only
    if (['m', 'w', 'e', 'f', 'h'].includes(occ)) return false;
    if (outer.dress < ({ d: 4.7, s: 4.2, y: 3.8, v: 3.4, p: 3.4, o: 3 })[occ]) return false;
    if (outer.sport ? !['g', 'k', 'c', 't'].includes(occ) : occ === 'g') return false;
    if (w && !(w.rain >= 50 && outer.rain) && ((outer.warm >= .5 && feels > 15) || (outer.warm >= .4 && feels > 19) || (outer.warm >= .3 && feels > 23))) return false;
  }
  return true;
}
const MUTED = ['white', 'cream', 'beige', 'brown', 'lightgrey', 'grey', 'charcoal', 'black', 'navy', 'lightblue', 'midblue', 'olive'];
const quiet = i => !i || (MUTED.includes(i.colour) && i.bold < 2 && i.pattern !== 'graphic' && i.pattern !== 'stripe');
function allowed(p, occ, w, ev) {
  const { top, bottom, mid, outer, shoes, full } = p;
  if (outer && !(full && outer.kind === 'waistcoat') && !layerFits(outer, occ, w)) return false;
  const all = [top, mid, outer, bottom, full, shoes].filter(Boolean);
  const feels = feelsFor(w, occ);
  if (all.some(i => i.fit === 'tight')) return false;
  if (w) {
    if (feels >= 26 && (mid || (outer && !(w.rain >= 50 && outer.rain) && !['waistcoat', 'blazer'].includes(outer.kind)))) return false;
    if (feels >= 38 && warmthOf(p) > .8) return false;
    if (w.rain >= 50 && shoes && (kindOf(shoes).suede || shoes.suede || shoes.kind === 'khussa')) return false;
    if (feels < 16 && bottom?.kind === 'shorts' && occ !== 'g') return false;
    if (outer?.rain > 1 && w.rain < 30 && feels > 21) return false;
  }
  if (full) {
    if (['g', 'h', 't', 'k'].includes(occ) && full.kind !== 'kameez') return false;
    if (occ === 'g' || occ === 'k' || (occ === 'm' && !outer && full.kind === 'kameez')) return false;
    if (full.kind === 'sherwani' && (occ !== 'w' || ev?.role !== 'family')) return false;
    if (outer && !['waistcoat', 'shawl', 'coat', 'blazer'].includes(outer.kind)) return false;
    if (mid || (shoes && !['chappal', 'khussa', 'loafer', 'derby', 'oxford', 'sandal', 'boot'].includes(shoes.kind))) return false;
    if (shoes?.kind === 'sandal' && !['h', 'p'].includes(occ)) return false;
    if (occ === 'f' && (!quiet(full) || !quiet(outer) || shoes?.kind === 'khussa')) return false;
    return true;
  }
  if (bottom.kind === 'suit' && ((outer && outer.kind !== 'coat') || mid || top.kind !== 'shirt' || !top.long || top.dress < 5.5 || top.bold > 1 || !['m', 'w', 'd', 'e'].includes(occ))) return false;
  if (mid && mid.bold > 1 && (top.bold || ['m', 'w', 'e', 'f'].includes(occ))) return false;
  if (outer?.kind === 'coat' && (mid?.kind === 'hoodie' || bottom.dress < 4 || top.pattern === 'graphic' || ['runner', 'sandal'].includes(shoes?.kind))) return false;
  if (outer?.kind === 'shawl') return false;
  if (outer?.kind === 'waistcoat' && (top.kind !== 'shirt' || !top.long || top.bold > 1 || bottom.dress < 6)) return false;
  if (outer?.kind === 'blazer' && (mid?.kind === 'hoodie' || mid?.bold > 1 || top.pattern === 'graphic' || (top.kind === 'shirt' && !top.long) || bottom.dress < 3.9 || ['runner', 'sandal'].includes(shoes?.kind) || !(plainish(outer) || plainish(top)))) return false;
  if (outer?.kind === 'blazer' && bottom.kind !== 'jeans' && (outer.colour === bottom.colour || dE(outer.lab, bottom.lab) < 13)) return false;                    // too close to tell apart, it looks like a suit that does not match
  if (outer?.sport && (mid || !['tee', 'polo', 'active'].includes(top.kind) || !['jeans', 'cargo', 'jogger', 'shorts'].includes(bottom.kind) || !['runner', 'slipon', 'sneaker'].includes(shoes?.kind))) return false;
  if (outer?.hood && mid?.kind === 'hoodie') return false;
  if (mid?.kind === 'hoodie' && top.kind !== 'tee') return false;
  if (shoes && (shoes.kind === 'khussa' || (shoes.kind === 'chappal' && !['jeans', 'chino'].includes(bottom.kind)))) return false;
  if (outer?.kind === 'overshirt' && ['m', 'w', 'e', 'k'].includes(occ)) return false;
  if (mid?.kind === 'hoodie' && ['s', 'y', 'v', 'f'].includes(occ)) return false;
  switch (occ) {
    case 'o': return bottom.kind !== 'shorts' && top.kind !== 'active' && shoes?.kind !== 'sandal';           // his rule: anything but shorts
    case 'c': return top.kind !== 'active' && bottom.kind !== 'jogger' && !['oxford'].includes(shoes?.kind);
    case 't': return top.kind !== 'active' && !['shorts', 'dress', 'suit'].includes(bottom.kind) && !['oxford', 'derby', 'boot', 'sandal'].includes(shoes?.kind);
    case 's': return top.kind !== 'active' && top.pattern !== 'graphic' && (top.kind !== 'tee' || outer?.kind === 'blazer' || mid?.kind === 'sweater') && !['shorts', 'jogger', 'cargo'].includes(bottom.kind) && bottom.dress >= 4 && !['runner', 'sandal'].includes(shoes?.kind);
    case 'y': return top.kind !== 'active' && top.pattern !== 'graphic' && !['shorts', 'jogger', 'cargo'].includes(bottom.kind) && !['runner', 'sandal'].includes(shoes?.kind);
    case 'v': return top.kind !== 'active' && top.pattern !== 'graphic' && top.bold < 3 && !['shorts', 'jogger'].includes(bottom.kind) && !['sandal'].includes(shoes?.kind);
    case 'k': return top.dress < 5.1 && !(top.kind === 'shirt' && top.bold < 1 && !top.denim) && (['cargo', 'jeans', 'jogger', 'shorts'].includes(bottom.kind)) && ['runner', 'boot', 'sneaker', 'chukka'].includes(shoes?.kind);
    case 'd': return top.kind !== 'active' && top.pattern !== 'graphic' && !['shorts', 'jogger', 'cargo'].includes(bottom.kind) && !['runner', 'sandal'].includes(shoes?.kind) && mid?.kind !== 'hoodie';
    case 'm': return top.kind === 'shirt' && top.long && top.bold < 2 && ['dress', 'suit', 'chino'].includes(bottom.kind) && ['oxford', 'derby', 'loafer', 'boot'].includes(shoes?.kind) && mid?.kind !== 'hoodie';
    case 'p': return top.kind !== 'active' && top.pattern !== 'graphic' && top.bold < 3 && bottom.kind !== 'shorts';
    case 'f': return top.kind !== 'active' && quiet(top) && quiet(mid) && quiet(outer) && !['shorts', 'jogger', 'cargo'].includes(bottom.kind) && shoes?.kind !== 'runner' && top.kind !== 'tee';
    case 'e': return top.kind === 'shirt' && !['shorts', 'jogger', 'cargo', 'jeans'].includes(bottom.kind) && !['runner', 'slipon', 'sneaker', 'sandal'].includes(shoes?.kind);
    case 'w':
      if (top.kind !== 'shirt' || !top.long || top.bold > 1 || !['oxford', 'derby', 'loafer', 'boot'].includes(shoes?.kind)) return false;
      return ['Barat', 'Walima'].includes(ev?.event) || !ev?.event ? ['dress', 'suit'].includes(bottom.kind) && shoes.kind !== 'boot' : ['dress', 'suit', 'chino'].includes(bottom.kind);
    case 'g': return ['tee', 'active'].includes(top.kind) && ['jogger', 'shorts'].includes(bottom.kind) && shoes?.kind === 'runner' && (!outer || (outer.sport && !(w && feels > 17)));
    case 'h': return top.kind !== 'active' && ['cargo', 'jogger', 'shorts', 'jeans'].includes(bottom.kind) && top.dress < 5 && (!shoes || ['sandal', 'slipon'].includes(shoes.kind));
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
  if (!allowed(p, occ, w, ev)) return null;
  const worn = [p.top, p.mid, p.bottom, p.full, p.shoes].filter(Boolean).concat(p.outer && !(p.outer.rain && w) ? [p.outer] : []);
  const d = worn.map(i => i.dress), spread = Math.max(...d) - Math.min(...d);
  if (spread >= 5) return null;
  const O = OCCASIONS[occ], lift = occ === 'w' ? (ev?.role === 'family' ? .8 : 0) + (['Mehndi', 'Nikah'].includes(ev?.event) ? -.8 : 0) : 0;
  const level = dressOf(p), mid = O.mid + lift;
  if (level < O.low - .3 || level > O.high + .3) return null;

  const colour = colourScore(w?.rain >= 50 && p.outer?.rain ? { ...p, outer: null } : p);      // in the rain a jacket is there to keep dry, not to match
  if (!p.full && colour < .3) return null;
  const formal = ramp(spread, [[0, 1], [2, 1], [3, .7], [4, .3], [5, 0]]);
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

  const weather = weatherScore(p, occ, w);
  const bold = worn.filter(i => i.bold >= 2).length, mild = worn.filter(i => i.bold === 1).length;
  let pattern = 1 - Math.max(0, bold - 1) - (bold && mild ? .3 : 0) - Math.max(0, mild - 1) * .2;
  if (bold > 2) return null;
  const loose = worn.filter(i => i.fit === 'loose' && i !== p.outer).length;
  if (loose > 1) pattern -= .5;
  if (p.top?.fit === 'snug') pattern -= .15;
  if (p.top?.fit === 'loose' && p.bottom?.fit !== 'loose') pattern += .05;

  let liking = 0;
  for (const k of voteKeys(p)) liking += votes[k] || 0;
  liking = clamp(liking, -.15, .15);
  const total = .30 * colour + .20 * formal + .20 * occasion + .15 * weather + .10 * clamp(pattern) + .05 * rest(p, ctx) + liking;
  return { total, colour, formal, occasion, weather, pattern, level, spread };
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

// ---------- building outfits ----------
export const idsOf = p => ({ top: p.top?.id, mid: p.mid?.id, outer: p.outer?.id, bottom: p.bottom?.id, full: p.full?.id, shoes: p.shoes?.id });
export const keyOf = p => [p.top, p.mid, p.outer, p.bottom, p.full, p.shoes].map(i => i ? i.id : '').join('.');
export const partsOf = p => [p.top, p.full, p.mid, p.outer, p.bottom, p.shoes].filter(Boolean);
export const coreKey = p => [(p.top || p.full)?.id, p.bottom?.id].join('.');

// ctx: items, date, weather, event, votes, log, anchor (item id), any (ignore the wash), layers (false = none)
export function build(occ, ctx) {
  const { items, anchor, date } = ctx;
  if (date) ctx = { ...ctx, since: new Map(items.filter(i => i.last).map(i => [i.id, daysBetween(i.last, date)])) };
  const wet = i => i.wetUntil && date && i.wetUntil >= date;
  const usable = i => i.id === anchor || (ctx.any ? !['gone', 'stored', 'lent', 'tailor'].includes(i.status) : (i.status === 'clean' || (i.status === 'iron' && ctx.ironOk)) && !wet(i));
  const have = slot => items.filter(i => slotOf(i) === slot && usable(i));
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
  const out = [];
  const add = p => {
    const s = score(p, occ, ctx);
    if (!s) return;
    let v = s.total;
    const main = (p.top || p.full).id;
    if (!ctx.any && main !== anchor) {
      if (recent.has(coreKey(p))) return;
      if (tops.has(main)) v -= .12;
      if (group.has(main)) v -= .3;
    }
    if (date && !anchor) v += hash(date + keyOf(p)) * .035;
    out.push({ p, occ, key: keyOf(p), core: coreKey(p), score: v, parts: s });
  };
  const shoes = pick('shoes'), outers = lockSlot === 'outer' ? [lock] : [null, ...(layers ? have('outer') : [])], mids = lockSlot === 'mid' ? [lock] : [null, ...(layers ? have('mid') : [])];
  const feet = occ === 'h' ? [null, ...shoes.filter(s => ['sandal', 'slipon', 'chappal'].includes(s.kind))] : shoes;
  const KEEP = 3, over = outers.filter(o => o && (o.kind === 'waistcoat' || layerFits(o, occ, ctx.weather))), bare = !['outer', 'mid'].includes(lockSlot);
  const layersFor = [...mids.filter(Boolean).filter(() => lockSlot !== 'outer').map(mid => ({ mid, outer: null })), ...mids.flatMap(mid => over.map(outer => ({ mid, outer })))];
  if (!['top', 'bottom', 'mid'].includes(lockSlot)) for (const full of pick('full')) for (const outer of outers) for (const s of lockSlot === 'shoes' ? shoes : feet) add({ full, outer, shoes: s });
  if (lockSlot !== 'full') for (const top of pick('top')) {
    if (ctx.first && out.length) break;
    let bottoms = pick('bottom');
    if (bottoms.length > 9) bottoms = bottoms.map(b => [topBottom(top, b), b]).sort((a, b) => b[0] - a[0]).slice(0, ctx.any ? 99 : 9).map(x => x[1]);
    for (const bottom of bottoms) if (topBottom(top, bottom) > .15) {
      const worn = lockSlot === 'shoes' ? shoes : feet, near = [...worn].sort((a, b) => (b ? shoeBottom(b, bottom) : 1) - (a ? shoeBottom(a, bottom) : 1));
      let over = layersFor;
      if (over.length > KEEP) {                                 // try each layer with one good pair of shoes, and carry on with the best few
        over = over.map(l => { for (const shoes of near) { const s = score({ top, bottom, ...l, shoes }, occ, ctx); if (s) return [s.total, l]; } return null; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, KEEP).map(x => x[1]);
      }
      if (bare) for (const s of worn) add({ top, bottom, mid: null, outer: null, shoes: s });
      for (const l of over) for (const s of over.length === layersFor.length ? worn : near.slice(0, 3)) add({ top, bottom, ...l, shoes: s });
    }
  }
  return out.sort((a, b) => b.score - a.score);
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
// Quick yes or no: is there anything at all for this occasion?
export const anything = (occ, ctx) => build(occ, { ...ctx, first: true }).length > 0;
export const dayOptions = (occ, ctx, n = 10) => variety(build(occ, ctx), n);

// Ten ways to wear one piece: for a top, ten different trousers; for trousers, ten different tops, and so on.
const LOOK = ['o', 's', 'c', 'd', 'y', 'v', 'm', 'p', 'e', 'w', 't', 'k', 'h', 'g'];
export function waysToWear(id, ctx, n = 10) {
  const item = ctx.items.find(i => i.id === id), slot = slotOf(item);
  if (slot === 'extra') return [];
  const best = new Map();
  for (const occ of LOOK) for (const o of build(occ, { ...ctx, anchor: id, any: true, weather: null, event: null, layers: slot === 'full' })) {
    const s = o.score - LOOK.indexOf(occ) * .002 - (['t', 'h', 'k', 'v'].includes(occ) ? .05 : 0), had = best.get(o.key);
    if (!had || had.rank < s) best.set(o.key, { ...o, rank: s });
  }
  const all = [...best.values()].sort((a, b) => b.rank - a.rank), got = [];
  const vary = o => slot === 'top' ? o.p.bottom.id : slot === 'bottom' ? o.p.top.id : slot === 'full' ? [o.p.outer?.id, o.p.shoes?.id].join() : (o.p.top || o.p.full).id;
  const second = o => slot === 'top' || slot === 'bottom' ? o.p.shoes?.id : o.p.bottom?.id;
  for (const limit of [Math.ceil(n / 3), n]) for (const o of all) {
    if (got.length >= n) break;
    if (got.some(g => g.key === o.key || vary(g) === vary(o)) || got.filter(g => second(g) === second(o)).length >= limit) continue;
    if (o.rank < .5) continue;
    got.push(o);
  }
  for (const o of all) if (got.length < n && !got.includes(o) && o.rank >= .62 && !got.some(g => g.core === o.core && g.p.shoes?.id === o.p.shoes?.id)) got.push(o);
  // best first, but never two of the same colour side by side when that can be avoided
  const left = got.sort((a, b) => b.rank - a.rank), out = [], shade = o => (slot === 'bottom' || slot === 'shoes' ? o.p.top || o.p.full : o.p.bottom || o.p.outer)?.colour;
  while (left.length) { const last = out[out.length - 1], k = last ? left.findIndex(o => shade(o) !== shade(last)) : 0; out.push(...left.splice(Math.max(0, k), 1)); }
  return out;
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
export function why(o, w) {
  const { p, occ } = o, bits = [];
  if (p.full) {
    if (p.outer) bits.push(`The ${kindOf(p.outer).label.toLowerCase()} makes it more formal${w && feelsFor(w, occ) < 20 ? ' and adds warmth' : ''}.`);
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
    const f = Math.round(feelsFor(w, occ)), short = targetWarmth(f) - warmthOf(p), l = p.outer || p.mid;
    if (occ !== 'g' && occ !== 'h' && short > .14) bits.push(l ? `It feels like ${f}°, so wear something warm under the ${kindOf(l).label.toLowerCase().replace('casual ', '')}.` : ['m', 'w', 'e', 'f', 'd', 's', 'y'].includes(occ) ? `It feels like ${f}°, so wear a jacket on the way.` : `It feels like ${f}°, so take a jacket.`);
    else if (l && f < 22 && !p.full) bits.push(`The ${kindOf(l).label.toLowerCase().replace('casual ', '')} is enough for ${f}°.`);
    if (w.rain >= 50 && p.outer?.rain) bits.push(`The ${kindOf(p.outer).label.toLowerCase().replace('casual ', '')} keeps the rain off.`);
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
  if (w && feelsFor(w, occ) < 11 && occ !== 'g') { const c = items.filter(i => ok(i) && i.kind === 'scarf'); if (c.length) out.push(c[0]); }
  return out.filter(Boolean);
}

// ---------- the week ----------
// days: [{ date, occ, event, weather, fixed }]. Each day uses up clean clothes, so later days only get what is left.
export function planDays(days, ctx) {
  const items = ctx.items.map(i => ({ ...i })), log = [...(ctx.log || [])], out = [];
  let last = null; const coats = [];                                                                              // which jacket on which day
  for (const d of days) {
    const c = { ...ctx, items, log, date: d.date, weather: d.weather, event: d.event, ironOk: d !== days[0] };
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
    out.push({ ...d, pick, options });
    if (pick) {
      last = pick.p; coats.push([pick.p.outer, pick.p.mid].filter(Boolean).map(garment));
      log.push({ date: d.date, occ: d.occ, ids: idsOf(pick.p) });
      for (const i of partsOf(pick.p)) {
        const limit = washLimit(i, d.weather?.max ?? 20), worn = (i.worn || 0) + 1;
        for (const x of items) if (garment(x) === garment(i)) { x.last = d.date; if (limit) { x.worn = worn; if (worn >= limit) x.status = 'wash'; } }
      }
    }
  }
  return out;
}

// ---------- packing for a trip: few things, many outfits ----------
export function packTrip(days, ctx) {
  const chosen = new Map(), items = ctx.items.map(i => ({ ...i })), out = [], weight = { top: .02, bottom: .10, shoes: .16, outer: .10, mid: .08, full: .04 };
  let used = [];
  for (const d of days) {
    const all = build(d.occ, { ...ctx, items, date: d.date, weather: d.weather, log: used, ironOk: true });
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
  make('sweater', 'cream', 'Cream sweater', { why: 'Warm, and light enough to go over your dark shirts.' }),
  make('blazer', 'navy', 'Navy blazer', { why: 'It lifts chinos and plain shirts for dinners and meetings.' }),
  make('coat', 'charcoal', 'Charcoal coat', { why: 'For the cold weeks, when a light jacket is not enough.' }),
  make('shirt', 'white', 'Plain white shirt', { dress: 6.5, long: 1, why: 'It goes with every pair of trousers.' }),
  make('shirt', 'lightblue', 'Plain light blue shirt', { dress: 6.2, long: 1, why: 'Smart without being stiff, and easy with navy or grey.' }),
  make('dress', 'charcoal', 'Charcoal dress trousers', { why: 'Right with the Oxfords for formal days.' }),
  make('dress', 'grey', 'Grey wool trousers', { why: 'They sit well under almost any shirt.' }),
  make('loafer', 'brown', 'Brown leather loafers', { why: 'Smart, and quick to slip off at the mosque.' }),
  make('sneaker', 'white', 'Plain white sneakers', { why: 'Cleaner looking than running shoes with jeans and chinos.' }),
  make('jogger', 'charcoal', 'Charcoal joggers', { why: 'For the gym, with your running shoes and T-shirts.' }),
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
  for (const occ of ['o', 's', 'c', 'd', 'm', 'p', 'e', 'w', 'g', 'h', 'k']) for (const o of build(occ, with_)) if (o.score >= GOOD) {
    seen.add(o.core); by[occ] = Math.max(by[occ] || 0, o.score);
    for (const i of partsOf(o.p)) if (i.id !== item.id) mates[groupOf(i)]?.add(i.id);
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
  const all = [...items, ...out.map(o => o.item)];
  return out.map(o => ({ ...o, mates: newOutfits(o.item, { ...ctx, votes: {}, log: [], items: all }).mates }));
}
export function similarTo(item, items) {
  return items.filter(i => i.id !== item.id && i.status !== 'gone' && slotOf(i) === slotOf(item) && (i.kind === item.kind || slotOf(i) === 'outer') && i.pattern === item.pattern && dE(i.lab, item.lab) < 15).sort((a, b) => dE(a.lab, item.lab) - dE(b.lab, item.lab))[0] || null;
}

// ---------- reminders about the clothes themselves ----------
export function forgotten(items, date, days = 45) {
  return items.filter(i => i.status === 'clean' && !i.same && !['Extras', 'Eastern'].includes(groupOf(i)) && i.fit !== 'tight' && daysBetween(i.last || i.added || date, date) >= days).sort((a, b) => (a.last || a.added) < (b.last || b.added) ? -1 : 1);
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
