import React from 'react';
import {AbsoluteFill} from 'remotion';
import {easeInOut, ip, keys, spr} from '../lib/anim';
import {useScene} from '../lib/scene';
import {mouthFor, sec} from '../timeline';
import {MateInHand} from '../components/Mate';
import {Character} from '../components/Character';
import {Globo} from '../components/Globo';
import {Counter, ShopWall} from '../components/Shop';
import {FilmFinish, Layer} from '../components/Stage';

export const S2Local: React.FC = () => {
  const {f, g} = useScene('shop');
  const t = sec(g);

  // Cámara: arranca cerrada sobre el mate de Martín (match cut) y abre; luego sigue a quien habla
  const open = ip(f, [8, 36], [0, 1], easeInOut);
  const zoom = 1.75 - 0.67 * open + ip(t, [11.4, 12.8], [0, 0.05], easeInOut);
  const focusX = 296 + 244 * open;
  const focusY = 1149 - 149 * open;
  const speakerPan = keys(t, [[4, 40], [6.7, 40], [7.1, -50], [8.8, -50], [9.2, 40], [11.3, 40], [11.6, -60], [13, -60]]);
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

  // Sofi
  const laugh = keys(t, [[11.3, 0], [11.55, 1], [12.9, 1], [13.3, 0.6]]);
  const sFace = {
    mouth: mouthFor('sofi', g),
    smile: keys(t, [[4, 0.1], [6.0, -0.1], [7.0, 0.2], [8.8, 0.35], [10.6, 0.5]]),
    brow: keys(t, [[4, 0.1], [5.5, 0.4], [7.0, 0.6], [8.8, 0.5], [11.3, 0.3]]),
    browTilt: keys(t, [[4, 0], [5.5, -0.6], [7, -0.2], [9, 0]]),
    look: [-0.8, 0] as [number, number],
    squint: laugh,
    laugh,
  };
  const sofiGesture = keys(t, [[6.8, 0], [7.2, 1], [8.6, 1], [9.0, 0]]);
  const hand2mouth = keys(t, [[11.4, 0], [11.7, 1], [12.9, 1], [13.3, 0]]);

  return (
    <AbsoluteFill style={{background: '#0B1B33'}}>
      <AbsoluteFill style={{transformOrigin: `${focusX}px ${focusY}px`, transform: `scale(${zoom})`}}>
        <Layer depth={0.35} camX={camX} camY={camY}>
          <ShopWall frame={f} />
        </Layer>
        {/* Sofi detrás del mostrador */}
        <Layer depth={0.85} camX={camX} camY={camY}>
          <div style={{position: 'absolute', left: 490, top: 640}}>
            <Character
              who="sofi"
              frame={g}
              width={600}
              face={sFace}
              headTilt={-6 * laugh + sofiGesture * 3}
              headTurn={-0.35}
              bounce={laugh}
              armR={{sh: 10 - 40 * sofiGesture, el: -20 - 70 * sofiGesture, open: sofiGesture > 0.3, wrist: -20 * sofiGesture}}
              armL={{sh: 8 - 18 * hand2mouth, el: -8 - 132 * hand2mouth, wrist: 10}}
            />
          </div>
        </Layer>
        {/* Martín */}
        <Layer depth={1} camX={camX} camY={camY}>
          <div style={{position: 'absolute', left: -50, top: 600 + (1 - enterM) * 30}}>
            <Character
              who="martin"
              frame={g}
              width={620}
              face={mFace}
              headTilt={keys(t, [[9, 0], [9.5, 7], [11.4, 7], [11.8, 2]])}
              headTurn={0.45}
              bodyLean={2}
              armL={{sh: -26 + angryShake * 0.4, el: -104 + angryShake}}
              itemL={<MateInHand size={190} crack={1} crackGlow={0.55} frame={g} />}
              armR={{sh: 10 - 34 * shrug, el: -10 - 80 * shrug, open: shrug > 0.3, wrist: -30 * shrug}}
            />
          </div>
        </Layer>
        <Layer depth={1.15} camX={camX} camY={camY}>
          <Counter top={1270} />
        </Layer>
        {/* Globos */}
        <Layer depth={1} camX={camX} camY={camY}>
          <Globo lineId="m1" globalFrame={g} x={420} y={640} tail={[300, 860]} width={620} hold={0.3} />
          <Globo lineId="s1" globalFrame={g} x={680} y={660} tail={[770, 900]} width={620} hold={0.15} />
          <Globo lineId="m2" globalFrame={g} x={420} y={640} tail={[300, 860]} width={620} hold={0.9} />
        </Layer>
      </AbsoluteFill>
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};
