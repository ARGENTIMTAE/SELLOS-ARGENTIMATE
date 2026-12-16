import React, {useId} from 'react';
import {blinkAt} from '../lib/anim';

/** Expresión facial (todos 0..1 salvo indicados) */
export type Face = {
  mouth: number; // apertura al hablar
  smile: number; // -1 (triste) .. 1 (sonrisa)
  brow: number; // -1 (fruncido) .. 1 (levantado)
  browTilt?: number; // -1 preocupado (centro arriba) .. 1 enojado
  squint?: number; // 0..1 ojos achinados (risa)
  look?: [number, number]; // mirada -1..1
  laugh?: number; // 0..1 boca de carcajada
  round?: number; // 0..1 boca en "O" (sorpresa)
};

export type Arm = {sh: number; el: number; wrist?: number; open?: boolean};

export type CharacterProps = {
  who: 'martin' | 'mariana';
  frame: number;
  width?: number;
  face: Face;
  headTilt?: number; // grados
  headTurn?: number; // -1..1
  bodyLean?: number; // grados
  armL?: Arm; // brazo a la izquierda de pantalla
  armR?: Arm; // brazo a la derecha de pantalla
  itemL?: React.ReactNode; // objeto en mano izquierda (pantalla)
  itemR?: React.ReactNode;
  itemSize?: number;
  breath?: number; // intensidad de respiración
  bounce?: number; // rebote (risa)
};

const SKIN = {
  martin: {base: '#E3B591', shade: '#C9916D', deep: '#A9714F', blush: '#E79A86'},
  mariana: {base: '#C98F6A', shade: '#AE7352', deep: '#8F583B', blush: '#D97F6E'},
};

const UA = 225; // largo brazo
const FA = 200; // largo antebrazo

/** Dibuja un brazo con manga y mano. Origen = hombro. */
const ArmShape: React.FC<{
  arm: Arm;
  side: 'L' | 'R';
  who: 'martin' | 'mariana';
  item?: React.ReactNode;
  itemSize: number;
  sleeve: string;
  sleeveShade: string;
  skin: (typeof SKIN)['martin'];
}> = ({arm, side, who, item, sleeve, sleeveShade, skin}) => {
  const rolled = who === 'mariana';
  const wrist = arm.wrist ?? 0;
  const mirror = side === 'R' ? -1 : 1;
  return (
    <g transform={`rotate(${arm.sh * mirror})`}>
      {/* brazo superior (manga) */}
      <path
        d={`M-40,8 C-40,-38 40,-38 40,8 C42,70 38,150 32,${UA} L-32,${UA} C-38,150 -42,70 -40,8 Z`}
        stroke={sleeveShade}
        strokeWidth={2}
        strokeOpacity={0.5}
        fill={sleeve}
      />
      <path d={`M${-20 * mirror},20 C${-26 * mirror},90 ${-22 * mirror},160 ${-18 * mirror},${UA - 10}`} stroke={sleeveShade} strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
      <g transform={`translate(0,${UA}) rotate(${arm.el * mirror})`}>
        {/* codo */}
        <circle cx="0" cy="0" r="33" fill={sleeve} />
        {rolled ? (
          <>
            <path d={`M-28,30 C-26,90 -24,150 -22,${FA} L22,${FA} C24,150 26,90 30,30 Z`} fill={skin.base} />
            <path d={`M10,40 C12,100 12,150 12,${FA - 10}`} stroke={skin.shade} strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
            {/* puño enrollado */}
            <rect x="-36" y="-6" width="72" height="44" rx="18" fill="#E6EAF0" />
            <path d="M-34,12 Q0,22 34,12" stroke="#b9c2ce" strokeWidth={3} fill="none" />
          </>
        ) : (
          <>
            <path d={`M-33,0 C-34,70 -32,140 -28,${FA - 18} L28,${FA - 18} C32,140 34,70 33,0 Z`} fill={sleeve} />
            <path d={`M${-12 * mirror},20 C${-16 * mirror},80 ${-14 * mirror},140 ${-10 * mirror},${FA - 30}`} stroke={sleeveShade} strokeWidth={4} fill="none" opacity={0.55} strokeLinecap="round" />
            {/* puño acanalado */}
            <rect x="-30" y={FA - 30} width="60" height="30" rx="10" fill={sleeveShade} />
            {[...Array(6)].map((_, i) => (
              <line key={i} x1={-22 + i * 9} y1={FA - 26} x2={-22 + i * 9} y2={FA - 4} stroke={sleeve} strokeWidth={2} opacity={0.6} />
            ))}
          </>
        )}
        {/* mano */}
        <g transform={`translate(0,${FA}) rotate(${wrist * mirror})`}>
          <path d="M-24,-6 C-30,20 -28,46 -10,58 C4,66 22,60 28,40 C32,22 30,4 24,-6 Z" fill={skin.base} />
          {/* pulgar */}
          <path d={`M${20 * mirror},4 C${36 * mirror},10 ${44 * mirror},26 ${38 * mirror},38 C${32 * mirror},44 ${24 * mirror},36 ${18 * mirror},26 Z`} fill={skin.base} stroke={skin.shade} strokeWidth={1.5} />
          {!arm.open && !item && (
            <>
              <path d="M-14,30 Q-4,34 6,30" stroke={skin.shade} strokeWidth={2.5} fill="none" strokeLinecap="round" />
              <path d="M-16,42 Q-4,46 8,42" stroke={skin.shade} strokeWidth={2.5} fill="none" strokeLinecap="round" />
            </>
          )}
          {arm.open && (
            <>
              <path d="M-24,40 C-28,62 -20,80 -14,84" stroke={skin.base} strokeWidth={13} strokeLinecap="round" fill="none" />
              <path d="M-8,52 C-8,74 -4,90 0,96" stroke={skin.base} strokeWidth={13} strokeLinecap="round" fill="none" />
              <path d="M8,50 C10,72 14,86 18,90" stroke={skin.base} strokeWidth={12} strokeLinecap="round" fill="none" />
              <path d="M20,40 C26,58 30,70 32,74" stroke={skin.base} strokeWidth={11} strokeLinecap="round" fill="none" />
            </>
          )}
          {item && (
            <g transform={`rotate(${-(arm.sh + arm.el + wrist) * mirror})`}>
              {item}
              {/* dedos por delante del objeto */}
              <g transform={`rotate(${(arm.sh + arm.el + wrist) * mirror})`}>
                {[0, 1, 2, 3].map((i) => (
                  <path
                    key={i}
                    d={`M${-26 * mirror},${16 + i * 13} Q${4 * mirror},${10 + i * 13} ${22 * mirror},${20 + i * 13}`}
                    stroke={skin.base}
                    strokeWidth={13}
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                {[0, 1, 2, 3].map((i) => (
                  <path
                    key={`s${i}`}
                    d={`M${-26 * mirror},${22 + i * 13} Q${4 * mirror},${16 + i * 13} ${22 * mirror},${26 + i * 13}`}
                    stroke={skin.shade}
                    strokeWidth={2}
                    strokeLinecap="round"
                    fill="none"
                    opacity={0.7}
                  />
                ))}
              </g>
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/** Boca paramétrica */
const Mouth: React.FC<{face: Face; who: 'martin' | 'mariana'; id: string}> = ({face, who, id}) => {
  const open = Math.max(face.mouth, (face.laugh ?? 0) * 0.9, (face.round ?? 0) * 0.7);
  const smile = face.smile + (face.laugh ?? 0) * 0.6;
  const round = face.round ?? 0;
  const w = (who === 'mariana' ? 46 : 50) * (1 + smile * 0.18 + (face.laugh ?? 0) * 0.25) * (1 - round * 0.45);
  const cy = -smile * 7;
  const lipCol = who === 'mariana' ? '#a5524e' : '#a3604f';
  if (open < 0.06) {
    return (
      <g>
        <path d={`M${-w / 2},${cy} Q0,${smile * 12} ${w / 2},${cy}`} stroke="#5a2a25" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        {smile > 0.3 && (
          <>
            <path d={`M${-w / 2 - 4},${cy - 2} q-4,4 -2,9`} stroke="#5a2a25" strokeWidth={2} fill="none" opacity={0.5} strokeLinecap="round" />
            <path d={`M${w / 2 + 4},${cy - 2} q4,4 2,9`} stroke="#5a2a25" strokeWidth={2} fill="none" opacity={0.5} strokeLinecap="round" />
          </>
        )}
        <path d={`M-10,${12 + smile * 4} Q0,${16 + smile * 4} 10,${12 + smile * 4}`} stroke={lipCol} strokeWidth={3} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
    );
  }
  const top = -2 - open * 3 + (smile > 0 ? 0 : 2);
  const bot = 6 + open * 30 + Math.max(0, smile) * 6;
  const d = `M${-w / 2},${cy} Q${-w * 0.25},${top - 3} 0,${top} Q${w * 0.25},${top - 3} ${w / 2},${cy} Q${w * 0.3},${bot} 0,${bot} Q${-w * 0.3},${bot} ${-w / 2},${cy} Z`;
  return (
    <g>
      <defs>
        <clipPath id={`mc${id}`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill="#4a1a20" />
      <g clipPath={`url(#mc${id})`}>
        <rect x={-w / 2} y={top - 6} width={w} height={8 + open * 3} rx={3} fill="#f7f4ef" />
        <ellipse cx="0" cy={bot + 2} rx={w * 0.32} ry={8 + open * 6} fill="#c35a62" />
      </g>
      <path d={d} fill="none" stroke="#5a2a25" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

const Eye: React.FC<{x: number; blink: number; squint: number; look: [number, number]; who: 'martin' | 'mariana'; side: number; id: string; skin: string}> = ({
  x,
  blink,
  squint,
  look,
  who,
  side,
  id,
  skin,
}) => {
  const rx = who === 'mariana' ? 19 : 18;
  const ry = who === 'mariana' ? 17 : 15;
  const close = Math.min(1, Math.max(blink, squint * 0.75));
  if (squint > 0.7) {
    // ojos de risa ^ ^
    return (
      <path d={`M${x - rx},4 Q${x},-16 ${x + rx},4`} stroke="#2a1a14" strokeWidth={5} fill="none" strokeLinecap="round" />
    );
  }
  const lidY = -ry + close * ry * 2;
  return (
    <g>
      <defs>
        <clipPath id={`e${id}${side}`}>
          <ellipse cx={x} cy={0} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={x} cy={0} rx={rx} ry={ry} fill="#fbfaf7" />
      <g clipPath={`url(#e${id}${side})`}>
        <circle cx={x + look[0] * 6} cy={2 + look[1] * 4} r={11.5} fill={who === 'mariana' ? '#4a2c1c' : '#3d2b1e'} />
        <circle cx={x + look[0] * 6} cy={2 + look[1] * 4} r={6} fill="#120b08" />
        <circle cx={x + look[0] * 6 - 4} cy={-3 + look[1] * 4} r={3.6} fill="#fff" />
        <circle cx={x + look[0] * 6 + 4} cy={6 + look[1] * 4} r={1.6} fill="#fff" opacity={0.8} />
        {/* párpado */}
        <rect x={x - rx - 2} y={-ry - 40} width={rx * 2 + 4} height={40 + lidY + ry} fill={skin} />
        <ellipse cx={x} cy={-ry + 2} rx={rx} ry={5} fill="#000" opacity={0.08} />
      </g>
      {/* línea del párpado superior */}
      <path
        d={`M${x - rx - 1},${lidY * 0.5 + (close > 0.5 ? 0 : -2)} Q${x},${lidY - 4} ${x + rx + 1},${lidY * 0.5 + (close > 0.5 ? 0 : -2)}`}
        stroke="#2a1a14"
        strokeWidth={who === 'mariana' ? 4.5 : 3.5}
        fill="none"
        strokeLinecap="round"
      />
      {who === 'mariana' && close < 0.6 && (
        <path d={`M${x + side * (rx - 2)},${lidY * 0.5 - 4} l${side * 8},-7`} stroke="#2a1a14" strokeWidth={3.5} strokeLinecap="round" />
      )}
    </g>
  );
};

export const Character: React.FC<CharacterProps> = ({
  who,
  frame,
  width = 600,
  face,
  headTilt = 0,
  headTurn = 0,
  bodyLean = 0,
  armL = {sh: 8, el: -6},
  armR = {sh: 8, el: -6},
  itemL,
  itemR,
  itemSize = 140,
  breath = 1,
  bounce = 0,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const u = (n: string) => `url(#${n}${id})`;
  const sk = SKIN[who];
  const br = Math.sin((frame / 30) * Math.PI * 2 * 0.28) * breath; // ~3.5 s por ciclo
  const bob = br * 4 + Math.abs(Math.sin(frame * 0.55)) * -10 * bounce;
  const blink = blinkAt(frame, who === 'mariana' ? 3 : 7);
  const look = face.look ?? [0, 0];
  const squint = face.squint ?? 0;
  const tx = headTurn * 14;
  const browBase = -(face.brow * 9);
  const tilt = face.browTilt ?? 0;

  const sleeve = who === 'martin' ? '#6D8099' : '#EEF1F5';
  const sleeveShade = who === 'martin' ? '#53657D' : '#C3CBD6';

  return (
    <svg width={width} height={(width * 1100) / 600} viewBox="0 0 600 1100" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id={`skin${id}`} cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor={sk.base} />
          <stop offset="0.7" stopColor={sk.base} />
          <stop offset="1" stopColor={sk.shade} />
        </radialGradient>
        <linearGradient id={`torso${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={who === 'martin' ? '#7C8FA8' : '#F4F6F9'} />
          <stop offset="0.55" stopColor={sleeve} />
          <stop offset="1" stopColor={sleeveShade} />
        </linearGradient>
        <linearGradient id={`apron${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#1C3863" />
          <stop offset="0.6" stopColor="#13294B" />
          <stop offset="1" stopColor="#0B1B33" />
        </linearGradient>
        <linearGradient id={`hair${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={who === 'martin' ? '#4a3729' : '#4a2c1f'} />
          <stop offset="1" stopColor={who === 'martin' ? '#1d1510' : '#1f120c'} />
        </linearGradient>
        <filter id={`soft${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <linearGradient id={`rim${id}`} x1="0" x2="1">
          <stop offset="0.82" stopColor="#A9CCFF" stopOpacity="0" />
          <stop offset="1" stopColor="#A9CCFF" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <g transform={`translate(0,${bob}) rotate(${bodyLean} 300 1100)`}>
        {/* Pelo de atrás (Mariana) */}
        {who === 'mariana' && (
          <g transform={`rotate(${headTilt} 300 390) translate(${tx * 0.4},0)`}>
            <circle cx="300" cy="78" r="50" fill={u('hair')} />
            <path d="M284,40 Q300,30 318,44" stroke="#6b4433" strokeWidth={4} fill="none" opacity={0.7} />
            <path d="M178,230 C170,320 178,400 196,440 L404,440 C422,400 430,320 422,230 C420,150 380,104 300,104 C220,104 180,150 178,230 Z" fill={u('hair')} />
          </g>
        )}

        {/* Torso */}
        <g transform={`translate(300,1100) scale(1,${1 + br * 0.008}) translate(-300,-1100)`}>
          <path
            d="M232,420 Q300,440 368,420 C420,434 462,456 476,520 C488,604 486,820 482,1100 L118,1100 C114,820 112,604 124,520 C138,456 180,434 232,420 Z"
            fill={u('torso')}
          />
          <path
            d="M232,420 Q300,440 368,420 C420,434 462,456 476,520 C488,604 486,820 482,1100 L118,1100 C114,820 112,604 124,520 C138,456 180,434 232,420 Z"
            fill={u('rim')}
          />
          {who === 'martin' ? (
            <>
              {/* capucha detrás del cuello y cordones */}
              <path d="M196,432 Q300,540 404,432 Q392,404 300,410 Q208,404 196,432 Z" fill="#5A6C84" />
              <path d="M212,436 Q300,520 388,436" stroke="#46566c" strokeWidth={6} fill="none" />
              <path d="M272,478 C268,520 266,560 270,600" stroke="#E9EDF2" strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M330,478 C334,520 336,560 332,600" stroke="#E9EDF2" strokeWidth={6} fill="none" strokeLinecap="round" />
              <rect x="264" y="598" width="12" height="20" rx="4" fill="#C9D1DC" />
              <rect x="326" y="598" width="12" height="20" rx="4" fill="#C9D1DC" />
              {/* pliegues */}
              <path d="M150,640 Q190,700 170,780" stroke="#556880" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
              <path d="M440,620 Q410,700 430,800" stroke="#556880" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
              <path d="M240,760 Q300,790 370,760" stroke="#556880" strokeWidth={4} fill="none" opacity={0.45} strokeLinecap="round" />
              <path d="M120,880 L480,880" stroke="#53657D" strokeWidth={10} opacity={0.35} />
            </>
          ) : (
            <>
              {/* cuello de camisa */}
              <path d="M240,424 L300,500 L250,500 Z" fill="#ffffff" stroke="#c3cbd6" strokeWidth={2} />
              <path d="M360,424 L300,500 L350,500 Z" fill="#ffffff" stroke="#c3cbd6" strokeWidth={2} />
              {/* delantal */}
              <path d="M200,560 L400,560 L420,1100 L180,1100 Z" fill={u('apron')} />
              <path d="M210,566 L216,470 M390,566 L384,470" stroke="#13294B" strokeWidth={16} strokeLinecap="round" />
              <path d="M210,566 L216,470 M390,566 L384,470" stroke="#C9D1DC" strokeWidth={2} strokeDasharray="5 5" opacity={0.7} />
              <path d="M206,572 L394,572" stroke="#C9D1DC" strokeWidth={2} strokeDasharray="6 6" opacity={0.55} />
              <text x="300" y="640" textAnchor="middle" fontFamily='"Glacial Indifference", sans-serif' fontWeight={700} fontSize={22} letterSpacing={4} fill="#C9D1DC">
                ARGENTIMATE
              </text>
              <rect x="246" y="700" width="108" height="78" rx="8" fill="none" stroke="#C9D1DC" strokeWidth={2} strokeDasharray="6 6" opacity={0.55} />
              <path d="M190,700 Q206,780 196,860" stroke="#0B1B33" strokeWidth={6} fill="none" opacity={0.5} />
              <path d="M150,600 Q170,700 150,820" stroke="#c3cbd6" strokeWidth={5} fill="none" opacity={0.6} />
              <path d="M450,600 Q430,700 450,820" stroke="#c3cbd6" strokeWidth={5} fill="none" opacity={0.6} />
            </>
          )}
        </g>

        {/* Cuello */}
        <path d="M262,330 L262,428 Q300,446 338,428 L338,330 Z" fill={sk.base} />
        <path d="M262,352 Q300,392 338,352 L338,372 Q300,410 262,372 Z" fill={sk.deep} opacity={0.45} />

        {/* Cabeza */}
        <g transform={`rotate(${headTilt} 300 390)`}>
          {/* orejas */}
          <ellipse cx={192 + tx * 0.3} cy="258" rx="17" ry="27" fill={sk.base} />
          <ellipse cx={194 + tx * 0.3} cy="260" rx="8" ry="15" fill={sk.shade} />
          <ellipse cx={408 + tx * 0.3} cy="258" rx="17" ry="27" fill={sk.base} />
          <ellipse cx={406 + tx * 0.3} cy="260" rx="8" ry="15" fill={sk.shade} />
          {who === 'mariana' && (
            <>
              <circle cx={190 + tx * 0.3} cy="300" r="12" fill="none" stroke="#C9D1DC" strokeWidth={4} />
              <circle cx={410 + tx * 0.3} cy="300" r="12" fill="none" stroke="#C9D1DC" strokeWidth={4} />
            </>
          )}
          {/* cara */}
          <path
            d={
              who === 'martin'
                ? 'M192,226 C192,132 248,96 300,96 C352,96 408,132 408,226 C408,298 384,352 300,372 C216,352 192,298 192,226 Z'
                : 'M194,232 C194,138 246,104 300,104 C354,104 406,138 406,232 C406,298 378,346 300,366 C222,346 194,298 194,232 Z'
            }
            fill={u('skin')}
          />
          {/* barba de pocos días */}
          {who === 'martin' && (
            <path d="M206,290 C220,340 260,366 300,372 C340,366 380,340 394,290 C380,320 350,346 300,350 C250,346 220,320 206,290 Z" fill="#3a2a20" opacity={0.16} />
          )}
          <g transform={`translate(${tx},0)`}>
            {/* mejillas */}
            <ellipse cx="236" cy="300" rx="24" ry="13" fill={sk.blush} opacity={0.35 + squint * 0.2} />
            <ellipse cx="364" cy="300" rx="24" ry="13" fill={sk.blush} opacity={0.35 + squint * 0.2} />
            {/* ojos */}
            <g transform="translate(0,252)">
              <Eye x={254} blink={blink} squint={squint} look={look} who={who} side={-1} id={id} skin={sk.base} />
              <Eye x={346} blink={blink} squint={squint} look={look} who={who} side={1} id={id} skin={sk.base} />
            </g>
            {/* cejas */}
            <g transform={`translate(0,${212 + browBase})`}>
              <path
                d={`M226,${4 - tilt * 6} Q252,${-8} 278,${-tilt * -8 + 2}`}
                stroke={who === 'martin' ? '#2a1f18' : '#2b1810'}
                strokeWidth={who === 'martin' ? 10 : 7.5}
                fill="none"
                strokeLinecap="round"
              />
              <path
                d={`M322,${-tilt * -8 + 2} Q348,${-8} 374,${4 - tilt * 6}`}
                stroke={who === 'martin' ? '#2a1f18' : '#2b1810'}
                strokeWidth={who === 'martin' ? 10 : 7.5}
                fill="none"
                strokeLinecap="round"
              />
            </g>
            {/* nariz */}
            <path d="M302,262 C306,280 314,292 308,300 C302,306 292,304 288,300" stroke={sk.deep} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
            <ellipse cx="298" cy="298" rx="16" ry="6" fill={sk.shade} opacity={0.35} />
            {/* boca */}
            <g transform="translate(300,326)">
              <Mouth face={face} who={who} id={id} />
            </g>
          </g>
          {/* pelo frontal */}
          {who === 'martin' ? (
            <g transform={`translate(${tx * 0.5},0)`}>
              <path
                d="M184,246 C168,150 214,78 296,70 C362,64 426,104 424,196 C424,220 418,238 410,244 C404,206 394,178 372,166 C362,186 330,184 312,172 C300,190 262,188 246,174 C230,194 206,204 198,248 Z"
                fill={u('hair')}
              />
              <path d="M230,110 C260,90 300,86 330,94" stroke="#6b5240" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
              <path d="M250,140 C280,122 320,122 350,134" stroke="#6b5240" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
              <path d="M300,70 C318,52 344,50 360,58 C344,62 330,70 322,82 Z" fill={u('hair')} />
              <path d="M196,248 L192,280 L202,284 Z" fill="#2a1f18" />
              <path d="M406,248 L410,280 L400,284 Z" fill="#2a1f18" />
            </g>
          ) : (
            <g transform={`translate(${tx * 0.5},0)`}>
              <path
                d="M184,262 C170,150 226,96 302,96 C380,96 430,150 418,262 C410,210 392,170 360,152 C330,196 260,200 222,170 C204,196 192,226 184,262 Z"
                fill={u('hair')}
              />
              <path d="M222,170 C250,150 300,140 360,152" stroke="#6b4433" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
              <path d="M240,120 C280,104 330,104 370,122" stroke="#6b4433" strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
              {/* mechón suelto */}
              <path d="M400,200 C414,250 420,300 410,340" stroke={'#2a170f'} strokeWidth={8} fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>

        {/* Brazos */}
        <g transform="translate(142,500)">
          <ArmShape arm={armL} side="L" who={who} item={itemL} itemSize={itemSize} sleeve={sleeve} sleeveShade={sleeveShade} skin={sk} />
        </g>
        <g transform="translate(458,500)">
          <ArmShape arm={armR} side="R" who={who} item={itemR} itemSize={itemSize} sleeve={sleeve} sleeveShade={sleeveShade} skin={sk} />
        </g>
      </g>
    </svg>
  );
};
