// Defaults, materials, and the small helpers everything else shares.

// Every option but `ambient` and `effects` is also a `data-r3d-*` attribute.
export const config = {
  material: '',       // '' = the component's own default
  color: '',          // '' = the material's own colour
  ink: '',            // label / light colour; '' = chosen to suit
  lettering: '',      // engraved | raised | lit; '' = raised if pale, engraved if dark
  textScale: 1,       // whole-number label size multiplier
  pixel: 3,           // CSS px per art pixel
  shades: 16,         // brightness steps in the palette
  dither: 0.6,        // 0 = hard bands, 1 = full ordered dither
  ambient: 1,         // light that reaches everything
  effects: 1,         // how much sparks and dust fly: 0 = none, 2 = twice as much
};

export const MAX_LIGHTS = 4;     // a page's own lamps
export const MAX_FLASHES = 4;    // lights carried by sparks and fire
export const LETTERING = { engraved: 0, raised: 1, lit: 2 };
export const TEXTURES = { smooth: 0, brushed: 1, stone: 2, wood: 3 };

// color/accent: base colour and the colour the texture blends towards
// metal, rough, wear (bare edges), bump, grain: 0..1
export const materials = {
  plastic: { color: '#c8342b', accent: '#a82420', metal: 0, rough: 0.34, texture: 'smooth', grain: 0.12, bump: 0.02, wear: 0 },
  painted: { color: '#d99a1c', accent: '#b87a12', metal: 0, rough: 0.5, texture: 'smooth', grain: 0.35, bump: 0.08, wear: 1 },
  iron:    { color: '#3a3d44', accent: '#2b2d33', metal: 0.35, rough: 0.6, texture: 'smooth', grain: 0.5, bump: 0.08, wear: 0.7 },
  steel:   { color: '#a9b2bc', accent: '#7d8791', metal: 1, rough: 0.36, texture: 'brushed', grain: 0.5, bump: 0.1, wear: 0 },
  brass:   { color: '#d9a441', accent: '#a06a24', metal: 1, rough: 0.34, texture: 'brushed', grain: 0.45, bump: 0.08, wear: 0 },
  stone:   { color: '#8f8c84', accent: '#5f5e5c', metal: 0, rough: 0.95, texture: 'stone', grain: 0.8, bump: 0.5, wear: 0 },
  wood:    { color: '#a5683a', accent: '#5e3319', metal: 0, rough: 0.62, texture: 'wood', grain: 0.9, bump: 0.25, wear: 0 },
};

export function warn(what, valid) {
  console.warn(`[real3d] ${what}.${valid ? ` Valid: ${valid.join(', ')}` : ''}`);
}

// Named colours that suit the lamps. Each also has -dark and -light.
const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const palette = {};
for (const [name, hex] of Object.entries({
  ember: '#d8452b', rust: '#9c4a2a', copper: '#c57a4a', amber: '#e39a24', sand: '#cdb083', bone: '#ddd5c3', moss: '#6b7f3a', fern: '#3f8f4f',
  lagoon: '#2a8f8a', sky: '#5a9fd0', cobalt: '#3458b0', grape: '#7a4a9c', rose: '#c9557a', slate: '#5d6875', coal: '#26282e',
})) { palette[name] = hex; palette[name + '-dark'] = mix(hex, '#0a0808', 0.4); palette[name + '-light'] = mix(hex, '#fff4e0', 0.45); }

// Any CSS colour -> linear rgb. Cached: components re-read their look often.
const colors = new Map();
let swatch;
export function linear(css) {
  css = palette[css] || css;
  let c = colors.get(css);
  if (c) return c;
  swatch = swatch || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  swatch.fillStyle = '#ff00ff';      // an invalid colour leaves this in place
  swatch.fillStyle = css;
  swatch.fillRect(0, 0, 1, 1);
  c = [...swatch.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  if (colors.size > 500) colors.clear();
  colors.set(css, c);
  return c;
}
export const luminance = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
