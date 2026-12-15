// Renderiza capturas de momentos clave del Reel: node scripts/stills.mjs [scale] [frames...]
import {execSync} from 'node:child_process';
const scale = process.argv[2] || '1';
const frames = process.argv.slice(3).length ? process.argv.slice(3) : ['70', '165', '520', '700', '905', '1300'];
for (const fr of frames) {
  execSync(`npx remotion still Reel out/stills/frame_${fr.padStart(4, '0')}.png --frame=${fr} --scale=${scale} --log=error`, {stdio: 'inherit'});
}
