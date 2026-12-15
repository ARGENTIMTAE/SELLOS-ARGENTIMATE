import {Easing, interpolate, spring, random} from 'remotion';

export const FPS = 30;
export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.55, 0, 0.9, 0.4);
export const backOut = Easing.bezier(0.34, 1.56, 0.64, 1);
export const backIn = Easing.bezier(0.36, 0, 0.66, -0.56);

/** interpolate con clamp y easing opcional */
export const ip = (
  f: number,
  input: number[],
  output: number[],
  easing?: (t: number) => number,
) => interpolate(f, input, output, {...CL, easing});

/** spring con overshoot suave */
export const spr = (
  frame: number,
  delay = 0,
  cfg: {damping?: number; mass?: number; stiffness?: number} = {},
) =>
  spring({
    frame: frame - delay,
    fps: FPS,
    config: {damping: 12, mass: 0.7, stiffness: 140, ...cfg},
  });

/** spring sin overshoot */
export const sprSoft = (frame: number, delay = 0, stiffness = 90) =>
  spring({frame: frame - delay, fps: FPS, config: {damping: 200, stiffness}});

/** ruido suave determinístico (suma de senos) */
export const wobble = (t: number, seed = 0) =>
  (Math.sin(t * 1.7 + seed * 3.1) * 0.5 +
    Math.sin(t * 2.9 + seed * 7.3) * 0.3 +
    Math.sin(t * 5.3 + seed * 1.9) * 0.2);

/** sacudida de cámara que decae */
export const shake = (frame: number, start: number, dur: number, amp: number) => {
  const t = frame - start;
  if (t < 0 || t > dur) return {x: 0, y: 0, r: 0};
  const k = Math.pow(1 - t / dur, 2) * amp;
  return {
    x: wobble(t * 2.2, 1) * k,
    y: wobble(t * 2.6, 2) * k,
    r: wobble(t * 1.8, 3) * k * 0.06,
  };
};

export const rnd = (seed: string | number) => random(seed);

/** parpadeo natural: 0 abierto, 1 cerrado */
export const blinkAt = (frame: number, seed: number) => {
  const period = 96 + Math.floor(random(`bp${seed}`) * 30);
  const local = (frame + Math.floor(random(`bo${seed}`) * period)) % period;
  const cycle = Math.floor((frame + seed * 13) / period);
  const dbl = random(`bd${seed}-${cycle}`) > 0.75;
  const one = (l: number) => (l < 0 ? 0 : l < 2 ? l / 2 : l < 3 ? 1 : l < 6 ? 1 - (l - 3) / 3 : 0);
  return Math.max(one(local), dbl ? one(local - 8) : 0);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpolación por claves [segundo, valor] con easing suave entre claves */
export const keys = (t: number, k: [number, number][]) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, v0] = k[i];
    const [t1, v1] = k[i + 1];
    if (t <= t1) {
      const p = (t - t0) / (t1 - t0);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      return v0 + (v1 - v0) * e;
    }
  }
  return k[k.length - 1][1];
};
