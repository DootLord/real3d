// Turns the TERMINAL face in src/font.js into the webfont used for ordinary text.
import opentype from 'opentype.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { FONT, WIDE } from './src/font.js';

const PX = 125;             // font units per pixel; 8 pixels to the em
const BASELINE = 7;         // rows above the baseline
// Regular-weight forms of the letters font.js only spells out in bold.
const LIGHT = { M: 'hrllhhh', W: 'hhhllrh', m: '00qllll', w: '00hhlla', '#': 'aavavaa', '@': 'ehnlnge' };

const bits = (digits, bold) => [...digits].map((d) => {
  const b = parseInt(d, 32) << 1;
  const row = bold ? b | (b >> 1) : b;
  return [32, 16, 8, 4, 2, 1].map((m) => (row & m) !== 0);
});
function rowsOf(ch, bold) {
  if (!bold && LIGHT[ch]) return bits(LIGHT[ch], false);
  if (WIDE[ch]) return WIDE[ch].map((r) => [...r].map((c) => c === '#'));
  return bits(FONT[ch], bold);
}

function toGlyph(ch, bold) {
  const rows = rowsOf(ch, bold);
  const used = rows.flatMap((r) => r.flatMap((on, i) => (on ? [i] : [])));
  const lo = Math.min(...used), hi = Math.max(...used);
  const path = new opentype.Path();
  rows.forEach((row, y) => {
    for (let x = lo; x <= hi; x++) {
      if (!row[x]) continue;
      let end = x;
      while (row[end + 1]) end++;
      // overlap neighbouring rows slightly so no seam shows between them
      const l = (x - lo) * PX, r = (end - lo + 1) * PX, t = (BASELINE - y) * PX, b = t - PX - (rows[y + 1]?.some(Boolean) ? 4 : 0);
      path.moveTo(l, b); path.lineTo(l, t); path.lineTo(r, t); path.lineTo(r, b); path.close();
      x = end;
    }
  });
  const code = ch.codePointAt(0);
  return new opentype.Glyph({ name: 'u' + code.toString(16), unicode: code, advanceWidth: (hi - lo + 2) * PX, path });
}

export async function writeFonts(dir) {
  mkdirSync(dir, { recursive: true });
  const chars = [...new Set([...Object.keys(FONT), ...Object.keys(WIDE)])];
  for (const [weight, styleName] of [[400, 'Regular'], [700, 'Bold']]) {
    const blank = (name, unicode) => new opentype.Glyph({ name, unicode, advanceWidth: 4 * PX, path: new opentype.Path() });
    const font = new opentype.Font({
      familyName: 'real3d', styleName, unitsPerEm: 8 * PX, ascender: 8 * PX, descender: -2 * PX,
      glyphs: [blank('.notdef', 0), blank('space', 32), ...chars.map((c) => toGlyph(c, weight === 700))],
    });
    writeFileSync(`${dir}/real3d-${weight}.otf`, Buffer.from(font.toArrayBuffer()));
  }
}
