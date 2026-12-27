// Helpers for the emulator checks: start the app, tap it, read it, take pictures of it.
// APP picks which of the two apps is checked.
import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
export const PKG = process.env.APP || 'com.abeernch.mywardrobe', OUT = 'ui-test', sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
export const adb = (...a) => execFileSync('adb', a, { maxBuffer: 1e8 });
export const sh = c => adb('shell', c).toString().trim();
let fails = 0, ws, id = 0; const waiting = new Map();
export const fail = m => { fails++; console.log('CHECK FAILED: ' + m); };
export const check = (ok, m) => ok ? console.log('ok: ' + m) : fail(m);

export async function connect() {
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
export const js = expression => new Promise((ok, no) => {
  const n = ++id, t = setTimeout(() => no(new Error('no answer: ' + expression.slice(0, 80))), 90000);
  waiting.set(n, m => { clearTimeout(t); m.result?.exceptionDetails ? no(new Error(m.result.exceptionDetails.exception?.description || 'page error')) : ok(m.result?.result?.value); });
  ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
});
// A real tap in the middle of the element with this text.
export async function tap(text, within = '') {
  const find = () => js(`(() => { const all = [...document.querySelectorAll('${within} button, ${within} a')].filter(b => b.innerText.trim().startsWith(${JSON.stringify(text)}) || b.getAttribute('aria-label') === ${JSON.stringify(text)}); const b = all.find(b => b.innerText.trim() === ${JSON.stringify(text)}) || all[0]; if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [(r.left + r.width / 2) * devicePixelRatio, (r.top + r.height / 2) * devicePixelRatio]; })()`);
  let at = await find(); for (let n = 0; n < 12 && !at; n++) { await sleep(700); at = await find(); }      // the emulator is far slower than a phone
  if (!at) return fail(`"${text}" is not on the screen`);
  await sleep(150); sh(`input tap ${Math.round(at[0])} ${Math.round(at[1])}`); await sleep(900);
}
export const shot = async name => { await sleep(1300); const raw = adb('exec-out', 'screencap'); fs.writeFileSync(`${OUT}/.raw`, raw); execSync(`python3 .github/raw2png.py ${OUT}/.raw ${OUT}/${name}.png`); fs.rmSync(`${OUT}/.raw`); console.log('shot ' + name); };
export const text = () => js('document.body.innerText');
export const has = async (t, where) => check((await text()).includes(t), `${where} shows "${t}"`);
// The emulator's own home screen sometimes hangs at start and puts a dialog over everything. Our own hangs and crashes are read from the log.
export const start = async () => { sh('settings put global hide_error_dialogs 1; am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS'); if (/Application (Not Responding|Error)/.test(sh('dumpsys window windows | grep -i "Application " || true'))) sh('am force-stop com.google.android.apps.nexuslauncher'); sh(`am start -W -n ${PKG}/com.abeernch.mywardrobe.MainActivity`); await connect(); };
// What the app said while it ran, and the result.
export function finish(name) {
  const log = adb('logcat', '-d').toString();
  fs.writeFileSync(`${OUT}/${name}.txt`, log.split('\n').filter(l => /Wardrobe|AndroidRuntime|chromium|mywardrobe/.test(l)).slice(-400).join('\n'));
  if (/FATAL EXCEPTION[\s\S]{0,300}mywardrobe/.test(log)) fail('the app crashed');
  if (/ANR in com\.abeernch/.test(log)) fail('the app stopped responding');
  for (const l of log.split('\n').filter(l => /Wardrobe.*(ERROR|cutout on page)/.test(l)).slice(0, 10)) console.log('page said:', l.slice(0, 300));
  console.log(fails ? `${fails} checks failed` : 'All checks passed');
  process.exit(fails ? 1 : 0);
}
