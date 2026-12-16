// One mounted element: reads its state from the DOM, animates, draws itself.
import { config, materials, LETTERING, TEXTURES, warn, linear, luminance } from './options.js';
import { icons, layoutLabel, rasterLabel, rasterMark } from './font.js';
import { elements, lights, flashes, mains, gpu, wake, startGpu, stillness } from './engine.js';
import { struck, shine, contact, grind, shorted, ambient, stopFx, effectNames } from './effects.js';
import { kinds } from './kinds.js';

const MARGIN = 16;                        // art pixels around the box, for shadows
const ABSENT = [-9999, -9999, 1, 1];      // where parts a component lacks are put
const OPTIONS = ['material', 'color', 'ink', 'lettering', 'textScale', 'pixel', 'shades', 'dither', 'icon', 'variant', 'on', 'shape', 'fx', 'depth'];
const LIFT = [5, 2, 5, 7, 9, 11];         // thickness of a panel at depth 1 to 5
const CYCLE = ['amber', 'ember', 'sky', 'fern'];
const FLICKER = [0, 1.5, 0.15, 0.15, 1.2, 0.4, 1.4];   // a tube catching, 45 ms a step
const attribute = (k) => 'data-r3d-' + k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const WATCHED = OPTIONS.map(attribute)
  .concat('disabled', 'aria-disabled', 'aria-pressed', 'aria-selected', 'aria-current', 'aria-invalid', 'value', 'min', 'max', 'checked', 'open');

const instances = new WeakMap();
export const get = (el) => instances.get(el);

export function writeOptions(el, options) {
  for (const k of Object.keys(options || {})) {
    if (!OPTIONS.includes(k)) { warn(`unknown option "${k}"`, OPTIONS); continue; }
    const v = options[k];
    if (v === null || v === undefined || v === '') el.removeAttribute(attribute(k));
    else el.setAttribute(attribute(k), v);
  }
}

export function mount(el, kind, options) {
  if (typeof el === 'string') el = document.querySelector(el);
  if (!(el instanceof HTMLElement)) throw new TypeError('[real3d] mount() needs an element or a selector that matches one');
  kind = kind || el.getAttribute('data-r3d');
  if (!Object.hasOwn(kinds, kind)) { warn(`unknown component "${kind}"`, Object.keys(kinds)); return null; }
  let c = instances.get(el);
  if (c && c.kind !== kind) { c.destroy(); c = null; }
  writeOptions(el, options);
  if (el.getAttribute('data-r3d') !== kind) el.setAttribute('data-r3d', kind);
  if (c) { if (options) c.refresh(); return c; }
  c = new Component(el, kind);
  instances.set(el, c);
  elements.add(c);
  startGpu();
  wake();
  return c;
}

class Component {
  constructor(el, kind) {
    this.el = el;
    this.kind = kind;
    this.def = kinds[kind];
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'r3d-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.ctx = this.canvas.getContext('2d');
    this.gpu = null;
    this.down = this.hover = this.on = false;
    this.sinkAt = this.sinkV = 0;             // press spring
    this.slideAt = null; this.slideV = 0;     // position along a track, 0..1
    this.sweep = null;                        // indeterminate progress
    this.pose = '';
    this.visible = true;

    this.abort = new AbortController();
    this.listen();
    this.resize = new ResizeObserver(() => this.measure());
    this.mutation = new MutationObserver(() => this.refresh());
    this.sight = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
      if (this.visible) this.invalidate();
    }, { rootMargin: '80px' });
    this.refresh();
    this.resize.observe(el);
    if (this.box !== el) this.resize.observe(this.box);
    if (this.def.cutout && el.parentElement) {
      this.room = new ResizeObserver(() => this.refresh());
      this.room.observe(el.parentElement);
    }
    this.sight.observe(this.canvas);
    // Panels hold arbitrary content, so only their own attributes matter.
    const deep = !this.def.surface;
    this.mutation.observe(el, { attributes: true, attributeFilter: WATCHED, childList: true, characterData: deep, subtree: deep });
  }

  listen() {
    const { el, def } = this;
    const on = (target, type, fn) => target.addEventListener(type, fn, { signal: this.abort.signal });
    // fires for changes no event reports, e.g. the radio that just lost its tick
    on(el, 'animationstart', (e) => { if (e.animationName.startsWith('r3d-')) this.refresh(); });
    for (const type of ['input', 'change']) on(el, type, () => this.refresh());
    on(document, 'reset', () => setTimeout(() => this.refresh()));
    if (def.dial) this.listenDial(on);
    if (!def.press && !def.drag) return;

    const press = (at) => {
      if (this.disabled) return;
      clearTimeout(this.timer);
      this.down = true; this.downAt = performance.now();
      this.invalidate();
      // when the key reaches the bottom
      if (def.press) setTimeout(() => struck(this, at), 45);
    };
    const release = () => {
      if (!this.down) return;
      // let a quick tap reach the bottom before it springs back
      clearTimeout(this.timer);
      this.timer = setTimeout(() => { this.down = false; this.invalidate(); }, Math.max(0, 90 - (performance.now() - this.downAt)));
    };
    on(el, 'pointerdown', (e) => { if (e.button === 0) press({ x: e.clientX, y: e.clientY }); });
    on(window, 'pointerup', release);
    on(window, 'pointercancel', release);
    on(el, 'pointerenter', (e) => { if (e.pointerType === 'mouse') { this.hover = true; this.invalidate(); if (def.press && !this.disabled) shine(this); } });
    on(el, 'pointerleave', () => { this.hover = false; if (!def.drag) release(); this.invalidate(); });
    if (def.press) {
      const enter = !def.native;              // Enter does not toggle checkboxes
      on(el, 'keydown', (e) => { if (!e.repeat && (e.key === ' ' || (enter && e.key === 'Enter'))) press(); });
      on(el, 'keyup', release);
      on(el, 'focusout', release);
    }
  }

  // Drag up or right to turn up. Keys go to the native range input.
  listenDial(on) {
    const { el } = this;
    let from = null;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    on(el, 'mousedown', (e) => e.preventDefault());     // keep the focus given below
    on(el, 'pointerdown', (e) => {
      if (e.button !== 0 || this.disabled || !this.native) return;
      this.native.focus({ focusVisible: false });
      el.setPointerCapture(e.pointerId);
      from = { x: e.clientX, y: e.clientY, slide: this.slide, value: this.native.value };
    });
    on(el, 'pointermove', (e) => {
      if (!from) return;
      const n = this.native;
      const lo = parseFloat(n.min) || 0, hi = n.max === '' ? 100 : parseFloat(n.max);
      const slide = Math.min(1, Math.max(0, from.slide + (e.clientX - from.x + from.y - e.clientY) / 160));
      const before = n.value;
      setter.call(n, lo + slide * (hi - lo));           // the browser snaps it to step
      if (n.value !== before) n.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const end = () => {
      if (from && this.native.value !== from.value) this.native.dispatchEvent(new Event('change', { bubbles: true }));
      from = null;
    };
    on(el, 'pointerup', end);
    on(el, 'pointercancel', end);
  }

  // DOM -> state. Attributes, text and the native control are the only truth.
  refresh() {
    const { el, def } = this;
    if (this.canvas.parentNode !== el) el.append(this.canvas);  // frameworks may wipe children
    this.native = def.native ? el.querySelector(def.native) : null;
    if (def.native && !this.native && !this.warned) {
      this.warned = true;
      warn(`data-r3d="${this.kind}" must contain a native <${def.native}>`);
    }
    this.box = def.whole ? el : this.native || el;

    const raw = (k) => el.getAttribute(attribute(k));
    const pick = (k, table, fallback) => {
      const v = raw(k) || config[k] || fallback;
      if (Object.hasOwn(table, v)) return v;
      warn(`unknown ${k} "${v}"`, Object.keys(table));
      return fallback;
    };
    const number = (k, lo, hi) => {
      const v = raw(k) === null ? config[k] : parseFloat(raw(k));
      return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : config[k];
    };

    const n = this.native;
    const was = { on: this.on, slide: this.slide, invalid: this.invalid };
    this.disabled = el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true' || !!(n && n.matches(':disabled'));
    this.on = raw('on') !== null ? raw('on') !== 'false'
      : n && 'checked' in n && /checkbox|radio/.test(n.type) ? n.checked
      : el.localName === 'summary' && el.parentNode ? !!el.parentNode.open
      : ['aria-pressed', 'aria-selected'].some((a) => el.getAttribute(a) === 'true') || el.getAttribute('aria-current') === 'page';
    if (def.glow && raw('on') === null) this.on = true;
    this.variant = raw('variant');
    if (n && n.indeterminate && n.type === 'checkbox') this.on = true;
    this.lift = LIFT[Math.round(parseFloat(raw('depth'))) || 0] || 5;
    if (def.surface) this.style('--r3d-lift', this.variant === 'inset' ? 5 : this.lift);
    const pair = this.kind === 'slider' && el.parentElement && el.parentElement.classList.contains('r3d-range') ? el.parentElement.querySelectorAll(':scope > [data-r3d="slider"]') : [];
    this.half = pair.length === 2 ? [...pair].indexOf(el) : null;
    this.shape = raw('shape');
    const fx = raw('fx');
    if (fx && !effectNames.includes(fx)) warn(`unknown fx "${fx}"`, effectNames);
    if (fx !== this.fx) { stopFx(this); this.fx = effectNames.includes(fx) ? fx : null; this.fxAt = 0; }

    if (n && n.localName === 'progress') {
      this.waiting = n.position < 0;
      this.slide = Math.max(0, n.position);
    } else if (n && n.type === 'range') {
      const lo = parseFloat(n.min) || 0, hi = n.max === '' ? 100 : parseFloat(n.max);
      this.slide = hi > lo ? (n.value - lo) / (hi - lo) : 0;
      const top = this.half === 0 && pair[1].querySelector('input');
      this.until = top && hi > lo ? (top.value - lo) / (hi - lo) : 1;
    } else this.slide = this.on ? 1 : 0;
    if (this.slideAt === null || def.instant) this.slideAt = this.slide;

    if (def.spin) this.waiting = true;

    // the chosen one of a set turns into a dark key with a lit label
    const picked = this.on && !this.disabled && (this.kind === 'tab' || this.kind === 'segment' || el.getAttribute('aria-current') === 'page');
    const invalid = def.skin && !!n && n.getAttribute('aria-invalid') === 'true';
    const mat = invalid ? materials.painted : picked ? materials.plastic : materials[pick('material', materials, def.material)];
    const custom = invalid ? '#d23a2c' : picked ? '#26282e' : raw('color') || config.color;
    const color = linear(custom || mat.color);
    const bright = luminance(color) > 0.2;
    const chosen = raw('ink') || config.ink || def.ink;
    // pale letters read best standing up, dark ones cut in
    const pale = chosen ? luminance(linear(chosen)) > 0.2 : !bright;
    const lettering = picked ? 'lit' : pick('lettering', LETTERING, def.lettering || (pale ? 'raised' : 'engraved'));
    const lit = lettering === 'lit';
    // on sliders and switches the ink colours the lit track, not the grip
    const ink = def.native && !def.whole && !lit ? '' : chosen || (lit ? '#ffb13b' : '');
    this.material = invalid || picked ? 'plastic' : raw('material') || config.material || def.material;
    this.invalid = invalid;
    this.look = {
      color,
      accent: custom ? color.map((v) => v * 0.5) : linear(mat.accent),
      ink: linear(ink || (bright ? '#1d1512' : '#fff1d6')),
      fill: linear(chosen || '#ffb13b'),
      surface: [mat.metal, mat.rough, mat.grain, mat.bump],
      wear: mat.wear,
      texture: TEXTURES[mat.texture] || 0,
      lettering: LETTERING[lettering],
      shades: number('shades', 3, 64),
      dither: number('dither', 0, 1),
    };
    this.pixel = number('pixel', 1, 12);
    if (def.surface) {
      // dark text on a light surface reads as cut in, light on dark as raised
      const dark = this.variant === 'inset' || !bright;
      this.style('--r3d-on-surface', dark ? '#f4efe6' : '#17120f');
      this.style('--r3d-far', dark ? 'rgb(0 0 0 / .85)' : 'rgb(255 255 255 / .6)');
      this.style('--r3d-near', dark ? 'rgb(255 255 255 / .22)' : 'rgb(0 0 0 / .35)');
    }

    let icon = (n && n.indeterminate && n.type === 'checkbox' && 'minus') || raw('icon') || (typeof def.icon === 'function' ? def.icon(this) : def.icon) || '';
    if (icon && !Object.hasOwn(icons, icon)) { warn(`unknown icon "${icon}"`, Object.keys(icons)); icon = ''; }
    this.icon = icon;
    let words = '';
    if ((!def.native || def.whole) && !def.surface) {
      for (const node of el.childNodes) if (node !== this.canvas) words += node.textContent;
      words = words.replace(/\s+/g, ' ').trim();
    }
    const scale = Math.round(number('textScale', 1, 8));
    const shown = def.dial ? this.slide.toFixed(3) : def.glow ? 'glow' : !def.showLabel || def.showLabel(this);
    // headings wrap to the width their parent offers
    const fit = {};
    if (def.cutout && el.parentElement) {
      const css = getComputedStyle(el.parentElement);
      const room = el.parentElement.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
      if (room > 0) fit.max = Math.floor(room / this.unitSize()) - def.min({ width: 0, height: 0 })[0];
      fit.align = getComputedStyle(el).textAlign === 'center' ? 'center' : 'left';
    }
    const key = [words, scale, icon, shown, fit.max, fit.align].join('\n');
    if (key !== this.labelKey) {
      this.labelKey = key; this.shown = shown;
      this.label = layoutLabel(words, scale, icon, fit);
      this.scale = this.label.scale;
      this.needLabel = true;
    }
    this.measure();
    if (this.settled) this.react(was); else this.settled = true;
  }

  // The state changed while the page was running: show it.
  react(was) {
    if (stillness() || !this.w || !this.visible) return;
    if (this.on && !was.on && !this.disabled) {
      this.flickAt = performance.now(); this.flick = 0;
      if (!this.down && this.def.material && this.kind !== 'tab') contact(this);
    }
    if (this.def.skin && this.invalid && !was.invalid) shorted(this);
    const moved = this.slide - was.slide;
    if (this.kind === 'progress' && moved > 0.001) grind(this, 1, true);
    if (this.kind === 'slider' && this.down && moved && performance.now() - (this.ground || 0) > 40) { this.ground = performance.now(); grind(this, moved, false); }
  }

  style(name, value) {
    if (this.el.style.getPropertyValue(name) !== value) this.el.style.setProperty(name, value);
  }

  // Art pixels must be a whole number of device pixels or they come out uneven.
  unitSize() {
    const dpr = window.devicePixelRatio || 1;
    return Math.max(1, Math.round(this.pixel * dpr)) / dpr;
  }

  measure() {
    const { el, box, def } = this;
    const unit = this.unitSize();
    const [minW, minH] = def.min(this.label, this.shape === 'round', this.variant === 'flat');
    this.style('--r3d-unit', unit + 'px');
    this.style('--r3d-min-w', minW * unit + 'px');
    this.style('--r3d-min-h', minH * unit + 'px');

    const bw = box.offsetWidth, bh = box.offsetHeight;
    if (!bw || !bh) { this.w = 0; return; }   // hidden; the observer calls back
    const w = Math.max(minW, Math.round(bw / unit));
    const h = Math.max(minH, Math.round(bh / unit));
    if (!this.w) this.visible = true;         // just shown: draw before the first look
    const outer = box === el;
    const left = (outer ? -el.clientLeft : box.offsetLeft) + (bw - w * unit) / 2 - MARGIN * unit;
    const top = (outer ? -el.clientTop : box.offsetTop) + (bh - h * unit) / 2 - MARGIN * unit;
    const s = this.canvas.style;
    s.left = left + 'px'; s.top = top + 'px';
    if (w !== this.w || h !== this.h || unit !== this.unit) {
      this.w = w; this.h = h; this.unit = unit;
      this.cw = w + MARGIN * 2; this.ch = h + MARGIN * 2;
      this.canvas.width = this.cw; this.canvas.height = this.ch;
      s.width = this.cw * unit + 'px'; s.height = this.ch * unit + 'px';
      this.needSize = this.needLabel = true;
    }
    this.pose = '';
    this.invalidate();
  }

  invalidate() { this.needLight = true; wake(); }

  // Springs towards what the state asks for. Returns true while moving.
  animate(dt, now) {
    if (!this.w) return false;
    const { def } = this;
    const still = stillness();
    let moving = !!this.fx && ambient(this, dt, now);
    if (this.flickAt) {
      const step = FLICKER[Math.floor((now - this.flickAt) / 45)];
      if (step === undefined) { this.flickAt = 0; this.flick = 1; } else { this.flick = step; moving = true; }
      this.needLight = true;
    }
    const spring = (at, v, goal, stiff, damp, eps) => {
      if (still) return [goal, 0];
      for (let i = 0; i < 4; i++) { v += ((goal - at) * stiff - v * damp) * (dt / 4); at += v * (dt / 4); }
      if (Math.abs(goal - at) < eps && Math.abs(v) < eps * 25) return [goal, 0];
      moving = true;
      return [at, v];
    };
    [this.sinkAt, this.sinkV] = spring(this.sinkAt, this.sinkV, def.goal ? def.goal(this) : 0, 1500, 46, 0.02);
    [this.slideAt, this.slideV] = def.instant ? [this.slide, 0] : spring(this.slideAt, this.slideV, this.slide, 700, 46, 0.002);
    this.sweep = null;
    if (this.waiting) {
      this.sweep = still ? 0.6 : (now / 1600) % 1;
      moving = moving || (!still && this.visible);
    }

    const sink = Math.max(-1, Math.round(this.sinkAt));
    const s = def.scene({
      w: this.w, h: this.h, sink, slide: Math.min(1, Math.max(0, this.slideAt)),
      sweep: this.sweep, on: this.on, icon: this.icon, variant: this.variant, shape: this.shape, lift: this.lift, half: this.half, until: this.until,
    });
    const pose = JSON.stringify(s);
    if (pose !== this.pose) {
      const outline = JSON.stringify([s.cap, s.top]);
      if (outline !== this.outline || !this.pose) this.needGeometry = true;
      this.pose = pose; this.outline = outline;
      const place = (r) => (r ? [MARGIN + r[0] + r[2] / 2, MARGIN + r[1] + r[3] / 2, r[2] / 2, r[3] / 2] : ABSENT);
      this.scene = {
        base: place(s.base), hole: place(s.hole), cap: place(s.cap),
        baseZ: s.baseZ || [3, 0.5], radii: s.radii, top: s.top || 0,
        fill: s.fill ? [MARGIN + s.fill[0], MARGIN + s.fill[1]] : [0, 0], segment: s.segment || 0,
      };
      this.capSize = s.cap ? [s.cap[2], s.cap[3]] : [1, 1];
      this.needLight = true;
    }
    return moving;
  }

  stopFx() { stopFx(this); }

  destroy() {
    stopFx(this);
    this.abort.abort();
    clearTimeout(this.timer);
    if (this.room) this.room.disconnect();
    this.resize.disconnect(); this.mutation.disconnect(); this.sight.disconnect();
    elements.delete(this); instances.delete(this.el);
    if (this.gpu && gpu.state === 'ready') {
      for (const t of [this.gpu.g0, this.gpu.g1, this.gpu.label]) gpu.gl.deleteTexture(t);
      gpu.gl.deleteFramebuffer(this.gpu.fbo);
    }
    this.canvas.remove();
    this.el.removeAttribute('data-r3d-ready');
    for (const k of ['unit', 'min-w', 'min-h', 'on-surface', 'far', 'near', 'away-x', 'away-y', 'lift']) this.el.style.removeProperty('--r3d-' + k);
  }

  // ---------------------------------------------------------------- drawing

  upload(gl) {
    if (!this.gpu) {
      const texture = () => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        return t;
      };
      this.gpu = { g0: texture(), g1: texture(), label: texture(), fbo: gl.createFramebuffer() };
      this.needSize = this.needLabel = true;
    }
    const g = this.gpu;
    if (this.needSize) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, g.fbo);
      [g.g0, g.g1].forEach((t, i) => {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.cw, this.ch, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
      });
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      this.needSize = false;
      this.needGeometry = true;
    }
    if (this.needLabel) {
      const [w, h] = this.def.flat ? [1, 1] : this.capSize;
      const texels = this.def.dial ? rasterMark(w, h, this.slide) : this.shown === 'glow' ? new Uint8Array(w * h * 2).fill(255)
        : this.def.flat || !this.shown ? new Uint8Array(w * h * 2)
        : rasterLabel(this.label, w, h);
      gl.bindTexture(gl.TEXTURE_2D, g.label);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, w, h, 0, gl.RG, gl.UNSIGNED_BYTE, texels);
      this.needLabel = false;
    }
  }

  setShape(gl, u) {
    const s = this.scene;
    gl.uniform4fv(u.uBase, s.base);
    gl.uniform4fv(u.uHole, s.hole);
    gl.uniform4fv(u.uCap, s.cap);
    gl.uniform3fv(u.uRadii, s.radii);
    gl.uniform2fv(u.uBaseZ, s.baseZ);
    gl.uniform1f(u.uTop, s.top);
    gl.uniform1f(u.uZ, Math.max(this.def.maxZ, this.def.surface ? this.lift + 1 : 0) + 1);
  }

  drawGeometry(gl, u) {
    this.upload(gl);
    if (!this.needGeometry) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.gpu.fbo);
    gl.viewport(0, 0, this.cw, this.ch);
    this.setShape(gl, u);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.needGeometry = false;
  }

  drawLight(gl, u, x, y) {
    const { cw, ch, unit, look, scene, def } = this;
    gl.viewport(x, y, cw, ch);
    gl.uniform2f(u.uOrigin, x, y);
    this.setShape(gl, u);
    [[u.uG0, this.gpu.g0], [u.uG1, this.gpu.g1], [u.uLabel, this.gpu.label]].forEach(([loc, t], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(loc, i);
    });
    gl.activeTexture(gl.TEXTURE0);

    // Lights live in the viewport; move them into this element's space.
    const rect = this.canvas.getBoundingClientRect();
    const pos = [], col = [], range = [];
    const all = flashes.length ? lights.concat(flashes) : lights;
    for (const l of all) {
      const z = l.options.height / unit;
      pos.push((l.pos[0] - rect.left) / unit, (rect.bottom - l.pos[1]) / unit + z * 0.45, z);
      col.push(...l.rgb);
      range.push(Math.max(1, l.options.range / unit));
    }
    gl.uniform1i(u.uLights, all.length);
    if (all.length) {
      gl.uniform3fv(u.uLightPos, pos);
      gl.uniform3fv(u.uLightCol, col);
      gl.uniform1fv(u.uLightRange, range);
    }
    if (lights.length && (def.surface || def.native)) this.relief(rect, lights[0]);
    const power = this.disabled ? 0.1 : def.glow ? (this.on ? 1.3 : 0) : this.down || this.on ? 1.7 : this.hover ? 1.25 : 1;
    const flick = this.flick === undefined ? 1 : this.flick;
    gl.uniform2fv(u.uCapSize, def.flat ? [1, 1] : this.capSize);
    gl.uniform1f(u.uAmbient, config.ambient * (0.15 + 0.85 * mains.level));
    gl.uniform1f(u.uShades, look.shades);
    gl.uniform1f(u.uDither, look.dither);
    gl.uniform1f(u.uDisabled, this.disabled ? 1 : 0);
    gl.uniform1f(u.uPower, def.native && !def.press ? Math.min(power, 1.2) : power * flick);
    gl.uniform1f(u.uGlow, def.glow && this.on ? 1 : 0);
    gl.uniform1f(u.uDome, def.flat || def.cutout ? 0 : 1);
    gl.uniform1i(u.uCutout, def.cutout ? 1 : 0);
    gl.uniform1i(u.uWall, this.scale);
    gl.uniform2f(u.uLines, Math.floor((this.capSize[1] - this.label.height) / 2), this.label.pitch);
    gl.uniform1i(u.uSkin, def.skin ? 1 : 0);
    gl.uniform2fv(u.uFill, scene.fill);
    gl.uniform1f(u.uSegment, scene.segment);
    gl.uniform3fv(u.uColor, look.color);
    gl.uniform3fv(u.uAccent, look.accent);
    gl.uniform3fv(u.uInk, this.variant === 'cycle' ? linear(CYCLE[Math.floor(performance.now() / 1600) % 4]) : look.ink);
    gl.uniform3fv(u.uLit, look.fill);
    gl.uniform4fv(u.uSurface, look.surface);
    gl.uniform1f(u.uWear, look.wear);
    gl.uniform1i(u.uTexture, look.texture);
    gl.uniform1i(u.uText, look.lettering);
    gl.uniform1f(u.uTextDepth, this.def.cutout ? 1 + this.scale * 1.5 : 1 + this.scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.needLight = false;
  }

  // Ordinary text can't be ray-marched, but it can lean away from the lamp:
  // the stylesheet turns these two numbers into its shadow and highlight.
  relief(rect, lamp) {
    const dx = rect.left + rect.width / 2 - lamp.pos[0], dy = rect.top + rect.height / 2 - lamp.pos[1];
    const d = Math.hypot(dx, dy) + lamp.options.height * 0.6;
    const host = this.el.closest('.r3d-labelled') || this.el;
    const x = Math.round((dx / d) * 2.4) + 'px', y = Math.round((dy / d) * 2.4) + 'px';
    if (host === this.reliefHost && x === this.reliefX && y === this.reliefY) return;
    this.reliefHost = host; this.reliefX = x; this.reliefY = y;
    host.style.setProperty('--r3d-away-x', x);
    host.style.setProperty('--r3d-away-y', y);
  }

  present(atlas, x, y) {
    const { cw, ch, el } = this;
    this.ctx.clearRect(0, 0, cw, ch);
    this.ctx.drawImage(atlas, x, y, cw, ch, 0, 0, cw, ch);
    if (!el.hasAttribute('data-r3d-ready')) el.setAttribute('data-r3d-ready', '');
  }
}
