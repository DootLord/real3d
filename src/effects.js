// Sparks, embers, dust, smoke, glints and fire. Particles are art pixels on one
// canvas above the page. Hot ones carry a real light, so whatever they fly past
// is lit by them, and they bounce off the tops of components.
import { config, linear, warn } from './options.js';
import { elements, flashes, hooks, mains, wake, follow, stillness, MAX_FLASHES } from './engine.js';

const HOT = ['#fffbe6', '#ffe890', '#ffc23e', '#ff8a1e', '#e2491a', '#8a2415'];
const FIRE = ['', '#3a0d0a', '#6b1a0c', '#a82d0e', '#dd5412', '#ff8a1e', '#ffbf3a', '#ffe67e', '#fff8dc'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const LIMIT = 420;                     // particles at once
const rnd = (a, b) => a + Math.random() * (b - a);
const css = (c, k = 1) => 'rgb(' + c.map((v) => Math.round(255 * Math.min(1, Math.max(0, v * k)) ** (1 / 2.2))).join(' ') + ')';
const ramp = (color) => { const c = linear(color); return ['#ffffff', css(c.map((v) => v * 0.5 + 0.5)), css(c), css(c), css(c, 0.45), css(c, 0.15)]; };

// g: gravity, drag: share of speed lost per second, life: seconds, speed: CSS px/s
const KINDS = {
  sparks: { count: 18, g: 1500, drag: 0.5, life: [0.35, 0.95], speed: [160, 620], spread: 1.1, angle: -Math.PI / 2, ramp: HOT, trail: true, bounce: 0.42, light: 1 },
  embers: { count: 12, g: -90, drag: 0.9, life: [0.8, 2.2], speed: [20, 90], spread: 0.9, angle: -Math.PI / 2, ramp: HOT.slice(1), sway: 60, light: 0.5 },
  chips: { count: 10, g: 1300, drag: 0.6, life: [0.3, 0.7], speed: [90, 330], spread: 1.1, angle: -Math.PI / 2, bounce: 0.3, ramp: ['#b7b1a4', '#8f8c84', '#6b6862', '#4b4945'] },
  dust: { count: 16, g: -24, drag: 4, life: [0.25, 0.7], speed: [40, 190], spread: 0.5, angle: 0, size: 2, ramp: ['#c9c1b2', '#a29b8e', '#7b766d', '#5c5954'] },
  smoke: { count: 10, g: -70, drag: 1.6, life: [0.7, 1.7], speed: [8, 40], spread: 1, angle: -Math.PI / 2, size: 3, sway: 30, dither: true, ramp: ['#8d8a86', '#73716e', '#5b5a59', '#4a4a4b'] },
  glint: { count: 1, g: 0, drag: 0, life: [0.32, 0.32], speed: [0, 0], spread: 0, angle: 0, star: true, ramp: ['#ffffff'] },
};
export const effectNames = ['sparks', 'embers', 'smoke', 'fire'];

let layer = null, ctx = null, px = 3, covered = '', glowArt = null;
const live = [], bursts = new Set(), waves = [];

function glow() {
  if (glowArt) return glowArt;
  const R = 30;
  glowArt = document.createElement('canvas');
  glowArt.width = glowArt.height = R * 2;
  const c = glowArt.getContext('2d');
  for (let y = 0; y < R * 2; y++) for (let x = 0; x < R * 2; x++) {
    const v = Math.max(0, 1 - Math.hypot(x - R + 0.5, y - R + 0.5) / R) ** 1.8 * 5;
    const step = Math.floor(v + (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16);
    if (step > 0) { c.fillStyle = `rgb(255 168 84 / ${step * 0.075})`; c.fillRect(x, y, 1, 1); }
  }
  return glowArt;
}

// The canvas lives in the top layer and has to be re-raised above newer dialogs.
function stage() {
  const top = document.querySelectorAll('dialog[open], [popover]:popover-open:not(.r3d-fx)').length + '';
  if (!layer || !layer.isConnected) {
    layer = document.createElement('canvas');
    layer.className = 'r3d-fx';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    ctx = layer.getContext('2d');
    covered = null;
  }
  if (covered !== top) {
    covered = top;
    if (layer.showPopover) { layer.popover = 'manual'; if (layer.matches(':popover-open')) layer.hidePopover(); layer.showPopover(); }
  }
  px = config.pixel;
  const w = Math.ceil(innerWidth / px), h = Math.ceil(innerHeight / px);
  if (layer.width !== w || layer.height !== h) {
    layer.width = w; layer.height = h;
    layer.style.width = w * px + 'px'; layer.style.height = h * px + 'px';
  }
}

// Tops of the components a spark could land on.
function ledges(skip) {
  const modal = [...document.querySelectorAll('dialog:modal')].pop();
  const out = [{ l: -1e5, r: 1e5, y: innerHeight }];
  for (const c of elements) {
    if (!c.visible || !c.w || c.el === skip || (modal && !modal.contains(c.el))) continue;
    const r = c.box.getBoundingClientRect();
    if (r.width > 20 && r.bottom > 0 && r.top < innerHeight) out.push({ l: r.left, r: r.right, y: r.top + 2 });
  }
  return out;
}

const off = (el) => !!(el && el.closest && el.closest('[data-r3d-effects="off"]'));

/** Throw particles from an element, a selector or a point {x, y} in the viewport. */
export function burst(target, { kind = 'sparks', count, color, angle, spread, speed = 1, light, from = 'middle' } = {}) {
  const k = KINDS[kind];
  if (!k) return warn(`unknown effect "${kind}"`, Object.keys(KINDS));
  const el = typeof target === 'string' ? document.querySelector(target) : target instanceof Element ? target : null;
  if ((!el && !(target && 'x' in target)) || stillness() || document.hidden || !(config.effects > 0) || off(el)) return;
  const r = el ? el.getBoundingClientRect() : { left: target.x, right: target.x, top: target.y, bottom: target.y };
  if (r.bottom < -40 || r.top > innerHeight + 40) return;
  const y = from === 'top' ? [r.top, r.top] : from === 'bottom' ? [r.bottom, r.bottom] : [(r.top + r.bottom) / 2, (r.top + r.bottom) / 2];
  const wide = from !== 'middle';
  stage();
  const n = Math.min(LIMIT - live.length, Math.round((count || k.count) * config.effects));
  const b = { left: n, light: null, seat: k.bounce ? ledges(el) : null };
  const tint = color ? ramp(color) : k.ramp;
  const a0 = angle === undefined ? k.angle : (angle * Math.PI) / 180, s0 = spread === undefined ? k.spread : (spread * Math.PI) / 360;
  for (let i = 0; i < n; i++) {
    const a = a0 + rnd(-s0, s0), v = rnd(...k.speed) * speed;
    const life = rnd(...k.life), x = wide ? rnd(r.left + 4, r.right - 4) : (r.left + r.right) / 2;
    live.push({ k, b, x, y: y[0], vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, age: 0, tint, phase: rnd(0, 6.3), hops: 0 });
  }
  const bright = light === undefined ? k.light || 0 : Number(light);
  if (bright && n > 0 && flashes.length < MAX_FLASHES) {
    b.light = { pos: [(r.left + r.right) / 2, y[0]], gain: 0, peak: bright, hue: linear(color || '#ffae52'), options: { height: 30, range: 120 }, get rgb() { return this.hue.map((c) => c * 5 * this.gain); } };
    flashes.push(b.light);
  }
  if (n > 0) bursts.add(b);
  wake();
}

hooks.push(function effects(dt) {
  if (!live.length && !waves.length) return false;
  const w = layer.width, h = layer.height;
  ctx.clearRect(0, 0, w, h);
  ripple(dt);
  for (const b of bursts) { b.sx = b.sy = b.hot = 0; }

  for (let i = live.length - 1; i >= 0; i--) {
    const p = live[i], k = p.k;
    p.age += dt;
    if (p.age >= p.life) {
      live[i] = live[live.length - 1]; live.pop();
      if (--p.b.left <= 0) { bursts.delete(p.b); if (p.b.light) { flashes.splice(flashes.indexOf(p.b.light), 1); wake(true); } }
      continue;
    }
    const ox = p.x, oy = p.y, slow = Math.exp(-k.drag * dt);
    p.vx *= slow; p.vy = p.vy * slow + k.g * dt;
    p.x += (p.vx + (k.sway ? Math.sin(p.age * 5 + p.phase) * k.sway : 0)) * dt;
    p.y += p.vy * dt;
    if (p.b.seat && p.vy > 0 && k.bounce) {
      for (const s of p.b.seat) {
        if (oy > s.y || p.y < s.y || p.x < s.l || p.x > s.r) continue;
        p.y = s.y - 1; p.vy *= -k.bounce * rnd(0.6, 1.2); p.vx = p.vx * 0.7 + rnd(-40, 40);
        if (++p.hops > 4) p.age = p.life;
        break;
      }
    }
    const t = Math.min(0.999, p.age / p.life);
    const x = Math.floor(p.x / px), y = Math.floor(p.y / px);
    ctx.fillStyle = p.tint[Math.floor(t * p.tint.length)];
    if (k.star) {
      const n = [1, 2, 4, 3, 2, 1][Math.floor(t * 6)];
      ctx.fillRect(x - n, y, n * 2 + 1, 1); ctx.fillRect(x, y - n, 1, n * 2 + 1);
    } else if (k.dither) {
      // a soft ball that swells and thins out
      const n = 3 + Math.floor(t * 5);
      for (let a = -n; a <= n; a++) for (let c = -n; c <= n; c++) {
        const solid = (1 - (a * a + c * c) / (n * n + 1)) * (1 - t) * 1.3;
        if (solid * 16 > BAYER[((y + c) & 3) * 4 + ((x + a) & 3)] + 0.5) ctx.fillRect(x + a, y + c, 1, 1);
      }
    } else {
      const n = k.size ? (t < 0.5 ? k.size : 1) : 1;
      if (k.trail) {
        // a streak back along the way it came, longer the faster it goes
        const back = Math.min(5, Math.hypot(p.vx, p.vy) / 110);
        const m = Math.hypot(p.vx, p.vy) || 1;
        const head = ctx.fillStyle;
        ctx.fillStyle = p.tint[Math.min(p.tint.length - 1, Math.floor(t * p.tint.length) + 2)];
        for (let a = Math.floor(back); a > 0; a--) ctx.fillRect(Math.floor(x - (p.vx / m) * a), Math.floor(y - (p.vy / m) * a), 1, 1);
        ctx.fillStyle = head;
      }
      ctx.fillRect(x, y, n, n);
    }
    const heat = (1 - t) ** 1.5;
    p.b.sx += p.x * heat; p.b.sy += p.y * heat; p.b.hot += heat;
  }

  for (const b of bursts) {
    if (!b.light || !b.hot) continue;
    b.light.pos = [b.sx / b.hot, b.sy / b.hot];
    b.light.gain = b.light.peak * Math.min(1, b.hot / 5) * rnd(0.75, 1.1);
    ctx.globalAlpha = Math.min(1, b.light.gain);
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(glow(), Math.round(b.light.pos[0] / px) - 30, Math.round(b.light.pos[1] / px) - 30);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }
  if (!live.length && !waves.length) { layer.remove(); layer = null; return false; }
  return true;
});

/** A ring of light spreading from a point, kept inside the element. */
export function wave(el, at, color) {
  if (stillness() || !(config.effects > 0) || off(el)) return;
  stage();
  const r = el.getBoundingClientRect(), p = at || { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const hue = linear(color || '#ffd08a');
  const w = { el, dx: p.x - r.left, dy: p.y - r.top, t: 0, reach: Math.hypot(Math.max(p.x - r.left, r.right - p.x), Math.max(p.y - r.top, r.bottom - p.y)), ink: css(hue), light: null,
    round: el.getAttribute('data-r3d-shape') === 'round' || getComputedStyle(el).borderRadius === '50%' };
  if (flashes.length < MAX_FLASHES) {
    w.light = { pos: [p.x, p.y], gain: 1, options: { height: 40, range: 90 }, get rgb() { return hue.map((c) => c * 4 * this.gain); } };
    flashes.push(w.light);
  }
  waves.push(w);
  wake();
}
function ripple(dt) {
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.t += dt / 0.55;
    if (w.t >= 1 || !w.el.isConnected) {
      waves.splice(i, 1);
      if (w.light) { flashes.splice(flashes.indexOf(w.light), 1); wake(true); }
      continue;
    }
    if (w.light) w.light.gain = 1 - w.t;
    const r = w.el.getBoundingClientRect(), x0 = Math.ceil(r.left / px), y0 = Math.ceil(r.top / px), x1 = Math.floor(r.right / px), y1 = Math.floor(r.bottom / px);
    const cx = (r.left + w.dx) / px, cy = (r.top + w.dy) / px, R = (w.reach * Math.sqrt(w.t)) / px, band = 7, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
    ctx.fillStyle = w.ink;
    ctx.globalAlpha = 0.75;
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = Math.max(0, x0); x < x1; x++) {
      const d = R - Math.hypot(x - cx, y - cy);
      if (d < 0 || d > band || (w.round && ((x + 0.5 - x0 - rx) / rx) ** 2 + ((y + 0.5 - y0 - ry) / ry) ** 2 > 1)) continue;
      if ((1 - d / band) * (1 - w.t) * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5) ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
}

// ------------------------------------------------- what components set off

const METAL = /^(steel|iron|brass)$/;
const centre = (c) => { const r = c.box.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

/** A key hits the bottom of its housing: metal sparks, stone and wood chip. */
export function struck(c, at) {
  if (off(c.el) || !(config.effects > 0)) return;
  const p = at || centre(c);
  if (c.material === 'stone' || c.material === 'wood') return burst(p, { kind: 'chips', color: css(c.look.color, 1.4), speed: 0.9 });
  burst(p, { count: METAL.test(c.material) ? 24 : 9, speed: METAL.test(c.material) ? 0.95 : 0.7, light: METAL.test(c.material) ? 1 : 0.6 });
}
export function shine(c) {
  if (off(c.el) || !METAL.test(c.material) || c.def.native) return;
  const r = c.box.getBoundingClientRect();
  burst({ x: rnd(r.left + r.width * 0.15, r.right - r.width * 0.15), y: r.top + c.unit * 3 }, { kind: 'glint' });
}
/** Something switched on. */
export function contact(c) {
  if (off(c.el)) return;
  const ink = c.kind === 'lamp' || c.kind === 'checkbox' || c.kind === 'switch' ? css(c.kind === 'lamp' ? c.look.ink : c.look.fill) : undefined;
  burst(centre(c), { count: 6, speed: 0.55, color: ink, light: 0.6 });
}
/** The grip of a slider scraping along, or the bright end of a progress bar. */
export function grind(c, dir, hot) {
  if (off(c.el)) return;
  const r = c.box.getBoundingClientRect();
  burst({ x: r.left + c.unit * 4 + (r.width - c.unit * 8) * c.slide, y: r.top + r.height * 0.55 },
    { count: hot ? 12 : 3, angle: dir > 0 ? -125 : -55, spread: 70, speed: hot ? 0.8 : 0.6, light: hot ? 1 : 0.5 });
}
/** Stepped shake, for things that went wrong. */
export function jolt(el) {
  if (stillness() || !(config.effects > 0) || off(el) || !el.animate) return;
  el.animate([0, -6, 6, -4, 4, -2, 0].map((x) => ({ translate: `${x}px 0`, easing: 'steps(1)' })), { duration: 280 });
  follow(320);
}
export function shorted(c) {
  jolt(c.el);
  burst(centre(c), { count: 22, from: 'middle' });
  setTimeout(() => c.el.isConnected && burst(centre(c), { kind: 'smoke', count: 6 }), 140);
}

// ------------------------------------------------- standing effects (fx="…")

/** data-r3d-fx: called every frame while the component is on screen. */
export function ambient(c, dt, now) {
  const { fx } = c, still = stillness();
  if (!fx || !c.visible || off(c.el) || !(config.effects > 0)) { if (c.flames) stopFx(c); return false; }
  if (fx === 'fire') return flames(c, now, still);
  if (still) return false;
  const modal = document.querySelector('dialog:modal');
  if (modal && !modal.contains(c.el)) return false;       // sparks are drawn above dialogs
  if (fx === 'sparks') {           // a loose wire: quiet, then a crackle
    if (!c.fxAt) c.fxAt = now + rnd(300, 1800);
    if (now >= c.fxAt) {
      c.fxAt = now + (Math.random() < 0.35 ? 110 : rnd(1400, 3800));
      const r = c.box.getBoundingClientRect();
      burst({ x: rnd(r.left + 8, r.right - 8), y: r.top + c.unit * 2 }, { count: Math.round(rnd(6, 18)) });
    }
    clearTimeout(c.fxTimer);       // sleep until the next one instead of running
    c.fxTimer = setTimeout(() => wake(), Math.max(16, c.fxAt - now));
    return false;
  }
  if (now >= (c.fxAt || 0)) {
    c.fxAt = now + (fx === 'smoke' ? 260 : 130);
    burst(c.box, { kind: fx, count: 1, from: 'top', light: 0 });
  }
  return true;
}

// The old bottom-up fire: every cell copies the one below it, a little cooler.
function flames(c, now, still) {
  const w = c.w, h = 26;
  let f = c.flames;
  if (!f || f.w !== w) {
    if (f) c.stopFx();
    const canvas = document.createElement('canvas');
    canvas.className = 'r3d-flames'; canvas.setAttribute('aria-hidden', 'true');
    canvas.width = w; canvas.height = h;
    f = c.flames = { w, canvas, ctx: canvas.getContext('2d'), heat: new Uint8Array(w * h), at: 0, light: null };
    f.heat.fill(FIRE.length - 1, w * (h - 1));
    c.el.append(canvas);
    if (!still && flashes.length < MAX_FLASHES) {
      f.light = { pos: [0, 0], gain: 1, hue: linear('#ff9a40'), options: { height: 60, range: 190 }, get rgb() { return this.hue.map((v) => v * 4 * this.gain); } };
      flashes.push(f.light);
    }
    for (let i = 0; i < h; i++) spread(f, w, h, i * 55);
  }
  const s = f.canvas.style, u = c.unit;
  s.width = w * u + 'px'; s.height = h * u + 'px'; s.left = (c.box.offsetWidth - w * u) / 2 + 'px'; s.top = -(h - 2) * u + 'px';
  if (now - f.at > 55) {
    f.at = now;
    spread(f, w, h, now);
    f.ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < w * h; i++) if (f.heat[i]) { f.ctx.fillStyle = FIRE[f.heat[i]]; f.ctx.fillRect(i % w, (i / w) | 0, 1, 1); }
    if (f.light) f.light.gain = rnd(0.75, 1.1);
    if (!still && Math.random() < 0.25) burst(c.box, { kind: 'embers', count: 1, from: 'top', light: 0 });
  }
  if (f.light) { const r = c.box.getBoundingClientRect(); f.light.pos = [r.left + r.width / 2, r.top - 20]; }
  return !still;
}
function spread({ heat }, w, h, now) {
  const t = now / 1000;
  for (let x = 0; x < w; x++) {
    // slow waves decide where the tongues stand; the ends burn low
    const wave = Math.sin(x * 0.31 + t * 2.1) + Math.sin(x * 0.17 - t * 3.3) + Math.sin(x * 0.73 + t * 5.2) * 0.6;
    const chance = 0.4 - wave * 0.13 + Math.max(0, 5 - Math.min(x, w - 1 - x)) * 0.14;
    const lean = Math.sin(t * 1.3 + x * 0.05) * 0.5;
    for (let y = 1; y < h; y++) {
      const from = Math.min(w - 1, Math.max(0, x + (Math.random() < 0.3 ? Math.round(rnd(-1, 1) + lean) : 0)));
      heat[(y - 1) * w + x] = Math.max(0, heat[y * w + from] - (Math.random() < chance ? 1 : 0));
    }
  }
}
export function stopFx(c) {
  clearTimeout(c.fxTimer);
  if (!c.flames) return;
  const { light, canvas } = c.flames;
  if (light && flashes.includes(light)) flashes.splice(flashes.indexOf(light), 1);
  canvas.remove();
  c.flames = null;
  wake(true);
}

// --------------------------------------------------------- the whole page

/** The lights stutter on, as when a machine is plugged in. Resolves when steady. */
export async function powerUp() {
  if (stillness() || !(config.effects > 0)) return;
  const dark = document.createElement('div');
  dark.className = 'r3d-dark';
  document.body.append(dark);
  const at = (level) => { mains.level = level; dark.style.opacity = (1 - level) * 0.86; wake(true); };
  for (const [level, ms] of [[0, 260], [0.5, 70], [0.06, 260], [0.8, 110], [0.35, 190]]) { at(level); await new Promise((r) => setTimeout(r, ms)); }
  at(1);
  dark.remove();
}

/** Page-wide reactions; HTML and React both get them. */
export function initEffects() {
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest && e.target.closest('[data-r3d-waves]');
    if (el && e.button === 0) wave(el, { x: e.clientX, y: e.clientY }, el.getAttribute('data-r3d-waves'));
  });
  const bottom = (r, side) => ({ x: side < 0 ? r.left : r.right, y: r.bottom - 6 });
  document.addEventListener('transitionend', (e) => {
    const d = e.target;
    if (e.propertyName !== 'translate' || !d.matches || !d.matches('dialog[data-r3d="panel"][open]')) return;
    const r = d.getBoundingClientRect();
    if (d.matches('.r3d-drawer')) {       // slams into its stop, sparks off the far edge
      const left = d.dataset.side === 'left', x = left ? r.right : r.left;
      for (const y of [0.15, 0.5, 0.85]) burst({ x, y: r.top + r.height * y }, { count: 7, angle: left ? -20 : -160, spread: 80, light: y === 0.5 });
      return;
    }
    for (const side of [-1, 1]) {
      burst(bottom(r, side), { kind: 'dust', angle: side < 0 ? 180 : 0 });
      burst(bottom(r, side), { count: 8, angle: side < 0 ? -150 : -30, spread: 60, light: 0.8 });
    }
  });
  document.addEventListener('animationend', (e) => {
    if (e.animationName !== 'r3d-toast-in') return;
    const r = e.target.getBoundingClientRect();
    burst({ x: r.left, y: r.bottom - 8 }, { count: 12, angle: -150, spread: 80 });
  });
  document.addEventListener('toggle', (e) => {
    if (e.target.localName !== 'details' || e.newState !== 'open' || !e.target.querySelector(':scope > summary[data-r3d-ready]')) return;
    const r = e.target.firstElementChild.getBoundingClientRect();
    if (performance.now() > 1500) for (const side of [-1, 1]) burst(bottom(r, side), { kind: 'dust', count: 6, angle: side < 0 ? 180 : 0, speed: 0.6 });
  }, true);
}
