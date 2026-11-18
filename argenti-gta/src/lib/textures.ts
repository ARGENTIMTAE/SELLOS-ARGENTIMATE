import * as THREE from "three";
import { mulberry } from "./rand";

const cache = new Map<string, unknown>();
const memo = <T,>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d") as CanvasRenderingContext2D] as const;
};

const tex = (c: HTMLCanvasElement, srgb = true, repeat = false) => {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

/** Argenti's face: one big open eye, one wink, cheeky smirk. */
export const faceTexture = () =>
  memo("face", () => {
    const S = 1024;
    const [c, g] = canvas(S, S);
    // porcelain base with soft AO towards the rim + faint cool subsurface tint
    const rg = g.createRadialGradient(S * 0.46, S * 0.42, S * 0.05, S / 2, S / 2, S * 0.52);
    rg.addColorStop(0, "#ffffff");
    rg.addColorStop(0.62, "#f6f7fb");
    rg.addColorStop(0.86, "#dfe4ee");
    rg.addColorStop(1, "#b9c2d6");
    g.fillStyle = rg;
    g.fillRect(0, 0, S, S);

    g.lineCap = "round";
    g.lineJoin = "round";
    const ink = "#0b0d14";

    // blush
    for (const [x, y] of [
      [300, 600],
      [735, 590],
    ]) {
      const b = g.createRadialGradient(x, y, 5, x, y, 80);
      b.addColorStop(0, "rgba(255,120,150,0.35)");
      b.addColorStop(1, "rgba(255,120,150,0)");
      g.fillStyle = b;
      g.fillRect(x - 90, y - 90, 180, 180);
    }

    // OPEN EYE (viewer's left)
    g.save();
    g.translate(395, 405);
    g.rotate(-0.06);
    g.fillStyle = "#ffffff";
    g.strokeStyle = ink;
    g.lineWidth = 16;
    g.beginPath();
    g.ellipse(0, 0, 96, 128, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // iris/pupil
    g.fillStyle = ink;
    g.beginPath();
    g.ellipse(22, 22, 48, 66, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1E4FD8";
    g.beginPath();
    g.ellipse(22, 40, 30, 34, 0, 0, Math.PI * 2);
    g.globalAlpha = 0.55;
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(6, -6, 17, 21, -0.4, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(42, 52, 7, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // WINK (viewer's right): happy closed arc + lashes
    g.strokeStyle = ink;
    g.lineWidth = 22;
    g.beginPath();
    g.moveTo(560, 440);
    g.quadraticCurveTo(645, 350, 735, 432);
    g.stroke();
    g.lineWidth = 12;
    for (const [x1, y1, x2, y2] of [
      [745, 436, 778, 452],
      [732, 410, 768, 405],
    ]) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }

    // eyebrows — one raised (cheeky)
    g.lineWidth = 26;
    g.beginPath();
    g.moveTo(300, 240);
    g.quadraticCurveTo(390, 175, 480, 225);
    g.stroke();
    g.beginPath();
    g.moveTo(565, 300);
    g.quadraticCurveTo(650, 265, 740, 300);
    g.stroke();

    // smirk
    g.lineWidth = 20;
    g.beginPath();
    g.moveTo(330, 612);
    g.bezierCurveTo(420, 735, 610, 740, 712, 585);
    g.stroke();
    // open mouth fill under the smile line
    g.fillStyle = "#3a0d1a";
    g.beginPath();
    g.moveTo(400, 668);
    g.bezierCurveTo(470, 715, 600, 718, 668, 650);
    g.bezierCurveTo(630, 735, 470, 760, 400, 668);
    g.fill();
    g.fillStyle = "#e0566f";
    g.beginPath();
    g.ellipse(548, 712, 52, 18, -0.1, 0, Math.PI * 2);
    g.fill();
    // smile corners (dimples)
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(312, 590);
    g.quadraticCurveTo(318, 615, 342, 628);
    g.stroke();
    g.beginPath();
    g.moveTo(700, 570);
    g.quadraticCurveTo(728, 585, 726, 612);
    g.stroke();
    return tex(c);
  });

/** Facade windows: wall is white (tinted by material colour), windows dark glass. */
export const facadeTextures = (variant: number) =>
  memo("facade" + variant, () => {
    const W = 512, H = 512;
    const rnd = mulberry(100 + variant);
    const [c, g] = canvas(W, H);
    const [e, ge] = canvas(W, H);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);
    ge.fillStyle = "#000";
    ge.fillRect(0, 0, W, H);
    const cols = 4, rows = 4;
    const cw = W / cols, rh = H / rows;
    for (let r = 0; r < rows; r++) {
      // art deco ledge per floor
      g.fillStyle = "rgba(0,0,0,0.10)";
      g.fillRect(0, r * rh + rh - 10, W, 10);
      g.fillStyle = "rgba(255,255,255,0.9)";
      g.fillRect(0, r * rh + rh - 14, W, 4);
      for (let k = 0; k < cols; k++) {
        const x = k * cw + cw * 0.18, y = r * rh + rh * 0.18, w = cw * 0.64, h = rh * 0.6;
        const glass = g.createLinearGradient(x, y, x, y + h);
        glass.addColorStop(0, "#2a3355");
        glass.addColorStop(1, "#141a30");
        g.fillStyle = glass;
        g.fillRect(x, y, w, h);
        g.fillStyle = "rgba(255,255,255,0.15)";
        g.fillRect(x + w * 0.48, y, 3, h);
        const lit = rnd();
        if (lit > 0.55) {
          const warm = rnd() > 0.3;
          ge.fillStyle = warm ? `rgba(255,${170 + Math.floor(rnd() * 60)},110,1)` : "rgba(120,220,255,1)";
          ge.fillRect(x, y, w, h);
          g.fillStyle = warm ? "#ffd59a" : "#9fe6ff";
          g.fillRect(x, y, w, h);
        }
      }
    }
    return { map: tex(c, true, true), emissive: tex(e, true, true) };
  });

export const asphaltTexture = () =>
  memo("asphalt", () => {
    const S = 512;
    const rnd = mulberry(9);
    const [c, g] = canvas(S, S);
    g.fillStyle = "#3a3640";
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26000; i++) {
      const v = 40 + Math.floor(rnd() * 50);
      g.fillStyle = `rgba(${v},${v - 4},${v + 6},${0.35 + rnd() * 0.4})`;
      g.fillRect(rnd() * S, rnd() * S, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    g.strokeStyle = "rgba(20,18,24,0.6)";
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      let x = rnd() * S, y = rnd() * S;
      g.moveTo(x, y);
      for (let k = 0; k < 8; k++) {
        x += (rnd() - 0.5) * 50;
        y += rnd() * 30;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    return tex(c, true, true);
  });

export const sidewalkTexture = () =>
  memo("sidewalk", () => {
    const S = 256;
    const [c, g] = canvas(S, S);
    g.fillStyle = "#d8c7c9";
    g.fillRect(0, 0, S, S);
    const rnd = mulberry(3);
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = `rgba(80,60,70,${rnd() * 0.12})`;
      g.fillRect(rnd() * S, rnd() * S, 2, 2);
    }
    g.strokeStyle = "rgba(90,70,80,0.45)";
    g.lineWidth = 3;
    for (let i = 0; i <= 2; i++) {
      g.beginPath();
      g.moveTo(0, (i * S) / 2);
      g.lineTo(S, (i * S) / 2);
      g.stroke();
      g.beginPath();
      g.moveTo((i * S) / 2, 0);
      g.lineTo((i * S) / 2, S);
      g.stroke();
    }
    return tex(c, true, true);
  });

/** Neon sign text (white on transparent, coloured by the material). */
export const neonTexture = (text: string, vertical: boolean, font = "700") =>
  memo("neon" + text + vertical, () => {
    const letters = vertical ? text.split("") : [text];
    const fs = 120;
    const w = vertical ? 200 : Math.max(256, text.length * fs * 0.62 + 120);
    const h = vertical ? letters.length * fs * 1.02 + 80 : 220;
    const [c, g] = canvas(w, h);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `${font} ${fs}px "Baloo 2", "Baloo2", "Arial Rounded MT Bold", Arial, sans-serif`;
    const draw = (blur: number, alpha: number, lw: number) => {
      g.shadowColor = `rgba(255,255,255,${alpha})`;
      g.shadowBlur = blur;
      g.strokeStyle = "white";
      g.fillStyle = "white";
      g.lineWidth = lw;
      letters.forEach((L, i) => {
        const x = w / 2;
        const y = vertical ? 40 + fs * 0.55 + i * fs * 1.02 : h / 2 + 6;
        g.strokeText(L, x, y);
      });
    };
    draw(30, 0.9, 10);
    draw(6, 1, 6);
    // frame tube
    g.shadowBlur = 18;
    g.lineWidth = 8;
    g.strokeRect(14, 14, w - 28, h - 28);
    return tex(c);
  });

export const groundGlowTexture = () =>
  memo("glow", () => {
    const S = 256;
    const [c, g] = canvas(S, S);
    const rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    rg.addColorStop(0, "rgba(255,255,255,1)");
    rg.addColorStop(0.35, "rgba(255,255,255,0.45)");
    rg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, S, S);
    return tex(c);
  });

export const beamTexture = () =>
  memo("beam", () => {
    const [c, g] = canvas(64, 256);
    const lg = g.createLinearGradient(0, 256, 0, 0);
    lg.addColorStop(0, "rgba(255,255,255,0.9)");
    lg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = lg;
    g.fillRect(0, 0, 64, 256);
    const hg = g.createLinearGradient(0, 0, 64, 0);
    hg.addColorStop(0, "rgba(0,0,0,1)");
    hg.addColorStop(0.5, "rgba(0,0,0,0)");
    hg.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = hg;
    g.fillRect(0, 0, 64, 256);
    return tex(c);
  });
