import React, {useId} from 'react';
import {random} from 'remotion';

/** Capa SVG a pantalla completa (1080x1920) para partículas en coords de escena */
export const SvgLayer: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', ...style}}
  >
    {children}
  </svg>
);

/** Vapor: volutas que suben, se ensanchan y se desvanecen. Se dibuja dentro de un <svg>. */
export const Steam: React.FC<{
  frame: number;
  x: number;
  y: number;
  width?: number;
  height?: number;
  intensity?: number;
  count?: number;
}> = ({frame, x, y, width = 150, height = 260, intensity = 1, count = 10}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const wisps: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const life = 70 + random(`sl${i}`) * 40;
    const t = ((frame + random(`so${i}`) * life) % life) / life; // 0..1
    const x0 = x + (random(`sx${i}`) - 0.5) * width * 0.7;
    const rise = t * height;
    const sway = Math.sin(t * 5 + i * 1.7 + frame * 0.03) * (12 + t * 26);
    const op = Math.sin(t * Math.PI) * 0.5 * intensity;
    const w = 10 + t * 26;
    const cx = x0 + sway;
    const cy = y - rise;
    const bend = 10 + t * 18;
    const d = `M${cx},${cy + 50} C${cx + bend},${cy + 20} ${cx - bend},${cy - 10} ${cx + bend * 0.4},${cy - 50}`;
    wisps.push(
      <path key={i} d={d} stroke="#F4F6F9" strokeOpacity={op * 0.75} strokeWidth={w * 1.6} strokeLinecap="round" fill="none" />,
    );
  }
  return (
    <g>
      <defs>
        <filter id={`st${id}`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <g filter={`url(#st${id})`}>{wisps}</g>
    </g>
  );
};

/** Yerba cayendo con gravedad y rotación hacia un punto (boca del mate) */
export const YerbaFall: React.FC<{
  frame: number; // frame local del efecto
  x: number;
  y0: number;
  y1: number;
  count?: number;
  spread?: number;
  duration?: number;
}> = ({frame, x, y0, y1, count = 90, spread = 70, duration = 50}) => {
  const items: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const delay = random(`yd${i}`) * duration;
    const t = (frame - delay) / 22;
    if (t < 0 || t > 1) continue;
    const ox = (random(`yx${i}`) - 0.5) * spread;
    const px = x + ox * (1 - t * 0.6) + Math.sin(i + t * 4) * 4;
    const py = y0 + (y1 - y0) * (t * t);
    const s = 3 + random(`ys${i}`) * 6;
    const rot = random(`yr${i}`) * 360 + t * 400 * (random(`yv${i}`) - 0.5);
    const col = random(`yk${i}`) > 0.65 ? '#c8d08a' : random(`yk2${i}`) > 0.5 ? '#56632a' : '#8e9a4c';
    items.push(
      <rect
        key={i}
        x={px - s / 2}
        y={py - s / 4}
        width={s}
        height={s * 0.45}
        rx={1}
        fill={col}
        transform={`rotate(${rot} ${px} ${py})`}
        opacity={t > 0.92 ? (1 - t) / 0.08 : 1}
      />,
    );
  }
  return <g>{items}</g>;
};

/** Chorro de agua de la pava (curva) con textura animada */
export const WaterStream: React.FC<{
  frame: number;
  from: [number, number];
  to: [number, number];
  progress: number; // 0..1 avance del chorro
  thickness?: number;
  opacity?: number;
}> = ({frame, from, to, progress, thickness = 16, opacity = 1}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (progress <= 0) return null;
  const [x0, y0] = from;
  const [x1, y1] = to;
  const cx = x1 + (x0 - x1) * 0.38;
  const cy = y0 - 18;
  const d = `M${x0},${y0} Q${cx},${cy} ${x1},${y1}`;
  return (
    <g opacity={opacity}>
      <defs>
        <linearGradient id={`wg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f2ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#A9CCFF" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <path d={d} stroke="#A9CCFF" strokeOpacity={0.25} strokeWidth={thickness + 10} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
      <path d={d} stroke={`url(#wg${id})`} strokeWidth={thickness} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
      <path
        d={d}
        stroke="#ffffff"
        strokeWidth={thickness * 0.28}
        fill="none"
        strokeLinecap="round"
        strokeDasharray="0.05 0.07"
        strokeDashoffset={-frame * 0.03}
        pathLength={1}
        opacity={progress >= 1 ? 0.9 : 0}
        transform="translate(-3,0)"
      />
    </g>
  );
};

/** Gotas / salpicaduras en un punto */
export const Splash: React.FC<{frame: number; x: number; y: number; count?: number; power?: number; color?: string; seed?: string}> = ({
  frame,
  x,
  y,
  count = 18,
  power = 1,
  color = '#cfe2ff',
  seed = 'sp',
}) => {
  const items: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const born = random(`${seed}b${i}`) * 40;
    const t = (frame - born) / 16;
    if (t < 0 || t > 1) continue;
    const ang = -Math.PI / 2 + (random(`${seed}a${i}`) - 0.5) * 2.4;
    const v = (70 + random(`${seed}v${i}`) * 90) * power;
    const px = x + Math.cos(ang) * v * t;
    const py = y + Math.sin(ang) * v * t + 220 * t * t;
    const r = 2.5 + random(`${seed}r${i}`) * 4;
    items.push(<circle key={i} cx={px} cy={py} r={r * (1 - t * 0.5)} fill={color} opacity={1 - t} />);
  }
  return <g>{items}</g>;
};

/** Astillas que salen despedidas de la rajadura */
export const Shards: React.FC<{frame: number; x: number; y: number; count?: number}> = ({frame, x, y, count = 26}) => {
  const items: React.ReactNode[] = [];
  if (frame < 0) return null;
  for (let i = 0; i < count; i++) {
    const t = frame / 26;
    if (t > 1) continue;
    const ang = (random(`sha${i}`) - 0.5) * Math.PI * 1.6 + (random(`shs${i}`) > 0.5 ? 0 : Math.PI);
    const v = 160 + random(`shv${i}`) * 320;
    const px = x + Math.cos(ang) * v * t;
    const py = y + Math.sin(ang) * v * t * 0.7 + 420 * t * t;
    const s = 4 + random(`shz${i}`) * 9;
    const rot = random(`shr${i}`) * 360 + t * 720;
    const col = random(`shc${i}`) > 0.5 ? '#e4cf9f' : random(`shc2${i}`) > 0.5 ? '#FF8A7E' : '#1a2130';
    items.push(
      <polygon
        key={i}
        points={`${px},${py - s} ${px + s * 0.4},${py + s * 0.6} ${px - s * 0.5},${py + s * 0.3}`}
        fill={col}
        transform={`rotate(${rot} ${px} ${py})`}
        opacity={1 - t * t}
      />,
    );
  }
  return <g>{items}</g>;
};

/** Destellos (sparkles) */
export const Sparkles: React.FC<{frame: number; pts: [number, number][]; size?: number; color?: string}> = ({
  frame,
  pts,
  size = 26,
  color = '#ffffff',
}) => (
  <g>
    {pts.map(([x, y], i) => {
      const t = ((frame + i * 11) % 40) / 40;
      const s = Math.sin(t * Math.PI) * size;
      if (s < 0.5) return null;
      return (
        <path
          key={i}
          d={`M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s} Z`}
          fill={color}
          opacity={0.9}
        />
      );
    })}
  </g>
);

/** Bokeh de fondo con parallax */
export const Bokeh: React.FC<{frame: number; count?: number; seed?: string; color?: string; opacity?: number}> = ({
  frame,
  count = 14,
  seed = 'bk',
  color = '#A9CCFF',
  opacity = 0.12,
}) => (
  <g>
    {new Array(count).fill(0).map((_, i) => {
      const x = random(`${seed}x${i}`) * 1080;
      const y = random(`${seed}y${i}`) * 1920 - frame * (0.2 + random(`${seed}s${i}`) * 0.4);
      const r = 20 + random(`${seed}r${i}`) * 70;
      return <circle key={i} cx={x} cy={((y % 1920) + 1920) % 1920} r={r} fill={color} opacity={opacity * (0.4 + random(`${seed}o${i}`) * 0.6)} />;
    })}
  </g>
);
