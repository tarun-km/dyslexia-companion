// Everything the learner makes is kept in this browser's storage and nowhere else.
import { cleanProfile } from './core/profile.js';

const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
const MAX_PAGES = 30;

export const store = {
  profile: cleanProfile(read('dc.profile', null)),
  setProfile(change) { this.profile = cleanProfile({ ...this.profile, ...change }); write('dc.profile', this.profile); return this.profile; },

  pages: () => { const p = read('dc.pages', []); return Array.isArray(p) ? p.filter((x) => x && typeof x.text === 'string') : []; },
  savePage(page) {
    let list = [page, ...this.pages().filter((p) => p.id !== page.id)].slice(0, MAX_PAGES);
    while (!write('dc.pages', list) && list.length > 1) list = list.slice(0, -1); // storage full: drop the oldest
  },
  removePage(id) { write('dc.pages', this.pages().filter((p) => p.id !== id)); },
  removeAllPages() { write('dc.pages', []); },

  personal: () => { const p = read('dc.words', []); return Array.isArray(p) ? p : []; },
  addPersonal(word) { write('dc.words', [...new Set([...this.personal(), word.toLowerCase()])].slice(-500)); },
  draft: () => read('dc.draft', ''),
  setDraft(text) { write('dc.draft', text); },
};
