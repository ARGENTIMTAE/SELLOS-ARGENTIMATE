const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2], times = process.argv.slice(3).map(Number);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('film.html'));
  const logo = 'data:image/png;base64,' + fs.readFileSync('logo.png').toString('base64');
  await p.evaluate(async l => { window.LOGO = l; await document.fonts.load('800 58px Inter'); await document.fonts.load('600 30px Inter'); }, logo);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  for (const t of times) { await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: `${out}/f_${String(t).padStart(5, '0')}.png` }); }
  if (errs.length) console.log(errs.join('\n')); await b.close();
})();
