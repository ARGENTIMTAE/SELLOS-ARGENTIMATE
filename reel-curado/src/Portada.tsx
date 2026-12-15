import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from './theme';
import {Mate, mateBox} from './components/Mate';
import {Shards, SvgLayer} from './components/Particles';
import {FilmFinish, StudioBg} from './components/Stage';

/** Portada del reel (JPG 1080x1920). Texto dentro de la zona que muestra la grilla 4:5 del perfil. */
export const Portada: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    <StudioBg light={[540, 980]} warm={0.16} />
    <div style={{...mateBox(600, 540, 1180)}}>
      <Mate size={600} crack={1} crackGlow={0.85} frame={20} steam={0.8} />
    </div>
    <SvgLayer>
      <Shards frame={6} x={600} y={1130} count={18} />
    </SvgLayer>
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: FONT, fontWeight: 700}}>
      <div style={{fontSize: 46, letterSpacing: 10, color: C.silver}}>ARGENTIMATE</div>
      <div style={{fontSize: 132, lineHeight: 1, color: C.white, marginTop: 30, letterSpacing: -2}}>Primer mate.</div>
      <div style={{fontSize: 132, lineHeight: 1, color: C.coral, marginTop: 10, letterSpacing: -2}}>Primer error.</div>
      <div style={{display: 'inline-block', marginTop: 40, fontSize: 52, color: C.navy, background: C.ice, padding: '10px 36px 16px', borderRadius: 50}}>
        Cómo curar tu mate en 4 pasos
      </div>
    </div>
    <FilmFinish frame={3} />
  </AbsoluteFill>
);
