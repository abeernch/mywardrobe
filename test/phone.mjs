// Uses the app on the emulator the way a person would and saves what the screen shows in ui-test/.
// It reads and taps the pages through the WebView's debugging port, which only the debug build opens.
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
const PKG = 'com.abeernch.mywardrobe', OUT = 'ui-test', sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1e8 }), sh = c => adb('shell', c).toString().trim();
let fails = 0, ws, id = 0; const waiting = new Map();
const fail = m => { fails++; console.log('CHECK FAILED: ' + m); };
const check = (ok, m) => ok ? console.log('ok: ' + m) : fail(m);

async function connect() {
  for (let n = 0; n < 40; n++) {
    try {
      const pid = sh(`pidof ${PKG}`); if (!pid) throw new Error('not running');
      adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
      const page = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(p => p.type === 'page');
      ws = new WebSocket(page.webSocketDebuggerUrl);
      await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
      ws.onmessage = e => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
      if (await js('document.documentElement.dataset.ready')) return;
    } catch { /* still starting */ }
    await sleep(1500);
  }
  throw new Error('the page never became ready');
}
const js = expression => new Promise((ok, no) => {
  const n = ++id, t = setTimeout(() => no(new Error('no answer: ' + expression.slice(0, 80))), 90000);
  waiting.set(n, m => { clearTimeout(t); m.result?.exceptionDetails ? no(new Error(m.result.exceptionDetails.exception?.description || 'page error')) : ok(m.result?.result?.value); });
  ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
});
// A real tap in the middle of the element with this text.
async function tap(text, within = '') {
  const find = () => js(`(() => { const all = [...document.querySelectorAll('${within} button, ${within} a')].filter(b => b.innerText.trim().startsWith(${JSON.stringify(text)}) || b.getAttribute('aria-label') === ${JSON.stringify(text)}); const b = all.find(b => b.innerText.trim() === ${JSON.stringify(text)}) || all[0]; if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [(r.left + r.width / 2) * devicePixelRatio, (r.top + r.height / 2) * devicePixelRatio]; })()`);
  let at = await find(); for (let n = 0; n < 12 && !at; n++) { await sleep(700); at = await find(); }      // the emulator is far slower than a phone
  if (!at) return fail(`"${text}" is not on the screen`);
  await sleep(150); sh(`input tap ${Math.round(at[0])} ${Math.round(at[1])}`); await sleep(900);
}
const shot = async name => { await sleep(1300); const raw = adb('exec-out', 'screencap'); fs.writeFileSync(`${OUT}/.raw`, raw); execSync(`python3 .github/raw2png.py ${OUT}/.raw ${OUT}/${name}.png`); fs.rmSync(`${OUT}/.raw`); console.log('shot ' + name); };
const text = () => js('document.body.innerText');
const has = async (t, where) => check((await text()).includes(t), `${where} shows "${t}"`);
const start = async () => { sh(`am start -W -n ${PKG}/.MainActivity`); await connect(); };

try {
  sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`);
  adb('logcat', '-c');
  await start(); await sleep(5000); await shot('01_today');
  await has('Wear this', 'Today');
  const broken = () => js(`[...document.images].filter(i => i.complete && !i.naturalWidth).length`);
  check(await broken() === 0, 'every picture on Today loads');
  console.log('time for the first screen:', await js('document.documentElement.dataset.ready'), 'ms; weather:', await js(`JSON.stringify(app.state().weather?.days?.[Object.keys(app.state().weather.days)[0]] || null)`));
  { const at = await js(`(() => { const r = document.querySelector('.pull').getBoundingClientRect(); return [(r.left + 60) * devicePixelRatio, (r.top + r.height / 2) * devicePixelRatio]; })()`); sh(`input tap ${at.map(Math.round).join(' ')}`); for (let n = 0; n < 12 && !await js(`!!document.querySelector('.menu')`); n++) await sleep(700); check(await js(`!!document.querySelector('.menu')`), 'tapping the weather line opens the occasions'); } await shot('02_occasions');
  sh('input keyevent KEYCODE_BACK'); await sleep(600);
  check(await js(`!document.querySelector('.menu')`), 'the back button closes the menu');
  await tap('Show another'); await shot('03_another');
  await tap('Wear this'); await shot('04_worn'); await has('You are wearing this today', 'Today');
  check(await js(`(() => { const s = app.state(), l = s.log[s.log.length - 1]; return Object.values(l.ids).filter(Boolean).every(id => { const i = app.items().find(x => x.id === id); return i.wears === 1 && i.last === l.date && i.worn <= 1; }); })()`), 'one wear counts once');

  for (const tab of ['Tops', 'Bottoms', 'Layers', 'Suits', 'Shoes', 'Eastern']) { await tap('Wardrobe', 'nav'); await tap(tab, '.tabs'); await shot('05_' + tab.toLowerCase()); check(await broken() === 0, `pictures under ${tab} load`); }
  await tap('Tops', '.tabs'); await js(`[...document.querySelectorAll('button')].find(b => b.innerText.includes('see how many')).click()`); await sleep(900); await has('T-shirts', 'What you own'); await has('Sweatshirts', 'What you own'); await shot('05_count'); await tap('Hoodies'); await sleep(900); await has('Teal and black hoodie', 'Tapping Hoodies'); await shot('05_hoodies');
  await tap('Shoes', '.tabs'); await tap('Brown lace-up boots'); await tap('Turn it'); await shot('06_boots');
  await has('ways to wear them', 'The boots');
  await js(`document.querySelector('main').scrollTop = 700`); await shot('07_ways'); await tap('Night', '.tabs'); await shot('07_ways_night'); await tap('Day', '.tabs');
  await js(`document.querySelectorAll('.shelf button')[1].click()`); await shot('08_outfit'); await tap('More like this'); await has('Showing more like this', 'The outfit');
  sh('input keyevent KEYCODE_BACK'); await sleep(700); await has('ways to wear them', 'Back from the outfit');

  await tap('Wardrobe', 'nav'); await tap('Tops', '.tabs'); await tap('Pink tipped polo'); await tap('Change status'); await tap('Lent out'); await sleep(500);
  await js(`document.querySelector('.field input').focus()`); sh('input text Hamza'); await sleep(500); await shot('09_lent'); await tap('Save');
  await has('With Hamza', 'The polo');
  await tap('Outfits', 'nav'); await sleep(14000); await shot('09_outfits'); await has('Smart casual', 'Categories'); await tap('Day', '.tabs'); await sleep(9000); await tap('Office'); await sleep(1500); await shot('09_office'); await tap('Show more'); await sleep(6000); check(await js(`document.querySelectorAll('.shelf button').length`) > 20, 'Show more brings more than twenty'); check(await broken() === 0, 'pictures of the outfits load'); sh('input keyevent KEYCODE_BACK'); await sleep(900); await tap('Walima'); await sleep(1500); await shot('09_walima'); await has('suit', 'The Walima outfits');
  await tap('Wardrobe', 'nav'); await tap('Layers', '.tabs'); await tap('Maroon reversible jacket'); await tap('Turn it inside out'); await shot('09_reversible'); await has('Navy reversible jacket', 'The other side of the jacket');
  // An outfit of his own: navy wool coat, white shirt, grey dress trousers.
  await tap('Outfits', 'nav'); await tap('Make your own'); await tap('Jacket or coat'); await tap('Navy wool coat'); await tap('Top'); await tap('Uniworth white shirt'); await tap('Trousers or suit'); await tap('Grey dress trousers'); await tap('Shoes', 'main'); await tap('Brown lace-up boots'); await shot('09_make'); await has('Good for', 'The outfit he made'); await tap('Save outfit'); await shot('09_mine'); await has('Your own outfits', 'After saving');
  await tap('Wardrobe', 'nav'); await tap('Still to wear'); await shot('09_still'); await has('pieces so far', 'Still to wear');
  await tap('Wardrobe', 'nav'); await tap('Bottoms', '.tabs'); await tap('Mid blue jeans'); await tap('Condition'); await tap('Rough jobs only'); await sleep(2500); await shot('09_condition'); await has('kept for rough jobs', 'The jeans'); check(await js(`app.items().find(i => i.id === 'b10').cond`) === 'rough', 'the condition is kept');
  await tap('Wardrobe', 'nav'); await tap('Extras', '.tabs'); await tap('Maroon scarf'); await sleep(6000); await has('ways to wear it', 'The scarf'); await js(`document.querySelector('.shelf button').click()`); await sleep(1200); await has('Add the maroon scarf', 'The outfit with it'); check(await broken() === 0, 'the scarf is in the picture'); await shot('09_scarf');
  await tap('Wardrobe', 'nav'); await tap('Layers', '.tabs'); await tap('Teal and black hoodie'); await has('Kept for workouts', 'The Under Armour hoodie'); await shot('09_workout');
  await tap('Laundry', 'nav'); await shot('10_laundry');

  await tap('Plan', 'nav'); await shot('11_plan');
  await js(`document.querySelectorAll('.day')[2].click()`); await sleep(800); await sleep(1500); await tap('Keep this one'); await shot('12_kept'); await has('Let it change', 'A kept day');
  await tap('Plan', 'nav'); await tap('Settings'); await tap('Reminder the night before'); await tap('9 in the evening'); await shot('13_settings');
  check(await js('app.state().reminder.on'), 'the reminder switches on');
  check(/mywardrobe/.test(sh('dumpsys alarm | grep mywardrobe | head -3')), 'the phone has the alarm set');
  await tap('Plan', 'nav'); await tap('Pack for a trip'); await js(`(() => { const i = document.querySelector('.field input'); i.value = 'Lahore'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await tap('Choose what to pack'); await sleep(6000); await shot('14_packing'); await has('Packing for Lahore', 'The trip');
  await tap('Plan', 'nav'); await tap('What you wore'); await shot('15_calendar');
  await tap('Wardrobe', 'nav'); await tap('What is missing'); await sleep(9000); await shot('16_missing'); await has('Goes with', 'What is missing');

  // A photo from the phone, cut out on the phone.
  execSync(`adb push test/photo.jpg /data/local/tmp/photo.jpg`); sh(`chmod 644 /data/local/tmp/photo.jpg; run-as ${PKG} mkdir -p cache/shot; run-as ${PKG} cp /data/local/tmp/photo.jpg cache/shot/photo.jpg`);
  const t = Date.now(); await js(`app.photo('/shot/photo.jpg')`); console.log('cut out in', Date.now() - t, 'ms'); await shot('17_cutout'); await has('Add to the wardrobe', 'Adding clothes');
  await tap('Add to the wardrobe'); await sleep(1500); await shot('18_added'); check(await broken() === 0, 'the added picture loads');

  // The gallery and the camera open and can be left again.
  await tap('Wardrobe', 'nav'); await tap('Add clothes'); await tap('Choose from the gallery'); await sleep(2500); await shot('19_gallery'); sh('input keyevent KEYCODE_BACK'); await sleep(1500);
  await has('Take a photo', 'After leaving the gallery');

  // Everything is still there after closing the app.
  await sleep(6000); const before = await js('JSON.stringify([app.state().log, app.state().added.length, app.state().edits.p10.lentTo, app.state().mine])');
  sh(`am force-stop ${PKG}`); await start(); await sleep(1500);
  check(await js('JSON.stringify([app.state().log, app.state().added.length, app.state().edits.p10.lentTo, app.state().mine])') === before, 'the log survives closing the app'); await shot('20_again');
  await sleep(9000);
  check(+sh(`run-as ${PKG} ls files/days | grep -c png`) >= 7, 'a week of widget pictures is ready');
  sh(`am start -W -n ${PKG}/.CheckActivity`); await sleep(2500); await shot('21_widget');
  check(/CHECK backup ok/.test(adb('logcat', '-d', '-s', 'Wardrobe').toString()), 'a backup goes out and comes back');
  sh('cmd statusbar expand-notifications'); await sleep(2500); await shot('22_reminder'); sh('cmd statusbar collapse');
  sh(`am start -W -n ${PKG}/.MainActivity --es at tomorrow`); await sleep(1500); await connect(); await shot('23_tomorrow'); await has('Keep this one', 'Opening the reminder');
} catch (e) { fail(String(e.stack || e)); try { await shot('99_stopped'); } catch { /* the emulator is gone */ } }

const log = adb('logcat', '-d').toString();
fs.writeFileSync(`${OUT}/app_log.txt`, log.split('\n').filter(l => /Wardrobe|AndroidRuntime|chromium|mywardrobe/.test(l)).slice(-400).join('\n'));
if (/FATAL EXCEPTION[\s\S]{0,300}mywardrobe/.test(log)) fail('the app crashed');
for (const l of log.split('\n').filter(l => /Wardrobe.*(ERROR|cutout on page)/.test(l)).slice(0, 10)) console.log('page said:', l.slice(0, 300));
console.log(fails ? `${fails} checks failed` : 'All checks passed');
process.exit(fails ? 1 : 0);
