// What each component looks like, described as boxes in art pixels.
//
// min(label)     smallest size of the drawn box, [width, height]
// scene(c)       the shape for the current state:
//   base/hole/cap  [x, y, width, height] footprints, y up from the bottom edge
//   baseZ          [housing height, recess floor height]
//   radii          corner radii [housing, recess, cap]
//   top            height of the cap's top face
// goal(c)        how far the cap wants to sink, in art pixels
// whole            the element itself is drawn, though a native input sits inside
// dial             turns by dragging; the label is a pointer mark
// spin             always animating
// skin             the housing is made of the chosen material, not plain iron
// A shape of height z is drawn z pixels above its footprint, so footprints
// stop short of the top of the box by that much.

const FLOOR = 0.5;
const HOUSING = 3;
const pressed = (travel, held) => (c) =>
  c.disabled ? travel - 1 : c.down ? travel : c.on ? held : c.hover ? -1 : 0;

const keycap = {
  material: 'plastic', press: true, maxZ: 10,
  min: (l, round, flat) => (round ? [l.width + 24, l.width + 30] : flat ? [l.width + 18, l.height + 15] : [l.width + 22, l.height + 22]),
  goal: pressed(5, 3),
  scene({ w, h, sink, shape, variant }) {
    // flat: a thin plate with no housing
    if (variant === 'flat') return { cap: [0, 0, w, h - 3], radii: [0, 0, 3], top: sink > 0 ? 1 : 2 - sink };
    const d = h - 6, r = Math.min(w, d) / 2;
    return { base: [0, 0, w, d], hole: [2, 2, w - 4, d - 4], cap: [3, 3, w - 6, d - 6], baseZ: [HOUSING, FLOOR], radii: shape === 'round' ? [r, r - 2, r - 3] : [5, 4.5, 3.5], top: 9 - sink };
  },
};

// A small key that stays down and lights up.
const smallKey = (round, icon) => ({
  material: 'iron', press: true, maxZ: 8, native: 'input', lettering: 'lit', icon,
  min: () => [18, 22],
  goal: pressed(4, 3),
  showLabel: (c) => c.on,
  scene({ w, sink }) {
    return {
      base: [0, 0, w, 18], hole: [2, 2, w - 4, 14], cap: [3, 3, w - 6, 12], baseZ: [HOUSING, FLOOR],
      radii: round ? [9, 7, 6] : [4, 3, 2.5], top: 7 - sink,
    };
  },
});

export const kinds = {
  button: keycap,
  tab: keycap,
  checkbox: smallKey(false, 'check'),
  radio: smallKey(true, 'dot'),

  // One key of a segmented control: a radio input with its label on the cap.
  segment: { ...keycap, material: 'steel', native: 'input', whole: true },

  knob: {
    material: 'iron', maxZ: 10, native: 'input', lettering: 'lit', instant: true, dial: true,
    min: () => [28, 34],
    goal: (c) => (c.disabled ? 2 : 0),
    scene: ({ sink }) => ({
      base: [0, 0, 28, 28], hole: [2, 2, 24, 24], cap: [3, 3, 22, 22], baseZ: [HOUSING, FLOOR], radii: [14, 12, 11], top: 9 - sink,
    }),
  },

  // A lit ball rolling around a dish.
  spinner: {
    material: 'iron', maxZ: 5, lettering: 'lit', glow: true, spin: true,
    min: () => [22, 25],
    scene({ sweep }) {
      const a = -sweep * Math.PI * 2;
      return {
        base: [0, 0, 22, 22], hole: [3, 3, 16, 16], cap: [Math.round(8.5 + Math.cos(a) * 5), Math.round(8.5 + Math.sin(a) * 5), 5, 5],
        baseZ: [HOUSING, FLOOR], radii: [11, 8, 2.5], top: 3,
      };
    },
  },

  divider: {
    material: 'iron', maxZ: 3, skin: true,
    min: () => [16, 7],
    scene: ({ w }) => ({ base: [0, 0, w, 5], hole: [2, 2, w - 4, 1], baseZ: [2, FLOOR], radii: [2, 0.5, 0] }),
  },

  switch: {
    material: 'steel', press: true, maxZ: 8, native: 'input', icon: 'grip', lettering: 'engraved',
    min: () => [36, 22],
    goal: (c) => (c.disabled ? 2 : c.down ? 1 : 0),
    scene({ w, slide, sink, on }) {
      return {
        base: [0, 0, w, 18], hole: [3, 3, w - 6, 12], cap: [4 + Math.round(slide * (w - 22)), 4, 14, 10], baseZ: [HOUSING, FLOOR],
        radii: [4, 2.5, 2], top: 6 - sink, fill: on ? [0, w] : null,
      };
    },
  },

  slider: {
    material: 'steel', maxZ: 9, native: 'input', icon: 'grip', lettering: 'engraved', instant: true, drag: true,
    min: () => [60, 23],
    goal: (c) => (c.disabled ? 2 : c.down ? 1 : 0),
    scene({ w, slide, sink, half, until }) {
      const x = Math.round(slide * (w - 13));
      // the upper thumb of a range is only a grip; the lower one draws the track
      if (half === 1) return { cap: [x, 0, 13, 16], radii: [3, 1, 2.5], top: 7 - sink };
      return {
        base: [0, 3, w, 10], hole: [3, 6, w - 6, 4], cap: [x, 0, 13, 16], baseZ: [2.5, FLOOR],
        radii: [3, 1, 2.5], top: 7 - sink, fill: half === 0 ? [x + 6, Math.round(until * (w - 13)) + 6] : [0, x + 6],
      };
    },
  },

  progress: {
    material: 'iron', maxZ: 4, native: 'progress', skin: true,
    min: () => [60, 17],
    scene({ w, h, slide, sweep }) {
      const x = 3 + (w - 6) * slide;
      return {
        base: [0, 0, w, h - 3], hole: [3, 3, w - 6, h - 9], baseZ: [HOUSING, FLOOR], radii: [3, 1.5, 0], segment: 5,
        fill: sweep === null ? [0, x] : [3 + (w + 12) * sweep - 24, 3 + (w + 12) * sweep],
      };
    },
  },

  field: {
    material: 'iron', maxZ: 7, native: 'input, textarea, select', lettering: 'engraved', skin: true,
    min: () => [34, 20],
    goal: (c) => (c.down ? 1 : 0),
    icon({ native: n }) {
      if (!n) return '';
      if (n.localName === 'select') return n.multiple ? '' : 'caret';
      return { date: 'calendar', time: 'clock', file: 'upload' }[n.type] || (n.hasAttribute('list') || n.hasAttribute('data-r3d-list') ? 'caret' : '');
    },
    scene({ w, h, sink, icon }) {
      const d = h - 3;
      return {
        base: [0, 0, w, d], hole: [3, 3, w - 6, d - 6], baseZ: [HOUSING, FLOOR], radii: [4, 2.5, 2],
        cap: icon ? [w - 18, 4, 14, d - 8] : null, top: 4 - sink,
      };
    },
  },

  panel: {
    material: 'iron', maxZ: 6, flat: true, surface: true, skin: true,
    min: () => [24, 22],
    scene({ w, h, variant, lift }) {
      return variant === 'inset'
        ? { base: [0, 0, w, h - 3], hole: [4, 4, w - 8, h - 11], baseZ: [HOUSING, FLOOR], radii: [5, 2.5, 0] }
        : { cap: [0, 0, w, h - lift], radii: [0, 0, 4], top: lift };
    },
  },

  // Solid letters standing on whatever is behind them.
  text: {
    material: 'steel', maxZ: 2, lettering: 'raised', cutout: true,
    min: (l) => [l.width + 20, l.height + 17],
    scene: ({ w, h }) => ({ cap: [0, 0, w, h - 1], radii: [0, 0, 1], top: 1 }),
  },

  badge: {
    material: 'plastic', maxZ: 4,
    min: (l) => [l.width + 10, l.height + 10],
    scene: ({ w, h }) => ({ cap: [0, 0, w, h - 3], radii: [0, 0, 2.5], top: 3 }),
  },

  lamp: {
    material: 'iron', maxZ: 5, lettering: 'lit', glow: true, ink: '#63e06a',
    min: () => [13, 15],
    scene: ({ w }) => ({
      base: [0, 0, w, 12], hole: [2, 2, w - 4, 8], cap: [3, 3, w - 6, 6], baseZ: [2, FLOOR], radii: [5.5, 4, 3], top: 4,
    }),
  },
};
