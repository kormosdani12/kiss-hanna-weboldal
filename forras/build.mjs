// Két önálló HTML-t készít: minden kép, betűtípus és script bele van ágyazva,
// ezért dupla kattintással, szerver nélkül is megnyílnak.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
for (const [dir, out] of [['a', 'stilus-a-korterem.html'], ['b', 'stilus-b-ecsetvonasok.html']]) {
  const r = await build({
    entryPoints: [`src/${dir}/main.js`], bundle: true, minify: true, write: false, outdir: 'x', format: 'iife',
    target: 'es2020', charset: 'utf8',
    loader: { '.jpg': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' },
  });
  const js = r.outputFiles.find(f => f.path.endsWith('.js')).text.replace(/<\/script/g, '<\\/script');
  const css = r.outputFiles.find(f => f.path.endsWith('.css')).text;
  const html = (await readFile(`src/${dir}/index.html`, 'utf8'))
    .replace('<!--CSS-->', () => `<style>${css}</style>`).replace('<!--JS-->', () => `<script>${js}</script>`);
  await writeFile(out, html); console.log(out, (html.length / 1e6).toFixed(2), 'MB');
}
