import React, {useId} from 'react';
import {random} from 'remotion';
import {Steam} from './Particles';

/**
 * Mate imperial de calabaza forrado en cuero, virola de acero cincelada y bombilla plateada.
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
  style?: React.CSSProperties;
};

// Rajadura (en coords del mate)
const CRACK_MAIN = 'M236,154 L243,178 L234,204 L251,229 L244,258 L261,286 L253,316 L266,344 L258,368';
const CRACK_B1 = 'M247,236 L226,252 L219,276 L206,288';
const CRACK_B2 = 'M257,296 L281,306 L292,326';
const CRACK_B3 = 'M240,190 L258,196';

// cuerpo: huevo invertido sobre patas cortas, como el imperial de la tienda
const BODY =
  'M72,140 C38,184 44,290 90,352 C116,390 152,408 200,410 C248,408 284,390 310,352 C356,290 362,184 328,140 Z';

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
  style,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const g = (n: string) => `${n}${id}`;
  const u = (n: string) => `url(#${n}${id})`;

  // Diamantes del cincelado distribuidos en perspectiva cilíndrica
  const diamonds: React.ReactNode[] = [];
  const N = 9;
  for (let i = 0; i < N; i++) {
    const a0 = -Math.PI / 2 + (i / N) * Math.PI;
    const a1 = -Math.PI / 2 + ((i + 1) / N) * Math.PI;
    const am = (a0 + a1) / 2;
    const x0 = 200 + 136 * Math.sin(a0);
    const x1 = 200 + 136 * Math.sin(a1);
    const xm = 200 + 136 * Math.sin(am);
    const yc = 120 + 9 * Math.cos(am);
    const vis = Math.cos(am);
    diamonds.push(
      <g key={i} opacity={0.35 + 0.65 * vis}>
        <path
          d={`M${x0 + 2},${yc} L${xm},${yc - 19} L${x1 - 2},${yc} L${xm},${yc + 19} Z`}
          fill="none"
          stroke="#4d5664"
          strokeWidth={2.4}
        />
        <path
          d={`M${x0 + 2},${yc + 1.5} L${xm},${yc - 17.5} L${x1 - 2},${yc + 1.5}`}
          fill="none"
          stroke="#ffffff"
          strokeOpacity={0.55}
          strokeWidth={1.2}
        />
        <path
          d={`M${(x0 + xm) / 2},${yc} L${xm},${yc - 8} L${(xm + x1) / 2},${yc} L${xm},${yc + 8} Z`}
          fill="#5d6776"
          fillOpacity={0.55}
        />
      </g>,
    );
  }

  // Granos de yerba
  const grains: React.ReactNode[] = [];
  if (fill !== 'empty' && fillLevel > 0) {
    for (let i = 0; i < (lite ? 0 : 70); i++) {
      const r = random(`yg${i}`);
      const a = random(`ya${i}`) * Math.PI * 2;
      const x = 200 + Math.cos(a) * 108 * Math.sqrt(r);
      const y = 70 + Math.sin(a) * 18 * Math.sqrt(r) - 4;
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

  return (
    <svg
      width={size}
      height={size * 2}
      viewBox="0 -260 400 800"
      style={{overflow: 'visible', ...style}}
    >
      <defs>
        <radialGradient id={g('leather')} cx="0.34" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#3a4559" />
          <stop offset="0.35" stopColor="#1a2130" />
          <stop offset="0.75" stopColor="#0d121b" />
          <stop offset="1" stopColor="#05070b" />
        </radialGradient>
        <linearGradient id={g('rim')} x1="0" x2="1">
          <stop offset="0.7" stopColor="#A9CCFF" stopOpacity="0" />
          <stop offset="1" stopColor="#A9CCFF" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={g('steel')} x1="0" x2="1">
          <stop offset="0" stopColor="#6c7583" />
          <stop offset="0.12" stopColor="#aab3c0" />
          <stop offset="0.3" stopColor="#f2f5f9" />
          <stop offset="0.42" stopColor="#c3cbd6" />
          <stop offset="0.6" stopColor="#8a94a2" />
          <stop offset="0.78" stopColor="#dbe1e9" />
          <stop offset="0.92" stopColor="#9aa3b0" />
          <stop offset="1" stopColor="#5f6875" />
        </linearGradient>
        <linearGradient id={g('lip')} x1="0" x2="1" y1="0" y2="0.4">
          <stop offset="0" stopColor="#9ea7b4" />
          <stop offset="0.35" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#c9d1dc" />
          <stop offset="1" stopColor="#7c8594" />
        </linearGradient>
        <radialGradient id={g('inside')} cx="0.5" cy="0.95" r="0.9">
          <stop offset="0" stopColor="#efe0bd" />
          <stop offset="0.55" stopColor="#d2b98a" />
          <stop offset="1" stopColor="#6e5634" />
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
          <path d="M58,74 A142,28 0 0 0 342,74 L334,150 A134,26 0 0 1 66,150 Z" />
        </clipPath>
        <clipPath id={g('mouthClip')}>
          <ellipse cx="200" cy="68" rx="118" ry="21" />
        </clipPath>
        <clipPath id={g('bombClip')}>
          <rect x="-200" y="-400" width="800" height="468" />
          <ellipse cx="200" cy="68" rx="118" ry="21" />
        </clipPath>
        {!lite && (
          <>
            <filter id={g('grain')} x="0" y="0" width="1" height="1">
              <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="7" />
              <feColorMatrix
                values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0"
              />
              <feComposite in2="SourceGraphic" operator="in" />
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
      <ellipse cx="200" cy="472" rx="170" ry="18" fill="#000" opacity={0.35} filter={lite ? undefined : u('blur12')} />
      <ellipse cx="200" cy="468" rx="120" ry="8" fill="#000" opacity={0.55} filter={lite ? undefined : u('blur6')} />

      {/* Patas de cuero */}
      <g>
        <path d="M106,356 C100,392 92,424 84,448 C100,460 126,458 142,450 C146,428 156,404 168,394 Z" fill="#0b0f16" />
        <path d="M294,356 C300,392 308,424 316,448 C300,460 274,458 258,450 C254,428 244,404 232,394 Z" fill="#0b0f16" />
        <path d="M166,398 C164,424 160,448 156,466 C184,474 216,474 244,466 C240,448 236,424 234,398 Z" fill="#141a25" />
        <path d="M156,466 C184,474 216,474 244,466" stroke="#3a4559" strokeWidth={2} fill="none" />
        <path d="M200,410 L200,470" stroke="#3a4559" strokeWidth={1.6} strokeDasharray="5 5" />
        <path d="M84,448 C100,460 126,458 142,450" stroke="#2a3242" strokeWidth={2} fill="none" />
        <path d="M316,448 C300,460 274,458 258,450" stroke="#2a3242" strokeWidth={2} fill="none" />
      </g>

      {/* Cuerpo de cuero */}
      <path d={BODY} fill={u('leather')} />
      <g clipPath={u('bodyClip')}>
        {!lite && <rect x="0" y="130" width="400" height="300" filter={u('grain')} opacity={0.07} />}
        {/* costuras */}
        <path d="M128,150 C108,230 114,320 156,398" stroke="#262e3d" strokeWidth={3} fill="none" />
        <path d="M128,150 C108,230 114,320 156,398" stroke="#59657a" strokeWidth={1.4} strokeDasharray="6 6" fill="none" opacity={0.7} />
        <path d="M272,150 C292,230 286,320 244,398" stroke="#262e3d" strokeWidth={3} fill="none" />
        <path d="M272,150 C292,230 286,320 244,398" stroke="#59657a" strokeWidth={1.4} strokeDasharray="6 6" fill="none" opacity={0.6} />
        {/* luz principal (izq) y luz de recorte fría (der) */}
        <ellipse cx="124" cy="230" rx="42" ry="84" fill="#ffffff" opacity={0.1} filter={lite ? undefined : u('blur12')} />
        <path d={BODY} fill={u('rim')} />
        {/* oclusión bajo la virola */}
        <rect x="0" y="140" width="400" height="34" fill="#000" opacity={0.45} filter={lite ? undefined : u('blur6')} />

        {/* Rajadura */}
        {crackOn && (
          <g>
            <g filter={lite ? undefined : u('blur6')} opacity={crackGlow}>
              {[CRACK_MAIN, CRACK_B1, CRACK_B2, CRACK_B3].map((d, i) => (
                <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, crack * (i === 0 ? 1 : 1.4) - (i === 0 ? 0 : 0.3))} stroke="#FF6B5E" strokeWidth={14} fill="none" strokeLinejoin="round" />
              ))}
            </g>
            {[CRACK_MAIN, CRACK_B1, CRACK_B2, CRACK_B3].map((d, i) => {
              const p = Math.max(0, Math.min(1, crack * (i === 0 ? 1 : 1.4) - (i === 0 ? 0 : 0.3)));
              return (
                <g key={i}>
                  <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke="#d9be8c" strokeWidth={i === 0 ? 7 : 4} fill="none" strokeLinejoin="round" />
                  <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke="#050608" strokeWidth={i === 0 ? 4 : 2.2} fill="none" strokeLinejoin="round" transform="translate(1.5,0)" />
                  <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke="#FF8A7E" strokeWidth={1.2} fill="none" opacity={crackGlow} transform="translate(-1.5,0)" />
                </g>
              );
            })}
          </g>
        )}
      </g>

      {/* Virola de acero */}
      <path d="M58,74 A142,28 0 0 0 342,74 L334,150 A134,26 0 0 1 66,150 Z" fill={u('steel')} />
      <g clipPath={u('virClip')}>
        {!lite && <rect x="50" y="60" width="300" height="100" filter={u('brushed')} opacity={0.35} />}
        {diamonds}
        <path d="M60,92 A140,27 0 0 0 340,92" stroke="#5a6371" strokeWidth={1.5} fill="none" opacity={0.7} />
        <path d="M64,142 A136,25 0 0 0 336,142" stroke="#5a6371" strokeWidth={1.5} fill="none" opacity={0.7} />
        {shine >= 0 && shine <= 1 && (
          <rect x={-120 + shine * 520} y="40" width="70" height="140" fill={u('shine')} transform={`skewX(-20)`} />
        )}
      </g>
      <path d="M66,150 A134,26 0 0 0 334,150" stroke="#3b4350" strokeWidth={2} fill="none" />

      {/* Labio / borde superior */}
      <path
        d="M52,70 A148,30 0 1 0 348,70 A148,30 0 1 0 52,70 Z M82,68 A118,21 0 1 1 318,68 A118,21 0 1 1 82,68 Z"
        fill={u('lip')}
        fillRule="evenodd"
      />
      <path d="M52,70 A148,30 0 0 0 348,70 L348,76 A148,30 0 0 1 52,76 Z" fill="#7b8492" />

      {/* Interior */}
      <ellipse cx="200" cy="68" rx="118" ry="21" fill={u('inside')} />
      <g clipPath={u('mouthClip')}>
        <ellipse cx="200" cy="52" rx="122" ry="16" fill="#3e2f1c" opacity={0.65} />
        {crackOn && (
          <path d="M238,50 L242,62 L236,74 L246,88" stroke="#050608" strokeWidth={2.2} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, crack * 1.6)} />
        )}
        {fill !== 'empty' && fillLevel > 0 && (
          <g opacity={Math.min(1, fillLevel * 1.5)}>
            <ellipse cx="200" cy={86 - fillLevel * 18} rx="124" ry="26" fill={u('yerba')} />
            {grains}
            {wet && <ellipse cx="174" cy={66 - fillLevel * 6} rx="40" ry="6" fill="#ffffff" opacity={0.25} />}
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
            {/* anillo decorativo */}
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
  return [cx, cy - 212 * k];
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
