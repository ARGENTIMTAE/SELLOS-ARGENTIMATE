import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, P, iv, toWorld, Xf} from '../lib';
import {Paper, Big, PriceTag, Tape} from '../paper';
import {Mate, RubberStamp, Arrow, Termo, Chorro} from '../objects';
import {Cuchara, Raspaditos, Reloj, Manchas, Lupa, Llama, Botella, Sol} from '../objects2';
import {Layer, useF, HookTitle, RipScraps, SpoilerCard, Header, Note, Closing, SixScenes} from '../kit';

const MC: Xf = {x: 540, y: 1250, rot: 0};
const M3: Xf = {x: 540, y: 1150, rot: 0};

const S1: React.FC = () => {
  const f = useF();
  const w = toWorld([0, 62], MC);
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...MC} noYerba cutT0={0} cutChildren={<Manchas />} />
        <Lupa id="lu" f={f} t0={30} x={w[0]} y={w[1]} r={200} handle={40} />
      </Layer>
      <HookTitle f={f} t0={12.5} line="¿Manchitas" tape="NEGRAS?" />
    </AbsoluteFill>
  );
};

const S2: React.FC = () => {
  const f = useF();
  const w = toWorld([0, 62], MC);
  return (
    <AbsoluteFill>
      <Layer>
        <RipScraps f={f} />
        <Mate id="m" f={f} {...MC} noYerba cutT0={-10} cutChildren={<Manchas />} />
        <Lupa id="lu" f={f} t0={-10} x={w[0]} y={w[1]} r={200} handle={40} />
      </Layer>
      <HookTitle f={f} t0={-10} rip={0} line="¿Manchitas" tape="NEGRAS?" />
      <SpoilerCard f={f} tape="SON HONGOS" bottom="pero se salva" tapeSize={150} bottomSize={120} />
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...M3} tilt={0.4} wet={1} cutT0={20} cutChildren={<Manchas n={iv(f, 25, 110, 0, 22)} />} />
        <Reloj f={f} t0={30} x={850} y={880} label="DÍAS" />
      </Layer>
      <Header f={f} text="El error" sub={['guardarlo con la', 'yerba mojada adentro']} />
      <Note id="n3" f={f} t0={85} x={560} y={1420} lines={['así aparecen']} />
      <Layer>
        <RubberStamp id="no" f={f} t0={75} x={800} y={600} rot={-12} text="ASÍ NO" color={C.rojo} w={380} h={170} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useF();
  const M: Xf = {x: 540, y: 1200, rot: 0};
  const boca = toWorld([0, -215], M);
  // paso 1 (0–50): alcohol y fuego
  const bIn = iv(f, 4, 12, 0, 1);
  const bOut = iv(f, 22, 28, 0, 1);
  const bTip: P = [boca[0] + 70 + 600 * (1 - bIn) + 600 * bOut, boca[1] - 240 - 150 * bOut];
  const bRot = iv(f, 6, 14, -40, -120) + 60 * bOut;
  // paso 2 (50–100): agua caliente y raspar
  const tIn = iv(f, 52, 58, 0, 1);
  const tOut = iv(f, 72, 78, 0, 1);
  const tPos: P = [boca[0] + 60 + 700 * (1 - tIn) + 700 * tOut, boca[1] - 290 - 200 * tOut];
  const tRot = iv(f, 52, 60, -25, -68) + 40 * tOut;
  const scraping = f >= 78 && f < 100;
  const sc = scraping ? Math.sin(((f - 78) / 14) * Math.PI * 2) : 0;
  const spoon = scraping ? (
    <g transform={`translate(${-60 + sc * 70} ${70 + sc * 30}) rotate(${-8 + sc * 10})`}>
      <Cuchara />
    </g>
  ) : undefined;
  const showWin = f < 100;
  return (
    <AbsoluteFill>
      <Layer>
        <Mate
          id="m"
          f={f}
          {...M}
          noYerba={f < 100}
          wet={f >= 100 ? 1 : 0}
          enterT0={undefined}
          tool={spoon}
          cutT0={showWin ? 0 : undefined}
          cutChildren={
            <>
              <Manchas clean={iv(f, 80, 98, 0, 1)} />
              {scraping && <Raspaditos f={f} f0={78} from={[-60, 40]} />}
            </>
          }
        />
        {f >= 32 && f < 50 && (
          <>
            <Llama id="ll1" f={f} x={boca[0] - 60} y={boca[1] + 8} scale={1.1} />
            <Llama id="ll2" f={f} x={boca[0] + 50} y={boca[1] + 8} scale={1.3} />
            <Llama id="ll3" f={f} x={boca[0]} y={boca[1] + 8} scale={1.6} />
          </>
        )}
        {f >= 4 && f < 30 && <Botella f={f} x={bTip[0]} y={bTip[1]} rot={bRot} />}
        {f >= 8 && f < 22 && <Chorro f={f} from={bTip} to={boca} grow={iv(f, 8, 14, 0, 1)} cut={iv(f, 18, 22, 0, 1)} />}
        {f >= 52 && f < 80 && <Termo id="termo" f={f} x={tPos[0]} y={tPos[1]} rot={tRot} />}
        {f >= 58 && f < 76 && <Chorro f={f} from={tPos} to={boca} grow={iv(f, 58, 64, 0, 1)} cut={iv(f, 70, 76, 0, 1)} />}
        <Reloj f={f} t0={106} x={850} y={860} />
      </Layer>
      <PriceTag id="pt1" f={f} t0={2.5} x={50} y={272} rot={-2} n={1}>
        Alcohol y fuego
        <br />
        (con cuidado)
      </PriceTag>
      <PriceTag id="pt2" f={f} t0={52.5} x={64} y={410} rot={1.5} n={2}>
        Agua caliente y raspá varias veces
      </PriceTag>
      <PriceTag id="pt3" f={f} t0={102.5} x={50} y={548} rot={-1.2} n={3}>
        Curalo de nuevo: yerba 24 hs
      </PriceTag>
      <Layer>
        <RubberStamp id="si" f={f} t0={132.5} x={250} y={880} rot={-9} text="ASÍ SÍ" color={C.verde} w={380} h={176} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

const S5: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Sol f={f} t0={10} x={820} y={850} />
        <Mate id="m" f={f} x={500} y={1250} rot={180} scale={0.9} noYerba />
        <Arrow id="ar5" f={f} t0={40} from={[180, 1470]} to={[300, 1330]} />
      </Layer>
      <Paper id="t5" f={f} t0={2.5} x={60} y={285} rot={-2} pad="16px 36px 26px">
        <Big size={110}>Después de usarlo:</Big>
        <div style={{marginTop: 4, marginLeft: 10}}>
          <Tape size={118} rot={-3}>
            VACIALO Y SECALO
          </Tape>
        </div>
      </Paper>
      <Note id="n5" f={f} t0={40} x={40} y={1490} rot={2} lines={['boca abajo, que se airee']} size={42} />
    </AbsoluteFill>
  );
};

const S6: React.FC = () => {
  const f = useF();
  return (
    <Closing f={f} l1="Mandáselo" l2="al que deja" tape="LA YERBA ADENTRO" tapeSize={118}>
      <Mate id="m" f={f} x={340} y={1330} rot={-6} scale={0.8} tilt={0.4} wet={1} />
    </Closing>
  );
};

export const Hongos: React.FC = () => <SixScenes scenes={[S1, S2, S3, S4, S5, S6]} />;
