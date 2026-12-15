import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {C} from './theme';
import {easeInOut, ip} from './lib/anim';
import {OVERLAP, SCENES, SceneKey} from './timeline';
import {HOOK_EXIT, S1Gancho} from './scenes/S1Gancho';
import {S2Local} from './scenes/S2Local';
import {LUPA, S3PorQue} from './scenes/S3PorQue';
import {S4Pasos} from './scenes/S4Pasos';
import {S5Acero} from './scenes/S5Acero';
import {S6Cierre} from './scenes/S6Cierre';
import {S7Placa} from './scenes/S7Placa';
import {AudioTracks} from './AudioTracks';

type Enter = {type: 'none'} | {type: 'iris'; at: [number, number]} | {type: 'wipe'} | {type: 'flash'} | {type: 'whip'};

const ORDER: {key: SceneKey; C: React.FC; enter: Enter}[] = [
  {key: 'hook', C: S1Gancho, enter: {type: 'none'}},
  {key: 'shop', C: S2Local, enter: {type: 'iris', at: [HOOK_EXIT.x, HOOK_EXIT.y]}},
  {key: 'why', C: S3PorQue, enter: {type: 'iris', at: [LUPA.x, LUPA.y]}},
  {key: 'steps', C: S4Pasos, enter: {type: 'wipe'}},
  {key: 'bonus', C: S5Acero, enter: {type: 'flash'}},
  {key: 'close', C: S6Cierre, enter: {type: 'whip'}},
  {key: 'end', C: S7Placa, enter: {type: 'iris', at: [540, 900]}},
];

const Slot: React.FC<{enter: Enter; exitWhip: boolean; dur: number; children: React.ReactNode}> = ({enter, exitWhip, dur, children}) => {
  const f = useCurrentFrame();
  const p = ip(f, [0, OVERLAP], [0, 1], easeInOut);
  const ex = exitWhip ? ip(f, [dur, dur + OVERLAP], [0, 1], easeInOut) : 0;
  let style: React.CSSProperties = {};
  let overlay: React.ReactNode = null;
  if (enter.type === 'iris' && p < 1) {
    const r = p * 2300;
    style = {clipPath: `circle(${r}px at ${enter.at[0]}px ${enter.at[1]}px)`};
    overlay = (
      <div
        style={{
          position: 'absolute',
          left: enter.at[0] - r,
          top: enter.at[1] - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          boxShadow: `0 0 0 ${10 * (1 - p)}px ${C.ice}, 0 0 60px 10px rgba(169,204,255,${0.5 * (1 - p)})`,
          pointerEvents: 'none',
        }}
      />
    );
  } else if (enter.type === 'wipe' && p < 1) {
    const x = -700 + p * 2600;
    style = {clipPath: `polygon(0px 0px, ${x}px 0px, ${x - 700}px 1920px, 0px 1920px)`};
    overlay = (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <polygon points={`${x},0 ${x + 46},0 ${x - 654},1920 ${x - 700},1920`} fill={C.silver} />
        <polygon points={`${x + 46},0 ${x + 64},0 ${x - 636},1920 ${x - 654},1920`} fill={C.ice} opacity={0.8} />
      </svg>
    );
  } else if (enter.type === 'flash' && p < 1) {
    style = {opacity: ip(p, [0, 0.45], [0, 1])};
    overlay = <AbsoluteFill style={{background: '#fff', opacity: (1 - Math.abs(2 * p - 1)) * 0.55}} />;
  } else if (enter.type === 'whip' && p < 1) {
    style = {transform: `translateX(${(1 - p) * 1080}px)`, filter: `blur(${(1 - p) * 18}px)`};
  }
  if (ex > 0) {
    style = {...style, transform: `translateX(${-ex * 1080}px)`, filter: `blur(${ex * 18}px)`};
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      {overlay}
    </AbsoluteFill>
  );
};

export const Reel: React.FC<{withVoice?: boolean; withAudio?: boolean}> = ({withVoice = true, withAudio = true}) => (
  <AbsoluteFill style={{background: C.navy}}>
    {ORDER.map(({key, C: Comp, enter}, i) => {
      const s = SCENES[key];
      const last = i === ORDER.length - 1;
      const dur = s.to - s.from;
      const nextWhip = !last && ORDER[i + 1].enter.type === 'whip';
      return (
        <Sequence key={key} name={key} from={s.from} durationInFrames={dur + (last ? 0 : OVERLAP)}>
          <Slot enter={enter} exitWhip={nextWhip} dur={dur}>
            <Comp />
          </Slot>
        </Sequence>
      );
    })}
    {withAudio && <AudioTracks withVoice={withVoice} />}
  </AbsoluteFill>
);
