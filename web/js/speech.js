// Reads a parsed page aloud and reports each word as it is spoken.
import { wordAtOffset, wordDuration } from './core/text.js';

const synth = globalThis.speechSynthesis;
const LOCALE = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', ta: 'ta-IN', te: 'te-IN', bn: 'bn-IN', kn: 'kn-IN', gu: 'gu-IN' };
const norm = (tag) => (tag || '').replace('_', '-').toLowerCase();

/** Voices can arrive late; resolve when they do, or after a second. */
export const voicesReady = new Promise((resolve) => {
  if (!synth || synth.getVoices().length) return resolve();
  synth.addEventListener?.('voiceschanged', () => resolve(), { once: true });
  setTimeout(resolve, 1200);
});

/** @returns {{voice: SpeechSynthesisVoice|null, status: 'local'|'online'|'none'}} Prefers voices that run on the phone. */
export function findVoice(lang, voices = synth?.getVoices() ?? []) {
  const fit = voices.filter((v) => norm(v.lang).split('-')[0] === lang)
    .sort((a, b) => (norm(b.lang) === norm(LOCALE[lang])) - (norm(a.lang) === norm(LOCALE[lang])));
  const local = fit.find((v) => v.localService);
  if (local) return { voice: local, status: 'local' };
  return fit.length ? { voice: fit[0], status: 'online' } : { voice: null, status: 'none' };
}

export class Narrator {
  constructor({ onWord, onState, onEnd, onVoiceFail }) { Object.assign(this, { onWord, onState, onEnd, onVoiceFail }); this.run = 0; this.playing = false; }

  /** Starts at word `from`. Without a voice the words still light up at reading pace. */
  play(doc, from, { lang, rate, voice }) {
    this.stop();
    Object.assign(this, { doc, lang, rate, voice });
    this.playing = true;
    this.onState?.(true);
    this.#sentence(from, ++this.run);
  }

  stop() {
    this.run++;
    clearTimeout(this.timer);
    clearTimeout(this.watchdog);
    synth?.cancel();
    if (this.playing) { this.playing = false; this.onState?.(false); }
  }

  #sentence(from, run) {
    if (run !== this.run) return;
    const word = this.doc.words[from];
    if (!word) { this.playing = false; this.onState?.(false); this.onEnd?.(); return; }
    const sentence = this.doc.sentences[word.sentence];
    const goNext = () => { if (run === this.run) { clearTimeout(this.timer); this.#sentence(sentence.last + 1, run); } };
    if (!this.voice) { this.#pace(from, sentence.last, run, goNext); return; }

    const u = new SpeechSynthesisUtterance(sentence.text.slice(word.start));
    u.voice = this.voice;
    u.lang = this.voice.lang;
    u.rate = this.rate;
    let started = false;
    let exact = false;
    u.onstart = () => {
      if (run !== this.run || started) return;
      started = true;
      clearTimeout(this.watchdog);
      // Many Android voices never say which word they are on, so estimate until one does.
      this.#pace(from, sentence.last, run, () => {});
    };
    u.onboundary = (e) => {
      if (run !== this.run || (e.name && e.name !== 'word')) return;
      if (!exact) { exact = true; clearTimeout(this.timer); }
      this.onWord(wordAtOffset(this.doc, sentence.i, word.start + e.charIndex));
    };
    const fail = () => {
      if (run !== this.run) return;
      this.voice = null;
      this.run++;
      synth.cancel();
      this.onVoiceFail?.();
      this.#sentence(from, this.run);
    };
    // Some engines "finish" without ever speaking. Treat that as a broken voice, not as a finished page.
    u.onend = () => (started || exact ? goNext() : fail());
    u.onerror = (e) => { if (e.error !== 'canceled' && e.error !== 'interrupted') fail(); };
    this.current = u; // keep a reference: Chrome can drop events of a collected utterance
    clearTimeout(this.watchdog);
    this.watchdog = setTimeout(() => { if (!started) fail(); }, 5000);
    synth.speak(u);
  }

  #pace(from, last, run, done) {
    if (run !== this.run) return;
    this.onWord(from);
    this.timer = setTimeout(() => (from < last ? this.#pace(from + 1, last, run, done) : done()), wordDuration(this.doc.words[from].text, this.rate));
  }
}

/** Says one word or short phrase. */
export function say(text, lang, rate, voice) {
  if (!synth || !voice) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice; u.lang = voice.lang; u.rate = rate;
  synth.speak(u);
  return true;
}
