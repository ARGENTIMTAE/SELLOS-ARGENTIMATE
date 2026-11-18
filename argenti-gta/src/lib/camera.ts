import { Easing, interpolate } from "remotion";
import { charPos, clamp, distAt, runAmount, TL } from "./timeline";

type V3 = [number, number, number];
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Third-person camera rig — returns world position, look-at target and roll. */
export const cameraAt = (frame: number) => {
  const c = charPos(frame);
  const run = runAmount(frame);
  const d = distAt(frame);

  // shot A: intro close-up (Argenti faces camera, sun behind him)
  const push = interpolate(frame, [0, TL.swingToBack[0]], [0, 1], clamp);
  const introPos: V3 = [0.55 - push * 0.25, 1.55 + push * 0.05, 3.9 - push * 0.7];
  const introLook: V3 = [0, 1.3, 0];

  // shot B: GTA chase cam behind and above
  const sway = Math.sin(d * 1.05) * 0.09 * run;
  const bob = Math.abs(Math.sin(d * 1.05)) * 0.06 * run;
  const chasePos: V3 = [sway * 2.2 + 1.55, 2.75 + bob, 7.4];
  const chaseLook: V3 = [sway * 1.2 - 0.5, 1.35, -7];

  // shot C: finale — low, a bit closer, hero framing in the upper half
  const endPush = interpolate(frame, [TL.swingToFront[1], TL.durationInFrames], [0, 1], clamp);
  const endPos: V3 = [-0.9 + endPush * 0.3, 1.0, 5.6 - endPush * 0.6];
  const endLook: V3 = [0, 0.32 - endPush * 0.04, 0];

  const toB = interpolate(frame, TL.swingToBack, [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.2, 1) });
  const toC = interpolate(frame, TL.swingToFront, [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  let pos = lerp3(introPos, chasePos, toB);
  let look = lerp3(introLook, chaseLook, toB);
  pos = lerp3(pos, endPos, toC);
  look = lerp3(look, endLook, toC);

  // camera lags slightly behind the character's lateral weave (feels like a real follow cam)
  const lag = charPos(frame - 6);
  const follow: V3 = [c[0] * 0.65 + lag[0] * 0.35, 0, c[2]];
  const roll = sway * 0.12;
  return { pos: add(follow, pos), look: add([c[0], 0, c[2]], look), roll };
};
