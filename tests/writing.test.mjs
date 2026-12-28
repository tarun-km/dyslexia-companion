import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Speller, soundKey, dyslexicDistance, findMisspellings } from '../web/js/core/spell.js';
import { findConfusions, applyFix } from '../web/js/core/confusions.js';
import { HINGLISH, EVERYDAY } from '../web/data/hinglish.js';
import { COMMON } from '../web/data/common-misspellings.js';
import { WRITE_EXAMPLE } from '../web/data/samples.js';

const speller = new Speller(readFileSync(new URL('../web/data/words-en.txt', import.meta.url), 'utf8').trim().split(/\s+/), HINGLISH, EVERYDAY);

test('words that sound alike share a sound key', () => {
  for (const [a, b] of [['fone', 'phone'], ['nite', 'night'], ['nolej', 'knowledge'], ['enuf', 'enough'], ['skool', 'school'], ['rong', 'wrong']]) assert.equal(soundKey(a), soundKey(b), `${a} ${b}`);
});

test('dyslexic-pattern mistakes cost less than random ones', () => {
  assert.ok(dyslexicDistance('dady', 'baby') < dyslexicDistance('haky', 'baby'));
  assert.ok(dyslexicDistance('freind', 'friend') < 1);
  assert.equal(dyslexicDistance('same', 'same'), 0);
});

test('suggests the intended word', () => {
  for (const [typed, want] of Object.entries({ fone: 'phone', becuase: 'because', skool: 'school', enuf: 'enough', nolej: 'knowledge', frend: 'friend', wensday: 'wednesday', tomoro: 'tomorrow', definately: 'definitely', exsited: 'excited', sed: 'said', wich: 'which', peple: 'people', dont: "don't" })) {
    assert.ok(speller.suggest(typed).includes(want), `${typed} -> ${speller.suggest(typed)}`);
  }
});

test('everyday phonetic spellings come first', () => {
  for (const [typed, want] of Object.entries({ wud: 'would', nite: 'night', wen: 'when', gud: 'good', thay: 'they', alot: 'a lot', sik: 'sick' })) assert.equal(speller.suggest(typed)[0], want);
  assert.ok(!speller.isKnown('wen'));
  for (const [typed, right] of Object.entries(COMMON)) for (const x of right.join(' ').split(' ')) assert.ok(speller.known.has(x), `${typed} ${x}`);
});

test('keeps capitals', () => assert.ok(speller.suggest('Becuase').includes('Because')));
test('never suggests rude words', () => {
  for (const x of ['shti', 'fuk', 'dik', 'sexx', 'bich', 'pron']) assert.ok(speller.suggest(x).every((s) => !/shit|fuck|dick|^sex|bitch|porn/i.test(s)), x);
});

test('Hinglish is accepted only when it is switched on', () => {
  assert.ok(speller.isKnown('nahi', { hinglish: true }) && speller.isKnown('nhi', { hinglish: true }));
  assert.ok(!speller.isKnown('chahiye'));
  assert.ok(speller.suggest('pdhai', { hinglish: true }).includes('padhai'));
});

test('apostrophes, names, links and numbers are not flagged by mistake', () => {
  const found = findMisspellings("It's Riya's book. They don't know, see www.example.com #fun @riya 10th नमस्ते", speller, { personal: ['riya'] });
  assert.deepEqual(found.map((f) => f.word), []);
});

test('positions let a fix land on the right word', () => {
  const text = 'My frend, my frend!';
  const issue = findMisspellings(text, speller)[1];
  assert.equal(applyFix(text, issue, 'friend'), 'My frend, my friend!');
});

const wrong = {
  'I went to there house.': 'their', 'Their is a dog.': 'there', 'I am form India.': 'from', 'Fill the from.': 'form', 'Your going to win.': "you're",
  'Its raining.': "it's", 'He is taller then me.': 'than', 'I will loose it.': 'lose', 'Please be quite.': 'quiet', 'I want too go': 'to', 'This is to much.': 'too',
  'I don\'t no what to do.': 'know', 'witch book is it': 'which', 'You should of come.': 'have', 'Turn of the light.': 'off', 'I need to by milk.': 'buy', 'Come hear.': 'here', 'It saw a good day.': 'was',
};
test('catches real words in the wrong place', () => {
  for (const [text, want] of Object.entries(wrong)) assert.deepEqual(findConfusions(text).map((c) => c.suggestions[0].toLowerCase()), [want], text);
});

test('leaves correct sentences alone', () => {
  const fine = [
    'They went to their house and stayed there.', 'You are going to your school.', "It's a good day and the dog wagged its tail.", 'I came from India to fill in a form.',
    'He is taller than me, and then he left.', 'The quiet boy is quite tall.', 'Where were you?', 'I can hear you from here.', 'I know that now.', 'We talked about the weather.',
    'Turn off the light of the room.', 'A piece of cake and peace of mind.', 'I will buy a book by Tagore.', 'Write the right answer.', 'I saw him. It was good.', 'I like to go to school too.',
    'This is a letter from my father.', 'There are two of the books.', 'She was going to the market.', 'We were happy.', 'I gave it to you.', 'He gave the book to me.', 'I want to talk to you.',
  ];
  for (const text of fine) assert.deepEqual(findConfusions(text).map((c) => `${c.word}>${c.suggestions}`), [], text);
});

test('the demo message can be fully fixed', () => {
  const want = { sory: 'sorry', abcent: 'absent', wensday: 'Wednesday', becuase: 'because', frend: 'friend', giv: 'give', there: 'their', witch: 'which', form: 'from' };
  assert.deepEqual(findMisspellings('Hi mam, ok pls. Kal school aaunga', speller, { hinglish: true }), []);
  const issues = [...findMisspellings(WRITE_EXAMPLE, speller, { hinglish: true }), ...findConfusions(WRITE_EXAMPLE)];
  for (const [typed, right] of Object.entries(want)) assert.ok(issues.find((i) => i.word === typed)?.suggestions.some((s) => s.toLowerCase() === right.toLowerCase()), typed);
});
