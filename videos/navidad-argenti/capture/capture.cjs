(async () => {
// Captura la sección Navidad Argenti (viewport móvil 430px) para el video.
// Uso: node capture.cjs <dir_salida>
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2];
const URL = 'https://www.argentimate.com/navidad-argenti';
const HIDE = `.cookie-banner, .chat__bubble, #ammb, canvas, [class*=snow], [id*=snow] { display:none !important; }`;
const b = await chromium.launch();
const shot = async (dsf) => {
  const p = await b.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: dsf });
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 90000 });
  await p.addStyleTag({ content: HIDE });
  for (let y = 0; y < 4200; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(300); }
  await p.evaluate(() => scrollTo(0, 0));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1500);
  return p;
};
const p = await shot(3);
const layout = await p.evaluate(() => {
  const bb = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }; };
  const cards = [...document.querySelectorAll('.products-feed__product-wrapper')].filter((e) => e.offsetWidth > 0).map((e) => ({ ...bb(e), title: e.innerText.split('\n').filter(Boolean).find((t) => !/OFF$/.test(t)) }));
  const h2 = [...document.querySelectorAll('h2')].find((e) => /Navidad Argenti/i.test(e.innerText));
  return { pageW: 430, pageH: document.body.scrollHeight, title: bb(h2), cards };
});
fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify(layout, null, 2));
await p.screenshot({ path: `${OUT}/page-full.png`, fullPage: true });
// banner (título + pills) en 3x
await p.screenshot({ path: `${OUT}/banner.png`, clip: { x: 0, y: 130, width: 430, height: 300 }, fullPage: true });
await p.close();
// tarjeta protagonista en 6x
const p6 = await shot(6);
const T = layout.cards.findIndex((c) => /Camionero Negro/.test(c.title));
const els = await p6.$$('.products-feed__product-wrapper');
await els.filter(async () => true);
const vis = []; for (const e of els) if (await e.isVisible()) vis.push(e);
await vis[T].screenshot({ path: `${OUT}/hero-card.png` });
await p6.screenshot({ path: `${OUT}/title.png`, clip: { x: 0, y: layout.title.y - 30, width: 430, height: layout.title.h + 60 }, fullPage: true });
fs.writeFileSync(`${OUT}/hero.json`, JSON.stringify({ index: T, ...layout.cards[T] }));
await b.close();
})();
