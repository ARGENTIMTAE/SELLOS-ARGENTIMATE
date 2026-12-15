import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, FONT} from '../theme';
import {easeInOut, easeOut, FPS, ip, shake, spr} from '../lib/anim';
import {useScene} from '../lib/scene';
import {lineById, sec, wordsOf} from '../timeline';
import {Mate, mateBox} from '../components/Mate';
import {Shards, SvgLayer} from '../components/Particles';
import {Camera, FilmFinish, Layer, StudioBg} from '../components/Stage';
import {PopText} from '../components/Title';
import {Subtitulo} from '../components/Subtitulo';

export const LUPA = {x: 560, y: 880, r: 300};

const wordStart = (lineId: string, text: string) => {
  const w = wordsOf(lineById(lineId)).find((x) => x.text.toLowerCase().startsWith(text));
  return w ? w.start : 0;
};

/** Vista microscópica de la calabaza: fibras + poros, con tensión y rajadura */
const Fibers: React.FC<{f: number; heat: number; tension: number; split: number}> = ({f, heat, tension, split}) => {
  const {x, y, r} = LUPA;
  const fibers: React.ReactNode[] = [];
  for (let i = 0; i < 24; i++) {
    const fy = y - r + 10 + i * ((2 * r) / 23);
    const amp = (10 + random(`fa${i}`) * 10) * (1 - tension * 0.75);
    const ph = random(`fp${i}`) * 6;
    const jit = tension * Math.sin(f * 2.1 + i) * 2.2;
    let d = `M${x - r - 20},${fy}`;
    for (let k = 1; k <= 8; k++) {
      const px = x - r - 20 + k * ((2 * r + 40) / 8);
      const py = fy + Math.sin(k * 1.3 + ph) * amp + jit + (k - 4) * 6;
      d += ` S${px - 30},${py} ${px},${py}`;
    }
    fibers.push(
      <g key={i}>
        <path d={d} stroke="#8e4c17" strokeWidth={9 + random(`fw${i}`) * 6} fill="none" strokeLinecap="round" opacity={0.75} />
        <path d={d} stroke="#f6c784" strokeWidth={2} fill="none" opacity={0.55} transform="translate(0,-3)" />
      </g>,
    );
  }
  const pores: React.ReactNode[] = [];
  for (let i = 0; i < 32; i++) {
    const a = random(`pa${i}`) * Math.PI * 2;
    const rr = Math.sqrt(random(`pr${i}`)) * (r - 30);
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    const s = 7 + random(`ps${i}`) * 12;
    const open = 1 + heat * 0.35 * Math.sin(f * 0.8 + i);
    pores.push(
      <g key={i}>
        <ellipse cx={px} cy={py} rx={s * open} ry={s * 0.7 * open} fill="#5a2e0c" />
        <ellipse cx={px - 2} cy={py - 2} rx={s * 0.55 * open} ry={s * 0.35 * open} fill="#2e1606" />
      </g>,
    );
  }
  // línea de rajadura (zigzag)
  const crackPts = [
    [x - 60, y - r - 20],
    [x - 20, y - 180],
    [x - 50, y - 100],
    [x + 10, y - 25],
    [x - 25, y + 55],
    [x + 30, y + 135],
    [x + 5, y + 215],
    [x + 50, y + r + 20],
  ];
  const cd = crackPts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const leftPoly = `M${x - r - 40},${y - r - 40} L${crackPts.map((p) => `${p[0]},${p[1]}`).join(' L')} L${x - r - 40},${y + r + 40} Z`;
  const rightPoly = `M${x + r + 40},${y - r - 40} L${crackPts.map((p) => `${p[0]},${p[1]}`).join(' L')} L${x + r + 40},${y + r + 40} Z`;
  const gap = split * 34;
  const content = (
    <>
      <rect x={x - r - 40} y={y - r - 40} width={2 * r + 80} height={2 * r + 80} fill="url(#calab)" />
      {fibers}
      {pores}
    </>
  );
  return (
    <g>
      <defs>
        <radialGradient id="calab" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#eab26a" />
          <stop offset="0.6" stopColor="#c98034" />
          <stop offset="1" stopColor="#8a4a16" />
        </radialGradient>
        <radialGradient id="heatg" cx="0.5" cy="0.15" r="0.9">
          <stop offset="0" stopColor="#FF6B5E" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FF6B5E" stopOpacity="0" />
        </radialGradient>
        <clipPath id="lupaClip">
          <circle cx={x} cy={y} r={r} />
        </clipPath>
        <clipPath id="leftC">
          <path d={leftPoly} />
        </clipPath>
        <clipPath id="rightC">
          <path d={rightPoly} />
        </clipPath>
        <filter id="cglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <g clipPath="url(#lupaClip)">
        <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill="#1a0d0a" />
        {split > 0 && <path d={cd} stroke="#FF6B5E" strokeWidth={30 + gap} fill="none" filter="url(#cglow)" opacity={0.9} />}
        <g clipPath="url(#leftC)" transform={`translate(${-gap * 0.9},${-gap * 0.25})`}>
          {content}
        </g>
        <g clipPath="url(#rightC)" transform={`translate(${gap * 0.9},${gap * 0.25})`}>
          {content}
        </g>
        {/* calor que entra desde arriba (agua) */}
        <rect x={x - r} y={y - r} width={2 * r} height={2 * r} fill="url(#heatg)" opacity={heat * 0.8} />
        {heat > 0 &&
          [0, 1, 2].map((i) => {
            const p = (f * 0.03 + i / 3) % 1;
            return (
              <path
                key={i}
                d={`M${x - r},${y - r + p * 2 * r} q${r / 4},-24 ${r / 2},0 t${r / 2},0 t${r / 2},0 t${r / 2},0`}
                stroke="#FFB2A8"
                strokeWidth={6}
                fill="none"
                opacity={heat * (1 - p) * 0.6}
              />
            );
          })}
      </g>
    </g>
  );
};

export const S3PorQue: React.FC = () => {
  const {f, g} = useScene('why');
  const t = sec(g);
  const {x, y, r} = LUPA;

  const lupaIn = spr(f, 0, {damping: 14, stiffness: 110});
  const tPoros = wordStart('w1', 'poros');
  const tFibras = wordStart('w1', 'fibras');
  const tHot = wordStart('w2', 'hirviendo');
  const heat = ip(t, [tHot - 0.2, tHot + 0.6], [0, 1], easeOut);
  const temp = ip(t, [tHot - 0.2, tHot + 0.7], [0, 1], easeOut);
  const splitT = wordStart('w2', 'raja') - 0.15;
  const tension = ip(t, [tHot + 0.3, splitT - 0.15], [0, 1], easeInOut);
  const split = ip(t, [splitT, splitT + 0.35], [0, 1], easeOut);
  const sh = shake(g, splitT * FPS, 20, 22);
  const camZoom = 1 + ip(f, [0, 170], [0, 0.05], easeInOut) + ip(t, [splitT, splitT + 0.15, splitT + 0.6], [0, 0.04, 0.02]);

  const tag = (label: string, at: number, tx: number, ty: number, ax: number, ay: number) => {
    const s = spr(g, at * FPS, {damping: 12, stiffness: 160});
    return (
      <>
        <SvgLayer>
          <circle cx={ax} cy={ay} r={10 * s} fill={C.ice} />
          <circle cx={ax} cy={ay} r={20 * s} fill="none" stroke={C.ice} strokeWidth={3} opacity={0.6} />
          <path d={`M${ax},${ay} L${tx + (tx > 540 ? -90 : 90)},${ty}`} stroke={C.ice} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - s} fill="none" />
        </SvgLayer>
        <div
          style={{
            position: 'absolute',
            left: tx,
            top: ty,
            transform: `translate(${tx > 540 ? '-100%' : '0%'}, -50%) scale(${s})`,
            transformOrigin: tx > 540 ? '100% 50%' : '0% 50%',
            background: C.ice,
            color: C.navy,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 50,
            padding: '8px 28px 14px',
            borderRadius: 40,
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
          }}
        >
          {label}
        </div>
      </>
    );
  };

  const thermo = (
    <SvgLayer>
      <defs>
        <linearGradient id="tglass" x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <g transform={`translate(${-20 - (1 - lupaIn) * 200},0)`}>
        <rect x={96} y={660} width={56} height={460} rx={28} fill="#0b1b33" stroke={C.silver} strokeWidth={5} />
        <circle cx={124} cy={1150} r={50} fill="#0b1b33" stroke={C.silver} strokeWidth={5} />
        <rect x={112} y={1120 - temp * 420} width={24} height={20 + temp * 420} rx={12} fill={temp > 0.85 ? C.coral : C.ice} />
        <circle cx={124} cy={1150} r={36} fill={temp > 0.85 ? C.coral : C.ice} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={160} x2={180} y1={700 + i * 80} y2={700 + i * 80} stroke={C.silver} strokeWidth={4} opacity={0.6} />
        ))}
        <rect x={96} y={660} width={56} height={460} rx={28} fill="url(#tglass)" />
      </g>
    </SvgLayer>
  );
  const degS = spr(g, (tHot + 0.6) * FPS, {damping: 9, stiffness: 200});

  const chips = [
    {txt: 'agua hirviendo', col: C.coral, at: tHot},
    {txt: '+', col: C.white, at: tHot + 0.3, plain: true},
    {txt: 'de golpe', col: C.white, at: tHot + 0.45},
    {txt: 'BR', col: C.white, at: 0, plain: true},
    {txt: '=', col: C.white, at: splitT - 0.2, plain: true},
    {txt: 'se raja', col: C.coral, at: splitT},
  ];

  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Camera zoom={camZoom} x={sh.x} y={sh.y} rot={sh.r} focus={[x, y]}>
        <Layer depth={0.3}>
          <StudioBg light={[540, 900]} warm={0.1 + heat * 0.08} />
        </Layer>
        {/* el mismo mate, detrás y en penumbra */}
        <Layer depth={0.6}>
          <div style={{...mateBox(760, 580, 1320), filter: 'brightness(0.45) blur(2px)'}}>
            <Mate size={760} crack={0} />
          </div>
        </Layer>
        {/* lupa */}
        <AbsoluteFill
          style={{
            transformOrigin: `${x}px ${y}px`,
            transform: `scale(${0.4 + 0.6 * lupaIn}) rotate(${(1 - lupaIn) * -12}deg)`,
            opacity: ip(lupaIn, [0, 0.3], [0, 1]),
          }}
        >
          <SvgLayer>
            <defs>
              <linearGradient id="ring" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#ffffff" />
                <stop offset="0.4" stopColor="#C9D1DC" />
                <stop offset="0.7" stopColor="#7d8794" />
                <stop offset="1" stopColor="#dfe5ec" />
              </linearGradient>
              <filter id="lsh" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="18" />
              </filter>
            </defs>
            <g transform={`rotate(-38 ${x} ${y})`}>
              <rect x={x - 34} y={y + r + 10} width={68} height={70} rx={10} fill="url(#ring)" />
              <rect x={x - 40} y={y + r + 74} width={80} height={300} rx={36} fill={C.navy2} stroke="#0a1426" strokeWidth={4} />
              <rect x={x - 26} y={y + r + 90} width={14} height={260} rx={7} fill="#ffffff" opacity={0.12} />
            </g>
            <circle cx={x + 16} cy={y + 26} r={r + 20} fill="#000" opacity={0.45} filter="url(#lsh)" />
            <Fibers f={f} heat={heat} tension={tension} split={split} />
            <path d={`M${x - r + 60},${y - 80} A${r - 50},${r - 50} 0 0 1 ${x - 60},${y - r + 60}`} stroke="#ffffff" strokeWidth={18} fill="none" opacity={0.22} strokeLinecap="round" />
            <circle cx={x} cy={y} r={r} fill="none" stroke="url(#ring)" strokeWidth={34} />
            <circle cx={x} cy={y} r={r - 17} fill="none" stroke="#000" strokeWidth={4} opacity={0.25} />
            <Shards frame={g - splitT * FPS} x={x} y={y} count={30} />
          </SvgLayer>
        </AbsoluteFill>
        {thermo}
        {tag('poros', tPoros, 990, 500, x + 120, y - 130)}
        {tag('fibras', tFibras, 90, 500, x - 120, y - 200)}
      </Camera>

      <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center'}}>
        <PopText frame={f} at={4} style={{fontSize: 92, fontWeight: 700, color: C.white, letterSpacing: -1}}>
          ¿Por qué <span style={{color: C.coral}}>se raja</span>?
        </PopText>
      </div>
      {/* 100° arriba del termómetro */}
      <div
        style={{
          position: 'absolute',
          left: 30,
          top: 560,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 88,
          color: C.coral,
          transform: `scale(${degS}) rotate(${(1 - degS) * -20}deg)`,
          transformOrigin: '30% 100%',
          textShadow: '0 6px 24px rgba(255,107,94,0.45)',
        }}
      >
        100°
      </div>
      {/* ecuación */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 1260,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 18,
          rowGap: 16,
          alignItems: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 52,
        }}
      >
        {chips.map((c, i) => {
          if (c.txt === 'BR') return <div key={i} style={{flexBasis: '100%', height: 0}} />;
          const s = spr(g, c.at * FPS, {damping: 11, stiffness: 180});
          return (
            <div
              key={i}
              style={{
                opacity: ip(s, [0, 0.4], [0, 1]),
                transform: `translateY(${(1 - s) * 30}px) scale(${0.8 + 0.2 * s})`,
                color: c.plain ? c.col : c.col === C.white ? C.navy : C.white,
                background: c.plain ? 'none' : c.col,
                padding: c.plain ? 0 : '8px 22px 12px',
                borderRadius: 18,
                whiteSpace: 'nowrap',
              }}
            >
              {c.txt}
            </div>
          );
        })}
      </div>
      <Subtitulo globalFrame={g} />
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};
