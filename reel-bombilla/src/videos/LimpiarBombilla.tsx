import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, P, iv, rotP, Xf} from '../lib';
import {Paper, Big, PriceTag, Tape} from '../paper';
import {Mate, RubberStamp, Chorro, Bombilla, HardShadow, BombState} from '../objects';
import {Lupa, TuboZoom, Olla, Caja, Cepillo} from '../objects2';
import {Layer, useF, HookTitle, RipScraps, SpoilerCard, Header, Note, Closing, SixScenes} from '../kit';

// Bombilla grande suelta en escena
const BB = {x: 400, y: 1540, ang: 6, s: 1.45};
const tubeAt = (d: number): P => {
  const p = rotP([0, -d * BB.s], BB.ang);
  return [BB.x + p[0], BB.y + p[1]];
};
const BigBomb: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs>
      <HardShadow id="bb-sh" rot={BB.ang} scale={BB.s} />
    </defs>
    <g transform={`translate(${BB.x} ${BB.y}) rotate(${BB.ang}) scale(${BB.s})`} filter="url(#bb-sh)">
      <Bombilla f={f} />
    </g>
  </g>
);
const LUPA: P = [800, 1060];
const Zoom: React.FC<{f: number; t0: number; dirt: number; brushY?: number}> = ({f, t0, dirt, brushY}) => {
  const a = tubeAt(300);
  return (
    <>
      {f >= t0 && <line x1={a[0] + 20} y1={a[1]} x2={LUPA[0] - 200} y2={LUPA[1]} stroke={C.tinta} strokeWidth={5} strokeDasharray="14 10" />}
      <Lupa id="lu" f={f} t0={t0} x={LUPA[0]} y={LUPA[1]} r={190} handle={60}>
        <TuboZoom f={f} dirt={dirt} brushY={brushY} />
      </Lupa>
    </>
  );
};

const S1: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <BigBomb f={f} />
        <Zoom f={f} t0={30} dirt={1} />
      </Layer>
      <HookTitle f={f} t0={12.5} line="¿Tu bombilla" tape="TIRA MENOS?" size={150} />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <RipScraps f={f} />
        <BigBomb f={f} />
        <Zoom f={f} t0={-10} dirt={1} />
      </Layer>
      <HookTitle f={f} t0={-10} rip={0} line="¿Tu bombilla" tape="TIRA MENOS?" size={150} />
      <SpoilerCard f={f} tape="ESTÁ SUCIA" bottom="por dentro" tapeSize={150} />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useF();
  const hit = tubeAt(380);
  return (
    <AbsoluteFill>
      <Layer>
        <BigBomb f={f} />
        {f >= 15 && f < 140 && <Chorro f={f} from={[-40, 560]} to={hit} grow={iv(f, 15, 25, 0, 1)} cut={iv(f, 130, 140, 0, 1)} />}
        <Zoom f={f} t0={-10} dirt={1} />
      </Layer>
      <Header f={f} text="El error" sub={['enjuagarla solo', 'por fuera']} />
      <Note id="n3" f={f} t0={85} x={600} y={1290} lines={['adentro sigue igual']} />
      <Layer>
        <RubberStamp id="no" f={f} t0={75} x={800} y={600} rot={-12} text="ASÍ NO" color={C.rojo} w={380} h={170} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useF();
  const phaseA = f < 80;
  // A: cepillito entrando y saliendo por el caño
  const bp = phaseA && f >= 8 ? Math.sin(((f - 8) / 20) * Math.PI * 2) : 0;
  const brushD = 330 + bp * 150;
  const bpt = tubeAt(brushD);
  const dirt = 1 - iv(f, 10, 70, 0, 1);
  return (
    <AbsoluteFill>
      <Layer>
        {phaseA ? (
          <>
            <BigBomb f={f} />
            {f >= 8 && (
              <g transform={`translate(${bpt[0]} ${bpt[1]}) rotate(${BB.ang})`} filter="url(#sh-flat)">
                <Cepillo f={f} />
              </g>
            )}
            <Zoom f={f} t0={-10} dirt={dirt} brushY={f >= 8 ? bp * 120 : undefined} />
          </>
        ) : (
          <>
            <Olla f={f} x={520} y={1130} t0={82.5} />
            <Caja f={f} x={790} y={880} rot={-35 + ((Math.floor(f / 2.5) % 2) * 6)} pour={f >= 92 && f < 125} />
          </>
        )}
      </Layer>
      <PriceTag id="pa" f={f} t0={2.5} x={50} y={272} rot={-2} n="A">
        Cepillito por dentro
      </PriceTag>
      <PriceTag id="pb" f={f} t0={82.5} x={64} y={405} rot={1.5} n="B">
        Olla con agua hirviendo y bicarbonato
      </PriceTag>
      <Layer>
        <RubberStamp id="si" f={f} t0={130} x={250} y={900} rot={-9} text="ASÍ SÍ" color={C.verde} w={380} h={176} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useF();
  const M: Xf = {x: 540, y: 1250, rot: 0};
  const b: BombState = {x: 0, y: 110, ang: 3, suck: f >= 8 ? f - 8 : -1, full: true};
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...M} bomb={b} wet={1} tilt={0.5} />
      </Layer>
      <Paper id="t5" f={f} t0={2.5} x={60} y={285} rot={-2} pad="16px 36px 26px">
        <Big size={130}>Y vuelve</Big>
        <div style={{marginTop: 4, marginLeft: 20}}>
          <Tape size={130} rot={-3}>
            A TIRAR
          </Tape>
        </div>
      </Paper>
      <Note id="n5" f={f} t0={30} x={640} y={760} rot={3} lines={['como nueva']} size={46} />
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const f = useF();
  return (
    <Closing f={f} l1="Mandáselo" l2="al que nunca" tape="LA LAVÓ">
      <Mate id="m" f={f} x={340} y={1330} rot={-6} scale={0.8} bomb={{x: 110, y: 130, ang: 10}} tilt={1} wet={1} />
    </Closing>
  );
};

export const LimpiarBombilla: React.FC = () => <SixScenes scenes={[S1, S2, S3, S4, S5, S6]} />;
