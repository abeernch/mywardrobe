// Checks the outfit rules on the real wardrobe: node --test test/engine.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../app/src/main/assets/web/engine.js';
import { read } from '../app/src/main/assets/web/weather.js';

const web = new URL('../app/src/mine/assets/web/', import.meta.url), json = f => JSON.parse(fs.readFileSync(new URL(f, web)));
const seeds = json('wardrobe.json'), fresh = () => seeds.map(i => ({ ...i, status: 'clean', worn: 0, wears: 0, added: '2026-12-26' }));
const SKY = { cold: { day: 8, eve: 5, min: 2, max: 12, rain: 5 }, mild: { day: 20, eve: 16, min: 10, max: 24, rain: 5 }, hot: { day: 40, eve: 34, min: 27, max: 42, rain: 5 }, wet: { day: 31, eve: 29, min: 25, max: 34, rain: 80 } };
const ctx = (x = {}) => ({ items: fresh(), date: '2026-12-26', weather: SKY.mild, votes: {}, log: [], ...x });
const thing = (kind, colour, x = {}) => ({ id: kind + colour, name: `${colour} ${kind}`, kind, colour, lab: E.COLOURS[colour][1], pattern: 'plain', bold: 0, dress: E.KINDS[kind].dress, warm: E.KINDS[kind].warm, fit: 'right', status: 'clean', worn: 0, ...x });
const eastern = () => [thing('kameez', 'white'), thing('kameez', 'charcoal'), thing('waistcoat', 'black'), thing('chappal', 'brown'), thing('khussa', 'tan')];

test('every piece has its pictures and known values', () => {
  const sizes = json('pics.json');
  assert.equal(new Set(seeds.map(i => i.id)).size, seeds.length);
  for (const i of seeds) {
    assert.ok(E.KINDS[i.kind] && E.COLOURS[i.colour], i.id);
    for (const v of i.views) { assert.ok(sizes[v], v); assert.ok(fs.existsSync(new URL(`pics/${v}.webp`, web)) && fs.existsSync(new URL(`thumbs/${v}.webp`, web)), v); }
  }
});
const sporty = () => [thing('jogger', 'charcoal'), thing('shorts', 'black')];
test('every piece can be worn: up to twenty good ways, and at least a few', () => {
  const c = ctx({ items: [...fresh(), ...sporty()] });
  for (const i of c.items) {
    if (i.cond === 'rough' || !seeds.some(s => s.id === i.id)) continue;
    const day = E.waysToWear(i.id, { ...c, time: 'day' }), night = E.waysToWear(i.id, { ...c, time: 'night' }), w = E.waysToWear(i.id, c);
    assert.ok(w.length >= 4 && w.length <= 20 && day.length <= 20 && night.length <= 20, `${i.name}: ${w.length}`);
    assert.ok(day.length + night.length >= 4, `${i.name}: ${day.length} by day, ${night.length} after dark`);
    assert.ok(w.every(o => [...E.partsOf(o.p), o.scarf].some(x => x?.id === i.id)), i.name);
    assert.equal(new Set(w.map(o => o.key)).size, w.length, i.name);
    assert.ok(!E.waysToWear(i.id, { ...c, time: 'night' }).some(o => ['o', 'p', 'k'].includes(o.occ)), i.name);
  }
});
test('nothing is left out: every piece turns up in the full lists', () => {
  const seen = new Set(), c = ctx({ weather: null, items: [...fresh(), ...sporty()] });
  for (const k of E.CATEGORIES.flatMap(g => g[1])) { const x = E.category(k); for (const time of ['day', 'night']) if (E.hasTime(x.occ, time)) for (const o of E.everyOutfit(x.occ, { ...c, event: x.event, time })) [...E.partsOf(o.p), ...E.extrasFor(o, c.items, SKY.cold)].forEach(i => seen.add(i.id)); }
  assert.deepEqual(seeds.filter(i => !seen.has(i.id)).map(i => i.name), []);
});
test('the navy wool coat, a white formal shirt and the grey dress trousers is offered', () => {
  const c = ctx({ weather: { day: 15, eve: 11, min: 6, max: 19, rain: 5 } }), has = o => o.p.outer?.id === 'c03' && o.p.top?.colour === 'white' && o.p.bottom?.id === 'b14';
  for (const [occ, time] of [['o', 'day'], ['d', 'night']]) assert.ok(E.everyOutfit(occ, { ...c, time }).some(has), occ);
  for (const id of ['c03', 'b14']) assert.ok(['day', 'night'].some(time => E.waysToWear(id, { ...c, time, all: true }).some(has)), id);
});
test('nothing that looks out of place', () => {
  for (const [sky, weather] of Object.entries(SKY)) for (const occ of Object.keys(E.OCCASIONS)) if (occ !== 'j') for (const { p } of E.build(occ, ctx({ weather, any: true }))) {
    const say = `${occ} ${sky} ${E.outfitName(p)}`, seen = [p.top, p.mid, p.outer, p.bottom];
    if (p.bottom.kind === 'cargo') assert.ok(p.top.kind !== 'shirt' && !['boot', 'oxford', 'casualshoe'].includes(p.shoes?.kind), say);
    if (!['g', 'h', 'k'].includes(occ)) assert.ok(!seen.some(i => i?.loud), 'loud without being asked: ' + say);
    assert.ok(seen.filter(i => i && i.bold > 0).length <= 1 || (p.mid && p.top.kind === 'tee'), 'two patterns: ' + say);
    if (p.outer && p.outer.warm >= .6 && p.outer.kind === 'jacket') assert.ok(E.feelsFor(weather, occ) <= 4, say);
    if (p.outer?.rain > 1) assert.ok(weather.rain >= 40, say);
  }
});
test('the Under Armour and adidas hoodies are for workouts and nothing else', () => {
  const sport = ['h05', 'h06', 'h08'], c = ctx({ items: [...fresh(), ...sporty()], weather: SKY.cold, any: true, all: true });
  for (const occ of Object.keys(E.OCCASIONS)) { const mids = new Set(E.build(occ, c).map(o => o.p.mid?.id)); for (const id of sport) assert.equal(mids.has(id), occ === 'g', `${id} ${occ}`); }
  assert.ok(E.build('g', c).every(o => !o.p.mid || sport.includes(o.p.mid.id)));
  const items = fresh(); items.find(i => i.id === 'h05').gym = 0; assert.ok(E.build('c', { ...c, items }).some(o => o.p.mid?.id === 'h05'));      // his to change
});
test('scarves come out in the cold, one at a time, and only with what suits them', () => {
  const items = fresh(), all = new Set();
  for (const occ of ['o', 's', 'd', 'c', 'v', 'm', 'f']) for (const o of E.build(occ, ctx({ weather: SKY.cold, any: true }))) {
    const s = E.extrasFor(o, items, SKY.cold).filter(i => i.kind === 'scarf'), seen = E.partsOf(o.p); assert.ok(s.length < 2);
    if (!s.length) continue;
    all.add(s[0].id); assert.ok((o.p.outer || o.p.mid) && !seen.some(i => i.bold && s[0].bold), E.outfitName(o.p));
    if (occ === 'f') assert.equal(s[0].id, 'x03');
    if (s[0].id === 'x01') assert.ok(!seen.some(i => i !== o.p.top && ['burgundy', 'mustard', 'plum', 'red', 'royal', 'olive'].includes(i.colour)), E.outfitName(o.p));
    assert.ok(!E.extrasFor(o, items, SKY.mild).some(i => i.kind === 'scarf'));
  }
  assert.equal(all.size, 3);
});
test('the wardrobe is counted by type, with nothing left out or counted twice', () => {
  const types = E.byType(seeds), n = Object.fromEntries(types.map(t => [t.type, t.count]));
  assert.deepEqual(new Set(types.flatMap(t => t.items.map(i => i.id))), new Set(seeds.map(i => i.id)));
  assert.equal(types.reduce((s, t) => s + t.items.length, 0), seeds.length);
  assert.deepEqual([n.shirt, n.polo, n.tee, n.hoodie, n.sweatshirt, n.sweater, n.scarf], [30, 11, 8, 8, 3, 13, 3]);
  assert.equal(n.jacket, 11);                                                                         // twelve looks, one of them the same jacket inside out
  assert.equal(E.shirtKinds(seeds.filter(i => i.kind === 'shirt')), '13 plain, 12 checked and 5 striped or printed. 26 long sleeve and 4 short sleeve.');
});
test('day and night differ', () => {
  const night = E.build('d', ctx({ time: 'night', any: true })), day = E.build('c', ctx({ time: 'day', any: true }));
  assert.ok(night.length > 50 && day.length > 50);
  for (const { p } of night) assert.ok(p.bottom.lab[0] < 60 && p.shoes.kind !== 'runner', E.outfitName(p));
  assert.ok(!E.hasTime('o', 'night') && E.build('o', ctx({ time: 'night' })).length === 0);
});
test('a piece in bad condition is only for rough jobs', () => {
  const c = ctx();
  for (const occ of Object.keys(E.OCCASIONS)) assert.equal(E.build(occ, c).some(o => o.p.bottom.id === 'b05'), occ === 'j', occ);
  const jobs = E.build('j', ctx({ time: 'day', weather: SKY.cold })); assert.ok(jobs.every(o => o.p.bottom.id === 'b05' && o.p.top.kind !== 'shirt'));
  assert.ok(!E.unworn(c.items).some(i => i.id === 'b05') && E.waysToWear('b05', c).length >= 4);
  const items = fresh(); items.find(i => i.id === 's08').cond = 'worn'; assert.ok(!E.build('o', ctx({ items })).some(o => o.p.top.id === 's08'));
});
test('your own outfits are offered as they are', () => {
  const ids = { top: 's14', bottom: 'b08', shoes: 'f05' }, mine = [{ occ: 'c', ids }], o = E.build('c', ctx({ mine }));
  assert.ok(o.slice(0, 3).some(x => x.mine && x.key === E.keyOf(Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, seeds.find(i => i.id === id)])))));
  assert.ok(!E.build('o', ctx({ mine })).some(x => x.mine));
});
test('firm rules hold in every outfit, in every weather', () => {
  const items = [...fresh(), ...eastern(), thing('shorts', 'navy'), thing('sandal', 'brown'), thing('sweater', 'charcoal'), thing('hoodie', 'grey'), thing('blazer', 'navy'), thing('jogger', 'grey'), thing('chukka', 'tan')];
  let seen = 0;
  for (const [sky, weather] of Object.entries(SKY)) for (const occ of Object.keys(E.OCCASIONS)) for (const event of occ === 'w' ? [null, ...E.EVENTS.map(event => ({ event }))] : [null]) for (const { p } of E.build(occ, ctx({ items, weather, event }))) {
    seen++;
    const say = `${occ} ${sky} ${E.outfitName(p)}`, d = E.partsOf(p).filter(i => !i.rain).map(i => i.dress);
    assert.ok(p.full || (p.top && p.bottom), say);
    assert.ok(Math.max(...d) - Math.min(...d) < 5, 'too far apart: ' + say);
    if (occ === 'o') assert.notEqual(p.bottom?.kind, 'shorts', say);
    if (['p', 'e', 'w', 'f', 'm'].includes(occ)) assert.ok(p.bottom?.kind !== 'shorts' && p.top?.pattern !== 'graphic', say);
    if (occ === 'w' && ['Barat', 'Walima'].includes(event?.event)) assert.ok(!['jeans', 'cargo'].includes(p.bottom?.kind) && !['tee', 'polo'].includes(p.top?.kind) && !['runner', 'sneaker', 'slipon'].includes(p.shoes?.kind), say);
    if (occ === 'f') assert.ok(!['red', 'pink', 'royal', 'burgundy', 'rust'].includes((p.top || p.full).colour), say);
    if (occ === 'g') assert.equal(p.shoes.kind, 'runner', say);
    if (['chappal', 'khussa'].includes(p.shoes?.kind) && !p.full) assert.ok(p.shoes.kind === 'chappal' && ['jeans', 'chino'].includes(p.bottom.kind), say);
    if (sky === 'wet') assert.ok(!['chukka', 'khussa'].includes(p.shoes?.kind), say);
    if (sky === 'hot') assert.ok(!p.mid && !(p.outer && !['waistcoat', 'blazer'].includes(p.outer.kind)), say);
    if (sky === 'cold' && occ !== 'g') assert.notEqual(p.bottom?.kind, 'shorts', say);
  }
  assert.ok(seen > 5000);
});
test('every category has at least ten outfits, apart from the gym', () => {
  const c = ctx({ weather: { day: 15, eve: 12, min: 6, max: 19, rain: 5 }, any: true }), keys = E.CATEGORIES.flatMap(g => g[1]);
  assert.deepEqual([...new Set(keys.map(k => E.category(k).occ))].sort(), Object.keys(E.OCCASIONS).sort());
  for (const k of keys) { const x = E.category(k), n = E.dayOptions(x.occ, { ...c, event: x.event }, 20); assert.ok(E.TELLS[k], k); assert.ok(k === 'g' ? !n.length && E.missingFor('g', c.items) : n.length >= 10, `${x.name}: ${n.length}`); }
});
test('blazers and jackets stay where they belong', () => {
  for (const [sky, weather] of Object.entries(SKY)) for (const occ of Object.keys(E.OCCASIONS)) for (const { p } of E.build(occ, ctx({ weather, any: true }))) {
    const o = p.outer, say = `${occ} ${sky} ${E.outfitName(p)}`; if (!o) continue;
    if (o.kind === 'blazer') { assert.ok(!['g', 'h', 'k', 't'].includes(occ) && !['runner', 'sandal'].includes(p.shoes.kind) && (!p.mid || p.mid.kind === 'sweater') && (p.top.kind !== 'shirt' || p.top.long), say); assert.ok(p.bottom.kind === 'jeans' || o.colour !== p.bottom.colour, 'half a suit: ' + say); if (o.linen) assert.ok(sky !== 'cold', say); }
    if (o.kind === 'jacket') assert.ok(!['m', 'w', 'e', 'f', 'h'].includes(occ), say);
    if (o.sport) assert.ok(['g', 'k', 'c', 't'].includes(occ) && p.top.kind !== 'shirt', say);
    if (o.kind === 'coat') assert.ok(E.feelsFor(weather, occ) <= 18 && !['g', 'h', 'k'].includes(occ) && p.shoes.kind !== 'runner', say);
    if (p.bottom.kind === 'suit') assert.ok(o.kind === 'coat' && p.top.long, say);
    if (o.kind === 'waistcoat') assert.ok(['w', 'e', 'd', 'y', 'f'].includes(occ) && p.top.long, say);
  }
});
test('weddings and formal days get a blazer or a waistcoat in cool weather', () => {
  for (const [occ, event] of [['m'], ...E.EVENTS.map(event => ['w', { event }])]) assert.ok(E.dayOptions(occ, ctx({ event }))[0].p.outer || E.dayOptions(occ, ctx({ event }))[0].p.bottom.kind === 'suit', occ + (event?.event || ''));
});
test('the two sides of the reversible jacket are one garment', () => {
  const [a, b] = ['j12', 'j13'].map(id => seeds.find(i => i.id === id)); assert.equal(E.garment(a), E.garment(b)); assert.equal(a.side, b.id);
  const r = E.packTrip([...'cccc'].map((occ, k) => ({ date: E.addDays('2026-12-26', k), occ, weather: SKY.cold })), ctx()); assert.ok(r.items.filter(i => ['j12', 'j13'].includes(i.id)).length < 2);
});
test('jackets take turns through a cold week, and a trip needs only a couple', () => {
  const plan = E.planDays([...'cooooocc'].map((occ, k) => ({ date: E.addDays('2026-12-26', k), occ, weather: SKY.cold })), ctx()), coats = plan.map(d => d.pick.p.outer && E.garment(d.pick.p.outer));
  coats.slice(1).forEach((c, k) => assert.ok(!c || c !== coats[k], 'same jacket two days running: ' + c)); assert.ok(new Set(coats.filter(Boolean)).size >= 4, coats.join());
  const week = E.planDays([...'cooooocc'].map((occ, k) => ({ date: E.addDays('2026-12-26', k), occ, weather: { day: 16, eve: 11, min: 4, max: 19, rain: 5 } })), ctx()), knits = week.map(d => d.pick.p.mid?.id);
  assert.ok(knits.filter(x => x === 'k01').length <= 2, 'the sweater comes up too often: ' + knits.join());
  const trip = E.packTrip([...'tccdct'].map((occ, k) => ({ date: E.addDays('2026-12-26', k), occ, weather: SKY.cold })), ctx()); assert.ok(trip.items.filter(i => E.slotOf(i) === 'outer').length <= 3, trip.items.map(i => i.name).join());
});
test('the suits lead for a Walima and stay out of the office', () => {
  assert.ok(E.dayOptions('w', ctx({ event: { event: 'Walima' } })).slice(0, 4).filter(o => o.p.bottom.kind === 'suit').length >= 2);
  assert.ok(!E.build('o', ctx()).some(o => o.p.bottom.kind === 'suit') && E.build('m', ctx()).some(o => o.p.bottom.kind === 'suit'));
});
test('no jacket takes over the list', () => {
  const o = E.dayOptions('o', ctx({ weather: SKY.cold })), n = {}; for (const { p } of o) if (p.outer) n[E.garment(p.outer)] = (n[E.garment(p.outer)] || 0) + 1;
  assert.ok(Math.max(...Object.values(n)) <= 3 && Object.keys(n).length >= 4);
});
test('the office takes jeans, T-shirts and running shoes, never shorts', () => {
  const o = E.build('o', ctx({ items: [...fresh(), thing('shorts', 'navy')] }));
  assert.ok(o.some(x => x.p.bottom.kind === 'jeans') && o.some(x => x.p.top.kind === 'tee') && o.some(x => x.p.shoes.kind === 'runner'));
  assert.ok(!o.some(x => x.p.bottom.kind === 'shorts'));
});
test('loose goes with slimmer rather than loose, and tight clothes are left out', () => {
  const by = id => fresh().find(i => i.id === id), base = { bottom: by('b04'), shoes: by('f05') }, good = E.score({ top: by('p04'), ...base, bottom: by('b09') }, 'o'), both = E.score({ top: by('p04'), ...base, bottom: { ...by('b09'), fit: 'loose' } }, 'o');
  assert.ok(good.total > both.total);
  const items = fresh(); items.find(i => i.id === 'p10').fit = 'tight';
  assert.ok(!E.build('o', ctx({ items })).some(o => o.p.top.id === 'p10'));
});
test('clothes in the wash, lent, stored or drying are not suggested', () => {
  const items = fresh(), set = { s08: 'wash', s01: 'lent', s03: 'stored', s04: 'tailor', s05: 'gone', b09: 'wash' };
  for (const [id, status] of Object.entries(set)) items.find(i => i.id === id).status = status;
  items.find(i => i.id === 'f05').wetUntil = '2026-12-27';
  for (const o of E.build('o', ctx({ items }))) for (const i of E.partsOf(o.p)) assert.ok(!set[i.id] && i.id !== 'f05', i.id);
});
test('the week: no repeated outfit, no top twice in three days, nothing past its wash', () => {
  const days = [...'coooooc'].map((occ, k) => ({ date: E.addDays('2026-12-26', k), occ, weather: SKY.mild })), plan = E.planDays(days, ctx()), tops = plan.map(d => d.pick.p.top.id), use = {};
  assert.equal(new Set(plan.map(d => d.pick.core)).size, 7);
  tops.forEach((t, k) => assert.ok(!tops.slice(Math.max(0, k - 3), k).includes(t), 'top repeated: ' + t));
  for (const d of plan) for (const i of E.partsOf(d.pick.p)) { use[i.id] = (use[i.id] || 0) + 1; const l = E.washLimit(i, 24); if (l) assert.ok(use[i.id] <= l, i.name); }
  const boots = plan.map(d => d.pick.p.shoes.id); boots.slice(1).forEach((s, k) => assert.ok(s !== boots[k] || s !== 'f05', 'leather needs a day off'));
});
test('an outfit from the last two weeks does not come back', () => {
  const first = E.dayOptions('o', ctx())[0], again = E.build('o', ctx({ date: '2027-01-04', log: [{ date: '2026-12-26', occ: 'o', ids: E.idsOf(first.p) }] }));
  assert.ok(!again.some(o => o.core === first.core));
});
test('the same wedding crowd does not see the same outfit', () => {
  const items = [...fresh(), ...eastern()], event = { event: 'Walima', group: 'Family' }, one = E.dayOptions('w', ctx({ items, event }))[0];
  const two = E.dayOptions('w', ctx({ items, event, date: '2027-02-20', log: [{ date: '2026-12-26', occ: 'w', group: 'Family', ids: E.idsOf(one.p) }] }))[0];
  assert.notEqual((two.p.full || two.p.top).id, (one.p.full || one.p.top).id);
});
test('shalwar kameez leads for prayers, Eid and weddings once there is one', () => {
  const items = [...fresh(), ...eastern()];
  for (const [occ, event] of [['p'], ['e'], ['w', { event: 'Barat' }], ['w', { event: 'Mehndi' }]]) assert.ok(E.dayOptions(occ, ctx({ items, event }))[0].p.full, occ + (event?.event || ''));
  assert.equal(E.dayOptions('w', ctx({ items, event: { event: 'Barat' } }))[0].p.outer?.kind, 'waistcoat');
});
test('cold days bring the jacket, hot days drop it', () => {
  assert.ok(E.dayOptions('c', ctx({ weather: SKY.cold })).slice(0, 5).every(o => o.p.outer));
  assert.ok(E.dayOptions('o', ctx({ weather: SKY.cold })).slice(0, 5).every(o => o.p.outer));
  const wet = { ...SKY.cold, rain: 90 }; for (const o of E.dayOptions('o', ctx({ weather: wet }))) assert.ok(o.p.outer?.rain || /take a rain jacket/.test(E.why(o, wet)), E.outfitName(o.p));
  assert.ok(E.dayOptions('c', ctx({ weather: SKY.hot })).every(o => !o.p.outer));
});
test('washing comes sooner in the heat', () => {
  const j = seeds.find(i => i.kind === 'jeans'), p = seeds.find(i => i.kind === 'polo');
  assert.deepEqual([E.washLimit(j, 20), E.washLimit(j, 38), E.washLimit(p, 20), E.washLimit(p, 38)], [6, 3, 2, 1]);
});
test('likes and dislikes move the choice, but only a little', () => {
  const c = ctx(), o = E.dayOptions('o', c)[3], votes = {}; for (const k of E.voteKeys(o.p)) votes[k] = -.15;
  const a = E.score(o.p, 'o', c).total, b = E.score(o.p, 'o', { ...c, votes }).total;
  assert.ok(a > b && a - b <= .151);
});
test('packing uses fewer pieces than a new outfit every day', () => {
  const days = [...'tccdct'].map((occ, k) => ({ date: E.addDays('2026-12-26', k), occ, weather: SKY.mild })), r = E.packTrip(days, ctx());
  assert.ok(r.days.every(d => d.pick)); assert.ok(r.items.length <= 12, 'packed ' + r.items.length);
  assert.equal(new Set(r.days.map(d => d.pick.core)).size, days.length);
});
test('what is missing starts with the gym and shalwar kameez, leaves out what he owns, and is quick', () => {
  const t = Date.now(), names = E.whatIsMissing(ctx()).map(g => g.item.name);
  assert.ok(!names.some(n => /sweater|white shirt/i.test(n)) && names.slice(0, 4).some(n => /joggers/i.test(n)) && names.slice(0, 4).some(n => /shalwar/i.test(n)), names.join());
  assert.ok(Date.now() - t < 8000);
});
test('a shop find is counted and compared', () => {
  const r = E.newOutfits(thing('shirt', 'white', { long: 1, dress: 6.5 }), ctx());
  assert.ok(r.count >= 8 && r.mates.Bottoms >= 8);
  assert.equal(E.similarTo(thing('tee', 'black'), fresh()).id, 't03');
});
test('every sentence reads cleanly', () => {
  for (const [sky, weather] of Object.entries(SKY)) for (const occ of Object.keys(E.OCCASIONS)) for (const o of E.dayOptions(occ, ctx({ items: [...fresh(), ...eastern()], weather }))) {
    const s = [E.outfitName(o.p), E.why(o, weather), E.howTo(o, weather) || ''].join(' ');
    assert.ok(!/undefined|null|NaN|\s{2}\S|—|;/.test(s), `${sky} ${occ}: ${s}`);
  }
});
test('a forecast is read into days', () => {
  const time = [], n = 48; for (let h = 0; h < n; h++) time.push(`2026-12-${26 + Math.floor(h / 24)}T${String(h % 24).padStart(2, '0')}:00`);
  const f = read({ hourly: { time, apparent_temperature: time.map((_, h) => 5 + (h % 24) / 2), precipitation_probability: time.map((_, h) => h < 24 ? 10 : 70), weather_code: time.map((_, h) => h < 24 ? 0 : 61) }, daily: { time: ['2026-12-26', '2026-12-27'], temperature_2m_max: [18, 15], temperature_2m_min: [4, 6] } });
  assert.equal(f.days['2026-12-26'].text, 'clear'); assert.equal(f.days['2026-12-27'].text, 'rain'); assert.equal(f.days['2026-12-27'].rain, 70);
  assert.ok(f.days['2026-12-26'].day > 9 && f.days['2026-12-26'].day < 13);
});

test('an empty wardrobe, and one with three pieces, never break anything', () => {
  const none = { items: [], mine: [], votes: {}, log: [], date: '2026-12-28' }, mild = { day: 20, eve: 17, min: 13, max: 23, rain: 0, text: '' };
  const piece = (id, kind, colour) => ({ id, name: id, kind, colour, lab: E.COLOURS[colour][1], pattern: 'plain', bold: 0, dress: E.KINDS[kind].dress, warm: E.KINDS[kind].warm, fit: 'right', status: 'clean', worn: 0, wears: 0, views: [id] });
  const three = { ...none, items: [piece('a', 'tee', 'green'), piece('b', 'chino', 'navy'), piece('c', 'sneaker', 'charcoal')] };
  for (const ctx of [none, three]) for (const occ of Object.keys(E.OCCASIONS)) for (const time of ['day', 'night']) {
    const l = E.dayOptions(occ, { ...ctx, time, weather: mild, event: null });
    assert.ok(Array.isArray(l)); if (ctx === none) assert.equal(l.length, 0);
  }
  assert.ok(E.dayOptions('c', { ...three, time: 'day', weather: mild, event: null }).length, 'three pieces make a casual outfit');
  for (const g of E.whatIsMissing(three)) for (const [k, most] of [['Tops', 1], ['Bottoms', 1], ['Shoes', 1]]) assert.ok((g.mates[k] || 0) <= most, 'only owned pieces are counted');
});

test('the shared version holds no clothes', () => {
  const at = new URL('../app/src/shared/assets/web/', import.meta.url);
  assert.deepEqual(JSON.parse(fs.readFileSync(new URL('wardrobe.json', at))), []); assert.deepEqual(JSON.parse(fs.readFileSync(new URL('pics.json', at))), {});
  assert.deepEqual(fs.readdirSync(at).sort(), ['pics.json', 'wardrobe.json']);
  const main = fs.readdirSync(new URL('../app/src/main/assets/web/', import.meta.url)); for (const f of ['wardrobe.json', 'pics.json', 'pics', 'thumbs']) assert.ok(!main.includes(f), f + ' belongs to one version, not both');
});
