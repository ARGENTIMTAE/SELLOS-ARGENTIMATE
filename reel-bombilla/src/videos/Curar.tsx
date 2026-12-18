import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {C, P, iv, toWorld, Xf} from '../lib';
import {Paper, Big, PriceTag} from '../paper';
import {Mate, Cloud, RubberStamp, Termo, Chorro, BombState} from '../objects';
import {Cuchara, Raspaditos, Reloj, Dia} from '../objects2';
import {Person, toLocal, Globo} from '../people';
import {Layer, useF, HookTitle, RipScraps, SpoilerCard, Header, Note, Closing, SixScenes, bombTipWorld, amp, Voice} from '../kit';

// Personajes: PIBE (estrena mate) y ABUELA (explica).
const PB = {x: 300, y: 1640, s: 1.35};
const MN: Xf = {x: 600, y: 1335, rot: 0, scale: 0.62};
const pibeHold = (m: Xf, px: number, py: number, s: number) => {
  const hw = 236 * (m.scale ?? 1);
  return {
    left: {to: toLocal([m.x - hw + 6, m.y + 20], px, py, s)},
    right: {to: toLocal([m.x + hw - 6, m.y + 20], px, py, s)},
  };
};

const NuevoTag: React.FC<{f: number}> = ({f}) => (
  <Paper id="nuevo" f={f} t0={0} x={700} y={1110} rot={12} bg={C.rojo} pad="4px 18px 8px">
    <Big size={52} color={C.crema}>
      Nuevo
    </Big>
  </Paper>
);

const S1: React.FC = () => {
  const f = useF();
  const hold = pibeHold(MN, PB.x, PB.y, PB.s);
  const lift = f >= 8 ? (Math.floor(f / 5) % 2) * -14 : 0; // lo muestra con orgullo
  const M = {...MN, y: MN.y + lift};
  return (
    <AbsoluteFill>
      <Layer>
        <Person id="pibe" who="pibe" f={f} x={PB.x} y={PB.y} scale={PB.s} mood="feliz" mouth={amp('pibe1', f, 8)} part="body" enterT0={0} />
        {f >= 7.5 && <Mate id="m" f={f} {...M} noYerba />}
        <Person id="pibe" who="pibe" f={f} x={PB.x} y={PB.y} scale={PB.s} {...pibeHold(M, PB.x, PB.y, PB.s)} part="arms" enterT0={0} />
        <Globo f={f} t0={10} x={640} y={890} text="¡MIRÁ!" tail={[430, 1030]} />
      </Layer>
      {f >= 7.5 && <NuevoTag f={f} />}
      <Voice v="pibe1" at={8} />
      <HookTitle f={f} t0={15} line="¿Estrenás" tape="MATE?" />
      {void hold}
    </AbsoluteFill>
  );
};

const AB2 = {x: 880, y: 1650, s: 1.2};
const S2: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <RipScraps f={f} />
        <Person id="abuela" who="abuela" f={f} x={AB2.x} y={AB2.y} scale={AB2.s} mood="serio" mouth={amp('abuela1', f, 8)} part="body" enterT0={0} from="right" />
        <Person id="pibe" who="pibe" f={f} x={PB.x} y={PB.y} scale={PB.s} mood="sorpresa" part="body" />
        <Mate id="m" f={f} {...MN} noYerba />
        <Person id="pibe" who="pibe" f={f} x={PB.x} y={PB.y} scale={PB.s} {...pibeHold(MN, PB.x, PB.y, PB.s)} part="arms" />
        <Person
          id="abuela"
          who="abuela"
          f={f}
          x={AB2.x}
          y={AB2.y}
          scale={AB2.s}
          left={{to: [-250, -470]}}
          right={{a: 0}}
          part="arms"
          enterT0={0}
          from="right"
        />
        <Globo f={f} t0={7.5} t1={47.5} x={860} y={880} text="¡PARÁ!" tail={[840, 1030]} />
      </Layer>
      <HookTitle f={f} t0={-10} rip={0} line="¿Estrenás" tape="MATE?" />
      <SpoilerCard f={f} t0={50} tape="PRIMERO" bottom="se cura" />
      <Voice v="abuela1" at={8} />
      <Note id="n2" f={f} t0={50} x={110} y={800} rot={-2} lines={['si es de calabaza']} size={44} />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useF();
  const sipping = f >= 42 && f < 56;
  const M: Xf = {x: 640, y: 1430, rot: -22, scale: 0.6};
  const B: BombState = {x: 0, y: 110, ang: -22};
  const tip = bombTipWorld(M, B);
  const ps = 1.3;
  // el pibe acerca la boca a la bombilla mientras toma
  const px = tip[0] + (sipping ? 0 : -30);
  const py = tip[1] + 346 * ps + (sipping ? 0 : 20);
  const mood = f < 56 ? 'normal' : 'puaj';
  const AB = {x: 930, y: 1660, s: 1.1};
  return (
    <AbsoluteFill>
      <Layer>
        <Person id="abuela" who="abuela" f={f} x={AB.x} y={AB.y} scale={AB.s} mood="serio" mouth={amp('abuela2', f, 110)} part="body" enterT0={95} from="right" />
        <Person id="pibe" who="pibe" f={f} x={px} y={py} scale={ps} mood={mood} mouth={amp('pibe2', f, 5)} sip={sipping} part="body" />
        <Mate id="m" f={f} {...M} bomb={{...B, suck: sipping ? f - 42 : -1}} crack={iv(f, 150, 200, 0, 1)} />
        <Person id="pibe" who="pibe" f={f} x={px} y={py} scale={ps} {...pibeHold(M, px, py, ps)} part="arms" />
        <Person id="abuela" who="abuela" f={f} x={AB.x} y={AB.y} scale={AB.s} left={{to: [-20, -420]}} right={{a: 0}} part="arms" enterT0={95} from="right" />
        <Cloud f={f} t0={55} x={700} y={880} tail={[px + 90, py - 470]} text="¡PUAJ!" size={84} />
      </Layer>
      <Header f={f} text="El error" sub={['usarlo de una']} />
      <Voice v="pibe2" at={5} />
      <Voice v="abuela2" at={110} />
      <Note id="n3" f={f} t0={112.5} x={70} y={600} lines={['gusto feo y', 'se puede rajar']} />
      <Layer>
        <RubberStamp id="no" f={f} t0={230} x={800} y={560} rot={-12} text="ASÍ NO" color={C.rojo} w={380} h={170} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useF();
  const M: Xf = {x: 540, y: 1200, rot: 0};
  const hueco = toWorld([0, -224], M);
  const tipTarget: P = [hueco[0] + 60, hueco[1] - 300];
  // marcas tomadas del audio: paso 2 en 85, "vaciás" en 151, "raspás" en 187, "así sí" en 261
  const P2 = 85;
  const P3 = 151;
  const RASP = 185;
  const SI = 261;
  const tIn = iv(f, 8, 18, 0, 1);
  const tOut = iv(f, 72, 80, 0, 1);
  const tPos: P = [tipTarget[0] + 700 * (1 - tIn) + 700 * tOut, tipTarget[1] - 120 * (1 - tIn) - 200 * tOut];
  const tRot = iv(f, 10, 22, -25, -68) + 40 * tOut;
  const sc = f >= RASP ? Math.sin(((f - RASP) / 18) * Math.PI * 2) : 0;
  const spoonPos: P = [-95 + sc * 30, 70 + sc * 45];
  const spoon =
    f >= RASP ? (
      <g transform={`translate(${spoonPos[0]} ${spoonPos[1]}) rotate(${-14 + sc * 8})`}>
        <Cuchara />
      </g>
    ) : undefined;
  const AB = {x: 975, y: 1670, s: 0.95};
  const PI = {x: 105, y: 1690, s: 0.9};
  // la abuela señala lo que está pasando en cada paso
  const target: P = f < P2 ? [720, 1000] : f < P3 ? [860, 1000] : [700, 1210];
  return (
    <AbsoluteFill>
      <Layer>
        <Person id="pibe" who="pibe" f={f} x={PI.x} y={PI.y} scale={PI.s} mood={f >= SI ? 'feliz' : 'sorpresa'} left={{a: 0}} right={{a: 10}} />
        <Person id="abuela" who="abuela" f={f} x={AB.x} y={AB.y} scale={AB.s} mood={f >= SI ? 'feliz' : 'normal'} mouth={amp('abuela3', f, 6)} part="body" />
        <Mate
          id="m"
          f={f}
          {...M}
          noYerba={f >= P3}
          wet={iv(f, 28, 72, 0, 1)}
          tool={spoon}
          cutT0={f >= RASP - 5 ? RASP - 5 : undefined}
          cutChildren={<Raspaditos f={f} f0={RASP + 3} from={[-130, 40]} />}
        />
        <Person id="abuela" who="abuela" f={f} x={AB.x} y={AB.y} scale={AB.s} left={{to: toLocal(target, AB.x, AB.y, AB.s), hand: 'point'}} right={{a: 0}} part="arms" />
        {f >= 8 && f < 82 && <Termo id="termo" f={f} x={tPos[0]} y={tPos[1]} rot={tRot} />}
        {f >= 22 && f < 72 && <Chorro f={f} from={tPos} to={hueco} grow={iv(f, 22, 32, 0, 1)} cut={iv(f, 64, 72, 0, 1)} />}
        <Reloj f={f} t0={P2 + 2.5} x={840} y={800} />
      </Layer>
      <Voice v="abuela3" at={6} />
      <PriceTag id="pt1" f={f} t0={2.5} x={50} y={272} rot={-2} n={1}>
        Yerba usada y agua caliente
      </PriceTag>
      <PriceTag id="pt2" f={f} t0={P2} x={64} y={410} rot={1.5} n={2}>
        Dejalo 24 horas
      </PriceTag>
      <PriceTag id="pt3" f={f} t0={P3} x={50} y={525} rot={-1.2} n={3}>
        Vaciá y raspá con una cuchara
      </PriceTag>
      <Layer>
        <RubberStamp id="si" f={f} t0={SI} x={250} y={860} rot={-9} text="ASÍ SÍ" color={C.verde} w={380} h={176} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useF();
  const PI = {x: 270, y: 1665, s: 1.15};
  const AB = {x: 830, y: 1665, s: 1.15};
  const M: Xf = {x: 490, y: 1440, rot: 0, scale: 0.5};
  return (
    <AbsoluteFill>
      <Layer>
        <Dia f={f} t0={10} x={210} y={790} n={1} rot={-6} check={f >= 20} />
        <Dia f={f} t0={25} x={540} y={770} n={2} rot={3} check={f >= 35} />
        <Dia f={f} t0={40} x={870} y={790} n={3} rot={-3} check={f >= 50} />
        <Person id="abuela" who="abuela" f={f} x={AB.x} y={AB.y} scale={AB.s} mood={f >= 80 ? 'feliz' : 'normal'} mouth={amp('abuela4', f, 6)} right={f >= 80 ? {to: [140, -440], hand: 'thumb'} : {a: 0}} left={{a: 0}} />
        <Person id="pibe" who="pibe" f={f} x={PI.x} y={PI.y} scale={PI.s} mood={f >= 80 ? 'feliz' : 'normal'} mouth={amp('pibe3', f, 80)} part="body" />
        <Mate id="m" f={f} {...M} bomb={{x: 0, y: 110, ang: 3}} />
        <Person id="pibe" who="pibe" f={f} x={PI.x} y={PI.y} scale={PI.s} {...pibeHold(M, PI.x, PI.y, PI.s)} part="arms" />
      </Layer>
      <Paper id="t5" f={f} t0={2.5} x={60} y={285} rot={-2} pad="16px 36px 26px">
        <Big size={118}>Repetilo</Big>
        <Big size={118} color={C.rojo}>
          2 o 3 días
        </Big>
      </Paper>
      <Voice v="abuela4" at={6} />
      <Voice v="pibe3" at={80} />
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const f = useF();
  return (
    <>
    <Voice v="abuela5" at={6} />
    <Closing f={f} l1="Mandáselo" l2="al que estrena" tape="MATE NUEVO">
      <Person
        id="abuela"
        who="abuela"
        f={f}
        x={290}
        y={1665}
        scale={1.05}
        mood={f >= 82 ? 'guino' : 'feliz'}
        mouth={amp('abuela5', f, 6)}
        right={{to: [150, -640], hand: 'point'}}
        left={{a: 0}}
        enterT0={0}
      />
    </Closing>
    </>
  );
};

// duración de cada escena (frames a 30 fps), ajustada a las voces grabadas
export const CURAR_DURS = [90, 135, 275, 310, 135, 100];
export const CURAR_FRAMES = CURAR_DURS.reduce((a, b) => a + b, 0);
// música de fondo generada con tools/musica.py (ya trae la bajada de volumen bajo las voces)
export const Curar: React.FC = () => (
  <>
    <SixScenes scenes={[S1, S2, S3, S4, S5, S6]} durs={CURAR_DURS} />
    <Audio src={staticFile('musica/curar.wav')} />
  </>
);
