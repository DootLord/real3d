// npm run build  -> dist/
// npm run serve  -> the same, rebuilt on change, plus http://localhost:8000
import * as esbuild from 'esbuild';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { palette } from './src/options.js';
import { writeFonts } from './build-font.mjs';

mkdirSync('dist', { recursive: true });
await writeFonts('src/fonts');
// a circle cut in steps, for round pictures
const circle = (() => {
  const n = 22, half = [];
  for (let y = 0; y < n / 2; y++) { const x = Math.round(n / 2 - Math.sqrt((n / 2) ** 2 - (n / 2 - y - 0.5) ** 2)); half.push([x, y], [x, y + 1]); }
  const left = [...half, ...half.map(([x, y]) => [x, n - y]).reverse()], all = [...left, ...left.map(([x, y]) => [n - x, y]).reverse()];
  return 'polygon(' + all.map((p) => p.map((v) => +((v / n) * 100).toFixed(2) + '%').join(' ')).join(', ') + ')';
})();
// the palette as CSS: --r3d-rust, .r3d-bg-rust and .r3d-ink-rust for every name
const names = Object.entries(palette);
writeFileSync('src/palette.css', '/* Written by build.mjs from the palette in options.js. */\n:root {\n' + names.map(([n, c]) => `  --r3d-${n}: ${c};\n`).join('') + `  --r3d-circle: ${circle};\n` + '}\n'
  + names.map(([n]) => `.r3d-bg-${n} { background: var(--r3d-${n}); }\n.r3d-ink-${n} { color: var(--r3d-${n}); }\n`).join(''));
const types = { name: 'types', setup(b) {
  b.onEnd(() => { for (const f of ['real3d', 'react']) copyFileSync(`src/${f}.d.ts`, `dist/${f}.d.ts`); });
} };
const contexts = await Promise.all([
  { entryPoints: { real3d: 'src/global.js' }, format: 'iife', minify: true, plugins: [types] },
  { entryPoints: { real3d: 'src/index.js', react: 'src/react.js' }, format: 'esm', outExtension: { '.js': '.mjs' }, external: ['react', 'real3d'] },
  { entryPoints: { real3d: 'src/real3d.css' }, loader: { '.otf': 'dataurl' } },
].map((o) => esbuild.context({ bundle: true, outdir: 'dist', target: 'es2022', logLevel: 'info', charset: 'utf8', ...o })));

if (process.argv.includes('--serve')) {
  await Promise.all(contexts.map((c) => c.watch()));
  const { port } = await contexts[0].serve({ servedir: '.', port: 8000 });
  console.log(`http://localhost:${port}/  and  http://localhost:${port}/react.html`);
} else {
  for (const c of contexts) { await c.rebuild(); await c.dispose(); }
}
