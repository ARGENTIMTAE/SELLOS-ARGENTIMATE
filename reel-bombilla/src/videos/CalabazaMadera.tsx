import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Xf} from '../lib';
import {Paper, Big, Tape} from '../paper';
import {Mate, RubberStamp, Arrow} from '../objects';
import {Lupa, Poros, Vs} from '../objects2';
import {Layer, useF, HookTitle, RipScraps, SpoilerCard, Header, Note, Closing, SixScenes} from '../kit';

const MA: Xf = {x: 290, y: 1260, rot: -4, scale: 0.62};
const MB: Xf = {x: 790, y: 1260, rot: 4, scale: 0.62};

const Duo: React.FC<{f: number; enter?: boolean}> = ({f, enter}) => (
  <>
    <Mate id="ma" f={f} {...MA} enterT0={enter ? 0 : undefined} />
    <Mate id="mb" f={f} {...MB} kind="madera" enterT0={enter ? 7.5 : undefined} />
    <Vs f={f} t0={enter ? 25 : -10} x={540} y={1180} />
  </>
);

const Etiq: React.FC<{f: number; t0: number; x: number; y: number; text: string; rot: number}> = ({f, t0, x, y, text, rot}) => (
  <Paper id={`e${text}`} f={f} t0={t0} x={x} y={y} rot={rot} bg={C.tinta} pad="4px 20px 8px">
    <Big size={52} color={C.crema}>
      {text}
    </Big>
  </Paper>
);

const S1: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Duo f={f} enter />
      </Layer>
      <Etiq f={f} t0={5} x={150} y={1440} text="Calabaza" rot={-3} />
      <Etiq f={f} t0={10} x={680} y={1440} text="Madera" rot={3} />
      <HookTitle f={f} t0={15} line="¿Calabaza" tape="O MADERA?" />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <RipScraps f={f} />
        <Duo f={f} />
      </Layer>
      <Etiq f={f} t0={-10} x={150} y={1440} text="Calabaza" rot={-3} />
      <Etiq f={f} t0={-10} x={680} y={1440} text="Madera" rot={3} />
      <HookTitle f={f} t0={-10} rip={0} line="¿Calabaza" tape="O MADERA?" />
      <SpoilerCard f={f} tape="DEPENDE" bottom="de vos" />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} x={380} y={1230} rot={-3} />
        <Lupa id="lu" f={f} t0={15} x={740} y={1300} r={150} handle={50}>
          <Poros />
        </Lupa>
      </Layer>
      <Header f={f} text="Calabaza" />
      <Note id="c1" f={f} t0={10} x={70} y={460} rot={1.5} lines={['+ porosa']} size={44} />
      <Note id="c2" f={f} t0={25} x={90} y={545} rot={-1.5} lines={['absorbe más el', 'sabor de la yerba']} size={40} />
      <Note id="c3" f={f} t0={40} x={70} y={660} rot={1} lines={['lleva más cuidado']} size={44} />
      <Layer>
        <RubberStamp id="amargo" f={f} t0={65} x={720} y={880} rot={-10} text={'IDEAL PARA\nAMARGO'} color={C.verde} w={440} h={230} size={84} />
      </Layer>
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} x={660} y={1230} rot={3} kind="madera" />
      </Layer>
      <Header f={f} text="Madera" />
      <Note id="w1" f={f} t0={10} x={70} y={460} rot={1.5} lines={['lleva menos cuidado']} size={44} />
      <Note id="w2" f={f} t0={30} x={90} y={545} rot={-1.5} lines={['para el que no quiere', 'estar tan pendiente']} size={40} />
      <Layer>
        <RubberStamp id="facil" f={f} t0={60} x={290} y={900} rot={-8} text={'MÁS FÁCIL\nDE CUIDAR'} color={C.verde} w={420} h={230} size={84} />
      </Layer>
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="ma" f={f} x={860} y={600} rot={-4} scale={0.42} enterT0={10} />
        <Arrow id="a1" f={f} t0={10} from={[560, 560]} to={[700, 600]} />
        <Mate id="mb" f={f} x={860} y={1180} rot={4} scale={0.42} kind="madera" enterT0={50} />
        <Arrow id="a2" f={f} t0={50} from={[560, 1140]} to={[700, 1180]} />
      </Layer>
      <Paper id="q1" f={f} t0={2.5} x={50} y={420} rot={-2} pad="14px 26px 18px">
        <Big size={64}>¿Tomás amargo</Big>
        <Big size={64}>y te gusta</Big>
        <Big size={64}>cuidarlo?</Big>
      </Paper>
      <div style={{position: 'absolute', left: 740, top: 730}}>
        {f >= 10 && (
          <Tape size={64} rot={-4}>
            CALABAZA
          </Tape>
        )}
      </div>
      <Paper id="q2" f={f} t0={42.5} x={50} y={1000} rot={1.5} pad="14px 26px 18px">
        <Big size={64}>¿Querés algo</Big>
        <Big size={64}>más fácil?</Big>
      </Paper>
      <div style={{position: 'absolute', left: 765, top: 1310}}>
        {f >= 50 && (
          <Tape size={64} rot={3}>
            MADERA
          </Tape>
        )}
      </div>
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const f = useF();
  return (
    <Closing f={f} l1="Mandáselo" l2="al que no sabe" tape="CUÁL ELEGIR">
      <Mate id="ma" f={f} x={210} y={1400} rot={-5} scale={0.48} />
      <Mate id="mb" f={f} x={500} y={1400} rot={5} scale={0.48} kind="madera" />
    </Closing>
  );
};

export const CalabazaMadera: React.FC = () => <SixScenes scenes={[S1, S2, S3, S4, S5, S6]} />;
