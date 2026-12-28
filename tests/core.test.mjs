import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parseText, wordAtOffset, replaceWord, shiftIndexes, detectLanguage, aksharas, wordDuration } from '../web/js/core/text.js';
import { rulerLayout, scrollTarget } from '../web/js/core/ruler.js';
import { cleanProfile, DEFAULTS, UI_LANGS, PAPERS, FONTS } from '../web/js/core/profile.js';
import { cleanOcr } from '../web/js/core/ocr-text.js';
import { STRINGS, MEANINGS, translate } from '../web/js/strings.js';
import { SAMPLES } from '../web/data/samples.js';
import { CONFUSION_WORDS } from '../web/js/core/confusions.js';
import { findVoice } from '../web/js/speech.js';

const web = new URL('../web/', import.meta.url);

test('splits Hindi on the danda and English on full stops', () => {
  assert.equal(parseText('यह घर है। वह स्कूल है।').sentences.length, 2);
  assert.equal(parseText('Dr. Rao came. He sat.').sentences.length, 2);
  assert.equal(parseText('डॉ. राव आए। वे बैठे।').sentences.length, 2);
  assert.equal(parseText('1. Open the book.').sentences.length, 1);
});

test('word offsets point at the word inside the spoken sentence', () => {
  for (const s of SAMPLES) {
    const doc = parseText(s.text);
    for (const w of doc.words) {
      const said = doc.sentences[w.sentence].text;
      assert.equal(said.slice(w.start, w.start + w.text.length), w.text);
      assert.equal(wordAtOffset(doc, w.sentence, w.start), w.i);
    }
    assert.equal(doc.paragraphs.flat().length, doc.words.length);
  }
});

test('long sentences are read in pieces without losing words', () => {
  const doc = parseText(Array.from({ length: 100 }, (_, i) => 'w' + i).join(' '));
  assert.ok(doc.sentences.every((s) => s.last - s.first < 36));
  assert.equal(doc.sentences.at(-1).last, 99);
});

test('empty text is safe', () => assert.deepEqual(parseText(' \n '), { words: [], sentences: [], paragraphs: [] }));

test('fixing a word keeps line breaks and moves unsure marks', () => {
  assert.equal(replaceWord('one tow\nthree', 1, 'two and'), 'one two and\nthree');
  assert.equal(replaceWord('a b', 0, '$&'), '$& b');
  assert.deepEqual(shiftIndexes([0, 1, 4], 1, 2), [0, 5]);
});

test('finds the language of every sample', () => {
  for (const s of SAMPLES) assert.equal(detectLanguage(s.text), s.lang, s.id);
  assert.equal(detectLanguage('123'), 'en');
});

test('splits words into aksharas', () => {
  assert.deepEqual(aksharas('स्कूल'), ['स्कू', 'ल']);
  assert.deepEqual(aksharas('क्षत्रिय।'), ['क्ष', 'त्रि', 'य']);
  assert.deepEqual(aksharas('ज़ोर'), ['ज़ो', 'र']);
  assert.deepEqual(aksharas('தமிழ்'), ['த', 'மி', 'ழ்']);
  assert.deepEqual(aksharas('பக்ஷி'), ['ப', 'க்ஷி']);
  assert.deepEqual(aksharas('school'), ['school']);
});

test('longer words get more time, and a faster voice gets less', () => {
  assert.ok(wordDuration('विद्यार्थी') > wordDuration('घर'));
  assert.ok(wordDuration('school', 1.5) < wordDuration('school', 1));
});

test('ruler band stays inside the pane and covers it exactly', () => {
  assert.deepEqual(rulerLayout(1000, 500, 100), { top: 450, bottom: 550, above: 450, below: 450 });
  assert.equal(rulerLayout(1000, 0, 100).top, 0);
  assert.equal(rulerLayout(1000, 5000, 100).bottom, 1000);
  assert.equal(rulerLayout(800, 200, 5000).below, 0);
  assert.throws(() => rulerLayout(0, 1, 1), RangeError);
  assert.equal(scrollTarget(50, 400, 1000), 0);
  assert.equal(scrollTarget(990, 400, 1000), 600);
});

test('a damaged profile is repaired', () => {
  assert.deepEqual(cleanProfile(null), { ...DEFAULTS });
  assert.deepEqual(cleanProfile({ size: '99', paper: 'zebra', ruler: 'yes', rate: NaN }), { ...DEFAULTS });
  assert.equal(cleanProfile({ size: 999 }).size, 48);
  assert.equal(cleanProfile({ rate: 0 }).rate, 0.5);
});

const w = (text, confidence = 90) => ({ text, confidence, bbox: {} });
test('OCR output becomes paragraphs with unsure words marked', () => {
  const out = cleanOcr([{ paragraphs: [{ lines: [{ words: [w('An'), w('impor-')] }, { words: [w('tant', 40), w('day.')] }] }, { lines: [{ words: [w('|', 80), w('§', 95), w('xq', 5), w('End'), w('।', 90)] }] }] }]);
  assert.equal(out.text, 'An important day.\nEnd ।');
  assert.deepEqual(out.unsure, [1]);
  assert.equal(out.words.length, out.text.match(/\S+/g).length);
  const ta = cleanOcr([{ paragraphs: [{ lines: [{ words: [w('நாள்\u200C')] }] }] }]);
  assert.equal(ta.text, 'நாள்', 'no hidden joiners in Tamil');
  assert.equal(cleanOcr(null).text, '');
});

test('voices on the phone are preferred over online ones', () => {
  const v = (lang, localService) => ({ lang, localService });
  assert.equal(findVoice('hi', [v('hi-IN', false), v('hi_IN', true)]).status, 'local');
  assert.equal(findVoice('hi', [v('hi-IN', false)]).status, 'online');
  assert.equal(findVoice('mr', [v('hi-IN', true)]).status, 'none');
  assert.equal(findVoice('en', [v('en-US', true), v('en-IN', true)]).voice.lang, 'en-IN');
});

test('every interface language has every string and the same blanks', () => {
  const blanks = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const lang of UI_LANGS) {
    assert.deepEqual(Object.keys(STRINGS[lang]).sort(), Object.keys(STRINGS.en).sort(), lang);
    for (const key of Object.keys(STRINGS.en)) assert.equal(blanks(STRINGS[lang][key]), blanks(STRINGS.en[key]), `${lang}.${key}`);
  }
});

test('every string the app asks for exists', () => {
  const app = readFileSync(new URL('js/app.js', web), 'utf8');
  const used = [...app.matchAll(/\bt\('(\w+)'[,)]/g)].map((m) => m[1]);
  assert.ok(used.length > 50);
  for (const key of [...used, ...PAPERS.map((p) => 'paper_' + p), ...FONTS.map((f) => 'font_' + f)]) assert.ok(translate('en', key));
});

test('every confusion word that can be suggested has a meaning', () => {
  const missing = CONFUSION_WORDS.filter((x) => !MEANINGS[x]);
  assert.deepEqual(missing.filter((x) => !['advice', 'angle', 'brake', 'desert', 'loose', 'no', 'of', 'whose', 'witch'].includes(x)), []);
});

test('the offline list names only files that exist, and every module', () => {
  const sw = readFileSync(new URL('sw.js', web), 'utf8');
  const files = [...sw.match(/APP_FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  for (const f of files) assert.ok(existsSync(new URL(f, web)), f);
  for (const m of ['app', 'strings', 'store', 'speech', 'ocr', 'icons', 'core/text', 'core/ruler', 'core/profile', 'core/ocr-text', 'core/spell', 'core/confusions']) assert.ok(files.includes(`js/${m}.js`), m);
});
