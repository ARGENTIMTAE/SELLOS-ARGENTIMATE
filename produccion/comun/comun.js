// =====================================================================
// Motor común del corto ArgentiMate: filtros de pintura, utilidades,
// partículas, cámara y línea de tiempo. Cada escena define window.SCENE.
// =====================================================================
(function(){
const css = `
  html,body{margin:0;padding:0;background:#000;}
  @font-face{font-family:'Caveat';src:url('../comun/caveat.woff2') format('woff2');}
  #stage{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;}
  .shot{position:absolute;inset:0;opacity:0;display:none;}
  .reframe{position:absolute;inset:0;}
  .cam{position:absolute;inset:0;transform-origin:50% 50%;}
  .layer{position:absolute;inset:0;}
  svg{position:absolute;inset:0;width:1080px;height:1920px;}
  .cam > svg, .layer > svg, .mundo{filter:contrast(1.1) saturate(1.42) brightness(1.02);}
  canvas{position:absolute;inset:0;}
  .producto{position:absolute;}
  #grade{position:absolute;inset:0;pointer-events:none;}
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

// ---------- utilidades ----------
const U = window.U = {};
U.rng = seed => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
U.ease = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
U.lerp = (a, b, t) => a + (b - a) * t;
U.clamp = (v, a, b) => Math.min(Math.max(v, a), b);
U.q = (root, k) => root.querySelector(`[data-k="${k}"]`);

// polvo en el aire
const R1 = U.rng(3), DUST = [...Array(140)].map(() => ({ x: R1() * 1080, y: R1() * 1920, r: R1() * 2.6 + 0.6, ph: R1() * 6.28, sp: R1() * 0.6 + 0.2, a: R1() * 0.55 + 0.2 }));
U.drawDust = (ctx, t, test, mul = 1, col = '255,240,205', clear = true) => {
  if (clear) ctx.clearRect(0, 0, 1080, 1920);
  for (const p of DUST) {
    const x = (p.x + Math.sin(t * p.sp + p.ph) * 24 + t * 6) % 1080, y = (p.y - t * 10 * p.sp + 1920) % 1920;
    if (test && !test(x, y)) continue;
    const tw = 0.5 + 0.5 * Math.sin(t * 2.1 * p.sp + p.ph);
    const g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 3);
    g.addColorStop(0, `rgba(${col},${p.a * tw * mul})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, p.r * 3, 0, 6.283); ctx.fill();
  }
};
// vapor
const R2 = U.rng(9), WISPS = [...Array(26)].map((_, i) => ({ off: i / 26, ph: R2() * 6.28, w: R2() * 0.6 + 0.7, dx: (R2() - 0.5) * 30 }));
U.drawSteam = (ctx, t, x0, y0, scale, alpha) => {
  for (const w of WISPS) {
    const life = ((t * 0.32 + w.off) % 1);
    const y = y0 - life * 520 * scale, x = x0 + w.dx * scale + Math.sin(life * 5 + w.ph + t * 0.8) * 36 * scale * life;
    const r = (20 + life * 95) * scale * w.w;
    const a = alpha * Math.sin(life * Math.PI) * 0.16;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,250,240,${a})`); g.addColorStop(1, 'rgba(255,250,240,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  }
};
U.curtainPath = (t, x0, y0, h, w) => {
  let d = `M${x0} ${y0} `; const n = 8;
  for (let i = 0; i <= n; i++) { const y = y0 + h * i / n; const sway = Math.sin(t * 0.9 + i * 0.6) * 14 * (i / n); d += `L${x0 + w + sway + Math.sin(i * 1.7) * 10} ${y} `; }
  return d + `L${x0} ${y0 + h} Z`;
};
U.leaves = (el, t, cx, cy, spread, count, seed, size, col = '#3b2a14') => {
  const R = U.rng(seed); let s = '';
  for (let i = 0; i < count; i++) {
    const bx = cx + (R() - 0.5) * spread * 1.6, by = cy + (R() - 0.5) * spread * 0.6, rot = R() * 360, sc = (R() * 0.7 + 0.6) * size;
    const sx = Math.sin(t * 0.7 + i) * 12, sy = Math.cos(t * 0.5 + i * 1.3) * 6;
    s += `<ellipse cx="${bx + sx}" cy="${by + sy}" rx="${34 * sc}" ry="${14 * sc}" transform="rotate(${rot + Math.sin(t * 0.6 + i) * 6} ${bx + sx} ${by + sy})" fill="${col}"/>`;
  }
  el.innerHTML = s;
};
// bokeh cálido
U.makeBokeh = (seed, n, area, col) => { const R = U.rng(seed); return [...Array(n)].map(() => ({ x: area[0] + R() * area[2], y: area[1] + R() * area[3], r: R() * 50 + 20, a: R() * 0.25 + 0.1, ph: R() * 6, col })); };
U.drawBokeh = (ctx, t, list, clear = true) => {
  if (clear) ctx.clearRect(0, 0, 1080, 1920);
  for (const b of list) {
    const a = b.a * (0.7 + 0.3 * Math.sin(t * 0.8 + b.ph)); const c = b.col || '255,236,190';
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.8, `rgba(${c},${a * 0.6})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.283); ctx.fill();
  }
};
// nieve (dos planos de profundidad)
const R3 = U.rng(31), SNOW = [...Array(260)].map(() => ({ x: R3() * 1080, y: R3() * 1920, r: R3() * 3.2 + 1, sp: R3() * 0.6 + 0.4, ph: R3() * 6.28, z: R3() }));
U.drawSnow = (ctx, t, mul = 1, clear = true, blurBig = true) => {
  if (clear) ctx.clearRect(0, 0, 1080, 1920);
  for (const s of SNOW) {
    const r = s.r * (0.6 + s.z * 1.6);
    const y = (s.y + t * 90 * s.sp * (0.5 + s.z)) % 1940 - 10, x = (s.x + Math.sin(t * 0.8 + s.ph) * 22 * (0.5 + s.z) + 1080) % 1080;
    const a = (0.35 + s.z * 0.55) * mul;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * (blurBig && s.z > 0.8 ? 2.4 : 1.3));
    g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 6.283); ctx.fill();
  }
};
// luces de guirnalda a lo largo de una catenaria
U.stringLights = (ctx, t, x0, y0, x1, y1, sag, n, seed, clear = false) => {
  if (clear) ctx.clearRect(0, 0, 1080, 1920);
  const R = U.rng(seed);
  ctx.strokeStyle = 'rgba(60,40,25,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40; const x = U.lerp(x0, x1, u), y = U.lerp(y0, y1, u) + sag * 4 * u * (1 - u); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  for (let i = 1; i < n; i++) {
    const u = i / n; const x = U.lerp(x0, x1, u), y = U.lerp(y0, y1, u) + sag * 4 * u * (1 - u) + 10;
    const ph = R() * 6.28; const a = 0.65 + 0.35 * Math.sin(t * 2 + ph);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 34); g.addColorStop(0, `rgba(255,226,150,${0.55 * a})`); g.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 34, 0, 6.283); ctx.fill();
    ctx.fillStyle = `rgba(255,244,210,${0.9 * a + 0.1})`; ctx.beginPath(); ctx.ellipse(x, y, 5, 7, 0, 0, 6.283); ctx.fill();
  }
};
U.vignette = (ctx, strength = 0.42) => {
  ctx.clearRect(0, 0, 1080, 1920);
  const g = ctx.createRadialGradient(540, 880, 300, 540, 960, 1250);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(40,22,8,${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
};
// coloca un producto ilustrado: centro x, base y, alto deseado
U.placeImg = (img, cx, baseY, height) => {
  const r = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : (+img.dataset.ratio || 0.7); const H = height, W = H * r;
  img.style.width = W + 'px'; img.style.height = H + 'px'; img.style.left = (cx - W / 2) + 'px'; img.style.top = (baseY - H) + 'px';
  return { W, H, top: baseY - H, left: cx - W / 2 };
};

// ---------- biblioteca de planos ----------
window.LIB = window.LIB || {};

// ---------- motor de escena ----------
U.defs = '';
window.buildScene = function (scene) {
  const stage = document.getElementById('stage');
  stage.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute"><defs>${U.defs}</defs></svg>`);
  scene.inst = scene.shots.map((s, i) => {
    const lib = LIB[s.lib]; if (!lib) throw new Error('falta plano ' + s.lib);
    const div = document.createElement('div'); div.className = 'shot';
    div.innerHTML = `<div class="reframe">${typeof lib.html === 'function' ? lib.html(s.o || {}) : lib.html}</div>`;
    stage.appendChild(div);
    const st = { div, rf: div.firstChild, s, lib, o: s.o || {} };
    return st;
  });
  stage.insertAdjacentHTML('beforeend', '<canvas id="grade" width="1080" height="1920"></canvas>');
  window.DUR = scene.dur;
  window.render = function (t) {
    for (const st of scene.inst) {
      const s = st.s; let o = 0;
      if (t >= s.a && t < s.b) { o = 1; if (s.fi > 0) o = Math.min(o, U.ease((t - s.a) / s.fi)); if (s.fo > 0) o = Math.min(o, U.ease((s.b - t) / s.fo)); }
      st.div.style.opacity = o; st.div.style.display = o > 0 ? 'block' : 'none';
      if (o <= 0) continue;
      const lt = t - s.a, k = lt / (s.b - s.a);
      // reencuadre externo (para el montaje): zoom sobre un punto
      if (s.cam) { const c = s.cam(k, lt); st.rf.style.transformOrigin = `${c.ox}px ${c.oy}px`; st.rf.style.transform = `translate(${c.x || 0}px,${c.y || 0}px) scale(${c.s || 1})`; }
      st.lib.update(st.div, s.tl ? s.tl(lt, k) : lt, k, st.o, t);
    }
    U.vignette(document.getElementById('grade').getContext('2d'), scene.vignette ?? 0.4);
    const fin = scene.fadeIn ? U.ease(t / scene.fadeIn) : 1;
    const fout = scene.fadeOut ? U.ease((scene.dur - t) / scene.fadeOut) : 1;
    stage.style.filter = `brightness(${Math.min(fin, fout)})`;
  };
  window.ready = Promise.all([...document.images].map(im => im.complete ? 1 : new Promise(r => { im.onload = r; im.onerror = r; })))
    .then(() => document.fonts.ready)
    .then(() => { for (const st of scene.inst) if (st.lib.init) st.lib.init(st.div, st.o); });
};
})();
