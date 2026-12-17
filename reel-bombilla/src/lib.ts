import {random, interpolate} from 'remotion';
import {staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';

// Anton y Special Elite (Google Fonts, licencia OFL) servidas desde public/fonts.
export const ANTON = 'Anton';
export const ELITE = 'Special Elite';
loadFont({family: ANTON, url: staticFile('fonts/Anton-latin.woff2'), weight: '400'});
loadFont({family: ELITE, url: staticFile('fonts/SpecialElite-latin.woff2'), weight: '400'});

// Paleta cerrada: no usar ningún otro color.
export const C = {
  kraft: '#D9C3A0',
  crema: '#F3E9D2',
  verde: '#5B6B2E',
  rojo: '#C1352B',
  tinta: '#1E1A17',
  acero: '#B8B8B0',
};
export const SHADOW_RGBA = 'rgba(30,26,23,0.55)'; // negro tinta con alfa

export const W = 1080;
export const H = 1920;

// Stop-motion: 12 cuadros por segundo dentro de un video a 30 fps.
export const STEP = 2.5;
export const stepF = (f: number) => Math.floor(f / STEP + 1e-6) * STEP;

export type P = [number, number];

// Temblor de papel movido a mano: ±1° y un par de píxeles, nuevo en cada paso.
export const jit = (id: string, f: number, amp = 1) => {
  const s = Math.floor(f / STEP + 1e-6);
  return {
    r: (random(`${id}r${s}`) - 0.5) * 2 * amp,
    x: (random(`${id}x${s}`) - 0.5) * 4 * amp,
    y: (random(`${id}y${s}`) - 0.5) * 4 * amp,
  };
};

// Entrada "estampada": grande, rebota corto, queda. Sin fundidos.
export const stamp = (f: number, t0: number) => {
  if (f < t0) return 0;
  const k = Math.floor((f - t0) / STEP + 1e-6);
  return k === 0 ? 1.32 : k === 1 ? 0.95 : 1;
};

export const iv = (f: number, a: number, b: number, c: number, d: number, ease?: (t: number) => number) =>
  interpolate(f, [a, b], [c, d], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

export const rotP = ([x, y]: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};

export type Xf = {x: number; y: number; rot: number; scale?: number};
export const toWorld = (p: P, m: Xf): P => {
  const s = m.scale ?? 1;
  const r = rotP([p[0] * s, p[1] * s], m.rot);
  return [m.x + r[0], m.y + r[1]];
};

// Borde de tijera: polígono con pequeñas imperfecciones fijas.
export const rough = (pts: P[], seed: string, amp = 2, close = true) =>
  'M' +
  pts
    .map(
      (p, i) =>
        `${(p[0] + (random(`${seed}x${i}`) - 0.5) * 2 * amp).toFixed(1)} ${(p[1] + (random(`${seed}y${i}`) - 0.5) * 2 * amp).toFixed(1)}`,
    )
    .join(' L') +
  (close ? ' Z' : '');

export const ellipsePts = (cx: number, cy: number, rx: number, ry: number, n = 36): P[] =>
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P;
  });

export const rectPts = (x: number, y: number, w: number, h: number, n = 5): P[] => {
  const out: P[] = [];
  for (let i = 0; i < n; i++) out.push([x + (w * i) / n, y]);
  for (let i = 0; i < n; i++) out.push([x + w, y + (h * i) / n]);
  for (let i = 0; i < n; i++) out.push([x + w - (w * i) / n, y + h]);
  for (let i = 0; i < n; i++) out.push([x, y + h - (h * i) / n]);
  return out;
};

export const interpY = (xs: number[], ys: number[], x: number) => {
  if (x <= xs[0]) return ys[0];
  for (let i = 0; i < xs.length - 1; i++) {
    if (x <= xs[i + 1]) {
      const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
      return ys[i] + (ys[i + 1] - ys[i]) * t;
    }
  }
  return ys[ys.length - 1];
};

// clip-path de papel recortado para cajas HTML (en porcentajes).
export const clipPoly = (seed: string, ax = 0.5, ay = 3, n = 10) => {
  const r = (k: string) => random(seed + k);
  const pts: P[] = [];
  for (let i = 0; i <= n; i++) pts.push([(i / n) * 100, r('t' + i) * ay]);
  for (let i = 1; i < 4; i++) pts.push([100 - r('r' + i) * ax, (i / 4) * 100]);
  for (let i = n; i >= 0; i--) pts.push([(i / n) * 100, 100 - r('b' + i) * ay]);
  for (let i = 3; i > 0; i--) pts.push([r('l' + i) * ax, (i / 4) * 100]);
  return `polygon(${pts.map((p) => `${p[0].toFixed(2)}% ${p[1].toFixed(2)}%`).join(', ')})`;
};
