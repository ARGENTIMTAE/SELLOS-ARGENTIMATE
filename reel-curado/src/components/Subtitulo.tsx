import React from 'react';
import {C, FONT} from '../theme';
import {FPS, ip, sprSoft} from '../lib/anim';
import {LINES, sec, wordsOf, Word} from '../timeline';
import {KaraokeWords} from './Karaoke';

/** Agrupa palabras en bloques cortos (máx ~24 caracteres / 5 palabras) para leer en el celular */
const chunk = (words: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  words.forEach((w, i) => {
    cur.push(w);
    len += w.text.length + 1;
    const next = words[i + 1];
    const weak = /^(de|o|y|a|la|el|lo|los|las|con|que|una|un|por|para|sin|tu|se|si|es)$/i.test(w.text);
    const hard = /[.:?!…]$/.test(w.text);
    const soft = (/,$/.test(w.text) && len > 8) || len > 20 || cur.length >= 5;
    const brk = hard || (soft && !weak) || (!!next && /^(y|o)$/i.test(next.text) && len > 14);
    if (brk || i === words.length - 1) {
      out.push(cur);
      cur = [];
      len = 0;
    }
  });
  return out;
};

/** Subtítulo karaoke palabra por palabra, en zona segura (encima de los 220 px inferiores) */
export const Subtitulo: React.FC<{globalFrame: number; bottom?: number}> = ({globalFrame, bottom = 300}) => {
  const t = sec(globalFrame);
  const line = LINES.find((l) => l.display === 'caption' && t >= l.start - 0.15 && t <= l.end + 0.35);
  if (!line) return null;
  const chunks = chunk(wordsOf(line));
  let idx = chunks.findIndex((c) => t < c[c.length - 1].end + 0.12);
  if (idx === -1) idx = chunks.length - 1;
  const c = chunks[idx];
  const startF = (c[0].start - 0.15) * FPS;
  const appear = sprSoft(globalFrame, startF, 220);
  const fadeOut = ip(t, [line.end + 0.2, line.end + 0.35], [1, 0]);
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        bottom,
        display: 'flex',
        justifyContent: 'center',
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 66,
          lineHeight: 1.15,
          textAlign: 'center',
          padding: '18px 34px 22px',
          borderRadius: 26,
          background: 'rgba(7,17,31,0.62)',
          boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
          backdropFilter: 'blur(8px)',
          transform: `translateY(${(1 - appear) * 18}px)`,
          opacity: appear,
          textShadow: '0 2px 10px rgba(0,0,0,0.35)',
        }}
      >
        <KaraokeWords words={c} t={t} theme="dark" fontSize={66} />
      </div>
    </div>
  );
};
