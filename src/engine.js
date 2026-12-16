// The shared GPU context, the lights, and the one animation loop.
import { VERT, GEOMETRY, LIGHTING } from './shaders.js';
import { linear, warn, MAX_LIGHTS } from './options.js';
export { MAX_FLASHES } from './options.js';

export const elements = new Set();
export const lights = [];
export const flashes = [];            // short-lived lights: sparks, fire
export const hooks = [];              // called every frame; return true to keep going
export const mains = { level: 1 };    // dims every lamp at once
export const pointer = { x: 0, y: 0, inside: false };
export const gpu = { canvas: null, gl: null, geo: null, lit: null, state: 'idle' };

let motionQuery;
export const stillness = () => {
  motionQuery = motionQuery || matchMedia('(prefers-reduced-motion: reduce)');
  return motionQuery.matches;
};

// ---------------------------------------------------------------- set-up

export function startGpu() {
  if (gpu.state !== 'idle') return;
  gpu.state = 'loading';
  if (!gpu.canvas) {
    gpu.canvas = document.createElement('canvas');
    gpu.canvas.width = gpu.canvas.height = 256;
    gpu.gl = gpu.canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    gpu.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gpu.state = 'lost'; });
    gpu.canvas.addEventListener('webglcontextrestored', () => {
      gpu.state = 'idle';
      for (const el of elements) el.gpu = null;
      startGpu();
    });
  }
  const gl = gpu.gl;
  if (!gl) return fail('WebGL2 is unavailable');

  const programs = [GEOMETRY, LIGHTING].map((frag) => {
    const prog = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].map(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
      return s;
    });
    gl.linkProgram(prog);
    return { prog, shaders };
  });
  // Ask whether the driver is done instead of blocking the page on it.
  // Firefox has no way to ask, and there any question about a program waits for
  // it: a second or more. A fence behind the work is answered at once.
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  const compiled = ext ? () => programs.every((p) => gl.getProgramParameter(p.prog, ext.COMPLETION_STATUS_KHR)) : fence(gl);
  const poll = () => {
    if (gpu.state !== 'loading') return;
    if (!compiled()) return void setTimeout(poll, 16);
    for (const p of programs) {
      if (gl.getProgramParameter(p.prog, gl.LINK_STATUS)) continue;
      return fail(p.shaders.map((s) => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p.prog));
    }
    [gpu.geo, gpu.lit] = programs.map(({ prog }) => {
      const u = {};
      const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const name = gl.getActiveUniform(prog, i).name.replace('[0]', '');
        u[name] = gl.getUniformLocation(prog, name);
      }
      return { prog, u };
    });
    gl.bindVertexArray(gl.createVertexArray());
    gl.disable(gl.BLEND); gl.disable(gl.DITHER);
    warmUp(gl);
    const warm = fence(gl);
    const begin = () => {
      if (gpu.state !== 'loading') return;
      if (!warm()) return void setTimeout(begin, 8);
      gpu.state = 'ready';
      wake(true);
    };
    begin();
  };
  setTimeout(poll, 0);
}

// Returns a function that says whether the GPU has got this far.
function fence(gl) {
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  return () => {
    if (gl.isContextLost()) return true;
    if (gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
    gl.deleteSync(sync);
    return true;
  };
}

// Drivers finish a shader when it is first used. Do that on one pixel, before
// there is a page full of components waiting for it.
function warmUp(gl) {
  const fbo = gl.createFramebuffer(), textures = [0, 1].map((i) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0);
    return t;
  });
  gl.viewport(0, 0, 1, 1);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  gl.useProgram(gpu.geo.prog);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.useProgram(gpu.lit.prog);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.deleteFramebuffer(fbo);
  for (const t of textures) gl.deleteTexture(t);
}

function fail(why) {
  gpu.state = 'failed';
  warn('using the plain CSS look: ' + why);
}

// ---------------------------------------------------------------- lights

export class Light {
  constructor(options) {
    this.options = {
      x: 0.35, y: 0.12,    // position in the viewport, 0..1
      anchor: null,        // or: an element whose centre it sits over
      follow: false,       // true: chase the pointer, return to x,y when it leaves
      height: 150,         // CSS px in front of the page; lower = longer shadows
      range: 420,          // CSS px at which it has lost half its strength
      color: '#ffe2b8',
      intensity: 1,
      flicker: 0,          // 0..1, like a flame
    };
    this.gain = 1; this.gainAt = 0;
    this.pos = null;
    this.set(options);
  }
  set(options) {
    for (const k of Object.keys(options || {})) {
      if (!(k in this.options)) { warn(`unknown light option "${k}"`, Object.keys(this.options)); continue; }
      this.options[k] = options[k];
    }
    wake(true);
    return this;
  }
  get rgb() { return linear(this.options.color).map((c) => c * 2.7 * this.options.intensity * this.gain * mains.level); }
  remove() {
    const i = lights.indexOf(this);
    if (i >= 0) lights.splice(i, 1);
    wake(true);
  }
  target() {
    const o = this.options;
    if (o.follow && pointer.inside && !stillness()) return [pointer.x, pointer.y];
    if (o.anchor && o.anchor.isConnected) {
      const r = o.anchor.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    }
    return [o.x * document.documentElement.clientWidth, o.y * innerHeight];
  }
  // Returns true while still moving.
  step(dt, now) {
    const { flicker } = this.options;
    if (!flicker || stillness()) { this.gain = 1; return this.move(dt); }
    if (now > this.gainAt) { this.gainAt = now + 70; this.gain = 1 - Math.random() * flicker * 0.6; relight = true; }
    this.move(dt);
    return 'flicker';
  }
  move(dt) {
    const to = this.target();
    if (!this.pos || !this.options.follow) {
      const moved = !this.pos || this.pos[0] !== to[0] || this.pos[1] !== to[1];
      this.pos = to;
      return moved;
    }
    const dx = to[0] - this.pos[0], dy = to[1] - this.pos[1];
    if (Math.abs(dx) + Math.abs(dy) < 0.3) return false;
    const k = 1 - Math.exp(-dt * 14);
    this.pos = [this.pos[0] + dx * k, this.pos[1] + dy * k];
    return true;
  }
}

export function addLight(options) {
  if (lights.length >= MAX_LIGHTS) throw new Error(`[real3d] at most ${MAX_LIGHTS} lights`);
  const l = new Light(options);
  lights.push(l);
  return l;
}

// ------------------------------------------------------------ frame loop

let frame = 0, last = 0, relight = true;

export function wake(all) {
  if (all) relight = true;
  if (!frame && typeof requestAnimationFrame === 'function') { last = 0; frame = requestAnimationFrame(tick); }
}

// Relight every frame for a while: something is moving under the lamps.
let busyUntil = 0;
export function follow(ms) {
  busyUntil = Math.max(busyUntil, performance.now() + ms);
  wake(true);
}

function tick(now) {
  const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
  let moving = now < busyUntil;
  if (moving) relight = true;
  for (const l of lights) {
    const s = l.step(dt, now);
    if (s) moving = true;
    if (s === true) relight = true;
  }
  for (const el of elements) if (el.animate(dt, now)) moving = true;
  // Firefox compiles and paints canvases on one thread, so drawing effects
  // meanwhile would hold up the whole page. They start with the lighting.
  if (gpu.state !== 'loading') for (const h of hooks) if (h(dt, now)) moving = true;
  if (flashes.length) {
    // only what is close enough to notice
    if (!relight) for (const el of elements) if (el.visible && el.w && !el.needLight && near(el)) el.needLight = true;
    moving = true;
  }

  if (lights[0] && relight) {
    const s = document.documentElement.style;
    s.setProperty('--r3d-light-x', lights[0].pos[0].toFixed(1) + 'px');
    s.setProperty('--r3d-light-y', lights[0].pos[1].toFixed(1) + 'px');
  }
  if (gpu.state === 'ready') {
    const dirty = [];
    for (const el of elements) {
      if (relight) el.needLight = true;
      if (el.visible && el.needLight && el.w) dirty.push(el);
    }
    relight = false;
    // what is still out of sight gets its first drawing a few at a time
    let spare = dirty.length > 4 ? 1 : 4;
    for (const el of elements) {
      if (el.gpu || !el.w || el.visible) continue;
      moving = true;
      if (!spare--) break;
      dirty.push(el);
    }
    render(dirty);
  }
  last = now;
  frame = moving ? requestAnimationFrame(tick) : 0;
}

function near(el) {
  const r = el.canvas.getBoundingClientRect();
  return flashes.some((f) => {
    const x = Math.max(r.left - f.pos[0], 0, f.pos[0] - r.right), y = Math.max(r.top - f.pos[1], 0, f.pos[1] - r.bottom);
    return Math.hypot(x, y) < f.options.range * 2.5;
  });
}

// Everything that changed is drawn into one atlas and copied out afterwards.
// Alternating between drawing and copying would stall the GPU per element.
const ATLAS = 2048;

// Firefox reads the whole WebGL canvas back every time it is drawn from, so it
// is copied once to a plain canvas and the elements are cut from that.
let sheet = null;
function copyOut() {
  const { width, height } = gpu.canvas;
  if (!sheet) { sheet = document.createElement('canvas').getContext('2d'); }
  if (sheet.canvas.width !== width || sheet.canvas.height !== height) { sheet.canvas.width = width; sheet.canvas.height = height; }
  sheet.globalCompositeOperation = 'copy';
  sheet.drawImage(gpu.canvas, 0, 0);
  return sheet.canvas;
}

function render(dirty) {
  const gl = gpu.gl;
  while (dirty.length) {
    let x = 0, y = 0, shelf = 0, width = 0;
    const tiles = [];
    while (dirty.length) {
      const el = dirty[0];
      if (x && x + el.cw > ATLAS) { x = 0; y += shelf; shelf = 0; }
      if (y && y + el.ch > ATLAS) break;
      tiles.push({ el: dirty.shift(), x, y });
      x += el.cw; width = Math.max(width, x); shelf = Math.max(shelf, el.ch);
    }
    const height = y + shelf;
    if (gpu.canvas.width < width) gpu.canvas.width = Math.ceil(width / 256) * 256;
    if (gpu.canvas.height < height) gpu.canvas.height = Math.ceil(height / 256) * 256;

    gl.useProgram(gpu.geo.prog);
    for (const t of tiles) t.el.drawGeometry(gl, gpu.geo.u);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(gpu.lit.prog);
    // measure them all before any of them changes a style
    for (const t of tiles) t.rect = t.el.canvas.getBoundingClientRect();
    for (const t of tiles) t.el.drawLight(gl, gpu.lit.u, t.x, t.y, t.rect);
    const art = copyOut();
    for (const t of tiles) t.el.present(art, t.x, art.height - t.y - t.el.ch);
  }
}
