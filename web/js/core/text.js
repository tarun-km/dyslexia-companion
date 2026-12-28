// Splits text into paragraphs, sentences and words that can be spoken and highlighted.
// Pure functions: no browser APIs, so they run in the tests too.

const SENTENCE_END = /[.?!।॥…]+["'”’)\]]*$/;
const ABBREVIATION = /^["'“‘(]*(?:Mr|Mrs|Ms|Dr|Prof|St|Sr|Jr|No|vs|etc|e\.g|i\.e|Fig|Smt|Shri|Rs|डॉ|श्री|प्रो|कु|सौ|रु)\.$/i;
const NUMBERING = /^\(?(?:\d{1,3}|[०-९]{1,3}|[A-Za-z])\.$/;
const MAX_WORDS = 36; // long sentences are read in pieces so highlighting can re-sync
const SOFT_WORDS = 14;

/**
 * @returns {{words: Word[], sentences: Sentence[], paragraphs: number[][]}}
 * Word: {i, text, start, sentence} where start is the offset inside its sentence's spoken text.
 * Sentence: {i, first, last, text}. paragraphs lists the word indexes of each paragraph.
 */
export function parseText(text) {
  const words = [];
  const sentences = [];
  const paragraphs = [];
  for (const line of String(text ?? '').split(/\n+/)) {
    const tokens = line.match(/\S+/g);
    if (!tokens) continue;
    const para = [];
    let open = null;
    tokens.forEach((token, n) => {
      if (!open) {
        open = { i: sentences.length, first: words.length, last: words.length, text: '' };
        sentences.push(open);
      }
      const start = open.text ? open.text.length + 1 : 0;
      open.text += (open.text ? ' ' : '') + token;
      open.last = words.length;
      para.push(words.length);
      words.push({ i: words.length, text: token, start, sentence: open.i });
      const count = open.last - open.first + 1;
      const isEnd = SENTENCE_END.test(token) && !ABBREVIATION.test(token) && !(NUMBERING.test(token) && count === 1);
      const isSoftEnd = count >= SOFT_WORDS && /[,;:]$/.test(token) && tokens.length - n > 4;
      if (isEnd || isSoftEnd || count >= MAX_WORDS) open = null;
    });
    paragraphs.push(para);
  }
  return { words, sentences, paragraphs };
}

/** Finds the word being spoken from a character offset reported by the speech engine. */
export function wordAtOffset(doc, sentenceIndex, offset) {
  const s = doc.sentences[sentenceIndex];
  let found = s.first;
  for (let i = s.first; i <= s.last && doc.words[i].start <= offset; i++) found = i;
  return found;
}

/** Replaces word number `index`, leaving the line breaks and every other word as they were. */
export function replaceWord(text, index, replacement) {
  let n = -1;
  return text.replace(/\S+/g, (w) => (++n === index ? replacement.trim() || w : w));
}

/** Word indexes after a replacement that turned one word into `count` words. */
export function shiftIndexes(indexes, changed, count) {
  return indexes.filter((i) => i !== changed).map((i) => (i > changed ? i + count - 1 : i));
}

const SCRIPTS = [
  ['ta', /[\u0B80-\u0BFF]/g], ['te', /[\u0C00-\u0C7F]/g], ['bn', /[\u0980-\u09FF]/g],
  ['kn', /[\u0C80-\u0CFF]/g], ['gu', /[\u0A80-\u0AFF]/g], ['hi', /[\u0900-\u097F]/g], ['en', /[A-Za-z]/g],
];

/**
 * Guesses the language from the script. Hindi and Marathi share one script, so the learner's own
 * language breaks the tie, then ळ and a few very common Marathi words.
 */
export function detectLanguage(text, preferred = 'en') {
  let best = null;
  let most = 0;
  for (const [lang, re] of SCRIPTS) {
    const n = (text.match(re) || []).length;
    if (n > most) { most = n; best = lang; }
  }
  if (!best) return preferred;
  if (best === 'hi') {
    if (/ळ|(^|\s)(आहे|आहेत|आणि|नाही|होते|मला)(?=[\s।.,!?]|$)/.test(text)) return 'mr';
    if (/(^|\s)(है|हैं|और|नहीं|था|थी|में)(?=[\s।.,!?]|$)/.test(text)) return 'hi';
    return preferred === 'mr' ? 'mr' : 'hi';
  }
  return best;
}

const VIRAMA = '\u094D\u09CD\u0ACD\u0C4D\u0CCD';
const TAMIL_PULLI = '\u0BCD';

/**
 * Splits an Indian-language word into aksharas, the units children learn to read by.
 * Conjuncts stay together in Devanagari, Bengali, Gujarati, Telugu and Kannada; Tamil keeps a
 * dotted consonant on its own. Words in Latin script return a single part.
 */
export function aksharas(word) {
  const clean = word.replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, '');
  if (!/[\u0900-\u0D7F]/.test(clean)) return clean ? [clean] : [];
  const out = [];
  for (const ch of clean.replace(/[\u200B]/g, '')) {
    const prev = out[out.length - 1];
    const joins = prev && (/\p{M}|[\u200C\u200D]/u.test(ch) ||
      (new RegExp(`[${VIRAMA}]\u200D?$`).test(prev) && /\p{L}/u.test(ch)) ||
      (ch === 'ஷ' && prev === 'க' + TAMIL_PULLI));
    if (joins) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}

/** Rough time to say a word, used when the voice does not report which word it is on. */
export function wordDuration(word, rate = 1) {
  const units = /[\u0900-\u0D7F]/.test(word) ? aksharas(word).length * 2 : word.replace(/[^\p{L}\p{N}]/gu, '').length;
  const pause = /[.?!।॥]["'”’)\]]*$/.test(word) ? 350 : /[,;:]$/.test(word) ? 180 : 0;
  return Math.round((130 + units * 62 + pause) / rate);
}

export function makeTitle(text) {
  const words = (String(text).match(/\S+/g) || []).slice(0, 6).join(' ');
  return words.length > 42 ? words.slice(0, 41) + '…' : words;
}
