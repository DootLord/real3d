// The documentation site. Pages come from content.js; this file only lays them out.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const code = (s) => `<div data-r3d="panel" data-r3d-variant="inset" class="r3d-code"><pre tabindex="0" role="region" aria-label="Code"><code>${esc(s)}</code></pre></div>`;
const row = (...c) => `<tr>${c.map((x) => `<td>${x}</td>`).join('')}</tr>`;
const table = (head, rows) => `<div data-r3d="panel" data-r3d-variant="inset"><div class="r3d-scroll"><table class="r3d-table"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => row(...r)).join('')}</tbody></table></div></div>`;
const c = (s) => `<code>${esc(s)}</code>`;

const guides = [
  { group: 'Guide', id: 'start', name: 'Getting started', body: () => `
    <p>real3d draws ordinary HTML controls as small 3D models, lit in real time and shown as pixel art. The controls stay native, so forms, keyboards and screen readers work as they always did.</p>
    <h2 data-r3d="text">Plain HTML</h2>
    <p>Build the files with ${c('npm run build')}, then load two of them. Anything with a ${c('data-r3d')} attribute is drawn, including elements added later.</p>
    ${code(`<link rel="stylesheet" href="dist/real3d.css">
<script src="dist/real3d.js" defer></script>

<body class="r3d-page">
  <button data-r3d="button">Play</button>
</body>`)}
    <h2 data-r3d="text">React</h2>
    <p>Import the stylesheet once. Components take the usual props of the element they stand for.</p>
    ${code(`import 'real3d/css';
import { Button, Input } from 'real3d/react';

<Input label="Name" />
<Button material="brass" onClick={save}>Save</Button>`)}
    <p>There is nothing to initialise. Put ${c('data-r3d-ignore')} on an element to leave everything inside it alone.</p>
    <p>Some examples on these pages find an element by its id from ${c('onclick')}. That keeps them short; in your own code use event listeners.</p>` },
  { group: 'Guide', id: 'look', name: 'Materials and look', body: () => `
    <p>Every option is an attribute in HTML and a prop in React: ${c('data-r3d-text-scale="2"')} is ${c('textScale={2}')}.</p>
    <div class="r3d-row">${Real3D.names.materials.map((m) => `<button data-r3d="button" data-r3d-material="${m}">${m}</button>`).join('')}</div>
    ${table(['Option', 'Values', 'What it does'], [
      ['material', Real3D.names.materials.join(', '), 'Colour, shine, grain and wear, and what flies off when it is struck'],
      ['color', 'Any CSS colour except var()', 'Replaces the colour of the material'],
      ['ink', 'Any CSS colour except var()', 'The label, or the light on lit parts'],
      ['lettering', 'engraved, raised, lit', 'How the label is made'],
      ['text-scale', '1 to 8', 'Label size, in whole steps'],
      ['pixel', '1 to 12, normally 3', 'CSS pixels for each art pixel'],
      ['shades', '3 to 64, normally 16', 'Brightness steps'],
      ['dither', '0 to 1, normally 0.6', 'How much the steps are mixed'],
      ['shape', 'round', 'Buttons only'],
      ['fx', 'fire, embers, smoke, sparks', 'A standing effect along the top edge'],
    ])}` },
  { group: 'Guide', id: 'icons', name: 'Icons', body: () => `
    <p>Put a name in ${c('data-r3d-icon')} or the ${c('icon')} prop. A button with only an icon needs an ${c('aria-label')}. Press one to copy its name.</p>
    <div class="r3d-row" style="--gap: 10px">${Real3D.names.icons.map((i) => `<button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="${i}" data-r3d-tip="${i}" data-copy-text="${i}" aria-label="Copy ${i}"></button>`).join('')}</div>
    <p>Add your own with up to seven rows of text.</p>
    ${code(`Real3D.defineIcon('flag', ['####...', '#######', '#######', '...####', '#......', '#......']);`)}` },
  { group: 'Guide', id: 'themes', name: 'Themes', body: () => `
    <p>A theme sets the wall, the text on it, the lamp and the ambient light. Try them here or in the bar above.</p>
    <div class="r3d-row">${Object.keys(Real3D.themes).map((t) => `<button data-r3d="button" data-r3d-material="steel" data-theme="${t}">${t}</button>`).join('')}</div>
    ${code(`Real3D.theme('night');

// your own
Real3D.themes.harbour = {
  ground: '#24404a', text: '#eaf4f2',
  lamp: { color: '#d8f0ff', intensity: 1.1 }, ambient: 0.8,
};
Real3D.theme('harbour');`)}
    <p>For a pale wall add ${c('light: true')} so text on the page turns dark. In React, import ${c('theme')} and ${c('themes')} from ${c('real3d/react')}.</p>` },
  { group: 'Guide', id: 'colours', name: 'Colours', body: () => `
    <p>Fifteen colours chosen to look right under the lamps, each with a ${c('-dark')} and a ${c('-light')} shade. Use a name wherever an option takes a colour. Any other CSS colour works too.</p>
    <div class="r3d-grid" style="--min: 150px; --gap: 12px">${Object.keys(Real3D.palette).map((n) => `<button data-r3d="button" data-r3d-variant="flat" data-r3d-pixel="2" data-r3d-color="${n}" data-copy-text="${n}">${n.replace('-', ' ')}</button>`).join('')}</div>
    ${code(`<button data-r3d="button" data-r3d-color="lagoon">Dive</button>
<div class="r3d-bg-coal r3d-ink-amber">Plain elements</div>

color: var(--r3d-rust-light);`)}` },
  { group: 'Guide', id: 'materialize', name: 'From Materialize', body: () => `
    <p>Each page of the Materialize documentation, and where to find the same thing here.</p>
    ${table(['Materialize', 'It covers', 'Here', 'Differences'], window.MATERIALIZE.map(([name, covers, ids, note]) => (covers === undefined ? [`<strong>${name}</strong>`, '', '', '']
      : [name, covers, ids.split(' ').map((id) => { const p = pages.find((x) => x.id === id); return `<a class="r3d-link" href="#/${id}">${p ? p.name : 'MISSING ' + id}</a>`; }).join(', '), note])))}` },
  { group: 'Guide', id: 'motion', name: 'Motion and effects', body: () => `
    <p>Movement is stepped, like sprite frames, and the lamps relight whatever moves. Nothing is drawn while nothing moves.</p>
    ${table(['When', 'What happens'], [
      ['A metal key is pressed', 'Sparks, carrying a light that falls on the components around it'],
      ['A stone or wooden key is pressed', 'Chips fly off'],
      ['The pointer enters a metal key', 'A glint'],
      ['A switch, checkbox or lamp comes on', 'It flickers alight with a small spark'],
      ['A slider is dragged', 'The grip scrapes'],
      ['A progress bar advances', 'Its bright end welds'],
      ['A field becomes invalid', 'It shorts out, shakes and smokes'],
      ['A dialog or drawer opens', 'It lands in dust and sparks'],
    ])}
    <p>Turn the amount up or down, or keep one part of a page calm:</p>
    ${code(`Real3D.configure({ effects: 0 });    // none
Real3D.configure({ effects: 2 });    // twice as much

<form data-r3d-effects="off">…</form>

:root { --r3d-speed: 180ms; }        /* drawers, dialogs, menus */`)}
    <p>People who ask their system for reduced motion get no particles, shaking, flicker or sliding.</p>` },
  { group: 'Guide', id: 'access', name: 'Accessibility', body: () => `
    <ul>
      <li>The drawing is hidden from assistive technology. The native control and its text stay in place.</li>
      <li>Checkboxes, sliders, fields and progress bars carry ${c('data-r3d')} on a wrapper, never on the input.</li>
      <li>Icon buttons and lamps need an ${c('aria-label')}.</li>
      <li>State comes from standard attributes: ${c('disabled')}, ${c('checked')}, ${c('aria-pressed')}, ${c('aria-selected')}, ${c('aria-current')}, ${c('aria-invalid')}.</li>
      <li>High contrast mode switches to the system's own colours and borders.</li>
      <li>Without WebGL 2 the controls keep a plain CSS look and still work.</li>
    </ul>` },
];
const all = [...guides, ...window.DOCS], groups = [...new Set(all.map((p) => p.group))];
const pages = groups.flatMap((g) => all.filter((p) => p.group === g));
const main = document.getElementById('main'), side = document.getElementById('side'), find = document.getElementById('find'), pick = document.getElementById('theme');
let mode = 'html';
try { mode = localStorage.getItem('real3d-docs-code') || 'html'; } catch { /* private window */ }

function sidebar() {
  const words = find.value.trim().toLowerCase().split(/\s+/);
  const hits = pages.filter((p) => words.every((w) => `${p.name} ${p.group} ${p.id} ${p.text || ''}`.toLowerCase().includes(w)));
  let group = '';
  side.innerHTML = hits.map((p) => `${p.group === group ? '' : `<strong>${group = p.group}</strong>`}<a href="#/${p.id}"${p.id === here() ? ' aria-current="page"' : ''}>${p.name}</a>`).join('') || '<p>Nothing found.</p>';
  const now = side.querySelector('[aria-current]');
  if (now && !find.value) now.scrollIntoView({ block: 'center' });
  return hits;
}
const here = () => (location.hash.startsWith('#/') ? location.hash.slice(2) : 'start');

function show(focus) {
  const i = Math.max(0, pages.findIndex((p) => p.id === here()));
  const p = pages[i], before = pages[i - 1], after = pages[i + 1];
  document.title = `${p.name} · real3d`;
  main.innerHTML = `<h1 data-r3d="text" data-r3d-material="brass" data-r3d-text-scale="2">${p.name}</h1>
    ${p.body ? `<div class="r3d-prose">${p.body()}</div>` : `<p class="r3d-lead">${esc(p.text)}</p>
      <div class="docs-stage">${p.html}</div>
      <div class="r3d-row"><div class="r3d-segments" role="radiogroup" aria-label="Code for">
        ${[['html', 'HTML'], ['react', 'React']].map(([v, n]) => `<label data-r3d="segment" data-r3d-pixel="2"><input type="radio" name="mode" value="${v}"${v === mode ? ' checked' : ''}> ${n}</label>`).join('')}
      </div><button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="copy" data-copy>Copy</button></div>
      <div id="code"></div>`}
    <div class="r3d-row" style="margin-top: 24px">
      ${before ? `<a data-r3d="button" data-r3d-pixel="2" data-r3d-material="stone" data-r3d-icon="left" href="#/${before.id}" data-r3d-tip="${before.name}" aria-label="Previous: ${before.name}">Previous</a>` : ''}
      ${after ? `<a class="r3d-end" data-r3d="button" data-r3d-pixel="2" data-r3d-material="stone" href="#/${after.id}" data-r3d-tip="${after.name}" aria-label="Next: ${after.name}">Next</a>` : ''}
    </div>`;
  if (!p.body) document.getElementById('code').innerHTML = code(p[mode]);
  Real3D.scan(main);
  sidebar();
  if (matchMedia('(max-width: 860px)').matches) document.getElementById('pages').open = false;
  scrollTo(0, 0);
  if (focus) main.focus({ preventScroll: true });
}

addEventListener('hashchange', () => { if (!location.hash || location.hash.startsWith('#/')) show(true); });
find.addEventListener('input', sidebar);
find.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const hit = sidebar()[0]; if (hit) location.hash = '/' + hit.id; } });
document.addEventListener('change', (e) => {
  if (e.target.name !== 'mode') return;
  mode = e.target.value;
  try { localStorage.setItem('real3d-docs-code', mode); } catch { /* private window */ }
  document.getElementById('code').innerHTML = code(pages.find((p) => p.id === here())[mode]);
});
document.addEventListener('click', async (e) => {
  const copy = e.target.closest('[data-copy], [data-copy-text]'), t = e.target.closest('[data-theme]');
  if (t) { pick.value = t.dataset.theme; Real3D.theme(t.dataset.theme); Real3D.refresh(pick); }
  if (!copy) return;
  const text = copy.dataset.copyText || pages.find((p) => p.id === here())[mode];
  try { await navigator.clipboard.writeText(text); Real3D.toast(copy.dataset.copyText ? `Copied ${text}` : 'Copied'); }
  catch { Real3D.toast('The browser blocked copying', { material: 'painted' }); }
});
pick.innerHTML = Object.keys(Real3D.themes).map((t) => `<option>${t}</option>`).join('');
pick.addEventListener('change', () => Real3D.theme(pick.value));
document.getElementById('pages').open = matchMedia('(min-width: 861px)').matches;
show();
