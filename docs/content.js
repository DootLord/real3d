// One entry per page. html is both the live example and the code shown.
// Add a page by adding an entry; the sidebar and search follow.
window.DOCS = [
{ group: 'Controls', id: 'button', name: 'Button', text: 'A key that sinks when pressed and throws sparks if it is metal. Use a link with the same attribute when it goes somewhere.',
  html: `<div class="r3d-row">
  <button data-r3d="button">Play</button>
  <button data-r3d="button" data-r3d-material="steel" data-r3d-icon="settings">Options</button>
  <button data-r3d="button" data-r3d-material="brass" aria-pressed="true">Sound</button>
  <button data-r3d="button" data-r3d-material="stone">Back</button>
  <button data-r3d="button" data-r3d-shape="round" data-r3d-icon="heart" aria-label="Like"></button>
  <button data-r3d="button" disabled>Locked</button>
</div>`,
  react: `<Button onClick={play}>Play</Button>
<Button material="steel" icon="settings">Options</Button>
<Button material="brass" pressed={sound} onClick={toggle}>Sound</Button>
<Button shape="round" icon="heart" aria-label="Like" />
<Button disabled>Locked</Button>
<Button href="/shop">A link</Button>` },
{ group: 'Controls', id: 'fab', name: 'Floating button', text: 'A round button that stays in the corner while the page scrolls. Add r3d-pulse to draw the eye to it, and take it away once it has been used.',
  html: `<p>Look at the bottom right corner of the window.</p>
<button data-r3d="button" data-r3d-shape="round" data-r3d-icon="plus"
  class="r3d-fab r3d-pulse" aria-label="New note"
  onclick="this.classList.remove('r3d-pulse')"></button>`,
  react: `<Fab icon="plus" aria-label="New note" className={fresh ? 'r3d-pulse' : ''} onClick={add} />` },
{ group: 'Controls', id: 'choices', name: 'Checkbox, radio, switch', text: 'Native inputs inside a label. The label carries the attribute, never the input.',
  html: `<div class="r3d-stack">
  <div class="r3d-row">
    <label data-r3d="checkbox"><input type="checkbox" checked> Music</label>
    <label data-r3d="checkbox"><input type="checkbox"> Voices</label>
    <label data-r3d="checkbox"><input type="checkbox" disabled> Subtitles</label>
  </div>
  <div class="r3d-row">
    <label data-r3d="radio"><input type="radio" name="level" checked> Easy</label>
    <label data-r3d="radio"><input type="radio" name="level"> Hard</label>
  </div>
  <label data-r3d="switch"><input type="checkbox" role="switch"> Main power</label>
</div>`,
  react: `<Checkbox checked={music} onChange={(e) => setMusic(e.target.checked)}>Music</Checkbox>
<Radio name="level" value="easy" defaultChecked>Easy</Radio>
<Switch defaultChecked>Main power</Switch>` },
{ group: 'Controls', id: 'segmented', name: 'Segmented control', text: 'Pick one of a few. It is a group of radio buttons, so arrow keys work.',
  html: `<div class="r3d-segments" role="radiogroup" aria-label="Speed">
  <label data-r3d="segment"><input type="radio" name="speed" value="slow"> Slow</label>
  <label data-r3d="segment"><input type="radio" name="speed" value="normal" checked> Normal</label>
  <label data-r3d="segment"><input type="radio" name="speed" value="fast"> Fast</label>
</div>`,
  react: `<Segmented label="Speed" options={['Slow', 'Normal', 'Fast']} value={speed} onChange={setSpeed} />` },
{ group: 'Controls', id: 'slider', name: 'Slider and knob', text: 'Both hold a native range input. Drag the slider quickly and the grip throws sparks.',
  html: `<div class="r3d-row">
  <label data-r3d="slider"><input type="range" min="0" max="100" value="40" aria-label="Volume"></label>
  <label data-r3d="knob"><input type="range" min="0" max="11" value="7" aria-label="Gain"></label>
</div>`,
  react: `<Slider label="Volume" value={volume} onChange={(e) => setVolume(e.target.value)} />
<Knob label="Gain" min={0} max={11} defaultValue={7} />` },

{ group: 'Forms', id: 'field', name: 'Text field', text: 'One frame for inputs, text areas, selects and file inputs. aria-invalid turns the frame red and shorts it out, with a shake.',
  html: `<div class="r3d-stack">
  <label class="r3d-labelled"><span>Name</span>
    <span data-r3d="field" data-r3d-icon="user"><input placeholder="Keeper"></span></label>
  <label class="r3d-labelled"><span>Harbour</span>
    <span data-r3d="field"><select><option>North</option><option>South</option></select></span></label>
  <label class="r3d-labelled"><span>Password</span>
    <span data-r3d="field"><input id="pass" type="password" value="1234"></span></label>
  <div><button data-r3d="button" data-r3d-pixel="2" onclick="pass.ariaInvalid = pass.ariaInvalid ? null : 'true'">Try the error</button></div>
</div>`,
  react: `<Input label="Name" icon="user" placeholder="Keeper" />
<Select label="Harbour"><option>North</option><option>South</option></Select>
<Textarea label="Message" hint="No more than a page." />
<Input label="Password" type="password" error="Too short" />` },
{ group: 'Forms', id: 'counter', name: 'Character counter', text: 'Shows how much has been typed. Point data-r3d-count at the id of the field.',
  html: `<div class="r3d-labelled">
  <label for="bio">About you</label>
  <span data-r3d="field"><textarea id="bio" maxlength="120">I keep the lamp.</textarea></span>
  <span class="r3d-hint" data-r3d-count="bio"></span>
</div>`,
  react: `<Textarea label="About you" maxLength={120} counter />` },
{ group: 'Forms', id: 'date', name: 'Date picker', text: 'A native date input with our own calendar. Arrow keys move by day and week, Page Up and Page Down by month. Set the page language with lang on <html>.',
  html: `<label class="r3d-labelled"><span>Arrival</span>
  <span data-r3d="field"><input type="date" value="2026-12-18" min="2026-12-01"></span>
</label>`,
  react: `<DatePicker label="Arrival" value={day} min="2026-12-01" onChange={(e) => setDay(e.target.value)} />` },
{ group: 'Forms', id: 'time', name: 'Time picker', text: 'Hours and minutes in two columns. step is in seconds, as in plain HTML; without one the minutes go in fives.',
  html: `<label class="r3d-labelled"><span>Lamp lighting</span>
  <span data-r3d="field"><input type="time" value="18:30" step="900"></span>
</label>`,
  react: `<TimePicker label="Lamp lighting" step={900} value={time} onChange={(e) => setTime(e.target.value)} />` },
{ group: 'Forms', id: 'autocomplete', name: 'Autocomplete', text: 'An input with a datalist, written the standard way. Type a letter to see matches.',
  html: `<label class="r3d-labelled"><span>Port of call</span>
  <span data-r3d="field"><input list="ports" placeholder="Start typing"></span>
</label>
<datalist id="ports">
  <option>Aberdeen</option><option>Bergen</option><option>Cork</option>
  <option>Oban</option><option>Oslo</option><option>Reykjavik</option><option>Tromso</option>
</datalist>`,
  react: `<Autocomplete label="Port of call" options={ports} value={port} onChange={(e) => setPort(e.target.value)} />` },
{ group: 'Forms', id: 'chips', name: 'Chip input', text: 'Enter or a comma adds a chip. Backspace in the empty field removes the last one. Each chip submits a value under data-name.',
  html: `<div class="r3d-chips r3d-copy" data-name="tags">
  <span class="r3d-tag">coast<button type="button" aria-label="Remove coast">×</button><input type="hidden" name="tags" value="coast"></span>
  <span class="r3d-tag">night<button type="button" aria-label="Remove night">×</button><input type="hidden" name="tags" value="night"></span>
  <span data-r3d="field"><input aria-label="Add a tag" placeholder="Add a tag"></span>
</div>`,
  react: `<ChipInput label="Tags" name="tags" value={tags} onChange={setTags} placeholder="Add a tag" />` },
{ group: 'Forms', id: 'multiselect', name: 'Multiple select', text: 'A click turns one option on or off; no modifier key needed.',
  html: `<label class="r3d-labelled"><span>Supplies</span>
  <span data-r3d="field"><select multiple size="4">
    <option selected>Oil</option><option>Rope</option><option selected>Bread</option><option>Matches</option><option>Tea</option>
  </select></span>
</label>`,
  react: `<MultiSelect label="Supplies" size={4} defaultValue={['Oil', 'Bread']}>
  <option>Oil</option><option>Rope</option><option>Bread</option>
</MultiSelect>` },
{ group: 'Forms', id: 'stepper', name: 'Number stepper', text: 'A number input with a minus and a plus key. min, max and step apply.',
  html: `<div class="r3d-stepper">
  <button type="button" data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="minus" data-r3d-step="-1" aria-label="Decrease"></button>
  <span data-r3d="field"><input type="number" value="3" min="0" max="9" aria-label="Crew"></span>
  <button type="button" data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="plus" data-r3d-step="1" aria-label="Increase"></button>
</div>`,
  react: `<Stepper label="Crew" min={0} max={9} defaultValue={3} />` },

{ group: 'Content', id: 'text', name: 'Heading', text: 'Solid letters that cast shadows. Keep it to one short line; it wraps if it must.',
  html: `<div class="r3d-stack">
  <h2 data-r3d="text" data-r3d-material="brass" data-r3d-text-scale="3">Emberlight</h2>
  <h3 data-r3d="text" data-r3d-material="stone" data-r3d-text-scale="2">Cut from rock</h3>
  <h4 data-r3d="text">Plain steel</h4>
</div>`,
  react: `<Text as="h1" material="brass" textScale={3}>Emberlight</Text>` },
{ group: 'Content', id: 'panel', name: 'Panel', text: 'A raised surface for anything, or a recess with the inset variant. Text inside picks a readable colour by itself.',
  html: `<div class="r3d-grid" style="--min: 200px">
  <div data-r3d="panel">Iron, raised.</div>
  <div data-r3d="panel" data-r3d-material="wood">Wood, raised.</div>
  <div data-r3d="panel" data-r3d-material="stone">Stone, raised.</div>
  <div data-r3d="panel" data-r3d-variant="inset">Iron, inset.</div>
</div>`,
  react: `<Panel material="wood">Wood, raised.</Panel>
<Panel variant="inset">Iron, inset.</Panel>` },
{ group: 'Content', id: 'card', name: 'Card and card reveal', text: 'A panel with a picture, a heading and actions. Put a details element with r3d-reveal last and its panel rolls up over the card.',
  html: `<article data-r3d="panel" class="r3d-card" style="max-width: 360px">
  <figure data-r3d="panel" data-r3d-variant="inset" data-r3d-pixel="2" class="r3d-frame"><img src="../examples/img/foundry.png" alt="A furnace"></figure>
  <h3 data-r3d="text">Foundry</h3>
  <p>Fire moves the machines.</p>
  <details class="r3d-reveal">
    <summary data-r3d="button" data-r3d-pixel="2">Details</summary>
    <div data-r3d="panel" data-r3d-material="wood"><p>Let one furnace cool and the whole floor plan changes. Twelve rooms, two endings.</p></div>
  </details>
</article>`,
  react: `<Card title="Foundry" image="/foundry.png" imageAlt="A furnace">
  <p>Fire moves the machines.</p>
  <Reveal label="Details" material="wood">
    <p>Let one furnace cool and the whole floor plan changes.</p>
  </Reveal>
</Card>` },
{ group: 'Content', id: 'list', name: 'List', text: 'Rows with something at either end. A row made of one link or button is clickable across its whole width.',
  html: `<div data-r3d="panel" style="max-width: 480px"><ul class="r3d-list">
  <li class="r3d-list-title">On watch</li>
  <li><span data-r3d="lamp" role="img" aria-label="Awake"></span><span class="r3d-grow">Isla<br><span class="r3d-hint">Lamp room</span></span><span data-r3d="badge" data-r3d-pixel="2">3</span></li>
  <li><a href="#/list"><span class="r3d-grow">Open the log</span><span aria-hidden="true">→</span></a></li>
  <li><button type="button"><span class="r3d-grow">Ring the bell</span></button></li>
</ul></div>`,
  react: `<List items={[
  { title: 'On watch', heading: true },
  { title: 'Isla', text: 'Lamp room', start: <Lamp label="Awake" />, end: <Badge pixel={2}>3</Badge> },
  { title: 'Open the log', href: '/log' },
  { title: 'Ring the bell', onClick: ring },
]} />` },
{ group: 'Content', id: 'table', name: 'Table', text: 'The React version sorts columns marked sortable.',
  html: `<div data-r3d="panel" data-r3d-variant="inset"><div class="r3d-scroll"><table class="r3d-table">
  <thead><tr><th scope="col">Ship</th><th scope="col">Port</th><th scope="col" class="r3d-num">Crew</th></tr></thead>
  <tbody>
    <tr><td>Marigold</td><td>Bergen</td><td class="r3d-num">14</td></tr>
    <tr><td>Petrel</td><td>Cork</td><td class="r3d-num">9</td></tr>
    <tr><td>Tern</td><td>Oban</td><td class="r3d-num">6</td></tr>
  </tbody>
</table></div></div>`,
  react: `<Table rows={ships} columns={[
  { key: 'name', label: 'Ship', sortable: true },
  { key: 'port', label: 'Port' },
  { key: 'crew', label: 'Crew', numeric: true, sortable: true },
]} />` },
{ group: 'Content', id: 'badge', name: 'Badge, lamp, tag', text: 'Small signs of state. Give a lamp a name that says what it means.',
  html: `<div class="r3d-row r3d-copy">
  <span data-r3d="badge">New</span>
  <span data-r3d="badge" data-r3d-material="brass">12</span>
  <span><span data-r3d="lamp" role="img" aria-label="Online"></span> Online</span>
  <span><span data-r3d="lamp" data-r3d-ink="#ff4a3a" role="img" aria-label="Fault"></span> Fault</span>
  <span class="r3d-tag">coast</span>
</div>`,
  react: `<Badge>New</Badge>
<Lamp on={online} label="Online" />
<Tag onRemove={remove}>coast</Tag>` },
{ group: 'Content', id: 'avatar', name: 'Avatar, quote, stat', text: 'Blocks for people and numbers.',
  html: `<div class="r3d-grid" style="--min: 240px">
  <blockquote data-r3d="panel" data-r3d-material="wood" class="r3d-quote"><p>I left it burning one night and the village was different in the morning.</p>
    <footer><span data-r3d="panel" data-r3d-variant="inset" data-r3d-pixel="2" class="r3d-avatar" style="--size: 56px" role="img" aria-label="Ines Vale"><span aria-hidden="true">IV</span></span><strong>Ines Vale</strong></footer></blockquote>
  <div class="r3d-stat"><span>Ships guided</span><strong data-r3d="text" data-r3d-material="brass" data-r3d-text-scale="2">1,204</strong><span class="r3d-hint">since October</span></div>
</div>`,
  react: `<Quote material="wood" name="Ines Vale">I left it burning one night.</Quote>
<Stat label="Ships guided" value="1,204" hint="since October" />` },
{ group: 'Content', id: 'code', name: 'Code and article text', text: 'r3d-prose sets the spacing of an article. Code sits in a recess.',
  html: `<div class="r3d-prose">
  <p>Run <code>npm run build</code> and look in <a href="#/code">the output folder</a>.</p>
  <div data-r3d="panel" data-r3d-variant="inset" class="r3d-code"><pre tabindex="0"><code>npm install
npm run serve</code></pre></div>
</div>`,
  react: `<Prose>
  <p>Run <code>npm run build</code>.</p>
  <CodeBlock>{'npm install\\nnpm run serve'}</CodeBlock>
</Prose>` },
];
