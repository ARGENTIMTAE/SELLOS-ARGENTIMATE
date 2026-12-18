import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, Audio, staticFile} from 'remotion';
import VOCES from './voces.json';
import {C, W, H, P, stepF, iv, toWorld, rotP, Xf} from './lib';
import {Kraft, Grain, Paper, Tape, Big, Typed} from './paper';
import {CommonDefs, Scraps, BOMB_TIP, BombState, HardShadow} from './objects';

export const Layer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <CommonDefs />
    {children}
  </svg>
);

export const useF = () => stepF(useCurrentFrame());

export const bombTipWorld = (m: Xf, b: BombState): P => {
  const local = rotP(BOMB_TIP, b.ang);
  return toWorld([b.x + local[0], b.y + local[1]], m);
};
export const bombPointWorld = (m: Xf, b: BombState, dist: number): P => {
  const local = rotP([0, -dist], b.ang);
  return toWorld([b.x + local[0], b.y + local[1]], m);
};

// Objeto suelto en el mundo, con sombra dura que no gira.
export const Placed: React.FC<{id: string; x: number; y: number; rot?: number; scale?: number; children: React.ReactNode}> = ({id, x, y, rot = 0, scale = 1, children}) => (
  <g>
    <defs>
      <HardShadow id={`pl-${id}`} rot={rot} scale={scale} />
    </defs>
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} filter={`url(#pl-${id})`}>
      {children}
    </g>
  </g>
);

/* Título de gancho (escena 1); en la escena 2 se arranca con rip={0}. */
export const HookTitle: React.FC<{f: number; t0: number; rip?: number; line: string; tape: string; size?: number}> = ({f, t0, rip, line, tape, size = 168}) => {
  let extra = '';
  let shadow = 7;
  let rotAdd = 0;
  if (rip !== undefined && f >= rip) {
    const lt = f - rip;
    const lift = Math.min(1, lt / 5);
    const yank = iv(lt, 5, 15, 0, 1);
    shadow = 7 + 9 * lift;
    rotAdd = -4 * lift - 26 * yank;
    extra = `translate(${-1400 * yank}px, ${-30 * lift - 260 * yank}px) scale(${1 + 0.04 * lift})`;
  }
  return (
    <Paper id="hook" f={f} t0={t0} x={80} y={285} rot={-2.5 + rotAdd} shadow={shadow} extra={extra} pad="18px 40px 30px">
      <Big size={size}>{line}</Big>
      <div style={{marginTop: -8, marginLeft: 50}}>
        <Tape size={size} rot={-4}>
          {tape}
        </Tape>
      </div>
    </Paper>
  );
};

export const RipScraps: React.FC<{f: number}> = ({f}) => (
  <Scraps
    f={f}
    t0={7.5}
    items={[
      {x: 82, y: 300, w: 120, h: 70, rot: -8},
      {x: 640, y: 286, w: 90, h: 46, rot: 6},
      {x: 150, y: 560, w: 70, h: 60, rot: 20},
      {x: 870, y: 520, w: 110, h: 54, rot: -14},
    ]}
  />
);

export const SpoilerCard: React.FC<{f: number; t0?: number; tape: string; bottom: string; tapeSize?: number; bottomSize?: number}> = ({f, t0 = 18, tape, bottom, tapeSize = 166, bottomSize = 140}) => (
  <Paper id="spoiler" f={f} t0={t0} x={70} y={300} rot={-2} pad="22px 46px 34px">
    <Big size={96} color={C.rojo}>
      Spoiler:
    </Big>
    <div style={{margin: '2px 0 6px -14px'}}>
      <Tape size={tapeSize} rot={-3.5}>
        {tape}
      </Tape>
    </div>
    <Big size={bottomSize}>{bottom}</Big>
  </Paper>
);

export const Header: React.FC<{f: number; text: string; sub?: string[]; t0?: number}> = ({f, text, sub, t0 = 2.5}) => (
  <>
    <Paper id="hdr" f={f} t0={t0} x={60} y={280} rot={-3} pad="14px 30px 18px">
      <Big size={120}>{text}</Big>
    </Paper>
    {sub && (
      <Paper id="hdrsub" f={f} t0={t0 + 5} x={86} y={455} rot={1.5} pad="10px 22px">
        {sub.map((s, i) => (
          <Typed key={i} size={40}>
            {s}
          </Typed>
        ))}
      </Paper>
    )}
  </>
);

export const Note: React.FC<{id: string; f: number; t0: number; x: number; y: number; rot?: number; lines: string[]; size?: number}> = ({id, f, t0, x, y, rot = -2, lines, size = 40}) => (
  <Paper id={id} f={f} t0={t0} x={x} y={y} rot={rot} pad="10px 22px">
    {lines.map((s, i) => (
      <Typed key={i} size={size}>
        {s}
      </Typed>
    ))}
  </Paper>
);

/* Cierre: cartel grande + URL; zona libre para logo x 760–1060, y 1270–1570. */
export const Closing: React.FC<{f: number; l1: string; l2: string; tape: string; tapeSize?: number; children?: React.ReactNode}> = ({f, l1, l2, tape, tapeSize = 136, children}) => (
  <AbsoluteFill>
    <Layer>{children}</Layer>
    <Paper id="close" f={f} t0={2.5} x={60} y={290} rot={-1.8} pad="22px 44px 34px">
      <Big size={150}>{l1}</Big>
      <Big size={112}>{l2}</Big>
      <div style={{marginTop: 8, marginLeft: -10}}>
        <Tape size={tapeSize} rot={-3}>
          {tape}
        </Tape>
      </div>
    </Paper>
    <Paper id="url" f={f} t0={12.5} x={590} y={1075} rot={2.5} pad="14px 28px" style={{border: `3px dashed ${C.tinta}`}}>
      <Typed size={50}>argentimate.com</Typed>
    </Paper>
  </AbsoluteFill>
);

/* Estructura fija de 24 s: 0–3, 3–6, 6–11, 11–17, 17–21, 21–24. */
export const SCENES = [
  [0, 90],
  [90, 90],
  [180, 150],
  [330, 180],
  [510, 120],
  [630, 90],
] as const;

export const SixScenes: React.FC<{scenes: React.FC[]; durs?: number[]}> = ({scenes, durs}) => {
  const d = durs ?? SCENES.map((x) => x[1]);
  const starts = d.map((_, i) => d.slice(0, i).reduce((a, b) => a + b, 0));
  return (
  <AbsoluteFill style={{background: C.kraft}}>
    <Kraft />
    {scenes.map((S, i) => (
      <Sequence key={i} from={starts[i]} durationInFrames={d[i]}>
        <S />
      </Sequence>
    ))}
    <Grain />
  </AbsoluteFill>
  );
};

/* Voces grabadas: audio + volumen por cuadro para mover la boca */
export type Voz = keyof typeof VOCES;
export const vozLen = (v: Voz) => (VOCES[v] as number[]).length;
// amplitud (0..1) de la voz v en el frame f de la escena si arrancó en start; -1 si no está sonando
export const amp = (v: Voz, f: number, start: number) => {
  const env = VOCES[v] as number[];
  const i = Math.floor(f - start);
  return i < 0 || i >= env.length ? -1 : env[i];
};
export const Voice: React.FC<{v: Voz; at: number}> = ({v, at}) => (
  <Sequence from={at} durationInFrames={vozLen(v) + 2}>
    <Audio src={staticFile(`voces/${v}.mp3`)} />
  </Sequence>
);
