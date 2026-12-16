const pic = (n, alt) => `<figure data-r3d="panel" data-r3d-variant="inset" class="r3d-frame"><img src="../examples/img/${n}.png" alt="${alt}"></figure>`;
DOCS.push(
{ group: 'Pictures', id: 'zoom', name: 'Picture and lightbox', text: 'A framed image. Wrap it in a button with r3d-zoom and it opens large. Use data-full for a bigger file.',
  html: `<figure data-r3d="panel" data-r3d-variant="inset" data-r3d-material="brass" class="r3d-frame" style="max-width: 360px">
  <button type="button" class="r3d-zoom"><img src="../examples/img/lighthouse.png" alt="A striped lighthouse at dusk"></button>
  <figcaption>The north light</figcaption>
</figure>`,
  react: `<Zoom src="/lighthouse.png" alt="A striped lighthouse at dusk" caption="The north light" material="brass" />` },
{ group: 'Pictures', id: 'slideshow', name: 'Slideshow', text: 'One slide at a time. data-r3d-auto moves it on every so many milliseconds; always include the pause button with it. It also waits while the pointer or the focus is on it.',
  html: `<div class="r3d-carousel r3d-slideshow" role="region" aria-label="Worlds" data-r3d-auto="5000" style="max-width: 560px">
  <ul class="r3d-track" tabindex="0">
    <li>${pic('lighthouse', 'The lighthouse')}</li>
    <li>${pic('foundry', 'The foundry')}</li>
    <li>${pic('quarry', 'The quarry')}</li>
  </ul>
  <div class="r3d-row" style="--gap: 4px">
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="left" data-r3d-scroll="-1" aria-label="Previous"></button>
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="pause" data-r3d-pause aria-label="Pause slides"></button>
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="right" data-r3d-scroll="1" aria-label="Next"></button>
  </div>
</div>`,
  react: `<Slideshow label="Worlds" auto={5000}>
  <Frame src="/lighthouse.png" alt="The lighthouse" />
  <Frame src="/foundry.png" alt="The foundry" />
</Slideshow>` },
{ group: 'Pictures', id: 'carousel', name: 'Carousel', text: 'Several items side by side. --item is the width of each.',
  html: `<div class="r3d-carousel" role="region" aria-label="Gallery">
  <ul class="r3d-track" tabindex="0" style="--item: 240px">
    <li>${pic('lighthouse', 'The lighthouse')}</li>
    <li>${pic('foundry', 'The foundry')}</li>
    <li>${pic('quarry', 'The quarry')}</li>
    <li>${pic('lighthouse', 'The lighthouse again')}</li>
  </ul>
  <div class="r3d-row" style="--gap: 4px">
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="left" data-r3d-scroll="-1" aria-label="Previous"></button>
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="right" data-r3d-scroll="1" aria-label="Next"></button>
  </div>
</div>`,
  react: `<Carousel label="Gallery" itemWidth={240}>{pictures.map((p) => <Frame key={p.src} {...p} />)}</Carousel>` },
{ group: 'Pictures', id: 'parallax', name: 'Parallax', text: 'A picture that moves slower than the page. Scroll to see it. Browsers without scroll-driven animation show it standing still.',
  html: `<div class="r3d-parallax" style="--height: 300px">
  <img src="../examples/img/lighthouse.png" alt="">
  <h2 data-r3d="text" data-r3d-material="brass" data-r3d-text-scale="2">The far shore</h2>
</div>
<div style="height: 60vh"></div>`,
  react: `<Parallax src="/lighthouse.png" height={300}>
  <Text material="brass" textScale={2}>The far shore</Text>
</Parallax>` },

{ group: 'Navigation', id: 'navbar', name: 'Navbar', text: 'Links fold behind a menu button on narrow screens. Mark the current page with aria-current.',
  html: `<header data-r3d="panel" class="r3d-navbar" style="position: relative">
  <a class="r3d-brand" href="#/navbar"><span data-r3d="text" data-r3d-material="brass">Ember</span></a>
  <nav class="r3d-nav" id="demo-nav" aria-label="Example">
    <a href="#/navbar" aria-current="page">Home</a><a href="#/navbar">Worlds</a><a href="#/navbar">Shop</a>
  </nav>
  <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="menu" class="r3d-nav-toggle"
    aria-label="Menu" aria-controls="demo-nav" aria-expanded="false"></button>
</header>`,
  react: `<Navbar brand="Ember" links={[{ label: 'Home', href: '/', current: true }, { label: 'Shop', href: '/shop' }]}>
  <Button pixel={2}>Sign in</Button>
</Navbar>` },
{ group: 'Navigation', id: 'footer', name: 'Footer', text: 'Columns of links and a line underneath. r3d-sticky-footer on the body keeps it at the bottom of short pages.',
  html: `<footer data-r3d="panel" data-r3d-material="iron" class="r3d-footer"><div class="r3d-container r3d-stack">
  <div class="r3d-grid" style="--min: 160px">
    <nav aria-label="Play"><strong>Play</strong><ul><li><a href="#/footer">Worlds</a></li><li><a href="#/footer">Editions</a></li></ul></nav>
    <nav aria-label="Help"><strong>Help</strong><ul><li><a href="#/footer">Questions</a></li><li><a href="#/footer">Contact</a></li></ul></nav>
  </div>
  <div data-r3d="divider" role="separator"></div>
  <p>Made by the sea.</p>
</div></footer>`,
  react: `<Footer groups={[{ title: 'Play', links: [{ label: 'Worlds', href: '/worlds' }] }]}>Made by the sea.</Footer>` },
{ group: 'Navigation', id: 'tabs', name: 'Tabs', text: 'Arrow keys move between tabs.',
  html: `<div role="tablist" class="r3d-tabs" aria-label="Pack">
  <button role="tab" data-r3d="tab" aria-selected="true" aria-controls="p1" id="t1">Items</button>
  <button role="tab" data-r3d="tab" aria-selected="false" aria-controls="p2" id="t2" tabindex="-1">Maps</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1" data-r3d="panel">Rope, oil, half a loaf.</div>
<div role="tabpanel" id="p2" aria-labelledby="t2" data-r3d="panel" hidden>The coast, badly folded.</div>`,
  react: `<Tabs value={tab} onChange={setTab} tabs={[
  { id: 'items', label: 'Items', content: <Panel>Rope, oil.</Panel> },
  { id: 'maps', label: 'Maps', content: <Panel>The coast.</Panel> },
]} />` },
{ group: 'Navigation', id: 'breadcrumbs', name: 'Breadcrumbs and pages', text: 'Where you are, and which page of many.',
  html: `<div class="r3d-stack">
  <nav class="r3d-crumbs" aria-label="Breadcrumb"><ol><li><a href="#/breadcrumbs">Harbour</a></li><li><a href="#/breadcrumbs">Ships</a></li><li><span aria-current="page">Petrel</span></li></ol></nav>
  <nav class="r3d-pages" aria-label="Pages">
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="left" aria-label="Previous page"></button>
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" aria-current="page">1</button>
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel">2</button>
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel">3</button>
    <button data-r3d="button" data-r3d-pixel="2" data-r3d-material="steel" data-r3d-icon="right" aria-label="Next page"></button>
  </nav>
</div>`,
  react: `<Breadcrumbs items={[{ label: 'Harbour', href: '/' }, { label: 'Petrel' }]} />
<Pagination page={page} pages={12} onChange={setPage} />` },
{ group: 'Navigation', id: 'menu', name: 'Menu', text: 'A list of actions behind a button. Arrow keys and first letters work.',
  html: `<button data-r3d="button" data-r3d-material="steel" popovertarget="m1" aria-haspopup="menu">Actions</button>
<div id="m1" popover role="menu" data-r3d="panel" class="r3d-menu" aria-label="Actions">
  <button role="menuitem" tabindex="-1">Rename</button>
  <button role="menuitem" tabindex="-1">Duplicate</button>
  <div data-r3d="divider" role="separator"></div>
  <button role="menuitem" tabindex="-1">Delete</button>
</div>`,
  react: `<Menu label="Actions" material="steel" items={[
  { label: 'Rename', onSelect: rename }, 'separator', { label: 'Delete', onSelect: remove },
]} />` },
{ group: 'Navigation', id: 'scrollspy', name: 'Scrollspy and pinning', text: 'data-r3d-spy on a nav marks the link whose section is being read. r3d-pin keeps something in view; --top sets how far from the edge.',
  html: `<div class="r3d-cols">
  <nav class="r3d-toc r3d-copy r3d-pin" data-r3d-spy aria-label="On this page" style="--span: 4; --top: 130px">
    <a href="#spy-oil">Oil</a><a href="#spy-wick">Wick</a><a href="#spy-glass">Glass</a>
  </nav>
  <div class="r3d-stack" style="--span: 8">
    <section id="spy-oil" data-r3d="panel" style="min-height: 320px">Fill it before dusk.</section>
    <section id="spy-wick" data-r3d="panel" data-r3d-material="wood" style="min-height: 320px">Trim it level.</section>
    <section id="spy-glass" data-r3d="panel" data-r3d-material="stone" style="min-height: 320px">Wipe it every morning.</section>
  </div>
</div>`,
  react: `<div className="r3d-pin"><Contents links={[{ label: 'Oil', href: '#oil' }, { label: 'Wick', href: '#wick' }]} /></div>` },

{ group: 'Feedback', id: 'dialog', name: 'Dialog', text: 'A native dialog that drops in and lands in a puff of dust and sparks. The browser handles focus and Escape.',
  html: `<button data-r3d="button" onclick="leave.showModal()">Leave the tower</button>
<dialog data-r3d="panel" id="leave" aria-labelledby="leave-title">
  <h3 data-r3d="text" id="leave-title">Leave now?</h3>
  <p>The lamp goes out when you do.</p>
  <form method="dialog" class="r3d-row">
    <button data-r3d="button">Leave</button>
    <button data-r3d="button" data-r3d-material="steel">Stay</button>
  </form>
</dialog>`,
  react: `<Dialog open={open} onClose={() => setOpen(false)}>
  <Text as="h3">Leave now?</Text>
  <Button onClick={() => setOpen(false)}>Stay</Button>
</Dialog>` },
{ group: 'Feedback', id: 'drawer', name: 'Drawer', text: 'A dialog on the side of the window. data-side="left" puts it on the left.',
  html: `<div class="r3d-row">
  <button data-r3d="button" data-r3d-material="steel" onclick="right1.showModal()">Open right</button>
  <button data-r3d="button" data-r3d-material="steel" onclick="left1.showModal()">Open left</button>
</div>
<dialog data-r3d="panel" class="r3d-drawer" id="right1" aria-label="Settings"><p>Settings go here.</p><form method="dialog"><button data-r3d="button">Close</button></form></dialog>
<dialog data-r3d="panel" data-r3d-material="wood" class="r3d-drawer" data-side="left" id="left1" aria-label="Log"><p>The log goes here.</p><form method="dialog"><button data-r3d="button">Close</button></form></dialog>`,
  react: `<Drawer open={open} side="left" onClose={() => setOpen(false)}>The log goes here.</Drawer>` },
{ group: 'Feedback', id: 'toast', name: 'Toast and tooltip', text: 'Short messages. A toast leaves by itself; duration: 0 keeps it until it is clicked.',
  html: `<div class="r3d-row">
  <button data-r3d="button" onclick="Real3D.toast('Saved to slot 2')">Save</button>
  <button data-r3d="button" data-r3d-material="steel" data-r3d-tip="Cannot be undone">Hover me</button>
</div>`,
  react: `<Button onClick={() => toast('Saved to slot 2')}>Save</Button>
<Button tip="Cannot be undone">Hover me</Button>` },
{ group: 'Feedback', id: 'alert', name: 'Alert', text: 'A message that belongs in the page.',
  html: `<div class="r3d-stack">
  <div data-r3d="panel" class="r3d-alert" role="status"><span data-r3d="lamp" role="img" aria-label="Success"></span><div><strong>Lamp lit</strong><br>Visible for nine miles.</div></div>
  <div data-r3d="panel" class="r3d-alert" role="alert"><span data-r3d="lamp" data-r3d-ink="#ff4a3a" role="img" aria-label="Danger"></span><div><strong>Oil is low</strong><br>About an hour left.</div></div>
</div>`,
  react: `<Alert tone="danger" title="Oil is low">About an hour left.</Alert>` },
{ group: 'Feedback', id: 'progress', name: 'Progress, spinner, skeleton', text: 'The bright end of the bar welds as it moves. Leave value out while the amount is unknown.',
  html: `<div class="r3d-stack">
  <div class="r3d-row"><span data-r3d="progress"><progress id="bar" max="100" value="30" aria-label="Loading"></progress></span>
    <button data-r3d="button" data-r3d-pixel="2" onclick="bar.value = bar.value >= 100 ? 0 : bar.value + 14">Add</button></div>
  <span data-r3d="progress"><progress aria-label="Working"></progress></span>
  <span data-r3d="spinner" role="status" aria-label="Loading"></span>
  <span class="r3d-skeleton" aria-hidden="true"></span>
</div>`,
  react: `<Progress label="Loading" value={done} max={100} />
<Spinner label="Loading" />
<Skeleton lines={3} />` },
{ group: 'Feedback', id: 'accordion', name: 'Accordion', text: 'A native details element. Give several the same name and only one stays open.',
  html: `<div class="r3d-stack r3d-copy">
  <details name="faq"><summary data-r3d="button" data-r3d-material="steel">Does it save?</summary><p>At every lamp.</p></details>
  <details name="faq"><summary data-r3d="button" data-r3d-material="steel">How long is it?</summary><p>One winter.</p></details>
</div>`,
  react: `<Accordion title="Does it save?"><p>At every lamp.</p></Accordion>` },
{ group: 'Feedback', id: 'spotlight', name: 'Spotlight', text: 'For showing someone a new feature. The page goes dark, the lamp moves over one element, and a note explains it. It returns a promise, so a tour is a few awaits in a row.',
  html: `<div class="r3d-row">
  <button data-r3d="button" data-r3d-material="brass" id="new-key">New thing</button>
  <button data-r3d="button" data-r3d-material="steel"
    onclick="Real3D.spotlight('#new-key', { title: 'This is new', text: 'Press it to ring the bell.' })">Show me</button>
</div>`,
  react: `import { spotlight } from 'real3d/react';

await spotlight('#new-key', { title: 'This is new', text: 'Press it to ring the bell.' });
await spotlight('#log', { title: 'And this' });` },

{ group: 'Light and effects', id: 'sparks', name: 'Sparks and bursts', text: 'Components throw their own sparks. burst() lets you throw more. Hot particles carry a real light, and they bounce off the tops of other components.',
  html: `<div class="r3d-row">
  <button data-r3d="button" data-r3d-material="steel" onclick="Real3D.burst(this, { count: 70 })">Sparks</button>
  <button data-r3d="button" data-r3d-material="steel" onclick="Real3D.burst(this, { count: 60, color: '#5fb8ff' })">Arc</button>
  <button data-r3d="button" data-r3d-material="steel" onclick="Real3D.burst(this, { kind: 'embers', count: 40 })">Embers</button>
  <button data-r3d="button" data-r3d-material="steel" onclick="Real3D.burst(this, { kind: 'smoke', count: 24, from: 'top' })">Smoke</button>
  <button data-r3d="button" data-r3d-material="stone" onclick="Real3D.burst(this, { kind: 'chips', count: 40 })">Chips</button>
  <button data-r3d="button" data-r3d-material="iron" onclick="Real3D.jolt(this)">Jolt</button>
</div>`,
  react: `import { burst, jolt } from 'real3d/react';

burst(ref.current, { count: 70 });
burst('#save', { color: '#5fb8ff' });
burst({ x: 200, y: 90 }, { kind: 'embers' });
jolt(ref.current);` },
{ group: 'Light and effects', id: 'standing', name: 'Fire, embers, smoke', text: 'data-r3d-fx keeps an effect going along the top edge of any component. Fire lights what is near it. A page with a standing effect keeps drawing while it is on screen, so use one or two.',
  html: `<div class="r3d-grid" style="--min: 220px; --gap: 70px 40px; padding-top: 70px">
  <div data-r3d="panel" data-r3d-material="stone" data-r3d-fx="fire">A hearth</div>
  <div data-r3d="panel" data-r3d-material="brass">Beside the hearth</div>
  <div data-r3d="panel" data-r3d-fx="embers">Embers</div>
  <div data-r3d="panel" data-r3d-material="steel" data-r3d-fx="sparks">A loose wire</div>
  <div data-r3d="panel" data-r3d-material="wood" data-r3d-fx="smoke">Smouldering</div>
</div>`,
  react: `<Panel material="stone" fx="fire">A hearth</Panel>
<Panel material="steel" fx="sparks">A loose wire</Panel>` },
{ group: 'Light and effects', id: 'lights', name: 'Lamps and power', text: 'One lamp follows the pointer. Add up to three more; flicker makes one waver like a flame. powerUp() makes the whole page stutter on.',
  html: `<div class="r3d-row">
  <button data-r3d="button" data-r3d-material="brass"
    onclick="this.lamp = this.lamp ? void this.lamp.remove() : Real3D.addLight({ anchor: this, color: '#4aa8ff', flicker: 0.8, intensity: 1.4, height: 80, range: 260 })">Blue lamp</button>
  <button data-r3d="button" onclick="Real3D.powerUp()">Power cut</button>
</div>`,
  react: `useLight({ x: 0.8, y: 0.2, color: '#4aa8ff', flicker: 0.8 });

<Button onClick={() => powerUp()}>Power cut</Button>` },

{ group: 'Layout', id: 'grid', name: 'Grid and columns', text: 'r3d-grid fits as many equal columns as it can. r3d-cols has twelve: --span on each child is its width, --small its width on phones.',
  html: `<div class="r3d-cols">
  <div data-r3d="panel" style="--span: 8">8</div>
  <div data-r3d="panel" data-r3d-material="wood" style="--span: 4">4</div>
  <div data-r3d="panel" data-r3d-material="stone" style="--span: 3; --small: 6">3</div>
  <div data-r3d="panel" data-r3d-material="stone" style="--span: 3; --small: 6">3</div>
  <div data-r3d="panel" data-r3d-material="brass" style="--span: 6">6</div>
</div>`,
  react: `<Columns>
  <Col span={8}><Panel>8</Panel></Col>
  <Col span={4}><Panel>4</Panel></Col>
</Columns>
<Grid min={260}>{cards}</Grid>` },
{ group: 'Layout', id: 'helpers', name: 'Stacks and helpers', text: 'r3d-stack goes down, r3d-row goes across and wraps; --gap spaces both. Also: r3d-grow, r3d-end, r3d-center, r3d-truncate, r3d-hide-small, r3d-hide-large, r3d-pin.',
  html: `<div data-r3d="panel" class="r3d-row">
  <strong>Petrel</strong>
  <span class="r3d-grow r3d-truncate">Left Cork on Tuesday with a hold full of oil and a captain who sings.</span>
  <button data-r3d="button" data-r3d-pixel="2" class="r3d-end">Hail</button>
</div>`,
  react: `<Stack gap={12}>…</Stack>
<Row gap={20}>…</Row>` },
);
