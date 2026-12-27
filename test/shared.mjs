// The shared app on the emulator: a new person opens it with nothing in it, sets a city, adds three pieces and gets an outfit.
import { execSync } from 'node:child_process';
process.env.APP = 'com.abeernch.mywardrobe.shared';
const { PKG, sleep, adb, sh, check, fail, js, tap, text, shot, has, start, finish } = await import('./device.mjs');
const until = async (what, t = 60) => { for (let n = 0; n < t; n++) { if (await js(what)) return true; await sleep(1000); } return false; };
const type = (value, k = 0) => js(`(() => { const i = document.querySelectorAll('.field input')[${k}]; i.value = ${JSON.stringify(value)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
async function add(file, kind) {
  execSync(`adb push test/${file} /data/local/tmp/${file}`);
  sh(`chmod 644 /data/local/tmp/${file}; run-as ${PKG} mkdir -p cache/shot; run-as ${PKG} cp /data/local/tmp/${file} cache/shot/${file}`);
  await js(`app.photo('/shot/${file}')`); await has('Add to the wardrobe', 'The cut-out of ' + file);
  await tap('Type'); await tap(kind); await sleep(500); await tap('Add to the wardrobe'); await has('added.', kind);
}
try {
  adb('logcat', '-c');
  await start(); await sleep(3000); await shot('s01_first'); await has('Your wardrobe is empty', 'The first screen');
  check(await js('app.items().length') === 0, 'there are no clothes in it'); check(await js('app.state().city') === null, 'no city is set');
  check(/versionName=.*shared/.test(sh(`dumpsys package ${PKG}`)) && /package:com\.abeernch\.mywardrobe$/m.test(sh('pm list packages com.abeernch')), 'it sits beside the other app');
  for (const [tab, word] of [['Outfits', 'Add clothes'], ['Wardrobe', 'Add clothes'], ['Laundry', 'Nothing is in the wash'], ['Plan', 'Add clothes']]) { await tap(tab, 'nav'); await has(word, `${tab} with no clothes`); }
  await shot('s02_plan'); await tap('Settings'); await has('Your usual week', 'Settings');
  await tap('Today', 'nav'); await type('Karachi'); await sleep(500); await tap('Find it'); check(await until(`!!document.querySelector('.menu')`), 'the city is found'); await shot('s03_city');
  await js(`document.querySelector('.menu button').click()`); check(await until(`app.state().city?.name === 'Karachi'`), 'the city is kept'); console.log(await until(`!!app.state().weather`, 25) ? 'ok: the weather for that city arrives' : 'NOTE: the weather service did not answer this time');
  await add('photo.jpg', 'T-shirt'); await shot('s04_added');
  await tap('Add another'); await has('Take a photo', 'Add another');
  await add('photo-trousers.jpg', 'Chinos or trousers'); await add('photo-shoes.jpg', 'Sneakers');
  await tap('Today', 'nav'); await js(`app.ui().occ = 'c'; woke()`); await sleep(2500); await shot('s05_today'); await has('Wear this', 'Today with three pieces');
  check(await js(`[...document.images].filter(i => i.complete && !i.naturalWidth).length`) === 0, 'every picture loads');
  await tap('Wear this'); await sleep(1500); await shot('s06_worn'); await has('You are wearing this today', 'Today');
  await tap('Wardrobe', 'nav'); await tap('What is missing'); await sleep(9000); await shot('s07_missing'); await has('Plain white', 'What is missing');
  await sleep(4000); const n = await js('app.items().length + app.state().log.length'); sh(`am force-stop ${PKG}`); await start(); await sleep(1500);
  check(n === 4 && await js('app.items().length + app.state().log.length') === n, 'the clothes and the log survive closing the app');
} catch (e) { fail(String(e.stack || e)); try { await shot('s99_stopped'); console.log((await text()).slice(0, 400)); } catch { /* the emulator is gone */ } }
finish('shared_log');
