import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, FONT} from '../theme';
import {backIn, backOut, easeIn, easeInOut, easeOut, ip, spr, sprSoft} from '../lib/anim';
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

const ice = (t: string) => <span style={{color: C.ice}}>{t}</span>;

/** Títulos de cada paso. `sub` aparece en el frame local del bloque indicado (sincronizado con la voz). */
const STEPS: {n: number; title: React.ReactNode; sub: {at: number; node: React.ReactNode}[]}[] = [
  {
    n: 1,
    title: <>Untá el interior<br />con {ice('manteca')} o {ice('aceite')}</>,
    sub: [
      {at: 80, node: <>dejalo actuar unos minutos</>},
      {at: 124, node: <>y retiralo con {ice('papel de cocina')}</>},
    ],
  },
  {n: 2, title: <>Llenalo con<br />{ice('yerba usada')}</>, sub: [{at: 62, node: <>y agregale agua {ice('tibia')}</>}]},
  {n: 3, title: <>Dejalo reposar<br />{ice('de 12 a 24 horas')}</>, sub: []},
  {n: 4, title: <>Enjuagalo con<br />agua {ice('tibia')}</>, sub: [{at: 76, node: <>y dejalo {ice('secar bien')}</>}]},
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
        right: 70,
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
            fontSize: 64,
            lineHeight: 1.06,
            opacity: ip(s, [0, 0.4], [0, 1]),
            transform: `translateX(${(1 - s) * 60}px)`,
            whiteSpace: 'nowrap',
          }}
        >
          {st.title}
        </div>
        {st.sub.map((sb, k) => (
          <div
            key={k}
            style={{
              fontSize: 46,
              marginTop: k === 0 ? 14 : 4,
              color: C.silver,
              whiteSpace: 'nowrap',
              opacity: ip(f, [b.from + sb.at, b.from + sb.at + 10], [0, 1]),
              transform: `translateX(${ip(f, [b.from + sb.at, b.from + sb.at + 14], [40, 0], easeOut)}px)`,
            }}
          >
            {sb.node}
          </div>
        ))}
      </div>
    </div>
  );
};

/** Reloj analógico: el aro exterior es el día completo y resalta la franja de 12 a 24 h. */
const Clock: React.FC<{x: number; y: number; r: number; p: number; show: number}> = ({x, y, r, p, show}) => {
  const hourA = p * 720; // 24 h = 2 vueltas
  const minA = p * 360 * 24;
  const R = r + 34;
  const pill = (label: string, py: number) => (
    <g transform={`translate(0,${py})`}>
      <rect x={-46} y={-26} width={92} height={52} rx={26} fill={C.ice} />
      <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={38} fill={C.navy}>
        {label}
      </text>
    </g>
  );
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
      {/* aro del día y franja 12–24 h */}
      <circle r={R} fill="none" stroke="rgba(169,204,255,0.16)" strokeWidth={10} />
      <circle r={R} fill="none" stroke={C.ice} strokeOpacity={0.3} strokeWidth={26} pathLength={1} strokeDasharray="0.5 0.5" strokeDashoffset={-0.5} transform="rotate(-90)" />
      <circle r={R} fill="none" stroke={C.ice} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} transform="rotate(-90)" />
      {pill('24', -R)}
      {pill('12', R)}
    </g>
  );
};

/** Cronómetro chico para "unos minutos". */
const Stopwatch: React.FC<{x: number; y: number; p: number; show: number}> = ({x, y, p, show}) => (
  <g transform={`translate(${x},${y}) scale(${show})`} opacity={Math.min(1, show * 2)}>
    <rect x={-16} y={-142} width={32} height={26} rx={6} fill={C.silver} />
    <rect x={-30} y={-156} width={60} height={20} rx={10} fill={C.silver} />
    <circle r={124} fill="#000" opacity={0.25} transform="translate(6,10)" />
    <circle r={124} fill={C.silver} />
    <circle r={110} fill={C.white} />
    <circle r={96} fill="none" stroke="rgba(11,27,51,0.12)" strokeWidth={14} />
    <circle r={96} fill="none" stroke={C.ice} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} transform="rotate(-90)" />
    <path d="M0,0 L0,-78" stroke={C.navy} strokeWidth={8} strokeLinecap="round" transform={`rotate(${p * 360})`} />
    <circle r={11} fill={C.navy} />
  </g>
);

/** Plato con manteca (origen = centro del plato). */
const ButterDish: React.FC<{x: number; y: number; dent: number}> = ({x, y, dent}) => (
  <g transform={`translate(${x},${y})`}>
    <ellipse cx={6} cy={34} rx={150} ry={30} fill="#000" opacity={0.3} />
    <ellipse cx={0} cy={20} rx={146} ry={34} fill="#b9c2ce" />
    <ellipse cx={0} cy={12} rx={146} ry={34} fill={C.white} />
    <ellipse cx={0} cy={12} rx={104} ry={22} fill="#e4e8ee" />
    {/* panecito de manteca */}
    <path d="M-70,8 L-58,-44 L62,-44 L74,8 Z" fill="#f0cf6a" />
    <path d="M-58,-44 L-40,-62 L78,-62 L62,-44 Z" fill="#fbe69c" />
    <path d="M62,-44 L78,-62 L88,-10 L74,8 Z" fill="#d9b24c" />
    <ellipse cx={14} cy={-53} rx={26 * dent} ry={7 * dent} fill="#e0bb55" />
    <path d="M-40,-30 L40,-30" stroke="#fff6cf" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
  </g>
);

/** Pincel de cocina. Origen = punta de las cerdas, apuntando hacia abajo. */
const Brush: React.FC<{x: number; y: number; angle: number; load: number}> = ({x, y, angle, load}) => (
  <g transform={`translate(${x},${y}) rotate(${angle})`}>
    <defs>
      <linearGradient id="brushWood" x1="0" x2="1">
        <stop offset="0" stopColor="#6e3507" />
        <stop offset="0.45" stopColor="#c47a2c" />
        <stop offset="1" stopColor="#713809" />
      </linearGradient>
      <linearGradient id="brushMetal" x1="0" x2="1">
        <stop offset="0" stopColor="#7c8694" />
        <stop offset="0.45" stopColor="#ffffff" />
        <stop offset="1" stopColor="#8a94a2" />
      </linearGradient>
    </defs>
    {/* cerdas */}
    <path d="M-30,-84 L30,-84 L32,-14 Q20,4 0,4 Q-20,4 -32,-14 Z" fill="#efe2c4" />
    {[-20, -10, 0, 10, 20].map((bx) => (
      <path key={bx} d={`M${bx},-82 L${bx * 1.05},-6`} stroke="#c9b48a" strokeWidth={2} opacity={0.7} />
    ))}
    <path d="M-32,-36 L32,-36 L32,-14 Q20,4 0,4 Q-20,4 -32,-14 Z" fill="#f2c94e" opacity={load} />
    {/* virola */}
    <rect x={-36} y={-124} width={72} height={44} rx={6} fill="url(#brushMetal)" />
    <path d="M-36,-110 L36,-110 M-36,-96 L36,-96" stroke="#6b7482" strokeWidth={2} />
    {/* mango */}
    <path d="M-22,-124 C-20,-200 -16,-280 -18,-330 Q0,-350 18,-330 C16,-280 20,-200 22,-124 Z" fill="url(#brushWood)" />
    <circle cy={-318} r={6} fill="#3a1b05" />
  </g>
);

/** Bollo de papel de cocina. Origen = centro. */
const Paper: React.FC<{x: number; y: number; angle: number}> = ({x, y, angle}) => (
  <g transform={`translate(${x},${y}) rotate(${angle})`}>
    <path d="M-92,-10 L-70,-62 L-20,-80 L30,-70 L84,-56 L98,0 L76,48 L20,66 L-40,60 L-86,36 Z" fill="#000" opacity={0.22} transform="translate(8,12)" />
    <path d="M-92,-10 L-70,-62 L-20,-80 L30,-70 L84,-56 L98,0 L76,48 L20,66 L-40,60 L-86,36 Z" fill="#f8f8f4" stroke="#d8dde4" strokeWidth={3} strokeLinejoin="round" />
    <path d="M-70,-62 L-30,-10 L-86,36 M-20,-80 L-30,-10 L20,66 M84,-56 L30,-10 L98,0 M30,-70 L30,-10 L76,48" stroke="#cfd5de" strokeWidth={3} fill="none" />
    <path d="M-30,-10 L30,-10" stroke="#cfd5de" strokeWidth={3} />
    {/* puntitos del gofrado */}
    {[...Array(14)].map((_, i) => (
      <circle key={i} cx={-60 + (i % 5) * 30} cy={-44 + Math.floor(i / 5) * 34} r={2.4} fill="#dfe3ea" />
    ))}
    <path d="M-40,24 Q0,36 40,20" stroke="#e8c35a" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.55} />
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

/** Íconos de las condiciones de secado (24×24 escalados). */
const DryIcon: React.FC<{kind: 'air' | 'drop' | 'sun'; strike: number}> = ({kind, strike}) => (
  <svg width={56} height={56} viewBox="-30 -30 60 60">
    {kind === 'air' && (
      <g stroke={C.navy} strokeWidth={5} fill="none" strokeLinecap="round">
        <path d="M-22,-10 L8,-10 Q18,-10 18,-19 Q18,-26 10,-26" />
        <path d="M-22,2 L16,2 Q26,2 26,11 Q26,18 18,18" />
        <path d="M-22,14 L0,14" />
      </g>
    )}
    {kind === 'drop' && <path d="M0,-24 C10,-10 18,0 18,9 A18,18 0 0 1 -18,9 C-18,0 -10,-10 0,-24 Z" fill={C.navy} />}
    {kind === 'sun' && (
      <g>
        <circle r={10} fill={C.navy} />
        {[...Array(8)].map((_, i) => (
          <line key={i} x1={0} y1={-16} x2={0} y2={-24} stroke={C.navy} strokeWidth={4.5} strokeLinecap="round" transform={`rotate(${i * 45})`} />
        ))}
      </g>
    )}
    {kind !== 'air' && (
      <line x1={-24} y1={-24} x2={24} y2={24} stroke={C.coralDeep} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - strike} />
    )}
  </svg>
);

export const S4Pasos: React.FC = () => {
  const {f, g} = useScene('steps');
  const step = f < B[1].from ? 0 : f < B[2].from ? 1 : f < B[3].from ? 2 : f < B[4].from ? 3 : 4;
  const s1 = B[1].from;
  const s2 = B[2].from;
  const s3 = B[3].from;
  const s4 = B[4].from;

  // ---- Mate: posición
  const enter = spr(f, 0, {damping: 14, stiffness: 100});
  const toLeft = ip(f, [s3, s3 + 18], [0, 1], easeInOut) * ip(f, [s4 - 6, s4 + 10], [1, 0], easeInOut);
  const mx = 540 - 190 * toLeft;
  const my = 1090 + (1 - enter) * 700;
  const [mouthX, mouthY] = mateMouth(MS, mx, my);

  // ---- Paso 1: untar con manteca, esperar, retirar con papel
  const dishIn = spr(f, s1 + 2, {damping: 14, stiffness: 120});
  const dishOut = ip(f, [s1 + 74, s1 + 86], [0, 1], backIn);
  const dishX = 880 + (1 - dishIn) * 500 + dishOut * 500;
  const dishY = 1000;
  // pincel: entra → se carga en el plato → unta el interior → sale
  const bIn = ip(f, [s1 + 6, s1 + 16], [0, 1], easeOut);
  const bDip = ip(f, [s1 + 16, s1 + 20], [0, 1], easeOut) * ip(f, [s1 + 22, s1 + 26], [1, 0], easeIn);
  const bGo = ip(f, [s1 + 26, s1 + 36], [0, 1], easeInOut);
  const bOut = ip(f, [s1 + 76, s1 + 88], [0, 1], easeInOut);
  const smear = f > s1 + 36 && f < s1 + 78 ? Math.sin((f - s1 - 36) * 0.5) : 0;
  const dipX = dishX + 14;
  const dipY = dishY - 60;
  let brushX = 1300 + (dipX - 1300) * bIn;
  let brushY = 640 + (dipY - 640) * bIn + bDip * 16;
  brushX = brushX + (mouthX + 10 - brushX) * bGo + smear * 92;
  brushY = brushY + (mouthY + 26 - brushY) * bGo + Math.abs(smear) * -6;
  brushX += bOut * 700;
  brushY -= bOut * 420;
  const brushLoad = ip(f, [s1 + 18, s1 + 22], [0, 1]) * ip(f, [s1 + 38, s1 + 76], [1, 0.4]);
  const brushAngle = 26 + smear * 10 - bGo * 6;
  // brillo del interior
  const gloss =
    ip(f, [s1 + 36, s1 + 64], [0, 1], easeOut) * ip(f, [s1 + 138, s1 + 166], [1, 0.4], easeInOut) * ip(f, [s2 + 16, s2 + 30], [1, 0]);
  // cronómetro "unos minutos"
  const swShow = spr(f, s1 + 82, {damping: 12, stiffness: 140}) * (1 - ip(f, [s1 + 118, s1 + 128], [0, 1], backIn));
  const swP = ip(f, [s1 + 86, s1 + 116], [0, 1], easeInOut);
  // papel de cocina
  const pIn = ip(f, [s1 + 124, s1 + 136], [0, 1], backOut);
  const pOut = ip(f, [s1 + 166, s1 + 178], [0, 1], easeInOut);
  const wipe = f > s1 + 136 && f < s1 + 168 ? Math.sin((f - s1 - 136) * 0.55) : 0;
  const paperX = mouthX + wipe * 80 - (1 - pIn) * 640 - pOut * 640;
  const paperY = mouthY - 26 - (1 - pIn) * 160 - pOut * 180 + Math.abs(wipe) * 6;

  // ---- Paso 2: yerba usada + agua tibia
  const bowlIn = spr(f, s2 + 2, {damping: 14, stiffness: 120});
  const bowlOut = ip(f, [s2 + 44, s2 + 56], [0, 1], backIn);
  const bowlTilt = ip(f, [s2 + 10, s2 + 20], [0, -62], easeOut) * (1 - ip(f, [s2 + 40, s2 + 48], [0, 1]));
  const yerbaLevel = ip(f, [s2 + 16, s2 + 48], [0, 1], easeOut);
  const pavaIn = spr(f, s2 + 52, {damping: 14, stiffness: 120});
  const pavaOut = ip(f, [B[2].to - 10, B[2].to + 6], [0, 1], backIn);
  const pour = ip(f, [s2 + 60, s2 + 68], [0, 1], easeOut) * ip(f, [B[2].to - 18, B[2].to - 10], [1, 0]);
  const stream = ip(f, [s2 + 64, s2 + 72], [0, 1]);
  const pavaX = 690 + (1 - pavaIn) * 600 + pavaOut * 600;
  const pavaY = 560 - (1 - pavaIn) * 100;

  // ---- Paso 3: reposo 12 a 24 h
  const clockShow = spr(f, s3 + 6, {damping: 12, stiffness: 120}) * (1 - ip(f, [B[3].to - 6, B[3].to + 6], [0, 1], backIn));
  const clockP = ip(f, [s3 + 14, B[3].to - 12], [0, 1], easeInOut);
  const night = f > s3 && f < B[3].to ? Math.sin(clockP * Math.PI * 2) * 0.5 + 0.5 : 0;
  const hours = Math.round(clockP * 24);

  // ---- Paso 4: vaciar, enjuagar con agua tibia y secar
  const dump = ip(f, [s4 + 2, s4 + 14], [0, 1], easeInOut) * ip(f, [s4 + 22, s4 + 32], [1, 0], easeInOut);
  const emptied = ip(f, [s4 + 8, s4 + 24], [0, 1]);
  const faucetIn = spr(f, s4 + 24, {damping: 15, stiffness: 120});
  const faucetOut = ip(f, [s4 + 72, s4 + 82], [0, 1], backIn);
  const rinse = ip(f, [s4 + 30, s4 + 36], [0, 1]) * ip(f, [s4 + 66, s4 + 72], [1, 0]);
  const dryChips: {kind: 'air' | 'drop' | 'sun'; label: string; at: number}[] = [
    {kind: 'air', label: 'lugar seco', at: s4 + 92},
    {kind: 'drop', label: 'sin humedad', at: s4 + 116},
    {kind: 'sun', label: 'sin sol', at: s4 + 140},
  ];

  let fill: MateFill = 'empty';
  let level = 0;
  if (f >= s2 && f < s4 + 24) {
    fill = f > s2 + 68 ? 'wet' : 'yerba';
    level = f < s4 ? yerbaLevel : 1 - emptied;
  }
  const tilt = dump * -38;
  // agua tibia: apenas un hilo de vapor
  const steam = ip(f, [s2 + 72, s2 + 90], [0, 0.28]) * ip(f, [s3 + 30, B[3].to - 10], [1, 0]);

  const intro = f < B[1].from + 10;
  const introS = spr(f, 4, {damping: 13, stiffness: 140});
  const introOut = ip(f, [B[1].from - 8, B[1].from + 4], [0, 1], easeInOut);

  // yerba volcada (paso 4)
  const dumpParts: React.ReactNode[] = [];
  for (let i = 0; i < 60; i++) {
    const t0 = s4 + 6 + random(`dp${i}`) * 22;
    const tt = (f - t0) / 22;
    if (tt < 0 || tt > 1) continue;
    const px = mouthX - 150 - tt * (90 + random(`dx${i}`) * 140);
    const py = mouthY + 20 + tt * tt * 760;
    const sz = 4 + random(`dz${i}`) * 6;
    dumpParts.push(<rect key={i} x={px} y={py} width={sz} height={sz * 0.5} fill={random(`dc${i}`) > 0.5 ? '#5f6a25' : '#8e9a3e'} transform={`rotate(${tt * 500 + i * 30} ${px} ${py})`} />);
  }
  // gotitas que escurren después del enjuague
  const drips: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    const t0 = s4 + 72 + i * 5;
    const tt = (f - t0) / 16;
    if (tt < 0 || tt > 1) continue;
    const dx = mx + (random(`dr${i}`) - 0.5) * 300;
    const dy = my - 140 + tt * tt * 220;
    drips.push(<path key={i} d={`M${dx},${dy - 14} C${dx + 8},${dy - 2} ${dx + 8},${dy + 6} ${dx},${dy + 6} C${dx - 8},${dy + 6} ${dx - 8},${dy - 2} ${dx},${dy - 14} Z`} fill="#cfe2ff" opacity={1 - tt} />);
  }
  // corrientes de aire seco
  const airLines: React.ReactNode[] = [];
  if (f > s4 + 84) {
    for (let i = 0; i < 4; i++) {
      const tt = ((f - s4 - 84 + i * 9) % 36) / 36;
      const ax = 120 + tt * 860;
      const ay = 700 + i * 90;
      airLines.push(
        <path key={i} d={`M${ax - 160},${ay} Q${ax - 80},${ay - 18} ${ax},${ay}`} stroke={C.silver} strokeWidth={5} strokeLinecap="round" fill="none" opacity={Math.sin(tt * Math.PI) * 0.45 * ip(f, [B[4].to - 10, B[4].to], [1, 0])} />,
      );
    }
  }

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

      {/* Paso 3: reloj y ciclo día/noche */}
      {clockShow > 0.01 && (
        <>
          <SvgLayer>
            <Clock x={790} y={930} r={170} p={clockP} show={clockShow} />
            <g opacity={clockShow}>
              <circle cx={790 + Math.cos(clockP * Math.PI * 4 - Math.PI / 2) * 262} cy={930 + Math.sin(clockP * Math.PI * 4 - Math.PI / 2) * 262} r={22} fill={night > 0.5 ? C.silver : '#ffe2ba'} />
            </g>
          </SvgLayer>
          <div
            style={{
              position: 'absolute',
              left: 790,
              top: 1210,
              transform: `translateX(-50%) scale(${clockShow})`,
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: 92,
              color: hours >= 12 ? C.ice : C.white,
              whiteSpace: 'nowrap',
            }}
          >
            {hours} h
          </div>
        </>
      )}

      {/* Mate */}
      <div style={{...mateBox(MS, mx, my), transform: `rotate(${tilt}deg)`, transformOrigin: '30% 70%'}}>
        <Mate size={MS} fill={fill} fillLevel={level} frame={g} steam={steam} gloss={gloss} />
      </div>

      {/* Paso 1: plato con manteca y cronómetro */}
      <SvgLayer>
        {f > s1 - 2 && f < s1 + 92 && <ButterDish x={dishX} y={dishY} dent={ip(f, [s1 + 18, s1 + 24], [0, 1])} />}
        {swShow > 0.01 && <Stopwatch x={905} y={730} p={swP} show={swShow} />}
      </SvgLayer>
      {swShow > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 905,
            top: 884,
            transform: `translateX(-50%) scale(${swShow})`,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 48,
            color: C.ice,
            whiteSpace: 'nowrap',
          }}
        >
          unos minutos
        </div>
      )}

      <SvgLayer>
        <defs>
          <clipPath id="brushClip">
            <rect x={0} y={0} width={1080} height={mouthY} />
            <ellipse cx={mouthX} cy={mouthY} rx={MOUTH.rx * K} ry={MOUTH.ry * K} />
          </clipPath>
        </defs>
        {/* Paso 1: pincel y papel */}
        {f > s1 + 4 && f < s1 + 90 && (
          <g clipPath="url(#brushClip)">
            <Brush x={brushX} y={brushY} angle={brushAngle} load={brushLoad} />
          </g>
        )}
        {f > s1 + 122 && f < s1 + 180 && <Paper x={paperX} y={paperY} angle={-12 + wipe * 14} />}

        {/* Paso 2: bol de yerba usada y pava */}
        {f > s2 - 2 && f < B[2].to && (
          <>
            <YerbaFall frame={f - s2 - 12} x={mouthX + 40} y0={mouthY - 200} y1={mouthY} count={110} spread={90} duration={28} />
            <g transform={`translate(${mouthX + 170 + (1 - bowlIn) * 500 + bowlOut * 500},${mouthY - 220}) rotate(${bowlTilt})`}>
              <path d="M-110,0 Q-100,90 0,96 Q100,90 110,0 Z" fill={C.navy2} stroke={C.silver} strokeWidth={4} />
              <ellipse cx={0} cy={0} rx={110} ry={22} fill="#5f6a25" />
              <ellipse cx={0} cy={0} rx={110} ry={22} fill="none" stroke={C.silver} strokeWidth={4} />
              <path d="M-80,40 Q0,70 80,40" stroke="#ffffff" strokeOpacity={0.15} strokeWidth={6} fill="none" />
            </g>
          </>
        )}
        {f > s2 + 44 && f < B[2].to + 8 && (
          <>
            <WaterStream frame={f} from={[pavaX, pavaY]} to={[mouthX + 10, mouthY]} progress={stream} opacity={pour} thickness={10} />
            <Pava x={pavaX} y={pavaY} angle={-34 * pour} scale={0.78} />
          </>
        )}

        {/* Paso 4 */}
        {dumpParts}
        {f > s4 + 20 && f < s4 + 86 && (
          <>
            {rinse > 0 && (
              <>
                <rect x={mouthX - 12} y={mouthY - 110} width={24} height={110} rx={12} fill="#cfe2ff" opacity={0.85 * rinse} />
                <rect x={mouthX - 6} y={mouthY - 110} width={6} height={110} fill="#ffffff" opacity={0.8 * rinse} />
                <Splash frame={(f - s4 - 34) % 40} x={mouthX} y={mouthY} count={20} seed={`r${Math.floor((f - s4) / 40)}`} />
              </>
            )}
            <Faucet x={mouthX} y={mouthY - 110} show={faucetIn * (1 - faucetOut)} />
          </>
        )}
        {drips}
        {airLines}
        {f > s4 + 140 && (
          <Sparkles frame={f} pts={[[mouthX - 190, mouthY + 60], [mouthX + 200, mouthY + 160], [mouthX - 120, mouthY + 300], [mouthX + 150, mouthY - 60]]} size={30} />
        )}
      </SvgLayer>

      {/* Condiciones de secado */}
      {f > s4 + 88 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 20}}>
          {dryChips.map((c) => {
            const s = spr(f, c.at, {damping: 11, stiffness: 170});
            return (
              <div
                key={c.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  background: C.ice,
                  color: C.navy,
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: 42,
                  padding: '8px 26px 12px 14px',
                  borderRadius: 50,
                  boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
                  whiteSpace: 'nowrap',
                  transform: `scale(${s})`,
                  opacity: Math.min(1, s * 2),
                }}
              >
                <DryIcon kind={c.kind} strike={ip(f, [c.at + 6, c.at + 14], [0, 1])} />
                {c.label}
              </div>
            );
          })}
        </div>
      )}

      {/* Intro */}
      {intro && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: 1 - introOut, transform: `translateY(${-introOut * 60}px)`}}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 120, color: C.white, letterSpacing: -2, transform: `scale(${introS})`}}>
            Cómo <span style={{color: C.ice}}>curarlo</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'center', gap: 22, marginTop: 26}}>
            {['mate de algarrobo'].map((c, i) => {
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

