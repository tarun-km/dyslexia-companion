// Measures spelling help on a misspelling corpus in Mitton format ($correct, then one misspelling per line,
// optionally followed by a count). The corpora are not in this repo; get them from
// https://www.dcs.bbk.ac.uk/~roger/corpora.html
// Usage: node tools/eval-spelling.mjs holbrook-missp.dat [every-nth]
import { readFileSync } from 'node:fs';
import { Speller } from '../web/js/core/spell.js';

const words = readFileSync(new URL('../web/data/words-en.txt', import.meta.url), 'utf8').trim().split(/\s+/);
const speller = new Speller(words);
const nth = Number(process.argv[3] || 1);
const pairs = [];
let target = '';
for (const line of readFileSync(process.argv[2], 'latin1').split(/\r?\n/)) {
  if (line.startsWith('$')) target = line.slice(1).toLowerCase();
  else {
    const typed = line.split(' ')[0].toLowerCase();
    if (/^[a-z]{2,}$/.test(typed) && /^[a-z]{2,}$/.test(target) && typed !== target) pairs.push([typed, target]);
  }
}
const inList = pairs.filter(([, t]) => speller.known.has(t));
const nonWords = inList.filter(([m]) => !speller.known.has(m)).filter((_, i) => i % nth === 0);

// Baseline: ordinary edit distance up to 2, then most common first. This is how a typo-only checker works.
function plain(a, b) {
  let p2, p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const r = [i];
    for (let j = 1; j <= b.length; j++) {
      r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1);
    }
    p2 = p; p = r;
  }
  return p[b.length];
}
const typoOnly = (w) => words.map((c, i) => [c, Math.abs(c.length - w.length) > 2 ? 9 : plain(w, c), i])
  .filter((x) => x[1] <= 2).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 4).map((x) => x[0]);

const tally = (fn) => {
  let first = 0, four = 0;
  const t0 = performance.now();
  for (const [typed, want] of nonWords) { const s = fn(typed); if (s[0] === want) first++; if (s.includes(want)) four++; }
  const pct = (n) => (100 * n / nonWords.length).toFixed(1) + '%';
  return { 'first suggestion': pct(first), 'in top 4': pct(four), 'ms per word': ((performance.now() - t0) / nonWords.length).toFixed(1) };
};
console.log(`${pairs.length} pairs, ${pairs.length - inList.length} skipped (target not in word list), ${nonWords.length} non-word errors tested`);
console.table({ 'this app': tally((w) => speller.suggest(w)), 'typo-only baseline': tally(typoOnly) });
