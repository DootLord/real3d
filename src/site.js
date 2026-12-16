// Behaviour for lists of options, carousels, floating menus and touch.
// Delegated from the document like widgets.js, so React needs nothing extra.
import { closest, make, openPop, closePop, popped } from './widgets.js';
import { refresh } from './index.js';
import { stillness, follow } from './engine.js';
import { burst } from './effects.js';

// ------------------------------------------------------------------ select

// <select> keeps its value, its form and its arrow keys; only the open list is
// ours. Touch screens keep the system's own list, which suits fingers better.
const SELECT = '[data-r3d="field"]:not([data-r3d-native]) > select:not([multiple])';

// A row for an option, with its data-image in front.
function optionRow(o, props) {
  const row = make('div', { role: 'option', ...props });
  const image = o.getAttribute('data-image');
  if (image) row.append(make('img', { src: image, alt: '' }));
  row.append(o.label || o.textContent);
  return row;
}

function openSelect(select) {
  const rows = [], list = make('div', { class: 'r3d-options', role: 'listbox', 'aria-label': 'Options' });
  const add = (o, into) => {
    if (o.hidden) return;
    const row = optionRow(o, { tabindex: -1, 'aria-selected': String(o.selected), 'aria-disabled': o.disabled || (o.parentNode.localName === 'optgroup' && o.parentNode.disabled) ? 'true' : undefined });
    row.option = o;
    rows.push(row); into.append(row);
  };
  for (const node of select.children) {
    if (node.localName === 'option') add(node, list);
    else if (node.localName === 'optgroup') {
      const group = make('div', { role: 'group', 'aria-label': node.label }, make('strong', { text: node.label, 'aria-hidden': 'true' }));
      for (const o of node.children) add(o, group);
      list.append(group);
    }
  }
  const el = openPop(select, list, { role: 'presentation' });
  el.style.minWidth = select.offsetWidth + 'px';
  const choose = (row) => {
    if (!row || row.getAttribute('aria-disabled')) return;
    const changed = !row.option.selected;
    row.option.selected = true;
    closePop();
    select.focus();
    if (changed) for (const type of ['input', 'change']) select.dispatchEvent(new Event(type, { bubbles: true }));
  };
  list.addEventListener('click', (e) => choose(closest(e, '[role="option"]')));
  let typed = '', timer;
  list.addEventListener('keydown', (e) => {
    const free = rows.filter((r) => !r.getAttribute('aria-disabled')), i = free.indexOf(document.activeElement);
    let to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: free.length - 1, PageDown: Math.min(i + 8, free.length - 1), PageUp: Math.max(i - 8, 0) }[e.key];
    if (e.key === 'Enter' || (e.key === ' ' && !typed)) { e.preventDefault(); return choose(document.activeElement); }
    if (e.key === 'Tab') { closePop(); return select.focus(); }
    if (to === undefined && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      clearTimeout(timer); timer = setTimeout(() => { typed = ''; }, 700);
      typed += e.key.toLowerCase();
      const hit = free.findIndex((r) => r.textContent.trim().toLowerCase().startsWith(typed));
      if (hit >= 0) to = hit;
    }
    if (free[to]) { e.preventDefault(); free[to].focus(); }
  });
  (rows.find((r) => r.option.selected) || rows[0] || list).focus();
}

function initSelect() {
  let touch = false, wasOpen = null;
  document.addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch'; wasOpen = popped(); }, true);
  document.addEventListener('mousedown', (e) => {
    const s = closest(e, SELECT);
    if (s && !touch && e.button === 0) { e.preventDefault(); s.focus(); }       // keeps the browser's list shut
  });
  document.addEventListener('click', (e) => {
    const s = closest(e, SELECT);
    if (!s || touch || s.disabled) return;
    if (wasOpen === s) { wasOpen = null; return closePop(); }
    openSelect(s);
  });
  document.addEventListener('keydown', (e) => {
    const s = closest(e, SELECT);
    if (s && !s.disabled && (e.key === ' ' || e.key === 'Enter' || e.key === 'F4' || (e.altKey && e.key === 'ArrowDown'))) { e.preventDefault(); openSelect(s); }
  });
}

// ------------------------------------------------------------ range, dials

// .r3d-range holds two sliders, lower first. They push no further than each other.
function initRange() {
  let met = null;
  document.addEventListener('input', (e) => {
    const box = closest(e, '.r3d-range');
    if (!box || e.target.type !== 'range') return;
    const [lo, hi] = box.querySelectorAll('input[type="range"]');
    if (!hi) return;
    const v = +e.target.value;
    if (met !== null) {            // both thumbs were on one spot: the way you drag decides which moves
      lo.value = Math.min(v, met); hi.value = Math.max(v, met);
    } else if (+lo.value > +hi.value) { if (e.target === lo) lo.value = hi.value; else hi.value = lo.value; }
    refresh(lo); refresh(hi);
  }, true);
  const start = (e) => {
    const box = closest(e, '.r3d-range'), [lo, hi] = box ? box.querySelectorAll('input[type="range"]') : [];
    met = hi && lo.value === hi.value ? +lo.value : null;
  };
  document.addEventListener('pointerdown', start, true);
  document.addEventListener('keydown', () => { met = null; }, true);
  // a press on the bare track brings the nearer thumb there, and it can then be dragged on
  document.addEventListener('pointerdown', (e) => {
    const box = e.target.matches && e.target.matches('.r3d-range') ? e.target : null;
    const both = box ? [...box.querySelectorAll('input[type="range"]')] : [];
    if (!both[1] || both[0].disabled || e.button) return;
    const r = box.getBoundingClientRect(), min = +(both[0].min || 0), max = +(both[0].max || 100);
    const thumb = parseFloat(getComputedStyle(both[0], '::-webkit-slider-thumb').width) || 0, size = thumb < r.width / 2 ? thumb : 0;
    const flip = getComputedStyle(box).direction === 'rtl';
    const value = (x) => { const f = Math.min(1, Math.max(0, (x - r.left - size / 2) / (r.width - size))); return min + (flip ? 1 - f : f) * (max - min); };
    const v = value(e.clientX), [a, b] = both.map((n) => Math.abs(+n.value - v));
    const on = a === b ? both[v > +both[0].value ? 1 : 0] : both[a < b ? 0 : 1], from = on.value;
    const move = (x) => { const was = on.value; on.value = value(x); if (on.value !== was) on.dispatchEvent(new Event('input', { bubbles: true })); };
    met = null;
    e.preventDefault();
    on.focus({ preventScroll: true });
    move(e.clientX);
    box.setPointerCapture(e.pointerId);
    const drag = (m) => move(m.clientX);
    box.addEventListener('pointermove', drag);
    box.addEventListener('lostpointercapture', () => {
      box.removeEventListener('pointermove', drag);
      if (on.value !== from) on.dispatchEvent(new Event('change', { bubbles: true }));
    }, { once: true });
  });
}

// .r3d-dial: a main button and a group of smaller ones, or a whole toolbar
function initDials() {
  const set = (dial, open) => {
    if (dial.hasAttribute('data-open') === open) return;
    dial.toggleAttribute('data-open', open);
    dial.querySelector('[aria-expanded]').setAttribute('aria-expanded', open);
    follow(500);
    if (open) burst(dial.querySelector('[aria-expanded]'), { count: 10, speed: 0.8 });
  };
  document.addEventListener('click', (e) => {
    const on = closest(e, '.r3d-dial'), main = closest(e, '.r3d-dial > [aria-expanded]');
    for (const d of document.querySelectorAll('.r3d-dial[data-open]')) if (d !== on) set(d, false);
    if (main) set(on, e.pointerType === 'mouse' && on.hasAttribute('data-hover') ? true : !on.hasAttribute('data-open'));
    else if (on && closest(e, 'button, a')) set(on, false);
  });
  document.addEventListener('pointerover', (e) => { const d = closest(e, '.r3d-dial[data-hover]'); if (d && e.pointerType === 'mouse') set(d, true); });
  document.addEventListener('pointerout', (e) => { const d = closest(e, '.r3d-dial[data-hover]'); if (d && e.pointerType === 'mouse' && !d.contains(e.relatedTarget)) set(d, false); });
  document.addEventListener('keydown', (e) => {
    const d = closest(e, '.r3d-dial[data-open]');
    if (d && e.key === 'Escape') { set(d, false); d.querySelector('[aria-expanded]').focus(); }
  });
  // a menu that opens under the pointer: data-r3d-hover on its button
  document.addEventListener('pointerover', (e) => {
    const b = closest(e, '[data-r3d-hover][popovertarget]');
    const menu = b && e.pointerType === 'mouse' && document.getElementById(b.getAttribute('popovertarget'));
    if (menu && !menu.matches(':popover-open')) menu.showPopover();
  });
}

// --------------------------------------------------------------- coverflow

// <div class="r3d-coverflow"> around a .r3d-ring list: items stand in a ring
// that turns. Position, size and brightness move in steps, like sprites.
const rings = new WeakMap();
function ring(el) {
  if (rings.has(el)) return rings.get(el);
  const list = el.querySelector('.r3d-ring');
  if (!list || !list.children.length) return null;
  const s = { at: 0, to: 0, frame: 0 };
  rings.set(el, s);
  const items = () => [...list.children];
  const place = () => {
    const all = items(), n = all.length, w = Math.min(el.clientWidth * 0.4, 460);
    all.forEach((it, i) => {
      const a = ((i - s.at) / n) * Math.PI * 2, near = (Math.cos(a) + 1) / 2;
      const size = Math.round((0.42 + near * 0.58) * 24) / 24;
      it.style.transform = `translate(-50%, 0) translate(${Math.round((Math.sin(a) * w) / 3) * 3}px, ${Math.round(((near - 1) * 70) / 3) * 3}px) scale(${size})`;
      it.style.zIndex = Math.round(near * 100);
      it.style.filter = near > 0.97 ? '' : `brightness(${0.35 + Math.round(near * 8) / 8 * 0.65})`;
      const front = i === (((Math.round(s.to) % n) + n) % n);
      it.toggleAttribute('data-front', front);
      it.inert = !front;
    });
  };
  const run = () => {
    const d = s.to - s.at;
    s.at = stillness() || Math.abs(d) < 0.004 ? s.to : s.at + d * 0.16;
    place();
    follow(80);
    s.frame = s.at === s.to ? 0 : requestAnimationFrame(run);
  };
  s.go = (to, now) => {
    s.to = to;
    if (now) s.at = to;
    if (!s.frame) s.frame = requestAnimationFrame(run);
  };
  s.turn = (by) => { s.go(Math.round(s.to) + by); const n = items().length; el.dispatchEvent(new CustomEvent('r3d-change', { bubbles: true, detail: ((Math.round(s.to) % n) + n) % n })); };
  s.items = items;
  let from = null;
  el.addEventListener('pointerdown', (e) => { if (e.button === 0 && !closest(e, 'button, a, input')) from = { x: e.clientX, to: s.to }; });
  addEventListener('pointermove', (e) => { if (from) { s.moved = Math.abs(e.clientX - from.x) > 6; s.go(from.to - (e.clientX - from.x) / Math.max(120, el.clientWidth * 0.3), true); } });
  const drop = () => { if (from) { from = null; s.turn(0); } };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  new ResizeObserver(place).observe(el);
  new MutationObserver(place).observe(list, { childList: true });
  // inert items take no clicks, so find the one under the pointer by place
  el.addEventListener('click', (e) => {
    if (s.moved) { s.moved = false; return; }
    if (closest(e, '[data-front], button, a')) return;
    const r = el.getBoundingClientRect();
    s.turn(e.clientX < r.left + r.width / 2 ? -1 : 1);
  });
  place();
  return s;
}

function initRings() {
  document.addEventListener('click', (e) => {
    const b = closest(e, '.r3d-coverflow [data-r3d-turn]');
    const s = b && ring(b.closest('.r3d-coverflow'));
    if (s) s.turn(Number(b.getAttribute('data-r3d-turn')));
  });
  document.addEventListener('keydown', (e) => {
    const el = closest(e, '.r3d-coverflow'), by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (el && by && e.target === el) { e.preventDefault(); ring(el).turn(by); }
  });
}

// ------------------------------------------------------------ slide dots

// <div data-r3d-dots></div> inside a .r3d-carousel: one mark for each slide
function dots(box) {
  const carousel = box.closest('.r3d-carousel'), track = carousel && carousel.querySelector('.r3d-track');
  if (!track || box.tracked === track) return;
  box.tracked = track;
  const draw = () => {
    const n = track.children.length, gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const stride = track.firstElementChild ? track.firstElementChild.offsetWidth + gap : 1, at = Math.min(n - 1, Math.round(track.scrollLeft / stride));
    if (box.children.length !== n) box.replaceChildren(...Array.from({ length: n }, (_, i) => make('button', { type: 'button', 'aria-label': `Slide ${i + 1}` })));
    [...box.children].forEach((b, i) => (i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  };
  box.classList.add('r3d-dots');
  box.addEventListener('click', (e) => {
    const i = [...box.children].indexOf(e.target);
    if (i >= 0) track.scrollTo({ left: track.children[i].offsetLeft - track.children[0].offsetLeft, behavior: stillness() ? 'auto' : 'smooth' });
  });
  track.addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(draw).observe(track);
}

// --------------------------------------------------------- swipeable panes

// .r3d-panes holds the tab panels side by side; scrolling picks the tab.
function initPanes() {
  let timer;
  document.addEventListener('scroll', (e) => {
    const panes = e.target;
    if (!panes.classList || !panes.classList.contains('r3d-panes')) return;
    follow(60);
    clearTimeout(timer);
    timer = setTimeout(() => {
      const pane = panes.children[Math.round(panes.scrollLeft / panes.clientWidth)];
      const tab = pane && document.getElementById(pane.getAttribute('aria-labelledby'));
      if (tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
    }, 120);
  }, { capture: true, passive: true });
}

// ------------------------------------------------------------------- touch

// Throw things away sideways: toasts, rows with data-r3d-swipe, open drawers.
// Rows announce it with a cancelable "r3d-dismiss" event and are then removed.
function initSwipe() {
  let s = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || closest(e, 'input, select, textarea, button:not([role]), [data-r3d="slider"], [data-r3d="knob"]')) return;
    const el = closest(e, '.r3d-toasts > div, [data-r3d-swipe]') || (e.pointerType === 'touch' && closest(e, 'dialog.r3d-drawer'));
    if (el) s = { el, x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId, on: false };
  });
  document.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    let dx = e.clientX - s.x;
    if (!s.on) {
      if (Math.abs(e.clientY - s.y) > 12) { s = null; return; }
      if (Math.abs(dx) < 10) return;
      s.on = true;
      s.el.style.transition = 'none'; s.el.style.userSelect = 'none';
    }
    if (s.el.matches('.r3d-drawer')) dx = s.el.dataset.side === 'left' ? Math.min(0, dx) : Math.max(0, dx);
    s.dx = dx;
    s.el.style.translate = `${Math.round(dx / 3) * 3}px 0`;
    if (!s.el.matches('.r3d-drawer')) s.el.style.opacity = Math.max(0.2, 1 - Math.round((Math.abs(dx) / s.el.offsetWidth) * 6) / 6);
    follow(60);
  });
  const end = (e) => {
    if (!s || e.pointerId !== s.id) return;
    const { el, on, dx = 0, at } = s;
    s = null;
    if (!on) return;
    const fast = Math.abs(dx) / (performance.now() - at) > 0.6;
    const gone = e.type === 'pointerup' && (Math.abs(dx) > el.offsetWidth * 0.4 || (fast && Math.abs(dx) > 40));
    const still = (c) => { c.stopPropagation(); c.preventDefault(); };     // the drag was not a click
    addEventListener('click', still, true);
    setTimeout(() => removeEventListener('click', still, true), 40);
    const reset = () => { for (const k of ['translate', 'opacity', 'transition', 'user-select']) el.style.removeProperty(k); follow(300); };
    if (!gone) return reset();
    if (el.matches('.r3d-drawer')) { reset(); el.close(); return; }
    if (el.matches('.r3d-toasts > div')) { el.dispatchEvent(new CustomEvent('r3d-close')); return; }
    if (!el.dispatchEvent(new CustomEvent('r3d-dismiss', { bubbles: true, cancelable: true }))) return reset();
    burst(el, { kind: 'dust', count: 10 });
    const h = el.offsetHeight;
    const shut = el.animate([{ height: h + 'px' }, { height: '0px' }], { duration: stillness() ? 0 : 180, easing: 'steps(6)' });
    el.style.overflow = 'hidden'; el.style.padding = '0';
    shut.onfinish = () => el.remove();
  };
  document.addEventListener('dragstart', (e) => { if (closest(e, '[data-r3d-swipe], .r3d-coverflow')) e.preventDefault(); });
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);

  // a finger drawn in from the edge opens dialog.r3d-drawer[data-r3d-edge]
  let edge = null;
  document.addEventListener('touchstart', (e) => {
    const x = e.touches[0].clientX, side = x < 28 ? 'left' : x > innerWidth - 28 ? 'right' : '';
    edge = side && !document.querySelector('dialog:modal') ? { x, side } : null;
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!edge || Math.abs(e.touches[0].clientX - edge.x) < 48) return;
    const { side } = edge;
    edge = null;
    const d = [...document.querySelectorAll('dialog.r3d-drawer[data-r3d-edge]')].find((x) => (x.dataset.side || 'right') === side);
    if (d && !d.open && d.dispatchEvent(new CustomEvent('r3d-edge', { cancelable: true }))) d.showModal();
  }, { passive: true });
}

// ---------------------------------------------------------------- dismiss

// data-r3d-close on any button removes the alert, tag or card it is in.
function initClose() {
  document.addEventListener('click', (e) => {
    const b = closest(e, '[data-r3d-close]');
    const el = b && b.closest(b.getAttribute('data-r3d-close') || '[data-r3d="panel"], .r3d-tag');
    if (!el) return;
    if (el.localName === 'dialog') return el.close();
    if (el.dispatchEvent(new CustomEvent('r3d-dismiss', { bubbles: true, cancelable: true }))) { burst(el, { kind: 'dust' }); el.remove(); }
  });
}

/** Things that need setting up when they appear. */
export function adopt(node) {
  const each = (sel, fn) => { if (node.matches && node.matches(sel)) fn(node); if (node.querySelectorAll) node.querySelectorAll(sel).forEach(fn); };
  each('.r3d-coverflow', ring);
  each('[data-r3d-dots]', dots);
}

export function initParts() { initSelect(); initRange(); initDials(); initRings(); initPanes(); initSwipe(); initClose(); adopt(document); }
