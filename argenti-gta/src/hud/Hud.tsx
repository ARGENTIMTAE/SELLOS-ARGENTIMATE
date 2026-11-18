import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { charHeading, charPos, clamp, TL } from "../lib/timeline";
import { FONT_HUD, FONT_ROUND, FONT_TITLE } from "../lib/fonts";

const BLUE = "#1E4FD8";
const OUT = "0 0 2px #000, 0 0 2px #000, 2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000";

const collected = (frame: number) => TL.pickups.filter((p) => frame >= p).length;

// ---------------------------------------------------------------- MINIMAP (square)
const MAP = 300;
const K = 2.6; // px per metre
export const Minimap: React.FC = () => {
  const frame = useCurrentFrame();
  const [px, , pz] = charPos(frame);
  const head = charHeading(frame);
  const W = (x: number) => (x - px) * K + MAP / 2;
  const Z = (z: number) => (z - pz) * K + MAP / 2 + 40; // player a bit below centre, like GTA
  const destZ = charPos(TL.runEnd)[2];
  const blocks: React.ReactNode[] = [];
  const cross = [-78, -205, 30];
  const zs = [120, ...cross.slice().sort((a, b) => b - a), -330];
  // building blocks between streets
  for (let i = 0; i < zs.length - 1; i++) {
    const z0 = zs[i] - 7, z1 = zs[i + 1] + 7;
    for (const side of [-1, 1])
      for (const [a, b] of [
        [11.2, 40],
        [52, 90],
      ]) {
        const x0 = side > 0 ? a : -b, x1 = side > 0 ? b : -a;
        blocks.push(
          <rect key={`${i}${side}${a}`} x={W(x0)} y={Z(z0)} width={(x1 - x0) * K} height={(z0 - z1) * K} rx={3}
            fill={side > 0 && a > 50 ? "#1d6f8f" : "#3a2f5c"} opacity={0.95} />,
        );
      }
  }
  const pickups = TL.pickups.map((f, i) => {
    if (frame >= f) return null;
    const [x, , z] = charPos(f);
    const pulse = 1 + Math.sin(frame * 0.25 + i) * 0.12;
    return (
      <g key={i} transform={`translate(${W(x)} ${Z(z)}) scale(${pulse})`}>
        <circle r={11} fill={BLUE} stroke="#fff" strokeWidth={3} />
        <text y={5} textAnchor="middle" fontSize={14} fontFamily={FONT_ROUND} fontWeight={800} fill="#fff">M</text>
      </g>
    );
  });
  const fade = interpolate(frame, [TL.swingToBack[1] - 12, TL.swingToBack[1], TL.missionBanner[0] - 8, TL.missionBanner[0]], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 54, top: 1150, opacity: fade }}>
      <div
        style={{
          width: MAP,
          height: MAP,
          borderRadius: 10,
          overflow: "hidden",
          border: "4px solid rgba(255,255,255,0.9)",
          boxShadow: `0 0 0 3px ${BLUE}, 0 10px 30px rgba(0,0,0,0.5)`,
          background: "#141a3a",
          position: "relative",
        }}
      >
        <svg width={MAP} height={MAP}>
          <rect width={MAP} height={MAP} fill="#141a3a" />
          {blocks}
          {/* streets */}
          <rect x={W(-11.2)} y={0} width={22.4 * K} height={MAP} fill="#6c6680" />
          {cross.map((c) => (
            <rect key={c} x={0} y={Z(c + 7)} width={MAP} height={14 * K} fill="#6c6680" />
          ))}
          {/* GPS route */}
          <line x1={W(px)} y1={Z(pz)} x2={W(1.6)} y2={Z(destZ)} stroke="#ff3fa4" strokeWidth={9} strokeLinecap="round" opacity={0.95} />
          <g transform={`translate(${W(1.6)} ${Z(destZ)})`}>
            <circle r={13} fill="#ffd23f" stroke="#000" strokeWidth={3} />
            <text y={6} textAnchor="middle" fontSize={17} fontFamily={FONT_ROUND} fontWeight={800} fill="#000">★</text>
          </g>
          {pickups}
          {/* player arrow */}
          <g transform={`translate(${W(px)} ${Z(pz)}) rotate(${180 - (head * 180) / Math.PI})`}>
            <path d="M0 -16 L12 13 L0 6 L-12 13 Z" fill="#fff" stroke={BLUE} strokeWidth={3} strokeLinejoin="round" />
          </g>
        </svg>
        <div style={{ position: "absolute", top: 6, left: MAP / 2 - 14, width: 28, height: 28, borderRadius: 14, background: "#111", border: "2px solid #fff", color: "#fff", fontFamily: FONT_HUD, fontWeight: 800, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>N</div>
      </div>
      {/* health + armour */}
      <div style={{ display: "flex", gap: 8, marginTop: 10, width: MAP + 8 }}>
        <div style={{ flex: 2, height: 14, background: "rgba(0,0,0,0.6)", borderRadius: 3, padding: 2 }}>
          <div style={{ width: "92%", height: "100%", background: "#58d36b", borderRadius: 2 }} />
        </div>
        <div style={{ flex: 1, height: 14, background: "rgba(0,0,0,0.6)", borderRadius: 3, padding: 2 }}>
          <div style={{ width: `${40 + collected(frame) * 12}%`, height: "100%", background: BLUE, borderRadius: 2 }} />
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- TOP RIGHT: stars, money, item
const Star: React.FC<{ on: number }> = ({ on }) => (
  <svg width={52} height={52} viewBox="0 0 24 24">
    <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill={on > 0.5 ? "#fff" : "rgba(0,0,0,0.35)"}
      stroke={on > 0.5 ? BLUE : "rgba(255,255,255,0.65)"} strokeWidth={1.6} strokeLinejoin="round"
      style={{ transform: `scale(${1 + Math.max(0, on - 1) * 0.6})`, transformOrigin: "12px 12px" }} />
  </svg>
);

export const TopRight: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = collected(frame);
  const fade = interpolate(frame, [TL.swingToBack[1] - 12, TL.swingToBack[1], TL.missionBanner[0] - 8, TL.missionBanner[0]], [0, 1, 1, 0], clamp);
  // money ticks up smoothly after each pickup
  let money = 2026;
  TL.pickups.forEach((p) => {
    money += 1500 * interpolate(frame, [p + 2, p + 18], [0, 1], clamp);
  });
  const flash = TL.pickups.some((p) => frame >= p && frame < p + 18);
  return (
    <div style={{ position: "absolute", right: 54, top: 250, opacity: fade, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
      <div style={{ display: "flex", gap: 2 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = TL.pickups[i];
          const pop = frame >= p ? spring({ frame: frame - p, fps, config: { damping: 9, stiffness: 180 } }) : 0;
          const on = frame >= p ? 1 + (1 - pop) * 1.2 * (frame - p < 10 ? 1 : 0) : 0;
          const blink = n < 5 && i === n && Math.floor(frame / 8) % 2 === 0 && frame > TL.runStart ? 0.3 : 0;
          return <Star key={i} on={on + blink} />;
        })}
      </div>
      <div style={{ fontFamily: FONT_HUD, fontWeight: 800, fontSize: 64, color: flash ? "#9dffb0" : "#5fd77a", textShadow: OUT, letterSpacing: 1, lineHeight: 1 }}>
        ${Math.round(money).toString().padStart(8, "0")}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 6 }}>
        <div style={{ fontFamily: FONT_HUD, fontWeight: 800, fontSize: 40, color: "#fff", textShadow: OUT }}>{n} / 5</div>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "rgba(10,14,40,0.75)", border: `4px solid ${BLUE}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile("mates/mate3.png")} style={{ height: 80 }} />
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- help/notification box (top-left)
const NOTES: { from: number; to: number; text: React.ReactNode }[] = [
  { from: TL.swingToBack[1] - 6, to: TL.pickups[0] - 2, text: <>Juntá los <b style={{ color: "#7fa4ff" }}>5 mates</b> de la ciudad antes de que se enfríe el agua.</> },
  ...TL.pickups.map((p, i) => ({
    from: p + 2,
    to: (TL.pickups[i + 1] ?? TL.runEnd + 14) - 4,
    text: (
      <>
        <b style={{ color: "#7fa4ff" }}>+1 MATE ARGENTIMATE</b>
        <br />
        Colección {i + 1}/5{i === 4 ? " — ¡completa!" : ""}
      </>
    ),
  })),
];

export const HelpBox: React.FC = () => {
  const frame = useCurrentFrame();
  const note = NOTES.find((n) => frame >= n.from && frame < n.to);
  if (!note) return null;
  const a = interpolate(frame, [note.from, note.from + 6, note.to - 6, note.to], [0, 1, 1, 0], clamp);
  const x = interpolate(a, [0, 1], [-40, 0]);
  return (
    <div style={{ position: "absolute", left: 54, top: 250, maxWidth: 560, opacity: a, transform: `translateX(${x}px)`, background: "rgba(8,10,28,0.82)", borderLeft: `8px solid ${BLUE}`, borderRadius: 6, padding: "20px 26px", color: "#fff", fontFamily: FONT_HUD, fontWeight: 600, fontSize: 36, lineHeight: 1.18, boxShadow: "0 8px 30px rgba(0,0,0,0.35)" }}>
      {note.text}
    </div>
  );
};

// ---------------------------------------------------------------- subtitles
const SUBS = [
  { from: TL.swingToBack[1] + 4, to: 128, who: "Argenti", text: "Dale, que el mate no se ceba solo." },
  { from: 140, to: 206, who: "Argenti", text: "Cada uno más lindo que el otro, mirá." },
  { from: 216, to: TL.runEnd - 4, who: "Argenti", text: "¡El último y la rompemos!" },
];
export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SUBS.find((x) => frame >= x.from && frame < x.to);
  if (!s) return null;
  const a = interpolate(frame, [s.from, s.from + 4, s.to - 4, s.to], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 380, right: 50, top: 1300, textAlign: "center", opacity: a, fontFamily: FONT_HUD, fontWeight: 800, fontSize: 46, lineHeight: 1.15, color: "#fff", textShadow: OUT }}>
      <span style={{ color: "#7fa4ff" }}>{s.who}:</span> {s.text}
    </div>
  );
};

// ---------------------------------------------------------------- intro hook
export const IntroTitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(frame, [TL.swingToBack[0] + 2, TL.swingToBack[0] + 10], [1, 0], clamp);
  if (out <= 0) return null;
  const s1 = spring({ frame: frame - 2, fps, config: { damping: 12 } });
  const s2 = spring({ frame: frame - 12, fps, config: { damping: 11 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: out }}>
      <div style={{ position: "absolute", top: 270, textAlign: "center", transform: `scale(${0.6 + s1 * 0.4})`, opacity: s1 }}>
        <div style={{ fontFamily: FONT_HUD, fontWeight: 800, fontSize: 54, letterSpacing: 6, color: "#fff", textShadow: OUT }}>¿LISTO PARA GTA VI?</div>
      </div>
      <div style={{ position: "absolute", top: 350, textAlign: "center", transform: `translateY(${(1 - s2) * 40}px) rotate(-4deg)`, opacity: s2 }}>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 150, lineHeight: 1, color: "#fff", WebkitTextStroke: "6px #12082a", paintOrder: "stroke fill", textShadow: `0 0 30px ${BLUE}, 0 8px 0 #12082a` }}>
          PRIMERO,
        </div>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 190, lineHeight: 0.95, background: "linear-gradient(180deg,#ffe7a3 0%,#ff9a3d 45%,#ff3fa4 100%)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "6px #12082a", filter: "drop-shadow(0 8px 0 #12082a)" }}>
          EL MATE.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- mission complete banner
export const MissionBanner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [a, b] = TL.missionBanner;
  if (frame < a || frame > b) return null;
  const s = spring({ frame: frame - a, fps, config: { damping: 10, stiffness: 140 } });
  const out = interpolate(frame, [b - 10, b], [1, 0], clamp);
  const sub = spring({ frame: frame - a - 10, fps, config: { damping: 14 } });
  const barW = interpolate(frame, [a, a + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: out }}>
      <div style={{ position: "absolute", top: 1170, width: 1080 * barW, height: 300, background: "linear-gradient(90deg, transparent, rgba(8,6,24,0.75) 20%, rgba(8,6,24,0.75) 80%, transparent)" }} />
      <div style={{ position: "absolute", top: 1190, textAlign: "center", transform: `scale(${1.6 - s * 0.6}) rotate(-3deg)`, opacity: Math.min(1, s * 1.5) }}>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 148, lineHeight: 1, background: "linear-gradient(180deg,#fff6c8 0%,#ffd23f 50%,#e58a12 100%)", WebkitBackgroundClip: "text", color: "transparent", WebkitTextStroke: "5px #1a0c00", filter: "drop-shadow(0 6px 0 #1a0c00)" }}>
          ¡MISIÓN CUMPLIDA!
        </div>
      </div>
      <div style={{ position: "absolute", top: 1370, fontFamily: FONT_HUD, fontWeight: 800, fontSize: 50, color: "#fff", letterSpacing: 3, textShadow: OUT, opacity: sub, transform: `translateY(${(1 - sub) * 20}px)` }}>
        +5 MATES · RESPETO MATERO <span style={{ color: "#5fd77a" }}>▲</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- end card
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - TL.endCard;
  if (t < 0) return null;
  const panel = spring({ frame: t, fps, config: { damping: 16, stiffness: 120 } });
  const logo = spring({ frame: t - 4, fps, config: { damping: 11 } });
  const cta = spring({ frame: t - 26, fps, config: { damping: 10 } });
  const pulse = 1 + Math.sin(t * 0.3) * 0.03 * Math.min(1, Math.max(0, t - 30) / 10);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, bottom: 0, transform: `translateY(${(1 - panel) * 980}px)`, background: "linear-gradient(180deg, rgba(10,8,34,0) 0%, rgba(10,8,34,0.88) 14%, rgba(10,8,34,0.96) 100%)" }} />
      <div style={{ position: "absolute", top: 1035, width: "100%", textAlign: "center", opacity: logo, transform: `scale(${0.7 + logo * 0.3})` }}>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 132, lineHeight: 1, color: "#fff", letterSpacing: 2, textShadow: `0 0 26px ${BLUE}, 0 0 60px ${BLUE}` }}>ARGENTIMATE</div>
        <div style={{ fontFamily: FONT_HUD, fontWeight: 600, fontSize: 40, color: "#c9d6ff", letterSpacing: 4, marginTop: 6 }}>EL MATE PARA TU PRÓXIMA PARTIDA</div>
      </div>
      <div style={{ position: "absolute", top: 1215, width: "100%", display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 18 }}>
        {[1, 2, 3, 4, 5].map((i, k) => {
          const s = spring({ frame: t - 8 - k * 3, fps, config: { damping: 10, stiffness: 160 } });
          return (
            <div key={i} style={{ height: 190, display: "flex", alignItems: "flex-end", transform: `translateY(${(1 - s) * 80}px) scale(${s})`, opacity: Math.min(1, s * 2) }}>
              <Img src={staticFile(`mates/mate${i}.png`)} style={{ height: i === 3 ? 190 : 165, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.55))" }} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1430, width: "100%", display: "flex", justifyContent: "center", opacity: cta, transform: `scale(${(0.6 + cta * 0.4) * pulse})` }}>
        <div style={{ background: BLUE, color: "#fff", fontFamily: FONT_HUD, fontWeight: 800, fontSize: 46, letterSpacing: 3, padding: "16px 44px", borderRadius: 60, boxShadow: `0 0 0 4px #fff, 0 10px 40px rgba(30,79,216,0.7)` }}>
          PEDÍ EL TUYO · LINK EN BIO
        </div>
      </div>
    </AbsoluteFill>
  );
};
