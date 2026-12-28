// Drives the real app in Chrome at phone size, checks the main journeys and takes the README screenshots.
// Usage: npm i --no-save playwright-core && node tools/e2e.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { SAMPLES } from '../web/data/samples.js';

const PORT = Number(process.env.E2E_PORT || 48731);
const URL_ = `http://localhost:${PORT}/`;
const shots = fileURLToPath(new URL('../docs/screenshots/', import.meta.url));
const server = spawn(process.execPath, [fileURLToPath(new URL('serve.mjs', import.meta.url)), PORT], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((r) => server.stdout.once('data', r));
const browser = await chromium.launch({ channel: 'chrome' });
const errors = [];

async function open(profile, { hash = '', size = { width: 390, height: 844 }, ...rest } = {}) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'], ...rest });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => { if (!r.url().startsWith(URL_) && !/^(blob|data):/.test(r.url())) errors.push('outside request: ' + r.url()); });
  if (profile) await page.addInitScript((p) => { if (!localStorage['dc.profile']) localStorage['dc.profile'] = JSON.stringify({ setupDone: true, ...p }); }, profile);
  await page.goto(URL_ + hash);
  return page;
}
const shot = (page, name) => page.waitForTimeout(350).then(() => page.screenshot({ path: `${shots}${name}.png` }));
async function layoutOk(page, where) {
  const bad = await page.evaluate(() => {
    const out = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push('page scrolls sideways');
    for (const el of document.querySelectorAll('button, select, a[href]:not(.skip), summary')) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      if (r.height < 44 || r.width < 44) out.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: ${el.textContent || el.ariaLabel}`);
      if (r.right > innerWidth + 1 || r.left < -1) out.push('off screen: ' + (el.textContent || el.ariaLabel));
      if (!el.ariaHidden && !(el.textContent.trim() || el.getAttribute('aria-label'))) out.push('no name: ' + el.outerHTML.slice(0, 80));
    }
    return out;
  });
  assert.ok(!bad.length, `${where}: ${bad.join(' | ')}`);
}
/** Share of the true words found, in order (longest common subsequence). */
function accuracy(got, want) {
  const a = got.match(/\S+/g) || [], b = want.match(/\S+/g);
  let row = new Array(b.length + 1).fill(0);
  for (const x of a) { const next = [0]; b.forEach((y, j) => next.push(x === y ? row[j] + 1 : Math.max(row[j + 1], next[j]))); row = next; }
  return row[b.length] / b.length;
}

const journeys = {
  async setup() {
    const page = await open(null);
    await page.getByRole('radio', { name: 'हिन्दी' }).click();
    assert.equal(await page.locator('h1').textContent(), 'अपनी भाषा चुनें');
    await shot(page, '01-setup-language'); await layoutOk(page, 'setup');
    await page.locator('.push').click(); await layoutOk(page, 'setup 2');
    await page.locator('.push').click(); await shot(page, '02-setup-colour'); await layoutOk(page, 'setup 3');
    await page.locator('.push').click(); await page.waitForTimeout(1300); await layoutOk(page, 'setup 4');
    await page.locator('.push').click();
    await page.getByText('आज क्या पढ़ें?').waitFor(); await layoutOk(page, 'home hi');
  },
  async home() {
    const page = await open({ uiLang: 'en', readLang: 'hi' });
    await shot(page, '03-home'); await layoutOk(page, 'home');
    for (const uiLang of ['mr', 'ta']) { const p = await open({ uiLang, readLang: uiLang }); await layoutOk(p, 'home ' + uiLang); await p.goto(URL_ + '#settings'); await layoutOk(p, 'settings ' + uiLang); await p.context().close(); }
    for (const hash of ['', '#settings', '#write', '#reader/sample-hi', '#paste']) { const p = await open({ bigUi: true, size: 40 }, { hash, size: { width: 320, height: 640 } }); await layoutOk(p, 'big text, small phone ' + hash); await p.context().close(); }
    const wide = await open({ uiLang: 'en' }, { size: { width: 1280, height: 860 } });
    await shot(wide, '09-home-wide'); await layoutOk(wide, 'wide');
  },
  async read() {
    const page = await open({ uiLang: 'en', readLang: 'hi' }, { hash: '#reader/sample-hi' });
    await page.waitForTimeout(500);
    const now = () => page.locator('.w.now').getAttribute('data-i').then(Number);
    await page.locator('.playbtn').click();
    await page.waitForTimeout(6500);
    const at = await now();
    assert.ok(at > 5, 'highlight moves: ' + at);
    await shot(page, '04-reader'); await layoutOk(page, 'reader');
    const inBand = await page.evaluate(() => { const w = document.querySelector('.w.now').getBoundingClientRect(); const a = document.querySelector('.veil.above').getBoundingClientRect(), b = document.querySelector('.veil.below').getBoundingClientRect(); const c = (w.top + w.bottom) / 2; return c >= a.bottom && c <= b.top; });
    assert.ok(inBand, 'spoken word is inside the ruler');
    await page.locator('.playbtn').click();
    const stopped = await now(); await page.waitForTimeout(1200); assert.equal(await now(), stopped, 'pause stops');
    await page.locator('.scroll').focus(); await page.keyboard.press('ArrowRight'); assert.equal(await now(), stopped + 1);
    await page.getByRole('button', { name: 'Next sentence' }).click();
    const grip = await page.locator('.grip').boundingBox();
    await page.mouse.move(grip.x + 20, grip.y + 20); await page.mouse.down(); await page.mouse.move(grip.x + 20, grip.y + 120, { steps: 4 }); await page.mouse.up();
    const moved = await page.locator('.grip').boundingBox(); assert.ok(Math.abs(moved.y - grip.y - 100) < 12, 'ruler can be dragged');
    await page.locator('.w', { hasText: 'खिड़की' }).click();
    assert.equal(await page.locator('.parts li').count(), 3);
    await shot(page, '05-word-card'); await layoutOk(page, 'word card');
    await page.keyboard.press('Escape');
  },
  async write() {
    const page = await open({ uiLang: 'en' }, { hash: '#write' });
    await page.getByRole('button', { name: 'Try an example' }).click();
    await page.locator('.issue').first().waitFor();
    await shot(page, '07-write'); await layoutOk(page, 'write');
    for (const word of ['sorry', 'absent', 'wednesday', 'their', 'because', 'friend', 'sick', 'which', 'give', 'from']) await page.getByRole('button', { name: `Use ${word}`, exact: true }).click();
    await page.getByText('No mistakes found').waitFor();
    assert.match(await page.locator('textarea').inputValue(), /went to their house because my friend was sick.*which book.*from the class/);
    await page.getByRole('button', { name: 'Copy' }).click(); await page.getByText('Copied.').waitFor();
    await page.getByRole('button', { name: 'Hear it' }).click(); await page.locator('.spoken .now').waitFor(); await page.getByRole('button', { name: 'Stop' }).click();
    await page.locator('textarea').fill('nahi blorfing'); await page.locator('.issue').waitFor();
    await page.getByRole('button', { name: 'Keep mine' }).click(); await page.getByText('No mistakes found').waitFor();
  },
  async settings() {
    const page = await open({ uiLang: 'en' }, { hash: '#settings' });
    await page.getByRole('radio', { name: 'Blue' }).click();
    await page.getByRole('button', { name: 'Letter size: More' }).click();
    const papers = await page.locator('.paper').evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor)); assert.equal(new Set(papers).size, 6, 'each swatch shows its own colour');
    await page.evaluate(() => scrollTo(0, 0)); await shot(page, '08-settings'); await layoutOk(page, 'settings');
    await page.reload();
    const p = await page.evaluate(() => JSON.parse(localStorage['dc.profile'])); assert.equal(p.paper, 'sky'); assert.equal(p.size, 28);
  },
  async offlineAndShare() {
    const page = await open({ uiLang: 'en', readLang: 'en' }, { hash: '#settings' });
    await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => navigator.serviceWorker.controller);
    await page.getByRole('button', { name: /Save English scanning/ }).click();
    await page.getByText('English scanning is saved on this phone.').waitFor({ timeout: 30000 });
    server.kill(); // truly offline: nothing is listening any more
    await page.goto(URL_ + '#home'); await page.reload();
    await page.locator('#sample-photo').click();
    await page.locator('.page').waitFor({ timeout: 60000 });
    assert.ok(accuracy(await page.locator('.page').innerText(), SAMPLES.find((s) => s.id === 'sample-en').text) > 0.9, 'offline scan');
    await page.evaluate(() => { const f = Object.assign(document.createElement('form'), { method: 'POST', action: './share', enctype: 'multipart/form-data' }); const i = Object.assign(document.createElement('textarea'), { name: 'text', value: 'कल स्कूल की छुट्टी है। सब लोग घर पर रहें।' }); f.append(i); document.body.append(f); f.submit(); });
    await page.locator('.page:lang(hi)').waitFor(); assert.match(await page.locator('.page').innerText(), /छुट्टी/);
  },
};
for (const s of SAMPLES.filter((x) => x.photo)) {
  journeys['scan ' + s.lang] = async () => {
    const page = await open({ uiLang: 'en', readLang: s.lang });
    const t0 = Date.now();
    await page.locator('#sample-photo').click();
    if (s.lang === 'hi') { await page.locator('.shot').waitFor(); await page.waitForTimeout(900); await page.screenshot({ path: `${shots}06-scan.png` }); }
    await page.locator('.page').waitFor({ timeout: 60000 });
    const acc = accuracy(await page.locator('.page').innerText(), s.text);
    console.log(`scan ${s.lang}: ${(acc * 100).toFixed(1)}% of words right, ${((Date.now() - t0) / 1000).toFixed(1)}s, ${await page.locator('.unsure').count()} marked unsure`);
    assert.ok(acc > 0.8, s.lang + ' ' + acc);
    await page.locator('.w').nth(4).click(); await page.locator('canvas.crop').waitFor();
    await page.locator('summary').click(); await page.locator('#fix-word').fill('FIXED'); await page.locator('dialog [type=submit]').click();
    assert.equal(await page.locator('.w').nth(4).textContent(), 'FIXED');
    await page.reload(); await page.locator('.page').waitFor(); assert.match(await page.locator('.page').innerText(), /FIXED/);
  };
}

let failed = 0;
const { offlineAndShare, ...rest } = journeys; // that one stops the server, so it goes last
const run = async ([name, fn]) => { try { await fn(); console.log('ok   ' + name); } catch (e) { failed++; console.log(`FAIL ${name}\n${String(e.stack).slice(0, 900)}`); } };
await Promise.all(Object.entries(rest).map(run));
await run(['offlineAndShare', offlineAndShare]);
await browser.close(); server.kill();
const real = [...new Set(errors)].filter((e) => !/ERR_CONNECTION_REFUSED|Failed to fetch/.test(e));
if (real.length) console.log('console errors:\n' + real.join('\n'));
process.exit(failed || real.length ? 1 : 0);
