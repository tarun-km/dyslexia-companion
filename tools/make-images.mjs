// Draws the app icons and the printed-looking demo pages. Needs playwright-core and Chrome; only for maintainers.
// Usage: npm i --no-save playwright-core && node tools/make-images.mjs
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SAMPLES } from '../web/data/samples.js';

const out = (p) => fileURLToPath(new URL('../web/' + p, import.meta.url));
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const svg = readFileSync(out('icons/icon.svg'), 'utf8');
for (const size of [192, 512]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  await page.screenshot({ path: out(`icons/icon-${size}.png`) });
}
await page.setViewportSize({ width: 1000, height: 1000 });
for (const s of SAMPLES.filter((x) => x.photo)) {
  const [title, ...paras] = s.text.split('\n');
  // Slight tilt, uneven light and off-white paper, so the demo is a little like a real photo.
  await page.setContent(`<html lang="${s.lang}"><style>body{margin:0;background:#8d8478;height:1000px;overflow:hidden}
    .p{position:absolute;inset:-30px;padding:120px 110px;background:linear-gradient(115deg,#f4eedd,#e9e1cc 60%,#d3cab4);transform:rotate(.7deg);font:33px/1.75 Georgia,'Nirmala UI',serif;color:#2a2622}
    h1{font-size:46px;margin:0 0 24px}p{margin:0 0 22px}</style><div class="p"><h1>${title}</h1>${paras.map((p) => `<p>${p}</p>`).join('')}</div>`);
  await page.screenshot({ path: out(s.photo) });
}
await browser.close();
