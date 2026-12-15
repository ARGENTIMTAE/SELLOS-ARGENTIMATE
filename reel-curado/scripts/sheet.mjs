// Hoja de contactos: node scripts/sheet.mjs <comp> <scale> <outdir> frame1 frame2 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [comp, scale, outdir, ...frames] = process.argv.slice(2);
fs.mkdirSync(outdir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell';
const composition = await selectComposition({serveUrl, id: comp, browserExecutable});
for (const fr of frames) {
  await renderStill({composition, serveUrl, frame: Number(fr), output: path.join(outdir, `f${String(fr).padStart(4, '0')}.png`), scale: Number(scale), browserExecutable});
  process.stdout.write(fr + ' ');
}
console.log('ok');
