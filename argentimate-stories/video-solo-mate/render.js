const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const { spawn } = require('child_process');
(async () => {
  const FPS = 30, out = process.argv[2];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('film.html'));
  const logo = 'data:image/png;base64,' + fs.readFileSync('logo.png').toString('base64'); const tl = JSON.parse(fs.readFileSync('timeline.json'));
  const END = await p.evaluate(async l => { window.LOGO = l[0]; window.TL = l[1]; await document.fonts.load('800 74px Inter'); await document.fonts.load('900 74px Inter'); window.END = l[1].end; return window.END; }, [logo, tl]);
  const N = Math.round(END * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) {
    await p.evaluate(([t, i]) => window.renderAt(t, i), [i / FPS, i]);
    const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 200 === 0) console.log(`frame ${i}/${N}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', N);
})();
