import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../theme';
import {Mate, MateAcero} from './Mate';

/** Pared del local: panelado, lámparas cálidas, cartel ARGENTIMATE y estanterías con mates */
export const ShopWall: React.FC<{frame: number}> = ({frame}) => {
  const sway = Math.sin(frame / 40) * 1.2;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.navy2} 0%, ${C.navy} 100%)`}} />
      {/* panelado vertical */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {[...Array(10)].map((_, i) => (
          <rect key={i} x={i * 120 + 10} y={0} width={2} height={1920} fill="#ffffff" opacity={0.04} />
        ))}
        {/* luz cálida de lámparas sobre la pared */}
        <defs>
          <radialGradient id="warmspot" cx="0.5" cy="0.2" r="0.6">
            <stop offset="0" stopColor="#ffe2ba" stopOpacity="0.28" />
            <stop offset="1" stopColor="#ffe2ba" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="140" cy="520" rx="380" ry="560" fill="url(#warmspot)" />
        <ellipse cx="940" cy="520" rx="380" ry="560" fill="url(#warmspot)" />
        {/* cables y lámparas colgantes */}
        {[110, 970].map((x, i) => (
          <g key={x} transform={`rotate(${sway * (i ? -1 : 1)} ${x} 0)`}>
            <line x1={x} y1={0} x2={x} y2={210} stroke="#0a1426" strokeWidth={4} />
            <path d={`M${x - 70},290 Q${x - 66},220 ${x},210 Q${x + 66},220 ${x + 70},290 Z`} fill="#C9D1DC" />
            <path d={`M${x - 70},290 Q${x - 66},220 ${x},210`} stroke="#ffffff" strokeWidth={3} fill="none" opacity={0.7} />
            <ellipse cx={x} cy={290} rx={70} ry={12} fill="#fff3dd" />
            <ellipse cx={x} cy={300} rx={120} ry={40} fill="#ffe2ba" opacity={0.18} />
          </g>
        ))}
      </svg>
      {/* cartel con wordmark (no hay logo en ./assets: se usa el nombre con la tipografía de marca) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 218,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 70,
          letterSpacing: 16,
          color: C.silver,
          textShadow: '0 2px 0 rgba(255,255,255,0.35), 0 8px 24px rgba(0,0,0,0.45)',
        }}
      >
        ARGENTIMATE
        <div style={{fontSize: 22, letterSpacing: 9, fontWeight: 400, color: C.silver, opacity: 0.75, marginTop: 6}}>
          MATES Y BOMBILLAS · ROSARIO
        </div>
      </div>
      {/* estanterías */}
      {[560, 800].map((y, r) => (
        <div key={y} style={{position: 'absolute', left: 0, top: y, width: 1080, height: 200}}>
          <div style={{position: 'absolute', left: 30, right: 30, top: 150, height: 16, background: 'linear-gradient(180deg,#E6EAF0,#9aa4b2)', borderRadius: 4, boxShadow: '0 16px 24px rgba(0,0,0,0.35)'}} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 70 + i * 165 + (r ? 60 : 0);
            if (x > 1000) return null;
            return (
              <div key={i} style={{position: 'absolute', left: x, top: 150 - 104}}>
                {(i + r) % 3 === 2 ? (
                  <div style={{marginTop: -104}}>
                    <MateAcero size={104} />
                  </div>
                ) : (
                  <div style={{marginTop: -110}}>
                    <Mate size={104} lite />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Mostrador en primer plano */
export const Counter: React.FC<{top?: number}> = ({top = 1250}) => (
  <div style={{position: 'absolute', left: -40, right: -40, top, bottom: -40}}>
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: 46,
        background: 'linear-gradient(180deg,#F4F6F9 0%,#C9D1DC 45%,#8d97a6 100%)',
        borderRadius: 8,
        boxShadow: '0 -10px 30px rgba(0,0,0,0.25)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 20,
        right: 20,
        top: 46,
        bottom: 0,
        background: `repeating-linear-gradient(90deg, ${C.navy2} 0px, ${C.navy2} 86px, #0f2240 86px, #0f2240 90px)`,
        boxShadow: 'inset 0 30px 40px rgba(0,0,0,0.45)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 170,
        textAlign: 'center',
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 44,
        letterSpacing: 12,
        color: C.silver,
        opacity: 0.55,
      }}
    >
      ARGENTIMATE
    </div>
  </div>
);
