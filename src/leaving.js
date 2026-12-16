// Closing movements for browsers that cannot do them in CSS, Firefox for one:
// it hides a closing dialog or menu at once, and cannot animate to height: auto.
// Where CSS can do both, nothing here runs.
import { follow, stillness } from './engine.js';

const LEAVES = 'dialog[data-r3d="panel"], .r3d-menu[popover], .r3d-pop[popover]';
const FOLDS = 'details > summary[data-r3d]';

// Calls back when the animation of that name on an element is over. Firefox says
// nothing about animations of ::details-content, hence the timer.
function over(el, name, done) {
  const speed = getComputedStyle(el).getPropertyValue('--r3d-speed').trim();
  const ms = parseFloat(speed) * (speed.endsWith('ms') ? 1 : 1000) || 0;
  follow(ms + 140);
  const end = (e) => {
    if (e && (e.target !== el || e.animationName !== name)) return;
    el.removeEventListener('animationend', end);
    clearTimeout(timer);
    done();
  };
  const timer = setTimeout(end, ms + 40);
  el.addEventListener('animationend', end);
}

function initClosing() {
  // beforetoggle comes just before the element is hidden, so it is never gone in between
  document.addEventListener('beforetoggle', (e) => {
    const el = e.target;
    if (!el.matches || !el.matches(LEAVES)) return;
    if (e.newState === 'open') return el.removeAttribute('data-r3d-leaving');
    if (stillness()) return;
    el.style.setProperty('--r3d-show', getComputedStyle(el).display);
    let shade;
    if (el.localName === 'dialog' && el.matches(':modal')) {
      shade = document.createElement('div');
      shade.className = 'r3d-shade';
      shade.style.background = getComputedStyle(el, '::backdrop').backgroundColor;
      document.body.append(shade);
    }
    el.setAttribute('data-r3d-leaving', '');
    const mine = el.leaving = {};
    queueMicrotask(() => over(el, 'r3d-leave', () => {
      if (shade) shade.remove();
      if (el.leaving !== mine) return;          // opened and closed again meanwhile
      el.removeAttribute('data-r3d-leaving');
      el.style.removeProperty('--r3d-show');
    }));
  }, true);
}

// r3d-scale shrinks out when it gets the hidden attribute
function initShrinking() {
  const watch = new MutationObserver((list) => {
    for (const { target: el } of list) {
      if (!el.matches('.r3d-scale') || stillness()) continue;
      if (!el.hidden) { el.removeAttribute('data-r3d-shrink'); continue; }
      if (el.hasAttribute('data-r3d-shrink')) continue;
      el.hidden = false;
      const show = getComputedStyle(el).display;
      el.hidden = true;
      watch.takeRecords();
      el.style.setProperty('--r3d-show', show);
      el.setAttribute('data-r3d-shrink', '');
      over(el, 'r3d-shrink', () => { el.removeAttribute('data-r3d-shrink'); el.style.removeProperty('--r3d-show'); });
    }
  });
  watch.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
}

function initFolding() {
  // The block-size that gives the content its present height, and its full one.
  // Margins collapse differently around a set height, so compare with a known one.
  const measure = (d) => {
    const now = d.offsetHeight, was = d.getAttribute('data-r3d-fold');
    const at = (state) => { d.setAttribute('data-r3d-fold', state); return d.offsetHeight; };
    const known = at('known'), full = at('auto');
    if (was) d.setAttribute('data-r3d-fold', was); else d.removeAttribute('data-r3d-fold');
    return { now: Math.max(0, 100 + now - known), full: 100 + full - known };
  };
  const starts = new WeakMap();
  const fold = (d, name, from, to) => {
    d.style.setProperty('--r3d-from', from + 'px');
    d.style.setProperty('--r3d-to', to + 'px');
    d.setAttribute('data-r3d-fold', name);
    const mine = d.folding = {};
    over(d, 'r3d-' + name, () => {
      if (d.folding !== mine) return;
      d.folding = null;
      d.removeAttribute('data-r3d-fold');
      d.style.removeProperty('--r3d-from');
      d.style.removeProperty('--r3d-to');
    });
  };
  // where a closing one starts has to be read while it is still open
  document.addEventListener('click', (e) => {
    const s = e.target.closest && e.target.closest(FOLDS);
    if (!s || stillness()) return;
    const d = s.parentElement, group = d.name ? document.querySelectorAll(`details[name="${CSS.escape(d.name)}"]`) : [];
    for (const o of new Set([d, ...group])) if (o.open || o.folding) starts.set(o, measure(o).now);
  }, true);
  new MutationObserver((list) => {
    if (stillness()) return;
    for (const { target: d } of list) {
      if (!d.matches('details:has(> summary[data-r3d])')) continue;
      if (d.matches('.r3d-reveal')) {          // rolls away by itself, if it is kept in sight
        starts.delete(d);
        if (d.open) d.removeAttribute('data-r3d-fold'); else fold(d, 'hold', 0, 0);
        continue;
      }
      const from = starts.get(d);
      starts.delete(d);
      if (d.open) fold(d, 'unfold', from || 0, measure(d).full);
      else if (from) fold(d, 'fold', from, 0);
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
}

export function initLeaving() {
  if (!CSS.supports('overlay', 'auto')) { initClosing(); initShrinking(); }
  if (!CSS.supports('interpolate-size', 'allow-keywords')) initFolding();
}
