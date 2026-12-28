import test from 'node:test';
import assert from 'node:assert/strict';

// A stand-in speech engine: each test decides how the "phone" behaves.
let behave;
const spoken = [];
globalThis.speechSynthesis = { getVoices: () => [{}], cancel() {}, speak: (u) => { spoken.push(u.text); behave(u); } };
globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
const { Narrator } = await import('../web/js/speech.js');
const { parseText } = await import('../web/js/core/text.js');

const doc = parseText('One two three. Four five.');
const voice = { lang: 'en-IN' };
const later = (fn, ms = 1) => setTimeout(fn, ms);
function listen(from, v, { stopAt } = {}) {
  spoken.length = 0;
  return new Promise((resolve) => {
    const seen = [];
    let failed = 0;
    const n = new Narrator({ onWord: (i) => { if (seen.at(-1) !== i) seen.push(i); if (i === stopAt) { n.stop(); later(() => resolve({ seen, failed, n }), 60); } }, onEnd: () => resolve({ seen, failed, n }), onVoiceFail: () => failed++ });
    n.play(doc, from, { lang: 'en', rate: 40, voice: v });
  });
}

test('follows the word positions the voice reports, across sentences', async () => {
  behave = (u) => later(() => { u.onstart(); for (const m of u.text.matchAll(/\S+/g)) u.onboundary({ name: 'word', charIndex: m.index }); u.onend(); });
  const { seen } = await listen(1, voice);
  assert.deepEqual(seen, [1, 2, 3, 4]);
  assert.deepEqual(spoken, ['two three.', 'Four five.']);
});

test('estimates the word when the voice reports nothing', async () => {
  behave = (u) => { later(() => u.onstart()); later(() => u.onend(), 120); };
  assert.deepEqual((await listen(0, voice)).seen, [0, 1, 2, 3, 4]);
});

test('carries on silently when the voice breaks', async () => {
  behave = (u) => later(() => u.onerror({ error: 'synthesis-failed' }));
  const { seen, failed } = await listen(0, voice);
  assert.deepEqual(seen, [0, 1, 2, 3, 4]);
  assert.equal(failed, 1);
});

test('a voice that ends without speaking does not skip the page', async () => {
  behave = (u) => later(() => u.onend());
  const { seen, failed } = await listen(0, voice);
  assert.deepEqual(seen, [0, 1, 2, 3, 4]);
  assert.equal(failed, 1);
});

test('works with no voice at all, and stops when told', async () => {
  const { seen, n } = await listen(0, null, { stopAt: 2 });
  assert.deepEqual(seen, [0, 1, 2]);
  assert.equal(n.playing, false);
  assert.equal(spoken.length, 0);
});
