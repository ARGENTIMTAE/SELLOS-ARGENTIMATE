// Nieve determinística (mulberry32 con semilla fija): reproduce la nieve del banner del sitio.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';

const mulberry32 = (a: number) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const N = 70;
const FLAKES = Array.from({ length: N }, (_, i) => {
  const r = mulberry32(1000 + i * 7919);
  return { x: r() * 1080, y0: r() * 1920, size: 4 + r() * 10, speed: 1.2 + r() * 2.6, sway: 8 + r() * 22, phase: r() * Math.PI * 2, alpha: 0.45 + r() * 0.5 };
});

export const Snow: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
      {FLAKES.map((k, i) => {
        const y = ((k.y0 + f * k.speed) % 2000) - 40;
        const x = k.x + Math.sin(f / 30 + k.phase) * k.sway;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: k.size, height: k.size, borderRadius: '50%', background: `rgba(255,255,255,${k.alpha})`, filter: k.size > 11 ? 'blur(1.5px)' : undefined }} />
        );
      })}
    </AbsoluteFill>
  );
};
