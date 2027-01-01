// A választott „Körterem” feltölthető változata a kesz/ mappába: külön kép-, betű-, stílus- és scriptfájlokkal.
import { build } from 'esbuild';
import { readFile, writeFile, copyFile, rm } from 'node:fs/promises';
const CIM = 'https://hannartist.hu/';
await rm('kesz', { recursive: true, force: true });
const r = await build({ entryPoints: { oldal: 'src/a/main.js' }, bundle: true, minify: true, outdir: 'kesz', format: 'iife', target: 'es2020', charset: 'utf8', metafile: true,
  entryNames: '[name]-[hash]', assetNames: 'assets/[name]-[hash]', loader: { '.jpg': 'file', '.png': 'file', '.woff2': 'file' } });
const ki = Object.keys(r.metafile.outputs).map(f => f.replace('kesz/', '')), v = e => ki.find(f => f.startsWith('oldal') && f.endsWith(e));
await copyFile('assets/paintings/festmeny-09.jpg', 'kesz/megosztas.jpg');
const meta = `<link rel="canonical" href="${CIM}"><meta property="og:type" content="website"><meta property="og:locale" content="hu_HU"><meta property="og:url" content="${CIM}">
<meta property="og:title" content="Kiss Hanna festőművész: A fal, ami rólad szól."><meta property="og:description" content="Kézzel festett képek Ceglédről. Nézz körül a 3D kiállítóteremben, és forgasd körbe a festményeket.">
<meta property="og:image" content="${CIM}megosztas.jpg"><meta name="twitter:card" content="summary_large_image">`;
await writeFile('kesz/index.html', (await readFile('src/a/index.html', 'utf8')).replace('<title>Kiss Hanna festőművész: Körterem</title>', '<title>Kiss Hanna festőművész, Cegléd: eredeti festmények</title>')
  .replace('<!--META-->', meta).replace('<!--CSS-->', `<link rel="stylesheet" href="${v('.css')}">`).replace('<!--JS-->', `<script src="${v('.js')}"></script>`));
