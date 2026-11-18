import { Easing, interpolate } from "remotion";
import T from "../timeline.json";

export const TL = T;
export const FPS = T.fps;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Running speed in m/s for a given frame (ease in / ease out). */
const RUN_SPEED = 6.4;
const speedAt = (f: number) => {
  const up = interpolate(f, [T.runStart, T.runStart + 18], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const down = interpolate(f, [T.runEnd - 22, T.runEnd], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return RUN_SPEED * Math.min(up, down);
};

// Pre-integrate distance travelled per frame (deterministic, sub-stepped)
const STEPS = 8;
const DIST: number[] = [];
{
  let d = 0;
  for (let f = 0; f <= T.durationInFrames + 1; f++) {
    DIST.push(d);
    for (let s = 0; s < STEPS; s++) d += speedAt(f + s / STEPS) / FPS / STEPS;
  }
}

export const distAt = (frame: number) => {
  const f = Math.max(0, Math.min(DIST.length - 2, frame));
  const i = Math.floor(f);
  return DIST[i] + (DIST[i + 1] - DIST[i]) * (f - i);
};
export const runSpeed = speedAt;
export const runAmount = (f: number) => speedAt(f) / RUN_SPEED;

/** Character runs toward -Z, weaving gently across the lane. */
export const charPos = (frame: number): [number, number, number] => {
  const d = distAt(frame);
  const x = 1.6 + Math.sin(d * 0.11) * 1.1 * Math.min(1, d / 6);
  return [x, 0, -d];
};

/** Heading (rotation.y). Model faces +Z (toward camera); PI = running toward -Z. */
export const charHeading = (frame: number) => {
  const [x0, , z0] = charPos(frame - 1);
  const [x1, , z1] = charPos(frame + 1);
  const dx = x1 - x0, dz = z1 - z0;
  const moving = Math.hypot(dx, dz) > 1e-4 ? Math.atan2(dx, dz) : Math.PI;
  const turnIn = interpolate(frame, [T.runStart - 14, T.runStart + 4], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const turnOut = interpolate(frame, [T.runEnd - 6, T.runEnd + 14], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return moving * turnIn + Math.PI * turnOut;
};

export const DIST_AT_PICKUP = T.pickups.map((f) => charPos(f));
