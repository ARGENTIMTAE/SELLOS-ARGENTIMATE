import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, SHADOW_RGBA, ANTON, ELITE, jit, stamp, clipPoly, W, H} from './lib';

// Fondo de papel kraft con fibras y manchas (ruido SVG), nunca plano.
export const Kraft: React.FC = () => (
  <AbsoluteFill>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="kgrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.118  0 0 0 0 0.102  0 0 0 0 0.09  2.6 0 0 0 -1.25" />
        </filter>
        <filter id="klight" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="21" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.953  0 0 0 0 0.914  0 0 0 0 0.824  3 0 0 0 -1.6" />
        </filter>
        <filter id="kblot" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.006" numOctaves="3" seed="3" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.118  0 0 0 0 0.102  0 0 0 0 0.09  1.8 0 0 0 -0.75" />
        </filter>
        <filter id="kfiber" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.5" numOctaves="2" seed="11" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.118  0 0 0 0 0.102  0 0 0 0 0.09  4 0 0 0 -2.55" />
        </filter>
      </defs>
      <rect width={W} height={H} fill={C.kraft} />
      <rect width={W} height={H} filter="url(#kblot)" opacity={0.09} />
      <rect width={W} height={H} filter="url(#kfiber)" opacity={0.18} />
      <rect width={W} height={H} filter="url(#kgrain)" opacity={0.2} />
      <rect width={W} height={H} filter="url(#klight)" opacity={0.35} />
    </svg>
  </AbsoluteFill>
);

// Grano por encima de todo: hace que los recortes también parezcan papel.
export const Grain: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg width={W} height={H}>
      <defs>
        <filter id="ggrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.118  0 0 0 0 0.102  0 0 0 0 0.09  2.4 0 0 0 -1.15" />
        </filter>
      </defs>
      <rect width={W} height={H} filter="url(#ggrain)" opacity={0.1} />
    </svg>
  </AbsoluteFill>
);

type PaperProps = {
  id: string;
  f: number;
  t0?: number;
  x: number;
  y: number;
  rot?: number;
  bg?: string;
  pad?: string;
  shadow?: number;
  extra?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

// Caja de papel recortado y pegado (sombra dura, sin desenfoque).
export const Paper: React.FC<PaperProps> = ({id, f, t0, x, y, rot = 0, bg = C.crema, pad = '22px 34px', shadow = 7, extra = '', style, children}) => {
  const s = t0 === undefined ? 1 : stamp(f, t0);
  if (s === 0) return null;
  const j = jit(id, f);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${j.x}px, ${j.y}px) ${extra} rotate(${rot + j.r}deg) scale(${s})`,
        transformOrigin: 'center',
        filter: `drop-shadow(${shadow}px ${shadow}px 0 ${SHADOW_RGBA})`,
      }}
    >
      <div style={{background: bg, clipPath: clipPoly(id), padding: pad, ...style}}>{children}</div>
    </div>
  );
};

// Tira de cinta de papel roja, rotada, con puntas rasgadas.
export const Tape: React.FC<{rot?: number; size: number; children: React.ReactNode; style?: React.CSSProperties}> = ({rot = -3, size, children, style}) => (
  <span style={{display: 'inline-block', transform: `rotate(${rot}deg)`, filter: `drop-shadow(5px 5px 0 ${SHADOW_RGBA})`, ...style}}>
    <span
      style={{
        display: 'inline-block',
        background: C.rojo,
        color: C.crema,
        fontFamily: ANTON,
        fontSize: size,
        lineHeight: 1.12,
        padding: `0.02em 0.32em 0`,
        clipPath:
          'polygon(0% 6%, 3% 0%, 50% 3%, 97% 0%, 100% 9%, 97.5% 30%, 100% 52%, 97% 74%, 100% 93%, 96% 100%, 50% 97%, 3% 100%, 0% 90%, 2.5% 68%, 0% 47%, 2.6% 26%)',
      }}
    >
      {children}
    </span>
  </span>
);

export const Big: React.FC<{size: number; color?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = C.tinta, children, style}) => (
  <div style={{fontFamily: ANTON, fontSize: size, lineHeight: 1.08, color, textTransform: 'uppercase', whiteSpace: 'nowrap', ...style}}>{children}</div>
);

export const Typed: React.FC<{size: number; color?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({size, color = C.tinta, children, style}) => (
  <div style={{fontFamily: ELITE, fontSize: size, lineHeight: 1.2, color, ...style}}>{children}</div>
);

// Etiqueta de precio de almacén con número.
export const PriceTag: React.FC<{id: string; f: number; t0: number; x: number; y: number; rot: number; n: number | string; children: React.ReactNode}> = ({id, f, t0, x, y, rot, n, children}) => {
  const s = stamp(f, t0);
  if (s === 0) return null;
  const j = jit(id, f);
  const shape = 'polygon(9% 0%, 100% 1.5%, 99.4% 98%, 9% 100%, 0% 50%)';
  const shapeIn = 'polygon(9.4% 0%, 100% 1.5%, 99.4% 98%, 9.4% 100%, 0.6% 50%)';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${j.x}px, ${j.y}px) rotate(${rot + j.r}deg) scale(${s})`,
        transformOrigin: 'left center',
        filter: `drop-shadow(7px 7px 0 ${SHADOW_RGBA})`,
      }}
    >
      <div style={{background: C.tinta, clipPath: shape, padding: 4}}>
        <div style={{background: C.crema, clipPath: shapeIn, display: 'flex', alignItems: 'center', gap: 22, padding: '16px 30px 16px 34px'}}>
          <div style={{width: 22, height: 22, borderRadius: '50%', background: C.kraft, border: `4px solid ${C.tinta}`, flex: 'none'}} />
          <div
            style={{
              width: 78,
              height: 78,
              flex: 'none',
              background: C.rojo,
              color: C.crema,
              fontFamily: ANTON,
              fontSize: 58,
              lineHeight: '78px',
              textAlign: 'center',
              clipPath: 'polygon(50% 0%, 80% 7%, 100% 35%, 96% 72%, 72% 98%, 34% 100%, 5% 78%, 0% 40%, 18% 9%)',
            }}
          >
            {n}
          </div>
          <Typed size={40} style={{maxWidth: 440}}>
            {children}
          </Typed>
        </div>
      </div>
    </div>
  );
};
