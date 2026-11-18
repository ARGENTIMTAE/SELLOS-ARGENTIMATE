import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { cameraAt } from "../lib/camera";
import { charPos, clamp, TL } from "../lib/timeline";
import { beamTexture, groundGlowTexture } from "../lib/textures";
import { BRAND_BLUE } from "./Argenti";

export const MATE_FILES = [1, 2, 3, 4, 5].map((i) => `mates/mate${i}.png`);

let MATE_TEXTURES: THREE.Texture[] | null = null;
/** Preloaded before the canvas mounts, so the very first rendered frame already has them. */
export const preloadMateTextures = async () => {
  if (MATE_TEXTURES) return;
  const loader = new THREE.TextureLoader();
  const t = await Promise.all(MATE_FILES.map((f) => loader.loadAsync(staticFile(f))));
  t.forEach((x) => {
    x.colorSpace = THREE.SRGBColorSpace; // display product pixels exactly
    x.anisotropy = 8;
  });
  MATE_TEXTURES = t;
};

const hdr = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k);

const Pickup: React.FC<{ tex: THREE.Texture; at: number; idx: number }> = ({ tex, at, idx }) => {
  const frame = useCurrentFrame();
  const [x, , z] = charPos(at);
  const cam = cameraAt(frame).pos;
  const yaw = Math.atan2(cam[0] - x, cam[2] - z);
  const img = tex.image as HTMLImageElement;
  const H = 1.45;
  const W = (H * img.width) / img.height;

  const t = frame - at;
  const appear = interpolate(frame, [TL.runStart - 20 + idx * 4, TL.runStart + idx * 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const pop = interpolate(t, [0, 4, 11], [1, 1.32, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const rise = interpolate(t, [0, 11], [0, 0.9], clamp);
  const s = (t < 0 ? 1 : pop) * appear;
  const bob = Math.sin(frame * 0.12 + idx) * 0.08;
  const ringFade = interpolate(t, [0, 8], [1, 0], clamp);
  const spin = frame * 0.06 + idx;
  const glowMat = useMemo(() => groundGlowTexture(), []);
  const beam = useMemo(() => beamTexture(), []);

  return (
    <group position={[x, 0, z]}>
      {s > 0.001 && (
        <group position={[0, 1.75 + bob + rise, 0]} rotation={[0, yaw, 0]} scale={s}>
          {/* soft halo behind the product (does not touch the product pixels) */}
          <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[W * 2.1, H * 1.7]} />
            <meshBasicMaterial map={glowMat} transparent color={hdr("#9fc0ff", 0.9)} toneMapped={false} depthWrite={false} fog={false} />
          </mesh>
          <mesh>
            <planeGeometry args={[W, H]} />
            <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} fog={false} />
          </mesh>
        </group>
      )}
      {ringFade > 0.001 && (
        <group>
          {/* GTA-style pickup marker: glowing ring + light column, brand blue */}
          <mesh rotation={[-Math.PI / 2, 0, spin]} position={[0, 0.03, 0]} scale={appear}>
            <ringGeometry args={[0.62, 0.74, 48]} />
            <meshBasicMaterial color={hdr(BRAND_BLUE, 4 * ringFade)} toneMapped={false} transparent opacity={ringFade} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} scale={appear}>
            <planeGeometry args={[2.6, 2.6]} />
            <meshBasicMaterial map={glowMat} color={hdr("#4f7dff", 1.4 * ringFade)} transparent toneMapped={false} depthWrite={false} />
          </mesh>
          {/* light column stays below the product so it never tints it */}
          <mesh position={[0, 0.5, 0]} scale={[appear, appear, appear]}>
            <cylinderGeometry args={[0.66, 0.7, 1.0, 32, 1, true]} />
            <meshBasicMaterial map={beam} color={hdr("#5d8bff", 1.1 * ringFade)} transparent side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        </group>
      )}
      {/* collect burst */}
      {t >= 0 && t < 18 && <Burst t={t} />}
    </group>
  );
};

const Burst: React.FC<{ t: number }> = ({ t }) => {
  const parts = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const up = 0.4 + ((i * 37) % 10) / 10;
        return new THREE.Vector3(Math.cos(a) * 2.2, up * 2.4, Math.sin(a) * 2.2);
      }),
    [],
  );
  const k = t / 30;
  const fade = 1 - t / 18;
  return (
    <group position={[0, 1.5, 0]}>
      {parts.map((p, i) => (
        <mesh key={i} position={[p.x * k * 2, p.y * k * 2 - 4 * k * k, p.z * k * 2]} scale={fade * (i % 3 === 0 ? 1.4 : 1)}>
          <octahedronGeometry args={[0.06, 0]} />
          <meshBasicMaterial color={hdr(i % 2 ? "#ffffff" : "#6f9bff", 6)} toneMapped={false} />
        </mesh>
      ))}
      <mesh scale={1 + t * 0.25} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.66, 48]} />
        <meshBasicMaterial color={hdr("#ffffff", 5 * fade)} toneMapped={false} transparent opacity={fade} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const Pickups: React.FC = () => {
  const texs = MATE_TEXTURES;
  if (!texs) return null;
  return (
    <group>
      {TL.pickups.map((f, i) => (
        <Pickup key={i} tex={texs[i]} at={f} idx={i} />
      ))}
    </group>
  );
};
