// The learner's reading profile. Kept only on this device.
import { clamp } from './ruler.js';

export const READ_LANGS = ['hi', 'mr', 'ta', 'te', 'bn', 'kn', 'gu', 'en'];
export const UI_LANGS = ['en', 'hi', 'mr', 'ta'];
export const PAPERS = ['cream', 'white', 'sky', 'mint', 'peach', 'night'];
export const FONTS = ['lexend', 'system', 'opendyslexic'];

export const DEFAULTS = Object.freeze({
  uiLang: 'en', readLang: 'hi', size: 26, spacing: 1.9, wordGap: 0.12, paper: 'cream', font: 'lexend',
  rate: 0.9, ruler: true, rulerLines: 1, dim: 0.6, hinglish: true, bigUi: false, onlineVoice: false, setupDone: false,
});

export const LIMITS = Object.freeze({
  size: [18, 48], spacing: [1.4, 2.6], wordGap: [0, 0.5], rate: [0.5, 1.5], rulerLines: [1, 3], dim: [0.3, 0.9],
});

/** Repairs anything missing, out of range or of the wrong type, so bad stored data cannot break reading. */
export function cleanProfile(raw) {
  const p = { ...DEFAULTS };
  const src = raw && typeof raw === 'object' ? raw : {};
  for (const [key, [lo, hi]] of Object.entries(LIMITS)) {
    if (typeof src[key] === 'number' && Number.isFinite(src[key])) p[key] = clamp(src[key], lo, hi);
  }
  p.rulerLines = Math.round(p.rulerLines);
  for (const [key, allowed] of [['uiLang', UI_LANGS], ['readLang', READ_LANGS], ['paper', PAPERS], ['font', FONTS]]) {
    if (allowed.includes(src[key])) p[key] = src[key];
  }
  for (const key of ['ruler', 'hinglish', 'bigUi', 'onlineVoice', 'setupDone']) {
    if (typeof src[key] === 'boolean') p[key] = src[key];
  }
  return p;
}
