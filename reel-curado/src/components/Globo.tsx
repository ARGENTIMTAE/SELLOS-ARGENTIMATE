import React from 'react';
import {C, FONT} from '../theme';
import {FPS, ip, spr} from '../lib/anim';
import {lineById, sec, wordsOf} from '../timeline';
import {KaraokeWords} from './Karaoke';

/**
 * Globo de diálogo con "pop" elástico y texto karaoke.
 * (x, y) = centro inferior del globo; tail = punta de la colita (coords de escena).
 */
export const Globo: React.FC<{
  lineId: string;
  globalFrame: number;
  x: number;
  y: number;
  tail: [number, number];
  width?: number;
  fontSize?: number;
  hold?: number; // segundos extra en pantalla
  accent?: boolean;
}> = ({lineId, globalFrame, x, y, tail, width = 640, fontSize = 58, hold = 0.5, accent = false}) => {
  const line = lineById(lineId);
  const t = sec(globalFrame);
  const inF = (line.start - 0.2) * FPS;
  const outF = (line.end + hold) * FPS;
  if (globalFrame < inF - 1 || globalFrame > outF + 10) return null;
  const s = spr(globalFrame, inF, {damping: 9, stiffness: 180, mass: 0.6});
  const out = ip(globalFrame, [outF, outF + 8], [1, 0]);
  const scale = s * (0.6 + 0.4 * out);
  const words = wordsOf(line);
  // colita: triángulo desde el borde inferior hacia tail
  const tx = tail[0] - x;
  const ty = tail[1] - y;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 0,
        height: 0,
        transform: `scale(${scale})`,
        transformOrigin: `${tx}px ${ty}px`,
        opacity: out,
      }}
    >
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <path
          d={`M${Math.max(-width / 2 + 60, Math.min(width / 2 - 140, tx * 0.35)) },-4 L${tx},${ty} L${Math.max(-width / 2 + 140, Math.min(width / 2 - 60, tx * 0.35 + 80))},-4 Z`}
          fill={accent ? C.ice : C.white}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: -width / 2,
          bottom: 0,
          width,
          padding: `${fontSize * 0.5}px ${fontSize * 0.6}px ${fontSize * 0.55}px`,
          boxSizing: 'border-box',
          background: accent ? C.ice : C.white,
          borderRadius: fontSize * 0.75,
          boxShadow: '0 24px 50px rgba(2,8,18,0.45), inset 0 -6px 0 rgba(19,41,75,0.08)',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize,
          lineHeight: 1.12,
          textAlign: 'center',
          isolation: 'isolate',
        }}
      >
        <KaraokeWords words={words} t={t} theme="light" fontSize={fontSize} />
      </div>
    </div>
  );
};
