import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOut, ip, keys, spr} from '../lib/anim';
import {useScene} from '../lib/scene';
import {mouthFor, sec} from '../timeline';
import {PLAN_LAUGH} from '../voice-plan';
import {MateInHand} from '../components/Mate';
import {Character} from '../components/Character';
import {Globo} from '../components/Globo';
import {Counter, ShopWall} from '../components/Shop';
import {FilmFinish, Layer} from '../components/Stage';

export const S2Local: React.FC = () => {
  const {f, g} = useScene('shop');
  const t = sec(g);

  // Cámara: arranca cerrada sobre el mate de Martín (match cut) y abre; luego sigue a quien habla
  const open = ip(f, [8, 32], [0, 1], easeInOut);
  const zoom = 1.75 - 0.67 * open + ip(t, [11.4, 12.8], [0, 0.05], easeInOut);
  const focusX = 266 + 274 * open;
  const focusY = 1149 - 149 * open;
  const speakerPan = keys(t, [[4, 40], [6.7, 40], [7.1, -50], [8.8, -50], [9.2, 40], [PLAN_LAUGH[0] - 0.25, 40], [PLAN_LAUGH[0] + 0.1, -60], [14, -60]]);
  const camX = (540 - focusX) * (1 - open) * 0 + speakerPan * open;
  const camY = 0;
  const enterM = spr(f, 0, {damping: 16, stiffness: 90});

  // Martín
  const mFace = {
    mouth: mouthFor('martin', g),
    smile: keys(t, [[4, -0.5], [6.6, -0.6], [8.8, -0.2], [9.2, 0.1], [11.4, 0.1], [11.8, 0.35]]),
    brow: keys(t, [[4, 0.1], [6.6, 0.2], [8.8, 0.9], [11.4, 0.7], [11.8, 0.25]]),
    browTilt: keys(t, [[4, 0.8], [6.6, 0.7], [8.7, -0.6], [11.4, -0.5], [11.8, -0.2]]),
    look: [0.8, 0] as [number, number],
  };
  const angryShake = t > 4.7 && t < 6.6 ? Math.sin(g * 1.4) * 6 : 0;
  const shrug = keys(t, [[9.0, 0], [9.4, 1], [11.2, 1], [11.7, 0.3]]);

  // Mariana
  // la risa real de Mariana (audio) manda: PLAN_LAUGH = [inicio, fin]
  const [L0, L1] = PLAN_LAUGH;
  const laugh = keys(t, [[L0 - 0.15, 0], [L0 + 0.08, 1], [L1 + 0.35, 1], [L1 + 0.75, 0.6]]);
  const laughing = t > L0 && t < L1;
  const sFace = {
    mouth: laughing ? 0.35 + 0.45 * Math.abs(Math.sin((t - L0) * 22)) : mouthFor('mariana', g),
    smile: keys(t, [[4, 0.1], [6.0, -0.1], [7.0, 0.2], [8.8, 0.35], [10.6, 0.5]]),
    brow: keys(t, [[4, 0.1], [5.5, 0.4], [7.0, 0.6], [8.8, 0.5], [11.3, 0.3]]),
    browTilt: keys(t, [[4, 0], [5.5, -0.6], [7, -0.2], [9, 0]]),
    look: [-0.8, 0] as [number, number],
    squint: laugh,
    laugh,
  };
  const marianaGesture = keys(t, [[6.8, 0], [7.2, 1], [8.6, 1], [9.0, 0]]);
  const hand2mouth = keys(t, [[L0, 0], [L0 + 0.3, 1], [L1 + 0.35, 1], [L1 + 0.75, 0]]);

  return (
    <AbsoluteFill style={{background: '#0B1B33'}}>
      <AbsoluteFill style={{transformOrigin: `${focusX}px ${focusY}px`, transform: `scale(${zoom})`}}>
        <Layer depth={0.35} camX={camX} camY={camY}>
          <ShopWall frame={f} />
        </Layer>
        {/* Mariana detrás del mostrador */}
        <Layer depth={0.85} camX={camX} camY={camY}>
          <div style={{position: 'absolute', left: 515, top: 640}}>
            <Character
              who="mariana"
              frame={g}
              width={600}
              face={sFace}
              headTilt={-6 * laugh + marianaGesture * 3}
              headTurn={-0.35}
              bounce={laugh}
              armL={{sh: 8 + 24 * marianaGesture - 18 * hand2mouth, el: -8 + 66 * marianaGesture - 130 * hand2mouth, open: marianaGesture > 0.3, wrist: -10 * marianaGesture}}
              armR={{sh: 8, el: -6}}
            />
          </div>
        </Layer>
        {/* Martín */}
        <Layer depth={1} camX={camX} camY={camY}>
          <div style={{position: 'absolute', left: -80, top: 600 + (1 - enterM) * 30}}>
            <Character
              who="martin"
              frame={g}
              width={620}
              face={mFace}
              headTilt={keys(t, [[9, 0], [9.5, 7], [11.4, 7], [11.8, 2]])}
              headTurn={0.45}
              bodyLean={2}
              armL={{sh: -26 - 10 * shrug + angryShake * 0.4, el: -104 - 22 * shrug + angryShake}}
              itemL={<MateInHand size={190} crack={1} crackGlow={0.55} frame={g} />}
              armR={{sh: 8, el: -6}}
            />
          </div>
        </Layer>
        <Layer depth={1.15} camX={camX} camY={camY}>
          <Counter top={1270} />
        </Layer>
        {/* Globos */}
        <Layer depth={1} camX={camX} camY={camY}>
          <Globo lineId="m1" globalFrame={g} x={430} y={620} tail={[270, 700]} width={640} hold={0.3} />
          <Globo lineId="s1" globalFrame={g} x={650} y={620} tail={[745, 730]} width={640} hold={0.15} />
          <Globo lineId="m2" globalFrame={g} x={430} y={620} tail={[270, 700]} width={640} hold={0.9} />
        </Layer>
      </AbsoluteFill>
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};
