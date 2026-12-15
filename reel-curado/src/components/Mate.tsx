import React, {useId} from 'react';
import {random} from 'remotion';
import {Steam} from './Particles';

/**
 * Mate de algarrobo torneado color miel, con barniz, virola recta de acero con guarda escalonada
 * cincelada y bombilla plateada (según la foto de producto enviada por la marca).
 * Es el MISMO dibujo en todas las escenas (solo cambian estados: rajadura, contenido, vapor).
 * viewBox: x 0..400, y -260..540 (proporción 1:2). `size` = ancho en px.
 */
export type MateFill = 'empty' | 'yerba' | 'wet' | 'cebado';

export type MateProps = {
  size?: number;
  crack?: number; // 0..1 avance de la rajadura
  crackGlow?: number; // 0..1 brillo coral
  fill?: MateFill;
  fillLevel?: number; // 0..1
  bombilla?: number; // 0..1 inserción (0 = sin bombilla)
  steam?: number; // 0..1 intensidad de vapor
  frame?: number; // para vapor y brillos
  shine?: number; // 0..1 barrido de brillo en virola
  lite?: boolean; // versión liviana (estanterías)
  gloss?: number; // 0..1 interior untado con manteca/aceite
  style?: React.CSSProperties;
};

/** Boca del mate (elipse interior), en coords del viewBox */
export const MOUTH = {cx: 200, cy: 70, rx: 132, ry: 23};

// Rajadura (en coords del mate): nace bajo la virola y baja por la panza
const CRACK_MAIN = 'M236,196 L244,218 L234,240 L250,262 L243,288 L258,312 L250,336 L262,360 L254,384';
const CRACK_B1 = 'M246,268 L226,282 L218,304 L206,314';
const CRACK_B2 = 'M255,320 L278,330 L288,346';
const CRACK_B3 = 'M240,228 L258,234';

// Cuerpo: panza redonda bajo la virola, cintura y pie torneado
const BODY =
  'M52,172 C36,196 30,232 38,264 C48,304 76,344 100,372 C106,380 104,388 102,396 C99,420 95,444 93,458 A107,16 0 0 0 307,458 C305,444 301,420 298,396 C296,388 294,380 300,372 C324,344 352,304 362,264 C370,232 364,196 348,172 Z';

/** semiancho del cuerpo según altura (para dibujar la veta siguiendo la forma) */
const HALF: [number, number][] = [
  [176, 150], [220, 160], [264, 161], [304, 146], [340, 120], [374, 98], [400, 98], [430, 103], [456, 106],
];

/** Guarda escalonada (cruz con escalones) en coords unitarias u 0..1, v -1..1 */
const MOTIF: [number, number][] = [
  [0.38, -0.85], [0.62, -0.85], [0.62, -0.5], [0.8, -0.5], [0.8, -0.15], [0.96, -0.15], [0.96, 0.15], [0.8, 0.15],
  [0.8, 0.5], [0.62, 0.5], [0.62, 0.85], [0.38, 0.85], [0.38, 0.5], [0.2, 0.5], [0.2, 0.15], [0.04, 0.15],
  [0.04, -0.15], [0.2, -0.15], [0.2, -0.5], [0.38, -0.5],
];
const INNER: [number, number][] = [[0.42, -0.28], [0.58, -0.28], [0.58, 0.28], [0.42, 0.28]];

export const Mate: React.FC<MateProps> = ({
  size = 400,
  crack = 0,
  crackGlow = 0,
  fill = 'empty',
  fillLevel = 0,
  bombilla = 0,
  steam = 0,
  frame = 0,
  shine = -1,
  lite = false,
  gloss = 0,
  style,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const g = (n: string) => `${n}${id}`;
  const u = (n: string) => `url(#${n}${id})`;

  // Guarda cincelada proyectada sobre el cilindro de la virola
  const engr: React.ReactNode[] = [];
  const N = 11;
  const R = 150;
  const proj = (a0: number, a1: number, uu: number, v: number, yc: number, h: number) => {
    const a = a0 + uu * (a1 - a0);
    return [200 + R * Math.sin(a), yc + 26 * Math.cos(a) + v * h] as const;
  };
  for (let i = 0; i < N; i++) {
    const a0 = -Math.PI / 2 + (i / N) * Math.PI;
    const a1 = -Math.PI / 2 + ((i + 1) / N) * Math.PI;
    const vis = Math.cos((a0 + a1) / 2);
    const pts = (arr: [number, number][], dy = 0) =>
      arr.map(([uu, v]) => proj(a0, a1, uu, v, 128 + dy, 33)).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    engr.push(
      <g key={i} opacity={0.3 + 0.7 * vis}>
        <polygon points={pts(MOTIF, 1.6)} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={1.3} />
        <polygon points={pts(MOTIF)} fill="#8d96a3" fillOpacity={0.35} stroke="#4b5360" strokeWidth={2.4} strokeLinejoin="miter" />
        <polygon points={pts(INNER)} fill="#4b5360" opacity={0.75} />
      </g>,
    );
  }

  // Veta de la madera siguiendo el contorno
  const grain: React.ReactNode[] = [];
  if (!lite) {
    for (let k = -5; k <= 5; k++) {
      const t = k / 5.6 + (random(`go${k}`) - 0.5) * 0.08;
      const wav = random(`gw${k}`) * 3 + 1.2;
      const d = HALF.map(([y, hw], j) => `${j ? 'L' : 'M'}${(200 + t * hw + Math.sin(j * 1.7 + k) * wav).toFixed(1)},${y}`).join(' ');
      grain.push(
        <path key={k} d={d} stroke={k % 2 ? '#7a3f12' : '#f2bd72'} strokeOpacity={k % 2 ? 0.2 : 0.12} strokeWidth={k % 3 === 0 ? 2.6 : 1.4} fill="none" strokeLinejoin="round" />,
      );
    }
  }

  // Granos de yerba
  const grains: React.ReactNode[] = [];
  if (fill !== 'empty' && fillLevel > 0 && !lite) {
    for (let i = 0; i < 80; i++) {
      const r = random(`yg${i}`);
      const a = random(`ya${i}`) * Math.PI * 2;
      const x = 200 + Math.cos(a) * 122 * Math.sqrt(r);
      const y = MOUTH.cy + Math.sin(a) * 20 * Math.sqrt(r) - 4;
      grains.push(
        <rect
          key={i}
          x={x}
          y={y}
          width={2 + random(`yw${i}`) * 4}
          height={1.4 + random(`yh${i}`) * 2}
          rx={0.8}
          fill={random(`yc${i}`) > 0.6 ? '#c7cf86' : random(`yc2${i}`) > 0.5 ? '#4f5c22' : '#8b9748'}
          transform={`rotate(${random(`yr${i}`) * 180} ${x} ${y})`}
          opacity={0.85}
        />,
      );
    }
  }

  const wet = fill === 'wet' || fill === 'cebado';
  const crackOn = crack > 0.001;
  const crackP = (i: number) => Math.max(0, Math.min(1, crack * (i === 0 ? 1 : 1.4) - (i === 0 ? 0 : 0.3)));
  const VIROLA = 'M50,72 A150,28 0 0 0 350,72 L350,172 A150,28 0 0 1 50,172 Z';

  return (
    <svg width={size} height={size * 2} viewBox="0 -260 400 800" style={{overflow: 'visible', ...style}}>
      <defs>
        <linearGradient id={g('wood')} x1="0" x2="1">
          <stop offset="0" stopColor="#6e3206" />
          <stop offset="0.14" stopColor="#bf6612" />
          <stop offset="0.32" stopColor="#f0a443" />
          <stop offset="0.5" stopColor="#e08a2a" />
          <stop offset="0.78" stopColor="#bd6716" />
          <stop offset="1" stopColor="#6a3005" />
        </linearGradient>
        <linearGradient id={g('woodV')} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.3" />
          <stop offset="0.12" stopColor="#000" stopOpacity="0" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="0.72" stopColor="#000" stopOpacity="0.2" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id={g('rim')} x1="0" x2="1">
          <stop offset="0.78" stopColor="#A9CCFF" stopOpacity="0" />
          <stop offset="1" stopColor="#A9CCFF" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={g('steel')} x1="0" x2="1">
          <stop offset="0" stopColor="#6f7886" />
          <stop offset="0.14" stopColor="#aab2bd" />
          <stop offset="0.3" stopColor="#e9edf2" />
          <stop offset="0.45" stopColor="#c2c9d3" />
          <stop offset="0.62" stopColor="#959eab" />
          <stop offset="0.8" stopColor="#d3d9e1" />
          <stop offset="1" stopColor="#6a7380" />
        </linearGradient>
        <linearGradient id={g('lip')} x1="0" x2="1" y1="0" y2="0.4">
          <stop offset="0" stopColor="#9ea7b4" />
          <stop offset="0.35" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#c9d1dc" />
          <stop offset="1" stopColor="#7c8594" />
        </linearGradient>
        <linearGradient id={g('inwall')} x1="0" x2="1">
          <stop offset="0" stopColor="#5f6875" />
          <stop offset="0.5" stopColor="#c3cad3" />
          <stop offset="1" stopColor="#6b7481" />
        </linearGradient>
        <radialGradient id={g('inside')} cx="0.5" cy="0.9" r="0.85">
          <stop offset="0" stopColor="#9a6430" />
          <stop offset="0.6" stopColor="#5e3816" />
          <stop offset="1" stopColor="#2a180a" />
        </radialGradient>
        <radialGradient id={g('yerba')} cx="0.45" cy="0.6" r="0.7">
          <stop offset="0" stopColor={wet ? '#8e9a3e' : '#a7b260'} />
          <stop offset="0.7" stopColor={wet ? '#5f6a25' : '#7d8a3d'} />
          <stop offset="1" stopColor="#3b4417" />
        </radialGradient>
        <linearGradient id={g('bomb')} x1="0" x2="1">
          <stop offset="0" stopColor="#7b8594" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#8f99a7" />
        </linearGradient>
        <linearGradient id={g('shine')} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={g('bodyClip')}>
          <path d={BODY} />
        </clipPath>
        <clipPath id={g('virClip')}>
          <path d={VIROLA} />
        </clipPath>
        <clipPath id={g('mouthClip')}>
          <ellipse cx={MOUTH.cx} cy={MOUTH.cy} rx={MOUTH.rx} ry={MOUTH.ry} />
        </clipPath>
        <clipPath id={g('bombClip')}>
          <rect x="-200" y="-400" width="800" height={400 + MOUTH.cy} />
          <ellipse cx={MOUTH.cx} cy={MOUTH.cy} rx={MOUTH.rx} ry={MOUTH.ry} />
        </clipPath>
        {!lite && (
          <>
            <filter id={g('grain')} x="0" y="0" width="1" height="1">
              <feTurbulence type="fractalNoise" baseFrequency="0.05 0.9" numOctaves="2" seed="11" />
              <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.15  0 0 0 0 0.03  0 0 0 0.9 -0.25" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
            <filter id={g('blur4')} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <filter id={g('blur6')} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <filter id={g('blur12')} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
            <filter id={g('brushed')} x="0" y="0" width="1" height="1">
              <feTurbulence type="fractalNoise" baseFrequency="0.9 0.012" numOctaves="2" seed="3" />
              <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 -0.1" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
          </>
        )}
      </defs>

      {/* Sombra de contacto */}
      <ellipse cx="200" cy="466" rx="150" ry="18" fill="#000" opacity={0.35} filter={lite ? undefined : u('blur12')} />
      <ellipse cx="200" cy="462" rx="112" ry="9" fill="#000" opacity={0.55} filter={lite ? undefined : u('blur6')} />

      {/* Cuerpo de madera */}
      <path d={BODY} fill={u('wood')} />
      <g clipPath={u('bodyClip')}>
        {!lite && <rect x="0" y="160" width="400" height="310" filter={u('grain')} opacity={0.35} />}
        {grain}
        {/* nudo de la madera */}
        <ellipse cx="166" cy="306" rx="7" ry="16" fill="none" stroke="#6e3810" strokeOpacity={0.35} strokeWidth={2} />
        <ellipse cx="166" cy="306" rx="3" ry="8" fill="#6e3810" opacity={0.3} />
        <path d={BODY} fill={u('woodV')} />
        {/* línea del torneado entre panza y pie */}
        <path d="M102,394 Q200,412 298,394" stroke="#5a2e0c" strokeWidth={3} fill="none" opacity={0.45} />
        <path d="M102,398 Q200,416 298,398" stroke="#f0b56a" strokeWidth={1.5} fill="none" opacity={0.3} />
        {/* barniz: brillo especular de la luz principal y reflejo frío a la derecha */}
        <ellipse cx="122" cy="262" rx="22" ry="62" fill="#fff4e0" opacity={0.42} filter={lite ? undefined : u('blur12')} />
        <path d="M112,222 C102,250 104,288 116,312" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.55} filter={lite ? undefined : u('blur4')} />
        <ellipse cx="124" cy="432" rx="8" ry="16" fill="#fff4e0" opacity={0.35} filter={lite ? undefined : u('blur4')} />
        <path d={BODY} fill={u('rim')} />
        {/* oclusión bajo la virola */}
        <rect x="0" y="166" width="400" height="44" fill="#000" opacity={0.4} filter={lite ? undefined : u('blur6')} />

        {/* Rajadura */}
        {crackOn && (
          <g>
            <g filter={lite ? undefined : u('blur6')} opacity={crackGlow}>
              {[CRACK_MAIN, CRACK_B1, CRACK_B2, CRACK_B3].map((d, i) => (
                <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crackP(i)} stroke="#FF6B5E" strokeWidth={14} fill="none" strokeLinejoin="round" />
              ))}
            </g>
            {[CRACK_MAIN, CRACK_B1, CRACK_B2, CRACK_B3].map((d, i) => (
              <g key={i}>
                <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crackP(i)} stroke="#f3c98a" strokeWidth={i === 0 ? 7 : 4} fill="none" strokeLinejoin="round" />
                <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crackP(i)} stroke="#1a0d05" strokeWidth={i === 0 ? 4 : 2.2} fill="none" strokeLinejoin="round" transform="translate(1.5,0)" />
                <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - crackP(i)} stroke="#FF8A7E" strokeWidth={1.2} fill="none" opacity={crackGlow} transform="translate(-1.5,0)" />
              </g>
            ))}
          </g>
        )}
      </g>

      {/* Virola de acero */}
      <path d={VIROLA} fill={u('steel')} />
      <g clipPath={u('virClip')}>
        {!lite && <rect x="40" y="40" width="320" height="200" filter={u('brushed')} opacity={0.35} />}
        {!lite && engr}
        <path d="M50,92 A150,28 0 0 0 350,92" stroke="#5a6371" strokeWidth={1.6} fill="none" opacity={0.6} />
        <path d="M50,164 A150,28 0 0 0 350,164" stroke="#5a6371" strokeWidth={1.6} fill="none" opacity={0.6} />
        {shine >= 0 && shine <= 1 && (
          <rect x={-120 + shine * 520} y="40" width="70" height="200" fill={u('shine')} transform="skewX(-20)" />
        )}
      </g>
      <path d="M50,172 A150,28 0 0 0 350,172" stroke="#3b4350" strokeWidth={2} fill="none" />

      {/* Labio superior fino */}
      <path
        d="M50,70 A150,28 0 1 0 350,70 A150,28 0 1 0 50,70 Z M68,70 A132,23 0 1 1 332,70 A132,23 0 1 1 68,70 Z"
        fill={u('lip')}
        fillRule="evenodd"
      />

      {/* Interior: pared de acero atrás y fondo oscuro */}
      <ellipse cx={MOUTH.cx} cy={MOUTH.cy} rx={MOUTH.rx} ry={MOUTH.ry} fill={u('inwall')} />
      <g clipPath={u('mouthClip')}>
        <ellipse cx="200" cy={MOUTH.cy + 12} rx="128" ry="20" fill={u('inside')} />
        {gloss > 0 && (
          <g opacity={gloss}>
            <ellipse cx="200" cy={MOUTH.cy + 10} rx="126" ry="19" fill="#e8b34a" opacity={0.55} />
            <ellipse cx="168" cy={MOUTH.cy + 4} rx="60" ry="7" fill="#fff1c2" opacity={0.7} filter={lite ? undefined : u('blur4')} />
            <path d="M96,78 Q200,96 304,78" stroke="#ffe39a" strokeWidth={3} fill="none" opacity={0.8} />
          </g>
        )}
        {crackOn && (
          <path d="M238,62 L242,72 L236,82 L244,94" stroke="#1a0d05" strokeWidth={2.2} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, crack * 1.6)} />
        )}
        {fill !== 'empty' && fillLevel > 0 && (
          <g opacity={Math.min(1, fillLevel * 1.5)}>
            <ellipse cx="200" cy={90 - fillLevel * 18} rx="138" ry="28" fill={u('yerba')} />
            {grains}
            {wet && <ellipse cx="172" cy={68 - fillLevel * 6} rx="42" ry="6" fill="#ffffff" opacity={0.25} />}
          </g>
        )}
      </g>

      {/* Bombilla */}
      {bombilla > 0 && (
        <g clipPath={u('bombClip')} opacity={Math.min(1, bombilla * 3)}>
          <g transform={`translate(${(1 - bombilla) * 60}, ${(1 - bombilla) * -160})`}>
            <path d="M226,96 L274,-150 Q280,-176 300,-186 L318,-194" stroke="#59636f" strokeWidth={15} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M226,96 L274,-150 Q280,-176 300,-186 L318,-194" stroke={u('bomb')} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M231,80 L270,-140" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={0.85} />
            <rect x="303" y="-202" width="28" height="12" rx="6" fill="#d7dde6" transform="rotate(-24 317 -196)" />
            <rect x="256" y="-92" width="22" height="10" rx="3" fill="#aab3c0" transform="rotate(11 267 -87)" />
          </g>
        </g>
      )}

      {/* Vapor */}
      {steam > 0 && <Steam frame={frame} x={200} y={40} width={150} height={250} intensity={steam} />}
    </svg>
  );
};

/** Mate de acero inoxidable (escena bonus) */
export const MateAcero: React.FC<{size?: number; shine?: number; frame?: number; steam?: number}> = ({
  size = 400,
  shine = -1,
  frame = 0,
  steam = 0,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const g = (n: string) => `${n}${id}`;
  const u = (n: string) => `url(#${n}${id})`;
  const BODYA = 'M62,78 L80,420 Q82,450 112,456 L288,456 Q318,450 320,420 L338,78 Z';
  return (
    <svg width={size} height={size * 2} viewBox="0 -260 400 800" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id={g('st')} x1="0" x2="1">
          <stop offset="0" stopColor="#4f5866" />
          <stop offset="0.1" stopColor="#8c96a4" />
          <stop offset="0.24" stopColor="#f5f8fb" />
          <stop offset="0.34" stopColor="#b8c1cd" />
          <stop offset="0.55" stopColor="#6d7785" />
          <stop offset="0.72" stopColor="#d4dbe4" />
          <stop offset="0.88" stopColor="#8a94a2" />
          <stop offset="1" stopColor="#434b57" />
        </linearGradient>
        <linearGradient id={g('sh')} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={g('lip')} x1="0" x2="1" y1="0" y2="0.4">
          <stop offset="0" stopColor="#9ea7b4" />
          <stop offset="0.35" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#c9d1dc" />
          <stop offset="1" stopColor="#7c8594" />
        </linearGradient>
        <radialGradient id={g('in')} cx="0.5" cy="0.9" r="0.9">
          <stop offset="0" stopColor="#d9dfe7" />
          <stop offset="1" stopColor="#3f4753" />
        </radialGradient>
        <clipPath id={g('cl')}>
          <path d={BODYA} />
        </clipPath>
        <filter id={g('b')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <ellipse cx="200" cy="466" rx="160" ry="18" fill="#000" opacity={0.45} filter={u('b')} />
      <path d={BODYA} fill={u('st')} />
      <g clipPath={u('cl')}>
        <path d="M60,250 Q200,282 340,250" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={2} fill="none" />
        <path d="M60,256 Q200,288 340,256" stroke="#2c333d" strokeOpacity={0.35} strokeWidth={2} fill="none" />
        <rect x="290" y="60" width="60" height="420" fill="#A9CCFF" opacity={0.18} />
        {shine >= 0 && shine <= 1 && (
          <rect x={-160 + shine * 600} y="40" width="90" height="460" fill={u('sh')} transform="skewX(-18)" />
        )}
      </g>
      <path
        d="M52,74 A148,30 0 1 0 348,74 A148,30 0 1 0 52,74 Z M76,72 A124,22 0 1 1 324,72 A124,22 0 1 1 76,72 Z"
        fill={u('lip')}
        fillRule="evenodd"
      />
      <ellipse cx="200" cy="72" rx="124" ry="22" fill={u('in')} />
      {steam > 0 && <Steam frame={frame} x={200} y={44} width={150} height={250} intensity={steam} />}
    </svg>
  );
};

/** Estilo para ubicar un Mate (o MateAcero) con el centro del cuerpo en (cx, cy). */
export const mateBox = (size: number, cx: number, cy: number): React.CSSProperties => {
  const k = size / 400;
  return {position: 'absolute', left: cx - 200 * k, top: cy - 540 * k};
};
/** Posición en escena de la boca del mate centrado en (cx, cy) */
export const mateMouth = (size: number, cx: number, cy: number): [number, number] => {
  const k = size / 400;
  return [cx, cy - 210 * k];
};

/** Mate para poner dentro de la mano de un personaje (coords SVG de la mano) */
export const MateInHand: React.FC<MateProps & {size: number}> = (props) => {
  const k = props.size / 400;
  return (
    <g transform={`translate(${-200 * k}, ${-540 * k + 34})`}>
      <Mate {...props} />
    </g>
  );
};
