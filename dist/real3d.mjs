// src/options.js
var config = {
  material: "",
  // '' = the component's own default
  color: "",
  // '' = the material's own colour
  ink: "",
  // label / light colour; '' = chosen to suit
  lettering: "",
  // engraved | raised | lit; '' = raised if pale, engraved if dark
  textScale: 1,
  // whole-number label size multiplier
  pixel: 3,
  // CSS px per art pixel
  shades: 16,
  // brightness steps in the palette
  dither: 0.6,
  // 0 = hard bands, 1 = full ordered dither
  ambient: 1,
  // light that reaches everything
  effects: 1
  // how much sparks and dust fly: 0 = none, 2 = twice as much
};
var MAX_LIGHTS = 4;
var MAX_FLASHES = 4;
var LETTERING = { engraved: 0, raised: 1, lit: 2 };
var TEXTURES = { smooth: 0, brushed: 1, stone: 2, wood: 3 };
var materials = {
  plastic: { color: "#c8342b", accent: "#a82420", metal: 0, rough: 0.34, texture: "smooth", grain: 0.12, bump: 0.02, wear: 0 },
  painted: { color: "#d99a1c", accent: "#b87a12", metal: 0, rough: 0.5, texture: "smooth", grain: 0.35, bump: 0.08, wear: 1 },
  iron: { color: "#3a3d44", accent: "#2b2d33", metal: 0.35, rough: 0.6, texture: "smooth", grain: 0.5, bump: 0.08, wear: 0.7 },
  steel: { color: "#a9b2bc", accent: "#7d8791", metal: 1, rough: 0.36, texture: "brushed", grain: 0.5, bump: 0.1, wear: 0 },
  brass: { color: "#d9a441", accent: "#a06a24", metal: 1, rough: 0.34, texture: "brushed", grain: 0.45, bump: 0.08, wear: 0 },
  stone: { color: "#8f8c84", accent: "#5f5e5c", metal: 0, rough: 0.95, texture: "stone", grain: 0.8, bump: 0.5, wear: 0 },
  wood: { color: "#a5683a", accent: "#5e3319", metal: 0, rough: 0.62, texture: "wood", grain: 0.9, bump: 0.25, wear: 0 }
};
function warn(what, valid) {
  console.warn(`[real3d] ${what}.${valid ? ` Valid: ${valid.join(", ")}` : ""}`);
}
var mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
var palette = {};
for (const [name, hex] of Object.entries({
  ember: "#d8452b",
  rust: "#9c4a2a",
  copper: "#c57a4a",
  amber: "#e39a24",
  sand: "#cdb083",
  bone: "#ddd5c3",
  moss: "#6b7f3a",
  fern: "#3f8f4f",
  lagoon: "#2a8f8a",
  sky: "#5a9fd0",
  cobalt: "#3458b0",
  grape: "#7a4a9c",
  rose: "#c9557a",
  slate: "#5d6875",
  coal: "#26282e"
})) {
  palette[name] = hex;
  palette[name + "-dark"] = mix(hex, "#0a0808", 0.4);
  palette[name + "-light"] = mix(hex, "#fff4e0", 0.45);
}
var colors = /* @__PURE__ */ new Map();
var swatch;
function linear(css2) {
  css2 = palette[css2] || css2;
  let c = colors.get(css2);
  if (c) return c;
  swatch = swatch || document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  swatch.fillStyle = "#ff00ff";
  swatch.fillStyle = css2;
  swatch.fillRect(0, 0, 1, 1);
  c = [...swatch.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  if (colors.size > 500) colors.clear();
  colors.set(css2, c);
  return c;
}
var luminance = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;

// src/font.js
var ROW = {
  0: "......",
  1: "######",
  2: "#####.",
  3: ".####.",
  4: "##..##",
  5: "##....",
  6: "....##",
  7: "..##..",
  8: "####..",
  9: "..####",
  a: "..###.",
  b: ".###..",
  c: "...##.",
  d: ".##...",
  e: "##.###",
  f: "##.##.",
  g: ".#####",
  h: "###.##",
  i: "...###",
  k: "###...",
  l: ".##.##"
};
var BLOCK = {
  A: "314411444",
  B: "214224412",
  C: "314555413",
  D: "214444412",
  E: "115885511",
  F: "115885555",
  G: "3145ee413",
  H: "444114444",
  I: "777777777",
  J: "666664413",
  K: "44f88f444",
  L: "555555511",
  O: "314444413",
  P: "214412555",
  Q: "314444419",
  R: "214412f44",
  S: "314k3i413",
  T: "117777777",
  U: "444444413",
  V: "444444337",
  X: "443373344",
  Y: "444337777",
  Z: "116c7d511",
  0: "314444413",
  1: "7b8777711",
  2: "3146c7d11",
  3: "3146a6413",
  4: "i9l411666",
  5: "115216413",
  6: "315214413",
  7: "1166cc777",
  8: "314334413",
  9: "31441g613",
  ".": "000000077",
  ",": "00000077d",
  "!": "777777077",
  "?": "3146c7077",
  "'": "770000000",
  '"': "440000000",
  "-": "000330000",
  "–": "000330000",
  "—": "000110000",
  "+": "007711770",
  ":": "007700770",
  "/": "66cc77dd5",
  "(": "c7ddddd7c",
  ")": "d7ccccc7d",
  "=": "001101100",
  "_": "000000011"
};
var BLOCK_WIDE = {
  N: ["##...##", "###..##", "####.##", "#######", "##.####", "##..###", "##...##", "##...##", "##...##"],
  M: ["##....##", "###..###", "########", "##.##.##", "##.##.##", "##....##", "##....##", "##....##", "##....##"],
  W: ["##....##", "##....##", "##....##", "##....##", "##.##.##", "##.##.##", "########", "###..###", "##....##"]
};
var CAP = 9;
function blockGlyph(ch) {
  ch = ALIAS[ch] || ch;
  const up = ch.toUpperCase();
  const art = BLOCK_WIDE[up] || BLOCK[up] && [...BLOCK[up]].map((r) => ROW[r]);
  if (art) return trimGlyph(art.map((row) => [...row].map((c) => c === "#")));
  return drop(glyph(ch), 2);
}
var drop = (g, n) => ({ width: g.width, rows: [...Array(n).fill([]), ...g.rows] });
var FONT = {
  A: "ehhvhhh",
  B: "uhhuhhu",
  C: "ehggghe",
  D: "uhhhhhu",
  E: "vgguggv",
  F: "vgguggg",
  G: "ehgnhhf",
  H: "hhhvhhh",
  I: "e44444e",
  J: "11111he",
  K: "hikokih",
  L: "ggggggv",
  N: "hppljjh",
  O: "ehhhhhe",
  P: "uhhuggg",
  Q: "ehhhlid",
  R: "uhhukih",
  S: "fgge11u",
  T: "v444444",
  U: "hhhhhhe",
  V: "hhhhaa4",
  X: "hha4ahh",
  Y: "hha4444",
  Z: "v1248gv",
  a: "00e1fhf",
  b: "gguhhhu",
  c: "00ehghe",
  d: "11fhhhf",
  e: "00ehvgf",
  f: "788u888",
  g: "00fhhhf1e",
  h: "gguhhhh",
  i: "4044444",
  j: "2022222ic",
  k: "ggikoki",
  l: "8888886",
  n: "00uhhhh",
  o: "00ehhhe",
  p: "00uhhhugg",
  q: "00fhhhf11",
  r: "00mpggg",
  s: "00fge1u",
  t: "88u8887",
  u: "00hhhhf",
  v: "00hhha4",
  x: "00ha4ah",
  y: "00hhhhf1e",
  z: "00v248v",
  0: "ehhhhhe",
  1: "4c4444e",
  2: "eh168gv",
  3: "eh161he",
  4: "26aiv22",
  5: "vgu11he",
  6: "68guhhe",
  7: "v112444",
  8: "ehhehhe",
  9: "ehhf12c",
  ".": "0000044",
  ",": "00000448",
  "!": "4444404",
  "?": "eh12404",
  "'": "44",
  '"': "ii",
  "-": "000e",
  "+": "044v440",
  "_": "000000v",
  "=": "00v0v",
  "/": "11248gg",
  "\\": "gg84211",
  ":": "0044044",
  ";": "00440448",
  "(": "2488842",
  ")": "8422248",
  "[": "e88888e",
  "]": "e22222e",
  "{": "2448442",
  "}": "8442448",
  "<": "0248420",
  ">": "0842480",
  "*": "04lel40",
  "$": "4fke5u4",
  "%": "op248j3",
  "&": "cik8lid",
  "^": "4ah",
  "|": "444444444",
  "~": "008l2",
  "`": "84",
  "▶": "gosusog",
  "◀": "137f731",
  "←": "048v840",
  "→": "042v240",
  "↑": "4el4444",
  "↓": "4444le4",
  "✓": "0012k8",
  "×": "00ha4ah",
  "•": "00eee",
  "—": "000v",
  "–": "000e"
};
var WIDE = {
  M: ["##...##", "###.###", "#######", "#######", "##.#.##", "##...##", "##...##"],
  W: ["##...##", "##...##", "##.#.##", "#######", "#######", "###.###", "##...##"],
  m: ["", "", "#######.", "##.##.##", "##.##.##", "##.##.##", "##.##.##"],
  w: ["", "", "##.##.##", "##.##.##", "##.##.##", "########", ".##..##."],
  "#": [".##.##.", ".##.##.", "#######", ".##.##.", "#######", ".##.##.", ".##.##."],
  "@": [".######.", "##....##", "##.##.##", "##.##.##", "##.####.", "##......", ".######."],
  "♥": [".##..##.", "########", "########", "########", ".######.", "..####..", "...##..."],
  "★": ["....#....", "...###...", "#########", ".#######.", "..#####..", ".###.###.", ".#.....#."],
  "…": ["", "", "", "", "", "##.##.##", "##.##.##"]
};
var ALIAS = { "‘": "'", "’": "'", "“": '"', "”": '"', "✕": "×", "✔": "✓", "►": "▶", "◄": "◀", " ": " " };
var FONT_ROWS = 9;
var glyphCache = /* @__PURE__ */ new Map();
function glyph(ch) {
  ch = ALIAS[ch] || ch;
  let g = glyphCache.get(ch);
  if (!g) glyphCache.set(ch, g = trimGlyph(buildGlyph(ch)));
  return g;
}
function buildGlyph(ch) {
  if (ch === " ") return [];
  if (WIDE[ch]) return WIDE[ch].map((row) => [...row].map((c) => c === "#"));
  if (FONT[ch]) {
    return [...FONT[ch]].map((digit) => {
      const bits = parseInt(digit, 32);
      const bold = bits << 1 | bits;
      return [32, 16, 8, 4, 2, 1].map((b) => (bold & b) !== 0);
    });
  }
  return rasterGlyph(ch);
}
function rasterGlyph(ch) {
  const c = document.createElement("canvas");
  c.width = 24;
  c.height = FONT_ROWS;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.font = "bold 9px sans-serif";
  x.fillText(ch, 4, 7);
  const d = x.getImageData(0, 0, 24, FONT_ROWS).data;
  return Array.from({ length: FONT_ROWS }, (_, r) => Array.from({ length: 24 }, (_2, i) => d[(r * 24 + i) * 4 + 3] > 100));
}
function trimGlyph(rows) {
  let lo = Infinity, hi = -1;
  for (const r of rows) r.forEach((on, i) => {
    if (on) {
      lo = Math.min(lo, i);
      hi = Math.max(hi, i);
    }
  });
  if (hi < 0) return { width: 3, rows: [] };
  return { width: hi - lo + 1, rows: rows.map((r) => r.slice(lo, hi + 1)) };
}
var icons = {
  check: "✓",
  close: "×",
  play: "▶",
  heart: "♥",
  star: "★",
  left: ["...##", "..##.", ".##..", "##...", ".##..", "..##.", "...##"],
  right: ["##...", ".##..", "..##.", "...##", "..##.", ".##..", "##..."],
  up: ["", "...##...", "..####..", ".##..##.", "##....##", "", ""],
  down: ["", "##....##", ".##..##.", "..####..", "...##...", "", ""],
  plus: ["..##..", "..##..", "######", "######", "..##..", "..##..", ""],
  minus: ["", "", "######", "######", "", "", ""],
  pause: ["##.##", "##.##", "##.##", "##.##", "##.##", "##.##", "##.##"],
  stop: ["######", "######", "######", "######", "######", "######"],
  menu: ["########", "########", "", "########", "", "########", "########"],
  search: [".####..", "##..##.", "##..##.", "##..##.", ".#####.", "....###", ".....##"],
  settings: ["..###..", "#.###.#", "###.###", "##...##", "###.###", "#.###.#", "..###.."],
  home: ["...##...", "..####..", ".######.", "########", ".######.", ".##..##.", ".##..##."],
  save: ["#######.", "##...###", "##...###", "########", "##....##", "##....##", "########"],
  trash: ["..###..", "#######", "", ".#####.", ".#.#.#.", ".#.#.#.", ".#####."],
  calendar: ["#.###.#", "#######", "#.....#", "#.#.#.#", "#.....#", "#.#.#.#", "#######"],
  clock: ["..###..", ".#.#.#.", "#..#..#", "#..##.#", "#.....#", ".#...#.", "..###.."],
  user: ["..###..", "..###..", "..###..", ".......", ".#####.", "#######", "#######"],
  mail: ["########", "##....##", "#.#..#.#", "#..##..#", "#......#", "#......#", "########"],
  lock: ["..###..", ".##.##.", ".##.##.", "#######", "###.###", "###.###", "#######"],
  edit: [".....##", "....###", "...###.", "..###..", ".###...", "###....", "##....."],
  copy: ["#####...", "#...#...", "#.######", "#.#....#", "###....#", "..#....#", "..######"],
  info: [".##.", ".##.", "....", "###.", ".##.", ".##.", "####"],
  warning: ["...#...", "..###..", "..#.#..", ".##.##.", ".#####.", "###.###", "#######"],
  bell: ["...#...", "..###..", ".#####.", ".#####.", ".#####.", "#######", "...#..."],
  folder: ["####....", "########", "########", "########", "########", "########", ""],
  download: ["...##...", "...##...", ".######.", "..####..", "...##...", "........", "########"],
  upload: ["...##...", "..####..", ".######.", "...##...", "...##...", "........", "########"],
  refresh: [".####.#", "##..###", "#...###", "#......", "#.....#", "##...##", ".#####."],
  cart: ["##......", ".#######", ".######.", ".#####..", ".######.", "........", ".##..##."],
  eye: [".......", "..###..", ".#...#.", "#..#..#", ".#...#.", "..###..", "......."],
  moon: ["..###..", ".###...", "###....", "###....", "###...#", ".#####.", "..###.."],
  flag: ["##.....", "######.", "#######", "######.", "##.....", "##.....", "##....."],
  pin: [".#####.", "##...##", "##...##", ".#####.", "..###..", "...#...", "...#..."],
  link: [".###....", "##.##...", "#...###.", "##.##.##", ".###...#", "...##.##", "....###."],
  share: ["...#...", "..###..", ".#.#.#.", "...#...", "#..#..#", "#.....#", "#######"],
  camera: ["..###...", "########", "###..###", "##....##", "##....##", "###..###", "########"],
  image: ["########", "#......#", "#.#....#", "#...#..#", "#..###.#", "#.######", "########"],
  music: ["..#####", "..#####", "..#...#", "..#...#", ".##..##", "###.###", ".#...#."],
  volume: ["...#..#.", "..##...#", "####.#.#", "####.#.#", "####.#.#", "..##...#", "...#..#."],
  mute: ["...#....", "..##.#.#", "####..#.", "####.#.#", "####....", "..##....", "...#...."],
  phone: ["##.....", "###....", "##.....", ".##....", "..##.##", "...####", "....##."],
  chat: ["########", "########", "########", "########", ".###....", ".##.....", ".#......"],
  send: ["##.....", ".####..", "..#####", "#######", "..#####", ".####..", "##....."],
  key: [".###....", "##.##...", "#...####", "##.#####", ".###..##", "......#.", ""],
  gift: [".##.##.", "..###..", "#######", "###.###", ".......", "###.###", "###.###"],
  trophy: ["#######", "#.###.#", "#.###.#", ".#####.", "...#...", "..###..", ".#####."],
  flame: ["...#...", "..##...", ".###.#.", ".######", "###.###", "##...##", ".#####."],
  bolt: ["...###.", "..###..", ".###...", "######.", "...##..", "..##...", ".##...."],
  shield: ["#######", "###.###", "#.....#", "###.###", "###.###", ".#####.", "...#..."],
  filter: ["#######", "#######", ".#####.", "..###..", "..###..", "..###..", "..##..."],
  list: ["##.#####", "##.#####", "........", "##.#####", "##.#####", "........", "##.#####"],
  grid: ["###.###", "###.###", "###.###", ".......", "###.###", "###.###", "###.###"],
  chart: [".....##", ".....##", "..##.##", "..##.##", "##.#.##", "##.#.##", "#######"],
  code: ["..#..#..", ".##..##.", "##....##", "#......#", "##....##", ".##..##.", "..#..#.."],
  book: [".##.##.", "#######", "###.###", "###.###", "###.###", "###.###", "##...##"],
  truck: ["#####...", "#####.##", "#####.##", "########", "########", ".##..##.", ""],
  undo: ["..#.....", ".##.....", "#######.", ".##...##", "..#....#", "......##", "..#####."],
  redo: [".....#..", ".....##.", ".#######", "##...##.", "#....#..", "##......", ".#####.."],
  exit: ["#####...", "#....#..", "#....##.", "#.######", "#....##.", "#....#..", "#####..."],
  more: ["", "", "##.##.##", "##.##.##", "", "", ""],
  help: [".#####.", "##...##", ".....##", "...###.", "...##..", ".......", "...##.."],
  sun: ["#..#..#", ".#...#.", "..###..", "#.###.#", "..###..", ".#...#.", "#..#..#"],
  caret: ["", "", "#######", ".#####.", "..###..", "...#...", ""],
  dot: ["", ".####.", "######", "######", "######", ".####.", ""],
  grip: ["##", "##", "##", "##", "##", "##", "##"]
};
function iconGlyph(name) {
  const art = icons[name];
  return typeof art === "string" ? glyph(art) : trimGlyph(art.map((row) => [...row].map((c) => c === "#")));
}
var widthOf = (glyphs) => glyphs.reduce((w, g) => w + g.width + 1, 0) - (glyphs.length ? 1 : 0);
var LEADING = CAP + 5;
function layoutLabel(text, scale, icon, { max = Infinity, align = "center" } = {}) {
  const words = text.split(" ").map((w) => [...w].map(blockGlyph));
  if (icon) {
    const mark = [drop(iconGlyph(icon), 1)];
    if (text) words[0] = [...mark, { width: 1, rows: [] }, ...words[0]];
    else words[0] = mark;
  }
  const longest = Math.max(...words.map(widthOf));
  while (scale > 1 && longest * scale > max) scale--;
  const space = blockGlyph(" ");
  const lines = [words[0]];
  for (const w of words.slice(1)) {
    const joined = [...lines[lines.length - 1], space, ...w];
    if (widthOf(joined) * scale <= max) lines[lines.length - 1] = joined;
    else lines.push(w);
  }
  return {
    lines,
    scale,
    align,
    width: Math.max(0, ...lines.map(widthOf)) * scale,
    height: ((lines.length - 1) * LEADING + CAP) * scale,
    pitch: LEADING * scale
  };
}
function rasterLabel(label, w, h) {
  const mask = new Float32Array(w * h);
  const s = label.scale;
  const top = Math.floor((h - label.height) / 2);
  label.lines.forEach((line, n) => {
    const slack = label.align === "center" ? (label.width - widthOf(line) * s) / 2 : 0;
    let pen = Math.floor((w - label.width) / 2 + slack);
    for (const g of line) {
      g.rows.forEach((row, r) => row.forEach((on, c) => {
        if (!on) return;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
          const x = pen + c * s + i, y = top + n * label.pitch + r * s + j;
          if (x >= 0 && y >= 0 && x < w && y < h) mask[(h - 1 - y) * w + x] = 1;
        }
      }));
      pen += (g.width + 1) * s;
    }
  });
  let glow2 = mask;
  for (let i = 0; i < 3; i++) glow2 = boxBlur(glow2, w, h, 1 + s);
  const out = new Uint8Array(w * h * 2);
  for (let i = 0; i < w * h; i++) {
    out[i * 2] = mask[i] * 255;
    out[i * 2 + 1] = Math.min(255, glow2[i] * 255);
  }
  return out;
}
function rasterMark(w, h, turn) {
  const mask = new Float32Array(w * h);
  const a = (225 - turn * 270) * Math.PI / 180;
  for (let r = 3; r <= w / 2 - 3; r += 0.5) {
    const x = Math.round(w / 2 - 1 + Math.cos(a) * r), y = Math.round(h / 2 - 1 + Math.sin(a) * r);
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) mask[(y + j) * w + x + i] = 1;
  }
  let glow2 = mask;
  for (let i = 0; i < 3; i++) glow2 = boxBlur(glow2, w, h, 2);
  const out = new Uint8Array(w * h * 2);
  mask.forEach((m, i) => {
    out[i * 2] = m * 255;
    out[i * 2 + 1] = Math.min(255, glow2[i] * 255);
  });
  return out;
}
function boxBlur(src, w, h, r) {
  const pass = (a, n, lines, step, stride) => {
    const b = new Float32Array(a.length);
    for (let l = 0; l < lines; l++) for (let i = 0; i < n; i++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) if (i + k >= 0 && i + k < n) sum += a[l * stride + (i + k) * step];
      b[l * stride + i * step] = sum / (2 * r + 1);
    }
    return b;
  };
  return pass(pass(src, w, h, 1, w), h, w, w, 1);
}

// src/shaders.js
var SLOTS = MAX_LIGHTS + MAX_FLASHES;
var VERT = `#version 300 es
void main(){ gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }`;
var SCENE = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 uBase;   // housing footprint: centre, half size
uniform vec4 uHole;   // the recess cut into the housing
uniform vec4 uCap;    // the moving part
uniform vec3 uRadii;  // corner radii: housing, recess, cap
uniform vec2 uBaseZ;  // housing height, recess floor height
uniform float uTop;   // current height of the cap's top face
uniform float uZ;     // just above the tallest the shape ever gets
const float BEVEL = 1.6;
const vec3 RAY = vec3(0., .70710678, -.70710678);

float roundRect(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
float slab(float d, float dz, float r){
  vec2 q = vec2(d, dz) + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
float capDist(vec3 p){
  return slab(roundRect(p.xy - uCap.xy, uCap.zw, uRadii.z), p.z - uTop, BEVEL);
}
float baseDist(vec3 p){
  float outer = slab(roundRect(p.xy - uBase.xy, uBase.zw, uRadii.x), p.z - uBaseZ.x, .8);
  float hole = roundRect(p.xy - uHole.xy, uHole.zw, uRadii.y);
  return max(outer, -max(hole, uBaseZ.y - p.z));
}
float scene(vec3 p){ return min(capDist(p), baseDist(p)); }
`;
var GEOMETRY = SCENE + `
layout(location=0) out vec4 oNormal;  // xyz normal, a = part id
layout(location=1) out vec4 oDepth;   // rg depth, b = occlusion
vec3 normalAt(vec3 p){
  vec2 e = vec2(.15, -.15);
  return normalize(e.xyy*scene(p+e.xyy) + e.yyx*scene(p+e.yyx) + e.yxy*scene(p+e.yxy) + e.xxx*scene(p+e.xxx));
}
void main(){
  vec3 ro = vec3(gl_FragCoord.x, gl_FragCoord.y - uZ, uZ);
  float t = 0.; bool hit = false;
  for (int i = 0; i < 56; i++){
    float d = scene(ro + RAY * t);
    if (d < .01) { hit = true; break; }
    t += d;
    if (t > (uZ * 1.41421356)) break;
  }
  hit = hit && t < (uZ * 1.41421356);
  if (!hit) t = (uZ * 1.41421356);
  vec3 p = ro + RAY * t;
  vec3 n = hit ? normalAt(p) : vec3(0., 0., 1.);
  float id = hit ? (capDist(p) < baseDist(p) ? 2. : 1.) : 0.;
  float occ = 0., w = .5;
  for (int i = 1; i <= 5; i++){
    float h = float(i) * .8;
    occ += max(0., h - min(scene(p + n * h), h)) * w;
    w *= .7;
  }
  float d16 = floor(t / (uZ * 1.41421356) * 65535. + .5);
  oNormal = vec4(n * .5 + .5, id / 255.);
  oDepth = vec4(floor(d16 / 256.) / 255., mod(d16, 256.) / 255., clamp(1. - occ * .3, 0., 1.), 1.);
}`;
var LIGHTING = SCENE + `
uniform highp sampler2D uG0, uG1, uLabel;
uniform int uLights;
uniform vec3 uLightPos[${SLOTS}], uLightCol[${SLOTS}];
uniform float uLightRange[${SLOTS}];
uniform float uAmbient, uShades, uDither, uDisabled, uPower;
uniform vec3 uColor, uAccent, uInk, uLit;
uniform vec4 uSurface;    // metal, rough, grain, bump
uniform float uWear;
uniform int uTexture, uText;
uniform float uTextDepth;
uniform vec2 uCapSize, uOrigin;
uniform float uDome;      // 1 = crowned like a key, 0 = flat like a panel
uniform vec2 uFill;       // lit stretch of the recess floor, left and right x
uniform int uCutout;       // 1 = only the letters are solid, the rest is see-through
uniform vec2 uLines;       // where the first line of letters starts, and the distance between lines
uniform int uWall;         // visible height of the letters' walls
uniform int uSkin;         // 1 = the housing is made of the material too
uniform float uSegment;   // width of one lit segment, 0 = continuous
uniform float uGlow;      // light spilled on the page around a lamp
out vec4 oColor;

float hash(vec2 p){
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
// 0..1 surface pattern; also used as the bump height.
float pattern(vec2 p, int kind){
  if (kind == 1) return noise(vec2(p.x * .07, p.y * 1.7)) * .65 + noise(vec2(p.x * .3 + 9., p.y * 2.3)) * .35;
  if (kind == 2) {
    float a = noise(p * .16) * .5 + noise(p * .42 + 7.) * .3 + hash(p) * .2;
    float crack = smoothstep(.045, .0, abs(noise(p * .12 + 31.) - .5));
    return clamp(1. - a - .25 + crack * .55, 0., 1.);
  }
  if (kind == 3) {
    float y = p.y + noise(vec2(p.x * .05, p.y * .12)) * 5.;
    return clamp(pow(noise(vec2(p.x * .025, y * .55)), 1.6) * 1.1 + noise(vec2(p.x * .12, p.y * 2.1)) * .3 - .05, 0., 1.);
  }
  return noise(p * .35) * .5 + hash(p) * .5;
}

float shadow(vec3 p, vec3 l){
  float lit = 1., t = .4;
  for (int i = 0; i < 22; i++){
    vec3 q = p + l * t;
    if (q.z > uZ) break;
    float h = scene(q);
    if (h < .02) return 0.;
    lit = min(lit, 7. * h / t);
    t += clamp(h, .35, 5.);
  }
  return lit;
}

// A simple studio: dark floor, cool ceiling, one diagonal strip light.
vec3 studio(vec3 r, float rough){
  vec3 c = mix(vec3(.17, .15, .14), vec3(.36, .41, .5), smoothstep(-.3, 1., r.z));
  float band = abs(r.x * .8 + r.y * .55 - .52);
  return c + vec3(1., .97, .9) * (1. - smoothstep(0., .1 + rough * .7, band)) * mix(1.5, .25, rough);
}

float labelAt(ivec2 c){
  if (any(lessThan(c, ivec2(0))) || any(greaterThanEqual(c, ivec2(uCapSize)))) return 0.;
  return texelFetch(uLabel, c, 0).r;
}
float labelHeight(ivec2 c){ return labelAt(c) * (uText == 1 ? uTextDepth : -uTextDepth); }

// Letters shade each other and the face they sit on.
float letterShadow(ivec2 c, float from, vec3 l){
  float run = length(l.xy) + 1e-3;
  float rise = max(l.z / run, .75) * .7;    // a distant lamp would smear them
  for (int k = 1; k <= 7; k++){
    float need = from + float(k) * rise + .05;
    if (need > uTextDepth) break;
    if (labelHeight(c + ivec2(round(l.xy / run * float(k)))) > need) return .18;
  }
  return 1.;
}

const mat4 BAYER = mat4(0.,12.,3.,15., 8.,4.,11.,7., 2.,14.,1.,13., 10.,6.,9.,5.);

vec3 toLab(vec3 c){
  vec3 l = pow(max(vec3(
    dot(c, vec3(.4122214708,.5363325363,.0514459929)),
    dot(c, vec3(.2119034982,.6806995451,.1073969566)),
    dot(c, vec3(.0883024619,.2817188376,.6299787005))), 0.), vec3(1./3.));
  return vec3(dot(l, vec3(.2104542553,.7936177850,-.0040720468)),
              dot(l, vec3(1.9779984951,-2.4285922050,.4505937099)),
              dot(l, vec3(.0259040371,.7827717662,-.8086757660)));
}
vec3 fromLab(vec3 c){
  vec3 l = vec3(c.x + .3963377774*c.y + .2158037573*c.z,
                c.x - .1055613458*c.y - .0638541728*c.z,
                c.x - .0894841775*c.y - 1.2914855480*c.z);
  l = l*l*l;
  return vec3(dot(l, vec3(4.0767416621,-3.3077115913,.2309699292)),
              dot(l, vec3(-1.2684380046,2.6097574011,-.3413193965)),
              dot(l, vec3(-.0041960863,-.7034186147,1.7076147010)));
}
vec3 toSrgb(vec3 c){
  c = clamp(c, 0., 1.);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1./2.4)) - .055, step(.0031308, c));
}
float depthOf(vec4 g){ return (g.r * 65280. + g.g * 255.) / 65535. * (uZ * 1.41421356); }

void main(){
  vec2 frag = gl_FragCoord.xy - uOrigin;
  ivec2 px = ivec2(frag);
  vec4 g0 = texelFetch(uG0, px, 0), g1 = texelFetch(uG1, px, 0);
  int id = int(g0.a * 255. + .5);
  vec3 n = normalize(g0.xyz * 2. - 1.);
  vec3 ng = n;
  float t = depthOf(g1), ao = g1.b;
  vec3 p = vec3(frag.x, frag.y - uZ, uZ) + RAY * t;
  float bayer = (BAYER[px.x & 3][px.y & 3] + .5) / 16.;

  // ---- the page itself: only ever receives shadow
  if (id == 0 && uCutout == 1) { oColor = vec4(0.); return; }
  if (id == 0) {
    float full = .5 * uAmbient, got = full * (.35 + .65 * ao);
    for (int i = 0; i < uLights; i++){
      vec3 lv = uLightPos[i] - p; float d = length(lv); vec3 l = lv / d;
      float e = dot(uLightCol[i], vec3(.33)) * l.z / (1. + d * d / (uLightRange[i] * uLightRange[i]));
      full += e; got += e * shadow(p + vec3(0., 0., .05), l);
    }
    float away = max(min(roundRect(p.xy - uBase.xy, uBase.zw, uRadii.x), roundRect(p.xy - uCap.xy, uCap.zw, uRadii.z)), 0.);
    float a = (1. - got / max(full, 1e-3)) * .8 * (1. - smoothstep(1., 15., away));
    a = floor(a * 7. + mix(.5, bayer, uDither)) / 7.;
    vec4 o = vec4(vec3(.025, .02, .05) * a, a);
    if (uGlow > 0.) {
      float g = uGlow * exp(-away * .28) * .75;
      g = floor(g * 8. + mix(.5, bayer, uDither)) / 8.;
      o = o * (1. - g) + vec4(toSrgb(uInk) * g, g);
    }
    oColor = o;
    return;
  }

  // ---- curvature and silhouettes from neighbouring pixels
  float curve = 0., behind = 0.;
  ivec2 dirs[4] = ivec2[4](ivec2(1,0), ivec2(-1,0), ivec2(0,1), ivec2(0,-1));
  for (int i = 0; i < 4; i++){
    vec4 a0 = texelFetch(uG0, px + dirs[i], 0);
    float dt = t - depthOf(texelFetch(uG1, px + dirs[i], 0));
    if (int(a0.a * 255. + .5) == id && abs(dt) < 2.2)
      curve += dot((a0.xyz * 2. - 1.).xy - n.xy, vec2(dirs[i]));
    behind = max(behind, smoothstep(2., 3.5, dt));
  }
  float edge = clamp(curve, 0., 1.);

  // ---- surface
  bool cap = id == 2;
  bool top = n.z > .8;
  vec2 local = cap ? p.xy - uCap.xy : p.xy - uBase.xy;
  vec2 uv = floor(top ? vec2(local.x, frag.y - (cap ? uTop + uCap.y : uBaseZ.x + uBase.y))
                      : vec2(local.x, p.z - (cap ? uTop : uBaseZ.x) - uCapSize.y * .5 - 2.));
  bool well = id == 1 && p.z < uBaseZ.x - 1. && top;
  bool skin = cap || uSkin == 1;
  vec3 colA = skin ? uColor : vec3(.052, .056, .066);
  vec3 colB = skin ? uAccent : vec3(.026, .027, .032);
  vec4 surf = skin ? uSurface : vec4(.55, .5, .7, .1);
  int kind = skin ? uTexture : 0;
  surf.zw *= mix(.45, 1., uDome);   // calmer behind body text
  float pat = pattern(uv, kind);
  vec3 albedo = mix(colA, colB, clamp(pat * surf.z * 1.3, 0., 1.));
  float metal = surf.x, rough = surf.y;
  vec2 bump = vec2(pattern(uv + vec2(1, 0), kind), pattern(uv + vec2(0, 1), kind)) - pat;
  rough = clamp(rough + (pat - .5) * .25 * surf.z, .12, 1.);

  if (well) { albedo = vec3(.016, .017, .021); metal = 0.; rough = .8; bump = vec2(0.); }

  // paint rubbed off the corners, down to bare steel
  float wear = skin ? uWear : .55;
  float bare = wear * step(.62 - wear * .1, edge * .62 + noise(uv * .45 + 3.) * .55 - .12);
  if (!skin) bare *= .5;
  if (well) bare = 0.;
  albedo = mix(albedo, vec3(.36, .37, .39), bare);
  metal = mix(metal, 1., bare); rough = mix(rough, .4, bare);
  albedo *= mix(.55, 1., ao);   // grime collects in the corners

  if (top) n = normalize(n + vec3(bump * surf.w * 1.6 + (cap ? local / uCap.zw * vec2(.13, .10) * uDome : vec2(0.)), 0.));
  else n = normalize(n + vec3(bump.x, 0., bump.y) * surf.w);

  // ---- label
  ivec2 lc = ivec2(0); float wall = 0., bevel = 0., dropped = 1., letter = 0., here = 0., halo = 0.;
  bool labelled = cap && top;
  if (labelled) {
    lc = ivec2(floor(vec2(frag.x, frag.y - uTop) - (uCap.xy - uCap.zw)));
    letter = labelAt(lc);
    here = labelHeight(lc);
    halo = texelFetch(uLabel, clamp(lc, ivec2(0), ivec2(uCapSize) - 1), 0).g;
    vec2 slope = vec2(labelHeight(lc + ivec2(1,0)) - labelHeight(lc - ivec2(1,0)),
                      labelHeight(lc + ivec2(0,1)) - labelHeight(lc - ivec2(0,1)));
    // how squarely this bit of letter edge faces the lamp, -1..1
    vec2 key = uLights > 0 ? uLightPos[0].xy - p.xy : vec2(-5., 9.);
    key /= length(key) + 4.;
    bool rim = uText == 1 ? letter > .5 : letter < .5;
    if (rim && uText != 2) bevel = clamp(dot(-sign(slope), key), -1., 1.);
    bool upper = uText == 1 ? letter > .5 : letter < .5;   // the lip catches light
    n = normalize(n - vec3(sign(slope) * (upper ? (uText == 1 ? .6 : .95) : .15), 0.));
    if (uText != 2) {
      vec3 body = albedo;
      // each letter falls from bright at the top to deep at the foot, with a
      // hard horizon across the middle like polished sign lettering
      float v = 1. - mod(uCapSize.y - float(lc.y) - .5 - uLines.x, uLines.y) / (4.5 * float(uWall));
      float sheen = v > .12 ? mix(.95, 1.3, v) : mix(.82, .6, -v);
      if (uCutout == 1) {
        albedo = mix(albedo, uColor, .6) * 1.3;
      } else {
        albedo = mix(albedo, uInk, letter);
        metal *= 1. - letter; rough = mix(rough, .6, letter);
      }
      albedo *= mix(1., uCutout == 1 ? mix(1., sheen, .7) : sheen, letter);
      // the wall of each letter that faces the viewer
      for (int k = 1; k <= uWall; k++){
        float above = labelAt(lc + ivec2(0, k));
        if (uText == 0 && letter > above) { albedo = uWall > 1 ? body * .3 : uInk * .6 + body * .06; break; }
        if (uText == 1 && above > letter) {
          wall = 1.; albedo = uCutout == 1 ? body * .5 : body * .22 + uInk * .06; metal *= .5;
          n = normalize(vec3(0., -1., .45)); break;
        }
      }
    } else {
      albedo = mix(albedo, uInk * .3, letter); metal *= 1. - letter;
    }
  }

  // ---- free-standing letters: between them, only their shadow and glow
  if (uCutout == 1 && letter + wall < .5) {
    if (!labelled) { oColor = vec4(0.); return; }
    float full = .4 * uAmbient, got = full;
    for (int i = 0; i < uLights; i++){
      vec3 lv = uLightPos[i] - p; float d = length(lv); vec3 l = lv / d;
      float e = dot(uLightCol[i], vec3(.33)) * l.z / (1. + d * d / (uLightRange[i] * uLightRange[i]));
      full += e; got += e * letterShadow(lc, 0., l);
    }
    float a = floor((1. - got / max(full, 1e-3)) * .85 * 7. + mix(.5, bayer, uDither)) / 7.;
    vec4 o = vec4(vec3(.025, .02, .05) * a, a);
    if (uText == 2) {
      float g = floor(min(halo * 1.1 * uPower, .8) * 8. + mix(.5, bayer, uDither)) / 8.;
      o = o * (1. - g) + vec4(toSrgb(uInk) * g, g);
    }
    oColor = o;
    return;
  }

  // ---- light
  vec3 view = normalize(vec3(0., -.55, 1.));
  vec3 f0 = mix(vec3(.045), albedo, metal);
  vec3 diff = albedo * (1. - metal);
  float nv = max(dot(n, view), .05);
  float a2 = pow(rough, 4.);
  float sky = .5 + .5 * n.z;
  vec3 ambient = mix(vec3(.16, .14, .15), vec3(.42, .46, .56), sky) * uAmbient;
  vec3 refl = reflect(-view, n);
  refl.xy += (p.xy - uCap.xy) * vec2(.006, .012) * mix(.15, 1., uDome);
  vec3 fres = f0 + (max(vec3(1. - rough), f0) - f0) * pow(1. - nv, 5.);
  vec3 c = diff * ambient * ao + studio(refl, rough) * fres * ao * uAmbient * (metal > .5 ? 1.15 : .6);

  for (int i = 0; i < uLights; i++){
    vec3 lv = uLightPos[i] - p; float d = length(lv); vec3 l = lv / d;
    float nl = dot(n, l);
    if (nl <= 0.) continue;
    float s = shadow(p + ng * .35, l);
    if (labelled && wall < .5) {
      float ls = letterShadow(lc, here, l);
      if (i == 0) dropped = ls;
      s *= ls;
    }
    vec3 h = normalize(l + view);
    float nh = max(dot(n, h), 0.);
    float dd = nh * nh * (a2 - 1.) + 1.;
    float k = rough * rough * .5;
    float spec = a2 / (3.14159 * dd * dd) * .25 / ((nv * (1. - k) + k) * (nl * (1. - k) + k));
    vec3 fr = f0 + (1. - f0) * pow(1. - max(dot(h, view), 0.), 5.);
    vec3 e = uLightCol[i] * nl * s / (1. + d * d / (uLightRange[i] * uLightRange[i]));
    c += e * (diff + fr * min(spec, 9.) * (uCutout == 1 ? 1. : 1. - letter * .6));
  }

  c *= 1. + edge * .45;                 // crisp convex edges
  c *= 1. - behind * .45;               // dark line where a nearer part overlaps
  if (labelled && uCutout == 0) {
    // edges carry small letters, so they are drawn a little stronger than life
    if (letter < .5) c *= mix(.5, 1., dropped);
    c *= 1. + (bevel > 0. ? (uText == 1 ? .25 : 1.1) : (uText == 1 ? .42 : .6)) * bevel;
    c += max(bevel, 0.) * (uText == 1 ? .16 : .05) * vec3(1., .93, .82);
  }
  if (labelled && uText == 2) {
    c += uInk * (letter * 1.5 + halo * (.2 + albedo * 2.2) * (1. - letter)) * uPower;
  }

  if (well && frag.x > uFill.x && frag.x < uFill.y) {
    float gap = uSegment > 0. ? step(1., mod(frag.x - uHole.x + uHole.z, uSegment)) : 1.;
    c += uLit * mix(.12, 1.15, gap) * mix(.45, 1., ao) * uPower;
  }

  // ---- grade, then snap to a small palette in a perceptual space
  c = c * 1.15;
  c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
  vec3 lab = toLab(clamp(c, 0., 1.));
  lab.x = mix(lab.x, lab.x * .55 + .12, uDisabled);
  lab.yz *= 1. - uDisabled * .75;
  lab.x = floor(lab.x * uShades + mix(.5, bayer, uDither * (1. - letter * (uCutout == 1 && uWall > 1 ? .4 : .9)) * (well ? .35 : 1.))) / uShades;
  lab.yz += vec2(.004, .012) * (lab.x - .5);      // warm lights, cool darks
  float chroma = length(lab.yz);
  float hue = chroma > 1e-4 ? atan(lab.z, lab.y) : 0.;
  hue = floor(hue * 10. + .5) / 10.;
  lab.yz = floor(chroma * 50. + .5) / 50. * vec2(cos(hue), sin(hue));
  oColor = vec4(toSrgb(fromLab(lab)), 1.);
}`;

// src/engine.js
var elements = /* @__PURE__ */ new Set();
var lights = [];
var flashes = [];
var hooks = [];
var mains = { level: 1 };
var pointer = { x: 0, y: 0, inside: false };
var gpu = { canvas: null, gl: null, geo: null, lit: null, state: "idle" };
var motionQuery;
var stillness = () => {
  motionQuery = motionQuery || matchMedia("(prefers-reduced-motion: reduce)");
  return motionQuery.matches;
};
function startGpu() {
  if (gpu.state !== "idle") return;
  gpu.state = "loading";
  if (!gpu.canvas) {
    gpu.canvas = document.createElement("canvas");
    gpu.canvas.width = gpu.canvas.height = 256;
    gpu.gl = gpu.canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    gpu.canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      gpu.state = "lost";
    });
    gpu.canvas.addEventListener("webglcontextrestored", () => {
      gpu.state = "idle";
      for (const el of elements) el.gpu = null;
      startGpu();
    });
  }
  const gl = gpu.gl;
  if (!gl) return fail("WebGL2 is unavailable");
  const programs = [GEOMETRY, LIGHTING].map((frag) => {
    const prog = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].map(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      return s;
    });
    gl.linkProgram(prog);
    return { prog, shaders };
  });
  const ext = gl.getExtension("KHR_parallel_shader_compile");
  const compiled = ext ? () => programs.every((p) => gl.getProgramParameter(p.prog, ext.COMPLETION_STATUS_KHR)) : fence(gl);
  const poll = () => {
    if (gpu.state !== "loading") return;
    if (!compiled()) return void setTimeout(poll, 16);
    for (const p of programs) {
      if (gl.getProgramParameter(p.prog, gl.LINK_STATUS)) continue;
      return fail(p.shaders.map((s) => gl.getShaderInfoLog(s)).join("\n") + gl.getProgramInfoLog(p.prog));
    }
    [gpu.geo, gpu.lit] = programs.map(({ prog }) => {
      const u = {};
      const count2 = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count2; i++) {
        const name = gl.getActiveUniform(prog, i).name.replace("[0]", "");
        u[name] = gl.getUniformLocation(prog, name);
      }
      return { prog, u };
    });
    gl.bindVertexArray(gl.createVertexArray());
    gl.disable(gl.BLEND);
    gl.disable(gl.DITHER);
    warmUp(gl);
    const warm = fence(gl);
    const begin = () => {
      if (gpu.state !== "loading") return;
      if (!warm()) return void setTimeout(begin, 8);
      gpu.state = "ready";
      wake(true);
    };
    begin();
  };
  setTimeout(poll, 0);
}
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
  gpu.state = "failed";
  warn("using the plain CSS look: " + why);
}
var Light = class {
  constructor(options) {
    this.options = {
      x: 0.35,
      y: 0.12,
      // position in the viewport, 0..1
      anchor: null,
      // or: an element whose centre it sits over
      follow: false,
      // true: chase the pointer, return to x,y when it leaves
      height: 150,
      // CSS px in front of the page; lower = longer shadows
      range: 420,
      // CSS px at which it has lost half its strength
      color: "#ffe2b8",
      intensity: 1,
      flicker: 0
      // 0..1, like a flame
    };
    this.gain = 1;
    this.gainAt = 0;
    this.pos = null;
    this.set(options);
  }
  set(options) {
    for (const k of Object.keys(options || {})) {
      if (!(k in this.options)) {
        warn(`unknown light option "${k}"`, Object.keys(this.options));
        continue;
      }
      this.options[k] = options[k];
    }
    wake(true);
    return this;
  }
  get rgb() {
    return linear(this.options.color).map((c) => c * 2.7 * this.options.intensity * this.gain * mains.level);
  }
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
    if (!flicker || stillness()) {
      this.gain = 1;
      return this.move(dt);
    }
    if (now > this.gainAt) {
      this.gainAt = now + 70;
      this.gain = 1 - Math.random() * flicker * 0.6;
      relight = true;
    }
    this.move(dt);
    return "flicker";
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
};
function addLight(options) {
  if (lights.length >= MAX_LIGHTS) throw new Error(`[real3d] at most ${MAX_LIGHTS} lights`);
  const l = new Light(options);
  lights.push(l);
  return l;
}
var frame = 0;
var last = 0;
var relight = true;
function wake(all) {
  if (all) relight = true;
  if (!frame && typeof requestAnimationFrame === "function") {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}
var busyUntil = 0;
function follow(ms) {
  busyUntil = Math.max(busyUntil, performance.now() + ms);
  wake(true);
}
function tick(now) {
  const dt = last ? Math.min(0.04, (now - last) / 1e3) : 1 / 60;
  let moving = now < busyUntil;
  if (moving) relight = true;
  for (const l of lights) {
    const s = l.step(dt, now);
    if (s) moving = true;
    if (s === true) relight = true;
  }
  for (const el of elements) if (el.animate(dt, now)) moving = true;
  if (gpu.state !== "loading") {
    for (const h of hooks) if (h(dt, now)) moving = true;
  }
  if (flashes.length) {
    if (!relight) {
      for (const el of elements) if (el.visible && el.w && !el.needLight && near(el)) el.needLight = true;
    }
    moving = true;
  }
  if (lights[0] && relight) {
    const s = document.documentElement.style;
    s.setProperty("--r3d-light-x", lights[0].pos[0].toFixed(1) + "px");
    s.setProperty("--r3d-light-y", lights[0].pos[1].toFixed(1) + "px");
  }
  if (gpu.state === "ready") {
    const dirty = [];
    for (const el of elements) {
      if (relight) el.needLight = true;
      if (el.visible && el.needLight && el.w) dirty.push(el);
    }
    relight = false;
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
var ATLAS = 2048;
var sheet = null;
function copyOut() {
  const { width, height } = gpu.canvas;
  if (!sheet) {
    sheet = document.createElement("canvas").getContext("2d");
  }
  if (sheet.canvas.width !== width || sheet.canvas.height !== height) {
    sheet.canvas.width = width;
    sheet.canvas.height = height;
  }
  sheet.globalCompositeOperation = "copy";
  sheet.drawImage(gpu.canvas, 0, 0);
  return sheet.canvas;
}
function render(dirty) {
  const gl = gpu.gl;
  while (dirty.length) {
    let x = 0, y = 0, shelf2 = 0, width = 0;
    const tiles = [];
    while (dirty.length) {
      const el = dirty[0];
      if (x && x + el.cw > ATLAS) {
        x = 0;
        y += shelf2;
        shelf2 = 0;
      }
      if (y && y + el.ch > ATLAS) break;
      tiles.push({ el: dirty.shift(), x, y });
      x += el.cw;
      width = Math.max(width, x);
      shelf2 = Math.max(shelf2, el.ch);
    }
    const height = y + shelf2;
    if (gpu.canvas.width < width) gpu.canvas.width = Math.ceil(width / 256) * 256;
    if (gpu.canvas.height < height) gpu.canvas.height = Math.ceil(height / 256) * 256;
    gl.useProgram(gpu.geo.prog);
    for (const t of tiles) t.el.drawGeometry(gl, gpu.geo.u);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(gpu.lit.prog);
    for (const t of tiles) t.rect = t.el.canvas.getBoundingClientRect();
    for (const t of tiles) t.el.drawLight(gl, gpu.lit.u, t.x, t.y, t.rect);
    const art = copyOut();
    for (const t of tiles) t.el.present(art, t.x, art.height - t.y - t.el.ch);
  }
}

// src/effects.js
var HOT = ["#fffbe6", "#ffe890", "#ffc23e", "#ff8a1e", "#e2491a", "#8a2415"];
var FIRE = ["", "#3a0d0a", "#6b1a0c", "#a82d0e", "#dd5412", "#ff8a1e", "#ffbf3a", "#ffe67e", "#fff8dc"];
var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
var LIMIT = 420;
var rnd = (a, b) => a + Math.random() * (b - a);
var css = (c, k = 1) => "rgb(" + c.map((v) => Math.round(255 * Math.min(1, Math.max(0, v * k)) ** (1 / 2.2))).join(" ") + ")";
var ramp = (color) => {
  const c = linear(color);
  return ["#ffffff", css(c.map((v) => v * 0.5 + 0.5)), css(c), css(c), css(c, 0.45), css(c, 0.15)];
};
var KINDS = {
  sparks: { count: 18, g: 1500, drag: 0.5, life: [0.35, 0.95], speed: [160, 620], spread: 1.1, angle: -Math.PI / 2, ramp: HOT, trail: true, bounce: 0.42, light: 1 },
  embers: { count: 12, g: -90, drag: 0.9, life: [0.8, 2.2], speed: [20, 90], spread: 0.9, angle: -Math.PI / 2, ramp: HOT.slice(1), sway: 60, light: 0.5 },
  chips: { count: 10, g: 1300, drag: 0.6, life: [0.3, 0.7], speed: [90, 330], spread: 1.1, angle: -Math.PI / 2, bounce: 0.3, ramp: ["#b7b1a4", "#8f8c84", "#6b6862", "#4b4945"] },
  dust: { count: 16, g: -24, drag: 4, life: [0.25, 0.7], speed: [40, 190], spread: 0.5, angle: 0, size: 2, ramp: ["#c9c1b2", "#a29b8e", "#7b766d", "#5c5954"] },
  smoke: { count: 10, g: -70, drag: 1.6, life: [0.7, 1.7], speed: [8, 40], spread: 1, angle: -Math.PI / 2, size: 3, sway: 30, dither: true, ramp: ["#8d8a86", "#73716e", "#5b5a59", "#4a4a4b"] },
  glint: { count: 1, g: 0, drag: 0, life: [0.32, 0.32], speed: [0, 0], spread: 0, angle: 0, star: true, ramp: ["#ffffff"] }
};
var effectNames = ["sparks", "embers", "smoke", "fire"];
var layer = null;
var ctx = null;
var px = 3;
var covered = "";
var glowArt = null;
var live = [];
var bursts = /* @__PURE__ */ new Set();
var waves = [];
function glow() {
  if (glowArt) return glowArt;
  const R = 30;
  glowArt = document.createElement("canvas");
  glowArt.width = glowArt.height = R * 2;
  const c = glowArt.getContext("2d");
  for (let y = 0; y < R * 2; y++) for (let x = 0; x < R * 2; x++) {
    const v = Math.max(0, 1 - Math.hypot(x - R + 0.5, y - R + 0.5) / R) ** 1.8 * 5;
    const step = Math.floor(v + (BAYER[y % 4 * 4 + x % 4] + 0.5) / 16);
    if (step > 0) {
      c.fillStyle = `rgb(255 168 84 / ${step * 0.075})`;
      c.fillRect(x, y, 1, 1);
    }
  }
  return glowArt;
}
function stage() {
  const top = document.querySelectorAll("dialog[open], [popover]:popover-open:not(.r3d-fx)").length + "";
  if (!layer || !layer.isConnected) {
    layer = document.createElement("canvas");
    layer.className = "r3d-fx";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
    ctx = layer.getContext("2d");
    covered = null;
  }
  if (covered !== top) {
    covered = top;
    if (layer.showPopover) {
      layer.popover = "manual";
      if (layer.matches(":popover-open")) layer.hidePopover();
      layer.showPopover();
    }
  }
  px = config.pixel;
  const w = Math.ceil(innerWidth / px), h = Math.ceil(innerHeight / px);
  if (layer.width !== w || layer.height !== h) {
    layer.width = w;
    layer.height = h;
    layer.style.width = w * px + "px";
    layer.style.height = h * px + "px";
  }
}
function ledges(skip) {
  const modal = [...document.querySelectorAll("dialog:modal")].pop();
  const out = [{ l: -1e5, r: 1e5, y: innerHeight }];
  for (const c of elements) {
    if (!c.visible || !c.w || c.el === skip || modal && !modal.contains(c.el)) continue;
    const r = c.box.getBoundingClientRect();
    if (r.width > 20 && r.bottom > 0 && r.top < innerHeight) out.push({ l: r.left, r: r.right, y: r.top + 2 });
  }
  return out;
}
var off = (el) => !!(el && el.closest && el.closest('[data-r3d-effects="off"]'));
function burst(target, { kind = "sparks", count: count2, color, angle, spread: spread2, speed = 1, light: light2, from = "middle" } = {}) {
  const k = KINDS[kind];
  if (!k) return warn(`unknown effect "${kind}"`, Object.keys(KINDS));
  const el = typeof target === "string" ? document.querySelector(target) : target instanceof Element ? target : null;
  if (!el && !(target && "x" in target) || stillness() || document.hidden || !(config.effects > 0) || off(el)) return;
  const r = el ? el.getBoundingClientRect() : { left: target.x, right: target.x, top: target.y, bottom: target.y };
  if (r.bottom < -40 || r.top > innerHeight + 40) return;
  const y = from === "top" ? [r.top, r.top] : from === "bottom" ? [r.bottom, r.bottom] : [(r.top + r.bottom) / 2, (r.top + r.bottom) / 2];
  const wide = from !== "middle";
  stage();
  const n = Math.min(LIMIT - live.length, Math.round((count2 || k.count) * config.effects));
  const b = { left: n, light: null, seat: k.bounce ? ledges(el) : null };
  const tint = color ? ramp(color) : k.ramp;
  const a0 = angle === void 0 ? k.angle : angle * Math.PI / 180, s0 = spread2 === void 0 ? k.spread : spread2 * Math.PI / 360;
  for (let i = 0; i < n; i++) {
    const a = a0 + rnd(-s0, s0), v = rnd(...k.speed) * speed;
    const life = rnd(...k.life), x = wide ? rnd(r.left + 4, r.right - 4) : (r.left + r.right) / 2;
    live.push({ k, b, x, y: y[0], vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, age: 0, tint, phase: rnd(0, 6.3), hops: 0 });
  }
  const bright = light2 === void 0 ? k.light || 0 : Number(light2);
  if (bright && n > 0 && flashes.length < MAX_FLASHES) {
    b.light = { pos: [(r.left + r.right) / 2, y[0]], gain: 0, peak: bright, hue: linear(color || "#ffae52"), options: { height: 30, range: 120 }, get rgb() {
      return this.hue.map((c) => c * 5 * this.gain);
    } };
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
  for (const b of bursts) {
    b.sx = b.sy = b.hot = 0;
  }
  for (let i = live.length - 1; i >= 0; i--) {
    const p = live[i], k = p.k;
    p.age += dt;
    if (p.age >= p.life) {
      live[i] = live[live.length - 1];
      live.pop();
      if (--p.b.left <= 0) {
        bursts.delete(p.b);
        if (p.b.light) {
          flashes.splice(flashes.indexOf(p.b.light), 1);
          wake(true);
        }
      }
      continue;
    }
    const ox = p.x, oy = p.y, slow = Math.exp(-k.drag * dt);
    p.vx *= slow;
    p.vy = p.vy * slow + k.g * dt;
    p.x += (p.vx + (k.sway ? Math.sin(p.age * 5 + p.phase) * k.sway : 0)) * dt;
    p.y += p.vy * dt;
    if (p.b.seat && p.vy > 0 && k.bounce) {
      for (const s of p.b.seat) {
        if (oy > s.y || p.y < s.y || p.x < s.l || p.x > s.r) continue;
        p.y = s.y - 1;
        p.vy *= -k.bounce * rnd(0.6, 1.2);
        p.vx = p.vx * 0.7 + rnd(-40, 40);
        if (++p.hops > 4) p.age = p.life;
        break;
      }
    }
    const t = Math.min(0.999, p.age / p.life);
    const x = Math.floor(p.x / px), y = Math.floor(p.y / px);
    ctx.fillStyle = p.tint[Math.floor(t * p.tint.length)];
    if (k.star) {
      const n = [1, 2, 4, 3, 2, 1][Math.floor(t * 6)];
      ctx.fillRect(x - n, y, n * 2 + 1, 1);
      ctx.fillRect(x, y - n, 1, n * 2 + 1);
    } else if (k.dither) {
      const n = 3 + Math.floor(t * 5);
      for (let a = -n; a <= n; a++) for (let c = -n; c <= n; c++) {
        const solid = (1 - (a * a + c * c) / (n * n + 1)) * (1 - t) * 1.3;
        if (solid * 16 > BAYER[(y + c & 3) * 4 + (x + a & 3)] + 0.5) ctx.fillRect(x + a, y + c, 1, 1);
      }
    } else {
      const n = k.size ? t < 0.5 ? k.size : 1 : 1;
      if (k.trail) {
        const back = Math.min(5, Math.hypot(p.vx, p.vy) / 110);
        const m = Math.hypot(p.vx, p.vy) || 1;
        const head = ctx.fillStyle;
        ctx.fillStyle = p.tint[Math.min(p.tint.length - 1, Math.floor(t * p.tint.length) + 2)];
        for (let a = Math.floor(back); a > 0; a--) ctx.fillRect(Math.floor(x - p.vx / m * a), Math.floor(y - p.vy / m * a), 1, 1);
        ctx.fillStyle = head;
      }
      ctx.fillRect(x, y, n, n);
    }
    const heat = (1 - t) ** 1.5;
    p.b.sx += p.x * heat;
    p.b.sy += p.y * heat;
    p.b.hot += heat;
  }
  for (const b of bursts) {
    if (!b.light || !b.hot) continue;
    b.light.pos = [b.sx / b.hot, b.sy / b.hot];
    b.light.gain = b.light.peak * Math.min(1, b.hot / 5) * rnd(0.75, 1.1);
    ctx.globalAlpha = Math.min(1, b.light.gain);
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(glow(), Math.round(b.light.pos[0] / px) - 30, Math.round(b.light.pos[1] / px) - 30);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }
  if (!live.length && !waves.length) {
    layer.remove();
    layer = null;
    return false;
  }
  return true;
});
function wave(el, at, color) {
  if (stillness() || !(config.effects > 0) || off(el)) return;
  stage();
  const r = el.getBoundingClientRect(), p = at || { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const hue = linear(color || "#ffd08a");
  const w = {
    el,
    dx: p.x - r.left,
    dy: p.y - r.top,
    t: 0,
    reach: Math.hypot(Math.max(p.x - r.left, r.right - p.x), Math.max(p.y - r.top, r.bottom - p.y)),
    ink: css(hue),
    light: null,
    round: el.getAttribute("data-r3d-shape") === "round" || getComputedStyle(el).borderRadius === "50%"
  };
  if (flashes.length < MAX_FLASHES) {
    w.light = { pos: [p.x, p.y], gain: 1, options: { height: 40, range: 90 }, get rgb() {
      return hue.map((c) => c * 4 * this.gain);
    } };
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
      if (w.light) {
        flashes.splice(flashes.indexOf(w.light), 1);
        wake(true);
      }
      continue;
    }
    if (w.light) w.light.gain = 1 - w.t;
    const r = w.el.getBoundingClientRect(), x0 = Math.ceil(r.left / px), y0 = Math.ceil(r.top / px), x1 = Math.floor(r.right / px), y1 = Math.floor(r.bottom / px);
    const cx = (r.left + w.dx) / px, cy = (r.top + w.dy) / px, R = w.reach * Math.sqrt(w.t) / px, band = 7, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
    ctx.fillStyle = w.ink;
    ctx.globalAlpha = 0.75;
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = Math.max(0, x0); x < x1; x++) {
      const d = R - Math.hypot(x - cx, y - cy);
      if (d < 0 || d > band || w.round && ((x + 0.5 - x0 - rx) / rx) ** 2 + ((y + 0.5 - y0 - ry) / ry) ** 2 > 1) continue;
      if ((1 - d / band) * (1 - w.t) * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5) ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
}
var METAL = /^(steel|iron|brass)$/;
var centre = (c) => {
  const r = c.box.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};
function struck(c, at) {
  if (off(c.el) || !(config.effects > 0)) return;
  const p = at || centre(c);
  if (c.material === "stone" || c.material === "wood") return burst(p, { kind: "chips", color: css(c.look.color, 1.4), speed: 0.9 });
  burst(p, { count: METAL.test(c.material) ? 24 : 9, speed: METAL.test(c.material) ? 0.95 : 0.7, light: METAL.test(c.material) ? 1 : 0.6 });
}
function shine(c) {
  if (off(c.el) || !METAL.test(c.material) || c.def.native) return;
  const r = c.box.getBoundingClientRect();
  burst({ x: rnd(r.left + r.width * 0.15, r.right - r.width * 0.15), y: r.top + c.unit * 3 }, { kind: "glint" });
}
function contact(c) {
  if (off(c.el)) return;
  const ink = c.kind === "lamp" || c.kind === "checkbox" || c.kind === "switch" ? css(c.kind === "lamp" ? c.look.ink : c.look.fill) : void 0;
  burst(centre(c), { count: 6, speed: 0.55, color: ink, light: 0.6 });
}
function grind(c, dir, hot) {
  if (off(c.el)) return;
  const r = c.box.getBoundingClientRect();
  burst(
    { x: r.left + c.unit * 4 + (r.width - c.unit * 8) * c.slide, y: r.top + r.height * 0.55 },
    { count: hot ? 12 : 3, angle: dir > 0 ? -125 : -55, spread: 70, speed: hot ? 0.8 : 0.6, light: hot ? 1 : 0.5 }
  );
}
function jolt(el) {
  if (stillness() || !(config.effects > 0) || off(el) || !el.animate) return;
  el.animate([0, -6, 6, -4, 4, -2, 0].map((x) => ({ translate: `${x}px 0`, easing: "steps(1)" })), { duration: 280 });
  follow(320);
}
function shorted(c) {
  jolt(c.el);
  burst(centre(c), { count: 22, from: "middle" });
  setTimeout(() => c.el.isConnected && burst(centre(c), { kind: "smoke", count: 6 }), 140);
}
function ambient(c, dt, now) {
  const { fx } = c, still = stillness();
  if (!fx || !c.visible || off(c.el) || !(config.effects > 0)) {
    if (c.flames) stopFx(c);
    return false;
  }
  if (fx === "fire") return flames(c, now, still);
  if (still) return false;
  const modal = document.querySelector("dialog:modal");
  if (modal && !modal.contains(c.el)) return false;
  if (fx === "sparks") {
    if (!c.fxAt) c.fxAt = now + rnd(300, 1800);
    if (now >= c.fxAt) {
      c.fxAt = now + (Math.random() < 0.35 ? 110 : rnd(1400, 3800));
      const r = c.box.getBoundingClientRect();
      burst({ x: rnd(r.left + 8, r.right - 8), y: r.top + c.unit * 2 }, { count: Math.round(rnd(6, 18)) });
    }
    clearTimeout(c.fxTimer);
    c.fxTimer = setTimeout(() => wake(), Math.max(16, c.fxAt - now));
    return false;
  }
  if (now >= (c.fxAt || 0)) {
    c.fxAt = now + (fx === "smoke" ? 260 : 130);
    burst(c.box, { kind: fx, count: 1, from: "top", light: 0 });
  }
  return true;
}
function flames(c, now, still) {
  const w = c.w, h = 26;
  let f = c.flames;
  if (!f || f.w !== w) {
    if (f) c.stopFx();
    const canvas = document.createElement("canvas");
    canvas.className = "r3d-flames";
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = w;
    canvas.height = h;
    f = c.flames = { w, canvas, ctx: canvas.getContext("2d"), heat: new Uint8Array(w * h), at: 0, light: null };
    f.heat.fill(FIRE.length - 1, w * (h - 1));
    c.el.append(canvas);
    if (!still && flashes.length < MAX_FLASHES) {
      f.light = { pos: [0, 0], gain: 1, hue: linear("#ff9a40"), options: { height: 60, range: 190 }, get rgb() {
        return this.hue.map((v) => v * 4 * this.gain);
      } };
      flashes.push(f.light);
    }
    for (let i = 0; i < h; i++) spread(f, w, h, i * 55);
  }
  const s = f.canvas.style, u = c.unit;
  s.width = w * u + "px";
  s.height = h * u + "px";
  s.left = (c.box.offsetWidth - w * u) / 2 + "px";
  s.top = -(h - 2) * u + "px";
  if (now - f.at > 55) {
    f.at = now;
    spread(f, w, h, now);
    f.ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < w * h; i++) if (f.heat[i]) {
      f.ctx.fillStyle = FIRE[f.heat[i]];
      f.ctx.fillRect(i % w, i / w | 0, 1, 1);
    }
    if (f.light) f.light.gain = rnd(0.75, 1.1);
    if (!still && Math.random() < 0.25) burst(c.box, { kind: "embers", count: 1, from: "top", light: 0 });
  }
  if (f.light) {
    const r = c.box.getBoundingClientRect();
    f.light.pos = [r.left + r.width / 2, r.top - 20];
  }
  return !still;
}
function spread({ heat }, w, h, now) {
  const t = now / 1e3;
  for (let x = 0; x < w; x++) {
    const wave2 = Math.sin(x * 0.31 + t * 2.1) + Math.sin(x * 0.17 - t * 3.3) + Math.sin(x * 0.73 + t * 5.2) * 0.6;
    const chance = 0.4 - wave2 * 0.13 + Math.max(0, 5 - Math.min(x, w - 1 - x)) * 0.14;
    const lean = Math.sin(t * 1.3 + x * 0.05) * 0.5;
    for (let y = 1; y < h; y++) {
      const from = Math.min(w - 1, Math.max(0, x + (Math.random() < 0.3 ? Math.round(rnd(-1, 1) + lean) : 0)));
      heat[(y - 1) * w + x] = Math.max(0, heat[y * w + from] - (Math.random() < chance ? 1 : 0));
    }
  }
}
function stopFx(c) {
  clearTimeout(c.fxTimer);
  if (!c.flames) return;
  const { light: light2, canvas } = c.flames;
  if (light2 && flashes.includes(light2)) flashes.splice(flashes.indexOf(light2), 1);
  canvas.remove();
  c.flames = null;
  wake(true);
}
async function powerUp() {
  if (stillness() || !(config.effects > 0)) return;
  const dark = document.createElement("div");
  dark.className = "r3d-dark";
  document.body.append(dark);
  const at = (level) => {
    mains.level = level;
    dark.style.opacity = (1 - level) * 0.86;
    wake(true);
  };
  for (const [level, ms] of [[0, 260], [0.5, 70], [0.06, 260], [0.8, 110], [0.35, 190]]) {
    at(level);
    await new Promise((r) => setTimeout(r, ms));
  }
  at(1);
  dark.remove();
}
function initEffects() {
  document.addEventListener("pointerdown", (e) => {
    const el = e.target.closest && e.target.closest("[data-r3d-waves]");
    if (el && e.button === 0) wave(el, { x: e.clientX, y: e.clientY }, el.getAttribute("data-r3d-waves"));
  });
  const bottom = (r, side) => ({ x: side < 0 ? r.left : r.right, y: r.bottom - 6 });
  document.addEventListener("transitionend", (e) => {
    const d = e.target;
    if (e.propertyName !== "translate" || !d.matches || !d.matches('dialog[data-r3d="panel"][open]')) return;
    const r = d.getBoundingClientRect();
    if (d.matches(".r3d-drawer")) {
      const left = d.dataset.side === "left", x = left ? r.right : r.left;
      for (const y of [0.15, 0.5, 0.85]) burst({ x, y: r.top + r.height * y }, { count: 7, angle: left ? -20 : -160, spread: 80, light: y === 0.5 });
      return;
    }
    for (const side of [-1, 1]) {
      burst(bottom(r, side), { kind: "dust", angle: side < 0 ? 180 : 0 });
      burst(bottom(r, side), { count: 8, angle: side < 0 ? -150 : -30, spread: 60, light: 0.8 });
    }
  });
  document.addEventListener("animationend", (e) => {
    if (e.animationName !== "r3d-toast-in") return;
    const r = e.target.getBoundingClientRect();
    burst({ x: r.left, y: r.bottom - 8 }, { count: 12, angle: -150, spread: 80 });
  });
  document.addEventListener("toggle", (e) => {
    if (e.target.localName !== "details" || e.newState !== "open" || !e.target.querySelector(":scope > summary[data-r3d-ready]")) return;
    const r = e.target.firstElementChild.getBoundingClientRect();
    if (performance.now() > 1500) for (const side of [-1, 1]) burst(bottom(r, side), { kind: "dust", count: 6, angle: side < 0 ? 180 : 0, speed: 0.6 });
  }, true);
}

// src/kinds.js
var FLOOR = 0.5;
var HOUSING = 3;
var pressed = (travel, held) => (c) => c.disabled ? travel - 1 : c.down ? travel : c.on ? held : c.hover ? -1 : 0;
var keycap = {
  material: "plastic",
  press: true,
  maxZ: 10,
  min: (l, round, flat) => round ? [l.width + 24, l.width + 30] : flat ? [l.width + 18, l.height + 15] : [l.width + 22, l.height + 22],
  goal: pressed(5, 3),
  scene({ w, h, sink, shape, variant }) {
    if (variant === "flat") return { cap: [0, 0, w, h - 3], radii: [0, 0, 3], top: sink > 0 ? 1 : 2 - sink };
    const d = h - 6, r = Math.min(w, d) / 2;
    return { base: [0, 0, w, d], hole: [2, 2, w - 4, d - 4], cap: [3, 3, w - 6, d - 6], baseZ: [HOUSING, FLOOR], radii: shape === "round" ? [r, r - 2, r - 3] : [5, 4.5, 3.5], top: 9 - sink };
  }
};
var smallKey = (round, icon) => ({
  material: "iron",
  press: true,
  maxZ: 8,
  native: "input",
  lettering: "lit",
  icon,
  min: () => [18, 22],
  goal: pressed(4, 3),
  showLabel: (c) => c.on,
  scene({ w, sink }) {
    return {
      base: [0, 0, w, 18],
      hole: [2, 2, w - 4, 14],
      cap: [3, 3, w - 6, 12],
      baseZ: [HOUSING, FLOOR],
      radii: round ? [9, 7, 6] : [4, 3, 2.5],
      top: 7 - sink
    };
  }
});
var kinds = {
  button: keycap,
  tab: keycap,
  checkbox: smallKey(false, "check"),
  radio: smallKey(true, "dot"),
  // One key of a segmented control: a radio input with its label on the cap.
  segment: { ...keycap, material: "steel", native: "input", whole: true },
  knob: {
    material: "iron",
    maxZ: 10,
    native: "input",
    lettering: "lit",
    instant: true,
    dial: true,
    min: () => [28, 34],
    goal: (c) => c.disabled ? 2 : 0,
    scene: ({ sink }) => ({
      base: [0, 0, 28, 28],
      hole: [2, 2, 24, 24],
      cap: [3, 3, 22, 22],
      baseZ: [HOUSING, FLOOR],
      radii: [14, 12, 11],
      top: 9 - sink
    })
  },
  // A lit ball rolling around a dish.
  spinner: {
    material: "iron",
    maxZ: 5,
    lettering: "lit",
    glow: true,
    spin: true,
    min: () => [22, 25],
    scene({ sweep }) {
      const a = -sweep * Math.PI * 2;
      return {
        base: [0, 0, 22, 22],
        hole: [3, 3, 16, 16],
        cap: [Math.round(8.5 + Math.cos(a) * 5), Math.round(8.5 + Math.sin(a) * 5), 5, 5],
        baseZ: [HOUSING, FLOOR],
        radii: [11, 8, 2.5],
        top: 3
      };
    }
  },
  divider: {
    material: "iron",
    maxZ: 3,
    skin: true,
    min: () => [16, 7],
    scene: ({ w }) => ({ base: [0, 0, w, 5], hole: [2, 2, w - 4, 1], baseZ: [2, FLOOR], radii: [2, 0.5, 0] })
  },
  switch: {
    material: "steel",
    press: true,
    maxZ: 8,
    native: "input",
    icon: "grip",
    lettering: "engraved",
    min: () => [36, 22],
    goal: (c) => c.disabled ? 2 : c.down ? 1 : 0,
    scene({ w, slide, sink, on }) {
      return {
        base: [0, 0, w, 18],
        hole: [3, 3, w - 6, 12],
        cap: [4 + Math.round(slide * (w - 22)), 4, 14, 10],
        baseZ: [HOUSING, FLOOR],
        radii: [4, 2.5, 2],
        top: 6 - sink,
        fill: on ? [0, w] : null
      };
    }
  },
  slider: {
    material: "steel",
    maxZ: 9,
    native: "input",
    icon: "grip",
    lettering: "engraved",
    instant: true,
    drag: true,
    min: () => [60, 23],
    goal: (c) => c.disabled ? 2 : c.down ? 1 : 0,
    scene({ w, slide, sink, half, until }) {
      const x = Math.round(slide * (w - 13));
      if (half === 1) return { cap: [x, 0, 13, 16], radii: [3, 1, 2.5], top: 7 - sink };
      return {
        base: [0, 3, w, 10],
        hole: [3, 6, w - 6, 4],
        cap: [x, 0, 13, 16],
        baseZ: [2.5, FLOOR],
        radii: [3, 1, 2.5],
        top: 7 - sink,
        fill: half === 0 ? [x + 6, Math.round(until * (w - 13)) + 6] : [0, x + 6]
      };
    }
  },
  progress: {
    material: "iron",
    maxZ: 4,
    native: "progress",
    skin: true,
    min: () => [60, 17],
    scene({ w, h, slide, sweep }) {
      const x = 3 + (w - 6) * slide;
      return {
        base: [0, 0, w, h - 3],
        hole: [3, 3, w - 6, h - 9],
        baseZ: [HOUSING, FLOOR],
        radii: [3, 1.5, 0],
        segment: 5,
        fill: sweep === null ? [0, x] : [3 + (w + 12) * sweep - 24, 3 + (w + 12) * sweep]
      };
    }
  },
  field: {
    material: "iron",
    maxZ: 7,
    native: "input, textarea, select",
    lettering: "engraved",
    skin: true,
    min: () => [34, 20],
    goal: (c) => c.down ? 1 : 0,
    icon({ native: n }) {
      if (!n) return "";
      if (n.localName === "select") return n.multiple ? "" : "caret";
      return { date: "calendar", time: "clock", file: "upload" }[n.type] || (n.hasAttribute("list") || n.hasAttribute("data-r3d-list") ? "caret" : "");
    },
    scene({ w, h, sink, icon }) {
      const d = h - 3;
      return {
        base: [0, 0, w, d],
        hole: [3, 3, w - 6, d - 6],
        baseZ: [HOUSING, FLOOR],
        radii: [4, 2.5, 2],
        cap: icon ? [w - 18, 4, 14, d - 8] : null,
        top: 4 - sink
      };
    }
  },
  panel: {
    material: "iron",
    maxZ: 6,
    flat: true,
    surface: true,
    skin: true,
    min: () => [24, 22],
    scene({ w, h, variant, lift }) {
      return variant === "inset" ? { base: [0, 0, w, h - 3], hole: [4, 4, w - 8, h - 11], baseZ: [HOUSING, FLOOR], radii: [5, 2.5, 0] } : { cap: [0, 0, w, h - lift], radii: [0, 0, 4], top: lift };
    }
  },
  // Solid letters standing on whatever is behind them.
  text: {
    material: "steel",
    maxZ: 2,
    lettering: "raised",
    cutout: true,
    min: (l) => [l.width + 20, l.height + 17],
    scene: ({ w, h }) => ({ cap: [0, 0, w, h - 1], radii: [0, 0, 1], top: 1 })
  },
  badge: {
    material: "plastic",
    maxZ: 4,
    min: (l) => [l.width + 10, l.height + 10],
    scene: ({ w, h }) => ({ cap: [0, 0, w, h - 3], radii: [0, 0, 2.5], top: 3 })
  },
  lamp: {
    material: "iron",
    maxZ: 5,
    lettering: "lit",
    glow: true,
    ink: "#63e06a",
    min: () => [13, 15],
    scene: ({ w }) => ({
      base: [0, 0, w, 12],
      hole: [2, 2, w - 4, 8],
      cap: [3, 3, w - 6, 6],
      baseZ: [2, FLOOR],
      radii: [5.5, 4, 3],
      top: 4
    })
  }
};

// src/component.js
var MARGIN = 16;
var ABSENT = [-9999, -9999, 1, 1];
var OPTIONS = ["material", "color", "ink", "lettering", "textScale", "pixel", "shades", "dither", "icon", "variant", "on", "shape", "fx", "depth"];
var LIFT = [5, 2, 5, 7, 9, 11];
var CYCLE = ["amber", "ember", "sky", "fern"];
var FLICKER = [0, 1.5, 0.15, 0.15, 1.2, 0.4, 1.4];
var attribute = (k) => "data-r3d-" + k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
var WATCHED = OPTIONS.map(attribute).concat("disabled", "aria-disabled", "aria-pressed", "aria-selected", "aria-current", "aria-invalid", "value", "min", "max", "checked", "open");
var instances = /* @__PURE__ */ new WeakMap();
var get = (el) => instances.get(el);
function writeOptions(el, options) {
  for (const k of Object.keys(options || {})) {
    if (!OPTIONS.includes(k)) {
      warn(`unknown option "${k}"`, OPTIONS);
      continue;
    }
    const v = options[k];
    if (v === null || v === void 0 || v === "") el.removeAttribute(attribute(k));
    else el.setAttribute(attribute(k), v);
  }
}
function mount(el, kind, options) {
  if (typeof el === "string") el = document.querySelector(el);
  if (!(el instanceof HTMLElement)) throw new TypeError("[real3d] mount() needs an element or a selector that matches one");
  kind = kind || el.getAttribute("data-r3d");
  if (!Object.hasOwn(kinds, kind)) {
    warn(`unknown component "${kind}"`, Object.keys(kinds));
    return null;
  }
  let c = instances.get(el);
  if (c && c.kind !== kind) {
    c.destroy();
    c = null;
  }
  writeOptions(el, options);
  if (el.getAttribute("data-r3d") !== kind) el.setAttribute("data-r3d", kind);
  if (c) {
    if (options) c.refresh();
    return c;
  }
  c = new Component(el, kind);
  instances.set(el, c);
  elements.add(c);
  startGpu();
  wake();
  return c;
}
var Component = class {
  constructor(el, kind) {
    this.el = el;
    this.kind = kind;
    this.def = kinds[kind];
    this.canvas = document.createElement("canvas");
    this.canvas.className = "r3d-canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    this.ctx = this.canvas.getContext("2d");
    this.gpu = null;
    this.down = this.hover = this.on = false;
    this.sinkAt = this.sinkV = 0;
    this.slideAt = null;
    this.slideV = 0;
    this.sweep = null;
    this.pose = "";
    this.visible = true;
    this.abort = new AbortController();
    this.listen();
    this.resize = new ResizeObserver(() => this.measure());
    this.mutation = new MutationObserver(() => this.refresh());
    this.sight = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
      if (this.visible) this.invalidate();
    }, { rootMargin: "80px" });
    this.refresh();
    this.resize.observe(el);
    if (this.box !== el) this.resize.observe(this.box);
    if (this.def.cutout && el.parentElement) {
      this.room = new ResizeObserver(() => this.refresh());
      this.room.observe(el.parentElement);
    }
    this.sight.observe(this.canvas);
    const deep = !this.def.surface;
    this.mutation.observe(el, { attributes: true, attributeFilter: WATCHED, childList: true, characterData: deep, subtree: deep });
  }
  listen() {
    const { el, def } = this;
    const on = (target, type, fn) => target.addEventListener(type, fn, { signal: this.abort.signal });
    on(el, "animationstart", (e) => {
      if (e.animationName.startsWith("r3d-")) this.refresh();
    });
    for (const type of ["input", "change"]) on(el, type, () => this.refresh());
    on(document, "reset", () => setTimeout(() => this.refresh()));
    if (def.dial) this.listenDial(on);
    if (!def.press && !def.drag) return;
    const press = (at) => {
      if (this.disabled) return;
      clearTimeout(this.timer);
      this.down = true;
      this.downAt = performance.now();
      this.invalidate();
      if (def.press) setTimeout(() => struck(this, at), 45);
    };
    const release = () => {
      if (!this.down) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.down = false;
        this.invalidate();
      }, Math.max(0, 90 - (performance.now() - this.downAt)));
    };
    on(el, "pointerdown", (e) => {
      if (e.button === 0) press({ x: e.clientX, y: e.clientY });
    });
    on(window, "pointerup", release);
    on(window, "pointercancel", release);
    on(el, "pointerenter", (e) => {
      if (e.pointerType === "mouse") {
        this.hover = true;
        this.invalidate();
        if (def.press && !this.disabled) shine(this);
      }
    });
    on(el, "pointerleave", () => {
      this.hover = false;
      if (!def.drag) release();
      this.invalidate();
    });
    if (def.press) {
      const enter = !def.native;
      on(el, "keydown", (e) => {
        if (!e.repeat && (e.key === " " || enter && e.key === "Enter")) press();
      });
      on(el, "keyup", release);
      on(el, "focusout", release);
    }
  }
  // Drag up or right to turn up. Keys go to the native range input.
  listenDial(on) {
    const { el } = this;
    let from = null;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    on(el, "mousedown", (e) => e.preventDefault());
    on(el, "pointerdown", (e) => {
      if (e.button !== 0 || this.disabled || !this.native) return;
      this.native.focus({ focusVisible: false });
      el.setPointerCapture(e.pointerId);
      from = { x: e.clientX, y: e.clientY, slide: this.slide, value: this.native.value };
    });
    on(el, "pointermove", (e) => {
      if (!from) return;
      const n = this.native;
      const lo = parseFloat(n.min) || 0, hi = n.max === "" ? 100 : parseFloat(n.max);
      const slide = Math.min(1, Math.max(0, from.slide + (e.clientX - from.x + from.y - e.clientY) / 160));
      const before = n.value;
      setter.call(n, lo + slide * (hi - lo));
      if (n.value !== before) n.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const end = () => {
      if (from && this.native.value !== from.value) this.native.dispatchEvent(new Event("change", { bubbles: true }));
      from = null;
    };
    on(el, "pointerup", end);
    on(el, "pointercancel", end);
  }
  // DOM -> state. Attributes, text and the native control are the only truth.
  refresh() {
    const { el, def } = this;
    if (this.canvas.parentNode !== el) el.append(this.canvas);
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
    this.disabled = el.matches(":disabled") || el.getAttribute("aria-disabled") === "true" || !!(n && n.matches(":disabled"));
    this.on = raw("on") !== null ? raw("on") !== "false" : n && "checked" in n && /checkbox|radio/.test(n.type) ? n.checked : el.localName === "summary" && el.parentNode ? !!el.parentNode.open : ["aria-pressed", "aria-selected"].some((a) => el.getAttribute(a) === "true") || el.getAttribute("aria-current") === "page";
    if (def.glow && raw("on") === null) this.on = true;
    this.variant = raw("variant");
    if (n && n.indeterminate && n.type === "checkbox") this.on = true;
    this.lift = LIFT[Math.round(parseFloat(raw("depth"))) || 0] || 5;
    if (def.surface) this.style("--r3d-lift", this.variant === "inset" ? 5 : this.lift);
    const pair = this.kind === "slider" && el.parentElement && el.parentElement.classList.contains("r3d-range") ? el.parentElement.querySelectorAll(':scope > [data-r3d="slider"]') : [];
    this.half = pair.length === 2 ? [...pair].indexOf(el) : null;
    this.shape = raw("shape");
    const fx = raw("fx");
    if (fx && !effectNames.includes(fx)) warn(`unknown fx "${fx}"`, effectNames);
    if (fx !== this.fx) {
      stopFx(this);
      this.fx = effectNames.includes(fx) ? fx : null;
      this.fxAt = 0;
    }
    if (n && n.localName === "progress") {
      this.waiting = n.position < 0;
      this.slide = Math.max(0, n.position);
    } else if (n && n.type === "range") {
      const lo = parseFloat(n.min) || 0, hi = n.max === "" ? 100 : parseFloat(n.max);
      this.slide = hi > lo ? (n.value - lo) / (hi - lo) : 0;
      const top = this.half === 0 && pair[1].querySelector("input");
      this.until = top && hi > lo ? (top.value - lo) / (hi - lo) : 1;
    } else this.slide = this.on ? 1 : 0;
    if (this.slideAt === null || def.instant) this.slideAt = this.slide;
    if (def.spin) this.waiting = true;
    const picked = this.on && !this.disabled && (this.kind === "tab" || this.kind === "segment" || el.getAttribute("aria-current") === "page");
    const invalid = def.skin && !!n && n.getAttribute("aria-invalid") === "true";
    const mat = invalid ? materials.painted : picked ? materials.plastic : materials[pick("material", materials, def.material)];
    const custom = invalid ? "#d23a2c" : picked ? "#26282e" : raw("color") || config.color;
    const color = linear(custom || mat.color);
    const bright = luminance(color) > 0.2;
    const chosen = raw("ink") || config.ink || def.ink;
    const pale = chosen ? luminance(linear(chosen)) > 0.2 : !bright;
    const lettering = picked ? "lit" : pick("lettering", LETTERING, def.lettering || (pale ? "raised" : "engraved"));
    const lit = lettering === "lit";
    const ink = def.native && !def.whole && !lit ? "" : chosen || (lit ? "#ffb13b" : "");
    this.material = invalid || picked ? "plastic" : raw("material") || config.material || def.material;
    this.invalid = invalid;
    this.look = {
      color,
      accent: custom ? color.map((v) => v * 0.5) : linear(mat.accent),
      ink: linear(ink || (bright ? "#1d1512" : "#fff1d6")),
      fill: linear(chosen || "#ffb13b"),
      surface: [mat.metal, mat.rough, mat.grain, mat.bump],
      wear: mat.wear,
      texture: TEXTURES[mat.texture] || 0,
      lettering: LETTERING[lettering],
      shades: number("shades", 3, 64),
      dither: number("dither", 0, 1)
    };
    this.pixel = number("pixel", 1, 12);
    if (def.surface) {
      const dark = this.variant === "inset" || !bright;
      this.style("--r3d-on-surface", dark ? "#f4efe6" : "#17120f");
      this.style("--r3d-far", dark ? "rgb(0 0 0 / .85)" : "rgb(255 255 255 / .6)");
      this.style("--r3d-near", dark ? "rgb(255 255 255 / .22)" : "rgb(0 0 0 / .35)");
    }
    let icon = n && n.indeterminate && n.type === "checkbox" && "minus" || raw("icon") || (typeof def.icon === "function" ? def.icon(this) : def.icon) || "";
    if (icon && !Object.hasOwn(icons, icon)) {
      warn(`unknown icon "${icon}"`, Object.keys(icons));
      icon = "";
    }
    this.icon = icon;
    let words = "";
    if ((!def.native || def.whole) && !def.surface) {
      for (const node of el.childNodes) if (node !== this.canvas) words += node.textContent;
      words = words.replace(/\s+/g, " ").trim();
    }
    const scale = Math.round(number("textScale", 1, 8));
    const shown = def.dial ? this.slide.toFixed(3) : def.glow ? "glow" : !def.showLabel || def.showLabel(this);
    const fit = {};
    if (def.cutout && el.parentElement) {
      const css2 = getComputedStyle(el.parentElement);
      const room = el.parentElement.clientWidth - parseFloat(css2.paddingLeft) - parseFloat(css2.paddingRight);
      if (room > 0) fit.max = Math.floor(room / this.unitSize()) - def.min({ width: 0, height: 0 })[0];
      fit.align = getComputedStyle(el).textAlign === "center" ? "center" : "left";
    }
    const key2 = [words, scale, icon, shown, fit.max, fit.align].join("\n");
    if (key2 !== this.labelKey) {
      this.labelKey = key2;
      this.shown = shown;
      this.label = layoutLabel(words, scale, icon, fit);
      this.scale = this.label.scale;
      this.needLabel = true;
    }
    this.measure();
    if (this.settled) this.react(was);
    else this.settled = true;
  }
  // The state changed while the page was running: show it.
  react(was) {
    if (stillness() || !this.w || !this.visible) return;
    if (this.on && !was.on && !this.disabled) {
      this.flickAt = performance.now();
      this.flick = 0;
      if (!this.down && this.def.material && this.kind !== "tab") contact(this);
    }
    if (this.def.skin && this.invalid && !was.invalid) shorted(this);
    const moved = this.slide - was.slide;
    if (this.kind === "progress" && moved > 1e-3) grind(this, 1, true);
    if (this.kind === "slider" && this.down && moved && performance.now() - (this.ground || 0) > 40) {
      this.ground = performance.now();
      grind(this, moved, false);
    }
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
    const [minW, minH] = def.min(this.label, this.shape === "round", this.variant === "flat");
    this.style("--r3d-unit", unit + "px");
    this.style("--r3d-min-w", minW * unit + "px");
    this.style("--r3d-min-h", minH * unit + "px");
    const bw = box.offsetWidth, bh = box.offsetHeight;
    if (!bw || !bh) {
      this.w = 0;
      return;
    }
    const w = Math.max(minW, Math.round(bw / unit));
    const h = Math.max(minH, Math.round(bh / unit));
    if (!this.w) this.visible = true;
    const outer = box === el;
    const left = (outer ? -el.clientLeft : box.offsetLeft) + (bw - w * unit) / 2 - MARGIN * unit;
    const top = (outer ? -el.clientTop : box.offsetTop) + (bh - h * unit) / 2 - MARGIN * unit;
    const s = this.canvas.style;
    s.left = left + "px";
    s.top = top + "px";
    if (w !== this.w || h !== this.h || unit !== this.unit) {
      this.w = w;
      this.h = h;
      this.unit = unit;
      this.cw = w + MARGIN * 2;
      this.ch = h + MARGIN * 2;
      this.canvas.width = this.cw;
      this.canvas.height = this.ch;
      s.width = this.cw * unit + "px";
      s.height = this.ch * unit + "px";
      this.needSize = this.needLabel = true;
    }
    this.pose = "";
    this.invalidate();
  }
  invalidate() {
    this.needLight = true;
    wake();
  }
  // Springs towards what the state asks for. Returns true while moving.
  animate(dt, now) {
    if (!this.w) return false;
    const { def } = this;
    const still = stillness();
    let moving = !!this.fx && ambient(this, dt, now);
    if (this.flickAt) {
      const step = FLICKER[Math.floor((now - this.flickAt) / 45)];
      if (step === void 0) {
        this.flickAt = 0;
        this.flick = 1;
      } else {
        this.flick = step;
        moving = true;
      }
      this.needLight = true;
    }
    const spring = (at, v, goal, stiff, damp, eps) => {
      if (still) return [goal, 0];
      for (let i = 0; i < 4; i++) {
        v += ((goal - at) * stiff - v * damp) * (dt / 4);
        at += v * (dt / 4);
      }
      if (Math.abs(goal - at) < eps && Math.abs(v) < eps * 25) return [goal, 0];
      moving = true;
      return [at, v];
    };
    [this.sinkAt, this.sinkV] = spring(this.sinkAt, this.sinkV, def.goal ? def.goal(this) : 0, 1500, 46, 0.02);
    [this.slideAt, this.slideV] = def.instant ? [this.slide, 0] : spring(this.slideAt, this.slideV, this.slide, 700, 46, 2e-3);
    this.sweep = null;
    if (this.waiting) {
      this.sweep = still ? 0.6 : now / 1600 % 1;
      moving = moving || !still && this.visible;
    }
    const sink = Math.max(-1, Math.round(this.sinkAt));
    const s = def.scene({
      w: this.w,
      h: this.h,
      sink,
      slide: Math.min(1, Math.max(0, this.slideAt)),
      sweep: this.sweep,
      on: this.on,
      icon: this.icon,
      variant: this.variant,
      shape: this.shape,
      lift: this.lift,
      half: this.half,
      until: this.until
    });
    const pose = JSON.stringify(s);
    if (pose !== this.pose) {
      const outline = JSON.stringify([s.cap, s.top]);
      if (outline !== this.outline || !this.pose) this.needGeometry = true;
      this.pose = pose;
      this.outline = outline;
      const place = (r) => r ? [MARGIN + r[0] + r[2] / 2, MARGIN + r[1] + r[3] / 2, r[2] / 2, r[3] / 2] : ABSENT;
      this.scene = {
        base: place(s.base),
        hole: place(s.hole),
        cap: place(s.cap),
        baseZ: s.baseZ || [3, 0.5],
        radii: s.radii,
        top: s.top || 0,
        fill: s.fill ? [MARGIN + s.fill[0], MARGIN + s.fill[1]] : [0, 0],
        segment: s.segment || 0
      };
      this.capSize = s.cap ? [s.cap[2], s.cap[3]] : [1, 1];
      this.needLight = true;
    }
    return moving;
  }
  stopFx() {
    stopFx(this);
  }
  destroy() {
    stopFx(this);
    this.abort.abort();
    clearTimeout(this.timer);
    if (this.room) this.room.disconnect();
    this.resize.disconnect();
    this.mutation.disconnect();
    this.sight.disconnect();
    elements.delete(this);
    instances.delete(this.el);
    if (this.gpu && gpu.state === "ready") {
      for (const t of [this.gpu.g0, this.gpu.g1, this.gpu.label]) gpu.gl.deleteTexture(t);
      gpu.gl.deleteFramebuffer(this.gpu.fbo);
    }
    this.canvas.remove();
    this.el.removeAttribute("data-r3d-ready");
    for (const k of ["unit", "min-w", "min-h", "on-surface", "far", "near", "away-x", "away-y", "lift"]) this.el.style.removeProperty("--r3d-" + k);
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
      const texels = this.def.dial ? rasterMark(w, h, this.slide) : this.shown === "glow" ? new Uint8Array(w * h * 2).fill(255) : this.def.flat || !this.shown ? new Uint8Array(w * h * 2) : rasterLabel(this.label, w, h);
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
  drawLight(gl, u, x, y, rect) {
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
    const power = this.disabled ? 0.1 : def.glow ? this.on ? 1.3 : 0 : this.down || this.on ? 1.7 : this.hover ? 1.25 : 1;
    const flick = this.flick === void 0 ? 1 : this.flick;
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
    gl.uniform3fv(u.uInk, this.variant === "cycle" ? linear(CYCLE[Math.floor(performance.now() / 1600) % 4]) : look.ink);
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
  relief(rect, lamp2) {
    const dx = rect.left + rect.width / 2 - lamp2.pos[0], dy = rect.top + rect.height / 2 - lamp2.pos[1];
    const d = Math.hypot(dx, dy) + lamp2.options.height * 0.6;
    const host = this.el.closest(".r3d-labelled") || this.el;
    const x = Math.round(dx / d * 2.4) + "px", y = Math.round(dy / d * 2.4) + "px";
    if (host === this.reliefHost && x === this.reliefX && y === this.reliefY) return;
    this.reliefHost = host;
    this.reliefX = x;
    this.reliefY = y;
    host.style.setProperty("--r3d-away-x", x);
    host.style.setProperty("--r3d-away-y", y);
  }
  present(atlas, x, y) {
    const { cw, ch, el } = this;
    this.ctx.clearRect(0, 0, cw, ch);
    this.ctx.drawImage(atlas, x, y, cw, ch, 0, 0, cw, ch);
    if (!el.hasAttribute("data-r3d-ready")) el.setAttribute("data-r3d-ready", "");
  }
};

// src/leaving.js
var LEAVES = 'dialog[data-r3d="panel"], .r3d-menu[popover], .r3d-pop[popover]';
var FOLDS = "details > summary[data-r3d]";
function over(el, name, done) {
  const speed = getComputedStyle(el).getPropertyValue("--r3d-speed").trim();
  const ms = parseFloat(speed) * (speed.endsWith("ms") ? 1 : 1e3) || 0;
  follow(ms + 140);
  const end = (e) => {
    if (e && (e.target !== el || e.animationName !== name)) return;
    el.removeEventListener("animationend", end);
    clearTimeout(timer);
    done();
  };
  const timer = setTimeout(end, ms + 40);
  el.addEventListener("animationend", end);
}
function initClosing() {
  document.addEventListener("beforetoggle", (e) => {
    const el = e.target;
    if (!el.matches || !el.matches(LEAVES)) return;
    if (e.newState === "open") return el.removeAttribute("data-r3d-leaving");
    if (stillness()) return;
    el.style.setProperty("--r3d-show", getComputedStyle(el).display);
    let shade;
    if (el.localName === "dialog" && el.matches(":modal")) {
      shade = document.createElement("div");
      shade.className = "r3d-shade";
      shade.style.background = getComputedStyle(el, "::backdrop").backgroundColor;
      document.body.append(shade);
    }
    el.setAttribute("data-r3d-leaving", "");
    const mine = el.leaving = {};
    queueMicrotask(() => over(el, "r3d-leave", () => {
      if (shade) shade.remove();
      if (el.leaving !== mine) return;
      el.removeAttribute("data-r3d-leaving");
      el.style.removeProperty("--r3d-show");
    }));
  }, true);
}
function initShrinking() {
  const watch = new MutationObserver((list) => {
    for (const { target: el } of list) {
      if (!el.matches(".r3d-scale") || stillness()) continue;
      if (!el.hidden) {
        el.removeAttribute("data-r3d-shrink");
        continue;
      }
      if (el.hasAttribute("data-r3d-shrink")) continue;
      el.hidden = false;
      const show = getComputedStyle(el).display;
      el.hidden = true;
      watch.takeRecords();
      el.style.setProperty("--r3d-show", show);
      el.setAttribute("data-r3d-shrink", "");
      over(el, "r3d-shrink", () => {
        el.removeAttribute("data-r3d-shrink");
        el.style.removeProperty("--r3d-show");
      });
    }
  });
  watch.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
}
function initFolding() {
  const measure = (d) => {
    const now = d.offsetHeight, was = d.getAttribute("data-r3d-fold");
    const at = (state) => {
      d.setAttribute("data-r3d-fold", state);
      return d.offsetHeight;
    };
    const known = at("known"), full = at("auto");
    if (was) d.setAttribute("data-r3d-fold", was);
    else d.removeAttribute("data-r3d-fold");
    return { now: Math.max(0, 100 + now - known), full: 100 + full - known };
  };
  const starts = /* @__PURE__ */ new WeakMap();
  const fold = (d, name, from, to) => {
    d.style.setProperty("--r3d-from", from + "px");
    d.style.setProperty("--r3d-to", to + "px");
    d.setAttribute("data-r3d-fold", name);
    const mine = d.folding = {};
    over(d, "r3d-" + name, () => {
      if (d.folding !== mine) return;
      d.folding = null;
      d.removeAttribute("data-r3d-fold");
      d.style.removeProperty("--r3d-from");
      d.style.removeProperty("--r3d-to");
    });
  };
  document.addEventListener("click", (e) => {
    const s = e.target.closest && e.target.closest(FOLDS);
    if (!s || stillness()) return;
    const d = s.parentElement, group = d.name ? document.querySelectorAll(`details[name="${CSS.escape(d.name)}"]`) : [];
    for (const o of /* @__PURE__ */ new Set([d, ...group])) if (o.open || o.folding) starts.set(o, measure(o).now);
  }, true);
  new MutationObserver((list) => {
    if (stillness()) return;
    for (const { target: d } of list) {
      if (!d.matches("details:has(> summary[data-r3d])")) continue;
      if (d.matches(".r3d-reveal")) {
        starts.delete(d);
        if (d.open) d.removeAttribute("data-r3d-fold");
        else fold(d, "hold", 0, 0);
        continue;
      }
      const from = starts.get(d);
      starts.delete(d);
      if (d.open) fold(d, "unfold", from || 0, measure(d).full);
      else if (from) fold(d, "fold", from, 0);
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["open"] });
}
function initLeaving() {
  if (!CSS.supports("overlay", "auto")) {
    initClosing();
    initShrinking();
  }
  if (!CSS.supports("interpolate-size", "allow-keywords")) initFolding();
}

// src/widgets.js
var closest = (e, sel) => e.target && e.target.closest ? e.target.closest(sel) : null;
var make = (tag, props = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (v !== void 0 && v !== false) {
    if (k === "text") el.textContent = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids);
  return el;
};
var key = (icon, label) => make("button", { type: "button", "data-r3d": "button", "data-r3d-icon": icon, "data-r3d-pixel": 2, "data-r3d-material": "steel", "aria-label": label });
var mountAll = (root) => [root, ...root.querySelectorAll("[data-r3d]")].forEach((el) => el.hasAttribute("data-r3d") && mount(el));
function setValue(input, value) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value").set.call(input, value);
  for (const type of ["input", "change"]) input.dispatchEvent(new Event(type, { bubbles: true }));
}
function placeNear(pop2, anchor) {
  const r = anchor.getBoundingClientRect(), w = pop2.offsetWidth, h = pop2.offsetHeight;
  const up = r.bottom + 8 + h > innerHeight && r.top - h - 8 > 0;
  pop2.toggleAttribute("data-above", up);
  pop2.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.left)) + "px";
  pop2.style.top = (up ? r.top - h - 8 : r.bottom + 8) + "px";
}
var pop = null;
var popped = () => pop && pop.input;
function openPop(input, content, { auto = true, label, role = "dialog" }) {
  closePop(true);
  const el = make("div", { class: "r3d-pop", "data-r3d": "panel", popover: auto ? "auto" : "manual", role, "aria-label": label }, content);
  (input.closest("dialog") || document.body).append(el);
  mountAll(el);
  el.showPopover();
  pop = { el, input };
  placeNear(el, input);
  el.addEventListener("toggle", (e) => {
    if (e.newState === "closed") discard(el);
  });
  return el;
}
function discard(el) {
  if (pop && pop.el === el) pop = null;
  setTimeout(() => el.remove(), stillness() ? 0 : 400);
}
function closePop(now) {
  if (!pop) return;
  const { el } = pop;
  pop = null;
  if (el.matches(":popover-open")) el.hidePopover();
  if (now) el.remove();
}
var iso = (d) => `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
var parse = (s) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || "");
  return m ? new Date(+m[1], m[2] - 1, +m[3]) : null;
};
var lang = () => {
  const page = document.documentElement.lang, own = navigator.language || "";
  return !page || own.toLowerCase().startsWith(page.toLowerCase() + "-") ? own || void 0 : page;
};
function weekStart() {
  try {
    const l = new Intl.Locale(lang() || navigator.language);
    return (l.getWeekInfo ? l.getWeekInfo() : l.weekInfo).firstDay % 7;
  } catch {
    return 1;
  }
}
function openCalendar(input) {
  const chosen = parse(input.value);
  let at = chosen || /* @__PURE__ */ new Date();
  const lo = input.min, hi = input.max, first = weekStart();
  const closed = (input.getAttribute("data-r3d-closed") || "").split(",").filter(Boolean).map(Number);
  const inside = (d) => (!lo || iso(d) >= lo) && (!hi || iso(d) <= hi);
  const allowed = (d) => inside(d) && !closed.includes(d.getDay());
  let months = false;
  const title = make("button", { type: "button", class: "r3d-cal-title", "aria-live": "polite", "aria-label": "" });
  const prev = key("left", "Previous month"), next = key("right", "Next month");
  const head = make("div", { class: "r3d-cal-head" }, prev, title, next);
  const grid = make("div", { class: "r3d-cal", role: "grid" });
  const long = new Intl.DateTimeFormat(lang(), { dateStyle: "full" });
  const draw = (focus) => {
    title.textContent = new Intl.DateTimeFormat(lang(), months ? { year: "numeric" } : { month: "long", year: "numeric" }).format(at);
    title.setAttribute("aria-label", title.textContent + (months ? "" : ", choose a month"));
    prev.setAttribute("aria-label", months ? "Previous year" : "Previous month");
    next.setAttribute("aria-label", months ? "Next year" : "Next month");
    grid.classList.toggle("r3d-months", months);
    if (months) {
      const last2 = (m) => new Date(at.getFullYear(), m + 1, 0), name = new Intl.DateTimeFormat(lang(), { month: "short" });
      grid.replaceChildren(...Array.from({ length: 4 }, (_, r) => make("div", { role: "row" }, ...[0, 1, 2].map((c) => {
        const m = r * 3 + c;
        return make("button", {
          type: "button",
          role: "gridcell",
          "data-month": m,
          text: name.format(last2(m)),
          tabindex: m === at.getMonth() ? 0 : -1,
          "aria-selected": m === at.getMonth() ? "true" : void 0,
          disabled: !!(lo && iso(last2(m)) < lo || hi && iso(new Date(at.getFullYear(), m, 1)) > hi)
        });
      }))));
      if (focus) grid.querySelector('[tabindex="0"]').focus();
      return;
    }
    const start2 = new Date(at.getFullYear(), at.getMonth(), 1);
    start2.setDate(1 - (start2.getDay() - first + 7) % 7);
    const day = (n) => new Date(start2.getFullYear(), start2.getMonth(), start2.getDate() + n);
    const names2 = make("div", { role: "row" }, ...Array.from({ length: 7 }, (_, i) => make("span", {
      role: "columnheader",
      "aria-label": new Intl.DateTimeFormat(lang(), { weekday: "long" }).format(day(i)),
      text: new Intl.DateTimeFormat(lang(), { weekday: "short" }).format(day(i)).slice(0, 2)
    })));
    const weeks = Array.from({ length: 6 }, (_, w) => make("div", { role: "row" }, ...Array.from({ length: 7 }, (_2, i) => {
      const d = day(w * 7 + i);
      return make("button", {
        type: "button",
        role: "gridcell",
        "data-day": iso(d),
        text: d.getDate(),
        "aria-label": long.format(d),
        disabled: !allowed(d),
        tabindex: iso(d) === iso(at) ? 0 : -1,
        "aria-selected": chosen && iso(d) === iso(chosen) ? "true" : void 0,
        "aria-current": iso(d) === iso(/* @__PURE__ */ new Date()) ? "date" : void 0,
        "data-other": d.getMonth() !== at.getMonth()
      });
    })));
    grid.replaceChildren(names2, ...weeks);
    if (focus) {
      const b = grid.querySelector(`[data-day="${iso(at)}"]`);
      if (b) b.focus();
    }
  };
  const month = (n) => {
    const d = new Date(at.getFullYear(), at.getMonth() + n + 1, 0);
    d.setDate(Math.min(at.getDate(), d.getDate()));
    at = d;
  };
  prev.addEventListener("click", () => {
    month(months ? -12 : -1);
    draw();
  });
  next.addEventListener("click", () => {
    month(months ? 12 : 1);
    draw();
  });
  title.addEventListener("click", () => {
    months = !months;
    draw(true);
  });
  grid.addEventListener("click", (e) => {
    const b = closest(e, "[data-month]");
    if (b) {
      month(b.dataset.month - at.getMonth());
      months = false;
      draw(true);
    }
  });
  grid.addEventListener("click", (e) => {
    const b = closest(e, "[data-day]");
    if (b) {
      setValue(input, b.dataset.day);
      closePop();
      input.focus();
    }
  });
  grid.addEventListener("keydown", (e) => {
    if (months) {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3, PageUp: -12, PageDown: 12 }[e.key];
      if (step) {
        e.preventDefault();
        month(step);
        draw(true);
      }
      return;
    }
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -((at.getDay() - first + 7) % 7), End: 6 - (at.getDay() - first + 7) % 7 }[e.key];
    const before = at;
    if (by !== void 0) at = new Date(at.getFullYear(), at.getMonth(), at.getDate() + by);
    else if (e.key === "PageUp") month(-1);
    else if (e.key === "PageDown") month(1);
    else return;
    e.preventDefault();
    if (!inside(at)) at = before;
    draw(true);
  });
  draw();
  openPop(input, make("div", {}, head, grid), { label: "Choose a date" });
  draw(true);
}
function openClock(input) {
  const [h = "", m = ""] = input.value.split(":");
  let hour = h, minute = m;
  const step = Math.max(1, Math.round((parseFloat(input.step) || 300) / 60));
  const name = (n) => new Intl.DateTimeFormat(lang(), { hour: "numeric" }).format(new Date(2e3, 0, 1, n));
  const column = (label, values, text, get2, pick) => {
    const box = make("div", { role: "listbox", "aria-label": label, class: "r3d-clock-column" });
    const draw = () => box.replaceChildren(...values.map((v) => make("button", { type: "button", role: "option", "aria-selected": String(v === get2()), text: text(v), tabindex: v === (get2() || values[0]) ? 0 : -1, "data-v": v })));
    box.addEventListener("click", (e) => {
      const b = closest(e, "[data-v]");
      if (b) pick(b.dataset.v, draw);
    });
    box.addEventListener("keydown", (e) => {
      const all = [...box.children], i = all.indexOf(document.activeElement);
      const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
      if (all[to]) {
        e.preventDefault();
        all[to].focus();
      }
    });
    draw();
    return box;
  };
  const two = (n) => String(n).padStart(2, "0");
  const hours = column("Hour", Array.from({ length: 24 }, (_, i) => two(i)), (v) => name(+v), () => hour, (v, draw) => {
    hour = v;
    draw();
    setValue(input, `${hour}:${minute || "00"}`);
    minutes.querySelector('[tabindex="0"]').focus();
  });
  const minutes = column("Minute", Array.from({ length: Math.ceil(60 / step) }, (_, i) => two(i * step)), (v) => v, () => minute, (v) => {
    minute = v;
    setValue(input, `${hour || "12"}:${minute}`);
    closePop();
    input.focus();
  });
  const el = openPop(input, make("div", { class: "r3d-clock" }, hours, minutes), { label: "Choose a time" });
  for (const c of [minutes, hours]) {
    const b = c.querySelector('[aria-selected="true"]') || c.firstElementChild;
    b.scrollIntoView({ block: "nearest" });
    b.focus();
  }
}
var PICKER = '[data-r3d="field"] > input:is([type="date"], [type="time"])';
var openPicker = (input) => {
  if (!input.disabled && !input.readOnly) (input.type === "date" ? openCalendar : openClock)(input);
};
function initPickers() {
  let wasOpen = null;
  document.addEventListener("pointerdown", () => {
    wasOpen = pop && pop.input;
  }, true);
  document.addEventListener("click", (e) => {
    const input = closest(e, PICKER);
    if (!input) return;
    e.preventDefault();
    if (wasOpen === input) {
      wasOpen = null;
      return closePop();
    }
    openPicker(input);
  });
  document.addEventListener("keydown", (e) => {
    const input = closest(e, PICKER);
    if (input && (e.key === " " || e.key === "F4" || e.altKey && e.key === "ArrowDown")) {
      e.preventDefault();
      openPicker(input);
    }
  });
}
var ids = 0;
function initSuggest() {
  const SUGGEST = '[data-r3d="field"] > input:is([list], [data-r3d-list])';
  const options = (input) => {
    const list = document.getElementById(input.getAttribute("data-r3d-list"));
    const q = input.value.trim().toLowerCase();
    const all = list ? [...list.querySelectorAll("option")].map((o) => ({ text: o.value || o.textContent, image: o.getAttribute("data-image") })) : [];
    const begins = (o) => o.text.toLowerCase().startsWith(q), found = all.filter((o) => o.text.toLowerCase().includes(q));
    if (input.getAttribute("data-r3d-sort") !== "none") found.sort((a, b) => begins(b) - begins(a));
    return found.slice(0, 8);
  };
  const shut = (input) => {
    if (pop && pop.input === input) closePop();
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  };
  const show = (input) => {
    const found = options(input);
    if (!found.length || found.length === 1 && found[0].text === input.value) return shut(input);
    const rows = found.map((v, i) => make("div", { role: "option", id: `r3d-opt-${ids}-${i}`, "aria-selected": "false" }, ...v.image ? [make("img", { src: v.image, alt: "" })] : [], v.text));
    ids++;
    if (pop && pop.input === input) pop.el.querySelector(".r3d-options").replaceChildren(...rows);
    else {
      const el = openPop(input, make("div", { class: "r3d-options", role: "listbox", id: `r3d-list-${ids}` }, ...rows), { auto: false, role: "presentation" });
      el.style.minWidth = input.offsetWidth + "px";
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const o = closest(e, '[role="option"]');
        if (o) {
          setValue(input, o.textContent);
          shut(input);
        }
      });
    }
    input.setAttribute("aria-controls", pop.el.querySelector(".r3d-options").id);
    input.setAttribute("aria-expanded", "true");
  };
  document.addEventListener("focusin", (e) => {
    const input = closest(e, SUGGEST);
    if (!input || !input.hasAttribute("list")) return;
    input.setAttribute("data-r3d-list", input.getAttribute("list"));
    input.removeAttribute("list");
    for (const [k, v] of [["role", "combobox"], ["aria-autocomplete", "list"], ["aria-expanded", "false"], ["autocomplete", "off"]]) input.setAttribute(k, v);
  });
  document.addEventListener("input", (e) => {
    const i = closest(e, SUGGEST);
    if (i && i === document.activeElement && e.isTrusted) show(i);
  });
  document.addEventListener("click", (e) => {
    const i = closest(e, SUGGEST);
    if (i && !(pop && pop.input === i)) show(i);
  });
  document.addEventListener("focusout", (e) => {
    const i = closest(e, SUGGEST);
    if (i) shut(i);
  });
  document.addEventListener("keydown", (e) => {
    const input = closest(e, SUGGEST);
    if (!input) return;
    const open = pop && pop.input === input;
    const all = open ? [...pop.el.querySelectorAll('[role="option"]')] : [];
    const i = all.findIndex((o) => o.getAttribute("aria-selected") === "true");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show(input);
      const to = (i + (e.key === "ArrowDown" ? 1 : -1) + all.length + (i < 0 && e.key === "ArrowUp" ? 1 : 0)) % all.length;
      all.forEach((o, n) => o.setAttribute("aria-selected", String(n === to)));
      input.setAttribute("aria-activedescendant", all[to].id);
    } else if (e.key === "Enter" && open && i >= 0) {
      e.preventDefault();
      e.stopPropagation();
      setValue(input, all[i].textContent);
      shut(input);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      shut(input);
    }
  }, true);
}
function count(input) {
  for (const out of document.querySelectorAll(`[data-r3d-count="${CSS.escape(input.id)}"]`)) {
    const text = `${input.value.length}${input.maxLength > 0 ? " / " + input.maxLength : ""}`;
    if (out.textContent !== text) out.textContent = text;
  }
}
function initEntry() {
  document.addEventListener("input", (e) => {
    if (e.target.id) count(e.target);
  });
  document.addEventListener("focusin", (e) => {
    if (e.target.id && "value" in e.target) count(e.target);
  });
  document.addEventListener("keydown", (e) => {
    const box = closest(e, ".r3d-chips[data-name]");
    if (!box || e.target.localName !== "input") return;
    const tags = box.querySelectorAll(".r3d-tag");
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const v = e.target.value.trim();
      if (!v || [...box.querySelectorAll('input[type="hidden"]')].some((h) => h.value === v)) return;
      box.insertBefore(make("span", { class: "r3d-tag" }, v, make("button", { type: "button", "aria-label": `Remove ${v}`, text: "×" }), make("input", { type: "hidden", name: box.dataset.name, value: v })), e.target.closest("[data-r3d]"));
      setValue(e.target, "");
    } else if (e.key === "Backspace" && !e.target.value && tags.length) tags[tags.length - 1].remove();
  });
  document.addEventListener("click", (e) => {
    const b = closest(e, ".r3d-chips[data-name] .r3d-tag button");
    if (b) {
      const box = b.closest(".r3d-chips");
      b.closest(".r3d-tag").remove();
      box.querySelector('input:not([type="hidden"])').focus();
    }
  });
  document.addEventListener("mousedown", (e) => {
    const o = closest(e, '[data-r3d="field"] > select[multiple] option');
    if (!o || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const s = o.closest("select"), at = s.scrollTop;
    if (s.disabled || o.disabled) return;
    o.selected = !o.selected;
    s.focus();
    s.scrollTop = at;
    for (const type of ["input", "change"]) s.dispatchEvent(new Event(type, { bubbles: true }));
  });
}
function lightbox(src, alt = "") {
  const shut = make("button", { "data-r3d": "button", "data-r3d-material": "steel", "data-r3d-pixel": 2, text: "Close" });
  const d = make(
    "dialog",
    { "data-r3d": "panel", class: "r3d-lightbox", "aria-label": alt || "Image" },
    make("figure", { "data-r3d": "panel", "data-r3d-variant": "inset", class: "r3d-frame" }, make("img", { src, alt })),
    make("form", { method: "dialog" }, shut)
  );
  document.body.append(d);
  mountAll(d);
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  });
  d.addEventListener("close", () => setTimeout(() => d.remove(), stillness() ? 0 : 400));
  d.showModal();
}
function initMedia() {
  document.addEventListener("click", (e) => {
    const z = closest(e, ".r3d-zoom");
    const img = z && z.querySelector("img");
    if (img) lightbox(z.dataset.full || img.currentSrc || img.src, img.alt);
    const hold = closest(e, "[data-r3d-pause]");
    if (hold) {
      const c = hold.closest(".r3d-carousel"), paused = c.toggleAttribute("data-paused");
      hold.setAttribute("data-r3d-icon", paused ? "play" : "pause");
      hold.setAttribute("aria-label", paused ? "Play slides" : "Pause slides");
    }
  });
  setInterval(() => {
    if (document.hidden || stillness()) return;
    for (const c of document.querySelectorAll(".r3d-carousel[data-r3d-auto]:not([data-paused])")) {
      if (c.matches(":hover, :focus-within")) {
        c.slideAt = performance.now();
        continue;
      }
      c.slideAt = c.slideAt || performance.now();
      if (performance.now() - c.slideAt < Number(c.dataset.r3dAuto || c.getAttribute("data-r3d-auto"))) continue;
      c.slideAt = performance.now();
      const t = c.querySelector(".r3d-track");
      if (t.scrollLeft + t.clientWidth >= t.scrollWidth - 4) t.scrollTo({ left: 0, behavior: "smooth" });
      else t.scrollBy({ left: t.firstElementChild.offsetWidth, behavior: "smooth" });
    }
  }, 250);
}
function initSpy() {
  let due = 0;
  const look = () => {
    due = 0;
    for (const nav of document.querySelectorAll("[data-r3d-spy]")) {
      const links = [...nav.querySelectorAll('a[href^="#"]')].map((a) => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]).filter((p) => p[1]);
      let on = links[0];
      for (const p of links) if (p[1].getBoundingClientRect().top < innerHeight * 0.35) on = p;
      if (links.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) on = links[links.length - 1];
      for (const p of links) if (p === on) p[0].setAttribute("aria-current", "true");
      else p[0].removeAttribute("aria-current");
    }
  };
  const ask = () => {
    if (!due) due = requestAnimationFrame(look);
  };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  ask();
}
function spotlight(target, { title, text, button = "Got it" } = {}) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  return new Promise((done) => {
    if (!el) return done();
    el.scrollIntoView({ block: "center" });
    const note = make(
      "div",
      { "data-r3d": "panel" },
      make("strong", { text: title || "" }),
      make("p", { text: text || "" }),
      make("form", { method: "dialog" }, make("button", { "data-r3d": "button", "data-r3d-pixel": 2, text: button }))
    );
    const d = make("dialog", { class: "r3d-spotlight", "aria-label": title || "Tip" }, note);
    document.body.append(d);
    mountAll(d);
    d.showModal();
    const lamp2 = lights[0], before = { anchor: lamp2.options.anchor, follow: lamp2.options.follow };
    lamp2.set({ anchor: el, follow: false });
    const place = () => {
      const r = el.getBoundingClientRect();
      d.style.setProperty("--x", r.left + r.width / 2 + "px");
      d.style.setProperty("--y", r.top + r.height / 2 + "px");
      d.style.setProperty("--r", Math.max(r.width, r.height) / 2 + 28 + "px");
      const below = r.bottom + 36 + note.offsetHeight < innerHeight;
      note.style.left = Math.max(12, Math.min(innerWidth - note.offsetWidth - 12, r.left)) + "px";
      note.style.top = (below ? r.bottom + 36 : Math.max(12, r.top - note.offsetHeight - 36)) + "px";
      follow(200);
    };
    place();
    addEventListener("resize", place);
    d.addEventListener("close", () => {
      removeEventListener("resize", place);
      lamp2.set(before);
      d.remove();
      done();
    });
  });
}
var themes = {
  workshop: { ground: "#454a50", text: "#f0ece4", lamp: { color: "#ffe2b8", intensity: 1 }, ambient: 1 },
  night: { ground: "#1d2130", text: "#e6e8f2", lamp: { color: "#ffd09a", intensity: 1.25 }, ambient: 0.5 },
  foundry: { ground: "#4a332c", text: "#f6e8dc", lamp: { color: "#ffab66", intensity: 1.15 }, ambient: 0.8 },
  moss: { ground: "#3d4a3e", text: "#eef0e2", lamp: { color: "#fff0c0", intensity: 1 }, ambient: 1 },
  daylight: { ground: "#c9c5b8", text: "#1f1c19", lamp: { color: "#fff6e4", intensity: 1 }, ambient: 1.35, light: true }
};
function theme(name) {
  const t = themes[name];
  if (!t) return console.warn(`[real3d] unknown theme "${name}". Valid: ${Object.keys(themes).join(", ")}.`);
  const root = document.documentElement;
  root.setAttribute("data-r3d-theme", t.light ? "light" : "dark");
  root.style.setProperty("--r3d-ground", t.ground);
  root.style.setProperty("--r3d-text", t.text);
  configure({ ambient: t.ambient });
  lights[0].set(t.lamp);
}
function initWidgets() {
  initPickers();
  initSuggest();
  initEntry();
  initMedia();
  initSpy();
}

// src/site.js
var SELECT = '[data-r3d="field"]:not([data-r3d-native]) > select:not([multiple])';
function optionRow(o, props) {
  const row = make("div", { role: "option", ...props });
  const image = o.getAttribute("data-image");
  if (image) row.append(make("img", { src: image, alt: "" }));
  row.append(o.label || o.textContent);
  return row;
}
function openSelect(select) {
  const rows = [], list = make("div", { class: "r3d-options", role: "listbox", "aria-label": "Options" });
  const add = (o, into) => {
    if (o.hidden) return;
    const row = optionRow(o, { tabindex: -1, "aria-selected": String(o.selected), "aria-disabled": o.disabled || o.parentNode.localName === "optgroup" && o.parentNode.disabled ? "true" : void 0 });
    row.option = o;
    rows.push(row);
    into.append(row);
  };
  for (const node of select.children) {
    if (node.localName === "option") add(node, list);
    else if (node.localName === "optgroup") {
      const group = make("div", { role: "group", "aria-label": node.label }, make("strong", { text: node.label, "aria-hidden": "true" }));
      for (const o of node.children) add(o, group);
      list.append(group);
    }
  }
  const el = openPop(select, list, { role: "presentation" });
  el.style.minWidth = select.offsetWidth + "px";
  const choose = (row) => {
    if (!row || row.getAttribute("aria-disabled")) return;
    const changed = !row.option.selected;
    row.option.selected = true;
    closePop();
    select.focus();
    if (changed) for (const type of ["input", "change"]) select.dispatchEvent(new Event(type, { bubbles: true }));
  };
  list.addEventListener("click", (e) => choose(closest(e, '[role="option"]')));
  let typed = "", timer;
  list.addEventListener("keydown", (e) => {
    const free = rows.filter((r) => !r.getAttribute("aria-disabled")), i = free.indexOf(document.activeElement);
    let to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: free.length - 1, PageDown: Math.min(i + 8, free.length - 1), PageUp: Math.max(i - 8, 0) }[e.key];
    if (e.key === "Enter" || e.key === " " && !typed) {
      e.preventDefault();
      return choose(document.activeElement);
    }
    if (e.key === "Tab") {
      closePop();
      return select.focus();
    }
    if (to === void 0 && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        typed = "";
      }, 700);
      typed += e.key.toLowerCase();
      const hit = free.findIndex((r) => r.textContent.trim().toLowerCase().startsWith(typed));
      if (hit >= 0) to = hit;
    }
    if (free[to]) {
      e.preventDefault();
      free[to].focus();
    }
  });
  (rows.find((r) => r.option.selected) || rows[0] || list).focus();
}
function initSelect() {
  let touch = false, wasOpen = null;
  document.addEventListener("pointerdown", (e) => {
    touch = e.pointerType === "touch";
    wasOpen = popped();
  }, true);
  document.addEventListener("mousedown", (e) => {
    const s = closest(e, SELECT);
    if (s && !touch && e.button === 0) {
      e.preventDefault();
      s.focus();
    }
  });
  document.addEventListener("click", (e) => {
    const s = closest(e, SELECT);
    if (!s || touch || s.disabled) return;
    if (wasOpen === s) {
      wasOpen = null;
      return closePop();
    }
    openSelect(s);
  });
  document.addEventListener("keydown", (e) => {
    const s = closest(e, SELECT);
    if (s && !s.disabled && (e.key === " " || e.key === "Enter" || e.key === "F4" || e.altKey && e.key === "ArrowDown")) {
      e.preventDefault();
      openSelect(s);
    }
  });
}
function initRange() {
  let met = null;
  document.addEventListener("input", (e) => {
    const box = closest(e, ".r3d-range");
    if (!box || e.target.type !== "range") return;
    const [lo, hi] = box.querySelectorAll('input[type="range"]');
    if (!hi) return;
    const v = +e.target.value;
    if (met !== null) {
      lo.value = Math.min(v, met);
      hi.value = Math.max(v, met);
    } else if (+lo.value > +hi.value) {
      if (e.target === lo) lo.value = hi.value;
      else hi.value = lo.value;
    }
    refresh(lo);
    refresh(hi);
  }, true);
  const start2 = (e) => {
    const box = closest(e, ".r3d-range"), [lo, hi] = box ? box.querySelectorAll('input[type="range"]') : [];
    met = hi && lo.value === hi.value ? +lo.value : null;
  };
  document.addEventListener("pointerdown", start2, true);
  document.addEventListener("keydown", () => {
    met = null;
  }, true);
  document.addEventListener("pointerdown", (e) => {
    const box = e.target.matches && e.target.matches(".r3d-range") ? e.target : null;
    const both = box ? [...box.querySelectorAll('input[type="range"]')] : [];
    if (!both[1] || both[0].disabled || e.button) return;
    const r = box.getBoundingClientRect(), min = +(both[0].min || 0), max = +(both[0].max || 100);
    const thumb = parseFloat(getComputedStyle(both[0], "::-webkit-slider-thumb").width) || 0, size = thumb < r.width / 2 ? thumb : 0;
    const flip = getComputedStyle(box).direction === "rtl";
    const value = (x) => {
      const f = Math.min(1, Math.max(0, (x - r.left - size / 2) / (r.width - size)));
      return min + (flip ? 1 - f : f) * (max - min);
    };
    const v = value(e.clientX), [a, b] = both.map((n) => Math.abs(+n.value - v));
    const on = a === b ? both[v > +both[0].value ? 1 : 0] : both[a < b ? 0 : 1], from = on.value;
    const move = (x) => {
      const was = on.value;
      on.value = value(x);
      if (on.value !== was) on.dispatchEvent(new Event("input", { bubbles: true }));
    };
    met = null;
    e.preventDefault();
    on.focus({ preventScroll: true });
    move(e.clientX);
    box.setPointerCapture(e.pointerId);
    const drag = (m) => move(m.clientX);
    box.addEventListener("pointermove", drag);
    box.addEventListener("lostpointercapture", () => {
      box.removeEventListener("pointermove", drag);
      if (on.value !== from) on.dispatchEvent(new Event("change", { bubbles: true }));
    }, { once: true });
  });
}
function initDials() {
  const set = (dial, open) => {
    if (dial.hasAttribute("data-open") === open) return;
    dial.toggleAttribute("data-open", open);
    dial.querySelector("[aria-expanded]").setAttribute("aria-expanded", open);
    follow(500);
    if (open) burst(dial.querySelector("[aria-expanded]"), { count: 10, speed: 0.8 });
  };
  document.addEventListener("click", (e) => {
    const on = closest(e, ".r3d-dial"), main = closest(e, ".r3d-dial > [aria-expanded]");
    for (const d of document.querySelectorAll(".r3d-dial[data-open]")) if (d !== on) set(d, false);
    if (main) set(on, e.pointerType === "mouse" && on.hasAttribute("data-hover") ? true : !on.hasAttribute("data-open"));
    else if (on && closest(e, "button, a")) set(on, false);
  });
  document.addEventListener("pointerover", (e) => {
    const d = closest(e, ".r3d-dial[data-hover]");
    if (d && e.pointerType === "mouse") set(d, true);
  });
  document.addEventListener("pointerout", (e) => {
    const d = closest(e, ".r3d-dial[data-hover]");
    if (d && e.pointerType === "mouse" && !d.contains(e.relatedTarget)) set(d, false);
  });
  document.addEventListener("keydown", (e) => {
    const d = closest(e, ".r3d-dial[data-open]");
    if (d && e.key === "Escape") {
      set(d, false);
      d.querySelector("[aria-expanded]").focus();
    }
  });
  document.addEventListener("pointerover", (e) => {
    const b = closest(e, "[data-r3d-hover][popovertarget]");
    const menu = b && e.pointerType === "mouse" && document.getElementById(b.getAttribute("popovertarget"));
    if (menu && !menu.matches(":popover-open")) menu.showPopover();
  });
}
var rings = /* @__PURE__ */ new WeakMap();
function ring(el) {
  if (rings.has(el)) return rings.get(el);
  const list = el.querySelector(".r3d-ring");
  if (!list || !list.children.length) return null;
  const s = { at: 0, to: 0, frame: 0 };
  rings.set(el, s);
  const items = () => [...list.children];
  const place = () => {
    const all = items(), n = all.length, w = Math.min(el.clientWidth * 0.4, 460);
    all.forEach((it, i) => {
      const a = (i - s.at) / n * Math.PI * 2, near2 = (Math.cos(a) + 1) / 2;
      const size = Math.round((0.42 + near2 * 0.58) * 24) / 24;
      it.style.transform = `translate(-50%, 0) translate(${Math.round(Math.sin(a) * w / 3) * 3}px, ${Math.round((near2 - 1) * 70 / 3) * 3}px) scale(${size})`;
      it.style.zIndex = Math.round(near2 * 100);
      it.style.filter = near2 > 0.97 ? "" : `brightness(${0.35 + Math.round(near2 * 8) / 8 * 0.65})`;
      const front = i === (Math.round(s.to) % n + n) % n;
      it.toggleAttribute("data-front", front);
      it.inert = !front;
    });
  };
  const run = () => {
    const d = s.to - s.at;
    s.at = stillness() || Math.abs(d) < 4e-3 ? s.to : s.at + d * 0.16;
    place();
    follow(80);
    s.frame = s.at === s.to ? 0 : requestAnimationFrame(run);
  };
  s.go = (to, now) => {
    s.to = to;
    if (now) s.at = to;
    if (!s.frame) s.frame = requestAnimationFrame(run);
  };
  s.turn = (by) => {
    s.go(Math.round(s.to) + by);
    const n = items().length;
    el.dispatchEvent(new CustomEvent("r3d-change", { bubbles: true, detail: (Math.round(s.to) % n + n) % n }));
  };
  s.items = items;
  let from = null;
  el.addEventListener("pointerdown", (e) => {
    if (e.button === 0 && !closest(e, "button, a, input")) from = { x: e.clientX, to: s.to };
  });
  addEventListener("pointermove", (e) => {
    if (from) {
      s.moved = Math.abs(e.clientX - from.x) > 6;
      s.go(from.to - (e.clientX - from.x) / Math.max(120, el.clientWidth * 0.3), true);
    }
  });
  const drop2 = () => {
    if (from) {
      from = null;
      s.turn(0);
    }
  };
  addEventListener("pointerup", drop2);
  addEventListener("pointercancel", drop2);
  new ResizeObserver(place).observe(el);
  new MutationObserver(place).observe(list, { childList: true });
  el.addEventListener("click", (e) => {
    if (s.moved) {
      s.moved = false;
      return;
    }
    if (closest(e, "[data-front], button, a")) return;
    const r = el.getBoundingClientRect();
    s.turn(e.clientX < r.left + r.width / 2 ? -1 : 1);
  });
  place();
  return s;
}
function initRings() {
  document.addEventListener("click", (e) => {
    const b = closest(e, ".r3d-coverflow [data-r3d-turn]");
    const s = b && ring(b.closest(".r3d-coverflow"));
    if (s) s.turn(Number(b.getAttribute("data-r3d-turn")));
  });
  document.addEventListener("keydown", (e) => {
    const el = closest(e, ".r3d-coverflow"), by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (el && by && e.target === el) {
      e.preventDefault();
      ring(el).turn(by);
    }
  });
}
function dots(box) {
  const carousel = box.closest(".r3d-carousel"), track = carousel && carousel.querySelector(".r3d-track");
  if (!track || box.tracked === track) return;
  box.tracked = track;
  const draw = () => {
    const n = track.children.length, gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const stride = track.firstElementChild ? track.firstElementChild.offsetWidth + gap : 1, at = Math.min(n - 1, Math.round(track.scrollLeft / stride));
    if (box.children.length !== n) box.replaceChildren(...Array.from({ length: n }, (_, i) => make("button", { type: "button", "aria-label": `Slide ${i + 1}` })));
    [...box.children].forEach((b, i) => i === at ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
  };
  box.classList.add("r3d-dots");
  box.addEventListener("click", (e) => {
    const i = [...box.children].indexOf(e.target);
    if (i >= 0) track.scrollTo({ left: track.children[i].offsetLeft - track.children[0].offsetLeft, behavior: stillness() ? "auto" : "smooth" });
  });
  track.addEventListener("scroll", draw, { passive: true });
  new ResizeObserver(draw).observe(track);
}
function initPanes() {
  let timer;
  document.addEventListener("scroll", (e) => {
    const panes = e.target;
    if (!panes.classList || !panes.classList.contains("r3d-panes")) return;
    follow(60);
    clearTimeout(timer);
    timer = setTimeout(() => {
      const pane = panes.children[Math.round(panes.scrollLeft / panes.clientWidth)];
      const tab = pane && document.getElementById(pane.getAttribute("aria-labelledby"));
      if (tab && tab.getAttribute("aria-selected") !== "true") tab.click();
    }, 120);
  }, { capture: true, passive: true });
}
function initSwipe() {
  let s = null;
  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || closest(e, 'input, select, textarea, button:not([role]), [data-r3d="slider"], [data-r3d="knob"]')) return;
    const el = closest(e, ".r3d-toasts > div, [data-r3d-swipe]") || e.pointerType === "touch" && closest(e, "dialog.r3d-drawer");
    if (el) s = { el, x: e.clientX, y: e.clientY, at: performance.now(), id: e.pointerId, on: false };
  });
  document.addEventListener("pointermove", (e) => {
    if (!s || e.pointerId !== s.id) return;
    let dx = e.clientX - s.x;
    if (!s.on) {
      if (Math.abs(e.clientY - s.y) > 12) {
        s = null;
        return;
      }
      if (Math.abs(dx) < 10) return;
      s.on = true;
      s.el.style.transition = "none";
      s.el.style.userSelect = "none";
    }
    if (s.el.matches(".r3d-drawer")) dx = s.el.dataset.side === "left" ? Math.min(0, dx) : Math.max(0, dx);
    s.dx = dx;
    s.el.style.translate = `${Math.round(dx / 3) * 3}px 0`;
    if (!s.el.matches(".r3d-drawer")) s.el.style.opacity = Math.max(0.2, 1 - Math.round(Math.abs(dx) / s.el.offsetWidth * 6) / 6);
    follow(60);
  });
  const end = (e) => {
    if (!s || e.pointerId !== s.id) return;
    const { el, on, dx = 0, at } = s;
    s = null;
    if (!on) return;
    const fast = Math.abs(dx) / (performance.now() - at) > 0.6;
    const gone = e.type === "pointerup" && (Math.abs(dx) > el.offsetWidth * 0.4 || fast && Math.abs(dx) > 40);
    const still = (c) => {
      c.stopPropagation();
      c.preventDefault();
    };
    addEventListener("click", still, true);
    setTimeout(() => removeEventListener("click", still, true), 40);
    const reset = () => {
      for (const k of ["translate", "opacity", "transition", "user-select"]) el.style.removeProperty(k);
      follow(300);
    };
    if (!gone) return reset();
    if (el.matches(".r3d-drawer")) {
      reset();
      el.close();
      return;
    }
    if (el.matches(".r3d-toasts > div")) {
      el.dispatchEvent(new CustomEvent("r3d-close"));
      return;
    }
    if (!el.dispatchEvent(new CustomEvent("r3d-dismiss", { bubbles: true, cancelable: true }))) return reset();
    burst(el, { kind: "dust", count: 10 });
    const h = el.offsetHeight;
    const shut = el.animate([{ height: h + "px" }, { height: "0px" }], { duration: stillness() ? 0 : 180, easing: "steps(6)" });
    el.style.overflow = "hidden";
    el.style.padding = "0";
    shut.onfinish = () => el.remove();
  };
  document.addEventListener("dragstart", (e) => {
    if (closest(e, "[data-r3d-swipe], .r3d-coverflow")) e.preventDefault();
  });
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  let edge = null;
  document.addEventListener("touchstart", (e) => {
    const x = e.touches[0].clientX, side = x < 28 ? "left" : x > innerWidth - 28 ? "right" : "";
    edge = side && !document.querySelector("dialog:modal") ? { x, side } : null;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (!edge || Math.abs(e.touches[0].clientX - edge.x) < 48) return;
    const { side } = edge;
    edge = null;
    const d = [...document.querySelectorAll("dialog.r3d-drawer[data-r3d-edge]")].find((x) => (x.dataset.side || "right") === side);
    if (d && !d.open && d.dispatchEvent(new CustomEvent("r3d-edge", { cancelable: true }))) d.showModal();
  }, { passive: true });
}
function initClose() {
  document.addEventListener("click", (e) => {
    const b = closest(e, "[data-r3d-close]");
    const el = b && b.closest(b.getAttribute("data-r3d-close") || '[data-r3d="panel"], .r3d-tag');
    if (!el) return;
    if (el.localName === "dialog") return el.close();
    if (el.dispatchEvent(new CustomEvent("r3d-dismiss", { bubbles: true, cancelable: true }))) {
      burst(el, { kind: "dust" });
      el.remove();
    }
  });
}
function adopt(node) {
  const each = (sel, fn) => {
    if (node.matches && node.matches(sel)) fn(node);
    if (node.querySelectorAll) node.querySelectorAll(sel).forEach(fn);
  };
  each(".r3d-coverflow", ring);
  each("[data-r3d-dots]", dots);
}
function initParts() {
  initSelect();
  initRange();
  initDials();
  initRings();
  initPanes();
  initSwipe();
  initClose();
  adopt(document);
}

// src/index.js
var version = "0.5.0";
var ready = false;
var scanning = false;
var lamp = null;
var light = {
  set(options) {
    init();
    lamp.set(options);
    return light;
  },
  get options() {
    return lamp ? lamp.options : null;
  }
};
function init() {
  if (ready) return;
  ready = true;
  lamp = addLight({ follow: true });
  const track = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.inside = true;
    wake();
  };
  addEventListener("pointermove", track, { passive: true });
  addEventListener("pointerdown", track, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => {
    pointer.inside = false;
    wake();
  });
  addEventListener("scroll", () => wake(true), { passive: true, capture: true });
  addEventListener("resize", () => {
    for (const c of elements) c.measure();
    wake(true);
  });
  stillness();
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => wake(true));
  initTips();
  initMenus();
  initSteppers();
  initSite();
  initLeaving();
  initWidgets();
  initEffects();
  initParts();
  const moves = /^(translate|transform|scale|margin-top|block-size|height)$/;
  document.addEventListener("transitionrun", (e) => {
    if (moves.test(e.propertyName)) follow(600);
  });
  document.addEventListener("animationstart", (e) => {
    if (/^r3d-(toast|rise|pop|sheet|appear)/.test(e.animationName)) follow(400);
  });
  new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) if (n.nodeType === 1 && n.isConnected) adopt(n);
    if (scanning) {
      for (const r of records) {
        if (r.type === "attributes") {
          const c = get(r.target);
          if (r.target.hasAttribute("data-r3d") && !r.target.closest("[data-r3d-ignore]")) mount(r.target);
          else if (c) c.destroy();
        } else {
          for (const n of r.addedNodes) if (n.nodeType === 1 && n.isConnected) scan(n);
        }
      }
    }
    for (const c of elements) if (!c.el.isConnected) c.destroy();
    wake(true);
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-r3d"] });
}
function mount2(el, kind, options) {
  init();
  return mount(el, kind, options);
}
function unmount(el) {
  const c = get(el);
  if (c) c.destroy();
}
function refresh(el) {
  const c = get(el) || get(el.closest("[data-r3d]"));
  if (c) c.refresh();
}
function scan(node = document) {
  init();
  const wanted = (el) => !el.closest("[data-r3d-ignore]");
  if (node.matches && node.matches("[data-r3d]") && wanted(node)) mount(node);
  node.querySelectorAll("[data-r3d]").forEach((el) => wanted(el) && mount(el));
  node.querySelectorAll("[data-r3d-count]").forEach((out) => {
    const i = document.getElementById(out.getAttribute("data-r3d-count"));
    if (i) count(i);
  });
}
function start() {
  if (scanning) return;
  scanning = true;
  scan();
  document.addEventListener("click", (e) => {
    const tab = e.target.closest && e.target.closest('[role="tablist"] > [data-r3d="tab"]');
    if (tab && !tab.hasAttribute("href")) selectTab(tab);
  });
  document.addEventListener("keydown", (e) => {
    const tab = e.target.closest && e.target.closest('[role="tablist"] > [data-r3d="tab"]');
    const next = tab && neighbourTab(tab, e.key);
    if (next) {
      e.preventDefault();
      next.focus();
      selectTab(next);
    }
  });
}
function neighbourTab(tab, key2) {
  const tabs = [...tab.parentNode.children].filter((t) => t.getAttribute("role") === "tab" && !t.disabled);
  const i = tabs.indexOf(tab), n = tabs.length;
  const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[key2];
  return to === void 0 ? null : tabs[to];
}
function selectTab(tab) {
  for (const t of tab.parentNode.children) {
    if (t.getAttribute("role") !== "tab") continue;
    const chosen = t === tab;
    t.setAttribute("aria-selected", chosen);
    t.tabIndex = chosen ? 0 : -1;
    const panel = document.getElementById(t.getAttribute("aria-controls"));
    const panes = panel && panel.parentElement.matches(".r3d-panes") ? panel.parentElement : null;
    if (panes) {
      const left = panel.offsetLeft - panes.firstElementChild.offsetLeft;
      if (chosen && Math.abs(panes.scrollLeft - left) > panes.clientWidth / 2) panes.scrollTo({ left, behavior: stillness() ? "auto" : "smooth" });
    } else if (panel) panel.hidden = !chosen;
  }
  tab.dispatchEvent(new Event("change", { bubbles: true }));
}
function configure(options) {
  for (const k of Object.keys(options)) {
    if (!(k in config)) {
      warn(`unknown setting "${k}"`, Object.keys(config));
      continue;
    }
    config[k] = options[k];
  }
  for (const c of elements) c.refresh();
}
function defineMaterial(name, spec) {
  const base = materials.plastic;
  for (const k of Object.keys(spec)) if (!(k in base)) warn(`unknown material field "${k}"`, Object.keys(base));
  if (spec.texture && !Object.hasOwn(TEXTURES, spec.texture)) warn(`unknown texture "${spec.texture}"`, Object.keys(TEXTURES));
  materials[name] = { ...base, ...spec, accent: spec.accent || spec.color || base.accent };
  for (const c of elements) c.refresh();
}
function defineIcon(name, rows) {
  icons[name] = rows;
  for (const c of elements) c.refresh();
}
function addLight2(options) {
  init();
  return addLight(options);
}
var names = {
  get components() {
    return Object.keys(kinds);
  },
  get materials() {
    return Object.keys(materials);
  },
  get icons() {
    return Object.keys(icons);
  }
};
function raise(el) {
  if (!el.showPopover) return;
  el.popover = "manual";
  if (el.matches(":popover-open")) el.hidePopover();
  el.showPopover();
}
var shelf;
function toast(message, { material, color, duration = 4e3, action, onClose } = {}) {
  init();
  if (!shelf || !shelf.isConnected) {
    shelf = document.createElement("div");
    shelf.className = "r3d-toasts";
    shelf.setAttribute("role", "status");
    document.body.append(shelf);
  }
  const el = document.createElement("div");
  el.append(message);
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = action.label;
    for (const [k, v] of [["data-r3d", "button"], ["data-r3d-pixel", 2], ["data-r3d-material", "steel"]]) b.setAttribute(k, v);
    b.addEventListener("click", () => {
      if (action.onClick) action.onClick();
    });
    el.className = "r3d-toast-action";
    el.append(b);
  }
  shelf.append(el);
  raise(shelf);
  mount(el, "panel", { material, color });
  el.querySelectorAll("[data-r3d]").forEach((x) => mount(x));
  const close = () => {
    clearTimeout(timer);
    if (el.hasAttribute("data-leaving")) return;
    el.setAttribute("data-leaving", "");
    if (onClose) onClose();
    setTimeout(() => {
      el.remove();
      if (!shelf.children.length) shelf.remove();
    }, stillness() ? 0 : 200);
  };
  const timer = duration ? setTimeout(close, duration) : 0;
  el.addEventListener("click", close);
  el.addEventListener("r3d-close", close);
  return close;
}
function clearToasts() {
  if (shelf) for (const el of [...shelf.children]) el.dispatchEvent(new CustomEvent("r3d-close"));
}
function initMenus() {
  const items = (menu) => [...menu.querySelectorAll('[role^="menuitem"]:not(:disabled, [aria-disabled="true"])')];
  const opener = (menu) => document.querySelector(`[popovertarget="${CSS.escape(menu.id)}"]`);
  const place = (menu) => {
    const by = opener(menu);
    if (!by) return;
    const r = by.getBoundingClientRect(), m = menu.getBoundingClientRect();
    const below = r.bottom + 8, above = r.top - m.height - 8;
    menu.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - m.width - 8, r.left)) + "px";
    const up = below + m.height > innerHeight && above > 0;
    menu.style.top = (up ? above : below) + "px";
    menu.toggleAttribute("data-above", up);
  };
  document.addEventListener("toggle", (e) => {
    const menu = e.target;
    if (!menu.matches || !menu.matches(".r3d-menu") || e.newState !== "open") return;
    place(menu);
    const first = items(menu)[0];
    if (first) first.focus();
  }, true);
  const keepUp = () => document.querySelectorAll(".r3d-menu:popover-open").forEach(place);
  addEventListener("scroll", keepUp, { passive: true, capture: true });
  addEventListener("resize", keepUp);
  document.addEventListener("click", (e) => {
    const item = e.target.closest && e.target.closest('.r3d-menu [role^="menuitem"]');
    if (item && item.getAttribute("aria-disabled") !== "true") item.closest(".r3d-menu").hidePopover();
  });
  document.addEventListener("keydown", (e) => {
    const menu = e.target.closest && e.target.closest(".r3d-menu");
    if (!menu) return;
    if (e.key === "Tab") return menu.hidePopover();
    const all = items(menu), i = all.indexOf(document.activeElement), n = all.length;
    let to = { ArrowDown: (i + 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to === void 0 && e.key.length === 1 && e.key !== " ") {
      const hit = [...all.slice(i + 1), ...all.slice(0, i + 1)].find((x) => x.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
      if (hit) to = all.indexOf(hit);
    }
    if (to === void 0 || !n) return;
    e.preventDefault();
    all[to].focus();
  });
}
function initSite() {
  const within = (e, sel) => e.target.closest ? e.target.closest(sel) : null;
  const setNav = (bar, open) => {
    bar.toggleAttribute("data-open", open);
    const t = bar.querySelector(".r3d-nav-toggle");
    if (t) t.setAttribute("aria-expanded", open);
  };
  document.addEventListener("click", (e) => {
    const toggle = within(e, ".r3d-nav-toggle");
    if (toggle) {
      const bar = toggle.closest(".r3d-navbar");
      setNav(bar, !bar.hasAttribute("data-open"));
      return;
    }
    const link = within(e, ".r3d-navbar[data-open] .r3d-nav a");
    if (link) setNav(link.closest(".r3d-navbar"), false);
    const arrow = within(e, "[data-r3d-scroll]");
    const track = arrow && arrow.closest(".r3d-carousel").querySelector(".r3d-track");
    if (track && track.firstElementChild) {
      const stride = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
      track.scrollBy({ left: stride * Number(arrow.getAttribute("data-r3d-scroll")), behavior: stillness() ? "auto" : "smooth" });
    }
  });
  document.addEventListener("keydown", (e) => {
    const bar = e.key === "Escape" && within(e, ".r3d-navbar[data-open]");
    if (bar) {
      setNav(bar, false);
      bar.querySelector(".r3d-nav-toggle").focus();
    }
  });
}
function initSteppers() {
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".r3d-stepper [data-r3d-step]");
    const input = b && b.closest(".r3d-stepper").querySelector("input");
    if (!input || input.disabled || input.readOnly) return;
    const before = input.value;
    if (Number(b.getAttribute("data-r3d-step")) > 0) input.stepUp();
    else input.stepDown();
    if (input.value === before) return;
    for (const type of ["input", "change"]) input.dispatchEvent(new Event(type, { bubbles: true }));
  });
}
function initTips() {
  let tip, owner, timer;
  const hide = () => {
    clearTimeout(timer);
    if (owner) owner.removeAttribute("aria-describedby");
    owner = null;
    if (tip) {
      tip.remove();
      tip = null;
    }
  };
  const show = (el) => {
    hide();
    owner = el;
    tip = document.createElement("div");
    tip.id = "r3d-tip";
    tip.className = "r3d-tip";
    tip.setAttribute("role", "tooltip");
    const from = /^#/.test(el.getAttribute("data-r3d-tip")) && document.querySelector(el.getAttribute("data-r3d-tip"));
    if (from && from.content) tip.append(from.content.cloneNode(true));
    else tip.textContent = el.getAttribute("data-r3d-tip");
    document.body.append(tip);
    raise(tip);
    mount(tip, "panel", { pixel: 2 });
    tip.querySelectorAll("[data-r3d]").forEach((x) => mount(x));
    el.setAttribute("aria-describedby", tip.id);
    const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
    const side = el.getAttribute("data-r3d-tip-side");
    if (side === "left" || side === "right") {
      const x = side === "left" ? r.left - t.width - 12 : r.right + 12;
      if (x > 8 && x + t.width < document.documentElement.clientWidth - 8) {
        tip.style.left = x + "px";
        tip.style.top = Math.max(8, r.top + (r.height - t.height) / 2) + "px";
        return;
      }
    }
    const above = side === "bottom" && r.bottom + 10 + t.height < innerHeight ? 0 : r.top - t.height - 10;
    tip.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - t.width - 8, r.left + (r.width - t.width) / 2)) + "px";
    tip.style.top = (above > 8 ? above : r.bottom + 10) + "px";
  };
  const owning = (e) => e.target.closest ? e.target.closest("[data-r3d-tip]") : null;
  document.addEventListener("pointerover", (e) => {
    const el = owning(e);
    if (el === owner || e.pointerType === "touch") return;
    if (el) {
      clearTimeout(timer);
      timer = setTimeout(() => show(el), 350);
    } else hide();
  });
  document.addEventListener("focusin", (e) => {
    const el = owning(e);
    if (el && e.target.matches(":focus-visible")) show(el);
  });
  document.addEventListener("focusout", hide);
  document.addEventListener("pointerdown", hide);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });
}
function theme2(name) {
  init();
  theme(name);
}
function spotlight2(target, options) {
  init();
  return spotlight(target, options);
}
export {
  Light,
  addLight2 as addLight,
  burst,
  clearToasts,
  configure,
  count,
  defineIcon,
  defineMaterial,
  jolt,
  light,
  lightbox,
  lights,
  mount2 as mount,
  names,
  neighbourTab,
  palette,
  powerUp,
  refresh,
  scan,
  spotlight2 as spotlight,
  start,
  theme2 as theme,
  themes,
  toast,
  unmount,
  version,
  wave
};
