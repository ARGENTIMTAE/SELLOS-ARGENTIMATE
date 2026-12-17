import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {C, W, H, P, stepF, iv, toWorld, rotP, Xf, jit, stamp, SHADOW_RGBA} from './lib';
import {Kraft, Grain, Paper, Tape, Big, Typed, PriceTag} from './paper';
import {Mate, CommonDefs, Cloud, RubberStamp, Arrow, Scraps, Termo, Chorro, Candado, NoStir, BOMB_TIP, BombState} from './objects';

const Layer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
    <CommonDefs />
    {children}
  </svg>
);

const useF = () => stepF(useCurrentFrame());

const bombTipWorld = (m: Xf, b: BombState): P => {
  const local = rotP(BOMB_TIP, b.ang);
  return toWorld([b.x + local[0], b.y + local[1]], m);
};
const bombPointWorld = (m: Xf, b: BombState, dist: number): P => {
  const local = rotP([0, -dist], b.ang);
  return toWorld([b.x + local[0], b.y + local[1]], m);
};

/* --- Título de la escena 1 (se arranca en la 2) --- */
const Title: React.FC<{f: number; t0: number; rip?: number}> = ({f, t0, rip}) => {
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
    <Paper id="title1" f={f} t0={t0} x={95} y={285} rot={-2.5 + rotAdd} shadow={shadow} extra={extra} pad="18px 40px 30px">
      <Big size={168}>¿Bombilla</Big>
      <div style={{marginTop: -8, marginLeft: 70}}>
        <Tape size={168} rot={-4}>
          FALLADA?
        </Tape>
      </div>
    </Paper>
  );
};

/* ---------------- ESCENA 1: 0–3 s ---------------- */
const M1: Xf = {x: 540, y: 1250, rot: 0};
const M3: Xf = {x: 540, y: 1150, rot: 0};
const B1: BombState = {x: 0, y: 110, ang: 3};
const S1: React.FC = () => {
  const f = useF();
  const tip = bombTipWorld(M1, B1);
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...M1} bomb={{...B1, suck: f >= 6 ? f - 6 : -1}} />
        <Cloud f={f} t0={33} x={850} y={800} tail={[tip[0] + 40, tip[1] + 10]} />
      </Layer>
      <Title f={f} t0={15} />
    </AbsoluteFill>
  );
};

/* ---------------- ESCENA 2: 3–6 s ---------------- */
const S2: React.FC = () => {
  const f = useF();
  return (
    <AbsoluteFill>
      <Layer>
        <Scraps
          f={f}
          t0={7.5}
          items={[
            {x: 92, y: 300, w: 120, h: 70, rot: -8},
            {x: 640, y: 286, w: 90, h: 46, rot: 6},
            {x: 150, y: 560, w: 70, h: 60, rot: 20},
            {x: 870, y: 520, w: 110, h: 54, rot: -14},
          ]}
        />
        <Mate id="m" f={f} {...M1} bomb={B1} />
        <Arrow id="ar2" f={f} t0={40} from={[950, 1470]} to={[745, 1105]} />
      </Layer>
      <Title f={f} t0={-10} rip={0} />
      <Paper id="card2" f={f} t0={18} x={70} y={300} rot={-2} pad="22px 46px 34px">
        <Big size={96} color={C.rojo}>
          Spoiler:
        </Big>
        <div style={{margin: '2px 0 6px -14px'}}>
          <Tape size={176} rot={-3.5}>
            NO ERA
          </Tape>
        </div>
        <Big size={150}>la bombilla</Big>
      </Paper>
      <Paper id="lab2" f={f} t0={40} x={420} y={1486} rot={2} pad="10px 26px">
        <Typed size={46}>era cómo la ponías</Typed>
      </Paper>
    </AbsoluteFill>
  );
};

/* ---------------- ESCENA 3: 6–11 s (el error) ---------------- */
const S3: React.FC = () => {
  const f = useF();
  let b: BombState;
  if (f < 15) b = {x: 0, y: -210, ang: 0};
  else if (f < 22) b = {x: 0, y: iv(f, 15, 20, -210, 110), ang: 0};
  else {
    const ph = ((Math.max(0, f - 25) / 30) * Math.PI * 2);
    const fx = Math.sin(ph) * 100 * Math.min(1, (f - 22) / 6);
    const fy = 112 - Math.abs(Math.cos(ph)) * 10;
    const ang = (-Math.atan(fx / (fy + 200)) * 180) / Math.PI;
    b = {x: fx, y: fy, ang};
  }
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...M3} bomb={b} cutT0={22} dustT0={28} pops={17.5} />
      </Layer>
      <Paper id="h3" f={f} t0={2.5} x={60} y={280} rot={-3} pad="14px 30px 18px">
        <Big size={120}>El error</Big>
      </Paper>
      <Paper id="sub3" f={f} t0={7.5} x={86} y={455} rot={1.5} pad="10px 22px">
        <Typed size={40}>clavarla en seco</Typed>
        <Typed size={40}>y revolver</Typed>
      </Paper>
      <Paper id="tag3" f={f} t0={85} x={600} y={1438} rot={-2} pad="10px 22px">
        <Typed size={40}>se tapa el filtro</Typed>
      </Paper>
      <Layer>
        <RubberStamp id="asino" f={f} t0={75} x={800} y={560} rot={-12} text="ASÍ NO" color={C.rojo} w={400} h={180} size={130} />
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------------- ESCENA 4: 11–17 s (la solución) ---------------- */
const S4: React.FC = () => {
  const f = useF();
  const rot = f < 48 ? iv(f, 8, 30, 0, -32) : iv(f, 48, 62, -32, -8);
  const tilt = iv(f, 14, 36, 0, 1);
  const M: Xf = {x: 540, y: 1200, rot};
  const hueco = toWorld([108, -214], {x: 540, y: 1200, rot: -8});
  const tipTarget: P = [hueco[0] + 60, hueco[1] - 300];
  const termoIn = iv(f, 62, 72, 0, 1);
  const termoOut = iv(f, 110, 118, 0, 1);
  const tPos: P = [tipTarget[0] + 700 * (1 - termoIn) + 700 * termoOut, tipTarget[1] - 120 * (1 - termoIn) - 200 * termoOut];
  const tRot = iv(f, 64, 76, -25, -68) + 40 * termoOut;
  const grow = iv(f, 76, 86, 0, 1);
  const cut = iv(f, 102, 110, 0, 1);
  const wet = iv(f, 84, 108, 0, 1);

  let bomb: BombState | null = null;
  if (f >= 115) {
    const plunge = iv(f, 122, 128, 0, 1);
    bomb = {x: 125 - 15 * plunge, y: -300 + 430 * plunge, ang: 10, thumb: f < 142};
  }
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...M} tilt={tilt} wet={wet} bomb={bomb} />
        {f >= 62 && f < 120 && <Termo id="termo" f={f} x={tPos[0]} y={tPos[1]} rot={tRot} />}
        {f >= 76 && f < 110 && <Chorro f={f} from={tPos} to={hueco} grow={grow} cut={cut} />}
      </Layer>
      <PriceTag id="pt1" f={f} t0={2.5} x={50} y={272} rot={-2} n={1}>
        Inclinás el mate: montañita de un lado
      </PriceTag>
      <PriceTag id="pt2" f={f} t0={62.5} x={64} y={432} rot={1.5} n={2}>
        Agua en el hueco
      </PriceTag>
      <PriceTag id="pt3" f={f} t0={112.5} x={50} y={545} rot={-1.2} n={3}>
        Tapás la boquilla y clavás en lo mojado
      </PriceTag>
      <Layer>
        <RubberStamp id="asisi" f={f} t0={130} x={265} y={830} rot={-9} text="ASÍ SÍ" color={C.verde} w={380} h={176} size={124} />
      </Layer>
    </AbsoluteFill>
  );
};

/* ---------------- ESCENA 5: 17–21 s (no se toca) ---------------- */
const BF: BombState = {x: 110, y: 130, ang: 10};
const S5: React.FC = () => {
  const f = useF();
  const M: Xf = {x: 540, y: 1250, rot: -6};
  const lockAt = bombPointWorld(M, BF, 430);
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...M} tilt={1} wet={1} bomb={BF} />
        <Candado f={f} t0={25} x={lockAt[0]} y={lockAt[1]} shake={f >= 80 && f < 92} />
        <NoStir f={f} t0={50} x={260} y={780} />
      </Layer>
      <Paper id="t5" f={f} t0={2.5} x={60} y={285} rot={-2} pad="16px 36px 26px">
        <Big size={118}>Una vez que está,</Big>
        <div style={{marginTop: 4, marginLeft: 20}}>
          <Tape size={124} rot={-3}>
            NO SE TOCA MÁS
          </Tape>
        </div>
      </Paper>
    </AbsoluteFill>
  );
};

/* ---------------- ESCENA 6: 21–24 s (cierre) ---------------- */
const S6: React.FC = () => {
  const f = useF();
  const M: Xf = {x: 340, y: 1330, rot: -6, scale: 0.8};
  const lockAt = bombPointWorld(M, BF, 430);
  return (
    <AbsoluteFill>
      <Layer>
        <Mate id="m" f={f} {...M} tilt={1} wet={1} bomb={BF} />
        <Candado f={f} t0={0} x={lockAt[0]} y={lockAt[1]} scale={0.8} />
        {/* zona libre para el logo: x 760–1060, y 1270–1570 (no dibujar nada) */}
      </Layer>
      <Paper id="p6" f={f} t0={2.5} x={60} y={290} rot={-1.8} pad="22px 44px 34px">
        <Big size={150}>Mandáselo</Big>
        <Big size={112}>al que siempre</Big>
        <div style={{marginTop: 8, marginLeft: -10}}>
          <Tape size={136} rot={-3}>
            LA REVUELVE
          </Tape>
        </div>
      </Paper>
      <Paper id="url6" f={f} t0={12.5} x={590} y={1075} rot={2.5} pad="14px 28px" style={{border: `3px dashed ${C.tinta}`}}>
        <Typed size={50}>argentimate.com</Typed>
      </Paper>
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => (
  <AbsoluteFill style={{background: C.kraft}}>
    <Kraft />
    <Sequence from={0} durationInFrames={90}>
      <S1 />
    </Sequence>
    <Sequence from={90} durationInFrames={90}>
      <S2 />
    </Sequence>
    <Sequence from={180} durationInFrames={150}>
      <S3 />
    </Sequence>
    <Sequence from={330} durationInFrames={180}>
      <S4 />
    </Sequence>
    <Sequence from={510} durationInFrames={120}>
      <S5 />
    </Sequence>
    <Sequence from={630} durationInFrames={90}>
      <S6 />
    </Sequence>
    <Grain />
  </AbsoluteFill>
);

// evitar avisos de imports no usados
void jit; void stamp; void SHADOW_RGBA;
