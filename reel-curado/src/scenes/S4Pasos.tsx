import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, FONT} from '../theme';
import {backIn, easeInOut, easeOut, ip, spr, sprSoft} from '../lib/anim';
import {useScene} from '../lib/scene';
import {STEP_BLOCKS, SCENES} from '../timeline';
import {Mate, MateFill, MOUTH, mateBox, mateMouth} from '../components/Mate';
import {Pava} from '../components/Pava';
import {Sparkles, Splash, SvgLayer, WaterStream, YerbaFall} from '../components/Particles';
import {FilmFinish, Layer, StudioBg} from '../components/Stage';
import {Subtitulo} from '../components/Subtitulo';

const B = STEP_BLOCKS.map((b) => ({from: b.from - SCENES.steps.from, to: b.to - SCENES.steps.from}));
const MS = 500;
const K = MS / 400;

const STEPS = [
  {n: 1, title: <>Yerba usada +<br />agua <span style={{color: C.ice}}>caliente</span></>, sub: <>sin que <span style={{color: C.coral}}>hierva</span></>},
  {n: 2, title: <>Dejalo reposar<br /><span style={{color: C.ice}}>24 horas</span></>, sub: null},
  {n: 3, title: <>Vacialo y raspá<br />suave por dentro</>, sub: <>con una <span style={{color: C.ice}}>cuchara</span></>},
  {n: 4, title: <>Enjuagalo y listo<br />para <span style={{color: C.ice}}>cebar</span></>, sub: null},
];

const ProgressBar: React.FC<{f: number; step: number}> = ({f, step}) => {
  const show = sprSoft(f, 60, 120);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 196, opacity: show, transform: `translateY(${(1 - show) * -30}px)`}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, letterSpacing: 6, color: C.silver, marginBottom: 16}}>
        PASO <span style={{color: C.ice}}>{Math.max(1, step)}</span> DE 4
      </div>
      <div style={{display: 'flex', gap: 16}}>
        {[1, 2, 3, 4].map((i) => {
          const fill = i < step ? 1 : i === step ? sprSoft(f, B[i].from, 140) : 0;
          return (
            <div key={i} style={{flex: 1, height: 14, borderRadius: 7, background: 'rgba(201,209,220,0.22)', overflow: 'hidden'}}>
              <div style={{width: `${fill * 100}%`, height: '100%', background: C.ice, borderRadius: 7, boxShadow: `0 0 18px ${C.ice}`}} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StepHeadline: React.FC<{f: number; i: number}> = ({f, i}) => {
  const b = B[i + 1];
  if (f < b.from - 2 || f > b.to + 14) return null;
  const s = spr(f, b.from + 2, {damping: 13, stiffness: 150});
  const out = ip(f, [b.to - 4, b.to + 8], [0, 1], easeInOut);
  const st = STEPS[i];
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        right: 90,
        top: 316,
        display: 'flex',
        gap: 30,
        alignItems: 'flex-start',
        opacity: 1 - out,
        transform: `translateX(${-out * 80}px)`,
      }}
    >
      <div
        style={{
          flex: '0 0 auto',
          width: 116,
          height: 116,
          borderRadius: 58,
          background: C.ice,
          color: C.navy,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 76,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${s}) rotate(${(1 - s) * -90}deg)`,
          boxShadow: `0 10px 30px rgba(169,204,255,0.35)`,
        }}
      >
        <span style={{marginTop: -6}}>{st.n}</span>
      </div>
      <div style={{fontFamily: FONT, color: C.white}}>
        <div
          style={{
            fontWeight: 700,
            fontSize: 66,
            lineHeight: 1.06,
            opacity: ip(s, [0, 0.4], [0, 1]),
            transform: `translateX(${(1 - s) * 60}px)`,
          }}
        >
          {st.title}
        </div>
        {st.sub && (
          <div
            style={{
              fontSize: 52,
              marginTop: 10,
              color: C.silver,
              opacity: ip(f, [b.from + 14, b.from + 24], [0, 1]),
              transform: `translateX(${ip(f, [b.from + 14, b.from + 28], [40, 0], easeOut)}px)`,
            }}
          >
            {st.sub}
          </div>
        )}
      </div>
    </div>
  );
};

/** Reloj analógico de 24 h */
const Clock: React.FC<{f: number; x: number; y: number; r: number; p: number; show: number}> = ({x, y, r, p, show}) => {
  const hourA = p * 720; // 24 h = 2 vueltas
  const minA = p * 360 * 24;
  return (
    <g transform={`translate(${x},${y}) scale(${show})`} opacity={Math.min(1, show * 2)}>
      <circle r={r + 16} fill="#000" opacity={0.25} transform="translate(8,14)" />
      <circle r={r + 16} fill={C.silver} />
      <circle r={r + 6} fill="#8d97a6" />
      <circle r={r} fill={C.white} />
      {[...Array(12)].map((_, i) => (
        <line
          key={i}
          x1={0}
          y1={-r + 14}
          x2={0}
          y2={-r + (i % 3 === 0 ? 40 : 28)}
          stroke={C.navy}
          strokeWidth={i % 3 === 0 ? 8 : 4}
          strokeLinecap="round"
          transform={`rotate(${i * 30})`}
        />
      ))}
      <path d={`M0,0 L0,${-r * 0.5}`} stroke={C.navy} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hourA})`} />
      <path d={`M0,0 L0,${-r * 0.78}`} stroke={C.navy2} strokeWidth={8} strokeLinecap="round" transform={`rotate(${minA})`} />
      <circle r={14} fill={C.ice} stroke={C.navy} strokeWidth={4} />
      {/* arco de progreso */}
      <circle r={r + 34} fill="none" stroke="rgba(169,204,255,0.2)" strokeWidth={10} />
      <circle
        r={r + 34}
        fill="none"
        stroke={C.ice}
        strokeWidth={10}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - p}
        transform="rotate(-90)"
      />
    </g>
  );
};

/** Cuchara plateada (coords de escena). Origen = punta del cuenco. */
const Spoon: React.FC<{x: number; y: number; angle: number}> = ({x, y, angle}) => (
  <g transform={`translate(${x},${y}) rotate(${angle})`}>
    <defs>
      <linearGradient id="spoonG" x1="0" x2="1">
        <stop offset="0" stopColor="#7c8694" />
        <stop offset="0.45" stopColor="#ffffff" />
        <stop offset="1" stopColor="#8a94a2" />
      </linearGradient>
    </defs>
    <path d="M0,0 C-44,-6 -58,-70 -40,-110 C-26,-138 26,-138 40,-110 C58,-70 44,-6 0,0 Z" fill="url(#spoonG)" stroke="#6b7482" strokeWidth={3} />
    <path d="M-14,-30 C-30,-60 -26,-96 -10,-112" stroke="#ffffff" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
    <path d="M-10,-130 C-12,-200 -14,-260 -18,-320 L18,-320 C14,-260 12,-200 10,-130 Z" fill="url(#spoonG)" stroke="#6b7482" strokeWidth={3} />
    <path d="M-18,-320 C-30,-350 -24,-380 0,-384 C24,-380 30,-350 18,-320 Z" fill="url(#spoonG)" stroke="#6b7482" strokeWidth={3} />
  </g>
);

/** Canilla cromada de pared, entra desde la izquierda. Origen = boca de la canilla. */
const Faucet: React.FC<{x: number; y: number; show: number}> = ({x, y, show}) => (
  <g transform={`translate(${x - (1 - show) * 700},${y})`}>
    <defs>
      <linearGradient id="fau" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#f4f6f9" />
        <stop offset="0.45" stopColor="#c3cbd6" />
        <stop offset="1" stopColor="#6c7583" />
      </linearGradient>
    </defs>
    <path d="M-760,-112 L-46,-112 Q22,-112 22,-46 L22,0 L-22,0 L-22,-42 Q-22,-68 -48,-68 L-760,-68 Z" fill="url(#fau)" />
    <rect x={-30} y={-6} width={60} height={14} rx={6} fill="#5d6674" />
    <rect x={-250} y={-150} width={30} height={44} rx={6} fill="url(#fau)" />
    <rect x={-300} y={-166} width={130} height={26} rx={13} fill="url(#fau)" />
  </g>
);

export const S4Pasos: React.FC = () => {
  const {f, g} = useScene('steps');
  const step = f < B[1].from ? 0 : f < B[2].from ? 1 : f < B[3].from ? 2 : f < B[4].from ? 3 : 4;

  // ---- Mate: posición, inclinación y contenido
  const enter = spr(f, 0, {damping: 14, stiffness: 100});
  const toLeft = ip(f, [B[2].from, B[2].from + 18], [0, 1], easeInOut) * ip(f, [B[3].from - 6, B[3].from + 10], [1, 0], easeInOut);
  const mx = 540 - 190 * toLeft;
  const my = 1090 + (1 - enter) * 700;
  const [mouthX, mouthY] = mateMouth(MS, mx, my);

  // paso 1
  const s1 = B[1].from;
  const bowlIn = spr(f, s1 + 4, {damping: 14, stiffness: 120});
  const bowlOut = ip(f, [s1 + 50, s1 + 62], [0, 1], backIn);
  const bowlTilt = ip(f, [s1 + 14, s1 + 24], [0, -62], easeOut) * (1 - ip(f, [s1 + 46, s1 + 54], [0, 1]));
  const yerbaLevel = ip(f, [s1 + 20, s1 + 54], [0, 1], easeOut);
  const pavaIn = spr(f, s1 + 62, {damping: 14, stiffness: 120});
  const pavaOut = ip(f, [B[1].to - 10, B[1].to + 6], [0, 1], backIn);
  const pour = ip(f, [s1 + 72, s1 + 80], [0, 1], easeOut) * ip(f, [B[1].to - 18, B[1].to - 10], [1, 0]);
  const stream = ip(f, [s1 + 76, s1 + 84], [0, 1]);
  const pavaX = 690 + (1 - pavaIn) * 600 + pavaOut * 600;
  const pavaY = 560 - (1 - pavaIn) * 100;

  // paso 3: vaciar
  const s3 = B[3].from;
  const dump = ip(f, [s3 + 4, s3 + 16], [0, 1], easeInOut) * ip(f, [s3 + 34, s3 + 44], [1, 0], easeInOut);
  const emptied = ip(f, [s3 + 12, s3 + 32], [0, 1]);
  const spoonIn = spr(f, s3 + 40, {damping: 15, stiffness: 120});
  const spoonOut = ip(f, [B[3].to - 8, B[3].to + 6], [0, 1], backIn);
  const scrape = f > s3 + 50 && f < B[3].to - 6 ? Math.sin((f - s3 - 50) * 0.55) : 0;

  // paso 4: enjuagar
  const s4 = B[4].from;
  const faucetIn = spr(f, s4 + 2, {damping: 15, stiffness: 120});
  const faucetOut = ip(f, [s4 + 46, s4 + 58], [0, 1], backIn);
  const rinse = ip(f, [s4 + 10, s4 + 16], [0, 1]) * ip(f, [s4 + 40, s4 + 46], [1, 0]);
  const bomb = ip(f, [s4 + 48, s4 + 64], [0, 1], easeOut);
  const ready = spr(f, s4 + 56, {damping: 10, stiffness: 160});

  let fill: MateFill = 'empty';
  let level = 0;
  if (f >= s1 && f < s3 + 32) {
    fill = f > s1 + 80 ? 'wet' : 'yerba';
    level = f < B[2].from ? yerbaLevel : 1 - emptied;
  }

  const tilt = dump * -38;
  const steam = ip(f, [s1 + 84, s1 + 100], [0, 0.6]) * ip(f, [B[2].from + 40, B[2].to - 10], [1, 0]) + ip(f, [s4 + 60, s4 + 76], [0, 0.8]);

  // paso 2: reloj y ciclo día/noche
  const s2 = B[2].from;
  const clockShow = spr(f, s2 + 6, {damping: 12, stiffness: 120}) * (1 - ip(f, [B[2].to - 6, B[2].to + 6], [0, 1], backIn));
  const clockP = ip(f, [s2 + 14, B[2].to - 12], [0, 1], easeInOut);
  const night = f > s2 && f < B[2].to ? Math.sin(clockP * Math.PI * 2) * 0.5 + 0.5 : 0;
  const hours = Math.round(clockP * 24);

  const intro = f < B[1].from + 10;
  const introS = spr(f, 4, {damping: 13, stiffness: 140});
  const introOut = ip(f, [B[1].from - 8, B[1].from + 4], [0, 1], easeInOut);

  // partículas de yerba volcada (paso 3)
  const dumpParts: React.ReactNode[] = [];
  for (let i = 0; i < 60; i++) {
    const t0 = s3 + 8 + random(`dp${i}`) * 22;
    const tt = (f - t0) / 22;
    if (tt < 0 || tt > 1) continue;
    const px = mouthX - 150 - tt * (90 + random(`dx${i}`) * 140);
    const py = mouthY + 20 + tt * tt * 760;
    const sz = 4 + random(`dz${i}`) * 6;
    dumpParts.push(<rect key={i} x={px} y={py} width={sz} height={sz * 0.5} fill={random(`dc${i}`) > 0.5 ? '#5f6a25' : '#8e9a3e'} transform={`rotate(${tt * 500 + i * 30} ${px} ${py})`} />);
  }
  // escamas que salen al raspar
  const flakes: React.ReactNode[] = [];
  for (let i = 0; i < 30; i++) {
    const t0 = s3 + 52 + random(`fk${i}`) * 34;
    const tt = (f - t0) / 18;
    if (tt < 0 || tt > 1) continue;
    const dir = random(`fd${i}`) > 0.5 ? 1 : -1;
    const px = mouthX + dir * (20 + tt * (60 + random(`fv${i}`) * 90));
    const py = mouthY - 10 - tt * 120 + tt * tt * 260;
    flakes.push(<ellipse key={i} cx={px} cy={py} rx={5} ry={3} fill="#e8d6ae" opacity={1 - tt} transform={`rotate(${i * 40 + tt * 300} ${px} ${py})`} />);
  }

  const spoonX = mouthX + 30 + (1 - spoonIn) * 380 + spoonOut * 380 + scrape * 26;
  const spoonY = mouthY + 50 - (1 - spoonIn) * 420 - spoonOut * 420 - Math.abs(scrape) * 18;

  return (
    <AbsoluteFill style={{background: C.navy}}>
      <Layer depth={0.3}>
        <StudioBg light={[540, 980]} warm={0.12} />
        <AbsoluteFill style={{background: '#020814', opacity: night * 0.45}} />
      </Layer>

      {/* pedestal suave */}
      <SvgLayer>
        <ellipse cx={540} cy={1380} rx={420} ry={60} fill="#1c3863" opacity={0.55} />
        <ellipse cx={540} cy={1380} rx={420} ry={60} fill="none" stroke={C.silver} strokeOpacity={0.25} strokeWidth={3} />
      </SvgLayer>

      {/* Reloj (paso 2) */}
      {clockShow > 0.01 && (
        <>
          <SvgLayer>
            <Clock f={f} x={790} y={930} r={170} p={clockP} show={clockShow} />
            {/* sol / luna orbitando */}
            <g opacity={clockShow}>
              <circle cx={790 + Math.cos(clockP * Math.PI * 4 - Math.PI / 2) * 250} cy={930 + Math.sin(clockP * Math.PI * 4 - Math.PI / 2) * 250} r={22} fill={night > 0.5 ? C.silver : '#ffe2ba'} />
            </g>
          </SvgLayer>
          <div
            style={{
              position: 'absolute',
              left: 790,
              top: 1190,
              transform: `translateX(-50%) scale(${clockShow})`,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 96,
              color: C.ice,
              whiteSpace: 'nowrap',
            }}
          >
            {hours} h
          </div>
        </>
      )}

      {/* Mate */}
      <div style={{...mateBox(MS, mx, my), transform: `rotate(${tilt}deg)`, transformOrigin: '30% 70%'}}>
        <Mate size={MS} fill={fill} fillLevel={level} frame={g} steam={steam} bombilla={bomb} />
      </div>

      <SvgLayer>
        <defs>
          <clipPath id="spoonClip">
            <rect x={0} y={0} width={1080} height={mouthY} />
            <ellipse cx={mouthX} cy={mouthY} rx={MOUTH.rx * K} ry={MOUTH.ry * K} />
          </clipPath>
        </defs>
        {/* Paso 1: bowl con yerba usada */}
        {f > s1 - 2 && f < B[1].to && (
          <>
            <YerbaFall frame={f - s1 - 16} x={mouthX + 40} y0={mouthY - 200} y1={mouthY} count={110} spread={90} duration={28} />
            <g transform={`translate(${mouthX + 170 + (1 - bowlIn) * 500 + bowlOut * 500},${mouthY - 220}) rotate(${bowlTilt})`}>
              <path d="M-110,0 Q-100,90 0,96 Q100,90 110,0 Z" fill={C.navy2} stroke={C.silver} strokeWidth={4} />
              <ellipse cx={0} cy={0} rx={110} ry={22} fill="#5f6a25" />
              <ellipse cx={0} cy={0} rx={110} ry={22} fill="none" stroke={C.silver} strokeWidth={4} />
              <path d="M-80,40 Q0,70 80,40" stroke="#ffffff" strokeOpacity={0.15} strokeWidth={6} fill="none" />
            </g>
          </>
        )}
        {f > s1 + 50 && f < B[1].to + 8 && (
          <>
            <WaterStream frame={f} from={[pavaX, pavaY]} to={[mouthX + 10, mouthY]} progress={stream} opacity={pour} thickness={10} />
            <Pava x={pavaX} y={pavaY} angle={-34 * pour} scale={0.78} />
          </>
        )}
        {/* Paso 3 */}
        {dumpParts}
        {f > s3 + 36 && f < B[3].to + 8 && (
          <g clipPath="url(#spoonClip)">
            <Spoon x={spoonX} y={spoonY} angle={30 + scrape * 12} />
          </g>
        )}
        {flakes}
        {/* Paso 4 */}
        {f > s4 - 2 && f < s4 + 64 && (
          <>
            {rinse > 0 && (
              <>
                <rect x={mouthX - 12} y={mouthY - 150} width={24} height={150} rx={12} fill="#cfe2ff" opacity={0.85 * rinse} />
                <rect x={mouthX - 6} y={mouthY - 150} width={6} height={150} fill="#ffffff" opacity={0.8 * rinse} />
                <Splash frame={(f - s4 - 14) % 40} x={mouthX} y={mouthY} count={20} seed={`r${Math.floor((f - s4) / 40)}`} />
              </>
            )}
            <Faucet x={mouthX} y={mouthY - 150} show={faucetIn * (1 - faucetOut)} />
          </>
        )}
        {f > s4 + 50 && (
          <Sparkles frame={f} pts={[[mouthX - 190, mouthY + 60], [mouthX + 200, mouthY + 160], [mouthX - 120, mouthY + 320], [mouthX + 150, mouthY - 60]]} size={30} />
        )}
      </SvgLayer>

      {/* Listo ✓ */}
      {f > s4 + 50 && (
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 1404,
            transform: `translate(-50%,0) scale(${ready})`,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            background: C.ice,
            color: C.navy,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 54,
            padding: '12px 34px 16px 22px',
            borderRadius: 50,
            boxShadow: '0 14px 40px rgba(0,0,0,0.35)',
            whiteSpace: 'nowrap',
          }}
        >
          <svg width={52} height={52} viewBox="0 0 52 52">
            <circle cx={26} cy={26} r={24} fill={C.navy} />
            <path d="M14,27 L23,36 L39,18" stroke={C.ice} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ip(f, [s4 + 58, s4 + 70], [0, 1])} />
          </svg>
          Listo para cebar
        </div>
      )}

      {/* Intro */}
      {intro && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: 1 - introOut, transform: `translateY(${-introOut * 60}px)`}}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 120, color: C.white, letterSpacing: -2, transform: `scale(${introS})`}}>
            Cómo <span style={{color: C.ice}}>curarlo</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'center', gap: 22, marginTop: 26}}>
            {['calabaza', 'madera'].map((c, i) => {
              const s = spr(f, 22 + i * 8, {damping: 12, stiffness: 170});
              return (
                <div key={c} style={{fontFamily: FONT, fontWeight: 700, fontSize: 52, color: C.ice, border: `4px solid ${C.ice}`, borderRadius: 50, padding: '6px 34px 12px', transform: `scale(${s})`}}>
                  {c}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ProgressBar f={f} step={step} />
      {[0, 1, 2, 3].map((i) => (
        <StepHeadline key={i} f={f} i={i} />
      ))}
      <Subtitulo globalFrame={g} />
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};

