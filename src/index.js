// Public API. Importing this has no side effects (safe on a server);
// the page is first touched by start() or mount().
import { config, materials, TEXTURES, warn } from './options.js';
import { icons } from './font.js';
import { Light, addLight as pushLight, lights, pointer, elements, wake, follow, stillness } from './engine.js';
import { mount as mountElement, get } from './component.js';
import { kinds } from './kinds.js';
import { initEffects } from './effects.js';
import { initLeaving } from './leaving.js';
import { initParts, adopt } from './site.js';
import { initWidgets, theme as setTheme, spotlight as shine, count } from './widgets.js';

export const version = '0.5.0';

let ready = false, scanning = false, lamp = null;

// The lamp that follows the pointer. Exists as soon as anything is mounted.
export const light = {
  set(options) { init(); lamp.set(options); return light; },
  get options() { return lamp ? lamp.options : null; },
};

function init() {
  if (ready) return;
  ready = true;
  lamp = pushLight({ follow: true });

  const track = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true; wake(); };
  addEventListener('pointermove', track, { passive: true });
  addEventListener('pointerdown', track, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.inside = false; wake(); });
  addEventListener('scroll', () => wake(true), { passive: true, capture: true });
  addEventListener('resize', () => { for (const c of elements) c.measure(); wake(true); });
  stillness();
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => wake(true));
  initTips();
  initMenus();
  initSteppers();
  initSite();
  initLeaving();
  initWidgets();
  initEffects();
  initParts();
  // the lamps must keep up with anything CSS moves
  const moves = /^(translate|transform|scale|margin-top|block-size|height)$/;
  document.addEventListener('transitionrun', (e) => { if (moves.test(e.propertyName)) follow(600); });
  document.addEventListener('animationstart', (e) => { if (/^r3d-(toast|rise|pop|sheet|appear)/.test(e.animationName)) follow(400); });

  new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) if (n.nodeType === 1 && n.isConnected) adopt(n);
    if (scanning) {
      for (const r of records) {
        if (r.type === 'attributes') {
          const c = get(r.target);
          if (r.target.hasAttribute('data-r3d') && !r.target.closest('[data-r3d-ignore]')) mountElement(r.target);
          else if (c) c.destroy();
        } else {
          for (const n of r.addedNodes) if (n.nodeType === 1 && n.isConnected) scan(n);
        }
      }
    }
    for (const c of elements) if (!c.el.isConnected) c.destroy();
    wake(true);   // the layout may have shifted under the lights
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-r3d'] });
}

/** Turn one element into a component. Frameworks use this; plain pages use start(). */
export function mount(el, kind, options) { init(); return mountElement(el, kind, options); }

/** Remove the rendering and leave the plain element behind. */
export function unmount(el) { const c = get(el); if (c) c.destroy(); }

/** Re-read an element after changing something no event reports, e.g. `slider.value = 5`. */
export function refresh(el) { const c = get(el) || get(el.closest('[data-r3d]')); if (c) c.refresh(); }

export function scan(node = document) {
  init();
  const wanted = (el) => !el.closest('[data-r3d-ignore]');
  if (node.matches && node.matches('[data-r3d]') && wanted(node)) mountElement(node);
  node.querySelectorAll('[data-r3d]').forEach((el) => wanted(el) && mountElement(el));
  node.querySelectorAll('[data-r3d-count]').forEach((out) => { const i = document.getElementById(out.getAttribute('data-r3d-count')); if (i) count(i); });
}

/** Mount every [data-r3d] element, now and in future, and run tab lists. */
export function start() {
  if (scanning) return;
  scanning = true;
  scan();
  document.addEventListener('click', (e) => {
    const tab = e.target.closest && e.target.closest('[role="tablist"] > [data-r3d="tab"]');
    if (tab && !tab.hasAttribute('href')) selectTab(tab);
  });
  document.addEventListener('keydown', (e) => {
    const tab = e.target.closest && e.target.closest('[role="tablist"] > [data-r3d="tab"]');
    const next = tab && neighbourTab(tab, e.key);
    if (next) { e.preventDefault(); next.focus(); selectTab(next); }
  });
}

/** The tab that an arrow / Home / End key moves to, if any. */
export function neighbourTab(tab, key) {
  const tabs = [...tab.parentNode.children].filter((t) => t.getAttribute('role') === 'tab' && !t.disabled);
  const i = tabs.indexOf(tab), n = tabs.length;
  const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[key];
  return to === undefined ? null : tabs[to];
}

function selectTab(tab) {
  for (const t of tab.parentNode.children) {
    if (t.getAttribute('role') !== 'tab') continue;
    const chosen = t === tab;
    t.setAttribute('aria-selected', chosen);
    t.tabIndex = chosen ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    const panes = panel && panel.parentElement.matches('.r3d-panes') ? panel.parentElement : null;
    if (panes) {
      // side by side: slide there, and leave the others for swiping
      const left = panel.offsetLeft - panes.firstElementChild.offsetLeft;
      if (chosen && Math.abs(panes.scrollLeft - left) > panes.clientWidth / 2) panes.scrollTo({ left, behavior: stillness() ? 'auto' : 'smooth' });
    } else if (panel) panel.hidden = !chosen;
  }
  tab.dispatchEvent(new Event('change', { bubbles: true }));
}

// ----------------------------------------------------------------- settings

export function configure(options) {
  for (const k of Object.keys(options)) {
    if (!(k in config)) { warn(`unknown setting "${k}"`, Object.keys(config)); continue; }
    config[k] = options[k];
  }
  for (const c of elements) c.refresh();
}

export function defineMaterial(name, spec) {
  const base = materials.plastic;
  for (const k of Object.keys(spec)) if (!(k in base)) warn(`unknown material field "${k}"`, Object.keys(base));
  if (spec.texture && !Object.hasOwn(TEXTURES, spec.texture)) warn(`unknown texture "${spec.texture}"`, Object.keys(TEXTURES));
  materials[name] = { ...base, ...spec, accent: spec.accent || spec.color || base.accent };
  for (const c of elements) c.refresh();
}

/** rows: up to 7 strings, '#' = filled. */
export function defineIcon(name, rows) {
  icons[name] = rows;
  for (const c of elements) c.refresh();
}

export function addLight(options) { init(); return pushLight(options); }

export const names = {
  get components() { return Object.keys(kinds); },
  get materials() { return Object.keys(materials); },
  get icons() { return Object.keys(icons); },
};

// ----------------------------------------------------------- toasts and tips

// Popovers sit in the top layer, above open dialogs.
function raise(el) {
  if (!el.showPopover) return;
  el.popover = 'manual';
  if (el.matches(':popover-open')) el.hidePopover();
  el.showPopover();
}

let shelf;
export function toast(message, { material, color, duration = 4000, action, onClose } = {}) {
  init();
  if (!shelf || !shelf.isConnected) {
    shelf = document.createElement('div');
    shelf.className = 'r3d-toasts';
    shelf.setAttribute('role', 'status');
    document.body.append(shelf);
  }
  const el = document.createElement('div');
  el.append(message);          // text, or an element of your own
  if (action) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = action.label;
    for (const [k, v] of [['data-r3d', 'button'], ['data-r3d-pixel', 2], ['data-r3d-material', 'steel']]) b.setAttribute(k, v);
    b.addEventListener('click', () => { if (action.onClick) action.onClick(); });
    el.className = 'r3d-toast-action';
    el.append(b);
  }
  shelf.append(el);
  raise(shelf);
  mountElement(el, 'panel', { material, color });
  el.querySelectorAll('[data-r3d]').forEach((x) => mountElement(x));
  const close = () => {
    clearTimeout(timer);
    if (el.hasAttribute('data-leaving')) return;
    el.setAttribute('data-leaving', '');
    if (onClose) onClose();
    setTimeout(() => { el.remove(); if (!shelf.children.length) shelf.remove(); }, stillness() ? 0 : 200);
  };
  const timer = duration ? setTimeout(close, duration) : 0;
  el.addEventListener('click', close);
  el.addEventListener('r3d-close', close);
  return close;
}
/** Close every toast. */
export function clearToasts() { if (shelf) for (const el of [...shelf.children]) el.dispatchEvent(new CustomEvent('r3d-close')); }

// ------------------------------------------------------- menus and steppers

// Menus are native popovers: the browser opens them, closes them on Escape or
// an outside click, and returns focus. This adds placement and arrow keys.
function initMenus() {
  const items = (menu) => [...menu.querySelectorAll('[role^="menuitem"]:not(:disabled, [aria-disabled="true"])')];
  const opener = (menu) => document.querySelector(`[popovertarget="${CSS.escape(menu.id)}"]`);
  const place = (menu) => {
    const by = opener(menu);
    if (!by) return;
    const r = by.getBoundingClientRect(), m = menu.getBoundingClientRect();
    const below = r.bottom + 8, above = r.top - m.height - 8;
    menu.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - m.width - 8, r.left)) + 'px';
    const up = below + m.height > innerHeight && above > 0;
    menu.style.top = (up ? above : below) + 'px';
    menu.toggleAttribute('data-above', up);
  };
  document.addEventListener('toggle', (e) => {
    const menu = e.target;
    if (!menu.matches || !menu.matches('.r3d-menu') || e.newState !== 'open') return;
    place(menu);
    const first = items(menu)[0];
    if (first) first.focus();
  }, true);
  const keepUp = () => document.querySelectorAll('.r3d-menu:popover-open').forEach(place);
  addEventListener('scroll', keepUp, { passive: true, capture: true });
  addEventListener('resize', keepUp);
  document.addEventListener('click', (e) => {
    const item = e.target.closest && e.target.closest('.r3d-menu [role^="menuitem"]');
    if (item && item.getAttribute('aria-disabled') !== 'true') item.closest('.r3d-menu').hidePopover();
  });
  document.addEventListener('keydown', (e) => {
    const menu = e.target.closest && e.target.closest('.r3d-menu');
    if (!menu) return;
    if (e.key === 'Tab') return menu.hidePopover();
    const all = items(menu), i = all.indexOf(document.activeElement), n = all.length;
    let to = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined && e.key.length === 1 && e.key !== ' ') {
      const hit = [...all.slice(i + 1), ...all.slice(0, i + 1)].find((x) => x.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
      if (hit) to = all.indexOf(hit);
    }
    if (to === undefined || !n) return;
    e.preventDefault();
    all[to].focus();
  });
}

// The navbar's menu button on narrow screens, and carousel arrows.
function initSite() {
  const within = (e, sel) => (e.target.closest ? e.target.closest(sel) : null);
  const setNav = (bar, open) => {
    bar.toggleAttribute('data-open', open);
    const t = bar.querySelector('.r3d-nav-toggle');
    if (t) t.setAttribute('aria-expanded', open);
  };
  document.addEventListener('click', (e) => {
    const toggle = within(e, '.r3d-nav-toggle');
    if (toggle) { const bar = toggle.closest('.r3d-navbar'); setNav(bar, !bar.hasAttribute('data-open')); return; }
    const link = within(e, '.r3d-navbar[data-open] .r3d-nav a');
    if (link) setNav(link.closest('.r3d-navbar'), false);
    const arrow = within(e, '[data-r3d-scroll]');
    const track = arrow && arrow.closest('.r3d-carousel').querySelector('.r3d-track');
    if (track && track.firstElementChild) {
      const stride = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
      track.scrollBy({ left: stride * Number(arrow.getAttribute('data-r3d-scroll')), behavior: stillness() ? 'auto' : 'smooth' });
    }
  });
  document.addEventListener('keydown', (e) => {
    const bar = e.key === 'Escape' && within(e, '.r3d-navbar[data-open]');
    if (bar) { setNav(bar, false); bar.querySelector('.r3d-nav-toggle').focus(); }
  });
}

// <button data-r3d-step="-1"> beside a number input, inside .r3d-stepper
function initSteppers() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.r3d-stepper [data-r3d-step]');
    const input = b && b.closest('.r3d-stepper').querySelector('input');
    if (!input || input.disabled || input.readOnly) return;
    const before = input.value;
    if (Number(b.getAttribute('data-r3d-step')) > 0) input.stepUp(); else input.stepDown();
    if (input.value === before) return;
    for (const type of ['input', 'change']) input.dispatchEvent(new Event(type, { bubbles: true }));
  });
}

function initTips() {
  let tip, owner, timer;
  const hide = () => {
    clearTimeout(timer);
    if (owner) owner.removeAttribute('aria-describedby');
    owner = null;
    if (tip) { tip.remove(); tip = null; }
  };
  const show = (el) => {
    hide();
    owner = el;
    tip = document.createElement('div');
    tip.id = 'r3d-tip'; tip.className = 'r3d-tip';
    tip.setAttribute('role', 'tooltip');
    // "#id" copies the content of a <template>; anything else is the text
    const from = /^#/.test(el.getAttribute('data-r3d-tip')) && document.querySelector(el.getAttribute('data-r3d-tip'));
    if (from && from.content) tip.append(from.content.cloneNode(true)); else tip.textContent = el.getAttribute('data-r3d-tip');
    document.body.append(tip);
    raise(tip);
    mountElement(tip, 'panel', { pixel: 2 });
    tip.querySelectorAll('[data-r3d]').forEach((x) => mountElement(x));
    el.setAttribute('aria-describedby', tip.id);
    const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
    const side = el.getAttribute('data-r3d-tip-side');
    if (side === 'left' || side === 'right') {
      const x = side === 'left' ? r.left - t.width - 12 : r.right + 12;
      if (x > 8 && x + t.width < document.documentElement.clientWidth - 8) {
        tip.style.left = x + 'px'; tip.style.top = Math.max(8, r.top + (r.height - t.height) / 2) + 'px';
        return;
      }
    }
    const above = side === 'bottom' && r.bottom + 10 + t.height < innerHeight ? 0 : r.top - t.height - 10;
    tip.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - t.width - 8, r.left + (r.width - t.width) / 2)) + 'px';
    tip.style.top = (above > 8 ? above : r.bottom + 10) + 'px';
  };
  const owning = (e) => (e.target.closest ? e.target.closest('[data-r3d-tip]') : null);
  document.addEventListener('pointerover', (e) => {
    const el = owning(e);
    if (el === owner || e.pointerType === 'touch') return;
    if (el) { clearTimeout(timer); timer = setTimeout(() => show(el), 350); } else hide();
  });
  document.addEventListener('focusin', (e) => { const el = owning(e); if (el && e.target.matches(':focus-visible')) show(el); });
  document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', hide);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}

export function theme(name) { init(); setTheme(name); }
export function spotlight(target, options) { init(); return shine(target, options); }
export { themes, lightbox, count } from './widgets.js';
export { palette } from './options.js';
export { burst, jolt, wave, powerUp } from './effects.js';
export { Light, lights };
