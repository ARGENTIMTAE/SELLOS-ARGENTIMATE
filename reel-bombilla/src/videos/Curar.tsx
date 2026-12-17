import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, P, iv, toWorld, Xf} from '../lib';
import {Paper, Big, PriceTag} from '../paper';
import {Mate, Cloud, RubberStamp, Arrow, Termo, Chorro, BombState} from '../objects';
import {Cuchara, Raspaditos, Reloj, Dia} from '../objects2';
import {Layer, useF, HookTitle, RipScraps, SpoilerCard, Header, Note, Closing, SixScenes, bombTipWorld} from '../kit';

const MC: Xf = {x: 540, y: 1250, rot: 0};
const M3: Xf = {x: 540, y: 1150, rot: 0};
const B1: BombState = {x: 0, y: 110, ang: 3};

const NuevoTag: React.FC<{f: number}> = ({f}) => (
  <Paper id="nuevo" f={f} t0={0} x={745} y={1010} rot={12} bg={C.rojo} pad="6px 22px 10px">
    <Big size={64} color={C.crema}>
      Nuevo
    </Big>
  </Paper>
);

const S1: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...MC} noYerba />
      </Layer>
      <NuevoTag f={f} />
      <HookTitle f={f} t0={15} line="¿Estrenás" tape="MATE?" />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <RipScraps f={f} />
        <Mate id="m" f={f} {...MC} noYerba />
        <Arrow id="ar" f={f} t0={40} from={[950, 1470]} to={[760, 1150]} />
      </Layer>
      <NuevoTag f={f} />
      <HookTitle f={f} t0={-10} rip={0} line="¿Estrenás" tape="MATE?" />
      <SpoilerCard f={f} tape="PRIMERO" bottom="se cura" />
      <Note id="n2" f={f} t0={40} x={470} y={1486} rot={2} lines={['si es de calabaza']} size={46} />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useF();
  const tip = bombTipWorld(M3, B1);
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...M3} bomb={{...B1, suck: f >= 10 ? f - 10 : -1}} crack={iv(f, 45, 75, 0, 1)} />
        <Cloud f={f} t0={30} x={830} y={800} tail={[tip[0] + 40, tip[1] + 10]} text="¡PUAJ!" size={84} />
      </Layer>
      <Header f={f} text="El error" sub={['usarlo de una']} />
      <Note id="n3" f={f} t0={85} x={600} y={1420} lines={['gusto feo y', 'se puede rajar']} />
      <Layer>
        <RubberStamp id="no" f={f} t0={75} x={270} y={700} rot={-12} text="ASÍ NO" color={C.rojo} w={380} h={170} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useF();
  const M: Xf = {x: 540, y: 1200, rot: 0};
  const hueco = toWorld([0, -224], M);
  const tipTarget: P = [hueco[0] + 60, hueco[1] - 300];
  const tIn = iv(f, 8, 18, 0, 1);
  const tOut = iv(f, 52, 60, 0, 1);
  const tPos: P = [tipTarget[0] + 700 * (1 - tIn) + 700 * tOut, tipTarget[1] - 120 * (1 - tIn) - 200 * tOut];
  const tRot = iv(f, 10, 22, -25, -68) + 40 * tOut;
  // paso 3: cuchara raspando por dentro
  const sc = f >= 115 ? Math.sin(((f - 115) / 18) * Math.PI * 2) : 0;
  const spoonPos: P = [-95 + sc * 30, 70 + sc * 45];
  const spoon = f >= 115 ? (
    <g transform={`translate(${spoonPos[0]} ${spoonPos[1]}) rotate(${-14 + sc * 8})`}>
      <Cuchara />
    </g>
  ) : undefined;
  return (
    <AbsoluteFill>
      <Layer>
        <Mate
          id="m"
          f={f}
          {...M}
          noYerba={f >= 112}
          wet={iv(f, 28, 52, 0, 1)}
          tool={spoon}
          cutT0={f >= 112 ? 112 : undefined}
          cutChildren={<Raspaditos f={f} f0={118} from={[-130, 40]} />}
        />
        {f >= 8 && f < 62 && <Termo id="termo" f={f} x={tPos[0]} y={tPos[1]} rot={tRot} />}
        {f >= 22 && f < 54 && <Chorro f={f} from={tPos} to={hueco} grow={iv(f, 22, 32, 0, 1)} cut={iv(f, 46, 54, 0, 1)} />}
        <Reloj f={f} t0={64} x={840} y={800} />
      </Layer>
      <PriceTag id="pt1" f={f} t0={2.5} x={50} y={272} rot={-2} n={1}>
        Yerba usada y agua caliente
      </PriceTag>
      <PriceTag id="pt2" f={f} t0={62.5} x={64} y={410} rot={1.5} n={2}>
        Dejalo 24 horas
      </PriceTag>
      <PriceTag id="pt3" f={f} t0={112.5} x={50} y={525} rot={-1.2} n={3}>
        Vaciá y raspá con una cuchara
      </PriceTag>
      <Layer>
        <RubberStamp id="si" f={f} t0={130} x={250} y={860} rot={-9} text="ASÍ SÍ" color={C.verde} w={380} h={176} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} x={540} y={1290} rot={0} scale={0.85} wet={1} />
        <Dia f={f} t0={15} x={210} y={790} n={1} rot={-6} check={f >= 25} />
        <Dia f={f} t0={35} x={540} y={770} n={2} rot={3} check={f >= 45} />
        <Dia f={f} t0={55} x={870} y={790} n={3} rot={-3} check={f >= 65} />
      </Layer>
      <Paper id="t5" f={f} t0={2.5} x={60} y={285} rot={-2} pad="16px 36px 26px">
        <Big size={118}>Repetilo</Big>
        <Big size={118} color={C.rojo}>
          2 o 3 días
        </Big>
      </Paper>
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const f = useF();
  return (
    <Closing f={f} l1="Mandáselo" l2="al que estrena" tape="MATE NUEVO">
      <Mate id="m" f={f} x={340} y={1330} rot={-6} scale={0.8} bomb={{x: 110, y: 130, ang: 10}} />
    </Closing>
  );
};

export const Curar: React.FC = () => <SixScenes scenes={[S1, S2, S3, S4, S5, S6]} />;
