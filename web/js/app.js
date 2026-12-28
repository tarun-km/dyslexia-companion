import { translate, LANG_NAMES, MEANINGS } from './strings.js';
import { icon } from './icons.js';
import { store } from './store.js';
import { parseText, detectLanguage, aksharas, makeTitle, replaceWord, shiftIndexes } from './core/text.js';
import { rulerLayout, scrollTarget, clamp } from './core/ruler.js';
import { UI_LANGS, READ_LANGS, PAPERS, FONTS, LIMITS } from './core/profile.js';
import { Speller, findMisspellings } from './core/spell.js';
import { findConfusions, applyFix } from './core/confusions.js';
import { Narrator, findVoice, voicesReady, say } from './speech.js';
import { SAMPLES, WRITE_EXAMPLE } from '../data/samples.js';

const main = document.getElementById('main');
const nav = document.getElementById('nav');
const toastBox = document.getElementById('toast');
const t = (key, vars) => translate(store.profile.uiLang, key, vars);
const langName = (code) => LANG_NAMES[code];

let cleanup = () => {};       // stops whatever the current screen started
let photos = new Map();       // page id -> {canvas, words}; kept only until the app closes
let scanJob = null;           // {canvas, lang} waiting to be read

// ---------- small helpers ----------

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'on') for (const [name, fn] of Object.entries(v)) el.addEventListener(name, fn);
    else if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k in el && !k.startsWith('aria') && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}
const btn = (cls, label, iconName, click, extra = {}) => h('button', { type: 'button', class: cls, on: { click }, ...extra }, iconName && icon(iconName), h('span', { text: label }));
const iconBtn = (label, iconName, click, extra = {}) => h('button', { type: 'button', class: 'round', 'aria-label': label, title: label, on: { click }, ...extra }, icon(iconName));
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

let toastTimer;
function toast(message, action) {
  clearTimeout(toastTimer);
  toastBox.replaceChildren(h('div', {}, h('span', { text: message }), action && h('button', { type: 'button', text: action.label, on: { click: () => { toastBox.replaceChildren(); action.run(); } } })));
  toastTimer = setTimeout(() => toastBox.replaceChildren(), action ? 8000 : 3500);
}

function applyProfile() {
  const p = store.profile;
  const root = document.documentElement;
  root.lang = p.uiLang;
  root.dataset.paper = p.paper;
  root.classList.toggle('big', p.bigUi);
  root.style.setProperty('--size', p.size + 'px');
  root.style.setProperty('--spacing', p.spacing);
  root.style.setProperty('--gap', p.wordGap + 'em');
  root.style.setProperty('--dim', p.dim);
  root.style.setProperty('--read-font', { lexend: 'Lexend', system: 'system-ui', opendyslexic: 'OpenDyslexic' }[p.font]);
}

function show(screen, body, { nav: tab = null, title } = {}) {
  document.body.className = screen;
  main.replaceChildren(...[body].flat());
  document.getElementById('skip').textContent = t('skip');
  nav.setAttribute('aria-label', t('navLabel'));
  nav.replaceChildren(...(tab ? [h('div', {}, [['home', 'navRead', 'read'], ['write', 'navWrite', 'write'], ['settings', 'navSettings', 'settings']].map(([id, key, ic]) =>
    h('a', { href: '#' + id, 'aria-current': id === tab ? 'page' : null }, icon(ic), h('span', { text: t(key) }))))] : []));
  document.title = title ? `${title} · ${t('appName')}` : t('appName');
}
/** Moves screen-reader and keyboard focus to the new screen. */
function focusTitle() { scrollTo(0, 0); const h1 = main.querySelector('h1'); if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); } }

/** Draws parsed text as word spans. */
function pageView(doc, lang, unsure = []) {
  const flagged = new Set(unsure);
  const spans = doc.words.map((w) => h('span', { class: flagged.has(w.i) ? 'w unsure' : 'w', 'data-i': w.i, text: w.text }));
  const el = h('div', { class: 'page', lang }, doc.paragraphs.map((p) => h('p', {}, p.flatMap((i, n) => (n ? [' ', spans[i]] : [spans[i]])))));
  return { el, spans };
}

/** The voice we are allowed to use for a language, and what to tell the learner if there is none. */
function voiceFor(lang) {
  const found = findVoice(lang);
  return { ...found, voice: found.status === 'online' && !store.profile.onlineVoice ? null : found.voice };
}

function openDialog(...content) {
  const d = h('dialog', { on: { close: () => d.remove(), click: (e) => { if (e.target === d) d.close(); } } }, content);
  document.body.append(d);
  d.showModal();
  return d;
}
function voiceHelp(lang) {
  const d = openDialog(h('div', { class: 'stack' }, h('h2', { text: t('voiceHelp') }), h('p', { text: t('voiceHelpText', { lang: langName(lang) }) }), btn('pill dark', t('close'), null, () => d.close())));
}

function voiceNote(lang, onChange) {
  const { status, voice } = voiceFor(lang);
  if (voice) return null;
  const online = status === 'online';
  return h('div', { class: 'note' }, h('p', { text: t(online ? 'voiceOnline' : 'voiceNone', { lang: langName(lang) }) }),
    online ? btn('pill dark', t('voiceAllow'), null, () => { store.setProfile({ onlineVoice: true }); onChange(); }) : btn('pill grey', t('voiceHelp'), null, () => voiceHelp(lang)));
}

function langSelect(value, onChange, label) {
  return h('select', { 'aria-label': label, on: { change: (e) => onChange(e.target.value) } }, READ_LANGS.map((l) => h('option', { value: l, text: langName(l), selected: l === value })));
}

// ---------- home ----------

function fileInput(label, camera) {
  return h('input', { type: 'file', accept: 'image/*', 'aria-label': label, ...(camera ? { capture: 'environment' } : {}), on: { change: (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) startScan(f, store.profile.readLang); } } });
}

function homeScreen() {
  const p = store.profile;
  const pages = store.pages();
  const order = [p.readLang, p.uiLang, 'en'];
  const rank = (s) => { const i = order.indexOf(s.lang); return i < 0 ? 9 : i; };
  const samples = [...SAMPLES].sort((a, b) => rank(a) - rank(b));
  const photoSample = samples.find((s) => s.photo);
  const listBox = h('div', { class: 'stack' });
  const drawPages = () => {
    const list = store.pages();
    listBox.replaceChildren(h('h2', { text: t('myPages') }), list.length ? h('ul', { class: 'list' }, list.map((pg) => h('li', {},
      h('button', { type: 'button', class: 'item', on: { click: () => go('#reader/' + pg.id) } }, h('span', { class: 'dot', 'aria-hidden': 'true', text: aksharas(langName(pg.lang))[0].slice(0, 3)[0] }), h('span', {}, h('b', { lang: pg.lang, text: pg.title }), h('small', { lang: pg.lang, text: langName(pg.lang) }))),
      iconBtn(t('deletePage', { title: pg.title }), 'trash', () => { store.removePage(pg.id); drawPages(); toast(t('deleted'), { label: t('undo'), run: () => { store.savePage(pg); if (location.hash === '#home' || !location.hash) drawPages(); } }); })))) : h('p', { class: 'quiet', text: t('noPages') }));
  };
  drawPages();

  show('home', h('div', { class: 'stack wide' },
    h('div', { class: 'brand' }, h('img', { src: 'icons/icon.svg', alt: '' }), h('span', { text: t('appName') })),
    h('h1', { text: t('homeTitle') }),
    h('div', { class: 'cols stack wide' },
      h('div', { class: 'stack' },
        h('div', { class: 'tile hero filebox' },
          h('div', { class: 'hero-page', 'aria-hidden': 'true' }, h('i'), h('b', {}, h('span'), h('span'), h('span')), h('i'), h('i')),
          h('div', { class: 'hero-foot' }, h('span', {}, h('strong', { text: t('scanTitle') }), h('small', { text: t('scanHint') })), h('span', { class: 'go' }, icon('camera'))),
          fileInput(t('scanTitle') + '. ' + t('scanHint'), true)),
        h('div', { class: 'two' },
          h('div', { class: 'chip-tile filebox' }, h('span', { class: 'dot' }, icon('photo')), h('span', { text: t('gallery') }), fileInput(t('gallery'), false)),
          h('button', { type: 'button', class: 'chip-tile', on: { click: () => go('#paste') } }, h('span', { class: 'dot' }, icon('paste')), h('span', { text: t('paste') })),
          h('button', { type: 'button', class: 'chip-tile span', on: { click: () => go('#write') } }, h('span', { class: 'dot' }, icon('write')), h('span', {}, h('strong', { text: t('writeTile') }), h('span', { class: 'quiet', text: t('writeTileHint') }))))),
      h('div', { class: 'stack wide' },
        pages.length ? listBox : null,
        h('div', { class: 'stack' }, h('h2', { text: t('samples') }),
          h('ul', { class: 'list' },
            h('li', {}, h('button', { type: 'button', class: 'item', id: 'sample-photo', on: { click: async () => { const blob = await (await fetch(photoSample.photo)).blob(); startScan(blob, photoSample.lang); } } }, h('span', { class: 'dot' }, icon('camera')), h('span', {}, h('b', { text: t('samplePhoto') }), h('small', { text: langName(photoSample.lang) })))),
            samples.map((s) => h('li', {}, h('button', { type: 'button', class: 'item', on: { click: () => go('#reader/' + s.id) } }, h('span', { class: 'dot' }, icon('read')), h('span', {}, h('b', { lang: s.lang, text: s.title }), h('small', { lang: s.lang, text: langName(s.lang) }))))))),
        pages.length ? null : listBox,
        h('p', { class: 'quiet', text: t('privacy') })))), { nav: 'home' });
}

// ---------- paste and share ----------

function pasteScreen() {
  let lang = store.profile.readLang;
  let chosen = false;
  const box = h('textarea', { id: 'paste-box', rows: 8, placeholder: t('pasteHint'), on: { input: () => { if (!chosen) { lang = detectLanguage(box.value, store.profile.readLang); select.value = lang; } goBtn.disabled = !box.value.trim(); } } });
  const select = langSelect(lang, (v) => { lang = v; chosen = true; }, t('pageLanguage'));
  const goBtn = btn('pill lime big', t('readThis'), 'play', () => openText(box.value, lang), { disabled: true });
  show('paste', h('div', { class: 'stack' }, topBar(t('pasteTitle'), '#home'),
    h('div', { class: 'field' }, h('label', { htmlFor: 'paste-box', text: t('pasteHint') }), box),
    h('div', { class: 'wrap' }, btn('pill', t('pasteButton'), 'paste', async () => {
      try { box.value = await navigator.clipboard.readText(); box.dispatchEvent(new Event('input')); } catch { toast(t('pasteFail')); box.focus(); }
    }), select), goBtn), { title: t('pasteTitle') });
}
const topBar = (title, backTo, ...extra) => h('div', { class: 'bar' }, iconBtn(t('back'), 'back', () => go(backTo)), h('h1', { text: title }), extra);

function openText(text, lang, more = {}) {
  const clean = text.trim();
  if (!clean) return;
  const page = { id: newId(), title: makeTitle(clean), lang, text: clean, unsure: [], at: 0, ...more };
  store.savePage(page);
  go('#reader/' + page.id);
  return page;
}

async function receiveShared() {
  let photo, text;
  if (globalThis.caches) {
    const cache = await caches.open('dc-shared');
    photo = await (await cache.match('shared-photo'))?.blob();
    text = await (await cache.match('shared-text'))?.text();
    await Promise.all([cache.delete('shared-photo'), cache.delete('shared-text')]);
  }
  if (photo) startScan(photo, store.profile.readLang);
  else if (text) openText(text, detectLanguage(text, store.profile.readLang));
  else go('#home');
}

// ---------- scan ----------

async function startScan(file, lang) {
  try {
    const { prepare } = await import('./ocr.js');
    scanJob = { canvas: await prepare(file), lang };
    go('#scan');
  } catch (err) { console.error(err); toast(t('scanFail')); }
}

function scanScreen() {
  if (!scanJob) return go('#home');
  const job = scanJob;
  const stop = new AbortController();
  cleanup = () => stop.abort();
  const bar = h('progress', { max: 1, value: 0, 'aria-label': t('scanningTitle') });
  const status = h('p', { role: 'status', text: t('scanLoading') });
  const shot = h('div', { class: 'shot busy' }, job.canvas);
  const actions = h('div', { class: 'stack' }, btn('pill', t('scanCancel'), 'close', () => go('#home')));
  show('scan', h('div', { class: 'stack' }, topBar(t('scanningTitle'), '#home'), shot, bar, status, actions), { title: t('scanningTitle') });

  const failed = (key) => {
    shot.classList.remove('busy');
    bar.hidden = true;
    status.textContent = t(key);
    actions.replaceChildren(h('p', { text: t('scanWrongLang') }), h('div', { class: 'wrap' }, langSelect(job.lang, (v) => { job.lang = v; }, t('pageLanguage')), btn('pill dark', t('tryAgain'), null, () => route())),
      h('div', { class: 'filebox pill' }, icon('camera'), h('span', { text: t('scanTitle') }), fileInput(t('scanTitle'), true)));
  };
  let last = '';
  import('./ocr.js').then(({ recognise }) => recognise(job.canvas, job.lang, (key, value) => {
    if (key !== last) { status.textContent = t(key); last = key; }
    if (value) bar.value = value;
  }, stop.signal)).then((result) => {
    if (stop.signal.aborted) return;
    if (!result.text.trim()) return failed('scanEmpty');
    const page = openText(result.text, job.lang, { unsure: result.unsure, scanned: true });
    photos = new Map([[page.id, { canvas: job.canvas, words: result.words }]]);
    scanJob = null;
  }).catch((err) => { if (err.name !== 'AbortError') { console.error(err); failed('scanFail'); } });
}

// ---------- reader ----------

function readerScreen(id) {
  const saved = store.pages().find((p) => p.id === id);
  const page = saved || SAMPLES.find((s) => s.id === id);
  if (!page) return go('#home');
  let unsure = page.unsure || [];
  let doc = parseText(page.text);
  let view = pageView(doc, page.lang, unsure);
  let cur = clamp(saved?.at || 0, 0, doc.words.length - 1);
  let manual = null; // ruler centre in the pane when the learner has moved it

  const scroll = h('div', { class: 'scroll', tabIndex: 0, role: 'region', 'aria-label': t('readerArea') }, view.el);
  const above = h('div', { class: 'veil above' });
  const below = h('div', { class: 'veil below' });
  const grip = h('button', { type: 'button', class: 'grip', tabIndex: -1, 'aria-hidden': 'true' }, icon('drag'));
  const pane = h('div', { class: 'pane' }, scroll, above, below, grip);
  const notes = h('div', { class: 'stack notes' });
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  const lineBox = () => {
    const w = view.spans[cur];
    const box = w.getClientRects()[0] || w.getBoundingClientRect();
    return { centre: box.top + box.height / 2 - pane.getBoundingClientRect().top, line: store.profile.size * store.profile.spacing };
  };
  function drawRuler() {
    const on = store.profile.ruler;
    document.body.classList.toggle('ruler-on', on);
    above.hidden = below.hidden = grip.hidden = !on;
    if (!on || !pane.clientHeight) return;
    const { centre, line } = lineBox();
    const band = line * store.profile.rulerLines;
    const r = rulerLayout(pane.clientHeight, manual ?? centre + (band - line) / 2, band);
    above.style.height = r.above + 'px';
    below.style.height = r.below + 'px';
    grip.style.top = (r.top + r.bottom) / 2 + 'px';
  }
  function setWord(i, { follow = true } = {}) {
    view.spans[cur]?.classList.remove('now');
    cur = i;
    manual = null;
    view.spans[cur].classList.add('now');
    if (follow) {
      const { centre } = lineBox();
      const target = scrollTarget(centre + scroll.scrollTop, scroll.clientHeight, scroll.scrollHeight);
      if (Math.abs(target - scroll.scrollTop) > 4) scroll.scrollTo({ top: target, behavior: smooth });
    }
    drawRuler();
  }

  const playIcon = () => playBtn.replaceChildren(icon(narrator.playing ? 'pause' : 'play'));
  const narrator = new Narrator({
    onWord: setWord,
    onState: (on) => { document.body.classList.toggle('playing', on); playBtn.setAttribute('aria-label', t(on ? 'pause' : 'play')); playBtn.title = t(on ? 'pause' : 'play'); playIcon(); },
    onEnd: () => { toast(t('finished'), { label: t('readAgain'), run: () => { setWord(0); play(); } }); setWord(0); },
    onVoiceFail: () => toast(t('voiceFail')),
  });
  const play = () => narrator.play(doc, cur, { lang: page.lang, rate: store.profile.rate, voice: voiceFor(page.lang).voice });
  const toggle = () => (narrator.playing ? narrator.stop() : play());
  const jump = (i) => { const on = narrator.playing; if (on) narrator.stop(); setWord(clamp(i, 0, doc.words.length - 1)); if (on) play(); };
  const jumpSentence = (by) => {
    const s = doc.words[cur].sentence;
    // "Back" first returns to the start of this sentence, then to the one before.
    const to = by < 0 && cur > doc.sentences[s].first + 1 ? s : clamp(s + by, 0, doc.sentences.length - 1);
    jump(doc.sentences[to].first);
  };
  const moveRuler = (by) => {
    const { centre, line } = lineBox();
    const at = (manual ?? centre) + by * line;
    if (at < line || at > pane.clientHeight - line) { scroll.scrollBy({ top: by * line, behavior: 'auto' }); manual = clamp(at, line / 2, pane.clientHeight - line / 2); } else manual = at;
    drawRuler();
  };

  const playBtn = iconBtn(t('play'), 'play', toggle);
  playBtn.classList.add('playbtn');
  const speeds = [0.6, 0.75, 0.9, 1, 1.25];
  const speedText = () => store.profile.rate + '×';
  const speedBtn = h('button', { type: 'button', class: 'pill', 'aria-label': `${t('setRate')}: ${speedText()}`, text: speedText(), on: { click: () => {
    store.setProfile({ rate: speeds.find((s) => s > store.profile.rate + 0.001) ?? speeds[0] });
    speedBtn.textContent = speedText(); speedBtn.setAttribute('aria-label', `${t('setRate')}: ${speedText()}`);
    if (narrator.playing) play();
  } } });
  const rulerBtn = iconBtn(t('ruler'), 'ruler', () => { store.setProfile({ ruler: !store.profile.ruler }); rulerBtn.setAttribute('aria-pressed', store.profile.ruler); drawRuler(); }, { 'aria-pressed': String(store.profile.ruler) });

  const drawNotes = () => notes.replaceChildren(...[voiceNote(page.lang, drawNotes), unsure.length && h('div', { class: 'note' }, h('p', { text: t('unsure') }))].filter(Boolean));

  function wordCard(i) {
    narrator.stop();
    setWord(i, { follow: false });
    const word = doc.words[i].text;
    const bare = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}\p{M}]+$/gu, '') || word;
    const parts = aksharas(bare);
    const { voice } = voiceFor(page.lang);
    const photo = photos.get(page.id);
    const source = photo?.words[i];
    let crop = null;
    if (source?.box) {
      const { x0, y0, x1, y1 } = source.box;
      const pad = Math.round((y1 - y0) * 0.35);
      const sx = Math.max(0, x0 - pad), sy = Math.max(0, y0 - pad);
      const w = Math.min(photo.canvas.width - sx, x1 - x0 + 2 * pad), hh = Math.min(photo.canvas.height - sy, y1 - y0 + 2 * pad);
      crop = h('canvas', { class: 'crop', width: w, height: hh, role: 'img', 'aria-label': t('wordPhoto') });
      crop.getContext('2d').drawImage(photo.canvas, sx, sy, w, hh, 0, 0, w, hh);
    }
    const fix = saved && h('form', { class: 'stack', on: { submit: (e) => {
      e.preventDefault();
      const value = field.value.trim().replace(/\s+/g, ' ');
      if (value && value !== word) {
        const count = value.split(' ').length;
        page.text = replaceWord(page.text, i, value);
        page.unsure = unsure = shiftIndexes(unsure, i, count);
        if (photo) photo.words.splice(i, 1, ...value.split(' ').map((text) => ({ ...source, text })));
      } else page.unsure = unsure = unsure.filter((n) => n !== i);
      store.savePage(page);
      doc = parseText(page.text);
      view = pageView(doc, page.lang, unsure);
      scroll.replaceChildren(view.el);
      setWord(i, { follow: false });
      drawNotes();
      d.close();
    } } }, h('label', { htmlFor: 'fix-word', class: 'vh', text: t('wordFix') }));
    const field = h('input', { type: 'text', id: 'fix-word', lang: page.lang, value: word, autocomplete: 'off', spellcheck: false });
    fix && fix.append(field, h('button', { type: 'submit', class: 'pill dark', text: t('wordSave') }));
    const d = openDialog(h('div', { class: 'stack' },
      h('div', { class: 'row' }, h('p', { class: 'bigword', lang: page.lang, text: bare }), iconBtn(t('close'), 'close', () => d.close(), { style: 'background:var(--ground)' })),
      parts.length > 1 && h('div', { class: 'stack' }, h('h2', { text: t('wordParts') }), h('ul', { class: 'parts', lang: page.lang }, parts.map((x) => h('li', { text: x })))),
      crop && h('div', { class: 'stack' }, h('h2', { text: t('wordPhoto') }), crop),
      h('div', { class: 'wrap' }, voice && btn('pill lime', t('wordHear'), 'speaker', () => say(bare, page.lang, Math.min(0.75, store.profile.rate), voice)), btn('pill dark', t('wordFrom'), 'play', () => { d.close(); setWord(i); play(); })),
      saved && h('details', { open: unsure.includes(i) }, h('summary', { style: 'min-height:3rem;display:flex;align-items:center;font-weight:600;cursor:pointer', text: t('wordFix') }), fix)));
    d.setAttribute('aria-label', bare);
    d.addEventListener('close', () => scroll.focus({ preventScroll: true }));
  }

  scroll.addEventListener('click', (e) => { const w = e.target.closest('.w'); if (w) wordCard(Number(w.dataset.i)); });
  scroll.addEventListener('scroll', drawRuler, { passive: true });
  scroll.addEventListener('keydown', (e) => {
    const act = { ArrowRight: () => jump(cur + 1), ArrowLeft: () => jump(cur - 1), ' ': toggle, Enter: () => wordCard(cur), ArrowDown: store.profile.ruler ? () => moveRuler(1) : null, ArrowUp: store.profile.ruler ? () => moveRuler(-1) : null }[e.key];
    if (act && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); act(); }
  });
  grip.addEventListener('pointerdown', (e) => {
    grip.setPointerCapture(e.pointerId);
    const move = (ev) => { manual = clamp(ev.clientY - pane.getBoundingClientRect().top, 0, pane.clientHeight); drawRuler(); };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('lostpointercapture', () => grip.removeEventListener('pointermove', move), { once: true });
  });

  show('reading', [
    h('div', { class: 'bar' }, iconBtn(t('back'), 'back', () => go('#home')), h('h1', { lang: page.lang, text: page.title }), iconBtn(t('look'), 'look', () => go('#settings'))),
    notes, pane,
    h('div', { class: 'dock', role: 'group', 'aria-label': t('navRead') }, rulerBtn, iconBtn(t('prevSentence'), 'back', () => jumpSentence(-1)), playBtn, iconBtn(t('nextSentence'), 'next', () => jumpSentence(1)), speedBtn),
  ], { title: page.title });
  document.body.classList.add('reading');
  drawNotes();
  voicesReady.then(() => { if (scroll.isConnected) drawNotes(); });
  setWord(cur);
  document.fonts?.ready.then(() => scroll.isConnected && setWord(cur));
  const watch = new ResizeObserver(drawRuler);
  watch.observe(pane);
  const hide = () => { if (document.hidden) narrator.stop(); };
  document.addEventListener('visibilitychange', hide);
  cleanup = () => {
    narrator.stop();
    watch.disconnect();
    document.removeEventListener('visibilitychange', hide);
    if (saved && store.pages().some((p) => p.id === page.id)) { page.at = cur; store.savePage(page); }
  };
}

// ---------- write ----------

let spellerPromise;
const getSpeller = () => (spellerPromise ??= Promise.all([fetch('data/words-en.txt').then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }), import('../data/hinglish.js')])
  .then(([words, { HINGLISH, EVERYDAY }]) => new Speller(words.trim().split(/\s+/), HINGLISH, EVERYDAY)).catch((e) => { spellerPromise = null; throw e; }));

function writeScreen() {
  let issues = [];
  let timer;
  const box = h('textarea', { id: 'write-box', rows: 6, value: store.draft(), placeholder: t('writePlaceholder'), spellcheck: false, autocomplete: 'off', on: { input: () => { store.setDraft(box.value); clearTimeout(timer); timer = setTimeout(check, 450); buttons(); } } });
  const spoken = h('div', { class: 'spoken', hidden: true });
  const results = h('div', { class: 'stack' });
  const count = h('p', { role: 'status', class: 'vh' });
  const langNow = () => detectLanguage(box.value, 'en');

  let spans = [];
  const narrator = new Narrator({
    onWord: (i) => { spans.forEach((s, n) => s.classList.toggle('now', n === i)); spans[i]?.scrollIntoView({ block: 'nearest' }); },
    onState: (on) => { spoken.hidden = !on; box.hidden = on; listen.replaceChildren(icon(on ? 'close' : 'speaker'), h('span', { text: t(on ? 'writeStop' : 'writeListen') })); },
    onVoiceFail: () => toast(t('voiceFail')),
  });
  const listen = btn('pill lime', t('writeListen'), 'speaker', () => {
    if (narrator.playing) return narrator.stop();
    const lang = langNow();
    const doc = parseText(box.value);
    if (!doc.words.length) return;
    const view = pageView(doc, lang);
    spans = view.spans;
    spoken.replaceChildren(view.el);
    const { voice } = voiceFor(lang);
    if (!voice) notes.replaceChildren(voiceNote(lang, () => notes.replaceChildren()));
    narrator.play(doc, 0, { lang, rate: store.profile.rate, voice });
  });
  const copy = btn('pill', t('writeCopy'), 'copy', async () => { try { await navigator.clipboard.writeText(box.value); toast(t('copied')); } catch { toast(t('copyFail')); } });
  const share = navigator.share && btn('pill', t('writeShare'), 'share', () => navigator.share({ text: box.value }).catch(() => {}));
  const notes = h('div');
  const buttons = () => { for (const b of [listen, copy, share]) if (b) b.disabled = !box.value.trim(); };
  const sayWord = (word) => { const { voice } = voiceFor('en'); if (!say(word, 'en', 0.8, voice)) notes.replaceChildren(voiceNote('en', () => notes.replaceChildren()) ?? ''); };

  async function check() {
    const text = box.value;
    if (!text.trim()) { issues = []; draw(); return; }
    const speller = await getSpeller();
    if (text !== box.value || !box.isConnected) return;
    const personal = store.personal();
    const confused = findConfusions(text).filter((c) => !personal.includes(`${c.word.toLowerCase()}>${c.suggestions[0].toLowerCase()}`));
    issues = [...confused, ...findMisspellings(text, speller, { hinglish: store.profile.hinglish, personal })].sort((a, b) => a.start - b.start);
    draw();
  }
  const fix = (issue, choice) => { box.value = applyFix(box.value, issue, choice); store.setDraft(box.value); check().then(() => (results.querySelector('.use') || box).focus()); };

  function draw() {
    const text = box.value.trim();
    count.textContent = issues.length === 1 ? t('writeCountOne') : issues.length ? t('writeCount', { n: issues.length }) : '';
    if (!issues.length) {
      results.replaceChildren(h('p', { class: 'quiet', text: !text ? t('writeEmpty') : /[A-Za-z]/.test(text) ? t('writeClean') : t('indicNote') }),
        ...(text ? [] : [btn('pill', t('writeExample'), 'write', () => { box.value = WRITE_EXAMPLE; box.dispatchEvent(new Event('input')); })]));
      return;
    }
    results.replaceChildren(h('h2', { text: count.textContent }), ...issues.map((issue) => {
      const mixed = issue.kind === 'confusion';
      return h('section', { class: 'tile issue' },
        h('div', { class: 'row', style: 'justify-content:space-between' }, h('span', { class: 'typed', lang: 'en', text: issue.word }), iconBtn(t('hearWord', { word: issue.word }), 'speaker', () => sayWord(issue.word), { style: 'background:var(--ground)' })),
        h('p', { class: 'quiet', text: issue.suggestions.length ? t(mixed ? 'fixConfusion' : 'fixSpelling') + '?' : t('noIdea') }),
        h('div', { class: 'wrap' }, issue.suggestions.map((s, n) => h('div', { class: n ? 'guess' : 'guess best' },
          h('button', { type: 'button', class: 'use', 'aria-label': t('useWord', { word: s }), on: { click: () => fix(issue, s) } }, h('span', { lang: 'en', text: s }), MEANINGS[s.toLowerCase()] && mixed && h('small', { lang: 'en', text: MEANINGS[s.toLowerCase()] })),
          h('button', { type: 'button', class: 'hear', 'aria-label': t('hearWord', { word: s }), on: { click: () => sayWord(s) } }, icon('speaker')))),
        btn('pill', t('keepMine'), null, () => { store.addPersonal(mixed ? `${issue.word}>${issue.suggestions[0]}` : issue.word); check(); })));
    }));
  }

  show('write', h('div', { class: 'stack' }, h('h1', { text: t('writeTitle') }),
    h('div', { class: 'field' }, h('label', { htmlFor: 'write-box', text: t('writeLabel') }), box, spoken),
    h('div', { class: 'wrap' }, listen, copy, share), notes,
    h('div', { class: 'tile' }, toggleRow('hinglish', 'hinglish', null, check)),
    count, results), { nav: 'write', title: t('writeTitle') });
  buttons();
  draw();
  check().catch((e) => console.error(e));
  cleanup = () => { clearTimeout(timer); narrator.stop(); };
}

// ---------- settings ----------

function toggleRow(key, label, hint, after = () => {}) {
  const b = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(store.profile[key]), on: { click: () => { store.setProfile({ [key]: !store.profile[key] }); b.setAttribute('aria-checked', store.profile[key]); applyProfile(); after(); } } }, h('span', {}, h('span', { text: t(label) }), hint && h('small', { text: t(hint) })), h('i'));
  return b;
}
function stepper(key, label, step, format = (v) => v) {
  const [lo, hi] = LIMITS[key];
  const out = h('output', { text: format(store.profile[key]) });
  const change = (by) => { store.setProfile({ [key]: Math.round((store.profile[key] + by) * 100) / 100 }); applyProfile(); draw(); };
  const less = iconBtn(`${t(label)}: ${t('smaller')}`, 'minus', () => change(-step));
  const more = iconBtn(`${t(label)}: ${t('bigger')}`, 'plus', () => change(step));
  // aria-disabled, not disabled, so keyboard focus is not lost at the end of the range
  const draw = () => { const v = store.profile[key]; out.textContent = format(v); less.setAttribute('aria-disabled', v <= lo); more.setAttribute('aria-disabled', v >= hi); };
  draw();
  return h('div', { class: 'row', role: 'group', 'aria-label': t(label), style: 'justify-content:space-between' }, h('span', { text: t(label) }), h('div', { class: 'stepper' }, less, out, more));
}
function choices(cls, itemCls, label, options, value, pick, text, attrs = () => ({})) {
  const group = h('div', { class: cls, role: 'radiogroup', 'aria-label': label });
  const select = (v, focus) => { pick(v); for (const b of group.children) { const on = b.value === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); } };
  options.forEach((o, i) => group.append(h('button', { type: 'button', role: 'radio', class: itemCls, value: o, 'aria-checked': String(o === value), tabIndex: o === value || (!options.includes(value) && !i) ? 0 : -1, text: text(o), ...attrs(o), on: {
    click: () => select(o), keydown: (e) => { const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); select(options[(i + by + options.length) % options.length], true); } } } })));
  return group;
}
const paperChoices = () => choices('papers', 'paper', t('setPaper'), PAPERS, store.profile.paper, (v) => { store.setProfile({ paper: v }); applyProfile(); }, (v) => t('paper_' + v), (v) => ({ 'data-paper': v }));
const preview = () => { const v = pageView(parseText(t('preview')), store.profile.uiLang); v.spans[2]?.classList.add('now'); return h('div', { class: 'preview', 'aria-hidden': 'true' }, v.el); };
const percent = (v) => Math.round(v * 100) + '%';

function offlineTile() {
  const box = h('div', { class: 'stack', role: 'status' });
  const draw = async () => {
    const lang = store.profile.readLang;
    if (!('serviceWorker' in navigator) || !isSecureContext) { box.replaceChildren(h('p', { text: t('offlineInsecure') })); return; }
    const { isSavedOffline, saveOffline } = await import('./ocr.js');
    if (await isSavedOffline(lang)) { box.replaceChildren(h('p', { text: t('offlineReady', { lang: langName(lang) }) })); return; }
    const b = btn('pill dark', t('offlineGet', { lang: langName(lang), mb: lang === 'en' ? 7 : 6 }), 'down', async () => {
      try { await saveOffline(lang, (pct) => box.replaceChildren(h('p', { text: t('offlineGetting', { pct }) }))); draw(); } catch (e) { console.error(e); await draw(); box.append(h('p', { text: t('offlineFail') })); }
    });
    box.replaceChildren(b);
  };
  draw();
  return { el: h('section', { class: 'tile' }, h('h2', { text: t('offlineTitle') }), box, h('p', { class: 'quiet', text: t('privacy') })), draw };
}

function settingsScreen() {
  const offline = offlineTile();
  let sure = false;
  const wipe = btn('pill', t('deleteAll'), 'trash', () => {
    if (!sure) { sure = true; wipe.querySelector('span').textContent = t('deleteAllSure'); setTimeout(() => { sure = false; wipe.querySelector('span').textContent = t('deleteAll'); }, 5000); return; }
    store.removeAllPages(); toast(t('deleted'));
  });
  show('settings', h('div', { class: 'stack settings' }, h('h1', { text: t('settingsTitle') }), preview(),
    h('section', { class: 'tile' }, stepper('size', 'setSize', 2), stepper('spacing', 'setSpacing', 0.1), stepper('wordGap', 'setGap', 0.06, percent),
      h('div', { class: 'field' }, h('span', { class: 'label', text: t('setPaper') }), paperChoices()),
      h('div', { class: 'field' }, h('span', { class: 'label', text: t('setFont') }), choices('wrap', 'pill', t('setFont'), FONTS, store.profile.font, (v) => { store.setProfile({ font: v }); applyProfile(); }, (v) => t('font_' + v)))),
    h('section', { class: 'tile' }, toggleRow('ruler', 'setRuler'), stepper('rulerLines', 'setRulerLines', 1), stepper('dim', 'setDim', 0.1, percent)),
    h('section', { class: 'tile' }, stepper('rate', 'setRate', 0.1, (v) => v + '×'), toggleRow('onlineVoice', 'setOnline', 'setOnlineHint'), toggleRow('bigUi', 'setBig')),
    h('section', { class: 'tile' },
      h('div', { class: 'field' }, h('span', { class: 'label', text: t('setLang') }), choices('wrap', 'pill', t('setLang'), UI_LANGS, store.profile.uiLang, (v) => { store.setProfile({ uiLang: v }); applyProfile(); settingsScreen(); main.querySelector(`[role=radio][value=${v}]`)?.focus(); }, langName, (v) => ({ lang: v }))),
      h('div', { class: 'field' }, h('span', { class: 'label', text: t('setRead') }), langSelect(store.profile.readLang, (v) => { store.setProfile({ readLang: v }); offline.draw(); }, t('setRead')))),
    offline.el,
    h('div', { class: 'wrap' }, btn('pill', t('redoSetup'), null, () => go('#setup')), wipe)), { nav: 'settings', title: t('settingsTitle') });
}

// ---------- first-time setup ----------

function setupScreen(step = 0) {
  cleanup();
  cleanup = () => globalThis.speechSynthesis?.cancel();
  const total = 4;
  const p = store.profile;
  const next = () => { if (step + 1 < total) { setupScreen(step + 1); focusTitle(); } else { store.setProfile({ setupDone: true }); go('#home'); } };
  const steps = [
    () => [h('h1', { text: t('setupLang') }), choices('langs', 'pill', t('setupLang'), UI_LANGS, p.uiLang, (v) => { store.setProfile({ uiLang: v, readLang: v }); applyProfile(); setupScreen(0); main.querySelector(`[role=radio][value=${v}]`)?.focus(); }, langName, (v) => ({ lang: v })),
      h('h2', { text: t('setupReadQ') }), langSelect(p.readLang, (v) => store.setProfile({ readLang: v }), t('setupReadQ'))],
    () => [h('h1', { text: t('setupLook') }), preview(), h('section', { class: 'tile stack' }, stepper('size', 'setSize', 2), stepper('spacing', 'setSpacing', 0.1), stepper('wordGap', 'setGap', 0.06, percent))],
    () => [h('h1', { text: t('setupColour') }), preview(), paperChoices()],
    () => {
      const note = h('div');
      const lang = p.readLang;
      const sample = SAMPLES.find((s) => s.lang === lang).text.split('\n')[1].match(/^[^.।]+[.।]/)[0];
      const draw = () => note.replaceChildren(voiceNote(lang, draw) ?? btn('pill dark big', t('setupHear'), 'speaker', () => say(sample, lang, store.profile.rate, voiceFor(lang).voice)));
      voicesReady.then(draw);
      return [h('h1', { text: t('setupVoice') }), h('section', { class: 'tile' }, stepper('rate', 'setRate', 0.1, (v) => v + '×')), note, h('p', { class: 'quiet', text: t('privacy') })];
    },
  ];
  show('bare', h('div', { class: 'setup' },
    h('div', { class: 'bar' }, step > 0 && iconBtn(t('back'), 'back', () => { setupScreen(step - 1); focusTitle(); }), h('div', { class: 'dots', role: 'img', 'aria-label': t('setupStep', { n: step + 1, total }) }, steps.map((_, i) => h('i', { class: i <= step ? 'on' : '' })))),
    steps[step](), btn('pill lime big push', t(step + 1 < total ? 'next' : 'setupStart'), step + 1 < total ? 'next' : 'check', next)), { title: t('setupStep', { n: step + 1, total }) });
}

// ---------- routes ----------

let firstRoute = true;
function route() {
  cleanup();
  cleanup = () => {};
  document.querySelectorAll('dialog').forEach((d) => d.close());
  const [name, arg] = location.hash.slice(1).split('/');
  if (name === 'main') return;
  if (!store.profile.setupDone && name !== 'shared') setupScreen(0);
  else ({ paste: pasteScreen, scan: scanScreen, reader: () => readerScreen(arg), write: writeScreen, settings: settingsScreen, setup: () => setupScreen(0), shared: receiveShared }[name] || homeScreen)();
  if (!firstRoute) focusTitle();
  firstRoute = false;
}
document.getElementById('skip').addEventListener('click', (e) => { e.preventDefault(); (main.querySelector('h1, button') || main).focus(); });
addEventListener('hashchange', route);
addEventListener('unhandledrejection', (e) => console.error(e.reason));
applyProfile();
route();

if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch((e) => console.error(e));
navigator.storage?.persist?.().catch(() => {});
