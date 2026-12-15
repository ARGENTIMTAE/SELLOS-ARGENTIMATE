import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {easeInOut, ip, keys} from '../lib/anim';
import {useScene} from '../lib/scene';
import {lineById, mouthFor, sec} from '../timeline';
import {MateInHand} from '../components/Mate';
import {Character} from '../components/Character';
import {Globo} from '../components/Globo';
import {ShopWall} from '../components/Shop';
import {Sparkles, SvgLayer} from '../components/Particles';
import {FilmFinish, Layer} from '../components/Stage';

export const S6Cierre: React.FC = () => {
  const {f, g} = useScene('close');
  // gestos diseñados con c1 entrando en 37,4 s: se corren a la voz real
  const t = sec(g) - lineById('c1').start + 37.4;
  const push = 1 + ip(f, [0, 136], [0, 0.07], easeInOut);
  const camX = ip(f, [0, 136], [20, -20], easeInOut);
  const face = {
    mouth: mouthFor('martin', g),
    smile: keys(t, [[37, 0.7], [37.4, 0.5], [40.3, 0.6], [40.6, 0.95]]),
    brow: keys(t, [[37, 0.5], [38.5, 0.35], [40.3, 0.5]]),
    browTilt: 0,
    look: [keys(t, [[37, 0.2], [38.8, 0.2], [39.2, -0.5], [40.3, -0.5], [40.6, 0]]), -0.1] as [number, number],
    squint: keys(t, [[40.3, 0], [40.6, 0.85]]),
  };
  const raise = keys(t, [[37, 0.6], [37.5, 1]]);
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 1000px'}}>
        <Layer depth={0.4} camX={camX} blur={9}>
          <AbsoluteFill style={{transform: 'scale(1.15)', filter: 'brightness(0.75)'}}>
            <ShopWall frame={g} />
          </AbsoluteFill>
        </Layer>
        <Layer depth={1} camX={camX}>
          <div style={{position: 'absolute', left: 130, top: 560}}>
            <Character
              who="martin"
              frame={g}
              width={820}
              face={face}
              headTilt={keys(t, [[37, -2], [39, 3], [40.6, -3]])}
              headTurn={keys(t, [[37, 0.1], [39.2, -0.3], [40.6, 0]])}
              armL={{sh: -22 * raise, el: -112 * raise - 4}}
              itemL={<MateInHand size={230} fill="cebado" fillLevel={1} bombilla={1} steam={1} frame={g} />}
              armR={{sh: 10, el: -8}}
            />
          </div>
        </Layer>
        <SvgLayer>
          <Sparkles frame={f} pts={[[180, 1120], [470, 990], [140, 1380]]} size={26} color={C.ice} />
        </SvgLayer>
        <Layer depth={1} camX={camX}>
          <Globo lineId="c1" globalFrame={g} x={500} y={600} tail={[420, 760]} width={820} fontSize={64} hold={1.2} />
        </Layer>
      </AbsoluteFill>
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};
