// Navidad Argenti — historia vertical 1080x1920 @30fps
// S1 portada (push lento) → S2 recorrido + frenado (scroll-brake-moves A) →
// S3 combo protagonista (spotlight-hero-card, adaptado a vertical) → S4 cierre (paper-title-card + pills + link).
import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import layout from '../public/tex/layout.json';
import hero from '../public/tex/hero.json';
import { Fonts } from './Fonts';
import { Snow } from './Snow';
import { BURGUNDY_BG, GOLD, GOLD_GRADIENT, KANIT, PILL_BORDER, SCRIPT } from './tokens';

export const SHOTS = {
  open: { from: 0, dur: 110 },
  brake: { from: 110, dur: 95 },
  hero: { from: 205, dur: 140 },
  outro: { from: 345, dur: 135 },
};
export const TOTAL = SHOTS.outro.from + SHOTS.outro.dur; // 480f = 16s

const CL = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const W = 1080;
const H = 1920;
const BASE = W / layout.pageW; // CSS px → px de pantalla con zoom 1
const PAGE_H = layout.pageH;

// ---------- cámara de página (2.5D, CSS zoom para nitidez: aesthetic-rules Q2) ----------
type Cam = { f: number; cx: number; cy: number; zoom: number; rotX: number; rotY: number };
const HCX = hero.x + hero.w / 2;
const HCY = hero.y + hero.h / 2;

const B = SHOTS.brake.from;
const SCROLL0 = B + 8; // arranca el recorrido
const SCROLL1 = B + 58; // frenado en seco
const LIFT0 = B + 62;
const LIFT1 = B + 76;
const Hs = SHOTS.hero.from;
const PUSH0 = Hs + 4;
const PUSH1 = Hs + 22;
const RISE0 = PUSH1 + 2;
const RISE1 = RISE0 + 10;
const RESEAT0 = RISE1 + 58;
const RESEAT1 = RESEAT0 + 18;

const scrollEase = Easing.out(Easing.exp);
const scrollCy = (f: number) => interpolate(f, [SCROLL0, SCROLL1], [360, HCY], { easing: scrollEase, ...CL });

const camAt = (f: number): Cam => {
  if (f < B) {
    const t = interpolate(f, [0, SHOTS.open.dur], [0, 1], { easing: Easing.bezier(0.4, 0, 0.6, 1), ...CL });
    return { f, cx: 215, cy: 382 - 22 * t, zoom: 1 + 0.07 * t, rotX: 0, rotY: 0 };
  }
  if (f < PUSH0) {
    const z = interpolate(f, [B, SCROLL0 + 6], [1.07, 1.0], { easing: Easing.bezier(0.4, 0, 0.2, 1), ...CL });
    return { f, cx: 215, cy: scrollCy(f), zoom: z, rotX: 0, rotY: 0 };
  }
  const t = interpolate(f, [PUSH0, PUSH1], [0, 1], { easing: Easing.bezier(0.35, 0, 0.2, 1), ...CL });
  return {
    f,
    cx: 215 + (HCX + 10 - 215) * t,
    cy: HCY - 40 * t,
    zoom: 1 + 0.42 * t,
    rotX: 7 * t,
    rotY: 16 * t,
  };
};

// ---------- S3: animación de la tarjeta ----------
const POP = Easing.bezier(0.2, 1.25, 0.3, 1);
const RESEAT = Easing.bezier(0.4, 0, 0.3, 1.05);

const HeroCard: React.FC<{ f: number }> = ({ f }) => {
  const lift0 = interpolate(f, [LIFT0, LIFT1], [0, 1], { easing: Easing.out(Easing.cubic), ...CL });
  const rise = interpolate(f, [RISE0, RISE1], [0, 1], { easing: POP, ...CL });
  const reseat = interpolate(f, [RESEAT0, RESEAT1], [0, 1], { easing: RESEAT, ...CL });
  const lift = rise * (1 - reseat);
  const bob = Math.sin(((f - RISE1) / 40) * Math.PI * 2) * 2 * lift;
  const z = 46 * lift + bob;
  const press = interpolate(f, [RESEAT1 - 4, RESEAT1 - 1, RESEAT1], [1, 0.997, 1], CL);
  const scale = (1 + 0.03 * lift0) * press;
  const shadow = `0 ${4 + 6 * lift}px ${8 + 10 * lift}px rgba(20,5,8,${0.25 * lift0}), 0 ${20 * lift}px ${40 * lift}px rgba(20,5,8,${0.3 * lift})`;

  // haz de luz dorado: dos vueltas (rápida/brillante, lenta/suave)
  const b1 = interpolate(f, [RISE1 + 2, RISE1 + 16], [0, 1], CL);
  const b1On = f >= RISE1 + 1 && f <= RISE1 + 17;
  const b2 = interpolate(f, [RISE1 + 22, RISE1 + 42], [0, 1], { easing: Easing.bezier(0.4, 0, 0.4, 1), ...CL });
  const b2On = f >= RISE1 + 21 && f <= RISE1 + 43;
  const trail = interpolate(f, [RISE1 + 42, RISE1 + 54], [0.5, 0], CL);
  const R = 15;
  const bw = hero.w + 3;
  const bh = hero.h + 3;

  return (
    <div style={{ position: 'absolute', left: hero.x, top: hero.y, width: hero.w, height: hero.h }}>
      <div
        style={{
          position: 'absolute', inset: 0, borderRadius: R, overflow: 'hidden',
          transform: `translateY(${-z * 0.12}px) scale(${scale * (1 + 0.0016 * z)})`, boxShadow: shadow,
          outline: lift0 > 0 ? `1px solid rgba(226,183,90,${0.9 * lift0 * (1 - rise)})` : undefined,
        }}
      >
        <Img src={staticFile('tex/hero-card.png')} style={{ width: '100%', height: '100%', display: 'block' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(255,255,255,0.35), transparent 40%)', opacity: lift }} />
      </div>
      {(b1On || b2On) && lift > 0.4 ? (
        <svg width={bw} height={bh} viewBox={`0 0 ${bw} ${bh}`}
          style={{ position: 'absolute', left: -1.5, top: -1.5, overflow: 'visible', transform: `translateY(${-z * 0.12}px) scale(${1 + 0.0016 * z})`, opacity: b1On ? 1 : 0.62 }}>
          <rect x={1} y={1} width={bw - 2} height={bh - 2} rx={R} fill="none" stroke="rgba(255,226,160,0.25)" strokeWidth={b1On ? 7 : 5} strokeLinecap="round" pathLength={1} strokeDasharray="0.14 1" strokeDashoffset={-(b1On ? b1 : b2)} />
          <rect x={1} y={1} width={bw - 2} height={bh - 2} rx={R} fill="none" stroke={GOLD} strokeWidth={b1On ? 2.2 : 1.6} strokeLinecap="round" pathLength={1} strokeDasharray="0.14 1" strokeDashoffset={-(b1On ? b1 : b2)} />
          <rect x={1} y={1} width={bw - 2} height={bh - 2} rx={R} fill="none" stroke="#fff6dc" strokeWidth={b1On ? 1 : 0.7} strokeLinecap="round" pathLength={1} strokeDasharray="0.14 1" strokeDashoffset={-(b1On ? b1 : b2)} />
        </svg>
      ) : null}
      {trail > 0.01 ? (
        <div style={{ position: 'absolute', inset: -1.5, borderRadius: R + 1.5, border: `0.8px solid ${GOLD}`, opacity: trail, transform: `translateY(${-z * 0.12}px) scale(${1 + 0.0016 * z})` }} />
      ) : null}
    </div>
  );
};

// Nota flotante (en pantalla, sobre la tarjeta). Dentro del plano 3D Chrome la rasterizaba en mosaico.
const Annotation: React.FC<{ f: number }> = ({ f }) => {
  const a0 = RISE1 + 2;
  const a1 = RESEAT0 + 6;
  if (f < a0 || f > a1 + 10) return null;
  const tin = interpolate(f, [a0, a0 + 10], [0, 1], { easing: Easing.bezier(0.2, 0.75, 0.3, 1), ...CL });
  const tout = interpolate(f, [a1 - 4, a1 + 6], [1, 0], CL);
  const hl = interpolate(f, [a0 + 14, a0 + 26], [0, 1], { easing: Easing.bezier(0.3, 0, 0.2, 1), ...CL });
  const bob = Math.sin(((f - a0) / 44) * Math.PI * 2) * 4;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 330, opacity: tin * tout, background: 'linear-gradient(180deg, rgba(50,5,12,0.92) 0%, rgba(50,5,12,0.75) 60%, transparent 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', transform: `translateY(${(1 - tin) * 24 + bob}px)`, opacity: tin * tout, textShadow: '0 2px 12px rgba(30,4,9,0.9)' }}>
        <div style={{ fontFamily: KANIT, fontWeight: 300, fontSize: 34, letterSpacing: '0.3em', paddingLeft: '0.3em', color: 'rgba(255,255,255,0.9)', textTransform: 'uppercase' }}>Listo para regalar</div>
        <div style={{ position: 'relative', display: 'inline-block', marginTop: 4 }}>
          <div style={{ position: 'absolute', left: -10, right: -10, top: '58%', bottom: '6%', transformOrigin: 'left', transform: `scaleX(${hl})`, background: 'rgba(226,183,90,0.45)', borderRadius: 6 }} />
          <div style={{ position: 'relative', fontFamily: SCRIPT, fontSize: 104, lineHeight: 1.1, backgroundImage: GOLD_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', padding: '0 0.1em' }}>con su caja de regalo</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PageScene: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const S = BASE * cam.zoom;
  // blur por velocidad (diferencia entre frames)
  const v = f >= SCROLL0 && f <= SCROLL1 + 1 ? Math.abs(scrollCy(f) - scrollCy(f - 1)) * BASE : 0;
  const blur = Math.min(v / 60, 1) * 6;
  const dim = interpolate(f, [LIFT0, LIFT1, PUSH0, PUSH1], [0, 0.62, 0.62, 0.9], { easing: Easing.out(Easing.cubic), ...CL });
  const vignette = interpolate(f, [PUSH0, PUSH1 + 10], [0, 0.5], CL);
  return (
    <AbsoluteFill style={{ background: BURGUNDY_BG, perspective: 2200, perspectiveOrigin: '50% 50%' }}>
      <div
        style={{
          position: 'absolute', left: W / 2, top: H / 2, width: 0, height: 0,
          transformStyle: 'preserve-3d', transformOrigin: '0 0',
          transform: `rotateX(${cam.rotX}deg) rotateY(${cam.rotY}deg) translate(${-cam.cx * S}px, ${-cam.cy * S}px)`,
        }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, width: layout.pageW, height: PAGE_H, zoom: S }}>
          <Img src={staticFile('tex/page-full.png')} style={{ position: 'absolute', left: 0, top: 0, width: layout.pageW, height: PAGE_H, filter: blur > 0.15 ? `blur(${blur / S}px)` : undefined }} />
          <div style={{ position: 'absolute', inset: 0, background: `rgba(40,6,12,${dim})` }} />
          {f >= LIFT0 - 1 ? <HeroCard f={f} /> : null}
        </div>
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(70% 55% at 50% 50%, transparent 40%, rgba(30,4,9,${vignette}) 100%)`, pointerEvents: 'none' }} />
      <Annotation f={f} />
    </AbsoluteFill>
  );
};

// ---------- S4: cierre ----------
const Word: React.FC<{ f: number; delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, delay, children, style }) => {
  const t = interpolate(f, [delay, delay + 9], [0, 1], { easing: Easing.bezier(0.2, 0.75, 0.3, 1), ...CL });
  return <span style={{ display: 'inline-block', opacity: t, transform: `scale(${1.28 - 0.28 * t})`, filter: `blur(${(1 - t) * 7}px)`, ...style }}>{children}</span>;
};

const Pop: React.FC<{ f: number; at: number; children: React.ReactNode }> = ({ f, at, children }) => {
  const t = interpolate(f, [at, at + 12], [0, 1], { easing: Easing.bezier(0.34, 1.56, 0.64, 1), ...CL });
  const o = interpolate(f, [at, at + 5], [0, 1], CL);
  return <div style={{ opacity: o, transform: `translateY(${(1 - t) * 30}px) scale(${0.9 + 0.1 * t})` }}>{children}</div>;
};

const Pill: React.FC<{ children: React.ReactNode; dashed?: boolean; size?: number }> = ({ children, dashed, size = 40 }) => (
  <div style={{ display: 'inline-block', border: `${dashed ? 3 : 2.5}px ${dashed ? 'dashed' : 'solid'} ${PILL_BORDER}`, borderRadius: 999, padding: '18px 46px', fontFamily: KANIT, fontWeight: 400, fontSize: size, color: '#fff', whiteSpace: 'nowrap' }}>{children}</div>
);

export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 14], [H, 0], { easing: Easing.bezier(0.7, 0, 0.2, 1), ...CL });
  const under = interpolate(f, [30, 48], [0, 1], { easing: Easing.bezier(0.3, 0, 0.2, 1), ...CL });
  const goldText: React.CSSProperties = { backgroundImage: GOLD_GRADIENT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', padding: '0 0.12em' };
  return (
    <AbsoluteFill style={{ transform: `translateY(${push}px)`, background: BURGUNDY_BG }}>
      <AbsoluteFill style={{ background: 'radial-gradient(900px 700px at 50% 34%, rgba(255,190,120,0.16), transparent 70%)' }} />
      <Snow opacity={0.85} />
      <AbsoluteFill style={{ alignItems: 'center', paddingTop: 330 }}>
        <Word f={f} delay={14} style={{ fontSize: 96 }}>🎄</Word>
        <div style={{ fontFamily: SCRIPT, fontSize: 210, lineHeight: 1.0, marginTop: 10, textAlign: 'center', filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.25))' }}>
          <Word f={f} delay={16} style={goldText}>Navidad</Word>
          <br />
          <Word f={f} delay={21} style={goldText}>Argenti</Word>
        </div>
        <div style={{ width: 200, height: 4, borderRadius: 2, background: GOLD, marginTop: 26, transform: `scaleX(${under})` }} />
        <div style={{ marginTop: 34, fontFamily: KANIT, fontWeight: 300, fontSize: 50, color: '#fff', textAlign: 'center', lineHeight: 1.25 }}>
          {['Regalos', 'listos', 'para', 'regalar'].map((w, i) => (
            <Word key={w} f={f} delay={28 + i * 3} style={{ marginRight: '0.28em' }}>{w}</Word>
          ))}
        </div>
        <div style={{ marginTop: 54, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
          <Pop f={f} at={44}><Pill>Mate + bombilla + caja de regalo</Pill></Pop>
          <Pop f={f} at={50}><Pill size={38}><b style={{ fontWeight: 600 }}>25% OFF</b> con transferencia · 3 cuotas sin interés</Pill></Pop>
        </div>
        <div style={{ marginTop: 110 }}>
          <Pop f={f} at={60}>
            <div style={{ width: 620, height: 130, borderRadius: 999, border: `3px dashed ${PILL_BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: KANIT, fontWeight: 400, fontSize: 26, letterSpacing: '0.4em', color: 'rgba(255,255,255,0.55)', paddingLeft: '0.4em' }}>LINK</div>
          </Pop>
        </div>
        <div style={{ marginTop: 70 }}>
          <Pop f={f} at={68}>
            <div style={{ width: 220, height: 220, borderRadius: 44, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.25)', overflow: 'hidden' }}>
              <Img src={staticFile('tex/logo.png')} style={{ width: '100%', height: '100%' }} />
            </div>
          </Pop>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const OpenOverlay: React.FC = () => {
  const f = useCurrentFrame();
  const fadeIn = interpolate(f, [0, 10], [1, 0], CL);
  return (
    <>
      <Snow opacity={interpolate(f, [0, 8, SHOTS.open.dur - 6, SHOTS.open.dur + 4], [0, 1, 1, 0], CL)} />
      <AbsoluteFill style={{ background: '#000', opacity: fadeIn }} />
    </>
  );
};

// ---------- sonido: tabla de SFX anclada a SHOTS ----------
export const SFX: { from: number; src: string; volume: number; dur?: number; note: string }[] = [
  { from: SCROLL0 - 2, src: 'whoosh-big.mp3', volume: 0.55, note: 'arranca el recorrido rápido' },
  { from: SCROLL1 - 1, src: 'transition-snap.mp3', volume: 0.6, note: 'frenado en seco' },
  { from: RISE0, src: 'air-woosh-quick.mp3', volume: 0.5, note: 'la tarjeta se levanta' },
  { from: RISE1 + 1, src: 'sparkle.mp3', volume: 0.45, note: 'haz dorado vuelta 1' },
  { from: RESEAT1 - 2, src: 'swoosh-quick.mp3', volume: 0.35, note: 'la tarjeta vuelve a su lugar' },
  { from: SHOTS.outro.from - 40, src: 'riser-cine.mp3', volume: 0.35, dur: 52, note: 'riser hacia el cierre' },
  { from: SHOTS.outro.from + 16, src: 'impact-cine-big.mp3', volume: 0.55, note: '"Navidad Argenti" cae' },
  { from: SHOTS.outro.from + 22, src: 'shimmer-sparkle-sweep.mp3', volume: 0.4, note: 'brillo dorado' },
];

export const Main: React.FC<{ bgm: boolean }> = ({ bgm }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Fonts />
      {f < SHOTS.outro.from + 16 ? <PageScene /> : null}
      <Sequence from={0} durationInFrames={SHOTS.open.dur + 10}><OpenOverlay /></Sequence>
      <Sequence from={SHOTS.outro.from}><Outro /></Sequence>
      {bgm ? (
        <Audio src={staticFile('audio/house-vibez.mp3')} volume={(fr) => interpolate(fr, [0, 20, TOTAL - 30, TOTAL], [0, 0.28, 0.28, 0], CL)} />
      ) : null}
      {SFX.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur ?? 90}>
          <Audio src={staticFile('audio/' + s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
