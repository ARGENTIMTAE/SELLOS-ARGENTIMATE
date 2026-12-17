import React from 'react';
import {random} from 'remotion';
import {C, ANTON, P, rough, ellipsePts, rectPts, rotP, jit, stamp, STEP} from './lib';
import {Bombilla} from './objects';

const stepN = (f: number) => Math.floor(f / STEP + 1e-6);

/* ---------- CUCHARA (en coordenadas del mate; origen = centro del cuenco) ---------- */
const SPOON_BOWL = rough(ellipsePts(0, 0, 24, 36, 16), 'spoon', 1.4);
export const Cuchara: React.FC = () => (
  <g>
    <g fill="none" strokeLinecap="round">
      <path d="M0 -30 L0 -430" stroke={C.crema} strokeWidth={26} />
      <path d="M0 -30 L0 -430" stroke={C.tinta} strokeWidth={15} />
      <path d="M0 -30 L0 -430" stroke={C.acero} strokeWidth={10} />
    </g>
    <path d={SPOON_BOWL} fill={C.acero} stroke={C.crema} strokeWidth={10} paintOrder="stroke" />
    <path d={SPOON_BOWL} fill={C.acero} stroke={C.tinta} strokeWidth={2.5} />
  </g>
);

/* ---------- recortes que caen al raspar (coordenadas del mate) ---------- */
export const Raspaditos: React.FC<{f: number; f0: number; from: P; n?: number}> = ({f, f0, from, n = 10}) => {
  if (f < f0) return null;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const lt = (f - f0 + i * 4) % 24;
        const p = lt / 24;
        const x = from[0] + (random(`rx${i}`) - 0.3) * 70 + p * 30;
        const y = from[1] + p * 140;
        return (
          <path
            key={i}
            d={rough(ellipsePts(0, 0, 7, 4, 5), `ras${i}`, 2)}
            transform={`translate(${x} ${y}) rotate(${p * 300 + i * 30})`}
            fill={i % 3 === 0 ? C.crema : C.kraft}
            stroke={C.tinta}
            strokeWidth={1.6}
          />
        );
      })}
    </g>
  );
};

/* ---------- MANCHAS DE HONGOS (dentro de la ventana del mate) ---------- */
const SPOTS = Array.from({length: 22}, (_, i) => ({
  x: (random(`sx${i}`) - 0.5) * 270,
  y: 62 + (random(`sy${i}`) - 0.5) * 210,
  d: rough(ellipsePts(0, 0, 9 + random(`sr${i}`) * 16, 7 + random(`sq${i}`) * 11, 9), `spot${i}`, 4),
  g: random(`sg${i}`) < 0.35,
}));
export const Manchas: React.FC<{n?: number; clean?: number}> = ({n = SPOTS.length, clean = 0}) => (
  <g>
    {SPOTS.slice(0, Math.round(n)).map((s, i) => {
      if (i / SPOTS.length < clean) return null;
      return (
        <g key={i} transform={`translate(${s.x} ${s.y})`}>
          <path d={s.d} fill={s.g ? C.verde : C.tinta} />
          <circle cx={14} cy={-8} r={3} fill={C.tinta} />
          <circle cx={-12} cy={10} r={2.4} fill={C.tinta} />
        </g>
      );
    })}
  </g>
);

/* ---------- LUPA ---------- */
export const Lupa: React.FC<{id: string; f: number; t0: number; x: number; y: number; r: number; handle?: number; children?: React.ReactNode}> = ({id, f, t0, x, y, r, handle = 45, children}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit(id, f);
  const h1 = rotP([r + 14, 0], handle);
  const h2 = rotP([r + 190, 0], handle);
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${j.r}) scale(${s})`}>
      <defs>
        <clipPath id={`lc-${id}`}>
          <circle cx={0} cy={0} r={r} />
        </clipPath>
      </defs>
      <g strokeLinecap="round">
        <line x1={h1[0]} y1={h1[1]} x2={h2[0]} y2={h2[1]} stroke={C.crema} strokeWidth={50} />
        <line x1={h1[0]} y1={h1[1]} x2={h2[0]} y2={h2[1]} stroke={C.tinta} strokeWidth={36} />
      </g>
      {children && (
        <g clipPath={`url(#lc-${id})`}>
          <circle cx={0} cy={0} r={r} fill={C.crema} />
          {children}
        </g>
      )}
      <circle cx={0} cy={0} r={r} fill="none" stroke={C.crema} strokeWidth={34} />
      <circle cx={0} cy={0} r={r} fill="none" stroke={C.tinta} strokeWidth={22} />
      <circle cx={0} cy={0} r={r} fill="none" stroke={C.acero} strokeWidth={15} />
    </g>
  );
};

/* poros de la calabaza vistos de cerca */
const POROS = Array.from({length: 46}, (_, i) => ({
  x: (random(`px${i}`) - 0.5) * 300,
  y: (random(`py${i}`) - 0.5) * 300,
  d: rough(ellipsePts(0, 0, 5 + random(`pr${i}`) * 9, 4 + random(`pq${i}`) * 6, 7), `poro${i}`, 2),
}));
export const Poros: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={400} height={400} fill={C.kraft} />
    {POROS.map((p, i) => (
      <path key={i} d={p.d} transform={`translate(${p.x} ${p.y})`} fill={C.tinta} />
    ))}
    <path d="M-200 -60 Q-40 -90 200 -40 M-200 80 Q20 40 200 100" stroke={C.tinta} strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);

/* interior de la bombilla visto de cerca */
const MUGRE = Array.from({length: 18}, (_, i) => ({
  side: i % 2 === 0 ? -1 : 1,
  y: -150 + (i / 18) * 300 + random(`mg${i}`) * 14,
  d: rough(ellipsePts(0, 0, 14 + random(`mr${i}`) * 12, 8 + random(`mq${i}`) * 6, 7), `mugre${i}`, 3),
  g: random(`mgg${i}`) < 0.6,
}));
export const TuboZoom: React.FC<{f: number; dirt: number; brushY?: number}> = ({f, dirt, brushY}) => (
  <g>
    <rect x={-200} y={-200} width={400} height={400} fill={C.kraft} />
    <rect x={-58} y={-200} width={116} height={400} fill={C.crema} />
    {MUGRE.map((m, i) => {
      if (i / MUGRE.length >= dirt) return null;
      return <path key={i} d={m.d} transform={`translate(${m.side * 46} ${m.y})`} fill={m.g ? C.verde : C.tinta} stroke={C.tinta} strokeWidth={1.5} />;
    })}
    {brushY !== undefined && (
      <g transform={`translate(0 ${brushY})`}>
        <line x1={0} y1={-260} x2={0} y2={70} stroke={C.acero} strokeWidth={8} />
        {Array.from({length: 14}, (_, i) => (
          <line key={i} x1={-50} y1={i * 9 - 60} x2={50} y2={i * 9 - 58 + (stepN(f) % 2) * 3} stroke={C.tinta} strokeWidth={3.5} />
        ))}
      </g>
    )}
    <g stroke={C.tinta} strokeWidth={3}>
      <rect x={-92} y={-210} width={34} height={420} fill={C.acero} />
      <rect x={58} y={-210} width={34} height={420} fill={C.acero} />
    </g>
  </g>
);

/* ---------- RELOJ + "24 HS" ---------- */
export const Reloj: React.FC<{f: number; t0: number; x: number; y: number; label?: string}> = ({f, t0, x, y, label = '24 HS'}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit('reloj', f);
  const k = stepN(f - t0);
  const face = rough(ellipsePts(0, 0, 100, 100, 28), 'reloj', 2);
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${j.r}) scale(${s})`}>
      <path d={face} fill={C.crema} stroke={C.tinta} strokeWidth={7} />
      {Array.from({length: 12}, (_, i) => {
        const a = rotP([0, -78], i * 30);
        const b = rotP([0, -90], i * 30);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.tinta} strokeWidth={i % 3 === 0 ? 7 : 4} />;
      })}
      <line x1={0} y1={0} x2={0} y2={-46} stroke={C.tinta} strokeWidth={10} strokeLinecap="round" transform={`rotate(${k * 15})`} />
      <line x1={0} y1={0} x2={0} y2={-72} stroke={C.rojo} strokeWidth={7} strokeLinecap="round" transform={`rotate(${k * 60})`} />
      <circle r={9} fill={C.tinta} />
      <g transform="translate(0 128) rotate(-5)">
        <path d={rough(rectPts(-84, -34, 168, 68, 4), 'rtape', 2)} fill={C.rojo} />
        <text x={0} y={22} textAnchor="middle" fontFamily={ANTON} fontSize={60} fill={C.crema}>
          {label}
        </text>
      </g>
    </g>
  );
};

/* ---------- LLAMA de papel (sin brillo) ---------- */
const flamePts = (h: number, w: number, seed: string, wob: number): P[] => {
  const pts: P[] = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const ww = w * Math.sin(Math.PI * Math.pow(1 - t, 0.8)) * (1 - t * 0.2);
    pts.push([-ww + (random(seed + 'l' + i) - 0.5) * wob, -h * t]);
  }
  for (let i = n - 1; i >= 0; i--) {
    const t = i / n;
    const ww = w * Math.sin(Math.PI * Math.pow(1 - t, 0.8)) * (1 - t * 0.2);
    pts.push([ww + (random(seed + 'r' + i) - 0.5) * wob, -h * t]);
  }
  return pts;
};
export const Llama: React.FC<{f: number; x: number; y: number; scale?: number; id: string}> = ({f, x, y, scale = 1, id}) => {
  const k = stepN(f);
  const lean = (random(`${id}lean${k}`) - 0.5) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) skewX(${lean})`}>
      <path d={rough(flamePts(170 + random(`${id}h${k}`) * 30, 58, `${id}o${k}`, 26), `${id}fo${k}`, 2)} fill={C.rojo} stroke={C.tinta} strokeWidth={3} />
      <path d={rough(flamePts(95 + random(`${id}i${k}`) * 20, 28, `${id}i${k}`, 14), `${id}fi${k}`, 1.5)} fill={C.crema} />
    </g>
  );
};

/* ---------- BOTELLA DE ALCOHOL (origen = pico) ---------- */
const BOT_BODY = rough([[-14, 0], [14, 0], [16, 60], [58, 110], [60, 380], [-60, 380], [-58, 110], [-16, 60]], 'bot', 1.8);
const BOT_LABEL = rough(rectPts(-60, 170, 120, 150, 4), 'botl', 1.5);
export const Botella: React.FC<{f: number; x: number; y: number; rot: number}> = ({f, x, y, rot}) => {
  const j = jit('botella', f);
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${rot + j.r})`}>
      <path d={BOT_BODY} fill={C.crema} stroke={C.crema} strokeWidth={14} strokeLinejoin="round" />
      <path d={BOT_BODY} fill={C.acero} stroke={C.tinta} strokeWidth={3} />
      <path d={BOT_LABEL} fill={C.rojo} stroke={C.tinta} strokeWidth={2} />
      <text x={0} y={262} textAnchor="middle" fontFamily={ANTON} fontSize={34} fill={C.crema} transform="rotate(-90 0 245)">
        ALCOHOL
      </text>
    </g>
  );
};

/* ---------- SOL de papel ---------- */
export const Sol: React.FC<{f: number; t0: number; x: number; y: number}> = ({f, t0, x, y}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const k = stepN(f);
  const j = jit('sol', f);
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${k * 4}) scale(${s})`}>
      {Array.from({length: 12}, (_, i) => (
        <path key={i} d={rough([[-16, -100], [0, -158], [16, -100]], `ray${i}`, 2)} transform={`rotate(${i * 30})`} fill={C.rojo} stroke={C.tinta} strokeWidth={2} />
      ))}
      <path d={rough(ellipsePts(0, 0, 90, 90, 26), 'solc', 2)} fill={C.crema} stroke={C.tinta} strokeWidth={6} />
    </g>
  );
};

/* ---------- OLLA con bombilla adentro, burbujas y fuego ---------- */
const OLLA_BODY = rough(rectPts(-210, 0, 420, 250, 6), 'olla', 2.5);
const OLLA_RIM = rough(rectPts(-228, -14, 456, 28, 6), 'ollar', 1.5);
export const Olla: React.FC<{f: number; x: number; y: number; t0: number}> = ({f, x, y, t0}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit('olla', f);
  return (
    <g transform={`translate(${x + j.x} ${y + j.y}) rotate(${j.r * 0.6}) scale(${s})`}>
      {/* fuego */}
      {[-120, -40, 40, 120].map((fx, i) => (
        <Llama key={i} id={`of${i}`} f={f} x={fx} y={330} scale={0.55} />
      ))}
      <path d="M-180 330 L180 330" stroke={C.tinta} strokeWidth={10} />
      {/* bombilla adentro */}
      <g filter="url(#sh-small)" transform="translate(40 200) rotate(18) scale(0.9)">
        <Bombilla f={f} />
      </g>
      {/* burbujas */}
      {Array.from({length: 9}, (_, i) => {
        const lt = (f + i * 7) % 20;
        const p = lt / 20;
        const bx = -170 + i * 42 + Math.sin(i * 3 + p * 4) * 10;
        const r = 8 + (i % 3) * 5;
        return <circle key={i} cx={bx} cy={-10 - p * 90} r={r * (1 - p * 0.4)} fill={C.crema} stroke={C.tinta} strokeWidth={3} />;
      })}
      <g filter="url(#sh-flat)">
        <path d={OLLA_BODY} fill={C.acero} stroke={C.crema} strokeWidth={14} strokeLinejoin="round" />
        <path d={OLLA_BODY} fill={C.acero} stroke={C.tinta} strokeWidth={3} />
        <path d={OLLA_RIM} fill={C.tinta} />
        <path d={rough(rectPts(-272, 30, 50, 30, 2), 'oh1', 2)} fill={C.tinta} />
        <path d={rough(rectPts(222, 30, 50, 30, 2), 'oh2', 2)} fill={C.tinta} />
        <path d="M-180 60 L180 60" stroke={C.tinta} strokeWidth={3} opacity={0.6} />
      </g>
    </g>
  );
};

/* ---------- CAJA DE BICARBONATO (genérica) ---------- */
const CAJA = rough(rectPts(-80, -110, 160, 220, 4), 'caja', 2);
export const Caja: React.FC<{f: number; x: number; y: number; rot: number; pour: boolean}> = ({f, x, y, rot, pour}) => {
  const j = jit('caja', f, 1.5);
  return (
    <g>
      {pour &&
        Array.from({length: 10}, (_, i) => {
          const p = ((f + i * 6) % 18) / 18;
          const corner = rotP([-80, -110], rot);
          return (
            <path
              key={i}
              d={rough(ellipsePts(0, 0, 6, 4, 5), `pol${i}`, 1.5)}
              transform={`translate(${x + corner[0] - 10 + (random(`pw${i}`) - 0.5) * 30} ${y + corner[1] + p * 300})`}
              fill={C.crema}
              stroke={C.tinta}
              strokeWidth={1.5}
            />
          );
        })}
      <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${rot + j.r})`}>
        <path d={CAJA} fill={C.crema} stroke={C.tinta} strokeWidth={4} />
        <path d={rough(rectPts(-80, -34, 160, 68, 4), 'cajab', 1.5)} fill={C.rojo} />
        <text x={0} y={12} textAnchor="middle" fontFamily={ANTON} fontSize={30} fill={C.crema}>
          BICARBONATO
        </text>
        <path d="M-60 60 L60 60 M-60 80 L30 80" stroke={C.tinta} strokeWidth={4} />
      </g>
    </g>
  );
};

/* ---------- CEPILLITO (origen = punta de las cerdas) ---------- */
export const Cepillo: React.FC<{f: number}> = ({f}) => (
  <g>
    <g fill="none" strokeLinecap="round">
      <path d="M0 0 L0 -470" stroke={C.crema} strokeWidth={16} />
      <path d="M0 0 L0 -470" stroke={C.acero} strokeWidth={7} />
      <circle cx={0} cy={-500} r={30} stroke={C.crema} strokeWidth={16} />
      <circle cx={0} cy={-500} r={30} stroke={C.acero} strokeWidth={7} />
    </g>
    {Array.from({length: 16}, (_, i) => (
      <line key={i} x1={-26} y1={-i * 8} x2={26} y2={-i * 8 + 3 - (stepN(f) % 2) * 6} stroke={C.tinta} strokeWidth={4} strokeLinecap="round" />
    ))}
  </g>
);

/* ---------- HOJITA DE CALENDARIO ---------- */
export const Dia: React.FC<{f: number; t0: number; x: number; y: number; n: number; rot: number; check: boolean}> = ({f, t0, x, y, n, rot, check}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit(`dia${n}`, f);
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${rot + j.r}) scale(${s})`}>
      <path d={rough(rectPts(-80, -95, 160, 190, 4), `dia${n}`, 2)} fill={C.crema} stroke={C.tinta} strokeWidth={4} />
      <path d={rough(rectPts(-80, -95, 160, 52, 4), `diah${n}`, 1.5)} fill={C.rojo} />
      <text x={0} y={-55} textAnchor="middle" fontFamily={ANTON} fontSize={38} fill={C.crema}>
        DÍA
      </text>
      <text x={0} y={72} textAnchor="middle" fontFamily={ANTON} fontSize={110} fill={C.tinta}>
        {n}
      </text>
      {check && (
        <path d="M28 62 L48 84 L92 28" fill="none" stroke={C.verde} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </g>
  );
};

/* ---------- PARCHE "VS" ---------- */
export const Vs: React.FC<{f: number; t0: number; x: number; y: number}> = ({f, t0, x, y}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit('vs', f, 2);
  const pts: P[] = Array.from({length: 24}, (_, i) => rotP([0, i % 2 ? -78 : -105], i * 15));
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${-8 + j.r}) scale(${s})`}>
      <path d={rough(pts, 'vs', 3)} fill={C.rojo} stroke={C.crema} strokeWidth={10} paintOrder="stroke" />
      <text x={0} y={34} textAnchor="middle" fontFamily={ANTON} fontSize={96} fill={C.crema}>
        VS
      </text>
    </g>
  );
};
