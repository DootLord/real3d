// Closing movements for browsers that cannot do them in CSS, Firefox for one:
// it hides a closing dialog or menu at once, and cannot animate to height: auto.
// Where CSS can do both, nothing here runs.
import { follow, stillness } from './engine.js';

const LEAVES = 'dialog[data-r3d="panel"], .r3d-menu[popover], .r3d-pop[popover]';
const FOLDS = 'details > summary[data-r3d]';

// Resolves when the animation of that name on an element (or its ::part) is over.
function over(el, name, done) {
  const run = el.getAnimations({ subtree: true }).filter((a) => a.animationName === name && a.effect.target === el);
  follow(400);
  Promise.allSettled(run.map((a) => a.finished)).then(done);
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

function initFolding() {
  const inside = (d) => d.offsetHeight - d.querySelector(':scope > summary').offsetHeight;
  const heights = new WeakMap();
  const fold = (d, name, height) => {
    d.style.setProperty('--r3d-full', height + 'px');
    d.setAttribute('data-r3d-fold', name);
    const mine = d.folding = {};
    over(d, 'r3d-' + name, () => {
      if (d.folding !== mine) return;
      d.removeAttribute('data-r3d-fold');
      d.style.removeProperty('--r3d-full');
    });
  };
  // heights have to be read while things are still open
  document.addEventListener('click', (e) => {
    const s = e.target.closest && e.target.closest(FOLDS);
    if (!s) return;
    const d = s.parentElement;
    for (const o of d.name ? document.querySelectorAll(`details[open][name="${CSS.escape(d.name)}"]`) : [d]) if (o.open) heights.set(o, inside(o));
  }, true);
  new MutationObserver((list) => {
    if (stillness()) return;
    for (const { target: d } of list) {
      if (!d.matches('details:has(> summary[data-r3d]):not(.r3d-reveal)')) continue;
      if (d.open) { d.removeAttribute('data-r3d-fold'); fold(d, 'unfold', inside(d)); }
      else if (heights.has(d)) { fold(d, 'fold', heights.get(d)); heights.delete(d); }
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['open'] });
}

export function initLeaving() {
  if (!CSS.supports('overlay', 'auto')) initClosing();
  if (!CSS.supports('interpolate-size', 'allow-keywords')) initFolding();
}
