// Turns one photo into the same kind of picture as the rest of the wardrobe: cut out, straightened by the person if
// needed, toned to suit the app, with a soft shadow.
import { COLOURS } from './engine.js';
let worker;
async function findMask(pixels) {
  try {
    worker ||= new Worker(new URL('./cutout.worker.js', import.meta.url), { type: 'module' });
    const got = await new Promise((ok, no) => {
      worker.onmessage = e => e.data.error ? no(new Error(e.data.error)) : ok(e.data.mask);
      worker.onerror = e => no(new Error(e.message || 'worker'));
      worker.postMessage(pixels);
    });
    return got;
  } catch (e) {                                   // some WebViews will not start module workers: run it on the page instead
    console.warn('cutout on page:', e.message); worker = null;
    return (await import('./cutout.worker.js')).mask(pixels);
  }
}
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const pen = c => c.getContext('2d', { willReadFrequently: true });

// Keeps the garment and drops stray blobs.
function mainPart(m, n = 320) {
  const id = new Int32Array(n * n), sizes = [0]; let k = 0;
  for (let i = 0; i < n * n; i++) if (m[i] > .4 && !id[i]) {
    k++; let count = 0; const todo = [i]; id[i] = k;
    while (todo.length) { const p = todo.pop(), x = p % n; count++; for (const q of [p - n, p + n, x ? p - 1 : -1, x < n - 1 ? p + 1 : -1]) if (q >= 0 && q < n * n && m[q] > .4 && !id[q]) { id[q] = k; todo.push(q); } }
    sizes.push(count);
  }
  const big = Math.max(...sizes);
  if (big < n * n * .01) return null;
  return m.map((v, i) => v > .4 && sizes[id[i]] < big * .2 ? 0 : v);
}
// Guided filter: lets the soft 320 pixel mask follow the real edges of the photo.
function box(a, w, h, r) {
  const t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { let s = 0, c = 0; for (let x = -r; x < w; x++) { if (x + r < w) { s += a[y * w + x + r]; c++; } if (x - r - 1 >= 0) { s -= a[y * w + x - r - 1]; c--; } if (x >= 0) t[y * w + x] = s / c; } }
  for (let x = 0; x < w; x++) { let s = 0, c = 0; for (let y = -r; y < h; y++) { if (y + r < h) { s += t[(y + r) * w + x]; c++; } if (y - r - 1 >= 0) { s -= t[(y - r - 1) * w + x]; c--; } if (y >= 0) o[y * w + x] = s / c; } }
  return o;
}
function follow(I, p, w, h, r = 7, eps = .0006) {
  const mul = (a, b) => a.map((v, k) => v * b[k]), mI = box(I, w, h, r), mp = box(p, w, h, r), cIp = box(mul(I, p), w, h, r), cII = box(mul(I, I), w, h, r);
  const a = new Float32Array(w * h), b = new Float32Array(w * h);
  for (let k = 0; k < w * h; k++) { a[k] = (cIp[k] - mI[k] * mp[k]) / (cII[k] - mI[k] * mI[k] + eps); b[k] = mp[k] - a[k] * mI[k]; }
  const A = box(a, w, h, r), B = box(b, w, h, r);
  return A.map((v, k) => v * I[k] + B[k]);
}

export async function cutOut(url) {
  const img = new Image(); img.src = url; await img.decode();
  const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), W = Math.round(img.naturalWidth * k), H = Math.round(img.naturalHeight * k);
  const full = canvas(W, H); pen(full).drawImage(img, 0, 0, W, H);
  const small = canvas(320, 320), sp = pen(small); sp.imageSmoothingQuality = 'high'; sp.drawImage(full, 0, 0, 320, 320);
  const found = mainPart(await findMask(sp.getImageData(0, 0, 320, 320).data));
  if (!found) return null;
  // bring the mask up to size, then let it follow the photo
  const mc = canvas(320, 320), md = pen(mc).createImageData(320, 320);
  for (let i = 0; i < 320 * 320; i++) { md.data[i * 4 + 3] = 255; md.data[i * 4] = found[i] * 255; }
  pen(mc).putImageData(md, 0, 0);
  const up = canvas(W, H), upp = pen(up); upp.imageSmoothingQuality = 'high'; upp.drawImage(mc, 0, 0, W, H);
  const soft = upp.getImageData(0, 0, W, H).data, px = pen(full).getImageData(0, 0, W, H), d = px.data, I = new Float32Array(W * H), P = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) { I[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; P[i] = soft[i * 4] / 255; }
  const q = follow(I, P, W, H);
  for (let i = 0; i < W * H; i++) { const v = Math.max(0, Math.min(1, (Math.min(q[i], P[i] * 1.6) - .42) / .34)); d[i * 4 + 3] = v * v * (3 - 2 * v) * 255; }
  pen(full).putImageData(px, 0, 0);
  return full;
}

export function turned(cut, turn) {
  const odd = turn % 180 !== 0, c = canvas(odd ? cut.height : cut.width, odd ? cut.width : cut.height), p = pen(c);
  p.translate(c.width / 2, c.height / 2); p.rotate(turn * Math.PI / 180); p.drawImage(cut, -cut.width / 2, -cut.height / 2); p.resetTransform();
  return c;
}
// Trim, turn, lighten, mellow, shadow. The same recipe as tools/pack_pictures.py.
export function finish(cut, { turn = 0, light = 0, side = 1040 } = {}) {
  const c = turn ? turned(cut, turn) : cut;
  const a = pen(c).getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (a[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const m = Math.round(side * .035), k = (side - 2 * m) / Math.max(x1 - x0, y1 - y0), w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
  const flat = canvas(w + 2 * m, h + 2 * m), f = pen(flat); f.imageSmoothingQuality = 'high'; f.drawImage(c, x0, y0, x1 - x0, y1 - y0, m, m, w, h);
  const id = f.getImageData(0, 0, flat.width, flat.height), d = id.data, g = Math.pow(2, -light * .28);
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) {
    const v = [d[i], d[i + 1], d[i + 2]].map(t => Math.pow(t / 255, g) * 255), y = v[0] * .299 + v[1] * .587 + v[2] * .114;
    for (let j = 0; j < 3; j++) d[i + j] = (y + (v[j] - y) * .92) * .955;
  }
  f.putImageData(id, 0, 0);
  const out = canvas(flat.width, flat.height), o = pen(out);
  o.shadowColor = 'rgba(48,60,56,.26)'; o.shadowBlur = m * .6; o.shadowOffsetY = m * .38; o.drawImage(flat, 0, 0);
  return { out, flat, map: { x: x0, y: y0, k, m } };
}
export const toBlob = (c, side) => new Promise(done => {
  let t = c;
  if (side) { const k = side / Math.max(c.width, c.height); t = canvas(Math.round(c.width * k), Math.round(c.height * k)); const p = pen(t); p.imageSmoothingQuality = 'high'; p.drawImage(c, 0, 0, t.width, t.height); }
  t.toBlob(done, 'image/webp', .84);
});

// The main colour of the cloth, and the nearest named colour.
export function readColour(flat) {
  const n = 80, c = canvas(n, n); pen(c).drawImage(flat, 0, 0, n, n);
  const d = pen(c).getImageData(0, 0, n, n).data, L = [], A = [], B = [];
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250) {
    const r = lin(d[i]), g = lin(d[i + 1]), b = lin(d[i + 2]), x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089);
    L.push(116 * y - 16); A.push(500 * (x - y)); B.push(200 * (y - z));
  }
  const mid = a => a.sort((p, q) => p - q)[a.length >> 1] || 0, lab = [mid(L), mid(A), mid(B)].map(Math.round);
  const near = Object.entries(COLOURS).map(([k, v]) => [k, Math.hypot((lab[0] - v[1][0]) * .7, (lab[1] - v[1][1]) * 1.3, (lab[2] - v[1][2]) * 1.3)]).sort((p, q) => p[1] - q[1]);
  return { lab, colour: near[0][0] };
}
