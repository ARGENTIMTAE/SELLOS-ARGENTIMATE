const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const out = process.argv[2], times = process.argv.slice(3).map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve('film.html'));
  await p.evaluate(async () => { await document.fonts.load('800 74px Inter'); });
  for (const t of times) { await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: `${out}/f_${t}.png` }); }
  if (errs.length) console.log(errs.join('\n')); await b.close();
})();
