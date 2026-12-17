import React from 'react';
import {random} from 'remotion';
import {C, ANTON, P, rough, ellipsePts, rectPts, interpY, rotP, jit, stamp, iv, STEP, Xf, toWorld} from './lib';

// Sombra dura: desplazamiento fijo en pantalla (abajo-derecha), sin blur.
// dx/dy se calculan en el espacio local para que la luz no gire con el objeto.
export const HardShadow: React.FC<{id: string; rot: number; scale?: number; d?: number; op?: number}> = ({id, rot, scale = 1, d = 7, op = 0.55}) => {
  const [dx, dy] = rotP([d / scale, d / scale], -rot);
  return (
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feFlood floodColor={C.tinta} floodOpacity={op} result="c" />
      <feComposite in="c" in2="SourceAlpha" operator="in" result="s" />
      <feOffset in="s" dx={dx} dy={dy} result="o" />
      <feMerge>
        <feMergeNode in="o" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
};

/* ---------------- MATE ---------------- */
// Perfil de calabaza: [y, medio ancho]
const PROFILE: [number, number][] = [
  [-200, 172], [-185, 164], [-160, 160], [-120, 172], [-70, 200], [-10, 228], [50, 240],
  [110, 232], [160, 205], [200, 160], [222, 100], [232, 40], [235, 0],
];
const bodyPts = (): P[] => {
  const right: P[] = [];
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [y0, w0] = PROFILE[i];
    const [y1, w1] = PROFILE[i + 1];
    for (let k = 0; k < 3; k++) {
      const t = k / 3;
      right.push([w0 + (w1 - w0) * t, y0 + (y1 - y0) * t]);
    }
  }
  right.push([0, 235]);
  const left = right.slice(0, -1).map(([x, y]) => [-x, y] as P).reverse();
  return [...right, ...left];
};
const BODY_D = rough(bodyPts(), 'body', 1.8);
const WOOD_PROFILE: [number, number][] = [
  [-200, 150], [-160, 156], [-110, 166], [-50, 176], [10, 180], [70, 176], [130, 164], [180, 146],
  [212, 128], [228, 104], [236, 60], [238, 0]];
const woodPts = (): P[] => {
  const right: P[] = WOOD_PROFILE.map(([y, w]) => [w, y] as P);
  const left = right.slice(0, -1).map(([x, y]) => [-x, y] as P).reverse();
  return [...right, ...left];
};
export const WOOD_D = rough(woodPts(), 'wood', 1.6);
const GRAIN = Array.from({length: 7}, (_, i) => {
  const x0 = -125 + i * 42;
  const pts: P[] = [];
  for (let k = 0; k <= 10; k++) pts.push([x0 + Math.sin(k * 0.9 + i) * 9, -200 + k * 44]);
  return rough(pts, `gr${i}`, 2, false);
});
const BAND_D = rough(rectPts(-260, 82, 520, 66, 8), 'band', 2.2);
const VIROLA_D = rough(rectPts(-176, -208, 352, 16, 8), 'virola', 1);

// Yerba: superficie que pasa de pareja a "montañita" (izquierda alta, hueco a la derecha).
const YX = [-178, -140, -100, -60, -20, 20, 60, 100, 140, 178];
const FLAT = [-214, -222, -226, -223, -227, -224, -228, -224, -221, -214];
const MOUND = [-226, -298, -312, -300, -274, -246, -224, -211, -214, -224];
export const surf = (x: number, t: number) => interpY(YX, FLAT.map((v, i) => v + (MOUND[i] - v) * t), x);

const yerbaD = (t: number) => {
  const pts: P[] = [];
  for (let i = 0; i <= 30; i++) {
    const x = -178 + (356 * i) / 30;
    pts.push([x, surf(x, t) + (random(`ys${i}`) - 0.5) * 7]);
  }
  pts.push([178, -150], [-178, -150]);
  return 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L') + ' Z';
};

type Leaf = {u: number; d: number; r: number; rot: number; palo: boolean; seed: string};
const LEAVES: Leaf[] = Array.from({length: 74}, (_, i) => ({
  u: random(`lu${i}`),
  d: -6 + Math.pow(random(`ld${i}`), 1.6) * 60,
  r: 8 + random(`lr${i}`) * 9,
  rot: random(`lo${i}`) * 360,
  palo: random(`lp${i}`) < 0.16,
  seed: `leaf${i}`,
}));
const leafD = (l: Leaf) => {
  const n = 5 + Math.floor(random(l.seed + 'n') * 3);
  return rough(ellipsePts(0, 0, l.r, l.r * 0.62, n), l.seed, l.r * 0.28);
};
const LEAF_D = LEAVES.map(leafD);

/* ---------------- BOMBILLA ---------------- */
const bombLine = (() => {
  const pts: P[] = [];
  for (let i = 0; i <= 12; i++) pts.push([0, 12 - (552 * i) / 12]);
  for (let i = 1; i <= 5; i++) {
    const t = i / 5;
    const x = 2 * (1 - t) * t * 0 + t * t * 30;
    const y = (1 - t) * (1 - t) * -540 + 2 * (1 - t) * t * -592 + t * t * -612;
    pts.push([x, y]);
  }
  return rough(pts, 'bline', 0.7, false);
})();
const FILTER_BORDER = rough(ellipsePts(0, 14, 45, 28, 22), 'fb', 1.6);
const FILTER_D = rough(ellipsePts(0, 14, 38, 21, 22), 'fi', 1.2);
const VIRO_B = rough(rectPts(-19, -482, 38, 24, 3), 'vb', 1);
const HOLES: P[] = [];
for (let r = 0; r < 3; r++) for (let c = -3; c <= 3; c++) if (Math.abs(c) + r < 5) HOLES.push([c * 9 + (r % 2) * 4.5, 6 + r * 8]);

export const BOMB_TIP: P = [30, -612];

const THUMB_D = rough(
  ellipsePts(78, -646, 80, 33, 24).map(([x, y]) => {
    const p = rotP([x - 78, y + 646], -9);
    return [p[0] + 78, p[1] - 646] as P;
  }),
  'thumb',
  2,
);
const NAIL_D = rough(ellipsePts(24, -660, 22, 15, 12), 'nail', 1.5);
const HAND_D = rough(
  [[118, -688], [190, -712], [290, -730], [380, -740], [400, -600], [330, -560], [230, -548], [160, -566], [128, -604]],
  'hand',
  4,
);

export const Bombilla: React.FC<{f: number; suck?: number; thumb?: boolean; full?: boolean}> = ({suck = -1, thumb, full}) => {
  let suckEls: React.ReactNode = null;
  if (suck >= 0) {
    // líneas de "chupar" que suben y se cortan antes de llegar a ningún lado
    const p = (suck % 20) / 20;
    if (p < (full ? 1 : 0.85)) {
      const y0 = -230 - p * (full ? 400 : 170);
      suckEls = (
        <g stroke={C.tinta} strokeWidth={7} strokeLinecap="round">
          <line x1={-36} y1={y0} x2={-34} y2={y0 - 34} />
          <line x1={38} y1={y0 + 18} x2={37} y2={y0 - 12} />
          <line x1={-34} y1={y0 - 62} x2={-33} y2={y0 - 78} />
          <line x1={37} y1={y0 - 44} x2={38} y2={y0 - 56} />
        </g>
      );
    }
  }
  return (
    <g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={bombLine} stroke={C.crema} strokeWidth={36} />
        <path d={FILTER_BORDER} fill={C.crema} stroke="none" />
        <path d={bombLine} stroke={C.tinta} strokeWidth={24} />
        <path d={bombLine} stroke={C.acero} strokeWidth={18} />
      </g>
      <path d={VIRO_B} fill={C.acero} stroke={C.tinta} strokeWidth={2.5} />
      <line x1={-12} y1={-470} x2={12} y2={-470} stroke={C.tinta} strokeWidth={2} />
      <path d={FILTER_D} fill={C.acero} stroke={C.tinta} strokeWidth={2.5} />
      {HOLES.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.4} fill={C.tinta} />
      ))}
      {suckEls}
      {thumb && (
        <g stroke={C.tinta} strokeWidth={4} strokeLinejoin="round">
          <path d={HAND_D} fill={C.crema} />
          <path d={THUMB_D} fill={C.crema} />
          <path d={NAIL_D} fill={C.crema} strokeWidth={3} />
          <path d="M175 -600 Q215 -590 250 -598" fill="none" strokeWidth={3.5} />
          <path d="M200 -640 Q250 -650 300 -646" fill="none" strokeWidth={3.5} />
        </g>
      )}
    </g>
  );
};

/* ---------------- VENTANA DE CORTE (ver el filtro adentro) ---------------- */
const WIN_PTS = ellipsePts(0, 62, 165, 138, 40);
const WIN_D = rough(WIN_PTS, 'win', 5);
const WIN_BORDER = rough(ellipsePts(0, 62, 176, 149, 40), 'winb', 6);
const WIN_LEAVES = Array.from({length: 26}, (_, i) => ({
  x: (random(`wx${i}`) - 0.5) * 290,
  y: 62 + (random(`wy${i}`) - 0.5) * 240,
  d: rough(ellipsePts(0, 0, 11, 7, 6), `wl${i}`, 3),
  rot: random(`wr${i}`) * 360,
}));
const DUST = Array.from({length: 26}, (_, i) => ({
  sx: (random(`dx${i}`) - 0.5) * 300,
  sy: 62 + (random(`dy${i}`) - 0.5) * 230,
  t0: Math.floor(random(`dt${i}`) * 70),
  d: rough(ellipsePts(0, 0, 6 + random(`ds${i}`) * 5, 5 + random(`dz${i}`) * 3, 6), `dust${i}`, 2),
  ox: (random(`dox${i}`) - 0.5) * 60,
  oy: (random(`doy${i}`) - 0.3) * 26,
}));

/* ---------------- MATE COMPLETO ---------------- */
export type BombState = {x: number; y: number; ang: number; thumb?: boolean; suck?: number; full?: boolean};
type MateProps = Xf & {
  id: string;
  f: number;
  tilt?: number;
  wet?: number;
  bomb?: BombState | null;
  cutT0?: number; // frame en que aparece la ventana de corte
  dustT0?: number;
  pops?: number; // frame en que saltan recortes de yerba
  enterT0?: number;
  kind?: 'calabaza' | 'madera';
  noYerba?: boolean;
  crack?: number;
  cutChildren?: React.ReactNode;
  tool?: React.ReactNode;
};

export const Mate: React.FC<MateProps> = ({id, f, x, y, rot, scale = 1, tilt = 0, wet = 0, bomb, cutT0, dustT0, pops, enterT0, kind = 'calabaza', noYerba, crack = 0, cutChildren, tool}) => {
  const st = enterT0 === undefined ? 1 : stamp(f, enterT0);
  if (st === 0) return null;
  const j = jit(id, f);
  const R = rot + j.r;
  const S = scale * st;
  const shId = `sh-${id}`;
  const bshId = `bsh-${id}`;
  const yclip = `yc-${id}`;
  const wclip = `wc-${id}`;
  const showCut = cutT0 !== undefined && f >= cutT0;
  const cutS = cutT0 !== undefined ? stamp(f, cutT0) : 0;

  const bombEl = tool ?? (bomb ? (
    <g transform={`translate(${bomb.x} ${bomb.y}) rotate(${bomb.ang})`}>
      <Bombilla f={f} suck={bomb.suck} thumb={bomb.thumb} full={bomb.full} />
    </g>
  ) : null);

  // polvo: recortes verdes que viajan hacia el filtro y se pegan ahí
  let dustEls: React.ReactNode = null;
  if (showCut && bomb && dustT0 !== undefined && f >= dustT0) {
    const fx = bomb.x;
    const fy = bomb.y + 14;
    dustEls = DUST.map((d, i) => {
      const lt = f - dustT0 - d.t0;
      if (lt < 0) return null;
      const p = Math.min(1, lt / 22);
      const tx = fx + d.ox * 0.7;
      const ty = fy + d.oy * 0.7;
      const px = d.sx + (tx - d.sx) * p;
      const py = d.sy + (ty - d.sy) * p;
      const jj = jit(`d${i}`, f, 3);
      return (
        <path key={i} d={d.d} transform={`translate(${px + jj.x} ${py + jj.y}) rotate(${jj.r * 30})`} fill={C.verde} stroke={C.tinta} strokeWidth={2} />
      );
    });
  }

  // recortes de yerba que saltan al clavar / revolver
  let popEls: React.ReactNode = null;
  if (pops !== undefined && f >= pops) {
    popEls = Array.from({length: 9}, (_, i) => {
      const cyc = 15;
      const lt = (f - pops + i * 5) % cyc;
      const p = lt / cyc;
      const bx = (random(`pb${i}`) - 0.5) * 260;
      const vx = (random(`pv${i}`) - 0.5) * 120;
      const px = bx + vx * p;
      const py = surf(bx, tilt) - 10 - 160 * p + 210 * p * p;
      return <path key={i} d={LEAF_D[i]} transform={`translate(${px} ${py}) rotate(${p * 200 + i * 40})`} fill={C.verde} stroke={C.tinta} strokeWidth={1.8} />;
    });
  }

  return (
    <g>
      <defs>
        <HardShadow id={shId} rot={R} scale={S} />
        <HardShadow id={bshId} rot={R + (bomb?.ang ?? 0)} scale={S} d={5} />
        <clipPath id={yclip}>
          <path d={yerbaD(tilt)} />
        </clipPath>
        <clipPath id={wclip}>
          <path d={WIN_D} />
        </clipPath>
      </defs>
      <g transform={`translate(${x + j.x} ${y + j.y}) rotate(${R}) scale(${S})`}>
        {/* yerba */}
        {!noYerba && <g filter={`url(#${shId})`}>
          <path d={yerbaD(tilt)} fill={C.verde} stroke={C.crema} strokeWidth={6} />
          {LEAVES.map((l, i) => {
            const lx = -170 + l.u * 340;
            const ly = surf(lx, tilt) + l.d;
            return l.palo ? (
              <rect key={i} x={lx - 2.5} y={ly - 10} width={5} height={20} transform={`rotate(${l.rot} ${lx} ${ly})`} fill={C.kraft} stroke={C.tinta} strokeWidth={1.2} />
            ) : (
              <path key={i} d={LEAF_D[i]} transform={`translate(${lx} ${ly}) rotate(${l.rot})`} fill={C.verde} stroke={C.tinta} strokeWidth={1.6} />
            );
          })}
          {wet > 0 && (
            <g clipPath={`url(#${yclip})`}>
              <g transform={`translate(108 -214) scale(${0.3 + 0.7 * wet})`} stroke={C.tinta} strokeWidth={4} opacity={0.85}>
                {Array.from({length: 14}, (_, i) => (
                  <line key={i} x1={-90 + i * 13} y1={-60} x2={-130 + i * 13} y2={60} />
                ))}
              </g>
            </g>
          )}
        </g>}
        {popEls}
        {/* bombilla (queda detrás de la calabaza) */}
        {bombEl && <g filter={`url(#${bshId})`}>{bombEl}</g>}
        {/* calabaza */}
        {kind === 'madera' ? (
          <g filter={`url(#${shId})`}>
            <path d={WOOD_D} fill={C.kraft} stroke={C.crema} strokeWidth={16} strokeLinejoin="round" />
            <path d={WOOD_D} fill={C.kraft} stroke={C.tinta} strokeWidth={3} />
            <g clipPath="url(#woodclip)">
              {GRAIN.map((d, i) => (
                <path key={i} d={d} fill="none" stroke={C.tinta} strokeWidth={2.5} opacity={0.55} />
              ))}
              <path d="M-200 150 L200 150" stroke={C.tinta} strokeWidth={4} />
              <path d="M-200 166 L200 166" stroke={C.tinta} strokeWidth={2} />
              <rect x={-200} y={196} width={400} height={60} fill={C.tinta} />
            </g>
            <path d={VIROLA_D} fill={C.acero} stroke={C.tinta} strokeWidth={2.5} />
          </g>
        ) : (
        <g filter={`url(#${shId})`}>
          <path d={BODY_D} fill={C.tinta} stroke={C.crema} strokeWidth={16} strokeLinejoin="round" />
          <path d={BODY_D} fill={C.tinta} />
          {crack > 0 && (
            <path
              d="M-70 -192 L-52 -150 L-78 -112 L-48 -70 L-70 -30 L-40 10 L-62 50"
              fill="none"
              stroke={C.crema}
              strokeWidth={6}
              strokeLinejoin="miter"
              pathLength={1}
              strokeDasharray={`${crack} 1`}
            />
          )}
          <g clipPath="url(#mclip)">
            <path d={BAND_D} fill={C.kraft} />
            <path d="M-260 94 L260 94" stroke={C.crema} strokeWidth={3} strokeDasharray="12 9" />
            <path d="M-260 137 L260 137" stroke={C.crema} strokeWidth={3} strokeDasharray="12 9" />
            <path d="M-260 82 L260 82 M-260 148 L260 148" stroke={C.tinta} strokeWidth={3} />
          </g>
          <path d={VIROLA_D} fill={C.acero} stroke={C.tinta} strokeWidth={2.5} />
        </g>
        )}
        {/* ventana de corte: se ve el filtro adentro */}
        {showCut && (
          <g transform={`translate(0 62) scale(${cutS}) translate(0 -62)`}>
            <path d={WIN_BORDER} fill={C.crema} />
            <path d={WIN_D} fill={C.kraft} stroke={C.tinta} strokeWidth={3} />
            <g clipPath={`url(#${wclip})`}>
              {cutChildren !== undefined ? (
                <>
                  {cutChildren}
                  {bombEl}
                </>
              ) : (
                <>
                  {WIN_LEAVES.map((l, i) => (
                    <path key={i} d={l.d} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`} fill={C.verde} stroke={C.tinta} strokeWidth={1.5} />
                  ))}
                  {bombEl}
                  {dustEls}
                </>
              )}
            </g>
          </g>
        )}
      </g>
    </g>
  );
};


/* ---------------- TERMO ---------------- */
// origen local = punta del pico
const T_BODY = rough(rectPts(15, 140, 160, 440, 6), 'tb', 2);
const T_SHOULDER = rough([[15, 142], [45, 84], [145, 84], [175, 142]], 'ts', 1.5);
const T_NECK = rough(rectPts(50, 28, 90, 60, 3), 'tn', 1.2);
const T_SPOUT = rough([[52, 30], [0, 0], [-3, 14], [52, 64]], 'tsp', 1.2);
const T_BAND = rough(rectPts(15, 300, 160, 62, 5), 'tband', 1.6);
export const Termo: React.FC<{id: string; f: number; x: number; y: number; rot: number}> = ({id, f, x, y, rot}) => {
  const j = jit(id, f);
  const R = rot + j.r;
  return (
    <g>
      <defs>
        <HardShadow id={`sh-${id}`} rot={R} />
      </defs>
      <g transform={`translate(${x + j.x} ${y + j.y}) rotate(${R})`} filter={`url(#sh-${id})`}>
        <g stroke={C.crema} strokeWidth={14} strokeLinejoin="round">
          <path d="M175 200 L222 215 L222 420 L175 440" fill="none" />
          <path d={T_BODY} fill={C.crema} />
          <path d={T_SHOULDER} fill={C.crema} />
          <path d={T_NECK} fill={C.crema} />
          <path d={T_SPOUT} fill={C.crema} />
        </g>
        <path d="M175 200 L222 215 L222 420 L175 440" fill="none" stroke={C.rojo} strokeWidth={18} strokeLinejoin="round" />
        <g fill={C.rojo} stroke={C.tinta} strokeWidth={2.5}>
          <path d={T_BODY} />
          <path d={T_SHOULDER} />
          <path d={T_NECK} />
          <path d={T_SPOUT} />
        </g>
        <path d={T_BAND} fill={C.crema} stroke={C.tinta} strokeWidth={2.5} />
        <path d="M30 318 L160 318 M30 344 L160 344" stroke={C.tinta} strokeWidth={4} />
        <path d="M50 60 L140 60" stroke={C.tinta} strokeWidth={3} />
      </g>
    </g>
  );
};

// Chorro de agua: tiras de papel crema que crecen del pico al hueco.
export const Chorro: React.FC<{f: number; from: P; to: P; grow: number; cut: number}> = ({f, from, to, grow, cut}) => {
  const N = 8;
  const segs: React.ReactNode[] = [];
  const pt = (t: number): P => {
    // curva: sale hacia la izquierda y cae
    const cx = from[0] - 70;
    const cy = from[1] + 40;
    const x = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * cx + t * t * to[0];
    const yy = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * cy + t * t * to[1];
    return [x, yy];
  };
  for (let i = 0; i < N; i++) {
    const t0 = i / N;
    const t1 = (i + 1) / N + 0.02;
    if (t0 >= grow || t0 < cut) continue;
    const a = pt(t0);
    const b = pt(Math.min(t1, grow + 0.02));
    const w = 15 - i * 0.6;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const nx = -Math.sin(ang) * w;
    const ny = Math.cos(ang) * w;
    const jj = jit(`ch${i}`, f, 2);
    const pts: P[] = [
      [a[0] + nx + jj.x, a[1] + ny],
      [b[0] + nx * 0.9, b[1] + ny * 0.9 + jj.y],
      [b[0] - nx * 0.9, b[1] - ny * 0.9],
      [a[0] - nx - jj.x, a[1] - ny],
    ];
    segs.push(<path key={i} d={rough(pts, `chs${i}${Math.floor(f / STEP)}`, 2.5)} fill={C.crema} stroke={C.tinta} strokeWidth={2.5} strokeLinejoin="round" />);
  }
  const splash =
    grow >= 1 && cut < 0.9
      ? Array.from({length: 5}, (_, i) => {
          const jj = jit(`spl${i}`, f, 6);
          const a = -150 + i * 30 + jj.r * 4;
          const p = rotP([34 + jj.x, 0], a);
          return <path key={i} d={rough(ellipsePts(0, 0, 9, 6, 6), `sp${i}`, 2)} transform={`translate(${to[0] + p[0]} ${to[1] + p[1]})`} fill={C.crema} stroke={C.tinta} strokeWidth={2} />;
        })
      : null;
  return (
    <g>
      {segs}
      {splash}
    </g>
  );
};

/* ---------------- NUBE DE DIBUJO ---------------- */
const CLOUD_D = rough(
  Array.from({length: 64}, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    const r = 1 + 0.13 * Math.abs(Math.sin(a * 4.5));
    return [Math.cos(a) * 125 * r, Math.sin(a) * 92 * r] as P;
  }),
  'cloud',
  2,
);
export const Cloud: React.FC<{f: number; t0: number; x: number; y: number; tail: P; text?: string; size?: number}> = ({f, t0, x, y, tail, text = '?', size = 160}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit('cloud', f);
  const mid = (k: number): P => [tail[0] + (x - tail[0]) * k, tail[1] + (y - tail[1]) * k];
  const b1 = mid(0.28);
  const b2 = mid(0.5);
  return (
    <g filter="url(#sh-flat)">
      <circle cx={b1[0]} cy={b1[1]} r={13} fill={C.crema} stroke={C.tinta} strokeWidth={4} />
      <circle cx={b2[0]} cy={b2[1]} r={22} fill={C.crema} stroke={C.tinta} strokeWidth={4} />
      <g transform={`translate(${x + j.x} ${y + j.y}) rotate(${j.r * 2}) scale(${s})`}>
        <path d={CLOUD_D} fill={C.crema} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
        <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={ANTON} fontSize={size} fill={C.rojo}>
          {text}
        </text>
      </g>
    </g>
  );
};

/* ---------------- SELLO DE GOMA ---------------- */
export const RubberStamp: React.FC<{id: string; f: number; t0: number; x: number; y: number; rot: number; text: string; color: string; w: number; h: number; size: number}> = ({id, f, t0, x, y, rot, text, color, w, h, size}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit(id, f, 0.6);
  const k = Math.floor((f - t0) / STEP + 1e-6);
  const outer = rough(rectPts(-w / 2, -h / 2, w, h, 6), id + 'o', 3);
  const inner = rough(rectPts(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 6), id + 'i', 2.5);
  return (
    <g transform={`translate(${x + j.x} ${y + j.y}) rotate(${rot + j.r})`}>
      <defs>
        <filter id={`${id}-sp`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 0 0 0 -3.1" />
        </filter>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={-w} y={-h} width={w * 2} height={h * 2}>
          <rect x={-w} y={-h} width={w * 2} height={h * 2} fill="white" />
          <rect x={-w} y={-h} width={w * 2} height={h * 2} filter={`url(#${id}-sp)`} />
        </mask>
      </defs>
      {k < 2 && (
        <g stroke={C.tinta} strokeWidth={8} strokeLinecap="round">
          {[-150, -110, -70, 30, 70, 110, 160, 200].map((a, i) => {
            const p1 = rotP([w * 0.62, 0], a);
            const p2 = rotP([w * 0.62 + 50, 0], a);
            return <line key={i} x1={p1[0]} y1={p1[1] * (h / w) * 1.6} x2={p2[0]} y2={p2[1] * (h / w) * 1.6} />;
          })}
        </g>
      )}
      <g transform={`scale(${s})`} mask={`url(#${id}-m)`}>
        <path d={outer} fill="none" stroke={color} strokeWidth={11} strokeLinejoin="round" />
        <path d={inner} fill="none" stroke={color} strokeWidth={4} />
        {text.split('\n').map((ln, i, arr) => (
          <text key={i} x={0} y={size * 0.36 + (i - (arr.length - 1) / 2) * size * 1.02} textAnchor="middle" fontFamily={ANTON} fontSize={size} fill={color} letterSpacing={4}>
            {ln}
          </text>
        ))}
      </g>
    </g>
  );
};

/* ---------------- FLECHA DE PAPEL ---------------- */
export const Arrow: React.FC<{id: string; f: number; t0: number; from: P; to: P}> = ({id, f, t0, from, to}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit(id, f);
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const ang = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  const pts: P[] = [[0, -20], [L - 80, -24], [L - 84, -56], [L, 0], [L - 86, 56], [L - 80, 22], [0, 20]];
  const d = rough(pts, id, 2.5);
  return (
    <g filter="url(#sh-flat)" transform={`translate(${from[0] + j.x} ${from[1] + j.y}) rotate(${ang + j.r}) scale(${s})`}>
      <path d={d} fill={C.crema} stroke={C.crema} strokeWidth={14} strokeLinejoin="round" />
      <path d={d} fill={C.rojo} />
    </g>
  );
};

/* ---------------- RESTOS DE PAPEL ARRANCADO ---------------- */
export const Scraps: React.FC<{f: number; t0: number; items: {x: number; y: number; w: number; h: number; rot: number}[]}> = ({f, t0, items}) => {
  if (f < t0) return null;
  return (
    <g filter="url(#sh-small)">
      {items.map((it, i) => {
        const pts: P[] = [
          [0, 0], [it.w * 0.3, 4], [it.w * 0.55, -2], [it.w, 3], [it.w * 0.9, it.h * 0.45], [it.w * 0.7, it.h * 0.7],
          [it.w * 0.45, it.h], [it.w * 0.2, it.h * 0.65], [4, it.h * 0.85],
        ];
        return <path key={i} d={rough(pts, `scr${i}`, 6)} transform={`translate(${it.x} ${it.y}) rotate(${it.rot})`} fill={C.crema} />;
      })}
    </g>
  );
};

/* ---------------- CANDADO ---------------- */
const LOCK_BODY = rough(rectPts(-82, -6, 164, 132, 5), 'lock', 2.5);
const KEYHOLE = rough([[-7, 52], [-14, 92], [14, 92], [7, 52]], 'kh', 1);
export const Candado: React.FC<{f: number; t0: number; x: number; y: number; scale?: number; shake?: boolean}> = ({f, t0, x, y, scale = 1, shake}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit('lock', f, 1.2);
  const k = Math.floor(f / STEP);
  const sh = shake ? (k % 2 === 0 ? 7 : -7) : 0;
  const arc = 'M-50 4 L-50 -62 A50 50 0 0 1 50 -62 L50 4';
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${j.r * 2 + sh}) scale(${scale * s})`}>
      <path d={arc} fill="none" stroke={C.crema} strokeWidth={40} strokeLinecap="round" />
      <path d={arc} fill="none" stroke={C.tinta} strokeWidth={27} strokeLinecap="round" />
      <path d={arc} fill="none" stroke={C.acero} strokeWidth={21} strokeLinecap="round" />
      <path d={LOCK_BODY} fill={C.rojo} stroke={C.crema} strokeWidth={12} strokeLinejoin="round" />
      <path d={LOCK_BODY} fill={C.rojo} stroke={C.tinta} strokeWidth={2.5} />
      <circle cx={0} cy={48} r={15} fill={C.tinta} />
      <path d={KEYHOLE} fill={C.tinta} />
      <path d="M-66 12 L66 12 M-66 112 L66 112" stroke={C.crema} strokeWidth={3} strokeDasharray="8 7" />
    </g>
  );
};

/* ---------------- ÍCONO "NO REVOLVER" ---------------- */
export const NoStir: React.FC<{f: number; t0: number; x: number; y: number}> = ({f, t0, x, y}) => {
  const s = stamp(f, t0);
  if (!s) return null;
  const j = jit('nostir', f);
  const arcA = 'M-100 -10 A104 104 0 0 1 80 -66';
  const arcB = 'M100 10 A104 104 0 0 1 -80 66';
  const head = (px: number, py: number, a: number) => {
    const pts: P[] = [[0, -22], [34, 0], [0, 22]];
    return <path d={rough(pts, `hd${a}`, 1.5)} transform={`translate(${px} ${py}) rotate(${a})`} fill={C.tinta} stroke={C.crema} strokeWidth={6} strokeLinejoin="round" paintOrder="stroke" />;
  };
  const strip = (a: number, seed: string) => (
    <path d={rough(rectPts(-125, -15, 250, 30, 6), seed, 2.5)} transform={`rotate(${a})`} fill={C.rojo} stroke={C.crema} strokeWidth={8} paintOrder="stroke" />
  );
  return (
    <g filter="url(#sh-flat)" transform={`translate(${x + j.x} ${y + j.y}) rotate(${j.r}) scale(${s})`}>
      <g fill="none" strokeLinecap="round">
        <path d={arcA} stroke={C.crema} strokeWidth={30} />
        <path d={arcB} stroke={C.crema} strokeWidth={30} />
        <path d={arcA} stroke={C.tinta} strokeWidth={16} />
        <path d={arcB} stroke={C.tinta} strokeWidth={16} />
      </g>
      {head(80, -66, 50)}
      {head(-80, 66, 230)}
      {strip(38, 'xs1')}
      {strip(-38, 'xs2')}
    </g>
  );
};

/* defs comunes: sombras sin rotación */
export const CommonDefs: React.FC = () => (
  <defs>
    <HardShadow id="sh-flat" rot={0} />
    <HardShadow id="sh-small" rot={0} d={4} />
    <clipPath id="mclip">
      <path d={BODY_D} />
    </clipPath>
    <clipPath id="woodclip">
      <path d={WOOD_D} />
    </clipPath>
  </defs>
);

export {iv, toWorld};
