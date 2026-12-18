const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2], times = process.argv.slice(3).map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('film.html'));
  const logo = 'data:image/png;base64,' + fs.readFileSync('logo.png').toString('base64');
  await p.evaluate(async l => { window.LOGO = l; await document.fonts.load('800 58px Inter'); await document.fonts.load('600 30px Inter'); }, logo);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const S = fs.existsSync('sync.json') ? JSON.parse(fs.readFileSync('sync.json')) : null;
  if (S) await p.evaluate(([mv, ms]) => { window.MV = mv; window.MS = ms; }, [S.mouth, S.shape]);
  const toOld = n => { if (!S) return n; const A = S.anchors; for (let k = 1; k < A.length; k++) if (n <= A[k][1]) { const [o0, n0] = A[k - 1], [o1, n1] = A[k]; return n1 > n0 ? o0 + (o1 - o0) * (n - n0) / (n1 - n0) : o0; } return A[A.length - 1][0]; };
  for (const t of times) { await p.evaluate(([o, i]) => window.renderAt(o, i), [toOld(t), Math.round(t * 30)]); await p.screenshot({ path: `${out}/f_${String(t).padStart(5, '0')}.png` }); }
  if (errs.length) console.log(errs.join('\n')); await b.close();
})();
