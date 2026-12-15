import React from 'react';
import {C, FONT} from '../theme';
import {FPS, ip, spr} from '../lib/anim';
import {lineById, sec, wordsOf} from '../timeline';

/** Titular grande con entrada palabra por palabra sincronizada a la voz (karaoke de título). */
export const KaraokeTitle: React.FC<{
  lineId: string;
  globalFrame: number;
  size?: number;
  color?: string;
  align?: 'center' | 'left';
  breaks?: number[];
}> = ({lineId, globalFrame, size = 120, color = C.white, align = 'center', breaks = []}) => {
  const words = wordsOf(lineById(lineId));
  const t = sec(globalFrame);
  return (
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.02, color, textAlign: align, letterSpacing: -1}}>
      {words.map((w, i) => {
        const s = spr(globalFrame, (w.start - 0.08) * FPS, {damping: 11, stiffness: 170, mass: 0.7});
        const col = w.kind === 'err' ? C.coral : w.kind === 'key' ? C.ice : color;
        return (
          <React.Fragment key={i}>
          <span
            style={{
              display: 'inline-block',
              marginRight: size * 0.24,
              color: col,
              opacity: ip(s, [0, 0.4], [0, 1]),
              transform: `translateY(${(1 - s) * size * 0.5}px) rotate(${(1 - s) * 6}deg)`,
              transformOrigin: '0% 100%',
              filter: t < w.start - 0.1 ? 'blur(6px)' : undefined,
            }}
          >
            {w.text}
          </span>
          {breaks.includes(i) && <br />}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Texto que entra con resorte (sin voz) */
export const PopText: React.FC<{
  frame: number;
  at: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  from?: number; // px desde abajo
}> = ({frame, at, children, style, from = 40}) => {
  const s = spr(frame, at, {damping: 13, stiffness: 150});
  return (
    <div
      style={{
        fontFamily: FONT,
        opacity: ip(s, [0, 0.5], [0, 1]),
        transform: `translateY(${(1 - s) * from}px) scale(${0.92 + 0.08 * s})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
