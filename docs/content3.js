const key = (icon, label, more = '') => `<button data-r3d="button" data-r3d-shape="round" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="${icon}" aria-label="${label}"${more}></button>`;
const small = (icon, label, more = '') => `<button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="${icon}" aria-label="${label}"${more}></button>`;
DOCS.push(
{ group: 'Controls', id: 'button-kinds', name: 'Button sizes and flat', text: 'pixel sets the size: 2 is small, 3 is normal, 4 is large. The flat variant is a thin plate with no housing, for actions that should stay quiet. r3d-block fills the width.',
  html: `<div class="r3d-stack">
  <div class="r3d-row">
    <button data-r3d="button" data-r3d-pixel="2">Small</button>
    <button data-r3d="button">Normal</button>
    <button data-r3d="button" data-r3d-pixel="4">Large</button>
  </div>
  <div class="r3d-row">
    <button data-r3d="button" data-r3d-variant="flat" data-r3d-material="steel">Flat</button>
    <button data-r3d="button" data-r3d-variant="flat" data-r3d-material="iron">Cancel</button>
    <button data-r3d="button" data-r3d-variant="flat" data-r3d-color="moss">Agree</button>
  </div>
  <button data-r3d="button" data-r3d-material="brass" class="r3d-block">Full width</button>
</div>`,
  react: `<Button pixel={2}>Small</Button>
<Button pixel={4}>Large</Button>
<Button variant="flat" material="iron">Cancel</Button>
<Button className="r3d-block">Full width</Button>` },
{ group: 'Controls', id: 'dial', name: 'Speed dial and toolbar', text: 'A floating button that opens into more. data-side is up, down, left or right. data-hover also opens it under the pointer. data-toolbar turns it into a bar along the bottom of the window. Add r3d-fab to fix it to the corner.',
  html: `<div class="r3d-row" style="--gap: 60px; min-height: 240px; align-items: end">
  <div class="r3d-dial">
    <button data-r3d="button" data-r3d-shape="round" data-r3d-icon="plus" aria-label="Create" aria-expanded="false"></button>
    <div role="group" aria-label="Create">
      ${key('edit', 'Note')}
      ${key('folder', 'Folder')}
      ${key('upload', 'Upload')}
    </div>
  </div>
  <div class="r3d-dial" data-side="right" data-hover>
    <button data-r3d="button" data-r3d-shape="round" data-r3d-material="brass" data-r3d-icon="menu" aria-label="Share" aria-expanded="false"></button>
    <div role="group" aria-label="Share">
      ${key('mail', 'Mail')}
      ${key('copy', 'Copy link')}
    </div>
  </div>
  <div class="r3d-dial r3d-end" data-toolbar>
    <button data-r3d="button" data-r3d-shape="round" data-r3d-material="stone" data-r3d-icon="edit" aria-label="Tools" aria-expanded="false"></button>
    <div role="group" aria-label="Tools" data-r3d="panel">
      ${key('copy', 'Copy')}
      ${key('trash', 'Delete')}
      ${key('save', 'Save')}
      ${key('close', 'Close')}
    </div>
  </div>
</div>`,
  react: `<SpeedDial icon="plus" label="Create" fixed actions={[
  { icon: 'edit', label: 'Note', onClick: addNote },
  { icon: 'folder', label: 'Folder', onClick: addFolder },
]} />
<SpeedDial icon="menu" label="Share" side="right" hover actions={share} />
<SpeedDial icon="edit" label="Tools" toolbar actions={tools} />` },
{ group: 'Controls', id: 'range', name: 'Range', text: 'Two sliders on one track, the lower one first. Neither can pass the other. Pressing the track brings the nearer one there.',
  html: `<div class="r3d-range" role="group" aria-label="Price" style="width: 340px">
  <span data-r3d="slider"><input type="range" min="0" max="100" value="25" aria-label="From"></span>
  <span data-r3d="slider"><input type="range" min="0" max="100" value="70" aria-label="To"></span>
</div>`,
  react: `<RangeSlider label="Price" min={0} max={100} value={[low, high]} onChange={([a, b]) => { setLow(a); setHigh(b); }} />` },
{ group: 'Controls', id: 'indeterminate', name: 'Indeterminate and labelled', text: 'A checkbox can be half on, for a list that is partly chosen; only a script can set it. A switch can carry a word on each side.',
  html: `<div class="r3d-stack">
  <label data-r3d="checkbox"><input type="checkbox" id="some"> Some of them</label>
  <button data-r3d="button" data-r3d-pixel="2" style="justify-self: start; width: fit-content"
    onclick="some.indeterminate = true">Make it half on</button>
  <label data-r3d="switch">Off <input type="checkbox" role="switch" aria-label="Beacon"> On</label>
</div>`,
  react: `<Checkbox indeterminate={some && !all} checked={all} onChange={toggleAll}>All of them</Checkbox>` },

{ group: 'Forms', id: 'select', name: 'Select', text: 'A native select whose open list is ours: groups, pictures and type to find. On touch screens the system list opens instead. data-r3d-native on the field always keeps the system list.',
  html: `<div class="r3d-row">
  <label class="r3d-labelled"><span>World</span>
    <span data-r3d="field"><select>
      <option data-image="../examples/img/lighthouse.png">Lighthouse</option>
      <option data-image="../examples/img/foundry.png">Foundry</option>
      <option data-image="../examples/img/quarry.png">Quarry</option>
    </select></span></label>
  <label class="r3d-labelled"><span>Port</span>
    <span data-r3d="field"><select>
      <optgroup label="Norway"><option>Bergen</option><option selected>Oslo</option></optgroup>
      <optgroup label="Scotland"><option>Aberdeen</option><option disabled>Oban</option></optgroup>
    </select></span></label>
</div>`,
  react: `<Select label="World" value={world} onChange={(e) => setWorld(e.target.value)}>
  <option data-image="/lighthouse.png">Lighthouse</option>
  <option data-image="/foundry.png">Foundry</option>
</Select>` },
{ group: 'Forms', id: 'field-states', name: 'Field icons and messages', text: 'An icon in the field, a hint, an error or a success message, and file inputs. Text areas grow as you type.',
  html: `<div class="r3d-stack">
  <label class="r3d-labelled"><span>Email</span>
    <span data-r3d="field" data-r3d-icon="mail"><input type="email" value="isla@example.com" aria-describedby="mail-ok"></span>
    <span class="r3d-success" id="mail-ok">Looks right</span></label>
  <label class="r3d-labelled"><span>Phone</span>
    <span data-r3d="field"><input value="12" aria-invalid="true" aria-describedby="phone-bad"></span>
    <span class="r3d-error" id="phone-bad">Too short</span></label>
  <label class="r3d-labelled"><span>Chart</span>
    <span data-r3d="field" style="width: 340px"><input type="file"></span></label>
  <label class="r3d-labelled"><span>Log</span>
    <span data-r3d="field"><textarea>Grows as you type.</textarea></span></label>
</div>`,
  react: `<Input label="Email" type="email" icon="mail" success="Looks right" />
<Input label="Phone" error="Too short" />
<Input label="Chart" type="file" />` },
{ group: 'Forms', id: 'picker-options', name: 'Picker options', text: 'data-r3d-closed shuts weekdays, 0 being Sunday. min and max limit the dates. Press the month name to pick a month, then a year. Names, first weekday and 12 or 24 hours follow the reader\'s language. data-image on a datalist option adds a picture; data-r3d-sort="none" keeps your order.',
  html: `<div class="r3d-row">
  <label class="r3d-labelled"><span>Weekdays only</span>
    <span data-r3d="field"><input type="date" value="2026-12-18" data-r3d-closed="0,6"></span></label>
  <label class="r3d-labelled"><span>World</span>
    <span data-r3d="field"><input list="worlds" data-r3d-sort="none" placeholder="Try q"></span></label>
  <datalist id="worlds">
    <option data-image="../examples/img/lighthouse.png">Lighthouse</option>
    <option data-image="../examples/img/quarry.png">Quarry</option>
  </datalist>
</div>`,
  react: `<DatePicker label="Weekdays only" closed={[0, 6]} />
<Autocomplete label="World" sort="none" options={[{ value: 'Quarry', image: '/quarry.png' }]} />` },

{ group: 'Content', id: 'collapsible', name: 'Collapsible', text: 'A stack of sections whose headings can hold icons and badges. Give the details elements the same name to keep one open at a time, leave it out to let several open. r3d-popout lifts the open one out.',
  html: `<div class="r3d-collapsible r3d-popout r3d-copy">
  <details name="log" open>
    <summary data-r3d="panel"><span data-r3d="lamp" role="img" aria-label="New"></span> Monday <span class="r3d-end" data-r3d="badge" data-r3d-pixel="2">4 new</span></summary>
    <p>Fog until noon. Four ships, none lost.</p>
  </details>
  <details name="log">
    <summary data-r3d="panel" data-r3d-material="wood">Tuesday</summary>
    <p>Clear. Trimmed the wick twice.</p>
  </details>
  <details name="log">
    <summary data-r3d="panel" data-r3d-material="stone">Wednesday</summary>
    <p>Nothing. The good kind.</p>
  </details>
</div>`,
  react: `<Collapsible popout items={[
  { title: 'Monday', end: <Badge pixel={2}>4 new</Badge>, content: 'Fog until noon.', open: true },
  { title: 'Tuesday', material: 'wood', content: 'Clear.' },
]} />
<Collapsible expandable items={items} />` },
{ group: 'Content', id: 'card-kinds', name: 'Card layouts', text: 'Sideways cards, set heights with actions that stay at the bottom, tabs inside a card, and a floating button on the edge of a picture.',
  html: `<div class="r3d-grid" style="--min: 320px">
  <article data-r3d="panel" class="r3d-card r3d-card-side">
    ${pic('quarry', 'A quarry')}
    <div class="r3d-stack" style="--gap: 10px"><h3 data-r3d="text">Sideways</h3><p>The picture keeps to the left.</p></div>
  </article>
  <article data-r3d="panel" class="r3d-card r3d-card-small">
    <h3 data-r3d="text">Set height</h3>
    <p>There are three: small, medium and large. Long text scrolls and the actions stay where they are.</p>
    <div class="r3d-row"><button data-r3d="button" data-r3d-pixel="2">Open</button><button data-r3d="button" data-r3d-pixel="2" data-r3d-variant="flat" data-r3d-material="steel">Later</button></div>
  </article>
  <article data-r3d="panel" data-r3d-material="wood" class="r3d-card">
    <div style="position: relative">${pic('foundry', 'A foundry')}
      <span class="r3d-fab-half">${key('plus', 'Add')}</span></div>
    <h3 data-r3d="text">With a button</h3><p>It sits half on the picture.</p>
  </article>
  <article data-r3d="panel" data-r3d-depth="4" class="r3d-card">
    <div role="tablist" class="r3d-tabs r3d-tabs-fill" aria-label="Ship">
      <button role="tab" data-r3d="tab" data-r3d-pixel="2" aria-selected="true" aria-controls="ck1" id="ckt1">Crew</button>
      <button role="tab" data-r3d="tab" data-r3d-pixel="2" aria-selected="false" aria-controls="ck2" id="ckt2" tabindex="-1">Hold</button>
    </div>
    <div role="tabpanel" id="ck1" aria-labelledby="ckt1">Nine, and a cat.</div>
    <div role="tabpanel" id="ck2" aria-labelledby="ckt2" hidden>Oil, rope, oranges.</div>
  </article>
</div>`,
  react: `<Card side title="Sideways" image="/quarry.png">…</Card>
<Card size="small" title="Set height" actions={<Button pixel={2}>Open</Button>}>…</Card>
<Card title="With a button" image="/foundry.png" fab={{ icon: 'plus', label: 'Add', onClick: add }}>…</Card>` },
{ group: 'Content', id: 'list-swipe', name: 'Swipe to dismiss', text: 'Rows with data-r3d-swipe can be thrown off sideways, with a finger or the mouse. A cancelable r3d-dismiss event fires first. Give the same action to a button too, for people who cannot swipe: data-r3d-close takes a selector for what it removes.',
  html: `<div data-r3d="panel" style="max-width: 480px"><ul class="r3d-list">
  <li data-r3d-swipe><span class="r3d-grow">Marigold is early</span>${small('close', 'Dismiss', ' data-r3d-close="li"')}</li>
  <li data-r3d-swipe><span class="r3d-grow">Petrel asks for a pilot</span>${small('close', 'Dismiss', ' data-r3d-close="li"')}</li>
  <li data-r3d-swipe><span class="r3d-grow">Tern sends regards</span>${small('close', 'Dismiss', ' data-r3d-close="li"')}</li>
</ul></div>`,
  react: `<List items={notes.map((n) => ({ key: n.id, title: n.text, onDismiss: () => remove(n.id) }))} />` },
{ group: 'Content', id: 'table-kinds', name: 'Table styles', text: 'r3d-striped, r3d-centered and r3d-plain (no highlight under the pointer). r3d-table-stack turns rows into blocks on phones, using data-label for the headings.',
  html: `<div data-r3d="panel" data-r3d-variant="inset"><table class="r3d-table r3d-striped r3d-table-stack">
  <thead><tr><th scope="col">Ship</th><th scope="col">Port</th><th scope="col">Crew</th></tr></thead>
  <tbody>
    <tr><td data-label="Ship">Marigold</td><td data-label="Port">Bergen</td><td data-label="Crew">14</td></tr>
    <tr><td data-label="Ship">Petrel</td><td data-label="Port">Cork</td><td data-label="Crew">9</td></tr>
    <tr><td data-label="Ship">Tern</td><td data-label="Port">Oban</td><td data-label="Crew">6</td></tr>
  </tbody>
</table></div>`,
  react: `<Table striped stack columns={columns} rows={ships} />` },
{ group: 'Content', id: 'chip-kinds', name: 'Chips and contacts', text: 'A chip can hold a small picture. data-r3d-close removes it.',
  html: `<div class="r3d-row r3d-copy">
  <span class="r3d-tag"><img src="../examples/img/lighthouse.png" alt="">North light</span>
  <span class="r3d-tag"><img src="../examples/img/foundry.png" alt="">Foundry<button type="button" data-r3d-close=".r3d-tag" aria-label="Remove Foundry">×</button></span>
</div>`,
  react: `<Tag image="/lighthouse.png">North light</Tag>
<Tag image="/foundry.png" onRemove={remove}>Foundry</Tag>` },

{ group: 'Pictures', id: 'coverflow', name: '3D carousel', text: 'Things standing in a ring. Drag it, press a side, or use the arrow keys. --item is the width of each and --height the height of the whole. The r3d-change event says which one is in front.',
  html: `<div class="r3d-coverflow" role="group" aria-roledescription="carousel" aria-label="Worlds" tabindex="0" style="--item: 300px; --height: 290px">
  <ul class="r3d-ring">
    <li>${pic('lighthouse', 'The lighthouse')}</li>
    <li>${pic('foundry', 'The foundry')}</li>
    <li>${pic('quarry', 'The quarry')}</li>
    <li><div data-r3d="panel" data-r3d-material="brass" style="height: 180px; box-sizing: border-box">Anything can stand here.</div></li>
    <li><div data-r3d="panel" data-r3d-material="wood" style="height: 180px; box-sizing: border-box">Even this.</div></li>
  </ul>
  <div class="r3d-row" style="--gap: 4px">${small('left', 'Previous', ' data-r3d-turn="-1"')}${small('right', 'Next', ' data-r3d-turn="1"')}</div>
</div>`,
  react: `<Coverflow label="Worlds" itemWidth={300} height={290} onChange={setFront}>
  <Frame src="/lighthouse.png" alt="The lighthouse" />
  <Frame src="/foundry.png" alt="The foundry" />
  <Panel material="brass">Anything can stand here.</Panel>
</Coverflow>` },
{ group: 'Pictures', id: 'hero-slides', name: 'Slider with captions', text: 'Slides with words on them and dots below. Add r3d-full-slides to fill the window.',
  html: `<div class="r3d-carousel r3d-slideshow" role="region" aria-label="Seasons" style="max-width: 640px">
  <ul class="r3d-track" tabindex="0">
    <li><figure class="r3d-slide" style="--height: 340px"><img src="../examples/img/lighthouse.png" alt=""><figcaption class="r3d-caption"><h3 data-r3d="text" data-r3d-material="brass">Autumn</h3><p>The boats come in early.</p></figcaption></figure></li>
    <li><figure class="r3d-slide" style="--height: 340px"><img src="../examples/img/quarry.png" alt=""><figcaption class="r3d-caption r3d-middle"><h3 data-r3d="text" data-r3d-material="brass">Summer</h3><p>The lamp hardly works.</p></figcaption></figure></li>
  </ul>
  <div class="r3d-row"><div data-r3d-dots></div></div>
</div>`,
  react: `<Slideshow label="Seasons" dots height={340} full={false}>
  <Slide src="/lighthouse.png" title="Autumn">The boats come in early.</Slide>
  <Slide src="/quarry.png" title="Summer" middle>The lamp hardly works.</Slide>
</Slideshow>` },
{ group: 'Pictures', id: 'media', name: 'Round pictures and video', text: 'r3d-img never outgrows its container. r3d-round cuts a stepped circle. r3d-video keeps the shape of an embedded player; --ratio changes it.',
  html: `<div class="r3d-row">
  <img class="r3d-round" src="../examples/img/lighthouse.png" alt="The lighthouse" width="140">
  <div data-r3d="panel" data-r3d-variant="inset" class="r3d-frame" style="width: 320px"><div class="r3d-video"><video controls poster="../examples/img/quarry.png"></video></div></div>
</div>`,
  react: `<img className="r3d-round" src="/me.png" alt="Me" width={140} />
<Frame><div className="r3d-video"><iframe src="https://example.com/film" title="Film" /></div></Frame>` },

{ group: 'Navigation', id: 'nav-kinds', name: 'Navbar layouts', text: 'Logo in the middle, links at the end, icons, a search field, a dropdown, and a second row of tabs. The bar sticks to the top by itself.',
  html: `<div class="r3d-stack" style="--gap: 40px">
  <header data-r3d="panel" data-r3d-material="wood" class="r3d-navbar r3d-nav-center" style="position: relative">
    <nav class="r3d-nav" aria-label="Centred"><a href="#/nav-kinds" aria-current="page">Worlds</a><a href="#/nav-kinds">Shop</a></nav>
    <a class="r3d-brand" href="#/nav-kinds"><span data-r3d="text" data-r3d-material="brass">Ember</span></a>
  </header>
  <header data-r3d="panel" class="r3d-navbar" style="position: relative">
    <a class="r3d-brand" href="#/nav-kinds">Ember</a>
    <search class="r3d-nav-search"><span data-r3d="field" data-r3d-pixel="2" data-r3d-icon="search"><input type="search" placeholder="Search" aria-label="Search"></span></search>
    <nav class="r3d-nav r3d-nav-end" aria-label="Tools">
      ${small('bell', 'Alerts')}
      <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="caret" popovertarget="nk" data-r3d-hover aria-haspopup="menu">More</button>
    </nav>
    <div role="tablist" class="r3d-tabs" aria-label="Sections">
      <button role="tab" data-r3d="tab" data-r3d-pixel="2" aria-selected="true">Today</button>
      <button role="tab" data-r3d="tab" data-r3d-pixel="2" aria-selected="false" tabindex="-1">Week</button>
      <a data-r3d="tab" data-r3d-pixel="2" href="../examples/site.html">Elsewhere</a>
    </div>
    <span class="r3d-fab-half">${key('plus', 'Add')}</span>
  </header>
  <div id="nk" popover role="menu" data-r3d="panel" class="r3d-menu" aria-label="More">
    <button role="menuitem" tabindex="-1">Messages <span data-r3d="badge" data-r3d-pixel="2">3</span></button>
    <button role="menuitem" tabindex="-1">Log out</button>
  </div>
</div>`,
  react: `<Navbar brand="Ember" center links={links} />
<Navbar brand="Ember" end search={<Input icon="search" aria-label="Search" pixel={2} />} links={links}
  tabs={<Tabs tabs={tabs} value={tab} onChange={setTab} />} />` },
{ group: 'Navigation', id: 'tab-kinds', name: 'Swipeable and full-width tabs', text: 'Put the panels in r3d-panes and they sit side by side: swipe or scroll to change tab. r3d-tabs-fill shares the width between the tabs. A plain link styled as a tab goes to another page.',
  html: `<div role="tablist" class="r3d-tabs r3d-tabs-fill" aria-label="Seasons">
  <button role="tab" data-r3d="tab" aria-selected="true" aria-controls="sp1" id="st1">Spring</button>
  <button role="tab" data-r3d="tab" aria-selected="false" aria-controls="sp2" id="st2" tabindex="-1">Summer</button>
  <button role="tab" data-r3d="tab" aria-selected="false" aria-controls="sp3" id="st3" tabindex="-1">Autumn</button>
</div>
<div class="r3d-panes">
  <div role="tabpanel" id="sp1" aria-labelledby="st1" data-r3d="panel" data-r3d-material="wood">Paint the rails.</div>
  <div role="tabpanel" id="sp2" aria-labelledby="st2" data-r3d="panel" data-r3d-material="brass">Sleep by day.</div>
  <div role="tabpanel" id="sp3" aria-labelledby="st3" data-r3d="panel" data-r3d-material="stone">Order oil.</div>
</div>`,
  react: `<Tabs swipe fill value={tab} onChange={setTab} tabs={tabs} />` },
{ group: 'Navigation', id: 'sidenav', name: 'Side navigation', text: 'A drawer with a picture and a name at the top and sections that unfold. data-r3d-edge opens it when a finger is drawn in from that side, and swiping back closes it. r3d-full fills the window. For one that is always there, see r3d-app in the example pages.',
  html: `<button data-r3d="button" data-r3d-material="steel" data-r3d-icon="menu" onclick="side1.showModal()">Open</button>
<dialog data-r3d="panel" class="r3d-drawer r3d-sidebar" data-side="left" data-r3d-edge id="side1" aria-label="Menu">
  <div class="r3d-user"><img class="r3d-round" src="../examples/img/lighthouse.png" alt="" width="84"><strong>Isla Marr</strong><span class="r3d-hint">North light</span></div>
  <nav aria-label="Side">
    <a href="#/sidenav" aria-current="page">Watch</a><a href="#/sidenav">Log</a>
    <details><summary data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="caret">Ships</summary><a href="#/sidenav" style="display: block">Marigold</a><a href="#/sidenav" style="display: block">Petrel</a></details>
  </nav>
  <form method="dialog"><button data-r3d="button" data-r3d-pixel="2">Close</button></form>
</dialog>`,
  react: `<Drawer side="left" edge open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)}>
  <UserCard name="Isla Marr" text="North light" src="/isla.png" />
</Drawer>` },

{ group: 'Feedback', id: 'sheet', name: 'Sheet and fixed footer', text: 'r3d-sheet comes up from the bottom of the window. r3d-fixed-footer keeps the buttons in sight while the text scrolls.',
  html: `<div class="r3d-row">
  <button data-r3d="button" data-r3d-material="steel" onclick="sheet1.showModal()">Bottom sheet</button>
  <button data-r3d="button" data-r3d-material="steel" onclick="terms.showModal()">Fixed footer</button>
</div>
<dialog data-r3d="panel" class="r3d-sheet" id="sheet1" aria-label="Share"><p>Share this light with another keeper.</p><form method="dialog" class="r3d-row"><button data-r3d="button">Done</button></form></dialog>
<dialog data-r3d="panel" class="r3d-fixed-footer" id="terms" aria-label="Terms">
  <h3 data-r3d="text">Terms</h3>
  <div class="r3d-scroll" tabindex="0"><div style="height: 1200px">Keep it lit. Keep reading; it goes on for a while.</div></div>
  <form method="dialog" class="r3d-row"><button data-r3d="button" data-r3d-pixel="2">Agree</button><button data-r3d="button" data-r3d-pixel="2" data-r3d-variant="flat" data-r3d-material="steel">Not yet</button></form>
</dialog>`,
  react: `<Sheet open={open} onClose={close}>Share this light.</Sheet>
<Dialog open={open} onClose={close} footer={<Button onClick={close}>Agree</Button>}>{terms}</Dialog>` },
{ group: 'Feedback', id: 'toast-kinds', name: 'Toast actions, tooltip sides', text: 'A toast can have a button and run something when it closes. Swipe one away, or clear them all. data-r3d-tip-side puts a tooltip on a side; a tip that starts with # copies a template, so it can hold markup.',
  html: `<div class="r3d-row">
  <button data-r3d="button" onclick="Real3D.toast('Note deleted', { duration: 0, action: { label: 'Undo', onClick: () => Real3D.toast('It is back') } })">Delete</button>
  <button data-r3d="button" data-r3d-material="steel" onclick="Real3D.clearToasts()">Clear all</button>
  <button data-r3d="button" data-r3d-material="steel" data-r3d-tip="On the right" data-r3d-tip-side="right">Right</button>
  <button data-r3d="button" data-r3d-material="steel" data-r3d-tip="#rich-tip" data-r3d-tip-side="bottom">Markup</button>
  <template id="rich-tip"><strong>North light</strong><br>Nine miles, <span class="r3d-success">lit</span></template>
</div>`,
  react: `toast('Note deleted', { action: { label: 'Undo', onClick: undo }, onClose: purge });
clearToasts();
<Button tip="On the right" tipSide="right">Right</Button>` },
{ group: 'Feedback', id: 'preloaders', name: 'Preloader sizes and colours', text: 'pixel sets the size, ink the colour of the light. The cycle variant changes colour as it turns.',
  html: `<div class="r3d-row">
  <span data-r3d="spinner" data-r3d-pixel="2" role="status" aria-label="Loading"></span>
  <span data-r3d="spinner" data-r3d-ink="sky" role="status" aria-label="Loading"></span>
  <span data-r3d="spinner" data-r3d-pixel="5" data-r3d-variant="cycle" role="status" aria-label="Loading"></span>
  <span data-r3d="progress" data-r3d-ink="fern"><progress value="0.6" aria-label="Done"></progress></span>
</div>`,
  react: `<Spinner pixel={2} />
<Spinner pixel={5} variant="cycle" />
<Progress ink="fern" value={0.6} />` },

{ group: 'Light and effects', id: 'waves', name: 'Waves', text: 'A ring of light that spreads from where you press. data-r3d-waves works on any element; its value is a colour.',
  html: `<div class="r3d-row">
  <button data-r3d="button" data-r3d-waves>Wave</button>
  <div data-r3d="panel" data-r3d-waves="#5fb8ff" style="width: 260px">Press this panel</div>
  <img class="r3d-img" data-r3d-waves="#ffffff" src="../examples/img/foundry.png" alt="A foundry" width="240">
</div>`,
  react: `<Button waves>Wave</Button>
<Panel waves="#5fb8ff">Press this panel</Panel>` },
{ group: 'Light and effects', id: 'depth', name: 'Depth', text: 'data-r3d-depth, 1 to 5, is how far a panel stands off the wall. Its shadow is cast, not painted, so it follows the lamp. r3d-hover lifts an element under the pointer.',
  html: `<div class="r3d-grid" style="--min: 130px; --gap: 40px">
  <div data-r3d="panel" data-r3d-depth="1">1</div>
  <div data-r3d="panel" data-r3d-depth="2">2</div>
  <div data-r3d="panel" data-r3d-depth="3">3</div>
  <div data-r3d="panel" data-r3d-depth="4">4</div>
  <div data-r3d="panel" data-r3d-depth="5">5</div>
  <div data-r3d="panel" data-r3d-material="brass" class="r3d-hover">Hover</div>
</div>`,
  react: `<Panel depth={4}>4</Panel>
<Panel className="r3d-hover">Hover</Panel>` },
{ group: 'Light and effects', id: 'transitions', name: 'Transitions', text: 'r3d-scale grows an element in and shrinks it out when its hidden attribute changes. r3d-appear brings things up as they scroll into view.',
  html: `<div class="r3d-stack">
  <div><button data-r3d="button" onclick="grow.hidden = !grow.hidden">Show or hide</button></div>
  <div data-r3d="panel" data-r3d-material="brass" class="r3d-scale" id="grow" style="width: 240px">Here and gone</div>
  <div style="height: 50vh"></div>
  <div data-r3d="panel" class="r3d-appear">Scrolled into view</div>
  <div data-r3d="panel" data-r3d-material="wood" class="r3d-appear">And another</div>
</div>`,
  react: `<Panel className="r3d-scale" hidden={!shown}>Here and gone</Panel>
<Panel className="r3d-appear">Scrolled into view</Panel>` },

{ group: 'Layout', id: 'offsets', name: 'Column offsets and order', text: '--at is the column a block starts in. --order moves it without changing the markup. --small is its width on phones and --medium on tablets.',
  html: `<div class="r3d-cols">
  <div data-r3d="panel" style="--span: 4; --at: 1">4</div>
  <div data-r3d="panel" data-r3d-material="brass" style="--span: 4; --at: 9">4, from 9</div>
  <div data-r3d="panel" data-r3d-material="wood" style="--span: 6; --order: 2">Written first</div>
  <div data-r3d="panel" data-r3d-material="stone" style="--span: 6; --order: 1">Written second</div>
</div>`,
  react: `<Col span={4} at={9}>…</Col>
<Col span={6} order={2} medium={12}>…</Col>` },
{ group: 'Layout', id: 'type', name: 'Quotes and flowing text', text: 'r3d-flow grows on wide windows, in whole steps so the letters stay sharp. r3d-blockquote marks words that are someone else\'s.',
  html: `<div class="r3d-stack">
  <p class="r3d-flow">The sea keeps its own hours, and so, in the end, does the keeper.</p>
  <blockquote class="r3d-blockquote">Never trust a calm before supper.</blockquote>
</div>`,
  react: `<p className="r3d-flow">The sea keeps its own hours.</p>
<blockquote className="r3d-blockquote">Never trust a calm before supper.</blockquote>` },
);
