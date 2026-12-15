import React from 'react';
import {C} from '../theme';
import {FPS, ip, spr} from '../lib/anim';
import {Word} from '../timeline';

/** Palabras con resaltado karaoke. `theme` = 'dark' (sobre marino) o 'light' (sobre blanco). */
export const KaraokeWords: React.FC<{words: Word[]; t: number; theme: 'dark' | 'light'; fontSize: number}> = ({
  words,
  t,
  theme,
  fontSize,
}) => (
  <>
    {words.map((w, i) => {
      const said = t >= w.start;
      const active = t >= w.start && t < w.end + 0.05;
      const pop = said ? spr((t - w.start) * FPS, 0, {damping: 10, stiffness: 260, mass: 0.5}) : 0;
      const base = theme === 'dark' ? C.white : C.navy;
      let color = base;
      if (w.kind === 'key') color = theme === 'dark' ? C.ice : C.navy2;
      if (w.kind === 'err') color = theme === 'dark' ? C.coral : C.coralDeep;
      const marker = theme === 'light' && w.kind === 'key';
      return (
        <span
          key={i}
          style={{
            display: 'inline-block',
            position: 'relative',
            marginRight: fontSize * 0.26,
            color,
            opacity: said ? 1 : 0.32,
            transform: `translateY(${(1 - pop) * fontSize * 0.18}px) scale(${active ? 1 + 0.06 * pop : 1})`,
            transformOrigin: '50% 80%',
            whiteSpace: 'nowrap',
          }}
        >
          {marker && (
            <span
              style={{
                position: 'absolute',
                left: -4,
                right: -4,
                bottom: fontSize * 0.08,
                height: fontSize * 0.42,
                background: C.ice,
                borderRadius: 6,
                zIndex: -1,
                transformOrigin: '0% 50%',
                transform: `scaleX(${said ? ip(t - w.start, [0, 0.25], [0, 1]) : 0})`,
              }}
            />
          )}
          {w.text}
        </span>
      );
    })}
  </>
);
