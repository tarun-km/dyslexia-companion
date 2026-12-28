import { COMMON } from '../../data/common-misspellings.js';

// Offline spelling help that understands phonetic and letter-order mistakes.
// Mainstream checkers assume a slip of the finger; here "fone", "becuase" and "dady" are cheap mistakes.

const NO_SUGGEST = /^(?:.*fuck.*|.*shit.*|sex|sexy|sexiest|porn.*|rape[ds]?|bitch.*|dick|dicks|penis|whore.*|slut.*|damn.*|bastard.*|tits?|boobs?|cocks?|pussy|vagina|asshole.*|arse|ass|anal|nude|nudes)$/;

const CONTRACTIONS = {
  dont: "don't", cant: "can't", wont: "won't", didnt: "didn't", doesnt: "doesn't", isnt: "isn't", wasnt: "wasn't",
  arent: "aren't", werent: "weren't", couldnt: "couldn't", shouldnt: "shouldn't", wouldnt: "wouldn't", havent: "haven't",
  hasnt: "hasn't", hadnt: "hadn't", im: "I'm", ive: "I've", youre: "you're", youve: "you've", theyre: "they're",
  theyve: "they've", weve: "we've", thats: "that's", whats: "what's", lets: null, hes: "he's", shes: "she's", theres: "there's",
};

/** A sound code: words that sound alike get the same or nearly the same code. */
export function soundKey(word) {
  let s = word.toLowerCase().replace(/[^a-z]/g, '');
  s = s.replace(/^(?:kn|gn|pn)/, 'n').replace(/^wr/, 'r').replace(/^ps/, 's').replace(/^wh/, 'w').replace(/^x/, 's').replace(/^sch/, 'sk')
    .replace(/(?:ti|si|ci|ssi)(?=on|an|ou)/g, 'S').replace(/tch|ch/g, 'C').replace(/sh/g, 'S').replace(/th/g, '0')
    .replace(/ph/g, 'f').replace(/([ao]u)gh$/g, '$1f').replace(/gh/g, '').replace(/dge?/g, (m) => (m === 'd' ? 'd' : 'j'))
    .replace(/ck/g, 'k').replace(/sc(?=[eiy])/g, 's').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/qu?/g, 'kw')
    .replace(/x/g, 'ks').replace(/g(?=[eiy])/g, 'j').replace(/z/g, 's').replace(/mb$/, 'm').replace(/mn$/, 'm');
  const first = /^[aeiouy]/.test(s) ? 'A' : '';
  s = first + s.replace(/[aeiouy]+/g, '').replace(/(.)h/g, '$1').replace(/([^kA])w/g, '$1');
  return s.replace(/(.)\1+/g, '$1');
}

const VOWELS = 'aeiouy';
const PAIRS = new Map();
for (const [pairs, cost] of [['bd pq bp dq mw nu', 0.55], ['sc sz kc kq gj vw fv td ij', 0.55], ['mn lr', 0.75]]) {
  for (const p of pairs.split(' ')) { PAIRS.set(p, cost); PAIRS.set(p[1] + p[0], cost); }
}
const swapCost = (a, b) => (a === b ? 0 : VOWELS.includes(a) && VOWELS.includes(b) ? 0.5 : PAIRS.get(a + b) ?? 1);
const gapCost = (s, i) => (s[i] === s[i - 1] ? 0.35 : s[i] === 'e' && i === s.length - 1 ? 0.5 : s[i] === 'h' ? 0.6 : VOWELS.includes(s[i]) ? 0.65 : 0.95);

/** Edit distance where dyslexic-pattern mistakes cost less. Stops early once past `limit`. */
export function dyslexicDistance(a, b, limit = Infinity) {
  let prev2 = null;
  let prev = [0];
  for (let j = 1; j <= b.length; j++) prev[j] = prev[j - 1] + gapCost(b, j - 1);
  for (let i = 1; i <= a.length; i++) {
    const row = [prev[0] + gapCost(a, i - 1)];
    let low = row[0];
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + gapCost(a, i - 1), row[j - 1] + gapCost(b, j - 1), prev[j - 1] + swapCost(a[i - 1], b[j - 1]));
      if (prev2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 0.5);
      row[j] = v;
      if (v < low) low = v;
    }
    if (low > limit + 0.5) return Infinity;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

const mask = (w) => { let m = 0; for (let i = 0; i < w.length; i++) m |= 1 << (w.charCodeAt(i) - 97); return m; };
const bits = (n) => { let c = 0; while (n) { n &= n - 1; c++; } return c; };
const matchCase = (from, to) => (from.length > 1 && from === from.toUpperCase() ? to.toUpperCase() : /^[A-Z]/.test(from) ? to[0].toUpperCase() + to.slice(1) : to);

/** Scoring weights. Tuned on the Birkbeck corpus with tools/eval-spelling.mjs, checked on Holbrook. */
export const W = { same: 0.65, sound: 0.55, rank: 0.17, first: 0.35 };

export class Speller {
  /** @param {string[]} words English words, most common first. @param {string[][]} hinglish groups of [preferred, ...variants]. */
  constructor(frequent, hinglish = [], everyday = []) {
    // Everyday words are treated as fairly common, but not as common as "the" or "because".
    const words = [...frequent.slice(0, 5000), ...everyday, ...frequent.slice(5000)];
    this.words = words;
    this.known = new Set(words);
    this.keys = words.map(soundKey);
    this.masks = words.map(mask);
    this.hinglish = hinglish;
    this.hinglishKnown = new Set(hinglish.flat());
  }

  isKnown(word, { hinglish = false, personal = [] } = {}) {
    const w = word.toLowerCase().replace(/’/g, "'");
    if (Object.hasOwn(CONTRACTIONS, w) && CONTRACTIONS[w]) return hinglish && this.hinglishKnown.has(w);
    if (personal.includes(w)) return true;
    if (Object.hasOwn(COMMON, w)) return hinglish && this.hinglishKnown.has(w);
    if (this.known.has(w)) return true;
    if (hinglish && this.hinglishKnown.has(w)) return true;
    if (!w.includes("'")) return false;
    if (Object.values(CONTRACTIONS).some((c) => c?.toLowerCase() === w)) return true;
    const base = w.match(/^([^']+)'(?:s|ll|d|ve|re)?$/)?.[1];
    return Boolean(base) && this.isKnown(base, { hinglish, personal });
  }

  /** Best guesses for a misspelt word, best first. */
  suggest(word, { max = 4, hinglish = false } = {}) {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!w || w.length > 24) return [];
    const best = new Map();
    const offer = (text, score) => { if (!NO_SUGGEST.test(text.toLowerCase()) && score < (best.get(text) ?? Infinity)) best.set(text, score); };
    if (CONTRACTIONS[w]) offer(CONTRACTIONS[w], -5);
    if (Object.hasOwn(COMMON, w)) COMMON[w].forEach((right, n) => offer(right, n - 9));
    const key = soundKey(w);
    const m = mask(w);
    const limit = Math.max(1.6, Math.min(4, w.length * 0.5));
    for (let i = 0; i < this.words.length; i++) {
      const c = this.words[i];
      if (Math.abs(c.length - w.length) > 4 || c === w) continue;
      const sameSound = this.keys[i] === key;
      if (!sameSound && bits(m ^ this.masks[i]) > 5) continue;
      const d = dyslexicDistance(w, c, limit);
      if (d > limit && !sameSound) continue;
      offer(c, this.score(Math.min(d, limit + 1), key, this.keys[i], i, w, c));
    }
    if (hinglish) {
      for (const [preferred, ...variants] of this.hinglish) {
        for (const v of [preferred, ...variants]) {
          const d = dyslexicDistance(w, v, 1.6);
          if (v.length > 2 && d <= 1.6) offer(preferred, this.score(d, key, soundKey(v), 1500, w, v));
        }
      }
    }
    return [...best].sort((a, b) => a[1] - b[1]).slice(0, max).map(([text]) => (text.startsWith('I\'') ? text : matchCase(word, text)));
  }

  score(distance, keyA, keyB, rank, typed, candidate) {
    const sound = keyA === keyB ? 0 : dyslexicDistance(keyA.toLowerCase(), keyB.toLowerCase());
    return distance * (sound === 0 && keyA.length > 1 ? W.same : 1) + W.sound * sound + W.rank * Math.log2(rank + 8) + (typed[0] === candidate[0] || sound === 0 ? 0 : W.first);
  }
}

/** Finds the words to look at. Skips links, handles, numbers and words in Indian scripts. */
export function findMisspellings(text, speller, options = {}) {
  const out = [];
  for (const m of text.matchAll(/\S+/g)) {
    if (/[@#/\d]|www\.|\.\w{2,}/.test(m[0]) || !/[A-Za-z]/.test(m[0]) || /[\u0900-\u0D7F]/.test(m[0])) continue;
    for (const w of m[0].matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)) {
      if (w[0].length < 2 && !/^[b-hj-z]$/i.test(w[0])) continue;
      if (w[0].length < 2 || speller.isKnown(w[0], options)) continue;
      const at = m.index + w.index;
      out.push({ kind: 'spelling', start: at, end: at + w[0].length, word: w[0], suggestions: speller.suggest(w[0], options) });
    }
  }
  return out;
}
