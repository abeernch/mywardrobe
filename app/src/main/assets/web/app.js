import { html, render } from './lib/preact.js';
import * as E from './engine.js';
import * as N from './native.js';
import { forecast, findCity } from './weather.js';
import { layout, picture, src, viewsOf, useSizes, W, H } from './look.js';

const { OCCASIONS, STATUS, KINDS, COLOURS, FITS, cap, said, listOf } = E;
const WALLS = { s: '#A9AFA5', y: '#B3ABA9', v: '#B1B3A2', k: '#A1AF9F', j: '#AEA99C', c: '#A3AF9F', o: '#A8B2B7', d: '#B2AEB7', m: '#A8AFB6', w: '#B8B2A5', p: '#ABB49F', e: '#B5B59E', f: '#ADB1AF', t: '#A9B4AF', g: '#A7B3B2', h: '#B5B0A7' };
const PLAIN = '#AFB6AB', WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PATTERNS = { plain: 'Plain', check: 'Check', stripe: 'Stripe', print: 'Small print', graphic: 'Picture or logo' };
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const words = (n, one, many = one + 's') => `${NUM[n] || n} ${n === 1 ? one : many}`;
const asked = new URLSearchParams(location.search);
const today = () => asked.get('today') || E.iso(new Date());
const long = d => E.parse(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^(\w+) /, '$1, ');
const short = d => E.parse(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const weekday = d => WEEK[E.parse(d).getDay()];

// ---------- what is kept ----------
// The shared version of the app comes without clothes and without a city: the person using it adds both.
const FRESH = () => ({ v: 1, since: today(), edits: {}, added: [], log: [], votes: {}, dates: {}, pattern: ['c', 'o', 'o', 'o', 'o', 'o', 'c'], city: seeds.length ? { name: 'Rawalpindi', lat: 33.6, lon: 73.05 } : null, weather: null, reminder: { on: false, h: 21, m: 0 }, trip: null, mine: [] });
let seeds = [], S = FRESH(), ui = { screen: 'today', n: 0 }, stack = [], saving, toastTimer, cache = {};

const change = (patch, quietly) => { S = { ...S, ...(typeof patch === 'function' ? patch(S) : patch) }; cache = {}; clearTimeout(saving); saving = setTimeout(() => { N.save(S); prepareDays(); }, 250); if (!quietly) draw(); };
const show = patch => { ui = { ...ui, ...patch }; draw(); };
const open = (screen, more = {}) => { stack.push(ui); ui = { screen, tab: ui.tab, ...more }; draw(); top(); };
const root = (screen, more = {}) => { stack = []; ui = { screen, tab: ui.tab, n: 0, ...more }; draw(); top(); };
const back = () => { if (ui.menu || ui.field) { show({ menu: null, field: null }); return true; } if (!stack.length) { if (ui.screen === 'today') return false; root('today'); return true; } ui = { ...stack.pop(), menu: null }; draw(); return true; };
window.goBack = () => back();
const top = () => { const m = document.querySelector('main'); if (m) m.scrollTop = 0; };
function say(text, undo) { clearTimeout(toastTimer); ui = { ...ui, toast: { text, undo } }; draw(); toastTimer = setTimeout(() => show({ toast: null }), undo ? 5200 : 3200); }
const doing = (text, patch) => { const before = S; change(patch, true); say(text, () => { change(before, true); show({ toast: null }); }); };

// The two sides of a reversible jacket share their wash, wear and place, kept under the first side.
const SHARED = ['cond', 'gym', 'status', 'worn', 'wears', 'last', 'lentTo', 'lentOn', 'wetUntil', 'fit', 'limit'];
const shared = i => i.same && S.edits[i.same] ? Object.fromEntries(SHARED.filter(k => k in S.edits[i.same]).map(k => [k, S.edits[i.same][k]])) : {};
const items = () => cache.items ||= [...seeds, ...S.added].map(i => ({ status: 'clean', worn: 0, wears: 0, added: S.since, ...i, ...(S.edits[i.id] || {}), ...shared(i) }));
const owned = () => items().filter(i => i.status !== 'gone');
const find = id => items().find(i => i.id === id);
const keeper = (id, patch) => { const i = find(id); return i?.same && Object.keys(patch).every(k => SHARED.includes(k)) ? i.same : id; };
const editing = (id, patch) => { const at = keeper(id, patch); return s => ({ edits: { ...s.edits, [at]: { ...(s.edits[at] || {}), ...patch } } }); };
const once = list => list.filter((i, k) => list.findIndex(x => E.garment(x) === E.garment(i)) === k);
// Without a forecast: the usual weather where it is known, else more of the same, else a mild day and no claim about it.
function usual(d) {
  if (S.city && Math.abs(S.city.lat - 33.6) < 3 && Math.abs(S.city.lon - 73.05) < 4) return E.usualWeather(d);
  const l = Object.values(S.weather?.days || {}), of = k => l.reduce((n, x) => n + x[k], 0) / l.length;
  return l.length ? { day: of('day'), eve: of('eve'), min: of('min'), max: of('max'), rain: 10, text: 'going by this week', usual: true } : { day: 20, eve: 17, min: 13, max: 23, rain: 0, text: '', usual: true, none: true };
}
const weatherOn = d => S.weather?.days?.[d] || usual(d);
const forDate = d => { const x = S.dates[d] || {}; return { date: d, occ: x.occ || S.pattern[E.parse(d).getDay()], event: x.event || null, fixed: x.fixed || null, weather: weatherOn(d), named: !!x.occ }; };
const setDate = (d, patch) => s => ({ dates: { ...s.dates, [d]: { ...(s.dates[d] || {}), ...patch } } });
const baseCtx = () => ({ items: owned(), mine: S.mine, votes: S.votes, log: S.log, date: today() });
const people = ids => Object.fromEntries(Object.entries(ids).filter(([, v]) => v).map(([k, v]) => [k, find(v)]).filter(([, v]) => v));
const saved = (ids, occ) => { const p = people(ids); if (!((p.top && p.bottom) || p.full)) return null; return { p, occ, key: E.keyOf(p), core: E.coreKey(p), parts: E.score(p, occ, {}) || { level: E.dressOf(p) } }; };
const wornOn = d => S.log.filter(l => l.date === d);

// The week is worked out once and shared by Today, Plan, the widget and the reminder, so they always agree.
// An outfit from the log, with the scarf that was worn with it.
const logged = l => { const o = saved(l.ids, l.occ), scarf = (l.also || []).map(find).find(i => i?.kind === 'scarf'); return o && scarf ? { ...o, scarf } : o; };
// Today comes first and the other days follow, so the first screen never waits for the whole week.
function upTo(n) {
  if (!cache.plan) {
    const t = today(), days = [], done = wornOn(t), out = [];
    for (let k = 0; k < 8; k++) days.push(forDate(E.addDays(t, k)));
    if (done.length) { const l = done[done.length - 1]; out.push({ ...days.shift(), occ: l.occ, worn: true, pick: logged(l), options: [] }); }
    cache.plan = { days, out, next: E.planner(baseCtx()) };
  }
  const { days, out, next } = cache.plan;
  while (out.length < n && days.length) out.push(next(days.shift()));
  return out;
}
const week = () => upTo(8);
const optionsFor = (d, occ, event, time = E.usualTime(occ)) => { const w = (d === today() ? upTo(1) : week()).find(x => x.date === d); return w && w.occ === occ && !w.worn && w.event === event && time === E.usualTime(occ) ? w.options : (cache['o' + d + occ + time + JSON.stringify(event)] ||= E.dayOptions(occ, { ...baseCtx(), time, date: d, weather: weatherOn(d), event, ironOk: d !== today() })); };

let preparing, touched = 0;                                 // never in the way of a finger on the screen
addEventListener('pointerdown', () => { touched = Date.now(); }, true);
function prepareDays() {                                    // pictures for the home screen widget and the reminder
  if (!N.onPhone && !asked.get('widget')) return;
  clearTimeout(preparing);
  preparing = setTimeout(async () => {
    const list = [];
    for (let k = 1; k <= 8; k++) { while (Date.now() - touched < 1500) await new Promise(r => setTimeout(r, 200)); upTo(k); const plan = cache.plan; await new Promise(r => setTimeout(r, 40)); if (cache.plan !== plan) return prepareDays(); }      // something changed: start again
    for (const d of week().slice(0, 8)) {
      const e = d.event, label = d.occ === 'w' && e?.event ? e.event : OCCASIONS[d.occ].name;
      const day = { date: d.date, title: label, name: d.pick ? E.outfitName(d.pick.p) : 'Nothing clean for this yet', iron: d.pick ? E.partsOf(d.pick.p).filter(i => i.status === 'iron').map(said).join(', ') : '', wall: WALLS[d.occ], worn: !!d.worn };
      try { await N.saveDay(day, d.pick ? await picture(d.pick.p, E.extrasFor(d.pick, owned(), d.weather)) : null); } catch (err) { console.warn('day picture', err); }
      list.push(day); window.lastDays = list;
      await new Promise(r => setTimeout(r, 60));
    }
    N.setDays(list);
  }, 900);
}

// ---------- things that happen ----------
function wear(o, date = today(), event) {
  const warm = weatherOn(date).max, ids = E.idsOf(o.p), full = [], edits = { ...S.edits };
  const all = [...E.partsOf(o.p), ...E.extrasFor(o, owned(), weatherOn(date)).filter(i => ['cap', 'scarf'].includes(i.kind))].map(i => find(i.id) || i), also = all.filter(i => E.slotOf(i) === 'extra').map(i => i.id);      // the piece as it is now, not as the week's plan left it
  for (const i of all) {
    const limit = E.washLimit(i, warm), worn = i.worn + 1, done = limit && worn >= limit;
    if (done) full.push(said(i));
    edits[E.garment(i)] = { ...edits[E.garment(i)], worn: limit ? worn : 0, wears: i.wears + 1, last: !i.last || i.last < date ? date : i.last, status: done ? 'wash' : 'clean' };
  }
  const when = date === today() ? 'today' : 'yesterday';
  doing(full.length ? `Logged for ${when}. After this, the ${listOf(full)} ${full.length > 1 || E.isAre(all.find(i => said(i) === full[0])) === 'are' ? 'go' : 'goes'} to the wash.` : `Logged for ${when}.`,
    s => ({ edits, log: [...s.log, { date, occ: o.occ, ids, ...(also.length ? { also } : {}), ...(event?.event ? { event: event.event } : {}), ...(event?.group ? { group: event.group } : {}) }].sort((a, b) => a.date < b.date ? -1 : 1) }));
}
function unwear(entry) {                                     // takes a logged day back
  const edits = { ...S.edits }, log = S.log.filter(l => l !== entry);
  for (const id of [...Object.values(entry.ids), ...(entry.also || [])].filter(Boolean)) {
    const i = find(id); if (!i) continue;
    const last = log.filter(l => [...Object.values(l.ids), ...(l.also || [])].some(x => x === id || x === i.side)).map(l => l.date).pop(), at = E.garment(i);
    edits[at] = { ...edits[at], worn: Math.max(0, i.worn - 1), wears: Math.max(0, i.wears - 1), last: last || null, status: i.status === 'wash' ? 'clean' : i.status };
  }
  change({ edits, log }, true);
}
const returned = list => s => ({ edits: list.reduce((e, i) => ({ ...e, [E.garment(i)]: { ...(e[E.garment(i)] || {}), status: 'clean', worn: 0 } }), { ...s.edits }) });
function vote(o, v) {
  const had = S.votes['v:' + o.key] || 0, now = had === v ? 0 : v, votes = { ...S.votes, ['v:' + o.key]: now };
  for (const k of E.voteKeys(o.p)) votes[k] = Math.max(-.15, Math.min(.15, (votes[k] || 0) + (now - had) * .05));
  change({ votes });
}

// ---------- small parts ----------
const Img = (i, small, v = viewsOf(i)[0]) => html`<img src=${src(i, v, small)} alt="" decoding="async" />`;
function Dressed({ p, extras = [], small, motion, tap }) {
  return html`<span class=${'frame ' + (motion || '')}>${layout(p, extras).map(b => {
    const style = `left:${b.x / W * 100}%;top:${b.y / H * 100}%;width:${b.w / W * 100}%;z-index:${Math.round(b.z * 2)};animation-delay:${b.wait}ms`, img = src(b.i, b.v, small);
    return tap ? html`<button key=${b.i.id} style=${style} aria-label=${b.i.name} onClick=${() => tap(b.i)}><img src=${img} alt="" /></button>` : html`<img key=${b.i.id} style=${style} src=${img} alt="" decoding="async" />`;
  })}</span>`;
}
const Card = ({ o }) => html`<span class="card" style=${`background:${WALLS[o.occ]}`}><${Dressed} p=${o.p} extras=${o.scarf ? [o.scarf] : []} small /></span>`;
const withScarf = (o, w) => { const s = o && E.extrasFor(o, owned(), w).find(i => i.kind === 'scarf'); return s ? ` Add the ${said(s)}.` : ''; };
const Chevron = () => html`<svg aria-hidden="true" width="12" height="7" viewBox="0 0 12 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1 L6 6 L11 1" /></svg>`;
const Back = ({ to }) => html`<button class="back" onClick=${back}><svg aria-hidden="true" width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 1 L1 7 L7 13" /></svg>${to || 'Back'}</button>`;
const Menu = ({ list, value, pick, plain, over }) => html`<div class=${'menu ' + (plain ? 'plain ' : '') + (over ? 'over' : '')}>${list.map(([k, name, side, dot]) => html`<button key=${k} aria-pressed=${String(k === value)} onClick=${() => pick(k)}><span>${name}</span>${dot ? html`<span class="dot" style=${'background:' + dot}></span>` : side ? html`<span class="quiet small" style="font-weight:400">${side}</span>` : null}</button>`)}</div>`;
// A line with a name and a value. Tapping it opens the choices underneath.
const Field = ({ id, label, value, list, pick }) => html`<div class="field"><button aria-expanded=${String(ui.field === id)} onClick=${() => show({ field: ui.field === id ? null : id })}><span>${label}</span><span>${(list.find(l => l[0] === value) || [])[1] || value || 'Choose'}</span></button>${ui.field === id && html`<div style="padding-bottom:12px"><${Menu} plain list=${list} value=${value} pick=${k => { ui = { ...ui, field: null }; pick(k); }} /></div>`}</div>`;
const Typed = ({ label, value, hint, set, type }) => html`<label class="field typed"><span>${label}</span><input type=${type || 'text'} value=${value || ''} placeholder=${hint || ''} onInput=${e => set(e.target.value)} enterkeyhint="done" onKeyDown=${e => e.key === 'Enter' && e.target.blur()} /></label>`;
const Step = ({ label, value, text, set, min = 1, max = 99 }) => html`<div class="field typed"><span style="flex:1">${label}</span><span class="step"><button aria-label=${'Less, ' + label} disabled=${value <= min} onClick=${() => set(value - 1)}>−</button><span>${text || value}</span><button aria-label=${'More, ' + label} disabled=${value >= max} onClick=${() => set(value + 1)}>+</button></span></div>`;

function note(i) {
  if (i.wetUntil && i.wetUntil >= today()) return 'Drying until tomorrow';
  if (i.status === 'lent') return i.lentTo ? `With ${i.lentTo} since ${short(i.lentOn)}` : 'Lent out';
  if (i.fit === 'tight') return 'Too tight to wear';
  if (i.cond === 'rough' && i.status === 'clean') return 'For rough jobs';
  if (i.status !== 'clean') return STATUS[i.status];
  const limit = E.washLimit(i, weatherOn(today()).max);
  if (!limit) return i.last ? (i.last === today() ? 'Worn today' : i.last === E.addDays(today(), -1) ? 'Worn yesterday' : 'Ready') : 'Ready';
  if (!i.worn) return 'Fresh';
  const left = limit - i.worn;
  return left <= 1 ? 'One wear left' : `${NUM[left] || left} wears left`;
}
const occTitle = (occ, ev) => occ === 'w' && ev?.event ? `${ev.event}, ${ev.role === 'family' ? 'close family' : 'as a guest'}` : OCCASIONS[occ].name;
const skyLine = w => w.none ? (S.city ? 'No forecast yet' : 'No city set yet') : `${Math.round(w.day)}°${w.usual ? ', ' : ' and '}${w.text}`;

// Which event, your place in it, and who will see you.
const EventPart = ({ date, ev }) => { const set = p => change(setDate(date, { occ: 'w', event: { ...(S.dates[date]?.event || {}), ...p }, fixed: null })); return html`<div>
  <${Field} id="ev" label="Event" value=${ev?.event} list=${E.EVENTS.map(e => [e, e])} pick=${event => set({ event })} />
  <${Field} id="role" label="You are" value=${ev?.role || 'guest'} list=${[['guest', 'A guest'], ['family', 'Close family']]} pick=${role => set({ role })} />
  <${Typed} label="Who will be there" hint="A family or group" value=${ev?.group} set=${group => change(setDate(date, { occ: 'w', event: { ...(S.dates[date]?.event || {}), group } }), true)} />
</div>`; };
const occList = (d, ev) => Object.keys(OCCASIONS).map(k => [k, OCCASIONS[k].name, (cache['any' + d + k] ??= E.anything(k, { ...baseCtx(), time: E.usualTime(k), date: d, weather: weatherOn(d), event: k === 'w' ? ev : null, ironOk: d !== today() })) ? '' : 'Nothing yet']);
const nothing = (occ, ev) => { const m = E.missingFor(occ, items(), ev); return m ? `You need ${m} for this.` : owned().every(i => i.status === 'clean') ? 'No outfit for this yet. A few more clothes will help.' : 'Mark something as back from the wash to see outfits here.'; };
function company(ev, date) {                                // what this group has already seen
  if (!ev?.group) return null;
  const l = S.log.filter(x => x.group === ev.group && x.date < date).pop();
  if (!l) return null;
  const p = people(l.ids), main = p.top || p.full;
  return main ? `Last time, they saw you in the ${said(main)}.` : null;
}

// Day or night: the same occasion, dressed for the light and the temperature.
const now = () => new Date().getHours() >= 17 || new Date().getHours() < 4 ? 'night' : 'day';
const Times = ({ value, pick }) => html`<div class="tabs" role="group" aria-label="Time of day">${[['day', 'Day'], ['night', 'Night']].map(([k, t]) => html`<button key=${k} aria-pressed=${String(k === value)} onClick=${() => pick(k)}>${t}</button>`)}</div>`;

// ---------- screens ----------
function Today() {
  const d = today(), day = upTo(1)[0], occ = ui.occ || day.occ, ev = occ === 'w' ? S.dates[d]?.event || null : null;
  if (day.worn && !ui.again && day.pick) return Worn(day);
  const both = E.hasTime(occ, 'night') && !['g', 'h', 'w'].includes(occ), time = both && ui.time || E.usualTime(occ), options = optionsFor(d, occ, ev, time), o = options.length ? options[ui.n % options.length] : null, w = day.weather;
  const old = !o || ui.n ? null : E.forgotten(owned(), d)[0], put = E.season(owned(), d);
  if (!owned().length) return Welcome();
  return html`<main class="fixed" key="today">
    <h1>${long(d)}</h1>
    <div style="position:relative;z-index:20">
      <button class="pull" aria-expanded=${String(ui.menu === 'occ')} onClick=${() => show({ menu: ui.menu ? null : 'occ' })}><span>${skyLine(w)}. ${occTitle(occ, ev)}</span><${Chevron} /></button>
      ${ui.menu === 'occ' && html`<${Menu} over list=${occList(d, S.dates[d]?.event)} value=${occ} pick=${k => k === 'w' ? open('day', { date: d, occ: 'w', n: 0 }) : show({ occ: k, n: 0, menu: null, time: null })} />`}
      ${both && html`<${Times} value=${time} pick=${t => show({ time: t, n: 0, menu: null })} />`}
    </div>
    <div class="stage" onClick=${() => ui.menu && show({ menu: null })}>${o ? html`<${Dressed} key=${o.key} p=${o.p} extras=${E.extrasFor(o, owned(), w)} motion=${ui.n % 2 ? 'settleB' : 'settleA'} tap=${i => ui.menu ? show({ menu: null }) : open('item', { id: i.id })} />` : null}</div>
    <p class="name">${o ? E.outfitName(o.p) : 'Nothing for this yet'}</p>
    <p class="quiet small g1" style="text-wrap:pretty">${o ? E.why(o, w.none ? null : w, time) + withScarf(o, w) : nothing(occ, ev)}</p>
    ${!S.city ? html`<button class="link small" onClick=${() => open('settings')}>Set your city for the weather</button>` : put ? html`<button class="link small" onClick=${() => open('season')}>${put.move === 'store' ? `Put away ${words(put.items.length, 'warm piece').toLowerCase()} for the summer` : `Bring back ${words(put.items.length, 'piece').toLowerCase()} for the winter`}</button>` : old ? html`<button class="link small" style="text-align:left" onClick=${() => open('item', { id: old.id })}>${old.last ? `You last wore the ${said(old)} on ${short(old.last)}` : `The ${said(old)} ${E.isAre(old)} still waiting for a first wear`}</button>` : null}
    <div class="row" style="margin:16px 0 12px">
      ${o ? html`<button class="btn main" onClick=${() => { wear(o, d, ev); show({ again: false, n: 0, occ: null }); }}>Wear this</button><button class="btn" onClick=${() => show({ n: ui.n + 1, menu: null })}>Show another</button>`
      : html`${seeds.length ? null : html`<button class="btn main" onClick=${() => open('add', { mode: 'own' })}>Add clothes</button>`}<button class="btn" onClick=${() => open('missing')}>See what is missing</button>`}
    </div>
  </main>`;
}
// What a screen shows in place of its list while there are no clothes at all.
const Bare = text => html`<p class="quiet g2" style="text-wrap:pretty">${text}</p><button class="btn main wide g4" onClick=${() => open('add', { mode: 'own' })}>Add clothes</button>`;
// The first screen when there are no clothes yet.
function Welcome() {
  return html`<main class="scroll" key="welcome">
    <h1>Your wardrobe is empty</h1>
    <p class="quiet g2" style="text-wrap:pretty">Add a photo of each thing you wear. A top, a pair of trousers and shoes are enough for the first outfit, and every piece after that brings more.</p>
    <button class="btn main wide g4" onClick=${() => open('add', { mode: 'own' })}>Add clothes</button>
    <h2 class="g4">Your city</h2>
    <p class="quiet g1">Outfits follow the weather there.</p>
    <${City} />
  </main>`;
}
function Worn(day) {
  const o = day.pick, entry = wornOn(day.date).pop(), wet = o.p.shoes && !(o.p.shoes.wetUntil >= day.date);
  return html`<main class="fixed" key="worn">
    <h1>${long(day.date)}</h1>
    <p class="quiet" style="min-height:44px;padding-top:10px">You are wearing this today</p>
    <div class="stage"><${Dressed} p=${o.p} extras=${E.extrasFor(o, owned(), day.weather)} motion="settleA" tap=${i => open('item', { id: i.id })} /></div>
    <p class="name">${E.outfitName(o.p)}</p>
    <p class="quiet small g1">${E.howTo(o, day.weather) || occTitle(o.occ, entry.event ? { event: entry.event } : null)}</p>
    ${wet && day.weather.rain >= 40 && html`<button class="link small" style="text-align:left" onClick=${() => doing(`The ${said(o.p.shoes)} rest until they are dry.`, editing(o.p.shoes.id, { wetUntil: E.addDays(day.date, 1) }))}>The shoes got wet</button>`}
    <div class="row" style="margin:16px 0 12px">
      <button class="btn" onClick=${() => show({ again: true, n: 0, occ: null })}>Dress for later</button>
      <button class="btn" onClick=${() => { unwear(entry); show({ again: false, n: 0 }); }}>I changed my mind</button>
    </div>
  </main>`;
}

function Wardrobe() {
  if (!owned().length) return html`<main class="scroll" key="wardrobe"><h1>Wardrobe</h1>${Bare('Everything you add is kept here, sorted by type.')}</main>`;
  const tab = ui.tab || 'Tops', list = owned().filter(i => E.groupOf(i) === tab);
  return html`<main class="scroll" key="wardrobe">
    <div class="apart"><h1>Wardrobe</h1><button class="link" onClick=${() => open('add', { mode: 'own' })}>Add clothes</button></div>
    <button class="link small" onClick=${() => open('count')}>${once(owned()).length} pieces, see how many of each</button>
    <div class="links small"><button class="link small" onClick=${() => open('add', { mode: 'shop' })}>Check a shop find</button><button class="link small" onClick=${() => open('missing')}>What is missing</button>${E.unworn(owned()).length ? html`<button class="link small" onClick=${() => open('unworn')}>Still to wear</button>` : null}</div>
    <div class="tabs">${E.GROUPS.map(g => html`<button key=${g} aria-pressed=${String(g === tab)} onClick=${() => { show({ tab: g }); }}>${g}</button>`)}</div>
    ${list.length ? (tab === 'Shoes' ? [{ type: 'shoes', name: 'Pairs', count: list.length, items: list }] : E.byType(list)).map(t => html`<section key=${t.type} id=${'type-' + t.type}><div class="apart g3 b2"><h2>${t.name}</h2><span class="quiet">${t.count}</span></div>
      <div class=${'shelf' + (tab === 'Shoes' ? ' flat' : '')}>${t.items.map(i => html`<button key=${i.id} onClick=${() => open('item', { id: i.id })}>
      <span class=${'pic' + (i.status === 'clean' && i.fit !== 'tight' ? '' : ' away')}>${Img(i, true)}</span><span class="strong">${i.name}</span><span class="tiny">${note(i)}</span></button>`)}</div></section>`)
    : html`<p class="quiet g3">${tab === 'Eastern' ? 'No shalwar kameez here yet. Add a photo and they join the outfits for Fridays, Eid and weddings.' : tab === 'Extras' ? 'Scarves, belts, watches, caps and sunglasses go here. Add a photo and they finish the outfits.' : 'Nothing here yet.'}</p>`}
  </main>`;
}

// How many of each type he owns.
function Count() {
  const all = owned(), to = (g, type) => { back(); show({ tab: g }); requestAnimationFrame(() => document.getElementById('type-' + type)?.scrollIntoView()); };
  return html`<main class="scroll" key="count"><${Back} to="Wardrobe" />
    <h1 class="of">What you own</h1>
    <p class="quiet g1">${once(all).length} pieces in all.</p>
    ${E.GROUPS.map(g => { const l = all.filter(i => E.groupOf(i) === g), types = E.byType(l); return types.length ? html`<section key=${g}><div class="apart g3"><h2>${g}</h2><span class="quiet">${once(l).length}</span></div>
      ${types.map(t => html`<div class="field" key=${t.type}><button onClick=${() => to(g, t.type)}><span style=${t.type === 'shirt' ? 'padding:12px 0' : ''}>${t.name}${t.type === 'shirt' ? html`<span class="tiny" style="display:block;font-weight:400;text-align:left;text-wrap:pretty">${E.shirtKinds(t.items)}</span>` : null}</span><span>${t.count}</span></button></div>`)}</section>` : null; })}
  </main>`;
}

// The aim is to wear everything: what has not had a turn yet.
function Unworn() {
  const all = once(owned()).filter(i => (E.slotOf(i) !== 'extra' || i.kind === 'scarf') && i.cond !== 'rough'), left = E.unworn(owned()), done = all.length - left.length;
  return html`<main class="scroll" key="unworn"><${Back} to="Wardrobe" />
    <h1 class="of">Still to wear</h1>
    <p class="quiet g1" style="text-wrap:pretty">${done ? `You have worn ${done} of your ${all.length} pieces so far.` : `None of your ${all.length} pieces has been worn yet.`} The daily outfits bring these forward first.</p>
    ${E.GROUPS.map(g => { const l = left.filter(i => E.groupOf(i) === g); return l.length ? html`<h2 class="g3 b2" key=${g}>${g}</h2><div class=${'shelf' + (g === 'Shoes' ? ' flat' : '')}>${l.map(i => html`<button key=${i.id} onClick=${() => open('item', { id: i.id })}><span class=${'pic' + (i.status === 'clean' ? '' : ' away')}>${Img(i, true)}</span><span class="strong">${i.name}</span><span class="tiny">${note(i)}</span></button>`)}</div>` : null; })}
  </main>`;
}

// Every category with its outfits, from everything owned, for the weather right now.
const inCategory = (key, time) => { const c = E.category(key); return cache['cat' + time + key] ||= E.spaced(E.variety(E.build(c.occ, { ...baseCtx(), log: [], any: true, time, weather: weatherOn(today()), event: c.event }), 20)).map(o => ({ ...o, event: c.event, time })); };
const PAGE = 20, wider = (key, time) => { const c = E.category(key); const first = inCategory(key, time); return cache['all' + time + key] ||= [...first, ...E.spaced(E.everyOutfit(c.occ, { ...baseCtx(), log: [], time, weather: weatherOn(today()), event: c.event }, first).slice(first.length))].map(o => ({ ...o, event: c.event, time })); };
let looking;
function Outfits() {
  if (!owned().length) return html`<main class="scroll" key="outfits"><h1>Outfits</h1>${Bare('Outfits for work, evenings, weddings and the rest appear here once there are clothes to make them from.')}</main>`;
  const time = ui.time || now(), groups = E.CATEGORIES.map(([t, keys]) => [t, keys.filter(k => E.hasTime(E.category(k).occ, time))]).filter(g => g[1].length), every = groups.flatMap(g => g[1]), todo = every.find(k => !cache['cat' + time + k]), front = {}, used = new Set();
  for (const k of every) { if (k === 'w:Mehndi') used.clear(); const list = cache['cat' + time + k] || [], o = list.slice(0, 6).find(x => !used.has(x.core)) || list[0]; if (o) { front[k] = o; used.add(o.core); } }      // a different one on each cover
  if (todo && !looking) looking = setTimeout(() => { looking = null; if (ui.screen === 'outfits') { inCategory(todo, time); draw(); } }, 30);
  return html`<main class="scroll" key="outfits">
    <div class="apart"><h1>Outfits</h1><button class="link" onClick=${() => open('make', { p: {} })}>Make your own</button></div>
    <p class="quiet g1">From everything you own, for the weather right now.</p>
    <${Times} value=${time} pick=${t => show({ time: t })} />
    ${S.mine.length ? (() => { const o = S.mine.map(m => saved(m.ids, m.occ)).find(Boolean); return html`<button class="day g2" onClick=${() => open('mine')}>${o ? html`<${Card} o=${o} />` : html`<span class="card"></span>`}<span style="flex:1;min-width:0"><span style="display:block;font-weight:600">Your own outfits</span><span class="tiny" style="display:block">${words(S.mine.length, 'outfit')} you put together.</span></span></button>`; })() : null}
    ${groups.map(([title, keys]) => html`<h2 class="g3 b2">${title}</h2>${keys.map(key => { const c = E.category(key), list = cache['cat' + time + key], o = front[key]; return html`<button class="day" key=${time + key} onClick=${() => open('category', { key, time })}>
      ${o ? html`<${Card} o=${o} />` : html`<span class="card" style=${`background:${WALLS[c.occ]}`}></span>`}
      <span style="flex:1;min-width:0"><span style="display:block;font-weight:600">${c.name}</span><span class="tiny" style="display:block">${!list || o ? E.TELLS[key] : nothing(c.occ, c.event)}</span></span></button>`; })}`)}
  </main>`;
}
function Category() {
  const c = E.category(ui.key), time = ui.time || now(), shown = ui.shown || PAGE, first = inCategory(ui.key, time), all = shown > PAGE ? wider(ui.key, time) : null, list = (all || first).slice(0, shown);
  return html`<main class="scroll" key=${'cat' + ui.key}>
    <${Back} to="Outfits" />
    <h1 class="of">${c.name}</h1>
    <p class="quiet g1" style="text-wrap:pretty">${E.TELLS[ui.key]}</p>
    ${E.hasTime(c.occ, 'night') && html`<${Times} value=${time} pick=${t => show({ time: t, shown: 0 })} />`}
    ${list.length ? html`<div class="shelf g3">${list.map(o => { const away = E.partsOf(o.p).filter(x => x.status !== 'clean'); return html`<button key=${o.key} onClick=${() => open('outfit', { o })}><${Card} o=${o} /><span class="tiny" style="margin-top:10px">${E.outfitName(o.p)}${away.length ? `. The ${said(away[0])} ${E.isAre(away[0])} ${STATUS[away[0].status].toLowerCase()}.` : ''}</span></button>`; })}</div>
    ${all && shown >= all.length ? html`<p class="quiet g3">That is every good one, ${all.length} in all.</p>` : html`<button class="btn wide g3" onClick=${() => show({ shown: shown + PAGE })}>Show more</button>`}`
    : html`<p class="g3">${nothing(c.occ, c.event)}</p><button class="btn g3" onClick=${() => open('missing')}>See what is missing</button>`}
  </main>`;
}

// The best twenty first, then every other good one.
const allWays = (id, time, first) => { const key = o => [o.p.top, o.p.bottom, o.p.mid, o.p.outer, o.p.full].map(i => i?.id || '').join('.'), had = new Set(first.map(key)); return [...first, ...E.spaced(E.waysToWear(id, { ...baseCtx(), log: [], time, all: true }).filter(o => !had.has(key(o)))).map(o => ({ ...o, time }))]; };
function Item() {
  const i = find(ui.id);
  if (!i) return Wardrobe();
  const views = viewsOf(i), v = (ui.view || 0) % views.length, waysAt = t => cache['w' + t + i.id] ||= E.waysToWear(i.id, { ...baseCtx(), log: [], time: t }).map(o => ({ ...o, time: t })), first = ui.time || now(), time = !ui.time && !waysAt(first).length ? (first === 'day' ? 'night' : 'day') : first, shown = ui.shown || PAGE, every = shown > PAGE ? cache['more' + time + i.id] ||= allWays(i.id, time, waysAt(time)) : null, ways = (every || waysAt(time)).slice(0, shown), count = every ? every.length : ways.length, limit = E.washLimit(i, weatherOn(today()).max), washes = !!E.kindOf(i).wash;
  const line = [i.wears ? `Worn ${i.wears === 1 ? 'once' : i.wears === 2 ? 'twice' : i.wears + ' times'}` : 'Not worn yet', i.last && `last on ${short(i.last)}`].filter(Boolean).join(', ');
  const st = i.status === 'clean' && limit && i.worn ? `${i.worn} of ${limit} wears before a wash` : note(i);
  const set = status => status === 'lent' ? show({ menu: 'lent', lentTo: '' }) : (ui = { ...ui, menu: null }, doing(`${i.name}: ${STATUS[status].toLowerCase()}.`, editing(i.id, { status, ...(status === 'clean' ? { worn: 0 } : {}) })), status === 'gone' && back());
  return html`<main class="scroll" key=${'item' + i.id}>
    <${Back} />
    <button class="hero" key=${v} aria-label=${views.length > 1 ? 'Turn it' : i.name} onClick=${() => views.length > 1 && show({ view: v + 1 })}>${Img(i, false, views[v])}</button>
    <h1 class="of g3">${i.name}</h1>
    <p class="quiet g1">${st}. ${line}.</p>
    ${(i.brand || i.size) && html`<p class="quiet">${[i.brand, i.size && (i.brand ? 'size ' : 'Size ') + i.size].filter(Boolean).join(', ')}</p>`}
    ${ui.just && html`<button class="btn main wide g3" onClick=${() => { stack = [{ screen: 'wardrobe', tab: ui.tab }]; ui = { screen: 'add', mode: 'own', tab: ui.tab }; draw(); top(); }}>Add another</button>`}
    <div class="row g3">
      ${E.groupOf(i) === 'Shoes' ? html`<button class="btn low" onClick=${() => i.wetUntil >= today() ? doing(`The ${said(i)} are dry.`, editing(i.id, { wetUntil: null })) : doing(`The ${said(i)} rest until tomorrow.`, editing(i.id, { wetUntil: E.addDays(today(), 1) }))}>${i.wetUntil >= today() ? 'They are dry' : 'They got wet'}</button>`
      : washes ? html`<button class="btn low" onClick=${() => i.status === 'wash' ? doing(`${i.name} back in the wardrobe.`, returned([i])) : doing(`${i.name} in the wash.`, editing(i.id, { status: 'wash' }))}>${i.status === 'wash' ? 'Back from the wash' : 'Send to the wash'}</button>` : null}
      <button class="btn low" aria-expanded=${String(!!ui.menu)} onClick=${() => show({ menu: ui.menu ? null : 'status' })}>Change status</button>
    </div>
    ${ui.menu === 'status' && html`<div class="g2"><${Menu} plain list=${['clean', 'iron', 'tailor', 'lent', 'stored', 'gone'].map(k => [k, STATUS[k]])} value=${i.status} pick=${set} /></div>`}
    ${ui.menu === 'lent' && html`<div class="g2"><${Typed} label="Who has it" hint="Name" value=${ui.lentTo} set=${t => { ui.lentTo = t; }} /><button class="btn main wide g2" onClick=${() => { const lentTo = (ui.lentTo || '').trim(); ui = { ...ui, menu: null }; doing(`${i.name} lent out.`, editing(i.id, { status: 'lent', lentTo, lentOn: today() })); }}>Save</button></div>`}
    <div class="links g1"><button class="link" onClick=${() => open('edit', { id: i.id })}>Fit and details</button>${E.slotOf(i) !== 'extra' && html`<button class="link" onClick=${() => open('make', { p: { [E.slotOf(i)]: i.id } })}>Build an outfit with ${E.isAre(i) === 'are' ? 'them' : 'it'}</button>`}${i.side && html`<button class="link" onClick=${() => { ui = { ...ui, id: i.side, view: 0, menu: null }; draw(); top(); }}>Turn it inside out</button>`}</div>
    ${E.slotOf(i) !== 'extra' && html`<${Field} id="cond" label="Condition" value=${i.cond || 'good'} list=${Object.entries(E.CONDITIONS)} pick=${cond => { ui = { ...ui, field: null, time: null, shown: 0 }; doing({ good: `The ${said(i)} ${E.isAre(i)} back in every outfit.`, worn: `The ${said(i)} ${E.isAre(i)} kept for casual days.`, rough: `The ${said(i)} ${E.isAre(i)} kept for rough jobs.` }[cond], editing(i.id, { cond })); }} />`}
    ${['tee', 'active', 'hoodie', 'jacket', 'jogger', 'shorts', 'runner', 'sneaker'].includes(i.kind) && html`<${Field} id="use" label="Wear for" value=${i.gym ? 'gym' : 'all'} list=${Object.entries(E.USES)} pick=${use => { ui = { ...ui, field: null, time: null, shown: 0 }; doing(`The ${said(i)} ${E.isAre(i)} ${use === 'gym' ? 'kept for workouts' : 'back in every outfit'}.`, editing(i.id, { gym: use === 'gym' ? 1 : 0 })); }} />`}
    ${E.slotOf(i) === 'extra' && i.kind !== 'scarf' ? html`<p class="quiet g3">It joins outfits by itself when it suits them.</p>` : ways.length || ui.time ? html`<h2 class="g3">${ways.length ? `${words(count, 'way')} to wear ${E.isAre(i) === 'are' ? 'them' : 'it'}` : time === 'night' ? 'Better by day' : 'Better at night'}</h2>
    <div class="b2"><${Times} value=${time} pick=${t => show({ time: t, shown: 0 })} /></div>
    <div class="shelf">${ways.map(o => { const away = E.partsOf(o.p).filter(x => x.id !== i.id && x.status !== 'clean'); return html`<button key=${o.key} onClick=${() => open('outfit', { o })}><${Card} o=${o} /><span class="strong">${OCCASIONS[o.occ].name}</span><span class="tiny">${cap(listOf(E.partsOf(o.p).filter(x => x.id !== i.id).map(said)))}${away.length ? `. The ${said(away[0])} ${E.isAre(away[0])} ${STATUS[away[0].status].toLowerCase()}.` : ''}</span></button>`; })}</div>
    ${ways.length < PAGE ? null : every && shown >= every.length ? html`<p class="quiet g3">That is every good one.</p>` : html`<button class="btn wide g3" onClick=${() => show({ shown: shown + PAGE })}>Show more</button>`}`
    : html`<h2 class="g3">${i.gym ? 'Waiting for workout clothes' : 'Nothing goes with it yet'}</h2><p class="quiet g1">${E.groupOf(i) === 'Eastern' ? 'Add shoes that suit it, such as a Peshawari chappal.' : i.gym ? `Kept for workouts. Add ${E.missingFor('g', owned()) || 'joggers or shorts'} and the outfits appear here.` : 'It needs other pieces that suit it.'}</p>`}
  </main>`;
}

const own = o => S.mine.find(m => m.occ === o.occ && E.keyOf(people(m.ids)) === E.keyOf(o.p));

// ---------- making an outfit yourself ----------
const SLOTS = [['top', 'Top'], ['bottom', 'Trousers or suit'], ['mid', 'Sweater or hoodie'], ['outer', 'Jacket or coat'], ['shoes', 'Shoes']];
function Make() {
  const p = people(ui.p || {}), ready = (p.top && p.bottom) || p.full, right = ready ? E.goodFor(p) : [], occ = ui.occ || right[0] || 'c', o = ready ? { p, occ, key: E.keyOf(p), core: E.coreKey(p) } : null;
  const away = ready ? E.partsOf(p).filter(x => x.status !== 'clean') : [], kept = o && own(o);
  return html`<main class="scroll" key="make"><${Back} />
    <h1 class="of">Make an outfit</h1>
    <div class=${'making g2' + (E.partsOf(p).length ? '' : ' empty')}><${Dressed} p=${p} tap=${i => open('choose', { slot: E.slotOf(i), p: ui.p })} /></div>
    <p class="quiet small g2" style="text-wrap:pretty">${!ready ? 'Choose a top and trousers to begin.' : right.length ? `Good for ${listOf(right.slice(0, 3).map(k => OCCASIONS[k].name.toLowerCase()))}.` : 'This one is outside the usual rules. You can still save it and wear it.'}</p>
    <div class="g2">${[...SLOTS.filter(([k]) => !p.full || ['outer', 'shoes'].includes(k)), ...(owned().some(i => E.slotOf(i) === 'full') ? [['full', 'Shalwar kameez']] : [])].map(([k, name]) => html`<button class="line" key=${k} onClick=${() => open('choose', { slot: k, p: ui.p })}><span class=${p[k] ? 'pic' : 'pic open'}>${p[k] && Img(p[k], true)}</span><span><span class="tiny" style="display:block">${name}</span><span class="strong">${p[k] ? p[k].name : 'Choose'}</span></span></button>`)}</div>
    ${ready && html`<${Field} id="for" label="For" value=${occ} list=${Object.keys(OCCASIONS).map(k => [k, OCCASIONS[k].name])} pick=${k => show({ occ: k, field: null })} />
    <div class="row g3"><button class="btn main" disabled=${!!kept} onClick=${() => { change(s => ({ mine: [{ ids: E.idsOf(p), occ }, ...s.mine] }), true); stack = [{ screen: 'outfits' }]; ui = { screen: 'mine' }; say('Saved with your outfits.'); top(); }}>${kept ? 'Saved' : 'Save outfit'}</button>
    ${away.length ? html`<button class="btn" onClick=${() => open('item', { id: away[0].id })}>The ${said(away[0])} ${E.isAre(away[0])} ${STATUS[away[0].status].toLowerCase()}</button>` : html`<button class="btn" onClick=${() => { wear(o); root('today', { toast: ui.toast }); }}>Wear this</button>`}</div>`}
  </main>`;
}
function Choose() {
  const { slot } = ui, p = people(ui.p || {}), list = once(owned()).concat(owned().filter(i => i.same)).filter(i => E.slotOf(i) === slot && i.fit !== 'tight'), others = Object.keys(p).filter(k => k !== slot);
  const take = id => { const from = stack.pop() || { screen: 'make' }, q = { ...(ui.p || {}), [slot]: id }; if (slot === 'full' && id) { q.top = q.bottom = q.mid = null; } ui = { ...from, p: q }; draw(); top(); };
  const good = others.length ? list.filter(i => E.goes({ ...p, [slot]: i })) : list, rest = list.filter(i => !good.includes(i)), Set_ = l => html`<div class=${'shelf three' + (slot === 'shoes' ? ' flat' : '')}>${l.map(i => html`<button key=${i.id} onClick=${() => take(i.id)}><span class=${'pic' + (i.status === 'clean' ? '' : ' away')}>${Img(i, true)}</span><span class="tiny" style="margin-top:8px">${i.name}</span></button>`)}</div>`;
  return html`<main class="scroll" key=${'choose' + slot}><${Back} />
    <h1 class="of">${(SLOTS.find(x => x[0] === slot) || [0, 'Shalwar kameez'])[1]}</h1>
    ${p[slot] && !['top', 'bottom'].includes(slot) && html`<button class="link" onClick=${() => take(null)}>Leave this out</button>`}
    ${good.length ? html`${others.length ? html`<h2 class="g2 b2">Goes well</h2>` : html`<div class="g2"></div>`}${Set_(good)}` : null}
    ${rest.length ? html`<h2 class="g4 b2">${good.length ? 'Everything else' : 'Nothing matches well, but you can choose'}</h2>${Set_(rest)}` : null}
    ${!list.length && html`<p class="quiet g3">You have nothing here yet.</p>`}
  </main>`;
}
function Mine() {
  const list = S.mine.map(m => saved(m.ids, m.occ)).filter(Boolean);
  return html`<main class="scroll" key="mine"><${Back} to="Outfits" />
    <h1 class="of">Your own outfits</h1>
    <p class="quiet g1">These also come up in your daily outfits.</p>
    <button class="link" onClick=${() => open('make', { p: {} })}>Make another</button>
    ${list.length ? html`<div class="shelf g2">${list.map(o => html`<button key=${o.key + o.occ} onClick=${() => open('outfit', { o })}><${Card} o=${o} /><span class="strong">${OCCASIONS[o.occ].name}</span><span class="tiny">${E.outfitName(o.p)}</span></button>`)}</div>` : html`<p class="quiet g3">Nothing saved yet.</p>`}
  </main>`;
}

function Outfit() {
  const event = ui.o.event || null, time = ui.o.time || E.usualTime(ui.o.occ), o = { ...(saved(E.idsOf(ui.o.p), ui.o.occ) || ui.o), ...(ui.o.scarf ? { scarf: ui.o.scarf } : {}) }, w = weatherOn(today()), v = S.votes['v:' + o.key] || 0, yesterday = E.addDays(today(), -1);
  const away = E.partsOf(o.p).filter(x => x.status !== 'clean'), last = S.log.filter(l => [l.ids.top || l.ids.full, l.ids.bottom].join('.') === o.core).pop();
  return html`<main class="fixed" key=${'outfit' + o.key}>
    <${Back} />
    <div class="stage"><${Dressed} p=${o.p} extras=${E.extrasFor(o, owned(), w)} motion="settleB" tap=${i => open('item', { id: i.id })} /></div>
    <h1 class="of">${event?.event || OCCASIONS[o.occ].name}${E.hasTime(o.occ, 'night') ? `, ${time}` : ''}</h1>
    <p class="strong g1" style="text-wrap:pretty">${E.outfitName(o.p)}</p>
    <p class="quiet small g1" style="text-wrap:pretty">${E.why(o, null)} ${E.howTo(o, w)}${withScarf(o, w)}${last ? ` You last wore this on ${short(last.date)}.` : ''}</p>
    <div class="links g1"><button class="link" aria-pressed=${String(v > 0)} style=${v > 0 ? 'font-weight:600' : ''} onClick=${() => vote(o, 1)}>${v > 0 ? 'Showing more like this' : 'More like this'}</button><button class="link" aria-pressed=${String(v < 0)} style=${v < 0 ? 'font-weight:600' : ''} onClick=${() => vote(o, -1)}>${v < 0 ? 'Showing fewer like this' : 'Less like this'}</button><button class="link" onClick=${() => open('make', { p: E.idsOf(o.p), occ: o.occ })}>Change a piece</button>${own(o) && html`<button class="link" onClick=${() => { const m = own(o); back(); doing('Taken out of your outfits.', s => ({ mine: s.mine.filter(x => x !== m) })); }}>Remove</button>`}</div>
    <div class="row" style="margin:6px 0 12px">${away.length ? html`<button class="btn" onClick=${() => open('item', { id: away[0].id })}>The ${said(away[0])} ${E.isAre(away[0])} ${STATUS[away[0].status].toLowerCase()}</button>` : html`<button class="btn main" onClick=${() => { wear(o, today(), event); root('today', { toast: ui.toast }); }}>Wear this</button>${!wornOn(yesterday).length && html`<button class="btn" onClick=${() => { wear(o, yesterday, event); }}>I wore this yesterday</button>`}`}</div>
  </main>`;
}

function Laundry() {
  const all = once(owned()), basket = all.filter(i => i.status === 'wash'), away = all.filter(i => !['clean', 'wash'].includes(i.status)), near = all.filter(i => { const l = E.washLimit(i, weatherOn(today()).max); return i.status === 'clean' && l > 1 && i.worn && l - i.worn === 1; });
  const Line = i => html`<button class="line" key=${i.id} onClick=${() => open('item', { id: i.id })}><span class="pic">${Img(i, true)}</span><span><span class="strong" style="display:block">${i.name}</span><span class="tiny">${note(i)}</span></span></button>`;
  return html`<main class="scroll" key="laundry">
    <h1>Laundry</h1>
    <p class="quiet g1">${basket.length ? `${words(basket.length, 'piece')} in the wash. Tap one when it comes back.` : 'Nothing is in the wash. Pieces come here by themselves once they have been worn enough.'}</p>
    ${basket.length ? html`<div class="shelf three g3">${basket.map(i => html`<button key=${i.id} aria-label=${`${i.name}, back from the wash`} onClick=${() => doing(`${i.name} back in the wardrobe.`, returned([i]))}><span class="pic">${Img(i, true)}</span><span class="small" style="margin-top:8px;line-height:1.35">${i.name}</span></button>`)}</div>
    <button class="btn main wide g3" onClick=${() => doing('Everything is back in the wardrobe.', returned(basket))}>Everything is back</button>` : null}
    ${near.length ? html`<h2 class="g4">One wear left</h2>${near.map(Line)}` : null}
    ${away.length ? html`<h2 class="g4">Elsewhere</h2>${away.map(Line)}` : null}
  </main>`;
}

function Plan() {
  if (!owned().length) return html`<main class="scroll" key="plan"><div class="apart"><h1>The week ahead</h1><button class="link" onClick=${() => open('settings')}>Settings</button></div>${Bare('An outfit for each day appears here once there are clothes to plan with. Settings has your usual week, your city and the reminder.')}</main>`;
  const days = week().slice(1);
  return html`<main class="scroll" key="plan">
    <div class="apart"><h1>The week ahead</h1><button class="link" onClick=${() => open('settings')}>Settings</button></div>
    <p class="quiet g1 b2">No outfit repeats, and everything is clean in time.</p>
    ${days.map(d => { const w = d.weather, who = company(d.event, d.date), iron = d.pick && E.partsOf(d.pick.p).find(i => i.status === 'iron'); return html`<button class="day" key=${d.date} onClick=${() => open('day', { date: d.date, occ: d.occ, n: 0 })}>
      ${d.pick ? html`<${Card} o=${{ p: d.pick.p, occ: d.occ }} />` : html`<span class="card" style=${`background:${WALLS[d.occ]}`}></span>`}
      <span style="flex:1;min-width:0"><span style="display:block;font-weight:600">${weekday(d.date)} ${E.parse(d.date).getDate()}</span><span style="display:block">${occTitle(d.occ, d.event)}${w.none ? '' : `, ${Math.round(E.feelsFor(w, d.occ))}°`}${w.rain >= 50 ? ' with rain' : ''}</span><span class="tiny" style="display:block">${d.pick ? E.outfitName(d.pick.p) : nothing(d.occ, d.event)}${who ? ' ' + who : ''}${iron ? ` The ${said(iron)} ${iron ? E.isAre(iron) === 'are' ? 'need' : 'needs' : ''} ironing.` : ''}</span></span></button>`; })}
    <button class="btn wide g3" onClick=${() => open('trip')}>Pack for a trip</button>
    <button class="btn wide g2" onClick=${() => open('worn')}>What you wore</button>
  </main>`;
}

function Day() {
  const d = ui.date, is = d === today(), f = forDate(d), occ = ui.occ || f.occ, ev = occ === 'w' ? f.event : null, options = optionsFor(d, occ, ev), o = options.length ? options[(ui.n || 0) % options.length] : null, w = f.weather, who = company(ev, d);
  const kept = f.fixed && o?.fixed;
  return html`<main class=${occ === 'w' ? 'scroll' : 'fixed'} key=${'day' + d}>
    <${Back} to=${is ? 'Today' : 'The week ahead'} />
    <h1 class="of">${long(d)}</h1>
    <div style="position:relative;z-index:20"><button class="pull" aria-expanded=${String(ui.menu === 'occ')} onClick=${() => show({ menu: ui.menu ? null : 'occ' })}><span>${skyLine(w)}. ${OCCASIONS[occ].name}</span><${Chevron} /></button>
    ${ui.menu === 'occ' && html`<${Menu} over list=${occList(d, f.event)} value=${occ} pick=${k => { ui = { ...ui, occ: k, n: 0, menu: null }; change(setDate(d, { occ: k, fixed: null })); }} />`}</div>
    ${occ === 'w' && html`<${EventPart} date=${d} ev=${ev} />`}
    <div class="stage" style=${occ === 'w' ? 'height:390px;flex:none' : ''}>${o && html`<${Dressed} key=${o.key} p=${o.p} extras=${E.extrasFor(o, owned(), w)} motion=${ui.n % 2 ? 'settleB' : 'settleA'} tap=${i => open('item', { id: i.id })} />`}</div>
    <p class="name">${o ? E.outfitName(o.p) : 'Nothing for this yet'}</p>
    <p class="quiet small g1" style="text-wrap:pretty">${o ? `${occ === 'w' && !o.p.full && o.p.bottom.kind !== 'suit' ? (['blazer', 'waistcoat'].includes(o.p.outer?.kind) ? E.why(o, w) + ' A shalwar kameez with a waistcoat would suit it even better.' : 'This is the closest you have. A shalwar kameez with a waistcoat would suit it better.') : E.why(o, w)} ${E.howTo(o, w) || ''}${withScarf(o, w)}` : nothing(occ, ev)}${who ? ' ' + who : ''}</p>
    <div class="row" style="margin:16px 0 12px">${o ? html`${is ? html`<button class="btn main" onClick=${() => { wear(o, d, ev); root('today', { toast: ui.toast }); }}>Wear this</button>` : html`<button class="btn main" onClick=${() => { ui = { ...ui, n: 0 }; kept ? change(setDate(d, { fixed: null })) : (change(setDate(d, { occ, fixed: E.idsOf(o.p) }), true), say(`Kept for ${weekday(d)}.`)); }}>${kept ? 'Let it change' : 'Keep this one'}</button>`}<button class="btn" onClick=${() => show({ n: (ui.n || 0) + 1, menu: null })}>Show another</button>` : html`<button class="btn" onClick=${() => open('missing')}>See what is missing</button>`}</div>
  </main>`;
}

// ---------- adding clothes, and checking something in a shop ----------
const blank = { name: '', kind: 'shirt', pattern: 'plain', fit: 'right', turn: 0, light: 0, long: 1 };
let cut = null;
async function photo(get) {
  const url = await get();
  if (!url) return;
  show({ step: 'work', shot: url, error: null });
  try {
    const { cutOut } = await import('./cutout.js');
    cut = await cutOut(url);
    if (!cut) throw new Error('nothing found');
    ui = { ...ui, step: 'look', rub: false, form: { ...blank, ...(ui.form || {}), turn: 0, light: 0 } };
    await redo();
  } catch (e) { console.warn('cutout', e); show({ step: null, error: 'It was hard to find the piece in that photo. Lay it flat on something plain, with the whole piece in view, and try again.' }); }
}
async function redo(patch = {}) {
  const { finish, readColour } = await import('./cutout.js'), form = { ...ui.form, ...patch }, r = finish(cut, form), seen = readColour(r.flat);
  const preview = await new Promise(done => r.out.toBlob(b => done(URL.createObjectURL(b)), 'image/png'));
  show({ result: r, preview, form: { ...form, lab: seen.lab, colour: form.chosen || seen.colour } });
}
// Rubbing out bits the cut-out kept by mistake, such as a hanger or a corner of the bed.
async function startRub() {
  if (ui.rub) { ui.rub = false; return redo(); }
  if (ui.form.turn) { const { turned } = await import('./cutout.js'); cut = turned(cut, ui.form.turn); await redo({ turn: 0 }); }
  show({ rub: true });
}
function rub(e) {
  if (e.type === 'pointerdown') e.target.setPointerCapture(e.pointerId); else if (!e.buttons) return;
  e.preventDefault();
  const c = e.target, b = c.getBoundingClientRect(), q = c.width / b.width, x = (e.clientX - b.left) * q, y = (e.clientY - b.top) * q, m = ui.result.map, wipe = (cv, X, Y, R) => { const g = cv.getContext('2d'); g.save(); g.resetTransform(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); g.restore(); };
  wipe(c, x, y, 15 * q); wipe(cut, (x - m.m) / m.k + m.x, (y - m.m) / m.k + m.y, 15 * q / m.k);
}
const canvasOf = c => { if (c && c.dataset.of !== ui.preview) { c.dataset.of = ui.preview; const o = ui.result.out; c.width = o.width; c.height = o.height; c.getContext('2d').drawImage(o, 0, 0); } };
const pieceFrom = f => {
  const k = KINDS[f.kind], bold = { plain: 0, check: 1, stripe: 1, print: 1, graphic: 2 }[f.pattern] + (f.big ? 1 : 0);
  return { name: (f.name || '').trim() || autoName(f), kind: f.kind, colour: f.colour, lab: f.lab || COLOURS[f.colour][1], pattern: f.pattern, bold: f.pattern === 'plain' ? 0 : bold, dress: f.dress ?? (f.pattern === 'graphic' ? 2.2 : k.dress), warm: f.warm ?? k.warm, fit: f.fit, ...(f.long && ['shirt', 'polo', 'tee'].includes(f.kind) ? { long: 1 } : {}) };
};
const autoName = f => cap(`${COLOURS[f.colour]?.[0].toLowerCase().replace(' or stone', '') || ''} ${f.pattern !== 'plain' && f.pattern !== 'graphic' ? { check: 'check ', stripe: 'stripe ', print: 'print ' }[f.pattern] : ''}${KINDS[f.kind].label.toLowerCase().replace(/^(chinos|joggers|sweater|hoodie|derbies|sandals|sherwani|suede) or .*/, '$1').replace('t-shirt', 'T-shirt').replace('peshawari', 'Peshawari')}`.trim());
const kindList = GROUP => E.GROUPS.flatMap(g => Object.entries(KINDS).filter(([, v]) => v.group === g).map(([k, v]) => [k, v.label, g]));
const lab2rgb = l => { let y = (l[0] + 16) / 116, x = l[1] / 500 + y, z = y - l[2] / 200; [x, y, z] = [x, y, z].map(t => t ** 3 > .008856 ? t ** 3 : (t - 16 / 116) / 7.787); x *= .9505; z *= 1.089; const g = [3.2406 * x - 1.5372 * y - .4986 * z, -.9689 * x + 1.8758 * y + .0415 * z, .0557 * x - .204 * y + 1.057 * z].map(v => Math.round(255 * Math.max(0, Math.min(1, v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)))); return `rgb(${g})`; };
const Details = ({ f, set, full }) => { const k = KINDS[f.kind]; return html`<div>
  <${Field} id="kind" label="Type" value=${f.kind} list=${kindList()} pick=${kind => set({ kind, long: kind === 'shirt' ? 1 : 0, dress: undefined, warm: undefined, limit: undefined })} />
  <${Field} id="colour" label="Main colour" value=${f.colour} list=${Object.entries(COLOURS).map(([c, v]) => [c, v[0], null, lab2rgb(v[1])])} pick=${colour => set({ colour, chosen: colour })} />
  ${!['Shoes', 'Extras'].includes(k.group) && html`<${Field} id="pattern" label="Pattern" value=${f.pattern} list=${Object.entries(PATTERNS)} pick=${pattern => set({ pattern })} />`}
  ${['shirt', 'polo', 'tee'].includes(f.kind) && html`<${Field} id="long" label="Sleeves" value=${f.long ? 'l' : 's'} list=${[['l', 'Long'], ['s', 'Short']]} pick=${v => set({ long: v === 'l' ? 1 : 0 })} />`}
  ${!['Shoes', 'Extras'].includes(k.group) && html`<${Field} id="fit" label="How it fits you" value=${f.fit} list=${Object.entries(FITS)} pick=${fit => set({ fit })} />`}
  ${full && html`<${Typed} label="Name" value=${f.name} hint=${autoName(f)} set=${name => set({ name }, true)} />
    ${k.group !== 'Extras' && html`<${Step} label="How dressy" value=${Math.round(f.dress ?? k.dress)} text=${['', 'Sports', 'Very casual', 'Casual', 'Relaxed', 'Neat', 'Smart', 'Dressy', 'Formal', 'Very formal', 'Black tie'][Math.round(f.dress ?? k.dress)]} max=${10} set=${dress => set({ dress })} />`}
    ${k.wash ? html`<${Step} label="Wears before a wash" value=${f.limit ?? k.wash} max=${60} set=${limit => set({ limit })} />` : null}`}
</div>`; };

function Add() {
  const shop = ui.mode === 'shop', f = ui.form;
  if (ui.step === 'work') return html`<main class="fixed" key="work"><${Back} /><div class="stage"><img class="breathe" src=${ui.shot} alt="" style="max-width:78%;max-height:88%;border-radius:20px;object-fit:contain" /></div><h1 class="of">Cutting it out</h1><p class="quiet g1" style="margin-bottom:34px">This can take a little while. The photo stays on your phone.</p></main>`;
  if (ui.step === 'look' && f) return html`<main class="scroll" key="look"><${Back} />
    <div class="hero" style="height:280px">${ui.rub ? html`<canvas key=${ui.preview} ref=${canvasOf} style="max-width:100%;max-height:100%;touch-action:none" onPointerDown=${rub} onPointerMove=${rub}></canvas>` : html`<img key=${ui.preview} src=${ui.preview} alt="" style="animation-duration:500ms" />`}</div>
    ${ui.rub ? html`<p class="quiet small" style="text-align:center">Rub out anything that is not part of it.</p>` : null}
    <div class="links" style="justify-content:center"><button class="link" onClick=${() => redo({ turn: (f.turn + 90) % 360 })}>Turn</button><button class="link" onClick=${() => redo({ light: Math.min(3, f.light + 1) })}>Lighter</button><button class="link" onClick=${() => redo({ light: Math.max(-3, f.light - 1) })}>Darker</button><button class="link" aria-pressed=${String(!!ui.rub)} style=${ui.rub ? 'font-weight:600' : ''} onClick=${startRub}>${ui.rub ? 'Done' : 'Rub out'}</button></div>
    <div class="g2"><${Details} f=${f} full=${!shop} set=${(p, quiet) => { ui.form = { ...ui.form, ...p }; if (!quiet) draw(); }} /></div>
    <button class="btn main wide g3" onClick=${async () => { if (ui.rub) { ui.rub = false; await redo(); } shop ? judge() : keep(); }}>${shop ? 'See what it goes with' : 'Add to the wardrobe'}</button><button class="btn wide g2" onClick=${() => show({ step: null })}>Use another photo</button></main>`;
  if (ui.step === 'judge') return Judge();
  return html`<main class="scroll" key="add"><${Back} to="Wardrobe" />
    <h1>${shop ? 'Check a shop find' : 'Add clothes'}</h1>
    <p class="quiet g2" style="text-wrap:pretty">${ui.error || (shop ? 'Take a photo of it in the shop, or use one from a website. You will see what it goes with at home before you buy it.' : 'Lay it flat on something plain, with the whole piece in view and no strong shadow. One photo is enough.')}</p>
    <button class="btn main wide g4" onClick=${() => photo(N.takePhoto)}>Take a photo</button>
    <button class="btn wide g2" onClick=${() => photo(N.choosePhoto)}>Choose from the gallery</button></main>`;
}
async function store(result, piece) {
  const { toBlob } = await import('./cutout.js'), id = 'n' + Date.now().toString(36), c = result.out;
  await N.savePhoto(id + '.webp', await toBlob(c)); await N.savePhoto(id + '-s.webp', await toBlob(c, 400));
  return { ...piece, id, own: 1, added: today(), views: [id], sizes: { [id]: [c.width, c.height] } };
}
async function keep() {
  const piece = pieceFrom(ui.form), item = await store(ui.result, { ...piece, ...(ui.form.limit ? { limit: ui.form.limit } : {}) });
  change(s => ({ added: [...s.added, item] }), true); cut = null;
  stack = [{ screen: 'wardrobe', tab: E.groupOf(item) }]; ui = { screen: 'item', id: item.id, tab: E.groupOf(item), just: true }; say(`${item.name} added.`);
}
function judge() {
  const piece = { ...pieceFrom(ui.form), id: 'shop', status: 'clean', worn: 0 };
  const all = owned(), r = E.newOutfits(piece, { ...baseCtx(), items: all }), twin = E.similarTo(piece, all), ways = E.slotOf(piece) === 'extra' ? [] : E.waysToWear('shop', { ...baseCtx(), time: 'day', log: [], items: [...all, { ...piece, views: ['shop'], preview: ui.preview, own: 1 }] }, 6);
  show({ step: 'judge', piece, r, twin, ways }); top();
}
function Judge() {
  const { piece, r, twin, ways } = ui, bits = [r.mates.Tops && words(r.mates.Tops, 'top').toLowerCase(), r.mates.Bottoms && words(r.mates.Bottoms, 'pair').toLowerCase() + ' of trousers', r.mates.Shoes && words(r.mates.Shoes, 'pair').toLowerCase() + ' of shoes', r.mates.Eastern && words(r.mates.Eastern, 'shalwar kameez', 'shalwar kameez').toLowerCase()].filter(Boolean);
  const extra = E.slotOf(piece) === 'extra', them = E.isAre(piece) === 'are';
  return html`<main class="scroll" key="judge"><${Back} />
    <div class="hero"><img src=${ui.preview} alt="" /></div>
    <h1 class="of g3">${extra ? `${piece.name}` : r.count ? `${them ? 'These' : 'This'} ${said(piece)} ${them ? 'make' : 'makes'} ${words(r.count, 'new outfit').toLowerCase()}` : `Very little at home goes with ${them ? 'these' : 'this'}`}</h1>
    <p class="quiet g2" style="text-wrap:pretty">${extra ? 'It can finish outfits you already have.' : r.count ? `${them ? 'They go' : 'It goes'} well with ${listOf(bits)} you own.` : 'It would need other new pieces to be useful.'}</p>
    ${twin && html`<div class="line g2"><span class="pic">${Img(twin, true)}</span><span>You already have the ${said(twin)}, which ${E.isAre(twin) === 'are' ? 'do' : 'does'} much the same job.</span></div>`}
    <div class="row g3"><button class="btn main" onClick=${async () => { ui.form = { ...ui.form }; await keep(); }}>I bought it</button><button class="btn" onClick=${() => { cut = null; root('wardrobe'); }}>Leave it</button></div>
    ${ways.length ? html`<h2 class="g4 b2">With what you have</h2><div class="shelf">${ways.map(o => html`<div key=${o.key}><${Card} o=${o} /><p class="strong g2">${OCCASIONS[o.occ].name}</p><p class="tiny">${cap(listOf(E.partsOf(o.p).filter(x => x.id !== 'shop').map(said)))}</p></div>`)}</div>` : null}
  </main>`;
}
function Edit() {
  const i = find(ui.id), set = p => { const { chosen, ...q } = p; if (q.colour) q.lab = COLOURS[q.colour][1]; change(editing(i.id, q), Object.keys(p)[0] === 'name'); };
  return html`<main class="scroll" key="edit"><${Back} />
    <div class="hero" style="height:180px">${Img(i, false)}</div>
    <h1 class="of g3">Fit and details</h1>
    <p class="quiet g1 b2">Outfits change to match what you set here.</p>
    <${Details} f=${i} full set=${set} />
    ${i.own && html`<button class="link g3" onClick=${() => { stack.pop(); back(); doing(`${i.name} removed.`, s => ({ added: s.added.filter(a => a.id !== i.id) })); }}>Remove it from the app</button>`}
  </main>`;
}

function Missing() {
  if (owned().length < 3) return html`<main class="scroll" key="missing"><${Back} /><h1>What is missing</h1><p class="quiet g2" style="text-wrap:pretty">Add a few of your clothes first. Then this shows what would go with the most of them.</p><button class="btn main wide g4" onClick=${() => open('add', { mode: 'own' })}>Add clothes</button></main>`;
  if (!cache.gaps) { setTimeout(() => { cache.gaps = E.whatIsMissing(baseCtx()); draw(); }, 350); }
  return html`<main class="scroll" key="missing"><${Back} />
    <h1>What is missing</h1>
    <p class="quiet g2">${cache.gaps ? 'In order of how much each one would add to what you own.' : 'Going through your clothes.'}</p>
    ${(cache.gaps || []).map(g => { const m = ['Eastern'].includes(E.groupOf(g.item)) || g.item.kind === 'waistcoat' ? {} : g.mates, goes = [m.Tops && `${m.Tops} ${m.Tops === 1 ? 'top' : 'tops'}`, m.Bottoms && `${m.Bottoms} ${m.Bottoms === 1 ? 'pair' : 'pairs'} of trousers`, m.Shoes && !m.Tops && `${m.Shoes} ${m.Shoes === 1 ? 'pair' : 'pairs'} of shoes`].filter(Boolean); return html`<div class="line" key=${g.item.id} style="align-items:flex-start;padding:12px 0"><span class="dot" style=${`background:${lab2rgb(g.item.lab)};width:40px;height:40px;margin-top:4px`}></span><span><span style="display:block;font-weight:600">${g.item.name}</span><span style="display:block">${g.item.why}</span>${goes.length ? html`<span class="tiny">Goes with ${listOf(goes)}.</span>` : null}</span></div>`; })}
  </main>`;
}

function Season() {
  const p = E.season(owned(), today());
  if (!p) return html`<main class="scroll" key="season"><${Back} /><h1>All done</h1><p class="quiet g2">Nothing needs moving right now.</p></main>`;
  const store = p.move === 'store', left = p.items.filter(i => !(ui.keep || []).includes(i.id));
  return html`<main class="scroll" key="season"><${Back} /><h1>${store ? 'Put away for the summer' : 'Bring back for the winter'}</h1>
    <p class="quiet g2 b2">${store ? 'Wash them first. Tap any you want to keep out.' : 'Tap any you want to leave in storage.'}</p>
    <div class="shelf three">${p.items.map(i => html`<button key=${i.id} aria-pressed=${String(left.includes(i))} onClick=${() => show({ keep: left.includes(i) ? [...(ui.keep || []), i.id] : ui.keep.filter(k => k !== i.id) })}><span class=${'pic' + (left.includes(i) ? '' : ' away')}>${Img(i, true)}</span><span class="small g1">${i.name}</span></button>`)}</div>
    <button class="btn main wide g3" disabled=${!left.length} onClick=${() => { back(); doing(store ? 'Put away until October.' : 'Back in the wardrobe.', s => ({ edits: left.reduce((e, i) => ({ ...e, [i.id]: { ...(e[i.id] || {}), status: store ? 'stored' : 'clean', worn: 0 } }), { ...s.edits }) })); }}>${store ? 'Put them away' : 'Bring them back'}</button></main>`;
}

// ---------- trips ----------
async function pack() {
  const t = { ...S.trip }; let days = {}, place = null;
  show({ busy: true });
  try { place = t.where ? (await findCity(t.where))[0] : S.city; days = place ? (await forecast(place)).days : {}; } catch { /* no connection: use the usual weather */ }
  const list = [];
  for (let k = 0; k <= t.nights; k++) { const date = E.addDays(t.from, k); list.push({ date, occ: t.occ[k] || (k === 0 || k === t.nights ? 't' : t.mostly), weather: days[date] || usual(date) }); }
  const r = E.packTrip(list, baseCtx());
  ui = { ...ui, busy: false };
  change({ trip: { ...t, place: t.where && (place?.name || t.where), days: r.days.map(d => ({ date: d.date, occ: d.occ, ids: d.pick && E.idsOf(d.pick.p), day: d.weather.none ? null : Math.round(d.weather.day), rain: d.weather.rain, usual: !!d.weather.usual })), items: r.items.map(i => i.id), packed: {} } }); top();
}
function Trip() {
  const t = S.trip || { where: '', from: E.addDays(today(), 1), nights: 3, mostly: 'c', occ: {} }, set = (p, quietly) => change(s => ({ trip: { ...t, ...(s.trip || {}), ...p } }), quietly);
  if (t.days) {
    const things = t.items.map(find).filter(Boolean), left = things.filter(i => !t.packed[i.id]).length, order = ['Tops', 'Eastern', 'Suits', 'Layers', 'Bottoms', 'Shoes'];
    return html`<main class="scroll" key="packed"><${Back} />
      <h1>${t.place ? `Packing for ${t.place}` : 'Packing'}</h1>
      <p class="quiet g1 b2">${cap(words(t.days.length, 'day').toLowerCase())}, ${words(things.length, 'piece').toLowerCase()}. ${left ? 'Tap each one as it goes in the bag.' : 'Everything is in the bag.'}${t.days.some(d => d.day == null) ? ' There is no forecast for these dates, so this is for a mild day.' : t.days.some(d => d.usual) ? ' No forecast for these dates yet, so this uses the usual weather here.' : ''}</p>
      <div class="shelf three">${things.sort((a, b) => order.indexOf(E.groupOf(a)) - order.indexOf(E.groupOf(b))).map(i => html`<button key=${i.id} aria-pressed=${String(!!t.packed[i.id])} onClick=${() => set({ packed: { ...t.packed, [i.id]: !t.packed[i.id] } })}><span class=${'pic' + (t.packed[i.id] ? ' away' : '')}>${Img(i, true)}</span><span class="small g1" style="line-height:1.35">${i.name}</span><span class="tiny">${t.packed[i.id] ? 'Packed' : ''}</span></button>`)}</div>
      <h2 class="g4">Day by day</h2>
      ${t.days.map(d => { const o = d.ids && saved(d.ids, d.occ); return html`<div class="day" key=${d.date}>${o ? html`<${Card} o=${o} />` : html`<span class="card" style=${`background:${WALLS[d.occ]}`}></span>`}<span style="flex:1;min-width:0"><span style="display:block;font-weight:600">${weekday(d.date)} ${E.parse(d.date).getDate()}</span><span style="display:block">${OCCASIONS[d.occ].name}${d.day == null ? '' : `, ${d.day}°`}${d.rain >= 50 ? ' with rain' : ''}</span><span class="tiny">${o ? E.outfitName(o.p) : 'Nothing clean for this'}</span></span></div>`; })}
      <button class="btn wide g3" onClick=${() => set({ days: null })}>Change the trip</button><button class="link g1" onClick=${() => { change({ trip: null }, true); back(); }}>The trip is over</button></main>`;
  }
  const kinds = Object.keys(OCCASIONS).map(k => [k, OCCASIONS[k].name]);
  return html`<main class="scroll" key="trip"><${Back} />
    <h1>Pack for a trip</h1><p class="quiet g2 b2">Few pieces, and a different outfit each day.</p>
    <${Typed} label="Where to" hint="City" value=${t.where} set=${where => set({ where }, true)} />
    <${Typed} label="Leaving on" type="date" value=${t.from} set=${from => from && set({ from })} />
    <${Step} label="Nights away" value=${t.nights} max=${14} set=${nights => set({ nights })} />
    <${Field} id="mostly" label="Mostly for" value=${t.mostly} list=${kinds} pick=${mostly => set({ mostly, occ: {} })} />
    ${Array.from({ length: Math.max(0, t.nights - 1) }, (_, k) => k + 1).map(k => html`<${Field} key=${k} id=${'d' + k} label=${`${weekday(E.addDays(t.from, k))} ${E.parse(E.addDays(t.from, k)).getDate()}`} value=${t.occ[k] || t.mostly} list=${kinds} pick=${o => set({ occ: { ...t.occ, [k]: o } })} />`)}
    <button class="btn main wide g3" disabled=${ui.busy} onClick=${() => { change(s => ({ trip: s.trip || t }), true); pack(); }}>${ui.busy ? 'Choosing' : 'Choose what to pack'}</button></main>`;
}

function WornScreen() {
  const now = E.parse(ui.month || today()), first = new Date(now.getFullYear(), now.getMonth(), 1, 12), n = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
  const move = k => show({ month: E.iso(new Date(now.getFullYear(), now.getMonth() + k, 1, 12)), pickDay: null }), all = owned().filter(i => E.slotOf(i) !== 'extra'), used = all.filter(i => i.wears), most = used.filter(i => i.wears > 1).sort((a, b) => b.wears - a.wears).slice(0, 3);
  const entries = ui.pickDay ? wornOn(ui.pickDay) : [];
  return html`<main class="scroll" key="wornlist"><${Back} />
    <h1>What you wore</h1>
    <div class="apart g1"><button class="link" onClick=${() => move(-1)}>Earlier</button><span class="strong">${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span><button class="link" disabled=${E.iso(first).slice(0, 7) >= today().slice(0, 7)} onClick=${() => move(1)}>Later</button></div>
    <div class="month">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => html`<span key=${d}>${d}</span>`)}${Array.from({ length: lead }, (_, k) => html`<span key=${'x' + k}></span>`)}${Array.from({ length: n }, (_, k) => {
      const d = E.iso(new Date(now.getFullYear(), now.getMonth(), k + 1, 12)), l = wornOn(d)[0], o = l && logged(l);
      return o ? html`<button key=${d} aria-label=${long(d)} onClick=${() => show({ pickDay: ui.pickDay === d ? null : d })}>${k + 1}<${Card} o=${o} /></button>` : html`<span key=${d}>${k + 1}<span class="none" style="display:block"></span></span>`; })}</div>
    ${entries.map(l => { const o = logged(l); return o && html`<div class="day g2" key=${l.date + l.occ}><${Card} o=${o} /><span style="flex:1;min-width:0"><span style="display:block;font-weight:600">${long(l.date)}</span><span style="display:block">${l.event || OCCASIONS[l.occ].name}${l.group ? ', ' + l.group : ''}</span><span class="tiny" style="display:block">${E.outfitName(o.p)}</span><button class="link small" onClick=${() => { unwear(l); show({ pickDay: null }); }}>Remove this</button></span></div>`; })}
    <p class="quiet g3">${used.length ? `You have worn ${used.length} of your ${all.length} pieces since ${short(S.since)}.` : 'Tap Wear this on an outfit and it shows up here.'}</p>
    ${most.length ? html`<h2 class="g4">Worn most</h2>${most.map(i => html`<button class="line" key=${i.id} onClick=${() => open('item', { id: i.id })}><span class="pic">${Img(i, true)}</span><span><span class="strong" style="display:block">${i.name}</span><span class="tiny">${i.wears === 2 ? 'Twice' : i.wears + ' times'}</span></span></button>`)}` : null}
  </main>`;
}

function City() {
  return html`<div><${Typed} label="City" value=${ui.city ?? S.city?.name} hint="For example, Lahore" set=${city => { ui.city = city; draw(); }} />
    ${ui.city && ui.city !== S.city?.name ? html`<button class="btn wide g2" onClick=${async () => { try { const c = await findCity(ui.city); c.length ? show({ cities: c }) : say('No city by that name.'); } catch { say('No connection right now.'); } }}>Find it</button>` : null}
    ${ui.cities && html`<div class="g2"><${Menu} plain list=${ui.cities.map((c, k) => [k, c.name, c.where])} pick=${k => { const c = ui.cities[k]; ui = { ...ui, cities: null, city: null }; change({ city: { name: c.name, lat: c.lat, lon: c.lon }, weather: null }); sky(true); }} /></div>`}</div>`;
}
function Settings() {
  const r = S.reminder, times = [[19, 0], [20, 0], [21, 0], [22, 0], [23, 0]].map(([h, m]) => [`${h}:${m}`, `${h - 12} in the evening`]), kinds = Object.keys(OCCASIONS).filter(k => k !== 'w').map(k => [k, OCCASIONS[k].name]);
  const remind = async on => { const ok = await N.setReminder({ ...r, on }); change({ reminder: { ...r, on: on && ok } }); if (on && !ok) say('Allow notifications for My Wardrobe in the phone settings first.'); };
  return html`<main class="scroll" key="settings"><${Back} to="The week ahead" />
    <h1 class="b2">Settings</h1>
    <${Field} id="remind" label="Reminder the night before" value=${r.on ? `${r.h}:${r.m}` : 'off'} list=${[['off', 'Off'], ...times]} pick=${v => { if (v === 'off') return remind(false); const [h, m] = v.split(':').map(Number); r.h = h; r.m = m; remind(true); }} />
    <h2 class="g4">Your usual week</h2>
    ${[1, 2, 3, 4, 5, 6, 0].map(k => html`<${Field} key=${k} id=${'w' + k} label=${WEEK[k]} value=${S.pattern[k]} list=${kinds} pick=${o => change(s => ({ pattern: s.pattern.map((v, n) => n === k ? o : v) }))} />`)}
    <h2 class="g4">Weather</h2>
    <${City} />
    <p class="tiny g2">Forecasts come from Open-Meteo.com. Only the city is sent, nothing about you or your clothes.</p>
    <h2 class="g4 b2">Backup</h2>
    <button class="btn wide" onClick=${async () => { N.save(S); const m = await N.exportBackup(); m && say(m); }}>Save a backup</button>
    <button class="btn wide g2" onClick=${async () => { const m = await N.importBackup(); if (m === 'ok') { S = mended({ ...FRESH(), ...N.load() }); cache = {}; root('today'); say('Your wardrobe is back.'); prepareDays(); } else m && say(m); }}>Bring back a backup</button>
    <p class="tiny g2">The backup is one file with your log, settings and added photos. Keep it in Drive or send it to yourself.</p>
    <p class="tiny g4">My Wardrobe ${N.version()}</p>
  </main>`;
}

// ---------- the frame ----------
const SCREENS = { today: Today, wardrobe: Wardrobe, item: Item, outfit: Outfit, laundry: Laundry, plan: Plan, day: Day, outfits: Outfits, category: Category, make: Make, choose: Choose, mine: Mine, unworn: Unworn, count: Count, add: Add, edit: Edit, missing: Missing, season: Season, trip: Trip, worn: WornScreen, settings: Settings };
const HOME = { item: 'wardrobe', outfit: 'outfits', category: 'outfits', make: 'outfits', choose: 'outfits', mine: 'outfits', unworn: 'wardrobe', count: 'wardrobe', add: 'wardrobe', edit: 'wardrobe', missing: 'wardrobe', season: 'wardrobe', day: 'plan', trip: 'plan', worn: 'plan', settings: 'plan' };
function App() {
  const s = ui.screen, day = s === 'today' ? upTo(1)[0] : null, occ = day ? ui.occ || day.occ : s === 'outfit' ? ui.o.occ : s === 'day' ? ui.occ : s === 'category' ? E.category(ui.key).occ : null, here = stack[0]?.screen && HOME[s] ? (['today', 'outfits', 'wardrobe', 'laundry', 'plan'].includes(stack[0].screen) ? stack[0].screen : HOME[s]) : HOME[s] || s;
  return html`<div class="wall" style=${`background-color:${occ ? WALLS[occ] : PLAIN}`}>
    <div class=${'sun' + (occ ? ' on' : '')} aria-hidden="true"><div><i></i><i></i><i></i><i></i></div></div>
    ${SCREENS[s]()}
    ${ui.toast && html`<div class="toast" role="status"><span>${ui.toast.text}</span>${ui.toast.undo && html`<button onClick=${ui.toast.undo}>Undo</button>`}</div>`}
    <nav aria-label="Main">${[['today', 'Today'], ['outfits', 'Outfits'], ['wardrobe', 'Wardrobe'], ['laundry', 'Laundry'], ['plan', 'Plan']].map(([k, name]) => html`<button key=${k} aria-current=${k === here ? 'page' : 'false'} onClick=${() => root(k)}>${name}</button>`)}</nav>
  </div>`;
}
const draw = () => render(html`<${App} at=${Math.random()} />`, document.getElementById('app'));

async function sky(force) {
  const w = S.weather;
  if (!force && w && w.today === today() && Date.now() - w.at < 3 * 3600e3) return;
  if (!S.city) return;
  try { const f = await forecast(S.city); change({ weather: f }); } catch (e) { console.warn('weather', e.message); }
}
window.woke = () => { cache = {}; draw(); sky(); };            // the phone calls this when the app comes back to the front
window.openAt = at => { if (at === 'tomorrow') { const d = E.addDays(today(), 1); stack = [{ screen: 'plan' }]; ui = { screen: 'day', date: d, occ: forDate(d).occ, n: 0 }; draw(); } else if (at) root(at); };
window.app = { state: () => S, set: s => { S = { ...FRESH(), ...s }; cache = {}; root('today'); N.save(S); }, ui: () => ui, open, items, week, photo: url => { root('add', { mode: 'own' }); return photo(async () => url); } };

const [list, sizes] = await Promise.all(['wardrobe.json', 'pics.json'].map(f => fetch(f).then(r => r.json())));
seeds = list; useSizes(sizes);
// Versions 1 to 6 could count a planned wear as a real one. The log was always right, so the counts are set from it once.
const mended = s => s.v >= 2 ? s : { ...s, v: 2, edits: Object.fromEntries(Object.entries(s.edits || {}).map(([id, e]) => {
  if (!('wears' in e)) return [id, e];
  const days = (s.log || []).filter(l => Object.values(l.ids).includes(id)).map(l => l.date);
  return [id, { ...e, wears: days.length, last: days.pop() || null, worn: Math.min(e.worn || 0, days.length + 1) }];
})) };
S = mended({ ...FRESH(), v: 2, ...(N.load() || {}) });
if (!N.load()) N.save(S);
draw(); if (N.startAt()) window.openAt(N.startAt());
sky(); prepareDays();
document.documentElement.dataset.ready = Math.round(performance.now());
