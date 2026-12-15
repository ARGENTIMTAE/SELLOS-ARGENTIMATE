import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {backIn, easeInOut, easeOut, ip, shake, spr} from '../lib/anim';
import {useScene} from '../lib/scene';
import {Mate, mateBox, mateMouth} from '../components/Mate';
import {Pava} from '../components/Pava';
import {Bokeh, Shards, Splash, Steam, SvgLayer, WaterStream} from '../components/Particles';
import {Camera, FilmFinish, Layer, StudioBg, At} from '../components/Stage';
import {KaraokeTitle} from '../components/Title';

/** Frame del impacto del agua (local = global en esta escena) */
export const HOOK_IMPACT = 54;
/** Dónde termina el mate al salir (coincide con el mate en la mano de Martín al abrir el local) */
export const HOOK_EXIT = {x: 266, y: 1149, size: 343};

export const S1Gancho: React.FC = () => {
  const {f, g} = useScene('hook');
  const MS = 520;
  const MX = 540;
  const MY = 1110;

  // Pava: entra con anticipación, se inclina, vierte, sale
  const pIn = spr(f, 16, {damping: 13, stiffness: 120});
  const pOut = ip(f, [96, 112], [0, 1], backIn);
  const lift = ip(f, [82, 96], [0, 1], easeInOut);
  const pour = ip(f, [36, 46], [0, 1], easeOut) * ip(f, [84, 94], [1, 0], easeInOut);
  const pavaX = 600 + (1 - pIn) * 600 + pOut * 640 + lift * 90;
  const pavaY = 640 - (1 - pIn) * 260 - pOut * 320 - lift * 230;
  const pavaAng = -42 * pour + (1 - pIn) * 12;
  const stream = ip(f, [44, HOOK_IMPACT], [0, 1], easeOut);
  const streamOff = ip(f, [84, 92], [1, 0]);

  // Rajadura
  const crack = ip(f, [HOOK_IMPACT + 2, HOOK_IMPACT + 14], [0, 1], easeOut);
  const glow = ip(f, [HOOK_IMPACT + 2, HOOK_IMPACT + 10, HOOK_IMPACT + 60], [0, 1, 0.55]);
  const flash = ip(f, [HOOK_IMPACT + 1, HOOK_IMPACT + 3, HOOK_IMPACT + 12], [0, 0.5, 0]);
  const sh = shake(f, HOOK_IMPACT + 2, 28, 30);
  const squash = f > HOOK_IMPACT ? 1 - 0.06 * Math.exp(-(f - HOOK_IMPACT) / 4) * Math.cos((f - HOOK_IMPACT) * 0.9) : 1;

  // Cámara: push-in lento, punch al impacto, luego viaja hacia la mano de Martín
  const push = ip(f, [0, 100], [1.0, 1.1], easeInOut) + ip(f, [HOOK_IMPACT, HOOK_IMPACT + 6, HOOK_IMPACT + 20], [0, 0.06, 0.03]);
  const exit = ip(f, [104, 134], [0, 1], easeInOut);
  const mouth = mateMouth(MS, MX, MY);

  // El mate viaja a la posición del match-cut
  const mx = MX + (HOOK_EXIT.x - MX) * exit;
  const my = MY + (HOOK_EXIT.y - MY) * exit;
  const ms = MS + (HOOK_EXIT.size - MS) * exit;
  const fadeIn = ip(f, [0, 10], [0, 1]);

  return (
    <AbsoluteFill style={{background: C.navy, opacity: fadeIn}}>
      <Camera zoom={push * (1 - exit * 0.1)} x={sh.x} y={sh.y} rot={sh.r} focus={[540, 900]}>
        <Layer depth={0.3}>
          <StudioBg light={[540, 820]} warm={0.14} />
          <SvgLayer>
            <Bokeh frame={f} count={12} seed="hk" opacity={0.08} />
          </SvgLayer>
        </Layer>
        {/* Pedestal */}
        <Layer depth={0.8} style={{opacity: 1 - exit}}>
          <SvgLayer>
            <defs>
              <linearGradient id="ped" x1="0" x2="1">
                <stop offset="0" stopColor="#0d1d36" />
                <stop offset="0.4" stopColor="#1f3a66" />
                <stop offset="1" stopColor="#081427" />
              </linearGradient>
              <radialGradient id="pedtop" cx="0.4" cy="0.4" r="0.7">
                <stop offset="0" stopColor="#3a5584" />
                <stop offset="1" stopColor="#152a4c" />
              </radialGradient>
            </defs>
            <path d="M190,1300 L190,1920 L890,1920 L890,1300 Z" fill="url(#ped)" />
            <ellipse cx="540" cy="1300" rx="350" ry="62" fill="url(#pedtop)" />
            <ellipse cx="540" cy="1300" rx="350" ry="62" fill="none" stroke="#C9D1DC" strokeOpacity={0.35} strokeWidth={3} />
          </SvgLayer>
        </Layer>
        {/* Mate */}
        <div
          style={{
            ...mateBox(ms, mx, my),
            transform: `scale(${1 / squash}, ${squash})`,
            transformOrigin: '50% 75%',
          }}
        >
          <Mate size={ms} crack={crack} crackGlow={glow} frame={f} steam={ip(f, [HOOK_IMPACT, HOOK_IMPACT + 10], [0, 1])} />
        </div>
        {/* Pava, chorro, salpicaduras y astillas */}
        <SvgLayer>
          <WaterStream frame={f} from={[pavaX, pavaY]} to={mouth} progress={stream} opacity={streamOff} thickness={18} />
          <Splash frame={f - HOOK_IMPACT} x={mouth[0]} y={mouth[1]} count={26} power={1.2} />
          <Steam frame={f} x={pavaX - 4} y={pavaY - 10} width={60} height={140} intensity={pIn * (1 - pOut) * 0.35} count={5} />
          <Pava x={pavaX} y={pavaY} angle={pavaAng} scale={0.92} />
          <Shards frame={f - HOOK_IMPACT - 2} x={MX + 60} y={MY - 40} />
        </SvgLayer>
        {/* Destello del impacto */}
        <AbsoluteFill style={{background: `radial-gradient(circle at ${mouth[0]}px ${mouth[1] + 160}px, rgba(255,140,120,${flash}) 0%, rgba(255,107,94,0) 55%)`}} />
      </Camera>

      {/* Titulares (fuera de la cámara para que no tiemblen de más) */}
      <At x={540} y={360} style={{width: 960, opacity: 1 - exit, transform: `translate(-50%,-50%) translate(${sh.x * 0.4}px, ${sh.y * 0.4}px)`}}>
        <KaraokeTitle lineId="hook1" globalFrame={g} size={124} />
        <div style={{height: 18}} />
        <KaraokeTitle lineId="hook2" globalFrame={g} size={124} />
      </At>
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};

