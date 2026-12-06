// Render cuadro por cuadro de una escena HTML con window.render(t) → MP4 (o PNGs sueltos con --stills)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const [,, html, out, ...rest] = process.argv;
  const stills = rest.includes('--stills') ? rest[rest.indexOf('--stills')+1].split(',').map(Number) : null;
  const fps = 24;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto('file://' + path.resolve(html));
  await page.evaluate(() => window.ready);
  const el = await page.$('#stage');
  if (stills) {
    for (const t of stills) { await page.evaluate(t => window.render(t), t); await el.screenshot({ path: `${out}_${t}.png` }); console.log('still', t); }
    await browser.close(); return;
  }
  const dur = await page.evaluate(() => window.DUR);
  const n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','png','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-preset','slow','-r',String(fps), out], { stdio: ['pipe','inherit','inherit'] });
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.render(t), i / fps);
    const buf = await el.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 48 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close(); console.log('ok', out);
})();
