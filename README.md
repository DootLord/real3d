# real3d

Realtime-lit, retro-realistic pixel UI for plain HTML and React.

Every component is a native HTML element with a small 3D scene drawn behind it. The scenes are ray-marched at low resolution on the GPU, with real shadows, materials and a lamp that follows the pointer. Forms, keyboard use and screen readers work as they do for the native element.

Open [docs/index.html](docs/index.html) for a page on every component with a live example and code to copy. Coming from Materialize? The page "From Materialize" in there lists each of its pages and where to find the same thing here.

## Plain HTML

```html
<link rel="stylesheet" href="dist/real3d.css">
<script src="dist/real3d.js" defer></script>

<button data-r3d="button" data-r3d-material="brass">Start</button>
```

Elements added later are picked up automatically. The script exposes `window.Real3D`.

## React

```jsx
import 'real3d/css';
import { Button, Switch, toast } from 'real3d/react';

<Button material="brass" icon="save" onClick={() => toast('Saved')}>Save</Button>
<Switch checked={music} onChange={(e) => setMusic(e.target.checked)}>Music</Switch>
```

Needs React 18 or later. Native props, refs and server rendering work as usual. In a Next.js app, use the components inside a `'use client'` file.

The package isn't on npm yet. Install it from a local path: `npm install ../real3d`.

## Components

`data-r3d` goes on an element that can have children. Form controls sit inside it.

| Component | HTML | React |
|---|---|---|
| Button | `<button data-r3d="button">Go</button>` | `<Button>Go</Button>` |
| Toggle button | add `aria-pressed="true"` | `<Button pressed={on}>` |
| Icon button | `<button data-r3d="button" data-r3d-icon="trash" aria-label="Delete">` | `<Button icon="trash" aria-label="Delete" />` |
| Checkbox | `<label data-r3d="checkbox"><input type="checkbox"> Sound</label>` | `<Checkbox>Sound</Checkbox>` |
| Radio | `<label data-r3d="radio"><input type="radio" name="x"> Easy</label>` | `<Radio name="x">Easy</Radio>` |
| Switch | `<label data-r3d="switch"><input type="checkbox" role="switch"> Music</label>` | `<Switch>Music</Switch>` |
| Slider | `<span data-r3d="slider"><input type="range"></span>` | `<Slider label="Volume" />` |
| Text field | `<span data-r3d="field"><input></span>` | `<Input label="Name" />` |
| Text area | `<span data-r3d="field"><textarea></textarea></span>` | `<Textarea label="Notes" />` |
| Select | `<span data-r3d="field"><select>...</select></span>` | `<Select label="World">` |
| Progress | `<span data-r3d="progress"><progress value="4" max="10"></progress></span>` | `<Progress value={4} max={10} />` |
| Heading | `<h2 data-r3d="text">Options</h2>` | `<Text as="h2">Options</Text>` |
| Panel | `<div data-r3d="panel">`, inset: `data-r3d-variant="inset"` | `<Panel variant="inset">` |
| Badge | `<span data-r3d="badge">New</span>` | `<Badge>New</Badge>` |
| Lamp | `<span data-r3d="lamp" role="img" aria-label="Online" data-r3d-on="true"></span>` | `<Lamp on label="Online" />` |
| Tabs | `role="tablist"` around `<button data-r3d="tab" role="tab" aria-controls="id">` | `<Tabs tabs={[{ id, label, content }]} value onChange />` |
| Dialog | `<dialog data-r3d="panel">`, opened with `showModal()` | `<Dialog open onClose>` |
| Accordion | `<details><summary data-r3d="button">More</summary>...</details>` | `<Accordion title="More">` |
| Tooltip | `data-r3d-tip="Text"` on any element | `tip="Text"` on any component |
| Toast | `Real3D.toast('Saved')` | `toast('Saved')` |

To put text above a control in HTML, wrap both: `<label class="r3d-labelled">Volume <span data-r3d="slider">...</span></label>`.

### More controls

| Component | HTML | React |
|---|---|---|
| Segmented | `.r3d-segments` around `<label data-r3d="segment"><input type="radio" name="q"> Low</label>` | `<Segmented options={['Low', 'High']} value onChange label />` |
| Knob | `<span data-r3d="knob"><input type="range"></span>` | `<Knob label="Bass" />` |
| Stepper | `.r3d-stepper` around a number field and buttons with `data-r3d-step="1"` or `"-1"` | `<Stepper label="Lives" min={1} />` |
| Field error | `aria-invalid="true"` on the input, message in `.r3d-error` | `<Input error="Enter a name" hint="..." />` |
| Menu | `<button popovertarget="m">` and `<div id="m" popover role="menu" data-r3d="panel" class="r3d-menu">` holding `role="menuitem"` buttons | `<Menu label="File" items={[{ label, onSelect }, 'separator']} />` |
| Link button | `<a href="/" data-r3d="button">` | `<Button href="/">` |
| Drawer | `<dialog data-r3d="panel" class="r3d-drawer">`, left: `data-side="left"` | `<Drawer open onClose side="left">` |
| Spinner | `<span data-r3d="spinner" role="status" aria-label="Loading"></span>` | `<Spinner label="Loading" />` |
| Divider | `<div data-r3d="divider" role="separator"></div>` | `<Divider />` |
| Alert | `.r3d-alert` panel with a lamp and a `<div>` | `<Alert tone="warning" title="...">` |
| Table | `<table class="r3d-table">` in an inset panel | `<Table columns rows caption />`, with sorting |
| Pagination | `.r3d-pages` around buttons, `aria-current="page"` on one | `<Pagination page pages onChange />` |
| Breadcrumbs | `<nav class="r3d-crumbs"><ol>` | `<Breadcrumbs items />` |

### Pickers, lists and pictures

| Component | HTML | React |
|---|---|---|
| Date, time | `<span data-r3d="field"><input type="date"></span>`, or `type="time"` | `<DatePicker>` `<TimePicker>` |
| Autocomplete | a field with `<input list="ports">` and a `<datalist id="ports">` | `<Autocomplete options>` |
| Chip input | `.r3d-chips` with `data-name="tags"` around `.r3d-tag`s and a field | `<ChipInput value onChange name>` |
| Multiple select | a field with `<select multiple>` | `<MultiSelect>` |
| Character counter | `<span data-r3d-count="field-id">` | `counter` on `<Input>` or `<Textarea>` |
| Round and floating button | `data-r3d-shape="round"`, `class="r3d-fab"`, `class="r3d-pulse"` | `<Button shape="round">` `<Fab>` |
| List | `<ul class="r3d-list">` in a panel | `<List items>` |
| Card reveal | `<details class="r3d-reveal">` last in a card, holding a summary button and a panel | `<Reveal label>` |
| Lightbox | `<button class="r3d-zoom"><img></button>` in a `.r3d-frame` | `<Zoom src alt>` |
| Slideshow | `.r3d-carousel.r3d-slideshow`, `data-r3d-auto="5000"` and a `data-r3d-pause` button | `<Slideshow auto={5000}>` |
| Parallax | `.r3d-parallax` around an `<img>` | `<Parallax src>` |
| Scrollspy | `<nav data-r3d-spy class="r3d-toc">` of `#id` links | `<Contents links>` |
| Spotlight | `Real3D.spotlight('#id', { title, text })` | `spotlight()` |
| Twelve columns | `.r3d-cols`, children with `--span` and `--small` | `<Columns>` `<Col span small>` |

### Layouts and variants

| Component | HTML | React |
|---|---|---|
| Sizes, flat button | `data-r3d-pixel="2"` or `"4"`, `data-r3d-variant="flat"`, full width `r3d-block` | `pixel={2}` `variant="flat"` |
| Speed dial, toolbar | `.r3d-dial` around a round button with `aria-expanded` and a `role="group"`; `data-side`, `data-hover`, `data-toolbar` | `<SpeedDial label actions side hover toolbar fixed>` |
| Range | `.r3d-range` around two sliders | `<RangeSlider value={[a, b]} onChange>` |
| Half-on checkbox | `input.indeterminate = true` | `<Checkbox indeterminate>` |
| Success message | `.r3d-success` after the field | `<Input success="Looks right" />` |
| Picker options | `data-r3d-closed="0,6"` shuts weekdays; `data-image` on an `<option>`; `data-r3d-sort="none"` on the input | `closed` on `<DatePicker>`, `sort` and `{ value, image }` on `<Autocomplete>` |
| Collapsible | `.r3d-collapsible` around `<details>` whose `<summary>` is a panel; `r3d-popout` | `<Collapsible items popout expandable>` |
| Card layouts | `r3d-card-side`, `r3d-card-small` `-medium` `-large`, `.r3d-fab-half` on the picture | `side` `size` `fab` on `<Card>` |
| Swipe to dismiss | `data-r3d-swipe` on the row, `data-r3d-close="li"` on a button in it | `onDismiss` on an item of `<List>` |
| Table styles | `r3d-striped` `r3d-centered` `r3d-plain` `r3d-table-stack` | `striped` `centered` `stack` |
| 3D carousel | `.r3d-coverflow` around `.r3d-ring`, and buttons with `data-r3d-turn="1"` or `"-1"` | `<Coverflow label onChange>` |
| Captioned slides | `.r3d-slide` with `.r3d-caption`, `data-r3d-dots`, `r3d-full-slides` | `<Slideshow dots full height>` with `<Slide>` |
| Navbar layouts | `r3d-nav-center`, `r3d-nav-end`, `.r3d-nav-search`, `.r3d-nav-extra` | `center` `end` `search` `tabs` on `<Navbar>` |
| Swipeable and wide tabs | `.r3d-panes` around the panels, `r3d-tabs-fill` | `swipe` `fill` on `<Tabs>` |
| Side navigation | `.r3d-user` in a drawer; `data-r3d-edge` opens it by touch; `r3d-full` | `<UserCard>`; `edge` `onOpen` `full` on `<Drawer>` |
| Sheet, fixed footer | `r3d-sheet`, `r3d-fixed-footer` on a dialog | `<Sheet footer>` `<Dialog footer>` |
| Hover menu | `data-r3d-hover` on the menu's button | `<Menu hover>` |
| Toast with a button | `Real3D.toast('Deleted', { action: { label: 'Undo', onClick } })`, `Real3D.clearToasts()` | the same functions |
| Tooltip side, markup | `data-r3d-tip-side="right"`, `data-r3d-tip="#template-id"` | `tipSide` `tip` |
| Waves | `data-r3d-waves`, or a colour as its value | `waves` |
| Appear and leave | `r3d-scale` with the `hidden` attribute, `r3d-appear` | the same classes |

## Whole pages

Put `class="r3d-page"` on `<body>`. It sets the lit background, the typeface and the spacing. Pick a theme with `Real3D.theme('night')`: `workshop`, `night`, `foundry`, `moss` or `daylight`. Add your own to `Real3D.themes`, or just change the wall with `--r3d-ground` on `:root`.

| Piece | HTML | React |
|---|---|---|
| Layout | `r3d-container` `r3d-section` `r3d-center`, and `r3d-stack` `r3d-row` `r3d-grid` with `--gap` and `--min` | `Container` `Section` `Stack` `Row` `Grid` |
| Navbar | `.r3d-navbar` panel with `.r3d-brand`, `.r3d-nav` and a `.r3d-nav-toggle` button | `<Navbar brand links>` |
| Hero, footer | `r3d-hero`, `.r3d-footer` panel | `Hero` `Footer` |
| Sidebar page | `.r3d-app` around a `.r3d-sidebar` panel and the content | `<AppLayout title links>` |
| Card, image, avatar | `.r3d-card` panel; `.r3d-frame` and `.r3d-avatar` inset panels | `Card` `Frame` `Avatar` |
| Carousel | `.r3d-carousel` around a `.r3d-track` list and buttons with `data-r3d-scroll="1"` or `"-1"` | `<Carousel label>` |
| Content | `r3d-prose` `r3d-steps` `r3d-stat` `r3d-quote` `r3d-tag` `r3d-code` `r3d-empty` `r3d-skeleton` | `Prose` `Steps` `Stat` `Quote` `Tag` `CodeBlock` `EmptyState` `Skeleton` |

[examples/site.html](examples/site.html) is a full landing page in plain HTML, and [examples/account.html](examples/account.html) is a multi-page account area in React. Copy from them.

## Look

Each option is a `data-r3d-*` attribute in HTML and a prop in React.

| Attribute | Prop | Values |
|---|---|---|
| `material` | `material` | `plastic` `painted` `iron` `steel` `brass` `stone` `wood` |
| `color` | `color` | a palette name, or any CSS colour except `var()` |
| `ink` | `ink` | label colour, or the colour of the light on lit parts |
| `lettering` | `lettering` | `engraved` `raised` `lit`; by default pale labels are raised and dark ones engraved |
| `icon` | `icon` | `check` `close` `play` `heart` `star` `left` `right` `up` `down` `plus` `minus` `pause` `stop` `menu` `search` `settings` `home` `save` `trash` `calendar` `clock` `user` `mail` `lock` `edit` `copy` `info` `warning` `bell` `folder` `download` `upload` `refresh` `cart` `eye` `moon` `flag` `pin` `link` `share` `camera` `image` `music` `volume` `mute` `phone` `chat` `send` `key` `gift` `trophy` `flame` `bolt` `shield` `filter` `list` `grid` `chart` `code` `book` `truck` `undo` `redo` `exit` `more` `help` `sun` `caret` `dot` `grip` |
| `shape` | `shape` | `round`, for buttons |
| `depth` | `depth` | 1 to 5, how far a panel stands off the wall |
| `fx` | `fx` | `fire` `embers` `smoke` `sparks`: a standing effect along the top edge |
| `text-scale` | `textScale` | 1 to 8, whole numbers |
| `pixel` | `pixel` | CSS pixels per art pixel, 1 to 12, default 3 |
| `shades` | `shades` | brightness steps, 3 to 64, default 16 |
| `dither` | `dither` | 0 to 1, default 0.6 |

The palette has fifteen colours, each also with `-dark` and `-light`, such as `rust` or `moss-dark`. Use the names in `color` and `ink`, the classes `r3d-bg-rust` and `r3d-ink-rust`, or the variable `--r3d-rust`. The "Colours" page in the docs shows them all.

Set defaults for the whole page with `configure({ material: 'steel', pixel: 2 })`. It takes the options above except `icon`, `shape`, `depth` and `fx`, plus `ambient` and `effects`.

## Lights

```js
Real3D.light.set({ height: 80, color: '#ffd0a0' });   // the pointer lamp
Real3D.light.set({ follow: false, x: 0.5, y: 0 });    // fixed at the top of the window
const blue = Real3D.addLight({ x: 1, y: 0.5, color: '#6090ff' });
blue.remove();
```

`flicker`, 0 to 1, makes a light waver like a flame. There can be four lights at once, counting the pointer lamp; sparks and fire have their own. In React, `useLight(options)` keeps a light for as long as the component is mounted. The page can use the lamp's position through the CSS variables `--r3d-light-x` and `--r3d-light-y`.

## Custom materials and icons

```js
Real3D.defineMaterial('jade', { color: '#3f9b76', accent: '#1f5c45', rough: 0.2, texture: 'stone', grain: 0.4 });
Real3D.defineIcon('key', ['.###....', '##.##...', '########', '##.##.##', '.###....']);
```

Material fields: `color`, `accent`, `metal`, `rough`, `grain`, `bump`, `wear` (all 0 to 1 except the colours) and `texture` (`smooth`, `brushed`, `stone`, `wood`).

## Text

Buttons, tabs, badges and headings use a drawn face that has capitals only; screen readers still get the text as written. Headings wrap to their container, and drop to a smaller `text-scale` when one word is too wide. All other text uses the `real3d` webfont, which is sharpest at 16px, 24px and 32px. It covers basic Latin; other characters fall back to a system font. Set `--r3d-font` to use your own, and add the class `r3d-copy` to give other text the same face and relief.

## Movement

Drawers, dialogs, menus, accordions, toasts and tab panels animate in small steps, and the lamps follow them as they move. Set the pace with `--r3d-speed` (default `260ms`). Browsers without `@starting-style` show them without the animation.

## Sparks and other effects

Metal keys throw sparks when pressed, stone and wood chip, progress bars weld as they advance, invalid fields short out, and dialogs land in dust. Hot particles carry a light that falls on nearby components, and they bounce off the tops of them.

```js
Real3D.burst('#save', { count: 70 });                        // or an element, or { x, y }
Real3D.burst(el, { kind: 'embers', from: 'top' });           // sparks embers chips dust smoke glint
Real3D.burst(el, { color: '#5fb8ff', angle: -90, spread: 60, speed: 1.2 });
Real3D.jolt(el);                                             // a short shake
Real3D.powerUp();                                            // the lights stutter on
Real3D.configure({ effects: 0 });                            // none; 1 is normal, 2 is twice as much
```

Put `data-r3d-effects="off"` on any element to keep it and everything in it calm. Reduced motion turns all of this off. A standing `fx` keeps the page drawing while it is on screen, so use one or two.

## Good to know

- After setting a slider's `value` from a script, call `Real3D.refresh(slider)`. Checkboxes, radios, switches and progress bars update themselves, and so do the React components.
- Shadows reach 16 art pixels past an element. If one near the edge makes the page scroll sideways, set `html { overflow-x: hidden }` and `body { overflow-x: clip }`.
- The open list of a `<select>` is drawn by real3d, except on touch screens, where the system list opens. Put `data-r3d-native` on the field to always keep the system list.
- Without WebGL2, components fall back to a plain CSS look. With reduced motion on, the lamp stays still and presses are instant.

## Development

`npm install`, then `npm run serve` for http://localhost:8000 (components) and http://localhost:8000/react.html. `npm run build` writes `dist/`.

| File | What it holds |
|---|---|
| `src/kinds.js` | the shape of every component; start here to add one |
| `src/shaders.js` | geometry and lighting |
| `src/component.js` | reading state from the DOM, animation, drawing |
| `src/effects.js` | sparks, dust, smoke, fire |
| `src/widgets.js` | pickers, autocomplete, chips, lightbox, spotlight, themes |
| `src/leaving.js` | closing movements for browsers that cannot do them in CSS, such as Firefox |
| `src/site.js` | select list, range, speed dial, 3D carousel, swiping |
| `docs/content.js`, `content2.js`, `content3.js` | the documentation pages |
| `docs/materialize.js` | the table that maps Materialize to real3d |
| `src/engine.js` | GPU context, lights, frame loop |
| `src/font.js` | typefaces and icons |
| `src/options.js` | defaults and materials |
| `src/react.js` | React components |
