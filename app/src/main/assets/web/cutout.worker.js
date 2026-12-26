// Finds the garment in a photo with a small model that ships inside the app. Nothing leaves the phone.
import * as ort from './lib/ort.mjs';
let session;
export async function mask(pixels) {
  if (!session) {
    const get = p => fetch(new URL(p, import.meta.url)).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer(); });
    const [wasm, model] = await Promise.all([get('./lib/ort-wasm-simd-threaded.wasm'), get('./lib/cutout.onnx')]);
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmBinary = wasm;
    ort.env.wasm.wasmPaths = { mjs: new URL('./lib/ort-wasm-simd-threaded.mjs', import.meta.url).href };
    session = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
  }
  const n = 320 * 320, x = new Float32Array(n * 3), m = [.485, .456, .406], s = [.229, .224, .225];
  let top = 1;
  for (let k = 0; k < n * 4; k++) if (k % 4 < 3 && pixels[k] > top) top = pixels[k];
  for (let k = 0; k < n; k++) for (let c = 0; c < 3; c++) x[c * n + k] = (pixels[k * 4 + c] / top - m[c]) / s[c];
  const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, 320, 320]) });
  const o = out[session.outputNames[0]].data, r = new Float32Array(n);
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < n; k++) { if (o[k] < lo) lo = o[k]; if (o[k] > hi) hi = o[k]; }
  for (let k = 0; k < n; k++) r[k] = (o[k] - lo) / (hi - lo || 1);
  return r;
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = async e => {
  try { const r = await mask(e.data); self.postMessage({ mask: r }, [r.buffer]); } catch (err) { self.postMessage({ error: String(err) }); }
};
