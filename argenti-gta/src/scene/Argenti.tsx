import React, { useMemo } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";
import { charHeading, charPos, clamp, distAt, runAmount, TL } from "../lib/timeline";
import { faceTexture } from "../lib/textures";

export const BRAND_BLUE = "#1E4FD8";

type V3 = [number, number, number];
const v = (a: V3) => new THREE.Vector3(...a);

// ---------- static geometries (built once) ----------
const BODY_R = 0.56;

const gourdGeometry = (() => {
  const pts = [
    [0.0, -0.64],
    [0.18, -0.62],
    [0.36, -0.54],
    [0.5, -0.38],
    [0.585, -0.16],
    [0.6, 0.02],
    [0.575, 0.17],
    [0.53, 0.29],
    [0.5, 0.35],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 72);
  g.rotateX(Math.PI / 2); // axis +Y -> +Z: the mouth faces forward
  g.computeVertexNormals();
  return g;
})();

const faceGeometry = (() => {
  const a = 0.445; // radius of the face disc
  const h = 0.075; // dome height
  const Rs = (a * a + h * h) / (2 * h);
  const theta = Math.asin(a / Rs);
  const g = new THREE.SphereGeometry(Rs, 96, 24, 0, Math.PI * 2, 0, theta);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, 0.35 + h - Rs);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / (2 * a) + 0.5, pos.getY(i) / (2 * a) + 0.5);
  }
  uv.needsUpdate = true;
  return g;
})();

const bombillaCurve = new THREE.CatmullRomCurve3([
  v([0.1, 0.12, 0.05]),
  v([0.38, 0.55, 0.0]),
  v([0.66, 0.98, -0.05]),
  v([0.84, 1.24, -0.06]),
  v([0.95, 1.33, -0.06]),
]);

// ---------- materials ----------
const useMaterials = () =>
  useMemo(() => {
    const rubber = new THREE.MeshPhysicalMaterial({
      color: "#0d0e12",
      roughness: 0.38,
      clearcoat: 0.7,
      clearcoatRoughness: 0.25,
    });
    const glove = new THREE.MeshPhysicalMaterial({
      color: "#fbfbfd",
      roughness: 0.55,
      sheen: 0.8,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color("#cfe0ff"),
      emissive: new THREE.Color("#ffeef0"),
      emissiveIntensity: 0.05, // a hint of subsurface glow
    });
    const shoe = new THREE.MeshPhysicalMaterial({
      color: "#0a0a0d",
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const silver = new THREE.MeshStandardMaterial({ color: "#e9edf3", metalness: 1, roughness: 0.25 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: "#1b1d24", metalness: 1, roughness: 0.3 });
    const gourd = new THREE.MeshPhysicalMaterial({
      color: "#15171f",
      roughness: 0.5,
      clearcoat: 0.45,
      clearcoatRoughness: 0.35,
      sheen: 0.4,
      sheenColor: new THREE.Color(BRAND_BLUE),
    });
    const face = new THREE.MeshPhysicalMaterial({
      map: faceTexture(),
      roughness: 0.42,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
      sheen: 0.6,
      sheenColor: new THREE.Color("#ffffff"),
      emissive: new THREE.Color("#fff6f2"),
      emissiveIntensity: 0.34, // subsurface-ish glow keeps the porcelain face white under neon
    });
    const blue = new THREE.MeshStandardMaterial({
      color: BRAND_BLUE,
      emissive: new THREE.Color(BRAND_BLUE),
      emissiveIntensity: 1.6,
      roughness: 0.4,
    });
    // fresnel rim in brand blue (fake rim light that always reads on camera)
    const rim = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { color: { value: new THREE.Color(BRAND_BLUE).multiplyScalar(2.2) }, power: { value: 2.6 } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 color; uniform float power;
        varying vec3 vN; varying vec3 vV;
        void main(){
          float f = pow(1.0 - clamp(dot(normalize(vN), normalize(vV)),0.0,1.0), power);
          gl_FragColor = vec4(color * f, f);
        }`,
    });
    return { rubber, glove, shoe, silver, darkMetal, gourd, face, blue, rim };
  }, []);

type Mats = ReturnType<typeof useMaterials>;

// ---------- pieces ----------
const Limb: React.FC<{ pts: V3[]; r: number; mat: THREE.Material }> = ({ pts, r, mat }) => {
  const geom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(v), false, "centripetal");
    return new THREE.TubeGeometry(curve, 24, r, 12, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(pts), r]);
  React.useEffect(() => () => geom.dispose(), [geom]);
  return (
    <group>
      <mesh geometry={geom} material={mat} castShadow />
      <mesh position={pts[0]} material={mat} castShadow>
        <sphereGeometry args={[r, 12, 10]} />
      </mesh>
    </group>
  );
};

const Glove: React.FC<{ pos: V3; rot: V3; m: Mats; side: 1 | -1 }> = ({ pos, rot, m, side }) => (
  <group position={pos} rotation={rot}>
    {/* cuff */}
    <mesh position={[0, 0.11, 0]} material={m.glove} castShadow>
      <cylinderGeometry args={[0.105, 0.075, 0.09, 20]} />
    </mesh>
    <mesh position={[0, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.glove} castShadow>
      <torusGeometry args={[0.1, 0.022, 10, 24]} />
    </mesh>
    {/* fist */}
    <mesh scale={[1.0, 0.95, 0.85]} material={m.glove} castShadow>
      <sphereGeometry args={[0.135, 24, 18]} />
    </mesh>
    {[-0.07, -0.023, 0.023, 0.07].map((x, i) => (
      <mesh key={i} position={[x, -0.035, 0.095]} material={m.glove} castShadow>
        <sphereGeometry args={[0.046, 14, 12]} />
      </mesh>
    ))}
    {/* thumb */}
    <mesh position={[side * 0.11, 0.02, 0.05]} rotation={[0, 0, side * -0.5]} material={m.glove} castShadow>
      <capsuleGeometry args={[0.04, 0.07, 6, 12]} />
    </mesh>
    {/* the three classic stitches on the back */}
    {[-0.04, 0, 0.04].map((x, i) => (
      <mesh key={i} position={[x, 0.03, -0.112]} rotation={[0.2, 0, 0]} material={m.rubber}>
        <boxGeometry args={[0.008, 0.07, 0.006]} />
      </mesh>
    ))}
  </group>
);

const Shoe: React.FC<{ pos: V3; pitch: number; m: Mats }> = ({ pos, pitch, m }) => (
  <group position={pos} rotation={[pitch, 0, 0]}>
    <mesh position={[0, 0.02, 0.09]} scale={[1, 0.62, 1.45]} material={m.shoe} castShadow>
      <sphereGeometry args={[0.17, 28, 20]} />
    </mesh>
    <mesh position={[0, -0.07, 0.07]} scale={[1.05, 0.2, 1.5]} material={m.rubber} castShadow>
      <sphereGeometry args={[0.17, 20, 12]} />
    </mesh>
    {/* little white highlight stripe = brand detail */}
    <mesh position={[0, 0.0, 0.33]} rotation={[0.3, 0, 0]} material={m.blue}>
      <boxGeometry args={[0.16, 0.025, 0.02]} />
    </mesh>
  </group>
);

// ---------- character ----------
export const Argenti: React.FC = () => {
  const frame = useCurrentFrame();
  const m = useMaterials();

  const [px, , pz] = charPos(frame);
  const heading = charHeading(frame);
  const run = runAmount(frame);
  const d = distAt(frame);
  const phase = d * 1.05; // stride frequency (radians per metre)
  const idleT = frame / 30;

  // bounce / squash
  const bounce = Math.abs(Math.sin(phase)) * 0.11 * run + Math.sin(idleT * 3.2) * 0.012 * (1 - run);
  const squash = 1 + Math.sin(phase * 2) * 0.035 * run;
  const lean = 0.16 * run;
  const bodyY = 1.32 + bounce;

  // finale pose blend (thumbs up + wave)
  const pose = interpolate(frame, [TL.runEnd + 2, TL.runEnd + 22], [0, 1], clamp);
  const intro = interpolate(frame, [TL.runStart - 16, TL.runStart], [1, 0], clamp);
  const wave = Math.sin(idleT * 9) * 0.12;

  // legs
  const legs = ([1, -1] as const).map((side) => {
    const ph = phase + (side === 1 ? 0 : Math.PI);
    const hip: V3 = [side * 0.21, bodyY - 0.46, -0.02];
    const fz = Math.sin(ph) * 0.48 * run;
    const lift = Math.max(0, Math.cos(ph)) * 0.32 * run;
    const stance = (1 - run) * side * 0.06;
    const ankle: V3 = [side * 0.27 + stance, 0.17 + lift, fz];
    const knee: V3 = [
      (hip[0] + ankle[0]) / 2 + side * 0.05,
      (hip[1] + ankle[1]) / 2,
      (hip[2] + ankle[2]) / 2 + 0.12 + lift * 0.4,
    ];
    const pitch = -Math.cos(ph) * 0.35 * run;
    return { hip, knee, ankle, pitch };
  });

  // arms (swing opposite to legs)
  const arms = ([1, -1] as const).map((side) => {
    const ph = phase + (side === 1 ? Math.PI : 0);
    const shoulder: V3 = [side * 0.5, bodyY - 0.06, 0];
    let hand: V3 = [side * 0.78, bodyY - 0.4 + Math.max(0, Math.sin(ph)) * 0.18 * run, Math.sin(ph) * 0.5 * run];
    let rot: V3 = [-Math.sin(ph) * 0.6 * run, 0, side * 0.2];
    // idle intro: +x hand waves at the camera
    if (side === 1) {
      const wv: V3 = [0.86 + wave, bodyY + 0.52, 0.18];
      hand = hand.map((h, i) => h + (wv[i] - h) * intro) as V3;
      rot = rot.map((r, i) => r + ([0, 0, 0.3 + wave * 2][i] - r) * intro) as V3;
      // finale: thumbs up next to the face
      const tu: V3 = [0.84, bodyY + 0.22, 0.3];
      hand = hand.map((h, i) => h + (tu[i] - h) * pose) as V3;
      rot = rot.map((r, i) => r + ([0.1, -0.4, 0.15][i] - r) * pose) as V3;
    } else {
      // other hand on the hip
      const hip: V3 = [-0.66, bodyY - 0.42, 0.02];
      const amt = Math.max(intro, pose);
      hand = hand.map((h, i) => h + (hip[i] - h) * amt) as V3;
      rot = rot.map((r, i) => r + ([0, 0, -1.2][i] - r) * amt) as V3;
    }
    const elbow: V3 = [
      (shoulder[0] + hand[0]) / 2 + side * 0.16,
      (shoulder[1] + hand[1]) / 2 - 0.05,
      (shoulder[2] + hand[2]) / 2 - 0.06,
    ];
    return { side, shoulder, elbow, hand, rot };
  });

  const bodyTilt = Math.sin(phase) * 0.06 * run; // side-to-side roll while running
  const finaleTilt = pose * -0.08;

  return (
    <group position={[px, 0, pz]} rotation={[0, heading, 0]}>
      <group rotation={[lean, 0, 0]} position={[0, 0, 0]}>
        {legs.map((l, i) => (
          <React.Fragment key={i}>
            <Limb pts={[l.hip, l.knee, l.ankle]} r={0.058} mat={m.rubber} />
            <Shoe pos={[l.ankle[0], l.ankle[1] - 0.06, l.ankle[2]]} pitch={l.pitch} m={m} />
          </React.Fragment>
        ))}
        {arms.map((a, i) => (
          <React.Fragment key={i}>
            <Limb pts={[a.shoulder, a.elbow, a.hand]} r={0.05} mat={m.rubber} />
            <Glove pos={a.hand} rot={a.rot} m={m} side={a.side} />
          </React.Fragment>
        ))}

        {/* BODY = the mate */}
        <group position={[0, bodyY, 0]} rotation={[0, 0, bodyTilt + finaleTilt]} scale={[1 / Math.sqrt(squash), squash, 1]}>
          <group scale={BODY_R / 0.6}>
            <mesh geometry={gourdGeometry} material={m.gourd} castShadow receiveShadow />
            <mesh geometry={gourdGeometry} material={m.rim} scale={1.002} />
            {/* brand-blue belly band */}
            <mesh position={[0, 0, 0.0]} material={m.blue}>
              <torusGeometry args={[0.603, 0.018, 12, 96]} />
            </mesh>
            {/* face (boca del mate) */}
            <mesh geometry={faceGeometry} material={m.face} receiveShadow />
            {/* virola: thick polished ring + dark inner lip + blue outer line */}
            <mesh position={[0, 0, 0.36]} material={m.silver} castShadow>
              <torusGeometry args={[0.5, 0.075, 32, 128]} />
            </mesh>
            <mesh position={[0, 0, 0.39]} material={m.darkMetal}>
              <torusGeometry args={[0.437, 0.02, 12, 96]} />
            </mesh>
            <mesh position={[0, 0, 0.33]} material={m.blue}>
              <torusGeometry args={[0.585, 0.018, 12, 96]} />
            </mesh>
            {/* bombilla */}
            <mesh material={m.silver} castShadow>
              <tubeGeometry args={[bombillaCurve, 48, 0.042, 16, false]} />
            </mesh>
            <group position={[0.66, 0.98, -0.05]} rotation={[0, 0, -0.62]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={m.silver} castShadow>
                <torusGeometry args={[0.052, 0.026, 12, 24]} />
              </mesh>
            </group>
            <mesh position={[0.97, 1.345, -0.06]} rotation={[0, 0, -0.9]} scale={[1.5, 0.6, 1]} material={m.silver} castShadow>
              <sphereGeometry args={[0.055, 16, 12]} />
            </mesh>
            {/* blue grip band on the bombilla, like the logo */}
            <mesh position={[0.52, 0.76, -0.025]} rotation={[0, 0, -0.6]} material={m.blue}>
              <cylinderGeometry args={[0.048, 0.048, 0.16, 16]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
