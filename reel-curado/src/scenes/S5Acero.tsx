import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, FONT} from '../theme';
import {easeInOut, FPS, ip, spr} from '../lib/anim';
import {useScene} from '../lib/scene';
import {lineById, wordsOf} from '../timeline';
import {Mate, MateAcero, mateBox} from '../components/Mate';
import {Sparkles, SvgLayer} from '../components/Particles';
import {FilmFinish, Layer, StudioBg} from '../components/Stage';
import {Subtitulo} from '../components/Subtitulo';

export const S5Acero: React.FC = () => {
  const {f, g} = useScene('bonus');
  const words = wordsOf(lineById('b1'));
  const tNo = words.find((w) => w.text === 'No')!.start;
  const tLava = words.find((w) => w.text.startsWith('Lavalo'))!.start;

  // match cut: la calabaza se encoge y gira; entra el de acero con rebote
  const morph = ip(f, [0, 12], [0, 1], easeInOut);
  const steelIn = spr(f, 6, {damping: 10, stiffness: 150, mass: 0.7});
  const shine1 = ip(f, [24, 46], [0, 1], easeInOut);
  const shine2 = ip(f, [64, 86], [0, 1], easeInOut);
  const shine = f < 50 ? shine1 : shine2;
  const stamp = spr(g, tNo * FPS, {damping: 9, stiffness: 220, mass: 0.6});
  const head = spr(f, 4, {damping: 13, stiffness: 150});
  const camZ = 1 + ip(f, [0, 106], [0, 0.06], easeInOut);

  // burbujas de lavado
  const bubbles: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const t0 = tLava * FPS + random(`bb${i}`) * 30;
    const tt = (g - t0) / 40;
    if (tt < 0 || tt > 1) continue;
    const x = 540 + (random(`bx${i}`) - 0.5) * 420 + Math.sin(tt * 6 + i) * 14;
    const y = 1100 - tt * 520;
    const r = 10 + random(`br${i}`) * 22;
    bubbles.push(
      <g key={i} opacity={Math.sin(tt * Math.PI)}>
        <circle cx={x} cy={y} r={r} fill="rgba(169,204,255,0.12)" stroke={C.ice} strokeWidth={2.5} />
        <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#fff" opacity={0.8} />
      </g>,
    );
  }

  return (
    <AbsoluteFill style={{background: C.navy}}>
      <AbsoluteFill style={{transform: `scale(${camZ})`, transformOrigin: '540px 1000px'}}>
        <Layer depth={0.3}>
          <StudioBg light={[540, 960]} warm={0.06} />
        </Layer>
        <SvgLayer>
          <ellipse cx={540} cy={1380} rx={420} ry={60} fill="#1c3863" opacity={0.55} />
        </SvgLayer>
        {morph < 1 && (
          <div style={{...mateBox(500, 540, 1090), transform: `scale(${1 - morph * 0.6}) rotate(${morph * 25}deg)`, opacity: 1 - morph, transformOrigin: '50% 70%'}}>
            <Mate size={500} />
          </div>
        )}
        <div style={{...mateBox(500, 540, 1090), transform: `scale(${steelIn})`, transformOrigin: '50% 72%'}}>
          <MateAcero size={500} shine={shine} frame={g} />
        </div>
        <SvgLayer>
          {bubbles}
          <Sparkles frame={f} pts={[[330, 880], [760, 960], [700, 1240]]} size={34} />
        </SvgLayer>
        {/* sello */}
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 1150,
            transform: `translateX(-50%) rotate(${-10 + (1 - stamp) * 30}deg) scale(${0.3 + stamp * 0.7 + (1 - Math.min(1, stamp)) * 1.2})`,
            opacity: ip(stamp, [0, 0.2], [0, 1]),
            border: `6px solid ${C.ice}`,
            color: C.ice,
            background: 'rgba(11,27,51,0.82)',
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 58,
            letterSpacing: 2,
            padding: '10px 28px 16px',
            borderRadius: 18,
            whiteSpace: 'nowrap',
            boxShadow: '0 14px 40px rgba(0,0,0,0.4)',
          }}
        >
          No se curan
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: FONT}}>
        <div style={{fontSize: 40, letterSpacing: 8, color: C.silver, fontWeight: 700, opacity: head}}>BONUS</div>
        <div style={{fontSize: 108, fontWeight: 700, color: C.white, letterSpacing: -1, transform: `translateY(${(1 - head) * 50}px)`, opacity: head}}>
          ¿Y los de <span style={{color: C.ice}}>acero</span>?
        </div>
      </div>
      <Subtitulo globalFrame={g} />
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};
