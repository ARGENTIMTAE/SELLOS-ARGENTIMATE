import React from 'react';
import {random} from 'remotion';
import {C, P, rough, ellipsePts, rotP, jit, iv, STEP} from './lib';

// Personajes de papel recortado (busto). Origen local = abajo al centro; la cabeza queda en y≈-410.
export type Mood = 'normal' | 'feliz' | 'sorpresa' | 'puaj' | 'serio' | 'guino';
export type Arm = {a?: number; to?: P; hand?: 'open' | 'point' | 'thumb'};
export type Who = 'pibe' | 'abuela';

const stepN = (f: number) => Math.floor(f / STEP + 1e-6);

const TORSO: P[] = [[-212, 320], [-205, 0], [-198, -150], [-182, -228], [-142, -262], [-60, -276], [60, -276], [142, -262], [182, -228], [198, -150], [205, 0], [212, 320]];
const TORSO_D = rough(TORSO, 'torso', 3);
const NECK_D = rough([[-34, -330], [34, -330], [36, -262], [-36, -262]], 'neck', 1.5);
const HEAD_D = rough(ellipsePts(0, -410, 100, 118, 30), 'head', 2);
const EAR_L = rough(ellipsePts(-100, -405, 18, 27, 10), 'earl', 1.5);
const EAR_R = rough(ellipsePts(100, -405, 18, 27, 10), 'earr', 1.5);

const hairPibe = (() => {
  const out: P[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI;
    const r = i % 2 === 0 ? 1.1 : 1;
    out.push([Math.cos(a) * 114 * r, -418 + Math.sin(a) * 134 * r]);
  }
  out.push([104, -405], [96, -440], [60, -458], [22, -442], [-18, -466], [-58, -448], [-96, -440], [-104, -405]);
  return rough(out, 'hairp', 3);
})();
const hairAbuela = (() => {
  const out: P[] = [];
  const n = 22;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * 0.88 + (i / n) * Math.PI * 1.24;
    out.push([Math.cos(a) * 122, -414 + Math.sin(a) * 138]);
  }
  out.push([108, -380], [96, -446], [40, -470], [-40, -470], [-96, -446], [-108, -380]);
  return rough(out, 'haira', 2.5);
})();
const BUN = rough(ellipsePts(0, -560, 48, 40, 16), 'bun', 2.5);
const BLOUSE = rough([[-58, -276], [58, -276], [48, 320], [-48, 320]], 'blouse', 2);

const Face: React.FC<{who: Who; mood: Mood; open: boolean; blink: boolean}> = ({who, mood, open, blink}) => {
  const k = {stroke: C.tinta, strokeLinecap: 'round' as const, fill: 'none'};
  const eyes = () => {
    if (mood === 'feliz') return [-40, 40].map((x) => <path key={x} d={`M${x - 16} -404 Q${x} -424 ${x + 16} -404`} {...k} strokeWidth={6} />);
    if (mood === 'puaj') return [-40, 40].map((x) => <path key={x} d={`M${x - 15} -420 L${x + (x < 0 ? 12 : -12)} -408 L${x - 15} -396`} {...k} strokeWidth={6} transform={x > 0 ? `scale(-1 1) translate(${-2 * x} 0)` : undefined} />);
    if (mood === 'guino')
      return [<circle key="l" cx={-40} cy={-410} r={10} fill={C.tinta} />, <path key="r" d="M24 -408 L56 -408" {...k} strokeWidth={6} />];
    if (blink) return [-40, 40].map((x) => <path key={x} d={`M${x - 13} -410 L${x + 13} -410`} {...k} strokeWidth={6} />);
    if (mood === 'sorpresa')
      return [-40, 40].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-412} r={17} fill={C.crema} stroke={C.tinta} strokeWidth={4} />
          <circle cx={x} cy={-412} r={8} fill={C.tinta} />
        </g>
      ));
    return [-40, 40].map((x) => <circle key={x} cx={x} cy={-410} r={10} fill={C.tinta} />);
  };
  const brows = () => {
    const y = mood === 'sorpresa' ? -458 : -446;
    if (mood === 'serio') return [<path key="l" d="M-60 -450 L-22 -440" {...k} strokeWidth={7} />, <path key="r" d="M60 -450 L22 -440" {...k} strokeWidth={7} />];
    if (mood === 'puaj') return [<path key="l" d="M-60 -438 L-22 -450" {...k} strokeWidth={7} />, <path key="r" d="M60 -438 L22 -450" {...k} strokeWidth={7} />];
    return [<path key="l" d={`M-58 ${y} Q-40 ${y - 8} -22 ${y}`} {...k} strokeWidth={6} />, <path key="r" d={`M22 ${y} Q40 ${y - 8} 58 ${y}`} {...k} strokeWidth={6} />];
  };
  const mouth = () => {
    if (mood === 'puaj')
      return (
        <g>
          <path d="M-36 -348 Q-24 -360 -12 -348 Q0 -336 12 -348 Q24 -360 36 -348" {...k} strokeWidth={6} />
          <path d={rough([[-6, -346], [22, -346], [24, -318], [10, -306], [-4, -318]], 'tongue', 1.5)} fill={C.rojo} stroke={C.tinta} strokeWidth={3} />
        </g>
      );
    if (open) {
      const big = mood === 'sorpresa';
      return (
        <g>
          <path d={rough(ellipsePts(0, -346, big ? 18 : 30, big ? 22 : 20, 12), 'mo' + (big ? 1 : 0), 1.5)} fill={C.tinta} />
          {!big && <path d="M-14 -334 Q0 -344 14 -334 L10 -330 L-10 -330 Z" fill={C.rojo} />}
        </g>
      );
    }
    if (mood === 'sorpresa') return <circle cx={0} cy={-346} r={11} fill={C.tinta} />;
    if (mood === 'serio') return <path d="M-28 -344 L28 -346" {...k} strokeWidth={6} />;
    const w = mood === 'feliz' || mood === 'guino' ? 38 : 28;
    return <path d={`M${-w} -352 Q0 ${mood === 'feliz' || mood === 'guino' ? -322 : -334} ${w} -352`} {...k} strokeWidth={6} />;
  };
  return (
    <g>
      {eyes()}
      {brows()}
      {mouth()}
      {who === 'abuela' && (
        <g {...k} strokeWidth={5}>
          <circle cx={-40} cy={-410} r={29} />
          <circle cx={40} cy={-410} r={29} />
          <path d="M-11 -412 Q0 -420 11 -412 M-69 -414 L-98 -420 M69 -414 L98 -420" />
        </g>
      )}
    </g>
  );
};

export type PersonProps = {
  id: string;
  who: Who;
  f: number;
  x: number;
  y: number;
  scale?: number;
  mood?: Mood;
  talk?: boolean;
  sip?: boolean; // boca cerrada en la bombilla
  mouth?: number; // amplitud de la voz grabada (0..1); -1 = callado
  left?: Arm; // brazo izquierdo de la pantalla
  right?: Arm;
  part?: 'body' | 'arms' | 'all';
  enterT0?: number;
  from?: 'left' | 'right';
};

const SHOULDER: Record<'l' | 'r', P> = {l: [-165, -232], r: [165, -232]};

const ArmEl: React.FC<{side: 'l' | 'r'; arm: Arm; color: string; f: number}> = ({side, arm, color, f}) => {
  const s = SHOULDER[side];
  let hand: P;
  if (arm.to) hand = arm.to;
  else {
    const base = side === 'l' ? 8 : -8;
    const d = rotP([0, 240], base + (arm.a ?? 0) * (side === 'l' ? 1 : -1));
    hand = [s[0] + d[0], s[1] + d[1]];
  }
  const dir = Math.atan2(hand[1] - s[1], hand[0] - s[0]);
  const ux = Math.cos(dir);
  const uy = Math.sin(dir);
  const wig = (random(`hw${side}${stepN(f)}`) - 0.5) * 6;
  const kind = arm.hand ?? 'open';
  return (
    <g>
      <line x1={s[0]} y1={s[1]} x2={hand[0]} y2={hand[1]} stroke={C.crema} strokeWidth={70} strokeLinecap="round" />
      <line x1={s[0]} y1={s[1]} x2={hand[0]} y2={hand[1]} stroke={color} strokeWidth={54} strokeLinecap="round" />
      <line x1={s[0] + ux * 30} y1={s[1] + uy * 30} x2={hand[0] - ux * 40} y2={hand[1] - uy * 40} stroke={C.tinta} strokeWidth={3} opacity={0.35} />
      {kind === 'point' && (
        <line x1={hand[0]} y1={hand[1]} x2={hand[0] + ux * 72} y2={hand[1] + uy * 72 + wig} stroke={C.tinta} strokeWidth={30} strokeLinecap="round" />
      )}
      {kind === 'point' && (
        <line x1={hand[0]} y1={hand[1]} x2={hand[0] + ux * 70} y2={hand[1] + uy * 70 + wig} stroke={C.crema} strokeWidth={23} strokeLinecap="round" />
      )}
      {kind === 'thumb' && <line x1={hand[0]} y1={hand[1]} x2={hand[0] + wig} y2={hand[1] - 70} stroke={C.tinta} strokeWidth={31} strokeLinecap="round" />}
      {kind === 'thumb' && <line x1={hand[0]} y1={hand[1]} x2={hand[0] + wig} y2={hand[1] - 68} stroke={C.crema} strokeWidth={24} strokeLinecap="round" />}
      <path d={rough(ellipsePts(hand[0], hand[1], 36, 33, 12), `hand${side}`, 2.5)} fill={C.crema} stroke={C.tinta} strokeWidth={3.5} />
    </g>
  );
};

export const Person: React.FC<PersonProps> = (p) => {
  const {id, who, f, scale = 1, mood = 'normal', talk, sip, mouth, left = {a: 0}, right = {a: 0}, part = 'all', enterT0, from = 'left'} = p;
  if (enterT0 !== undefined && f < enterT0) return null;
  const k = stepN(f);
  const j = jit(id, f);
  const slide = enterT0 === undefined ? 0 : 1 - iv(f, enterT0, enterT0 + 7.5, 0, 1);
  const x = p.x + (from === 'left' ? -1 : 1) * 700 * slide + j.x;
  const y = p.y + j.y;
  const speaking = mouth !== undefined ? mouth > 0.12 : !!talk;
  const open = mouth !== undefined ? !sip && mouth > 0.12 : !!talk && !sip && random(`${id}mouth${k}`) > 0.38;
  const blink = random(`${id}blink${k}`) < 0.07;
  const bob = speaking ? (random(`${id}bob${k}`) - 0.5) * 6 : 0;
  const shirt = who === 'pibe' ? C.rojo : C.verde;
  const showBody = part !== 'arms';
  const showArms = part !== 'body';
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${j.r})`}>
      {showBody && (
        <g filter="url(#sh-flat)">
          <path d={TORSO_D} fill={C.crema} stroke={C.crema} strokeWidth={18} strokeLinejoin="round" />
          <path d={TORSO_D} fill={shirt} stroke={C.tinta} strokeWidth={3} />
          {who === 'abuela' && (
            <g>
              <path d={BLOUSE} fill={C.crema} stroke={C.tinta} strokeWidth={2.5} />
              {[-200, -140, -80].map((by) => (
                <circle key={by} cx={0} cy={by} r={8} fill={C.tinta} />
              ))}
              <path d="M-150 -120 L-60 -120 M60 -120 L150 -120" stroke={C.crema} strokeWidth={3} strokeDasharray="10 8" />
            </g>
          )}
          <g transform={`rotate(${bob} 0 -300)`}>
            <path d={NECK_D} fill={C.crema} stroke={C.tinta} strokeWidth={3} />
            {who === 'pibe' && <path d={rough([[-56, -276], [56, -276], [0, -214]], 'vcol', 2)} fill={C.crema} stroke={C.tinta} strokeWidth={3} />}
            {who === 'abuela' && <path d={BUN} fill={C.acero} stroke={C.tinta} strokeWidth={3} />}
            <path d={EAR_L} fill={C.crema} stroke={C.tinta} strokeWidth={3} />
            <path d={EAR_R} fill={C.crema} stroke={C.tinta} strokeWidth={3} />
            {who === 'abuela' && <path d={hairAbuela} fill={C.acero} stroke={C.tinta} strokeWidth={3} />}
            <path d={HEAD_D} fill={C.crema} stroke={C.tinta} strokeWidth={4} />
            {who === 'pibe' && <path d={hairPibe} fill={C.tinta} />}
            {who === 'abuela' && <path d="M-96 -446 Q-40 -486 0 -470 Q40 -486 96 -446 L100 -470 Q0 -540 -100 -470 Z" fill={C.acero} stroke={C.tinta} strokeWidth={3} />}
            <Face who={who} mood={mood} open={open} blink={blink} />
          </g>
        </g>
      )}
      {showArms && (
        <g filter="url(#sh-small)">
          <ArmEl side="l" arm={left} color={shirt} f={f} />
          <ArmEl side="r" arm={right} color={shirt} f={f} />
        </g>
      )}
    </g>
  );
};

// convierte un punto del mundo a coordenadas locales de una persona
export const toLocal = (pt: P, x: number, y: number, scale = 1): P => [(pt[0] - x) / scale, (pt[1] - y) / scale];

// Globito de diálogo con texto corto
export const Globo: React.FC<{f: number; t0: number; t1?: number; x: number; y: number; text: string; tail: P; size?: number}> = ({f, t0, t1, x, y, text, tail, size = 64}) => {
  if (f < t0 || (t1 !== undefined && f >= t1)) return null;
  const kk = Math.floor((f - t0) / STEP + 1e-6);
  const s = kk === 0 ? 1.3 : kk === 1 ? 0.95 : 1;
  const j = jit('globo' + text, f);
  const w = text.length * size * 0.5 + 60;
  const h = size * 1.6;
  const body = rough(ellipsePts(0, 0, w / 2, h / 2, 26), 'gl' + text, 3);
  const tl: P = [tail[0] - x, tail[1] - y];
  const tailD = rough([[-22, h * 0.3], [tl[0], tl[1]], [24, h * 0.32]], 'glt' + text, 2);
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${j.r * 2})`}>
      <g transform={`scale(${s})`}>
        <path d={tailD} fill={C.crema} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
        <path d={body} fill={C.crema} stroke={C.tinta} strokeWidth={5} />
        <path d={rough(ellipsePts(0, 0, w / 2 - 4, h / 2 - 4, 26), 'glb' + text, 2)} fill={C.crema} />
        <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Anton" fontSize={size} fill={C.tinta}>
          {text}
        </text>
      </g>
    </g>
  );
};
