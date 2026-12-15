import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';

/** Fondo de estudio: degradé marino, luz cenital suave y viñeta */
export const StudioBg: React.FC<{light?: [number, number]; warm?: number; children?: React.ReactNode}> = ({
  light = [540, 760],
  warm = 0.12,
  children,
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(900px 1100px at ${light[0]}px ${light[1]}px, ${C.navy3} 0%, ${C.navy2} 38%, ${C.navy} 75%, #060f1e 100%)`,
    }}
  >
    <AbsoluteFill
      style={{
        background: `radial-gradient(520px 420px at ${light[0]}px ${light[1] - 120}px, rgba(255,226,186,${warm}) 0%, rgba(255,226,186,0) 70%)`,
        mixBlendMode: 'screen',
      }}
    />
    {children}
  </AbsoluteFill>
);

/** Grano de película + viñeta, siempre arriba de todo */
export const FilmFinish: React.FC<{frame: number; vignette?: number; grain?: number}> = ({frame, vignette = 0.55, grain = 0.07}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(2,8,18,${vignette}) 100%)`}}
      />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: grain * 6}}>
        <filter id={`g${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 12} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#g${id})`} opacity={0.5} />
      </svg>
    </AbsoluteFill>
  );
};

/** Cámara virtual: escala/traslada alrededor de un foco */
export const Camera: React.FC<{
  zoom?: number;
  x?: number;
  y?: number;
  rot?: number;
  focus?: [number, number];
  children: React.ReactNode;
}> = ({zoom = 1, x = 0, y = 0, rot = 0, focus = [540, 960], children}) => (
  <AbsoluteFill
    style={{
      transformOrigin: `${focus[0]}px ${focus[1]}px`,
      transform: `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${zoom})`,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Capa con parallax: se desplaza según la cámara multiplicado por depth */
export const Layer: React.FC<{
  depth: number;
  camX?: number;
  camY?: number;
  zoom?: number;
  blur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({depth, camX = 0, camY = 0, zoom = 1, blur = 0, children, style}) => (
  <AbsoluteFill
    style={{
      transformOrigin: '540px 960px',
      transform: `translate(${camX * depth}px, ${camY * depth}px) scale(${1 + (zoom - 1) * depth})`,
      filter: blur > 0 ? `blur(${blur}px)` : undefined,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Posicionar algo centrado en (x,y) */
export const At: React.FC<{x: number; y: number; children: React.ReactNode; style?: React.CSSProperties; anchor?: [number, number]}> = ({
  x,
  y,
  children,
  style,
  anchor = [0.5, 0.5],
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(${-anchor[0] * 100}%, ${-anchor[1] * 100}%)`,
      ...style,
    }}
  >
    {children}
  </div>
);
