// The phone side: saving, photos, the widget, reminders and backups. In a plain browser (for tests) it falls back to
// the browser's own storage, so the same screens run in both places.
const A = window.Android;
const wait = {};
window.fromPhone = (name, value) => { const f = wait[name]; delete wait[name]; f?.(value); };
const ask = (name, run) => new Promise(done => { wait[name] = done; run(); });
const memory = new Map();

export const onPhone = !!A;
export const load = () => { try { return JSON.parse((A ? A.load() : localStorage.getItem('wardrobe')) || 'null'); } catch { return null; } };
export const save = s => A ? A.save(JSON.stringify(s)) : localStorage.setItem('wardrobe', JSON.stringify(s));

export const takePhoto = () => A ? ask('photo', () => A.takePhoto()) : pickInBrowser();
export const choosePhoto = () => A ? ask('photo', () => A.choosePhoto()) : pickInBrowser();
const pickInBrowser = () => new Promise(done => {
  const f = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
  f.onchange = () => done(f.files[0] ? URL.createObjectURL(f.files[0]) : null);
  f.oncancel = () => done(null);
  f.id = 'pick'; f.style.display = 'none'; document.body.append(f); f.click();
});
const base64 = blob => new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result.split(',')[1]); r.readAsDataURL(blob); });
export async function savePhoto(name, blob) {
  if (A) return A.savePhoto(name, await base64(blob));
  memory.set(name, URL.createObjectURL(blob));
}
export const photoUrl = name => A ? `/photos/${name}` : memory.get(name) || '';

export async function saveDay(day, blob) { if (A) A.saveDay(day.date, blob ? await base64(blob) : ''); }
export const setDays = days => A?.setDays(JSON.stringify(days));
export const setReminder = r => A ? ask('reminder', () => A.setReminder(r.on, r.h, r.m)) : Promise.resolve(true);
export const exportBackup = () => A ? ask('backup', () => A.exportBackup()) : Promise.resolve('Backup saved.');
export const importBackup = () => A ? ask('backup', () => A.importBackup()) : Promise.resolve('');
export const version = () => A ? A.version() : 'browser';
export const startAt = () => A ? A.startAt() : new URLSearchParams(location.search).get('at') || '';
