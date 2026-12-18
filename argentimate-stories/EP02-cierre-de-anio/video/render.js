const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'); const { spawn } = require('child_process');
(async () => {
  const FPS = 30, out = process.argv[2];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('film.html'));
  const logo = 'data:image/png;base64,' + fs.readFileSync('logo.png').toString('base64');
  const END = await p.evaluate(async l => { window.LOGO = l; await document.fonts.load('800 58px Inter'); await document.fonts.load('600 30px Inter'); return window.END; }, logo);
  const S = JSON.parse(fs.readFileSync('sync.json'));
  await p.evaluate(([mv, ms]) => { window.MV = mv; window.MS = ms; }, [S.mouth, S.shape]);
  const A = S.anchors, N = Math.round(S.new_end * FPS);
  const toOld = n => { for (let k = 1; k < A.length; k++) if (n <= A[k][1]) { const [o0, n0] = A[k - 1], [o1, n1] = A[k]; return n1 > n0 ? o0 + (o1 - o0) * (n - n0) / (n1 - n0) : o0; } return A[A.length - 1][0]; };
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) {
    await p.evaluate(([t, i]) => window.renderAt(t, i), [toOld(i / FPS), i]);
    const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${N}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', N);
})();
