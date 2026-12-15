import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../theme';
import {easeInOut, easeOut, ip, spr} from '../lib/anim';
import {useScene} from '../lib/scene';
import {Mate, mateBox} from '../components/Mate';
import {Bokeh, SvgLayer} from '../components/Particles';
import {FilmFinish, StudioBg} from '../components/Stage';
import {KaraokeTitle} from '../components/Title';

const WORD = 'ARGENTIMATE';

export const S7Placa: React.FC = () => {
  const {f, g} = useScene('end');
  const mateIn = spr(f, 2, {damping: 13, stiffness: 110});
  const line = ip(f, [16, 40], [0, 1], easeOut);
  const url = spr(f, 46, {damping: 12, stiffness: 150});
  const save = spr(f, 92, {damping: 11, stiffness: 170});
  const bookmarkFill = ip(f, [102, 112], [0, 1], easeOut);
  const float = Math.sin(f / 18) * 8;
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <StudioBg light={[540, 860]} warm={0.12} />
      <SvgLayer>
        <Bokeh frame={f} count={16} seed="end" opacity={0.07} />
      </SvgLayer>
      {/* wordmark (sin archivo de logo en ./assets) */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: FONT, fontWeight: 700}}>
        <div style={{fontSize: 96, letterSpacing: 18, paddingLeft: 18}}>
          {WORD.split('').map((ch, i) => {
            const s = spr(f, 4 + i * 2, {damping: 12, stiffness: 160});
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  background: 'linear-gradient(180deg,#ffffff 0%,#C9D1DC 55%,#8d97a6 100%)',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                  opacity: ip(s, [0, 0.4], [0, 1]),
                  transform: `translateY(${(1 - s) * 40}px)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{margin: '18px auto 0', height: 3, width: 520 * line, background: C.silver, opacity: 0.6, borderRadius: 2}} />
        <div style={{fontSize: 30, letterSpacing: 10, color: C.silver, fontWeight: 400, marginTop: 18, opacity: line}}>MATES Y BOMBILLAS · ROSARIO</div>
      </div>
      {/* mate héroe */}
      <div style={{...mateBox(360, 540, 900 + float), transform: `scale(${mateIn})`, transformOrigin: '50% 80%'}}>
        <Mate size={360} fill="cebado" fillLevel={1} bombilla={1} steam={1} frame={g} shine={ip(f, [30, 60], [0, 1], easeInOut)} />
      </div>
      {/* tagline sincronizada con la voz */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 1150}}>
        <KaraokeTitle lineId="e1" globalFrame={g} size={96} breaks={[2]} />
      </div>
      {/* guardalo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1400,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          fontFamily: FONT,
          fontSize: 46,
          color: C.white,
          opacity: ip(save, [0, 0.4], [0, 1]),
          transform: `translateY(${(1 - save) * 30}px)`,
        }}
      >
        <svg width={44} height={56} viewBox="0 0 44 56" style={{transform: `scale(${1 + (bookmarkFill > 0 && bookmarkFill < 1 ? 0.2 : 0)})`}}>
          <path d="M4,4 L40,4 L40,52 L22,38 L4,52 Z" fill={bookmarkFill > 0.5 ? C.ice : 'none'} stroke={C.ice} strokeWidth={5} strokeLinejoin="round" />
        </svg>
        Guardalo para tu próximo mate
      </div>
      {/* url */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1510, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 58,
            color: C.navy,
            background: C.ice,
            padding: '12px 46px 18px',
            borderRadius: 60,
            letterSpacing: 1,
            transform: `scale(${url})`,
            boxShadow: '0 16px 40px rgba(0,0,0,0.35)',
          }}
        >
          argentimate.com
        </div>
      </div>
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};
