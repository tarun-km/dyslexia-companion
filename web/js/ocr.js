// Reads text from a photo on the device with Tesseract. Nothing is uploaded.
import { cleanOcr } from './core/ocr-text.js';

export const OCR_CODE = { en: 'eng', hi: 'hin', mr: 'mar', ta: 'tam', te: 'tel', bn: 'ben', kn: 'kan', gu: 'guj' };
const BASE = new URL('../vendor/tesseract/', import.meta.url).href;
const ENGINE = ['tesseract.esm.min.js', 'worker.min.js', 'tesseract-core-simd-lstm.wasm.js'];
const OCR_CACHE = 'dc-ocr-1';
const MAX_SIDE = 2200;

const files = (lang) => [...ENGINE, `lang/${OCR_CODE[lang]}.traineddata.gz`].map((f) => BASE + f);

export async function isSavedOffline(lang) {
  if (!globalThis.caches) return false;
  const found = await Promise.all(files(lang).map((url) => caches.match(url)));
  return found.every(Boolean);
}

export async function saveOffline(lang, onProgress) {
  const cache = await caches.open(OCR_CACHE);
  const list = files(lang);
  for (let i = 0; i < list.length; i++) {
    if (!(await caches.match(list[i]))) {
      const res = await fetch(list[i]);
      if (!res.ok) throw new Error(`${res.status} for ${list[i]}`);
      await cache.put(list[i], res);
    }
    onProgress(Math.round((100 * (i + 1)) / list.length));
  }
}

/** Shrinks big photos, removes colour and stretches contrast so uneven light matters less. */
export async function prepare(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = image.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) { const g = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; d[i] = g; hist[g]++; }
  const cut = (d.length / 4) * 0.01;
  let lo = 0, hi = 255;
  for (let n = 0; lo < 255 && (n += hist[lo]) < cut;) lo++;
  for (let n = 0; hi > 0 && (n += hist[hi]) < cut;) hi--;
  const k = 255 / Math.max(40, hi - lo);
  for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, (d[i] - lo) * k));
  ctx.putImageData(image, 0, 0);
  return canvas;
}

/** @returns {Promise<{text, words, unsure}>} Rejects with AbortError when cancelled. */
export async function recognise(canvas, lang, onProgress, signal) {
  const { default: Tesseract } = await import('../vendor/tesseract/tesseract.esm.min.js');
  let worker;
  const aborted = new Promise((_, reject) => signal.addEventListener('abort', () => { worker?.terminate(); reject(new DOMException('Stopped', 'AbortError')); }));
  const work = (async () => {
    worker = await Tesseract.createWorker(OCR_CODE[lang], 1, {
      workerPath: BASE + 'worker.min.js', corePath: BASE, langPath: BASE + 'lang', workerBlobURL: false, cacheMethod: 'none', gzip: true,
      logger: (m) => onProgress(m.status === 'recognizing text' ? 'scanWorking' : 'scanLoading', m.status === 'recognizing text' ? m.progress : 0),
    });
    if (signal.aborted) { worker.terminate(); return null; }
    try {
      const { data } = await worker.recognize(canvas, {}, { blocks: true });
      return cleanOcr(data.blocks);
    } finally { worker.terminate(); }
  })();
  work.catch(() => {});
  return Promise.race([work, aborted]);
}
