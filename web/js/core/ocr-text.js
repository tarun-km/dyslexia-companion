// Turns raw OCR output into clean paragraphs, remembering which words the engine was unsure about.

export const UNSURE_BELOW = 65;

/**
 * @param blocks Tesseract blocks: [{paragraphs: [{lines: [{words: [{text, confidence, bbox}]}]}]}]
 * @returns {{text: string, words: {text, confidence, box}[], unsure: number[]}}
 *          `words` lines up one to one with the words of `text`.
 */
export function cleanOcr(blocks) {
  const paragraphs = [];
  for (const block of blocks || []) {
    for (const para of block.paragraphs || []) {
      const out = [];
      for (const line of para.lines || []) {
        const words = (line.words || [])
          .flatMap((w) => tidy(w.text).split(/\s+/).map((text) => ({ text, confidence: w.confidence, box: w.bbox })))
          .filter((w) => keep(w));
        words.forEach((w, n) => {
          const prev = out[out.length - 1];
          // "impor-" at a line end plus "tant" on the next line is one word.
          if (n === 0 && prev && /[a-z]-$/.test(prev.text) && /^[a-z]/.test(w.text)) {
            prev.text = prev.text.slice(0, -1) + w.text;
            prev.confidence = Math.min(prev.confidence, w.confidence);
          } else out.push({ ...w });
        });
      }
      if (out.length) paragraphs.push(out);
    }
  }
  const words = paragraphs.flat();
  return {
    text: paragraphs.map((p) => p.map((w) => w.text).join(' ')).join('\n'),
    words,
    unsure: words.flatMap((w, i) => (w.confidence < UNSURE_BELOW ? [i] : [])),
  };
}

/** Tesseract's Tamil model adds an invisible joiner after every dotted consonant, which upsets voices and search. */
const tidy = (text) => String(text).normalize('NFC').replace(/\u0BCD\u200C/g, '\u0BCD');

function keep(w) {
  if (!w.text) return false;
  if (/[\p{L}\p{N}]/u.test(w.text)) return w.confidence >= 15;
  return /^[.,;:!?।॥()"'–—-]+$/.test(w.text) && w.confidence >= 60; // drop specks and page borders
}
