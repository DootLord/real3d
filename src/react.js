// React components. Each renders plain native elements and lets the core draw
// on them after hydration, so refs, forms, events and SSR work as usual.
import { createElement as h, Fragment, Children, forwardRef, useEffect, useId, useLayoutEffect, useRef, useCallback, useState } from 'react';
import { mount, unmount, refresh, addLight, neighbourTab, count } from 'real3d';

export { configure, defineMaterial, defineIcon, addLight, light, toast, clearToasts, palette, wave, refresh, theme, themes, spotlight, lightbox, burst, jolt, powerUp } from 'real3d';

const useIsomorphicEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Props every component takes, and the attribute each one becomes.
const LOOK = {
  material: 'data-r3d-material', color: 'data-r3d-color', ink: 'data-r3d-ink', lettering: 'data-r3d-lettering',
  textScale: 'data-r3d-text-scale', pixel: 'data-r3d-pixel', shades: 'data-r3d-shades', dither: 'data-r3d-dither',
  icon: 'data-r3d-icon', variant: 'data-r3d-variant', tip: 'data-r3d-tip',
  shape: 'data-r3d-shape', fx: 'data-r3d-fx', depth: 'data-r3d-depth', tipSide: 'data-r3d-tip-side', waves: 'data-r3d-waves',
};

function split(props) {
  const look = {}, rest = {};
  for (const k of Object.keys(props)) {
    if (!(k in LOOK)) rest[k] = props[k];
    else if (props[k] !== undefined && props[k] !== null && props[k] !== '') {
      if (k === 'waves' && props[k] === false) continue;
      look[LOOK[k]] = k === 'waves' && props[k] === true ? '' : String(props[k]);
    }
  }
  return [look, rest];
}

function assign(ref, value) {
  if (typeof ref === 'function') return ref(value);
  if (ref) ref.current = value;
}

// Mounts on the element given to the returned ref callback.
function useReal3D(kind, outerRef) {
  const el = useRef(null);
  const set = useCallback((node) => { el.current = node; return assign(outerRef, node); }, [outerRef]);
  useIsomorphicEffect(() => {
    const node = el.current;
    mount(node, kind);
    return () => unmount(node);
  }, [kind]);
  // Controlled inputs change `checked` and `value` silently; look again after each render.
  useIsomorphicEffect(() => { refresh(el.current); });
  return [set, el];
}

function solid(kind, tag, defaults, name) {
  const C = forwardRef(function ({ as = tag, ...props }, ref) {
    const [set] = useReal3D(kind, ref);
    const [look, rest] = split(props);
    return h(as, { ...defaults, ...rest, ...look, ref: set, 'data-r3d': kind });
  });
  C.displayName = name;
  return C;
}

/** With `href` it renders a link that looks like a button. */
export const Button = forwardRef(function Button({ pressed, ...props }, ref) {
  const [set] = useReal3D('button', ref);
  const [look, rest] = split(props);
  if (rest.href !== undefined) return h('a', { ...rest, ...look, ref: set, 'data-r3d': 'button' });
  return h('button', { type: 'button', 'aria-pressed': pressed, ...rest, ...look, ref: set, 'data-r3d': 'button' });
});
/** Solid lit letters for headings: one short line. `as` picks the tag. */
export const Text = forwardRef(function Text({ as = 'h2', ...props }, ref) {
  const [set] = useReal3D('text', ref);
  const [look, rest] = split(props);
  return h(as, { ...rest, ...look, ref: set, 'data-r3d': 'text' });
});
export const Panel = solid('panel', 'div', null, 'Panel');
export const Badge = solid('badge', 'span', null, 'Badge');

/** An indicator light. Give it a `label` so it means something to everyone. */
export const Lamp = forwardRef(function Lamp({ on = true, label, ...props }, ref) {
  const [set] = useReal3D('lamp', ref);
  const [look, rest] = split(props);
  return h('span', { role: 'img', 'aria-label': label, ...rest, ...look, 'data-r3d-on': String(!!on), ref: set, 'data-r3d': 'lamp' });
});

// ------------------------------------------------- a label around an input

function choice(kind, type, role, name) {
  const C = forwardRef(function ({ children, className, style, indeterminate, ...props }, ref) {
    const [set, el] = useReal3D(kind, null);
    const [look, rest] = split(props);
    useIsomorphicEffect(() => {
      const input = el.current.querySelector('input');
      if (indeterminate !== undefined && input.indeterminate !== !!indeterminate) { input.indeterminate = !!indeterminate; refresh(el.current); }
    });
    return h('label', { className, style, ...look, ref: set, 'data-r3d': kind },
      h('input', { ...rest, type, role, ref }), children);
  });
  C.displayName = name;
  return C;
}
export const Checkbox = choice('checkbox', 'checkbox', undefined, 'Checkbox');
export const Radio = choice('radio', 'radio', undefined, 'Radio');
export const Switch = choice('switch', 'checkbox', 'switch', 'Switch');

// ----------------------------------------- a drawn box around one control

function boxed(kind, tag, fixed, name) {
  const C = forwardRef(function ({ label, className, style, ...props }, ref) {
    const [set] = useReal3D(kind, null);
    const [look, rest] = split(props);
    const box = h('span', { className, style, ...look, ref: set, 'data-r3d': kind }, h(tag, { ...rest, ...fixed, ref }));
    return label ? h('label', { className: 'r3d-labelled' }, h('span', null, label), box) : box;
  });
  C.displayName = name;
  return C;
}

// Fields also take a hint and an error. The tree keeps its shape when an error
// appears, so the input never loses focus.
function field(tag, name, stepper) {
  const C = forwardRef(function ({ label, hint, error, success, counter, className, style, ...props }, ref) {
    const [set, node] = useReal3D('field', null);
    const auto = useId();
    const [look, rest] = split(props);
    const id = rest.id || auto, note = `${id}-note`;
    const said = error || success || hint;
    useIsomorphicEffect(() => { if (counter) count(node.current.querySelector('input, textarea')); });
    const box = h('span', { className, style, ...look, ref: set, 'data-r3d': 'field' }, h(tag, {
      ...rest, ...(stepper ? { type: 'number' } : null), id, ref, 'aria-invalid': error ? true : rest['aria-invalid'],
      'aria-describedby': [rest['aria-describedby'], said && note].filter(Boolean).join(' ') || undefined,
    }));
    const step = (by, icon, text) => h(Button, {
      icon, pixel: 2, material: 'steel', disabled: rest.disabled, 'data-r3d-step': by, 'aria-label': text, 'aria-controls': id,
    });
    return h('span', { className: 'r3d-labelled' },
      label ? h('label', { htmlFor: id }, label) : null,
      stepper ? h('span', { className: 'r3d-stepper' }, step(-1, 'minus', 'Decrease'), box, step(1, 'plus', 'Increase')) : box,
      said ? h('span', { id: note, className: error ? 'r3d-error' : success ? 'r3d-success' : 'r3d-hint', role: error ? 'alert' : undefined }, said) : null,
      counter ? h('span', { className: 'r3d-hint', 'data-r3d-count': id }) : null);
  });
  C.displayName = name;
  return C;
}
export const Input = field('input', 'Input');
export const Textarea = field('textarea', 'Textarea');
export const Select = field('select', 'Select');
/** A number with minus and plus keys. Takes min, max and step. */
export const Stepper = field('input', 'Stepper', true);
const as = (C, fixed, name) => Object.assign(forwardRef(function (props, ref) { return h(C, { ...props, ...fixed, ref }); }), { displayName: name });
/** value is 'YYYY-MM-DD'. Takes min and max. */
export const DatePicker = forwardRef(function DatePicker({ closed, ...props }, ref) {
  return h(Input, { ...props, type: 'date', ref, 'data-r3d-closed': closed && closed.join(',') });
});
/** value is 'HH:MM'. step is in seconds, 300 by default. */
export const TimePicker = as(Input, { type: 'time' }, 'TimePicker');
/** Children are <option>s; a click toggles one. */
export const MultiSelect = as(Select, { multiple: true }, 'MultiSelect');
/** Suggests from options (strings) while you type; any text is allowed. */
export const Autocomplete = forwardRef(function Autocomplete({ options, sort, ...props }, ref) {
  const id = useId();
  return h(Fragment, null, h(Input, { ...props, ref, list: id, 'data-r3d-sort': sort }), h('datalist', { id }, options.map((o) => (typeof o === 'string' ? { value: o } : o)).map((o) => h('option', { key: o.value, value: o.value, 'data-image': o.image }))));
});
/** value: strings. Enter or a comma adds one, Backspace removes the last. */
export function ChipInput({ value, onChange, name, label, placeholder, ...look }) {
  const [text, setText] = useState('');
  const id = useId();
  const onKeyDown = (e) => {
    const v = text.trim();
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); if (v && !value.includes(v)) { onChange([...value, v]); setText(''); } }
    else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
  };
  return h('div', { className: 'r3d-stack r3d-copy', style: { '--gap': '8px' } }, label ? h('label', { htmlFor: id }, label) : null,
    h('div', { className: 'r3d-chips' }, value.map((v) => h(Tag, { key: v, onRemove: () => onChange(value.filter((x) => x !== v)) }, v)),
      name ? value.map((v) => h('input', { key: 'h' + v, type: 'hidden', name, value: v })) : null,
      h(Input, { ...look, id, placeholder, value: text, onChange: (e) => setText(e.target.value), onKeyDown })));
}
export const Slider = boxed('slider', 'input', { type: 'range' }, 'Slider');
/** A rotary control: drag, or use the arrow keys. */
export const Knob = boxed('knob', 'input', { type: 'range' }, 'Knob');
/** Leave `value` out while the amount is unknown. */
export const Progress = boxed('progress', 'progress', null, 'Progress');

// ---------------------------------------------------------------- compound

const Tab = forwardRef(function Tab(props, ref) {
  const [set] = useReal3D('tab', ref);
  const [look, rest] = split(props);
  return h('button', { type: 'button', role: 'tab', ...rest, ...look, ref: set, 'data-r3d': 'tab' });
});

/** tabs: [{ id, label, content, disabled? }]; value is the id of the open one. */
export function Tabs({ tabs, value, onChange, label, className, style, swipe, fill, ...look }) {
  const panes = useRef(null);
  const base = useId();
  const open = tabs.find((t) => t.id === value) || tabs[0];
  const index = tabs.indexOf(open);
  useEffect(() => {
    const p = panes.current, pane = p && p.children[index];
    if (pane && Math.abs(p.scrollLeft - (pane.offsetLeft - p.children[0].offsetLeft)) > p.clientWidth / 2) p.scrollTo({ left: pane.offsetLeft - p.children[0].offsetLeft, behavior: 'smooth' });
  }, [index]);
  const onKeyDown = (e) => {
    const next = neighbourTab(e.target, e.key);
    if (!next) return;
    e.preventDefault();
    next.focus();
    onChange(next.dataset.id);
  };
  return h('div', { className, style },
    h('div', { role: 'tablist', 'aria-label': label, className: fill ? 'r3d-tabs r3d-tabs-fill' : 'r3d-tabs', onKeyDown },
      tabs.map((t) => h(Tab, {
        ...look, key: t.id, id: `${base}t${t.id}`, 'data-id': t.id, disabled: t.disabled,
        'aria-selected': t === open, 'aria-controls': swipe ? `${base}p${t.id}` : `${base}p`, tabIndex: t === open ? 0 : -1,
        onClick: () => onChange(t.id),
      }, t.label))),
    swipe ? h('div', { className: 'r3d-panes', ref: panes }, tabs.map((t) => h('div', { key: t.id, role: 'tabpanel', id: `${base}p${t.id}`, 'aria-labelledby': `${base}t${t.id}` }, t.content)))
    : h('div', { role: 'tabpanel', id: `${base}p`, 'aria-labelledby': `${base}t${open.id}`, tabIndex: 0 }, open.content));
}

/** A modal. Escape and the browser's own closing both call onClose. */
export const Dialog = forwardRef(function Dialog({ open, onClose, footer, className, children, ...props }, ref) {
  const [set, el] = useReal3D('panel', ref);
  const [look, rest] = split(props);
  useEffect(() => {
    const d = el.current;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);
  return h('dialog', {
    ...rest, ...look, ref: set, 'data-r3d': 'panel', className: footer ? `r3d-fixed-footer ${className || ''}`.trim() : className,
    onCancel: (e) => { if (e.target === e.currentTarget) { e.preventDefault(); if (onClose) onClose(); } },
    onClose: (e) => { if (open && e.target === e.currentTarget && onClose) onClose(); },
  }, footer ? [h('div', { key: 'b', className: 'r3d-scroll', tabIndex: 0 }, children), h('footer', { key: 'f', className: 'r3d-row' }, footer)] : children);
});

/** A dialog that slides in from the side of the window. side: 'right' | 'left'. */
export const Drawer = forwardRef(function Drawer({ side = 'right', edge, full, onOpen, className, ...props }, ref) {
  const el = useRef(null), opener = useRef(onOpen);
  opener.current = onOpen;
  const set = useCallback((node) => { el.current = node; return assign(ref, node); }, [ref]);
  useEffect(() => {
    const node = el.current, on = (e) => { e.preventDefault(); if (opener.current) opener.current(); };
    node.addEventListener('r3d-edge', on);
    return () => node.removeEventListener('r3d-edge', on);
  }, []);
  return h(Dialog, { ...props, ref: set, 'data-side': side, 'data-r3d-edge': edge ? '' : undefined, className: ['r3d-drawer', full && 'r3d-full', className].filter(Boolean).join(' ') });
});
/** A dialog that comes up from the bottom of the window. */
export const Sheet = forwardRef(function Sheet({ className, ...props }, ref) {
  return h(Dialog, { ...props, ref, className: className ? `r3d-sheet ${className}` : 'r3d-sheet' });
});

const Segment = forwardRef(function Segment({ children, look, ...rest }, ref) {
  const [set] = useReal3D('segment', null);
  return h('label', { ...look, ref: set, 'data-r3d': 'segment' }, h('input', { ...rest, type: 'radio', ref }), children);
});
/** Pick one of a few. options: strings, or [{ value, label, disabled? }]. */
export function Segmented({ options, value, onChange, label, name, className, style, disabled, ...props }) {
  const auto = useId();
  const [look] = split(props);
  return h('div', { role: 'radiogroup', 'aria-label': label, style, className: className ? `r3d-segments ${className}` : 'r3d-segments' },
    options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)).map((o) => h(Segment, {
      key: o.value, look, name: name || auto, value: o.value, checked: o.value === value, disabled: disabled || o.disabled, onChange: () => onChange(o.value),
    }, o.label)));
}

/** A button that opens a list of actions. items: [{ label, onSelect, href?, disabled? } | 'separator']. */
export function Menu({ label, items, onOpenChange, hover, ...props }) {
  const id = useId();
  const menu = useRef(null);
  const opener = useRef(null);
  const [set] = useReal3D('panel', menu);
  // Set by hand: React 18 and 19 spell these attributes differently.
  useIsomorphicEffect(() => {
    menu.current.setAttribute('popover', 'auto');
    opener.current.setAttribute('popovertarget', id);
    opener.current.setAttribute('aria-haspopup', 'menu');
  }, [id]);
  return h(Fragment, null,
    h(Button, { ...props, 'data-r3d-hover': hover ? '' : undefined, ref: opener }, label),
    h('div', { id, ref: set, 'data-r3d': 'panel', role: 'menu', className: 'r3d-menu', 'aria-label': typeof label === 'string' && label ? label : props['aria-label'],
      onToggle: (e) => onOpenChange && onOpenChange(e.nativeEvent.newState === 'open') },
    items.map((it, i) => (it === 'separator' ? h(Divider, { key: i })
      : it.href ? h('a', { key: i, role: 'menuitem', href: it.href, tabIndex: -1, onClick: it.onSelect }, it.label, it.end)
      : h('button', { key: i, type: 'button', role: 'menuitem', tabIndex: -1, disabled: it.disabled, onClick: it.onSelect }, it.label, it.end)))));
}

const TONES = { info: '#5fb8ff', success: '#63e06a', warning: '#ffb13b', danger: '#ff4a3a' };
/** A message in the page. tone: 'info' | 'success' | 'warning' | 'danger'. */
export function Alert({ tone = 'info', title, children, className, ...props }) {
  return h(Panel, { role: tone === 'danger' ? 'alert' : 'status', ...props, className: className ? `r3d-alert ${className}` : 'r3d-alert' },
    h(Lamp, { ink: TONES[tone], label: tone }),
    h('div', null, title && h('strong', null, title), title && h('br'), children));
}

/** columns: [{ key, label, numeric?, sortable?, render?(row) }]; each row needs an id. */
export function Table({ columns, rows, caption, material, variant = 'inset', striped, centered, stack, className, style }) {
  const [sort, setSort] = useState(null);
  const sorted = !sort ? rows : [...rows].sort((a, b) => {
    const x = a[sort.key], y = b[sort.key];
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true })) * sort.dir;
  });
  const flip = (key) => setSort((s) => ({ key, dir: s && s.key === key ? -s.dir : 1 }));
  return h(Panel, { material, variant, className, style },
    h('div', { className: 'r3d-scroll' }, h('table', { className: ['r3d-table', striped && 'r3d-striped', centered && 'r3d-centered', stack && 'r3d-table-stack'].filter(Boolean).join(' ') },
      caption && h('caption', null, caption),
      h('thead', null, h('tr', null, columns.map((c) => h('th', {
        key: c.key, scope: 'col', className: c.numeric ? 'r3d-num' : undefined,
        'aria-sort': sort && sort.key === c.key ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined,
      }, c.sortable ? h('button', { type: 'button', onClick: () => flip(c.key) }, c.label) : c.label)))),
      h('tbody', null, sorted.map((r, i) => h('tr', { key: r.id === undefined ? i : r.id },
        columns.map((c) => h('td', { key: c.key, 'data-label': typeof c.label === 'string' ? c.label : undefined, className: c.numeric ? 'r3d-num' : undefined }, c.render ? c.render(r) : r[c.key]))))))));
}

/** page counts from 1. */
export function Pagination({ page, pages, onChange, label = 'Pages', material = 'steel', pixel = 2, ...look }) {
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  const key = (p, props, text) => h(Button, { key: p, material, pixel, ...look, ...props }, text);
  return h('nav', { 'aria-label': label, className: 'r3d-pages r3d-copy' },
    key('prev', { icon: 'left', 'aria-label': 'Previous page', disabled: page <= 1, onClick: () => onChange(page - 1) }),
    near.flatMap((p, i) => [
      i && p - near[i - 1] > 1 ? h('span', { key: `gap${p}`, 'aria-hidden': true }, '…') : null,
      key(p, { 'aria-label': `Page ${p}`, 'aria-current': p === page ? 'page' : undefined, onClick: () => onChange(p) }, String(p)),
    ]),
    key('next', { icon: 'right', 'aria-label': 'Next page', disabled: page >= pages, onClick: () => onChange(page + 1) }));
}

/** items: [{ label, href }]; the last one is the current page. */
export function Breadcrumbs({ items, label = 'Breadcrumb' }) {
  return h('nav', { 'aria-label': label, className: 'r3d-crumbs' }, h('ol', null, items.map((it, i) => h('li', { key: i },
    i === items.length - 1 ? h('span', { 'aria-current': 'page' }, it.label) : h('a', { href: it.href, onClick: it.onClick }, it.label)))));
}

export const Divider = solid('divider', 'div', { role: 'separator' }, 'Divider');
/** Give it a `label` that says what is loading. */
export const Spinner = forwardRef(function Spinner({ label = 'Loading', ...props }, ref) {
  const [set] = useReal3D('spinner', ref);
  const [look, rest] = split(props);
  return h('span', { role: 'status', 'aria-label': label, ...rest, ...look, ref: set, 'data-r3d': 'spinner' });
});

// ------------------------------------------------------------------ layout

const size = (v) => (typeof v === 'number' ? `${v}px` : v);
function layout(base, name) {
  const C = forwardRef(function ({ as = 'div', gap, min, className, style, ...rest }, ref) {
    const vars = { ...(gap === undefined ? null : { '--gap': size(gap) }), ...(min === undefined ? null : { '--min': size(min) }) };
    return h(as, { ...rest, ref, className: className ? `${base} ${className}` : base, style: { ...vars, ...style } });
  });
  C.displayName = name;
  return C;
}
export const Stack = layout('r3d-stack', 'Stack');
export const Row = layout('r3d-row', 'Row');
/** As many equal columns as fit; `min` is the narrowest a column may get. */
export const Grid = layout('r3d-grid', 'Grid');

const Summary = solid('button', 'summary', null, 'Summary');
/** A heading that opens and closes its content. `defaultOpen` or `open` + `onToggle`. */
export const Accordion = forwardRef(function Accordion({ title, children, open, defaultOpen, onToggle, className, style, ...look }, ref) {
  const inner = useRef(null);
  useIsomorphicEffect(() => { if (defaultOpen) inner.current.open = true; }, []);
  const set = useCallback((node) => { inner.current = node; return assign(ref, node); }, [ref]);
  const control = open === undefined ? {} : { open };
  return h('details', { className, style, ...control, ref: set, onToggle: (e) => onToggle && onToggle(e.currentTarget.open) },
    h(Summary, look, title), children);
});

/** A light for as long as the component is mounted. Options as for addLight(). */
export function useLight(options) {
  const light = useRef(null);
  useEffect(() => {
    light.current = addLight(options);
    return () => light.current.remove();
  }, []);
  const key = JSON.stringify({ ...options, anchor: undefined });
  useEffect(() => { light.current.set(options); }, [key, options && options.anchor]);
  return light;
}

// ------------------------------------------------------------- whole pages

const cx = (...names) => names.filter(Boolean).join(' ');

/** Centres its content and caps its width. */
export const Container = layout('r3d-container', 'Container');

/** A band of a page with an optional heading and introduction. */
export function Section({ title, lead, center, children, className, material, ...rest }) {
  return h('section', { ...rest, className: cx('r3d-section', className) }, h('div', { className: 'r3d-container' },
    (title || lead) && h('div', { className: cx('r3d-stack', center && 'r3d-center'), style: { '--gap': '10px' } },
      title && h(Text, { as: 'h2', textScale: 2, material }, title), lead && h('p', { className: 'r3d-lead' }, lead)),
    children));
}

/** links: [{ label, href, current? }]. Children sit at the end, e.g. a sign-in button. */
export function Navbar({ brand, brandHref = '/', links = [], children, material, className, label = 'Main', center, end, search, tabs }) {
  const id = useId();
  return h(Panel, { as: 'header', material, className: cx('r3d-navbar', center && 'r3d-nav-center', className) },
    h('a', { href: brandHref, className: 'r3d-brand' }, typeof brand === 'string' ? h(Text, { as: 'span', material: 'brass' }, brand) : brand),
    search && h('div', { role: 'search', className: 'r3d-nav-search' }, search),
    h('nav', { id, className: cx('r3d-nav', end && 'r3d-nav-end'), 'aria-label': label }, links.map((l) => h('a', { key: l.href, href: l.href, onClick: l.onClick, 'aria-current': l.current ? 'page' : undefined }, l.label))),
    children,
    h(Button, { className: 'r3d-nav-toggle', icon: 'menu', pixel: 2, material: 'steel', 'aria-label': 'Menu', 'aria-controls': id, 'aria-expanded': false }),
    tabs && h('div', { className: 'r3d-nav-extra' }, tabs));
}

/** groups: [{ title, links: [{ label, href }] }]. Children go underneath. */
export function Footer({ groups = [], children, material, className }) {
  return h(Panel, { as: 'footer', material, className: cx('r3d-footer', className) }, h('div', { className: 'r3d-container r3d-stack' },
    groups.length > 0 && h('div', { className: 'r3d-grid', style: { '--min': '160px' } }, groups.map((g) => h('nav', { key: g.title, 'aria-label': g.title },
      h('strong', null, g.title), h('ul', null, g.links.map((l) => h('li', { key: l.href + l.label }, h('a', { href: l.href }, l.label))))))),
    groups.length > 0 && children && h(Divider, null), children));
}

/** The top of a landing page. media sits beside the text, or below it on phones. */
export function Hero({ title, lead, actions, media, material = 'brass', textScale = 3, className }) {
  return h('section', { className: cx('r3d-hero', 'r3d-container', className) },
    h('div', { className: 'r3d-stack' }, h(Text, { as: 'h1', material, textScale }, title), lead && h('p', { className: 'r3d-lead' }, lead), actions && h('div', { className: 'r3d-row' }, actions)),
    media && h('div', null, media));
}

/** An image set into a recess. */
export function Frame({ src, alt, caption, material, width, height, className, children, ...look }) {
  return h(Panel, { as: 'figure', variant: 'inset', material, ...look, className: cx('r3d-frame', className) },
    children || h('img', { src, alt, width, height, loading: 'lazy' }), caption && h('figcaption', null, caption));
}

/** side puts the picture on the left; size is 'small', 'medium' or 'large'; fab is a round button on the picture's edge. */
export function Card({ title, image, imageAlt = '', badge, actions, children, className, frameMaterial, side, size: tall, fab, ...props }) {
  const picture = image && h(Frame, { src: image, alt: imageAlt, pixel: 2, material: frameMaterial });
  const body = h(Fragment, null, title && h(Text, { as: 'h3' }, title), badge && h('div', null, h(Badge, { pixel: 2, material: 'painted' }, badge)),
    tall ? h('div', { className: 'r3d-scroll' }, children) : children, actions && h('div', { className: 'r3d-row' }, actions));
  return h(Panel, { ...props, className: cx('r3d-card', side && 'r3d-card-side', tall && `r3d-card-${tall}`, className) },
    fab && picture ? h('div', { style: { position: 'relative' } }, picture, h('span', { className: 'r3d-fab-half' }, h(Button, { shape: 'round', pixel: 2, material: 'steel', icon: 'plus', ...fab, label: undefined, 'aria-label': fab.label }))) : picture,
    side ? h('div', { className: 'r3d-stack', style: { '--gap': '10px' } }, body) : body);
}

/** A picture, or initials when there is no src. */
export function Avatar({ src, name, size: px = 72, className, style, ...look }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return h(Panel, { as: 'span', variant: 'inset', pixel: 2, ...look, className: cx('r3d-avatar', className), style: { '--size': size(px), ...style }, ...(src ? null : { role: 'img', 'aria-label': name }) },
    src ? h('img', { src, alt: name }) : h('span', { 'aria-hidden': true }, initials));
}

export function Stat({ value, label, hint, material = 'brass', className }) {
  return h('div', { className: cx('r3d-stat', className) }, h('span', null, label), h(Text, { as: 'strong', textScale: 2, material }, String(value)), hint && h('span', { className: 'r3d-hint' }, hint));
}

export function Quote({ children, name, role, avatar, className, ...look }) {
  return h(Panel, { as: 'blockquote', ...look, className: cx('r3d-quote', className) }, h('p', null, children),
    name && h('footer', null, h(Avatar, { name, src: avatar, size: 56 }), h('span', null, h('strong', null, name), role && h('br'), role)));
}

/** items: [{ title, text }], numbered in order. */
export function Steps({ items, material = 'steel', className }) {
  return h('ol', { className: cx('r3d-steps', className) }, items.map((s, i) => h('li', { key: i }, h(Badge, { material, 'aria-hidden': true }, String(i + 1)),
    h('div', null, h('strong', null, s.title), h('p', null, s.text)))));
}

/** onRemove adds a remove button. */
export function Tag({ children, image, onRemove, className }) {
  return h('span', { className: cx('r3d-tag', className) }, image && h('img', { src: image, alt: '' }), children, onRemove && h('button', { type: 'button', 'aria-label': `Remove ${children}`, onClick: onRemove }, '×'));
}

export const Prose = layout('r3d-prose', 'Prose');
export function CodeBlock({ children, label = 'Code', ...look }) {
  return h(Panel, { variant: 'inset', ...look, className: 'r3d-code' }, h('pre', { tabIndex: 0, role: 'region', 'aria-label': label }, h('code', null, children)));
}
export function EmptyState({ title, children, action, ...look }) {
  return h(Panel, { variant: 'inset', ...look }, h('div', { className: 'r3d-empty' }, h(Text, { as: 'h3', style: { textAlign: 'center' } }, title), children && h('p', null, children), action));
}
/** A placeholder while content loads. */
export function Skeleton({ width = '100%', height = 16, lines = 1 }) {
  return h('span', { 'aria-hidden': true, style: { display: 'grid', gap: 12 } }, Array.from({ length: lines }, (_, i) =>
    h('span', { key: i, className: 'r3d-skeleton', style: { width: lines > 1 && i === lines - 1 ? '60%' : width, height } })));
}

/** Swipe, scroll or use the arrows. itemWidth in CSS pixels. */
export function Carousel({ children, label, itemWidth = 340 }) {
  const arrow = (by, icon, text) => h(Button, { icon, pixel: 2, material: 'steel', 'aria-label': text, 'data-r3d-scroll': by });
  return h('div', { role: 'region', 'aria-label': label, className: 'r3d-carousel' },
    h('ul', { className: 'r3d-track', tabIndex: 0, style: { '--item': size(itemWidth) } }, Children.map(children, (c) => h('li', null, c))),
    h('div', { className: 'r3d-row', style: { '--gap': '4px' } }, arrow(-1, 'left', 'Previous'), arrow(1, 'right', 'Next')));
}

/** One slide at a time. auto: milliseconds per slide; adds a pause button. dots marks the place; full fills the window. */
export function Slideshow({ children, label, auto, dots, full, height }) {
  const key = (props) => h(Button, { pixel: 2, material: 'steel', ...props });
  return h('div', { role: 'region', 'aria-label': label, className: cx('r3d-carousel r3d-slideshow', full && 'r3d-full-slides'), 'data-r3d-auto': auto, style: height && { '--height': size(height) } },
    h('ul', { className: 'r3d-track', tabIndex: 0 }, Children.map(children, (c) => h('li', null, c))),
    h('div', { className: 'r3d-row', style: { '--gap': '4px' } }, key({ icon: 'left', 'aria-label': 'Previous', 'data-r3d-scroll': -1 }),
      auto ? key({ icon: 'pause', 'aria-label': 'Pause slides', 'data-r3d-pause': '' }) : null, key({ icon: 'right', 'aria-label': 'Next', 'data-r3d-scroll': 1 }), dots ? h('div', { 'data-r3d-dots': '', className: 'r3d-dots' }) : null));
}
/** A picture with words on it, for a Slideshow. */
export function Slide({ src, alt = '', title, middle, children }) {
  return h('figure', { className: 'r3d-slide' }, h('img', { src, alt }), (title || children) && h('figcaption', { className: cx('r3d-caption', middle && 'r3d-middle') }, title && h(Text, { as: 'h3', material: 'brass' }, title), children && h('div', null, children)));
}
/** Things standing in a ring. onChange gets the number of the one in front. */
export function Coverflow({ children, label, itemWidth = 280, height = 360, onChange }) {
  const el = useRef(null), latest = useRef(onChange);
  latest.current = onChange;
  useEffect(() => {
    const node = el.current, on = (e) => latest.current && latest.current(e.detail);
    node.addEventListener('r3d-change', on);
    return () => node.removeEventListener('r3d-change', on);
  }, []);
  const turn = (by, icon, text) => h(Button, { icon, pixel: 2, material: 'steel', 'aria-label': text, 'data-r3d-turn': by });
  return h('div', { ref: el, className: 'r3d-coverflow', role: 'group', 'aria-roledescription': 'carousel', 'aria-label': label, tabIndex: 0, style: { '--item': size(itemWidth), '--height': size(height) } },
    h('ul', { className: 'r3d-ring' }, Children.map(children, (c) => h('li', null, c))),
    h('div', { className: 'r3d-row', style: { '--gap': '4px' } }, turn(-1, 'left', 'Previous'), turn(1, 'right', 'Next')));
}
/** Two thumbs on one track. value: [from, to]. */
export function RangeSlider({ value, onChange, label, min = 0, max = 100, step, disabled, labels = ['From', 'To'], style, className, ...look }) {
  const el = useRef(null), latest = useRef(onChange);
  latest.current = onChange;
  useEffect(() => {
    // the core moves both inputs, so read them together rather than one at a time
    const node = el.current, on = () => { const [a, b] = node.querySelectorAll('input'); if (latest.current) latest.current([+a.value, +b.value]); };
    node.addEventListener('input', on);
    return () => node.removeEventListener('input', on);
  }, []);
  useIsomorphicEffect(() => {
    el.current.querySelectorAll('input').forEach((n, i) => { if (+n.value !== value[i]) n.value = value[i]; });
    el.current.querySelectorAll('input').forEach((n) => refresh(n));
  }, [value[0], value[1]]);
  const thumb = (i) => h(Slider, { ...look, min, max, step, disabled, defaultValue: value[i], 'aria-label': labels[i] });
  const range = h('div', { ref: el, className: cx('r3d-range', className), role: 'group', 'aria-label': label, style }, thumb(0), thumb(1));
  return label ? h('div', { className: 'r3d-labelled' }, h('span', { 'aria-hidden': true }, label), range) : range;
}
/** A floating button that opens into more. actions: [{ icon, label, onClick }]. fixed puts it in the corner. */
export function SpeedDial({ icon = 'plus', label, actions, side, hover, toolbar, fixed, className, ...look }) {
  const keys = actions.map((a) => h(Button, { key: a.label, shape: 'round', pixel: 2, material: a.material || 'steel', icon: a.icon, 'aria-label': a.label, tip: a.label, tipSide: side ? undefined : 'left', onClick: a.onClick }));
  return h('div', { className: cx('r3d-dial', fixed && 'r3d-fab', className), 'data-side': side, 'data-hover': hover ? '' : undefined, 'data-toolbar': toolbar ? '' : undefined },
    h(Button, { shape: 'round', icon, ...look, 'aria-label': label, 'aria-expanded': false }),
    toolbar ? h(Panel, { role: 'group', 'aria-label': label }, keys) : h('div', { role: 'group', 'aria-label': label }, keys));
}
const SummaryPanel = solid('panel', 'summary', null, 'SummaryPanel');
/** items: [{ title, content, start?, end?, material?, open? }]. One at a time unless expandable. */
export function Collapsible({ items, expandable, popout, className, ...look }) {
  const name = useId(), el = useRef(null);
  useIsomorphicEffect(() => { items.forEach((it, i) => { if (it.open) el.current.children[i].open = true; }); }, []);
  return h('div', { ref: el, className: cx('r3d-collapsible r3d-copy', popout && 'r3d-popout', className) }, items.map((it, i) => h('details', { key: i, name: expandable ? undefined : name },
    h(SummaryPanel, { ...look, ...(it.material ? { material: it.material } : null) }, it.start, h('span', null, it.title), it.end && h('span', { className: 'r3d-end' }, it.end)), h('div', null, it.content))));
}
/** Who is signed in, for the top of a Drawer. */
export function UserCard({ name, text, src }) {
  return h('div', { className: 'r3d-user' }, src && h('img', { className: 'r3d-round', src, alt: '', width: 84 }), h('strong', null, name), text && h('span', { className: 'r3d-hint' }, text));
}
/** A solid little picture on its own. Give it a label if it means something. */
export function Icon({ name, label, className, ...look }) {
  return h(Text, { as: 'span', pixel: 2, ...look, icon: name, className: cx('r3d-icon', className), role: 'img', 'aria-label': label, 'aria-hidden': label ? undefined : true });
}
/** items: [{ key?, title?, text?, start?, end?, href?, onClick?, onDismiss?, current?, heading? }]. onDismiss adds a button and swiping. */
export function List({ items, className, ...look }) {
  const el = useRef(null), latest = useRef(items);
  latest.current = items;
  useEffect(() => {
    // React removes the row itself, so stop the core from doing it
    const node = el.current, on = (e) => { const it = latest.current[[...node.children].indexOf(e.target)]; e.preventDefault(); if (it && it.onDismiss) it.onDismiss(); };
    node.addEventListener('r3d-dismiss', on);
    return () => node.removeEventListener('r3d-dismiss', on);
  }, []);
  return h(Panel, { ...look, className }, h('ul', { className: 'r3d-list', ref: el }, items.map((it, i) => {
    const inner = h(Fragment, null, it.start, h('span', { className: 'r3d-grow' }, it.title, it.text && h(Fragment, null, h('br'), h('span', { className: 'r3d-hint' }, it.text))), it.end,
      it.onDismiss && h(Button, { pixel: 2, material: 'steel', icon: 'close', 'aria-label': 'Dismiss', onClick: it.onDismiss }));
    return h('li', { 'data-r3d-swipe': it.onDismiss ? '' : undefined, key: it.key === undefined ? i : it.key, className: it.heading ? 'r3d-list-title' : undefined },
      it.href ? h('a', { href: it.href, onClick: it.onClick, 'aria-current': it.current ? 'page' : undefined }, inner)
      : it.onClick ? h('button', { type: 'button', onClick: it.onClick }, inner) : inner);
  })));
}
/** A round button that stays in the corner of the window. Needs an aria-label. */
export const Fab = forwardRef(function Fab({ className, ...props }, ref) {
  return h(Button, { icon: 'plus', shape: 'round', ...props, ref, className: cx('r3d-fab', className) });
});
/** Put it last in a Card; its children roll up over the card. */
export function Reveal({ label = 'More', children, material = 'steel', ...look }) {
  return h('details', { className: 'r3d-reveal' }, h(Summary, { pixel: 2, ...look }, label), h(Panel, { material }, children));
}
/** A picture that opens large. full: a bigger file, if there is one. */
export function Zoom({ src, alt, full, ...look }) {
  return h(Frame, look, h('button', { type: 'button', className: 'r3d-zoom', 'data-full': full }, h('img', { src, alt, loading: 'lazy' })));
}
/** A picture that moves slower than the page. Children sit on top of it. */
export function Parallax({ src, alt = '', height = 380, children, className }) {
  return h('div', { className: cx('r3d-parallax', className), style: { '--height': size(height) } }, h('img', { src, alt }), children);
}
/** Twelve columns. Give children style={{ '--span': 4, '--small': 6 }} or use <Col>. */
export const Columns = layout('r3d-cols', 'Columns');
export function Col({ span = 12, small = 12, medium, at, order, style, ...rest }) {
  return h('div', { ...rest, style: { '--span': span, '--small': small, ...(medium ? { '--medium': medium } : null), ...(at ? { '--at': at } : null), ...(order ? { '--order': order } : null), ...style } });
}
/** Links that light up as their sections scroll past. links: [{ label, href: '#id' }] */
export function Contents({ links, label = 'On this page' }) {
  return h('nav', { 'aria-label': label, 'data-r3d-spy': '', className: 'r3d-toc r3d-copy' }, links.map((l) => h('a', { key: l.href, href: l.href }, l.label)));
}

/** Sidebar navigation beside the page content. links as for Navbar. */
export function AppLayout({ title, links, sidebar, children, material, label = 'Section' }) {
  return h('div', { className: 'r3d-app' }, h(Panel, { as: 'aside', material, className: 'r3d-sidebar' }, title && h(Text, { as: 'h2' }, title),
    h('nav', { 'aria-label': label }, links.map((l) => h('a', { key: l.href, href: l.href, onClick: l.onClick, 'aria-current': l.current ? 'page' : undefined }, l.label))), sidebar),
  h('div', { className: 'r3d-stack', style: { minWidth: 0 } }, children));
}
