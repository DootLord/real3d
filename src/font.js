// The built-in typefaces and icons, and how a label becomes a texture.
//
// BLOCK: heavy condensed capitals, 6 x 9, for anything drawn in 3D. Strokes are
// two pixels thick both ways so each has a lit and a shaded edge. One character
// of ROW per row. Lower case is drawn as capitals.
const ROW = {
  0: '......', 1: '######', 2: '#####.', 3: '.####.', 4: '##..##', 5: '##....', 6: '....##', 7: '..##..', 8: '####..', 9: '..####',
  a: '..###.', b: '.###..', c: '...##.', d: '.##...', e: '##.###', f: '##.##.', g: '.#####', h: '###.##', i: '...###', k: '###...', l: '.##.##',
};
const BLOCK = {
  A: '314411444', B: '214224412', C: '314555413', D: '214444412', E: '115885511', F: '115885555', G: '3145ee413', H: '444114444',
  I: '777777777', J: '666664413', K: '44f88f444', L: '555555511', O: '314444413', P: '214412555', Q: '314444419',
  R: '214412f44', S: '314k3i413', T: '117777777', U: '444444413', V: '444444337', X: '443373344', Y: '444337777', Z: '116c7d511',
  0: '314444413', 1: '7b8777711', 2: '3146c7d11', 3: '3146a6413', 4: 'i9l411666', 5: '115216413', 6: '315214413', 7: '1166cc777',
  8: '314334413', 9: '31441g613',
  '.': '000000077', ',': '00000077d', '!': '777777077', '?': '3146c7077', "'": '770000000', '"': '440000000', '-': '000330000', '–': '000330000',
  '—': '000110000', '+': '007711770', ':': '007700770', '/': '66cc77dd5', '(': 'c7ddddd7c', ')': 'd7ccccc7d', '=': '001101100', '_': '000000011',
};
const BLOCK_WIDE = {
  N: ['##...##', '###..##', '####.##', '#######', '##.####', '##..###', '##...##', '##...##', '##...##'],
  M: ['##....##', '###..###', '########', '##.##.##', '##.##.##', '##....##', '##....##', '##....##', '##....##'],
  W: ['##....##', '##....##', '##....##', '##....##', '##.##.##', '##.##.##', '########', '###..###', '##....##'],
};
const CAP = 9;   // height of a capital

function blockGlyph(ch) {
  ch = ALIAS[ch] || ch;
  const up = ch.toUpperCase();
  const art = BLOCK_WIDE[up] || (BLOCK[up] && [...BLOCK[up]].map((r) => ROW[r]));
  if (art) return trimGlyph(art.map((row) => [...row].map((c) => c === '#')));
  return drop(glyph(ch), 2);   // not in this face: borrow from the other, on the same baseline
}
const drop = (g, n) => ({ width: g.width, rows: [...Array(n).fill([]), ...g.rows] });

// TERMINAL: the mixed-case face. The build also turns it into the webfont that
// ordinary text uses.
//
// 5 px wide glyphs, one base-32 digit per row (bit 16 = leftmost column).
// Rows 0-6 sit on the baseline, 7-8 are descenders. Thickened by 1 px when
// drawn. Letters that need more room are spelled out in WIDE.

export const FONT = {
  A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf',
  H: 'hhhvhhh', I: 'e44444e', J: '11111he', K: 'hikokih', L: 'ggggggv', N: 'hppljjh', O: 'ehhhhhe',
  P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhaa4',
  X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv',
  a: '00e1fhf', b: 'gguhhhu', c: '00ehghe', d: '11fhhhf', e: '00ehvgf', f: '788u888', g: '00fhhhf1e',
  h: 'gguhhhh', i: '4044444', j: '2022222ic', k: 'ggikoki', l: '8888886', n: '00uhhhh', o: '00ehhhe',
  p: '00uhhhugg', q: '00fhhhf11', r: '00mpggg', s: '00fge1u', t: '88u8887', u: '00hhhhf', v: '00hhha4',
  x: '00ha4ah', y: '00hhhhf1e', z: '00v248v',
  0: 'ehhhhhe', 1: '4c4444e', 2: 'eh168gv', 3: 'eh161he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe',
  7: 'v112444', 8: 'ehhehhe', 9: 'ehhf12c',
  '.': '0000044', ',': '00000448', '!': '4444404', '?': 'eh12404', "'": '44', '"': 'ii', '-': '000e',
  '+': '044v440', '_': '000000v', '=': '00v0v', '/': '11248gg', '\\': 'gg84211', ':': '0044044',
  ';': '00440448', '(': '2488842', ')': '8422248', '[': 'e88888e', ']': 'e22222e', '{': '2448442',
  '}': '8442448', '<': '0248420', '>': '0842480', '*': '04lel40', '$': '4fke5u4', '%': 'op248j3',
  '&': 'cik8lid', '^': '4ah', '|': '444444444', '~': '008l2', '`': '84',
  '▶': 'gosusog', '◀': '137f731', '←': '048v840', '→': '042v240', '↑': '4el4444', '↓': '4444le4',
  '✓': '0012k8', '×': '00ha4ah', '•': '00eee', '—': '000v', '–': '000e',
};
export const WIDE = {
  M: ['##...##', '###.###', '#######', '#######', '##.#.##', '##...##', '##...##'],
  W: ['##...##', '##...##', '##.#.##', '#######', '#######', '###.###', '##...##'],
  m: ['', '', '#######.', '##.##.##', '##.##.##', '##.##.##', '##.##.##'],
  w: ['', '', '##.##.##', '##.##.##', '##.##.##', '########', '.##..##.'],
  '#': ['.##.##.', '.##.##.', '#######', '.##.##.', '#######', '.##.##.', '.##.##.'],
  '@': ['.######.', '##....##', '##.##.##', '##.##.##', '##.####.', '##......', '.######.'],
  '♥': ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...'],
  '★': ['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '.#.....#.'],
  '…': ['', '', '', '', '', '##.##.##', '##.##.##'],
};
const ALIAS = { '‘': "'", '’': "'", '“': '"', '”': '"', '✕': '×', '✔': '✓', '►': '▶', '◄': '◀', ' ': ' ' };
const FONT_ROWS = 9;
const glyphCache = new Map();

function glyph(ch) {
  ch = ALIAS[ch] || ch;
  let g = glyphCache.get(ch);
  if (!g) glyphCache.set(ch, (g = trimGlyph(buildGlyph(ch))));
  return g;
}

function buildGlyph(ch) {
  if (ch === ' ') return [];
  if (WIDE[ch]) return WIDE[ch].map((row) => [...row].map((c) => c === '#'));
  if (FONT[ch]) {
    return [...FONT[ch]].map((digit) => {
      const bits = parseInt(digit, 32);
      const bold = (bits << 1) | bits;
      return [32, 16, 8, 4, 2, 1].map((b) => (bold & b) !== 0);
    });
  }
  return rasterGlyph(ch);
}

// Anything not in the font: let the browser draw it small, then threshold.
function rasterGlyph(ch) {
  const c = document.createElement('canvas');
  c.width = 24; c.height = FONT_ROWS;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.font = 'bold 9px sans-serif';
  x.fillText(ch, 4, 7);
  const d = x.getImageData(0, 0, 24, FONT_ROWS).data;
  return Array.from({ length: FONT_ROWS }, (_, r) =>
    Array.from({ length: 24 }, (_, i) => d[(r * 24 + i) * 4 + 3] > 100));
}

function trimGlyph(rows) {
  let lo = Infinity, hi = -1;
  for (const r of rows) r.forEach((on, i) => { if (on) { lo = Math.min(lo, i); hi = Math.max(hi, i); } });
  if (hi < 0) return { width: 3, rows: [] };
  return { width: hi - lo + 1, rows: rows.map((r) => r.slice(lo, hi + 1)) };
}

// Named icons: a character from the font, or 7 rows of pixel art.
export const icons = {
  check: '✓', close: '×', play: '▶', heart: '♥', star: '★',
  left: ['...##', '..##.', '.##..', '##...', '.##..', '..##.', '...##'],
  right: ['##...', '.##..', '..##.', '...##', '..##.', '.##..', '##...'],
  up: ['', '...##...', '..####..', '.##..##.', '##....##', '', ''],
  down: ['', '##....##', '.##..##.', '..####..', '...##...', '', ''],
  plus: ['..##..', '..##..', '######', '######', '..##..', '..##..', ''],
  minus: ['', '', '######', '######', '', '', ''],
  pause: ['##.##', '##.##', '##.##', '##.##', '##.##', '##.##', '##.##'],
  stop: ['######', '######', '######', '######', '######', '######'],
  menu: ['########', '########', '', '########', '', '########', '########'],
  search: ['.####..', '##..##.', '##..##.', '##..##.', '.#####.', '....###', '.....##'],
  settings: ['..###..', '#.###.#', '###.###', '##...##', '###.###', '#.###.#', '..###..'],
  home: ['...##...', '..####..', '.######.', '########', '.######.', '.##..##.', '.##..##.'],
  save: ['#######.', '##...###', '##...###', '########', '##....##', '##....##', '########'],
  trash: ['..###..', '#######', '', '.#####.', '.#.#.#.', '.#.#.#.', '.#####.'],
  calendar: ['#.###.#', '#######', '#.....#', '#.#.#.#', '#.....#', '#.#.#.#', '#######'],
  clock: ['..###..', '.#.#.#.', '#..#..#', '#..##.#', '#.....#', '.#...#.', '..###..'],
  user: ['..###..', '..###..', '..###..', '.......', '.#####.', '#######', '#######'],
  mail: ['########', '##....##', '#.#..#.#', '#..##..#', '#......#', '#......#', '########'],
  lock: ['..###..', '.##.##.', '.##.##.', '#######', '###.###', '###.###', '#######'],
  edit: ['.....##', '....###', '...###.', '..###..', '.###...', '###....', '##.....'],
  copy: ['#####...', '#...#...', '#.######', '#.#....#', '###....#', '..#....#', '..######'],
  info: ['.##.', '.##.', '....', '###.', '.##.', '.##.', '####'],
  warning: ['...#...', '..###..', '..#.#..', '.##.##.', '.#####.', '###.###', '#######'],
  bell: ['...#...', '..###..', '.#####.', '.#####.', '.#####.', '#######', '...#...'],
  folder: ['####....', '########', '########', '########', '########', '########', ''],
  download: ['...##...', '...##...', '.######.', '..####..', '...##...', '........', '########'],
  upload: ['...##...', '..####..', '.######.', '...##...', '...##...', '........', '########'],
  refresh: ['.####.#', '##..###', '#...###', '#......', '#.....#', '##...##', '.#####.'],
  cart: ['##......', '.#######', '.######.', '.#####..', '.######.', '........', '.##..##.'],
  eye: ['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......'],
  moon: ['..###..', '.###...', '###....', '###....', '###...#', '.#####.', '..###..'],
  flag: ['##.....', '######.', '#######', '######.', '##.....', '##.....', '##.....'],
  pin: ['.#####.', '##...##', '##...##', '.#####.', '..###..', '...#...', '...#...'],
  link: ['.###....', '##.##...', '#...###.', '##.##.##', '.###...#', '...##.##', '....###.'],
  share: ['...#...', '..###..', '.#.#.#.', '...#...', '#..#..#', '#.....#', '#######'],
  camera: ['..###...', '########', '###..###', '##....##', '##....##', '###..###', '########'],
  image: ['########', '#......#', '#.#....#', '#...#..#', '#..###.#', '#.######', '########'],
  music: ['..#####', '..#####', '..#...#', '..#...#', '.##..##', '###.###', '.#...#.'],
  volume: ['...#..#.', '..##...#', '####.#.#', '####.#.#', '####.#.#', '..##...#', '...#..#.'],
  mute: ['...#....', '..##.#.#', '####..#.', '####.#.#', '####....', '..##....', '...#....'],
  phone: ['##.....', '###....', '##.....', '.##....', '..##.##', '...####', '....##.'],
  chat: ['########', '########', '########', '########', '.###....', '.##.....', '.#......'],
  send: ['##.....', '.####..', '..#####', '#######', '..#####', '.####..', '##.....'],
  key: ['.###....', '##.##...', '#...####', '##.#####', '.###..##', '......#.', ''],
  gift: ['.##.##.', '..###..', '#######', '###.###', '.......', '###.###', '###.###'],
  trophy: ['#######', '#.###.#', '#.###.#', '.#####.', '...#...', '..###..', '.#####.'],
  flame: ['...#...', '..##...', '.###.#.', '.######', '###.###', '##...##', '.#####.'],
  bolt: ['...###.', '..###..', '.###...', '######.', '...##..', '..##...', '.##....'],
  shield: ['#######', '###.###', '#.....#', '###.###', '###.###', '.#####.', '...#...'],
  filter: ['#######', '#######', '.#####.', '..###..', '..###..', '..###..', '..##...'],
  list: ['##.#####', '##.#####', '........', '##.#####', '##.#####', '........', '##.#####'],
  grid: ['###.###', '###.###', '###.###', '.......', '###.###', '###.###', '###.###'],
  chart: ['.....##', '.....##', '..##.##', '..##.##', '##.#.##', '##.#.##', '#######'],
  code: ['..#..#..', '.##..##.', '##....##', '#......#', '##....##', '.##..##.', '..#..#..'],
  book: ['.##.##.', '#######', '###.###', '###.###', '###.###', '###.###', '##...##'],
  truck: ['#####...', '#####.##', '#####.##', '########', '########', '.##..##.', ''],
  undo: ['..#.....', '.##.....', '#######.', '.##...##', '..#....#', '......##', '..#####.'],
  redo: ['.....#..', '.....##.', '.#######', '##...##.', '#....#..', '##......', '.#####..'],
  exit: ['#####...', '#....#..', '#....##.', '#.######', '#....##.', '#....#..', '#####...'],
  more: ['', '', '##.##.##', '##.##.##', '', '', ''],
  help: ['.#####.', '##...##', '.....##', '...###.', '...##..', '.......', '...##..'],
  sun: ['#..#..#', '.#...#.', '..###..', '#.###.#', '..###..', '.#...#.', '#..#..#'],
  caret: ['', '', '#######', '.#####.', '..###..', '...#...', ''],
  dot: ['', '.####.', '######', '######', '######', '.####.', ''],
  grip: ['##', '##', '##', '##', '##', '##', '##'],
};

function iconGlyph(name) {
  const art = icons[name];
  return typeof art === 'string' ? glyph(art) : trimGlyph(art.map((row) => [...row].map((c) => c === '#')));
}

const widthOf = (glyphs) => glyphs.reduce((w, g) => w + g.width + 1, 0) - (glyphs.length ? 1 : 0);
const LEADING = CAP + 5;

// max: widest a line may be, in art pixels. Text wraps at spaces to fit, and
// the scale drops if one word alone is too wide.
export function layoutLabel(text, scale, icon, { max = Infinity, align = 'center' } = {}) {
  const words = text.split(' ').map((w) => [...w].map(blockGlyph));
  if (icon) {
    const mark = [drop(iconGlyph(icon), 1)];
    if (text) words[0] = [...mark, { width: 1, rows: [] }, ...words[0]]; else words[0] = mark;
  }
  const longest = Math.max(...words.map(widthOf));
  while (scale > 1 && longest * scale > max) scale--;
  const space = blockGlyph(' ');
  const lines = [words[0]];
  for (const w of words.slice(1)) {
    const joined = [...lines[lines.length - 1], space, ...w];
    if (widthOf(joined) * scale <= max) lines[lines.length - 1] = joined; else lines.push(w);
  }
  return {
    lines, scale, align, width: Math.max(0, ...lines.map(widthOf)) * scale,
    height: ((lines.length - 1) * LEADING + CAP) * scale, pitch: LEADING * scale,
  };
}

// Two bytes per texel: the crisp letter mask, and a blurred copy for glow.
export function rasterLabel(label, w, h) {
  const mask = new Float32Array(w * h);
  const s = label.scale;
  const top = Math.floor((h - label.height) / 2);
  label.lines.forEach((line, n) => {
   const slack = label.align === 'center' ? (label.width - widthOf(line) * s) / 2 : 0;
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
  let glow = mask;
  for (let i = 0; i < 3; i++) glow = boxBlur(glow, w, h, 1 + s);
  const out = new Uint8Array(w * h * 2);
  for (let i = 0; i < w * h; i++) {
    out[i * 2] = mask[i] * 255;
    out[i * 2 + 1] = Math.min(255, glow[i] * 255);
  }
  return out;
}

// The pointer on a knob: a bar from near the centre to near the rim.
// turn runs 0..1 over 270 degrees, starting at the lower left.
export function rasterMark(w, h, turn) {
  const mask = new Float32Array(w * h);
  const a = (225 - turn * 270) * Math.PI / 180;
  for (let r = 3; r <= w / 2 - 3; r += 0.5) {
    const x = Math.round(w / 2 - 1 + Math.cos(a) * r), y = Math.round(h / 2 - 1 + Math.sin(a) * r);
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) mask[(y + j) * w + x + i] = 1;
  }
  let glow = mask;
  for (let i = 0; i < 3; i++) glow = boxBlur(glow, w, h, 2);
  const out = new Uint8Array(w * h * 2);
  mask.forEach((m, i) => { out[i * 2] = m * 255; out[i * 2 + 1] = Math.min(255, glow[i] * 255); });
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
