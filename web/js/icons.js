// Simple line icons drawn for this project. Decorative: the button text or aria-label carries the meaning.
const P = {
  back: 'M14.5 5.5 8 12l6.5 6.5', next: 'M9.5 5.5 16 12l-6.5 6.5', up: 'M5.5 14.5 12 8l6.5 6.5', down: 'M5.5 9.5 12 16l6.5-6.5',
  close: 'M6 6l12 12M18 6 6 18', check: 'M5 12.5l4.5 4.5L19 7.5', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  camera: 'M4 8.5h3.2L9 6h6l1.8 2.5H20v10H4zM12 16.2a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', photo: 'M4 5h16v14H4zM4 16l4.5-4.5 4 4 2.5-2.5 5 5M15.5 9.5h.01',
  paste: 'M9 4.5h6v3H9zM9 6H6v14h12V6h-3M9 12h6M9 15.5h4', read: 'M12 7c-2-1.6-4.6-2-8-2v13c3.4 0 6 .4 8 2 2-1.6 4.6-2 8-2V5c-3.4 0-6 .4-8 2zM12 7v13',
  write: 'M5 19l1-4L16.5 4.5l3 3L9 18zM14 7l3 3', settings: 'M5 7h7M16 7h3M5 12h3M12 12h7M5 17h8M17 17h2M14 5v4M10 10v4M15 15v4',
  play: 'M8 5.5v13l10.5-6.5z', pause: 'M8.5 6v12M15.5 6v12', speaker: 'M5 10v4h3l4 3.5v-11L8 10zM15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10',
  trash: 'M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5', ruler: 'M3 9.5h18v5H3zM7 9.5V12M11 9.5V12M15 9.5V12M7 5.5h10M7 18.5h7',
  drag: 'M8 9.5 12 5.5l4 4M8 14.5l4 4 4-4M12 6v12',
  look: 'M4 18 8.5 7 13 18M5.6 14.2h5.8M15 18l2.5-6 2.5 6M15.8 16h3.4', copy: 'M9 9h10v11H9zM15 9V4H5v11h4', share: 'M12 15V4M8 8l4-4 4 4M6 12v8h12v-8',
};
const FILLED = new Set(['play']);

export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', FILLED.has(name) ? 'icon filled' : 'icon');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', P[name]);
  svg.append(path);
  return svg;
}
