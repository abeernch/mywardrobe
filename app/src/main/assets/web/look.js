// Where each piece sits in an outfit picture. Used for the screens and for the picture on the widget.
import { slotOf } from './engine.js';
import { photoUrl } from './native.js';
export const W = 340, H = 400;
let sizes = {};
export const useSizes = s => { sizes = s; };
export const viewsOf = i => i.views || [i.id];
export const sizeOf = (i, v) => i.sizes?.[v] || sizes[v] || [1, 1];
export const src = (i, v, small) => i.preview ? i.preview : i.own ? photoUrl(v + (small ? '-s' : '') + '.webp') : `${small ? 'thumbs' : 'pics'}/${v}.webp`;

// h or w: size in the 340 by 400 frame; x, y: left, top; right, bottom: distances from the far edges
function place(i, v, z, at, wait) {
  const [pw, ph] = sizeOf(i, v), r = pw / ph;
  let w = at.w, h = at.h;
  if (w && h) { if (w / h > r) w = h * r; else h = w / r; } else if (w) h = w / r; else w = h * r;
  return { i, v, z, wait, w, h, x: at.right !== undefined ? W - at.right - w : at.x + (at.mid ? (at.mid - w) / 2 : 0), y: at.bottom !== undefined ? H - at.bottom - h : at.y };
}
// Trousers hang from just under the hem of the top, in line with it, so no corner of the waistband sticks out.
function under(b, t) {
  const y = Math.max(b.y, t.y + t.h - 12), k = Math.min(1, (H - 4 - y) / b.h), w = b.w * k, mid = t.x + t.w / 2;
  Object.assign(b, { y, w, h: b.h * k, x: Math.min(W - 2 - w, Math.max(mid - w / 2, 0)) });
}
// An outfit that is still being put together: each chosen piece in its own place.
function part(p) {
  const out = [], f = (i, z, at) => i && out.push(place(i, viewsOf(i).find(v => v.endsWith('-pair')) || viewsOf(i)[0], z, at, 0)), l = p.outer || p.mid;
  f(p.bottom, 1, { right: 4, y: 134, h: 262, w: 176 }); f(p.top, 2, l ? { right: 0, y: 2, w: 182, h: 178 } : { x: 0, y: 6, w: 214, h: 224 });
  if (p.outer && p.mid) f(p.mid, 3, { x: 108, y: 22, w: 160, h: 170 });
  if (p.top && p.bottom) under(out[0], out[1]);
  f(l, 4, { x: 0, y: 14, w: 184, h: 252 }); f(p.shoes, 5, { x: 6, bottom: 2, w: 148 });
  return out;
}
export function layout(p, extras = []) {
  if (!p.full && !(p.top && p.bottom)) return part(p);
  const out = [], shoe = p.shoes && (viewsOf(p.shoes).find(v => v.endsWith('-pair')) || viewsOf(p.shoes)[0]), first = i => viewsOf(i)[0];
  if (p.full) {
    out.push(place(p.full, first(p.full), 1, { x: p.outer ? 110 : 40, y: 4, h: 370, w: 230 }, 0));
    if (p.outer) out.push(place(p.outer, first(p.outer), 2, { x: 0, y: 14, w: 180, h: 236 }, 140));
    if (p.shoes) out.push(place(p.shoes, shoe, 3, { [p.outer ? 'x' : 'right']: p.outer ? 6 : 0, bottom: 4, w: 128 }, 280));
  } else {
    const two = p.outer && p.mid, l = p.outer || p.mid;
    if (p.bottom.kind === 'suit') {
      out.push(place(p.bottom, first(p.bottom), 2, l ? { right: 0, y: 4, w: 218, h: 262 } : { right: 0, y: 0, w: 270, h: 316 }, 120));
      out.push(place(p.top, first(p.top), 3, l ? { right: 4, bottom: 0, w: 170, h: 150 } : { x: 0, bottom: 2, w: 176, h: 184 }, 0));
      if (l) out.push(place(l, first(l), 1, { x: 0, y: 0, w: 168, h: 262 }, 200));
      if (p.shoes) out.push(place(p.shoes, shoe, 5, { x: l ? 6 : 188, bottom: 2, w: l ? 152 : 126, h: 116 }, 300));
    } else if (!l) {
      out.push(place(p.bottom, first(p.bottom), 1, { right: 2, y: 76, h: 312, w: 206 }, 120));
      out.push(place(p.top, first(p.top), 2, { x: 0, y: 6, w: 214, h: 224 }, 0));
    } else if (!two) {
      out.push(place(p.bottom, first(p.bottom), 1, { right: 4, y: 134, h: 262, w: 176 }, 120));
      out.push(place(p.top, first(p.top), 2, { right: 0, y: 2, w: 182, h: 178 }, 0));
      under(out[0], out[1]);
      out.push(place(l, first(l), 3, { x: 0, y: 14, w: 184, h: 252 }, 200));
    } else {
      out.push(place(p.bottom, first(p.bottom), 1, { right: 2, y: 150, h: 246, w: 168 }, 120));
      out.push(place(p.top, first(p.top), 2, { right: 0, y: 0, w: 142, h: 140 }, 0));
      out.push(place(p.mid, first(p.mid), 3, { x: 108, y: 22, w: 160, h: 170 }, 140));
      out.push(place(p.outer, first(p.outer), 4, { x: 0, y: 34, w: 168, h: 236 }, 240));
    }
    if (p.shoes && p.bottom.kind !== 'suit') out.push(place(p.shoes, shoe, 5, { x: 6, bottom: 2, w: 148 }, 300));
  }
  // A scarf hangs round the neck of the jacket or sweater, everything else lies in the gap by the shoes.
  const scarf = extras.find(e => e.kind === 'scarf'), on = scarf && out.find(b => b.i === (p.outer || p.mid));
  if (on) { const h = Math.min(on.h * .74, on.w * 1.02), [sw, sh] = sizeOf(scarf, first(scarf)), w = h * sw / sh; out.push({ i: scarf, v: first(scarf), z: on.z + .5, wait: 420, w, h, x: on.x + (on.w - w) / 2, y: on.y - h * .035 }); }
  extras.filter(e => e !== scarf).slice(0, 3).forEach((e, k) => out.push(place(e, first(e), 6, { x: 150 - k * 6, y: 300 - k * 62, w: 50, h: 60 }, 380)));
  return out;
}
export async function picture(p, extras) {
  const c = Object.assign(document.createElement('canvas'), { width: 510, height: 600 }), g = c.getContext('2d'), k = 510 / W * .9;
  g.imageSmoothingQuality = 'high'; g.translate(510 * .05, (600 - H * k) / 2);
  for (const b of layout(p, extras).sort((x, y) => x.z - y.z)) { const im = new Image(); im.src = src(b.i, b.v); await im.decode(); g.drawImage(im, b.x * k, b.y * k, b.w * k, b.h * k); }
  return new Promise(done => c.toBlob(done, 'image/png'));
}
export const isWide = i => ['Tops', 'Shoes'].includes(slotOf(i));
