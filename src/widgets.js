// Behaviour for the richer pieces. Everything is delegated from the document
// and writes through the native input, so HTML and React share one version.
import { mount } from './component.js';
import { configure as setDefaults } from './index.js';
import { lights, stillness, follow } from './engine.js';

export const closest = (e, sel) => (e.target && e.target.closest ? e.target.closest(sel) : null);
export const make = (tag, props = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== false) { if (k === 'text') el.textContent = v; else el.setAttribute(k, v === true ? '' : v); }
  el.append(...kids);
  return el;
};
const key = (icon, label) => make('button', { type: 'button', 'data-r3d': 'button', 'data-r3d-icon': icon, 'data-r3d-pixel': 2, 'data-r3d-material': 'steel', 'aria-label': label });
const mountAll = (root) => [root, ...root.querySelectorAll('[data-r3d]')].forEach((el) => el.hasAttribute('data-r3d') && mount(el));

// React watches the value setter on the element, so go through the prototype.
export function setValue(input, value) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set.call(input, value);
  for (const type of ['input', 'change']) input.dispatchEvent(new Event(type, { bubbles: true }));
}

function placeNear(pop, anchor) {
  const r = anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
  const up = r.bottom + 8 + h > innerHeight && r.top - h - 8 > 0;
  pop.toggleAttribute('data-above', up);
  pop.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.left)) + 'px';
  pop.style.top = (up ? r.top - h - 8 : r.bottom + 8) + 'px';
}

// One pop-up at a time, owned by an input.
let pop = null;
export const popped = () => pop && pop.input;
export function openPop(input, content, { auto = true, label, role = 'dialog' }) {
  closePop(true);
  const el = make('div', { class: 'r3d-pop', 'data-r3d': 'panel', popover: auto ? 'auto' : 'manual', role, 'aria-label': label }, content);
  (input.closest('dialog') || document.body).append(el);
  mountAll(el);
  el.showPopover();
  pop = { el, input };
  placeNear(el, input);
  el.addEventListener('toggle', (e) => { if (e.newState === 'closed') discard(el); });
  return el;
}
function discard(el) {
  if (pop && pop.el === el) pop = null;
  setTimeout(() => el.remove(), stillness() ? 0 : 400);
}
export function closePop(now) {
  if (!pop) return;
  const { el } = pop;
  pop = null;
  if (el.matches(':popover-open')) el.hidePopover();
  if (now) el.remove();
}

// ------------------------------------------------------------ date and time

const iso = (d) => `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
// "en" says nothing about regions; the reader's own en-GB says weeks start on Monday.
const lang = () => {
  const page = document.documentElement.lang, own = navigator.language || '';
  return !page || own.toLowerCase().startsWith(page.toLowerCase() + '-') ? own || undefined : page;
};
function weekStart() {
  try { const l = new Intl.Locale(lang() || navigator.language); return ((l.getWeekInfo ? l.getWeekInfo() : l.weekInfo).firstDay) % 7; } catch { return 1; }
}

function openCalendar(input) {
  const chosen = parse(input.value);
  let at = chosen || new Date();
  const lo = input.min, hi = input.max, first = weekStart();
  const closed = (input.getAttribute('data-r3d-closed') || '').split(',').filter(Boolean).map(Number);   // weekdays, 0 = Sunday
  const inside = (d) => (!lo || iso(d) >= lo) && (!hi || iso(d) <= hi);
  const allowed = (d) => inside(d) && !closed.includes(d.getDay());
  let months = false;       // false: days of a month; true: months of a year
  const title = make('button', { type: 'button', class: 'r3d-cal-title', 'aria-live': 'polite', 'aria-label': '' });
  const prev = key('left', 'Previous month'), next = key('right', 'Next month');
  const head = make('div', { class: 'r3d-cal-head' }, prev, title, next);
  const grid = make('div', { class: 'r3d-cal', role: 'grid' });
  const long = new Intl.DateTimeFormat(lang(), { dateStyle: 'full' });
  const draw = (focus) => {
    title.textContent = new Intl.DateTimeFormat(lang(), months ? { year: 'numeric' } : { month: 'long', year: 'numeric' }).format(at);
    title.setAttribute('aria-label', title.textContent + (months ? '' : ', choose a month'));
    prev.setAttribute('aria-label', months ? 'Previous year' : 'Previous month');
    next.setAttribute('aria-label', months ? 'Next year' : 'Next month');
    grid.classList.toggle('r3d-months', months);
    if (months) {
      const last = (m) => new Date(at.getFullYear(), m + 1, 0), name = new Intl.DateTimeFormat(lang(), { month: 'short' });
      grid.replaceChildren(...Array.from({ length: 4 }, (_, r) => make('div', { role: 'row' }, ...[0, 1, 2].map((c) => {
        const m = r * 3 + c;
        return make('button', { type: 'button', role: 'gridcell', 'data-month': m, text: name.format(last(m)), tabindex: m === at.getMonth() ? 0 : -1,
          'aria-selected': m === at.getMonth() ? 'true' : undefined, disabled: !!((lo && iso(last(m)) < lo) || (hi && iso(new Date(at.getFullYear(), m, 1)) > hi)) });
      }))));
      if (focus) grid.querySelector('[tabindex="0"]').focus();
      return;
    }
    const start = new Date(at.getFullYear(), at.getMonth(), 1);
    start.setDate(1 - ((start.getDay() - first + 7) % 7));
    const day = (n) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + n);
    const names = make('div', { role: 'row' }, ...Array.from({ length: 7 }, (_, i) => make('span', {
      role: 'columnheader', 'aria-label': new Intl.DateTimeFormat(lang(), { weekday: 'long' }).format(day(i)), text: new Intl.DateTimeFormat(lang(), { weekday: 'short' }).format(day(i)).slice(0, 2),
    })));
    const weeks = Array.from({ length: 6 }, (_, w) => make('div', { role: 'row' }, ...Array.from({ length: 7 }, (_, i) => {
      const d = day(w * 7 + i);
      return make('button', {
        type: 'button', role: 'gridcell', 'data-day': iso(d), text: d.getDate(), 'aria-label': long.format(d), disabled: !allowed(d),
        tabindex: iso(d) === iso(at) ? 0 : -1, 'aria-selected': chosen && iso(d) === iso(chosen) ? 'true' : undefined,
        'aria-current': iso(d) === iso(new Date()) ? 'date' : undefined, 'data-other': d.getMonth() !== at.getMonth(),
      });
    })));
    grid.replaceChildren(names, ...weeks);
    if (focus) { const b = grid.querySelector(`[data-day="${iso(at)}"]`); if (b) b.focus(); }
  };
  const month = (n) => { const d = new Date(at.getFullYear(), at.getMonth() + n + 1, 0); d.setDate(Math.min(at.getDate(), d.getDate())); at = d; };
  prev.addEventListener('click', () => { month(months ? -12 : -1); draw(); });
  next.addEventListener('click', () => { month(months ? 12 : 1); draw(); });
  title.addEventListener('click', () => { months = !months; draw(true); });
  grid.addEventListener('click', (e) => { const b = closest(e, '[data-month]'); if (b) { month(b.dataset.month - at.getMonth()); months = false; draw(true); } });
  grid.addEventListener('click', (e) => { const b = closest(e, '[data-day]'); if (b) { setValue(input, b.dataset.day); closePop(); input.focus(); } });
  grid.addEventListener('keydown', (e) => {
    if (months) {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3, PageUp: -12, PageDown: 12 }[e.key];
      if (step) { e.preventDefault(); month(step); draw(true); }
      return;
    }
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -((at.getDay() - first + 7) % 7), End: 6 - ((at.getDay() - first + 7) % 7) }[e.key];
    const before = at;
    if (by !== undefined) at = new Date(at.getFullYear(), at.getMonth(), at.getDate() + by);
    else if (e.key === 'PageUp') month(-1); else if (e.key === 'PageDown') month(1); else return;
    e.preventDefault();
    if (!inside(at)) at = before;
    draw(true);
  });
  draw();
  openPop(input, make('div', {}, head, grid), { label: 'Choose a date' });
  draw(true);
}

function openClock(input) {
  const [h = '', m = ''] = input.value.split(':');
  let hour = h, minute = m;
  const step = Math.max(1, Math.round((parseFloat(input.step) || 300) / 60));
  const name = (n) => new Intl.DateTimeFormat(lang(), { hour: 'numeric' }).format(new Date(2000, 0, 1, n));
  const column = (label, values, text, get, pick) => {
    const box = make('div', { role: 'listbox', 'aria-label': label, class: 'r3d-clock-column' });
    const draw = () => box.replaceChildren(...values.map((v) => make('button', { type: 'button', role: 'option', 'aria-selected': String(v === get()), text: text(v), tabindex: v === (get() || values[0]) ? 0 : -1, 'data-v': v })));
    box.addEventListener('click', (e) => { const b = closest(e, '[data-v]'); if (b) pick(b.dataset.v, draw); });
    box.addEventListener('keydown', (e) => {
      const all = [...box.children], i = all.indexOf(document.activeElement);
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
      if (all[to]) { e.preventDefault(); all[to].focus(); }
    });
    draw();
    return box;
  };
  const two = (n) => String(n).padStart(2, '0');
  const hours = column('Hour', Array.from({ length: 24 }, (_, i) => two(i)), (v) => name(+v), () => hour, (v, draw) => { hour = v; draw(); setValue(input, `${hour}:${minute || '00'}`); minutes.querySelector('[tabindex="0"]').focus(); });
  const minutes = column('Minute', Array.from({ length: Math.ceil(60 / step) }, (_, i) => two(i * step)), (v) => v, () => minute, (v) => { minute = v; setValue(input, `${hour || '12'}:${minute}`); closePop(); input.focus(); });
  const el = openPop(input, make('div', { class: 'r3d-clock' }, hours, minutes), { label: 'Choose a time' });
  for (const c of [minutes, hours]) { const b = c.querySelector('[aria-selected="true"]') || c.firstElementChild; b.scrollIntoView({ block: 'nearest' }); b.focus(); }
}

const PICKER = '[data-r3d="field"] > input:is([type="date"], [type="time"])';
const openPicker = (input) => { if (!input.disabled && !input.readOnly) (input.type === 'date' ? openCalendar : openClock)(input); };

function initPickers() {
  // The browser dismisses the pop-up before the click arrives, so remember.
  let wasOpen = null;
  document.addEventListener('pointerdown', () => { wasOpen = pop && pop.input; }, true);
  document.addEventListener('click', (e) => {
    const input = closest(e, PICKER);
    if (!input) return;
    e.preventDefault();
    if (wasOpen === input) { wasOpen = null; return closePop(); }
    openPicker(input);
  });
  document.addEventListener('keydown', (e) => {
    const input = closest(e, PICKER);
    if (input && (e.key === ' ' || e.key === 'F4' || (e.altKey && e.key === 'ArrowDown'))) { e.preventDefault(); openPicker(input); }
  });
}

// ------------------------------------------------------------- autocomplete

// <input list="worlds"> with a <datalist>: same markup, our own list.
let ids = 0;
function initSuggest() {
  const SUGGEST = '[data-r3d="field"] > input:is([list], [data-r3d-list])';
  const options = (input) => {
    const list = document.getElementById(input.getAttribute('data-r3d-list'));
    const q = input.value.trim().toLowerCase();
    const all = list ? [...list.querySelectorAll('option')].map((o) => ({ text: o.value || o.textContent, image: o.getAttribute('data-image') })) : [];
    const begins = (o) => o.text.toLowerCase().startsWith(q), found = all.filter((o) => o.text.toLowerCase().includes(q));
    if (input.getAttribute('data-r3d-sort') !== 'none') found.sort((a, b) => begins(b) - begins(a));
    return found.slice(0, 8);
  };
  const shut = (input) => { if (pop && pop.input === input) closePop(); input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const show = (input) => {
    const found = options(input);
    if (!found.length || (found.length === 1 && found[0].text === input.value)) return shut(input);
    const rows = found.map((v, i) => make('div', { role: 'option', id: `r3d-opt-${ids}-${i}`, 'aria-selected': 'false' }, ...(v.image ? [make('img', { src: v.image, alt: '' })] : []), v.text));
    ids++;
    if (pop && pop.input === input) pop.el.querySelector('.r3d-options').replaceChildren(...rows);
    else {
      const el = openPop(input, make('div', { class: 'r3d-options', role: 'listbox', id: `r3d-list-${ids}` }, ...rows), { auto: false, role: 'presentation' });
      el.style.minWidth = input.offsetWidth + 'px';
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); const o = closest(e, '[role="option"]'); if (o) { setValue(input, o.textContent); shut(input); } });
    }
    input.setAttribute('aria-controls', pop.el.querySelector('.r3d-options').id);
    input.setAttribute('aria-expanded', 'true');
  };
  document.addEventListener('focusin', (e) => {
    const input = closest(e, SUGGEST);
    if (!input || !input.hasAttribute('list')) return;
    input.setAttribute('data-r3d-list', input.getAttribute('list'));
    input.removeAttribute('list');            // keeps the browser's own list away
    for (const [k, v] of [['role', 'combobox'], ['aria-autocomplete', 'list'], ['aria-expanded', 'false'], ['autocomplete', 'off']]) input.setAttribute(k, v);
  });
  document.addEventListener('input', (e) => { const i = closest(e, SUGGEST); if (i && i === document.activeElement && e.isTrusted) show(i); });
  document.addEventListener('click', (e) => { const i = closest(e, SUGGEST); if (i && !(pop && pop.input === i)) show(i); });
  document.addEventListener('focusout', (e) => { const i = closest(e, SUGGEST); if (i) shut(i); });
  document.addEventListener('keydown', (e) => {
    const input = closest(e, SUGGEST);
    if (!input) return;
    const open = pop && pop.input === input;
    const all = open ? [...pop.el.querySelectorAll('[role="option"]')] : [];
    const i = all.findIndex((o) => o.getAttribute('aria-selected') === 'true');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return show(input);
      const to = (i + (e.key === 'ArrowDown' ? 1 : -1) + all.length + (i < 0 && e.key === 'ArrowUp' ? 1 : 0)) % all.length;
      all.forEach((o, n) => o.setAttribute('aria-selected', String(n === to)));
      input.setAttribute('aria-activedescendant', all[to].id);
    } else if (e.key === 'Enter' && open && i >= 0) { e.preventDefault(); e.stopPropagation(); setValue(input, all[i].textContent); shut(input); }
    else if (e.key === 'Escape' && open) { e.preventDefault(); shut(input); }
  }, true);
}

// ------------------------------------------------- chips, counters, selects

export function count(input) {
  for (const out of document.querySelectorAll(`[data-r3d-count="${CSS.escape(input.id)}"]`)) {
    const text = `${input.value.length}${input.maxLength > 0 ? ' / ' + input.maxLength : ''}`;
    if (out.textContent !== text) out.textContent = text;
  }
}

// <div class="r3d-chips" data-name="tags"> around tags and a field
function initEntry() {
  document.addEventListener('input', (e) => { if (e.target.id) count(e.target); });
  document.addEventListener('focusin', (e) => { if (e.target.id && 'value' in e.target) count(e.target); });
  document.addEventListener('keydown', (e) => {
    const box = closest(e, '.r3d-chips[data-name]');
    if (!box || e.target.localName !== 'input') return;
    const tags = box.querySelectorAll('.r3d-tag');
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const v = e.target.value.trim();
      if (!v || [...box.querySelectorAll('input[type="hidden"]')].some((h) => h.value === v)) return;
      box.insertBefore(make('span', { class: 'r3d-tag' }, v, make('button', { type: 'button', 'aria-label': `Remove ${v}`, text: '×' }), make('input', { type: 'hidden', name: box.dataset.name, value: v })), e.target.closest('[data-r3d]'));
      setValue(e.target, '');
    } else if (e.key === 'Backspace' && !e.target.value && tags.length) tags[tags.length - 1].remove();
  });
  document.addEventListener('click', (e) => {
    const b = closest(e, '.r3d-chips[data-name] .r3d-tag button');
    if (b) { const box = b.closest('.r3d-chips'); b.closest('.r3d-tag').remove(); box.querySelector('input:not([type="hidden"])').focus(); }
  });
  // a click on a multi-select toggles one option instead of replacing them all
  document.addEventListener('mousedown', (e) => {
    const o = closest(e, '[data-r3d="field"] > select[multiple] option');
    if (!o || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const s = o.closest('select'), at = s.scrollTop;
    if (s.disabled || o.disabled) return;
    o.selected = !o.selected; s.focus(); s.scrollTop = at;
    for (const type of ['input', 'change']) s.dispatchEvent(new Event(type, { bubbles: true }));
  });
}

// ------------------------------------------- lightbox, slideshow, scrollspy

export function lightbox(src, alt = '') {
  const shut = make('button', { 'data-r3d': 'button', 'data-r3d-material': 'steel', 'data-r3d-pixel': 2, text: 'Close' });
  const d = make('dialog', { 'data-r3d': 'panel', class: 'r3d-lightbox', 'aria-label': alt || 'Image' },
    make('figure', { 'data-r3d': 'panel', 'data-r3d-variant': 'inset', class: 'r3d-frame' }, make('img', { src, alt })), make('form', { method: 'dialog' }, shut));
  document.body.append(d);
  mountAll(d);
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('close', () => setTimeout(() => d.remove(), stillness() ? 0 : 400));
  d.showModal();
}

function initMedia() {
  document.addEventListener('click', (e) => {
    const z = closest(e, '.r3d-zoom');
    const img = z && z.querySelector('img');
    if (img) lightbox(z.dataset.full || img.currentSrc || img.src, img.alt);
    const hold = closest(e, '[data-r3d-pause]');
    if (hold) {
      const c = hold.closest('.r3d-carousel'), paused = c.toggleAttribute('data-paused');
      hold.setAttribute('data-r3d-icon', paused ? 'play' : 'pause');
      hold.setAttribute('aria-label', paused ? 'Play slides' : 'Pause slides');
    }
  });
  // <div class="r3d-carousel" data-r3d-auto="5000">
  setInterval(() => {
    if (document.hidden || stillness()) return;
    for (const c of document.querySelectorAll('.r3d-carousel[data-r3d-auto]:not([data-paused])')) {
      if (c.matches(':hover, :focus-within')) { c.slideAt = performance.now(); continue; }
      c.slideAt = c.slideAt || performance.now();
      if (performance.now() - c.slideAt < Number(c.dataset.r3dAuto || c.getAttribute('data-r3d-auto'))) continue;
      c.slideAt = performance.now();
      const t = c.querySelector('.r3d-track');
      if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 4) t.scrollTo({ left: 0, behavior: 'smooth' });
      else t.scrollBy({ left: t.firstElementChild.offsetWidth, behavior: 'smooth' });
    }
  }, 250);
}

// <nav data-r3d-spy> marks the link whose section is being read
function initSpy() {
  let due = 0;
  const look = () => {
    due = 0;
    for (const nav of document.querySelectorAll('[data-r3d-spy]')) {
      const links = [...nav.querySelectorAll('a[href^="#"]')].map((a) => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]).filter((p) => p[1]);
      let on = links[0];
      for (const p of links) if (p[1].getBoundingClientRect().top < innerHeight * 0.35) on = p;
      if (links.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) on = links[links.length - 1];
      for (const p of links) if (p === on) p[0].setAttribute('aria-current', 'true'); else p[0].removeAttribute('aria-current');
    }
  };
  const ask = () => { if (!due) due = requestAnimationFrame(look); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  ask();
}

// -------------------------------------------------------- spotlight, themes

/** Dim the page and shine the lamp on one element, with a note. Resolves when dismissed. */
export function spotlight(target, { title, text, button = 'Got it' } = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  return new Promise((done) => {
    if (!el) return done();
    el.scrollIntoView({ block: 'center' });
    const note = make('div', { 'data-r3d': 'panel' }, make('strong', { text: title || '' }), make('p', { text: text || '' }),
      make('form', { method: 'dialog' }, make('button', { 'data-r3d': 'button', 'data-r3d-pixel': 2, text: button })));
    const d = make('dialog', { class: 'r3d-spotlight', 'aria-label': title || 'Tip' }, note);
    document.body.append(d);
    mountAll(d);
    d.showModal();
    const lamp = lights[0], before = { anchor: lamp.options.anchor, follow: lamp.options.follow };
    lamp.set({ anchor: el, follow: false });
    const place = () => {
      const r = el.getBoundingClientRect();
      d.style.setProperty('--x', r.left + r.width / 2 + 'px'); d.style.setProperty('--y', r.top + r.height / 2 + 'px');
      d.style.setProperty('--r', Math.max(r.width, r.height) / 2 + 28 + 'px');
      const below = r.bottom + 36 + note.offsetHeight < innerHeight;
      note.style.left = Math.max(12, Math.min(innerWidth - note.offsetWidth - 12, r.left)) + 'px';
      note.style.top = (below ? r.bottom + 36 : Math.max(12, r.top - note.offsetHeight - 36)) + 'px';
      follow(200);
    };
    place();
    addEventListener('resize', place);
    d.addEventListener('close', () => { removeEventListener('resize', place); lamp.set(before); d.remove(); done(); });
  });
}

export const themes = {
  workshop: { ground: '#454a50', text: '#f0ece4', lamp: { color: '#ffe2b8', intensity: 1 }, ambient: 1 },
  night: { ground: '#1d2130', text: '#e6e8f2', lamp: { color: '#ffd09a', intensity: 1.25 }, ambient: 0.5 },
  foundry: { ground: '#4a332c', text: '#f6e8dc', lamp: { color: '#ffab66', intensity: 1.15 }, ambient: 0.8 },
  moss: { ground: '#3d4a3e', text: '#eef0e2', lamp: { color: '#fff0c0', intensity: 1 }, ambient: 1 },
  daylight: { ground: '#c9c5b8', text: '#1f1c19', lamp: { color: '#fff6e4', intensity: 1 }, ambient: 1.35, light: true },
};
/** Switch the whole page: wall, text, lamp and ambient light. Add your own to `themes`. */
export function theme(name) {
  const t = themes[name];
  if (!t) return console.warn(`[real3d] unknown theme "${name}". Valid: ${Object.keys(themes).join(', ')}.`);
  const root = document.documentElement;
  root.setAttribute('data-r3d-theme', t.light ? 'light' : 'dark');
  root.style.setProperty('--r3d-ground', t.ground);
  root.style.setProperty('--r3d-text', t.text);
  setDefaults({ ambient: t.ambient });
  lights[0].set(t.lamp);
}

export function initWidgets() { initPickers(); initSuggest(); initEntry(); initMedia(); initSpy(); }
