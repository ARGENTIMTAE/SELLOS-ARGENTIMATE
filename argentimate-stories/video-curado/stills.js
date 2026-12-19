const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2], times = process.argv.slice(3).map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve('film.html'));
  const env = JSON.parse(fs.readFileSync('env.json')).env;
  await p.evaluate(async e => { window.ENV = e; await document.fonts.load('800 74px Inter'); await document.fonts.load('900 74px Inter'); }, env);
  for (const t of times) { await p.evaluate(([t, i]) => window.renderAt(t, i), [t, Math.round(t * 30)]); await p.screenshot({ path: `${out}/f_${t}.png` }); }
  if (errs.length) console.log(errs.join('\n')); await b.close();
})();
