import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { mulberry } from "../lib/rand";
import {
  asphaltTexture,
  facadeTextures,
  neonTexture,
  sidewalkTexture,
} from "../lib/textures";
import { BRAND_BLUE } from "./Argenti";

export const SUN_DIR = new THREE.Vector3(0.08, 0.075, -1).normalize();
export const FOG_COLOR = "#a8457f";

const STREET_HALF = 7;
const WALK_W = 4.2;
const Z_NEAR = 45;
const Z_FAR = -330;
const CROSS_STREETS = [-78, -205];
const inCross = (z0: number, z1: number, pad = 6) =>
  CROSS_STREETS.some((c) => z1 > c - pad && z0 < c + pad);

const hdr = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k);

// ------------------------------------------------------------------ SKY
const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { sunDir: { value: SUN_DIR }, time: { value: 0 } },
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: `
      uniform vec3 sunDir; uniform float time;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.03; a*=0.5;} return s; }
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 deep   = vec3(0.10,0.04,0.28);
        vec3 violet = vec3(0.38,0.12,0.62);
        vec3 magenta= vec3(0.95,0.22,0.55);
        vec3 orange = vec3(1.00,0.52,0.22);
        vec3 gold   = vec3(1.00,0.78,0.38);
        vec3 col = mix(gold, orange, smoothstep(-0.02, 0.05, h));
        col = mix(col, magenta, smoothstep(0.04, 0.16, h));
        col = mix(col, violet, smoothstep(0.14, 0.38, h));
        col = mix(col, deep, smoothstep(0.38, 0.9, h));
        // warmer towards the sun azimuth
        float az = max(dot(normalize(d.xz), normalize(sunDir.xz)), 0.0);
        col = mix(col, col*vec3(1.15,0.95,0.8)+vec3(0.12,0.04,0.0), pow(az, 6.0) * (1.0 - smoothstep(0.0,0.5,h)));
        if (h < 0.0) col = mix(gold, vec3(0.45,0.15,0.35), smoothstep(0.0,-0.15,h));

        // streaky sunset clouds
        vec2 cp = vec2(d.x / max(h+0.12,0.05), h*9.0) * vec2(0.9, 1.0);
        float c = fbm(cp * vec2(1.2, 3.5) + vec2(3.1, 0.0));
        float band = smoothstep(0.05,0.11,h) * (1.0 - smoothstep(0.22,0.4,h));
        float cl = smoothstep(0.52, 0.78, c) * band;
        vec3 cloudCol = mix(vec3(1.0,0.45,0.55), vec3(1.0,0.75,0.45), pow(az,4.0));
        col = mix(col, cloudCol*1.05, cl*0.75);

        // the big low sun with retro bands in its lower half
        float sd = dot(d, normalize(sunDir));
        float ang = acos(clamp(sd,-1.0,1.0));
        float R = 0.105;
        vec3 sunCol = mix(vec3(4.0,1.6,0.6), vec3(4.5,3.4,1.4), smoothstep(-R, R, (d.y - sunDir.y)));
        float disk = 1.0 - smoothstep(R-0.003, R+0.002, ang);
        float yy = (d.y - sunDir.y) / R;
        float stripes = yy < -0.05 ? step(0.0, sin(yy*38.0 + yy*yy*18.0)) : 1.0;
        col = mix(col, sunCol, disk * mix(1.0, stripes, 0.85) * (1.0 - cl*0.6));
        col += vec3(1.0,0.45,0.25) * pow(max(sd,0.0), 18.0) * 0.9;
        col += vec3(1.0,0.35,0.45) * pow(max(sd,0.0), 4.0) * 0.25;
        gl_FragColor = vec4(col * vec3(0.82), 1.0);
        if (disk > 0.0) gl_FragColor.rgb = mix(gl_FragColor.rgb, col, disk);
        #include <colorspace_fragment>
      }`,
  });

const Sky: React.FC = () => {
  const mat = useMemo(skyMaterial, []);
  return (
    <mesh material={mat} position={[0, 0, -25]} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[800, 48, 32]} />
    </mesh>
  );
};

// ------------------------------------------------------------------ ENV MAP (reflections for metal)
const EnvMap: React.FC = () => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const envScene = new THREE.Scene();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMaterial());
    envScene.add(sky);
    const panel = (color: THREE.Color, pos: [number, number, number], size: [number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    };
    panel(hdr("#ff3fa4", 3), [-20, 6, 5], [6, 14]);
    panel(hdr("#33e1ff", 3), [20, 5, -6], [5, 14]);
    panel(hdr("#ffffff", 2), [0, 30, 10], [20, 10]);
    panel(hdr(BRAND_BLUE, 3), [8, 4, 25], [10, 6]);
    // dark street below
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: "#2a1830" }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2;
    envScene.add(floor);
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(envScene, 0.02);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.65;
    return () => {
      rt.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
};

// ------------------------------------------------------------------ STREET
const Street: React.FC = () => {
  const asphalt = useMemo(() => {
    const t = asphaltTexture().clone();
    t.repeat.set((STREET_HALF * 2) / 7, (Z_NEAR - Z_FAR) / 7);
    t.needsUpdate = true;
    return t;
  }, []);
  const walk = useMemo(() => {
    const t = sidewalkTexture().clone();
    t.repeat.set(WALK_W / 2, (Z_NEAR - Z_FAR) / 2);
    t.needsUpdate = true;
    return t;
  }, []);
  const len = Z_NEAR - Z_FAR;
  const zc = (Z_NEAR + Z_FAR) / 2;

  const dashes = useMemo(() => {
    const out: number[] = [];
    for (let z = Z_NEAR; z > Z_FAR; z -= 9) if (!inCross(z - 3, z, 7)) out.push(z - 1.5);
    return out;
  }, []);
  const dashRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    let i = 0;
    for (const x of [-3.5, 3.5])
      for (const z of dashes) {
        m.makeTranslation(x, 0.012, z);
        dashRef.current!.setMatrixAt(i++, m);
      }
    dashRef.current!.instanceMatrix.needsUpdate = true;
  }, [dashes]);

  const yellow = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffc93a", roughness: 0.5, emissive: "#3a2600" }), []);
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f1ecf3", roughness: 0.5 }), []);

  return (
    <group>
      {/* asphalt — slightly glossy, like a warm evening after a sprinkle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zc]} receiveShadow>
        <planeGeometry args={[STREET_HALF * 2, len]} />
        <meshStandardMaterial map={asphalt} roughness={0.62} metalness={0.08} color="#8f8796" envMapIntensity={1.0} />
      </mesh>
      {/* double yellow centre line (broken at cross streets) */}
      {[-0.14, 0.14].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.011, zc]} material={yellow} receiveShadow>
          <planeGeometry args={[0.12, len]} />
        </mesh>
      ))}
      {[-STREET_HALF + 0.35, STREET_HALF - 0.35].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.011, zc]} material={white} receiveShadow>
          <planeGeometry args={[0.14, len]} />
        </mesh>
      ))}
      <instancedMesh ref={dashRef} args={[undefined, undefined, dashes.length * 2]} material={white} receiveShadow>
        <boxGeometry args={[0.13, 0.002, 3]} />
      </instancedMesh>
      {/* crosswalks */}
      {CROSS_STREETS.map((cz) =>
        [cz + 8.5, cz - 8.5].map((z) => (
          <group key={z} position={[0, 0.013, z]}>
            {Array.from({ length: 11 }).map((_, i) => (
              <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-6 + i * 1.2, 0, 0]} material={white} receiveShadow>
                <planeGeometry args={[0.6, 3]} />
              </mesh>
            ))}
          </group>
        )),
      )}
      {/* cross-street asphalt */}
      {CROSS_STREETS.map((cz) => (
        <mesh key={cz} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, cz]} receiveShadow>
          <planeGeometry args={[400, 14]} />
          <meshStandardMaterial map={asphalt} roughness={0.45} metalness={0.1} color="#8f8796" />
        </mesh>
      ))}
      {/* sidewalks + curbs */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (STREET_HALF + WALK_W / 2), 0.08, zc]} receiveShadow castShadow>
            <boxGeometry args={[WALK_W, 0.16, len]} />
            <meshStandardMaterial map={walk} roughness={0.8} color="#ffffff" />
          </mesh>
          <mesh position={[side * (STREET_HALF + 0.08), 0.09, zc]} receiveShadow>
            <boxGeometry args={[0.18, 0.18, len]} />
            <meshStandardMaterial color="#e8dce2" roughness={0.7} />
          </mesh>
          {/* ground beyond (plazas / lots), mostly hidden by buildings */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[side * 120, 0.0, zc]} receiveShadow>
            <planeGeometry args={[220, len + 200]} />
            <meshStandardMaterial color="#5a3a55" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ BUILDINGS
const PASTELS = ["#ffc9da", "#bff0e4", "#fbe6c4", "#dccbff", "#ffd2a8", "#f7f3ef", "#b8e2ff", "#ffb8c9"];
const NEONS = ["#ff2fa0", "#21e3ff", "#ff5ce1", "#4dfff0", "#ffd84a", BRAND_BLUE];
const SIGNS = ["MATE CLUB", "HOTEL SOL", "YERBA BAR", "BOMBILLA", "TERMO 24H", "CEBADOR", "PALMERA", "HOTEL ARGENTI"];

type Building = {
  side: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  neon: string;
  variant: number;
  sign?: string;
  tower: boolean;
  awning: string;
};

const useBuildings = () =>
  useMemo(() => {
    const rnd = mulberry(42);
    const out: Building[] = [];
    let signIdx = 0;
    for (const side of [-1, 1]) {
      let z = Z_NEAR;
      let k = 0;
      while (z > Z_FAR) {
        const w = 10 + rnd() * 8;
        const z0 = z - w;
        if (inCross(z0, z, 8)) {
          z -= 4;
          continue;
        }
        const dist = Math.max(0, -z0);
        const h = 9 + rnd() * 9 + (dist > 110 ? rnd() * 26 : 0) + (rnd() > 0.85 ? 10 : 0);
        out.push({
          side,
          z: z - w / 2,
          w: w - 0.6,
          d: 11 + rnd() * 4,
          h,
          color: PASTELS[Math.floor(rnd() * PASTELS.length)],
          neon: NEONS[Math.floor(rnd() * NEONS.length)],
          variant: Math.floor(rnd() * 4),
          sign: k % 2 === (side > 0 ? 0 : 1) ? SIGNS[signIdx++ % SIGNS.length] : undefined,
          tower: rnd() > 0.45,
          awning: NEONS[Math.floor(rnd() * 4)],
        });
        z = z0 - 0.4 - rnd() * 1.2;
        k++;
      }
    }
    return out;
  }, []);

const neonMat = (hex: string, k = 3.2) => new THREE.MeshBasicMaterial({ color: hdr(hex, k), toneMapped: false });

const BuildingMesh: React.FC<{ b: Building }> = ({ b }) => {
  const mats = useMemo(() => {
    const { map, emissive } = facadeTextures(b.variant);
    const m = map.clone();
    const e = emissive.clone();
    // texture holds 4x4 bays; one bay ~3.2m wide, one floor ~3.4m tall
    m.repeat.set(b.w / 12.8, b.h / 13.6);
    e.repeat.copy(m.repeat);
    m.needsUpdate = e.needsUpdate = true;
    const side = new THREE.MeshStandardMaterial({
      map: m,
      color: b.color,
      emissiveMap: e,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 1.5,
      roughness: 0.75,
    });
    const plain = new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.8 });
    const trim = new THREE.MeshStandardMaterial({ color: "#fffaf4", roughness: 0.6 });
    return { side, plain, trim, neon: neonMat(b.neon), neon2: neonMat(b.neon, 1.4) };
  }, [b]);
  const x = b.side * (STREET_HALF + WALK_W + b.d / 2);
  const front = -b.side * (b.d / 2); // local x of the street-facing facade
  return (
    <group position={[x, 0, b.z]}>
      <mesh position={[0, b.h / 2, 0]} castShadow receiveShadow material={[mats.side, mats.side, mats.plain, mats.plain, mats.side, mats.side]}>
        <boxGeometry args={[b.d, b.h, b.w]} />
      </mesh>
      {/* parapet */}
      <mesh position={[0, b.h + 0.35, 0]} material={mats.trim} castShadow>
        <boxGeometry args={[b.d + 0.3, 0.7, b.w + 0.3]} />
      </mesh>
      {/* art-deco stepped crown */}
      {b.tower && (
        <group position={[front * 0.55, b.h, 0]}>
          <mesh position={[0, 1.6, 0]} material={mats.trim} castShadow>
            <boxGeometry args={[2.4, 3.2, b.w * 0.42]} />
          </mesh>
          <mesh position={[0, 3.9, 0]} material={mats.plain} castShadow>
            <boxGeometry args={[1.6, 1.6, b.w * 0.24]} />
          </mesh>
          <mesh position={[front > 0 ? 1.22 : -1.22, 1.6, 0]} material={mats.neon}>
            <boxGeometry args={[0.08, 3.0, 0.12]} />
          </mesh>
          <mesh position={[0, 5.4, 0]} material={mats.trim}>
            <cylinderGeometry args={[0.05, 0.12, 1.6, 6]} />
          </mesh>
        </group>
      )}
      {/* neon bands across the facade */}
      <mesh position={[front + -Math.sign(front) * -0.06, 4.1, 0]} material={mats.neon}>
        <boxGeometry args={[0.1, 0.12, b.w * 0.96]} />
      </mesh>
      <mesh position={[front + -Math.sign(front) * -0.06, b.h - 0.25, 0]} material={mats.neon2}>
        <boxGeometry args={[0.1, 0.1, b.w * 0.98]} />
      </mesh>
      {/* vertical corner neon */}
      <mesh position={[front + -Math.sign(front) * -0.06, b.h / 2, b.w / 2 - 0.1]} material={mats.neon}>
        <boxGeometry args={[0.1, b.h - 0.6, 0.1]} />
      </mesh>
      {/* awning + shopfront glow */}
      <mesh position={[front + -Math.sign(front) * -0.9, 3.1, 0]} rotation={[0, 0, Math.sign(front) * -0.35]} castShadow>
        <boxGeometry args={[1.8, 0.08, b.w * 0.7]} />
        <meshStandardMaterial color={b.awning} roughness={0.6} />
      </mesh>
      <mesh position={[front + -Math.sign(front) * -0.03, 1.4, 0]}>
        <boxGeometry args={[0.04, 2.2, b.w * 0.6]} />
        <meshBasicMaterial color={hdr("#ffcf9a", 1.6)} toneMapped={false} />
      </mesh>
      {b.sign && <BladeSign text={b.sign} color={b.neon} x={front} h={Math.min(b.h - 2, 11)} z={b.w / 2 - 1.2} />}
    </group>
  );
};

const BladeSign: React.FC<{ text: string; color: string; x: number; h: number; z: number }> = ({ text, color, x, h, z }) => {
  const tex = useMemo(() => neonTexture(text.replace(" ", ""), true), [text]);
  const letters = text.replace(" ", "").length;
  const H = Math.min(h - 3.6, letters * 0.75 + 0.5);
  const W = 1.25;
  const out = -Math.sign(x);
  return (
    <group position={[x + out * 0.9, 3.8 + H / 2, z]}>
      <mesh>
        <boxGeometry args={[1.5, H + 0.25, 0.18]} />
        <meshStandardMaterial color="#1a1426" roughness={0.5} metalness={0.4} />
      </mesh>
      {[0.1, -0.1].map((o) => (
        <mesh key={o} position={[0, 0, o]} rotation={[0, o > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[W, H]} />
          <meshBasicMaterial map={tex} transparent color={hdr(color, 4)} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Big rooftop billboard facing the camera — brand placement. */
const RooftopSign: React.FC<{ pos: [number, number, number]; text: string; color: string; scale?: number }> = ({ pos, text, color, scale = 1 }) => {
  const tex = useMemo(() => neonTexture(text, false), [text]);
  const aspect = tex.image.width / tex.image.height;
  const H = 2.6 * scale;
  return (
    <group position={pos}>
      {[-0.35, 0.35].map((f) => (
        <mesh key={f} position={[f * aspect * H, -H / 2 - 1, -0.3]}>
          <boxGeometry args={[0.15, 2.4, 0.15]} />
          <meshStandardMaterial color="#26203a" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.12]}>
        <boxGeometry args={[aspect * H + 0.4, H + 0.3, 0.12]} />
        <meshStandardMaterial color="#120d1d" roughness={0.6} />
      </mesh>
      <mesh>
        <planeGeometry args={[aspect * H, H]} />
        <meshBasicMaterial map={tex} transparent color={hdr(color, 5)} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ PALMS (instanced)
const frondGeometry = (() => {
  const L = 3.4;
  const g = new THREE.PlaneGeometry(1, 1, 26, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) + 0.5; // 0..1 along frond
    const v = p.getY(i); // -0.5..0.5 across
    const seg = Math.round(s * 26);
    const tooth = seg % 2 === 0 ? 1 : 0.55;
    const w = 0.85 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.05)), 0.7) * tooth;
    const x = s * L;
    const y = 0.55 * s - 1.55 * s * s - Math.abs(v) * w * 0.45;
    p.setXYZ(i, x, y, v * w);
  }
  g.computeVertexNormals();
  return g;
})();

const Palms: React.FC = () => {
  const data = useMemo(() => {
    const rnd = mulberry(7);
    const trunks: THREE.Matrix4[] = [];
    const fronds: THREE.Matrix4[] = [];
    const nuts: THREE.Matrix4[] = [];
    for (const side of [-1, 1]) {
      for (let z = Z_NEAR - (side > 0 ? 4 : 10); z > Z_FAR; z -= 13) {
        if (inCross(z - 1, z + 1, 8)) continue;
        const base = new THREE.Vector3(side * (STREET_HALF + 1.4), 0.16, z + (rnd() - 0.5) * 2);
        const H = 7.5 + rnd() * 3.5;
        const lean = new THREE.Vector3(-side * (0.6 + rnd() * 1.4), 0, (rnd() - 0.5) * 1.6);
        const segs = 16;
        const pt = (t: number) => base.clone().add(new THREE.Vector3(lean.x * t * t, H * t, lean.z * t * t));
        for (let i = 0; i < segs; i++) {
          const a = pt(i / segs), b = pt((i + 1) / segs);
          const dir = b.clone().sub(a);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
          const sc = 1 - (i / segs) * 0.35;
          trunks.push(new THREE.Matrix4().compose(a.clone().add(dir.multiplyScalar(0.5)), q, new THREE.Vector3(sc, (H / segs) / 0.6, sc)));
        }
        const top = pt(1);
        const n = 11;
        for (let k = 0; k < n; k++) {
          const yaw = (k / n) * Math.PI * 2 + rnd() * 0.4;
          const pitch = (rnd() - 0.3) * 0.5;
          const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, pitch, "YXZ"));
          const s = 0.85 + rnd() * 0.35;
          fronds.push(new THREE.Matrix4().compose(top, q, new THREE.Vector3(s, s, s)));
        }
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          nuts.push(new THREE.Matrix4().makeTranslation(top.x + Math.cos(a) * 0.22, top.y - 0.25, top.z + Math.sin(a) * 0.22));
        }
      }
    }
    return { trunks, fronds, nuts };
  }, []);
  const tRef = useRef<THREE.InstancedMesh>(null);
  const fRef = useRef<THREE.InstancedMesh>(null);
  const nRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    data.trunks.forEach((m, i) => tRef.current!.setMatrixAt(i, m));
    data.fronds.forEach((m, i) => fRef.current!.setMatrixAt(i, m));
    data.nuts.forEach((m, i) => nRef.current!.setMatrixAt(i, m));
    [tRef, fRef, nRef].forEach((r) => {
      r.current!.instanceMatrix.needsUpdate = true;
      r.current!.computeBoundingSphere();
    });
  }, [data]);
  return (
    <group>
      <instancedMesh ref={tRef} args={[undefined, undefined, data.trunks.length]} castShadow receiveShadow frustumCulled={false}>
        <cylinderGeometry args={[0.15, 0.21, 0.6, 10]} />
        <meshStandardMaterial color="#8a6a58" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={fRef} args={[undefined, undefined, data.fronds.length]} geometry={frondGeometry} castShadow frustumCulled={false}>
        <meshStandardMaterial color="#2f6b45" roughness={0.65} side={THREE.DoubleSide} emissive="#0b2414" />
      </instancedMesh>
      <instancedMesh ref={nRef} args={[undefined, undefined, data.nuts.length]} castShadow frustumCulled={false}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#5a3b22" roughness={0.7} />
      </instancedMesh>
    </group>
  );
};

// ------------------------------------------------------------------ STREET LIGHTS
const StreetLights: React.FC = () => {
  const spots = useMemo(() => {
    const out: [number, number][] = [];
    for (const side of [-1, 1])
      for (let z = Z_NEAR - (side > 0 ? 18 : 5); z > Z_FAR; z -= 26) if (!inCross(z - 1, z + 1, 8)) out.push([side, z]);
    return out;
  }, []);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2b2438", metalness: 0.7, roughness: 0.35 }), []);
  const lamp = useMemo(() => neonMat("#ffd9a0", 5), []);
  return (
    <group>
      {spots.map(([side, z]) => (
        <group key={`${side}${z}`} position={[side * (STREET_HALF + 0.6), 0, z]}>
          <mesh position={[0, 3.6, 0]} material={metal} castShadow>
            <cylinderGeometry args={[0.07, 0.11, 7.2, 8]} />
          </mesh>
          <mesh position={[-side * 0.9, 7.1, 0]} rotation={[0, 0, Math.PI / 2]} material={metal}>
            <cylinderGeometry args={[0.05, 0.05, 1.8, 6]} />
          </mesh>
          <mesh position={[-side * 1.7, 7.0, 0]} material={lamp}>
            <boxGeometry args={[0.6, 0.12, 0.3]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ CARS
const carShapes = (() => {
  const body = new THREE.Shape();
  const P = [
    [-2.25, 0.32], [-2.3, 0.78], [-2.05, 0.95], [-0.95, 0.98], [0.95, 0.98], [1.35, 0.92],
    [2.2, 0.78], [2.32, 0.5], [2.22, 0.3],
  ];
  body.moveTo(P[0][0], P[0][1]);
  P.slice(1).forEach(([x, y]) => body.lineTo(x, y));
  body.closePath();
  const cabin = new THREE.Shape();
  const C = [[-1.3, 0.95], [-0.75, 1.42], [0.45, 1.42], [1.2, 0.95]];
  cabin.moveTo(C[0][0], C[0][1]);
  C.slice(1).forEach(([x, y]) => cabin.lineTo(x, y));
  cabin.closePath();
  const ex = (s: THREE.Shape, depth: number) => {
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, curveSegments: 6 });
    g.translate(0, 0, -depth / 2);
    g.rotateY(-Math.PI / 2); // length along Z (front = -Z before car rotation)
    return g;
  };
  return { body: ex(body, 1.72), cabin: ex(cabin, 1.46) };
})();

const CAR_COLORS = ["#2fd3c4", "#ff4f9a", "#f4f1ea", "#b48cff", "#ffd23f", "#1c1c28", "#ff7a3d", "#7fd6ff"];

const Car: React.FC<{ pos: [number, number, number]; yaw: number; color: string; lights?: boolean }> = ({ pos, yaw, color, lights }) => {
  const paint = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color, metalness: 0.4, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 }),
    [color],
  );
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#1a1c2c", metalness: 0.2, roughness: 0.05, clearcoat: 1 }), []);
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <mesh geometry={carShapes.body} material={paint} castShadow receiveShadow />
      <mesh geometry={carShapes.cabin} material={glass} castShadow />
      {[
        [0.86, 1.45],
        [-0.86, 1.45],
        [0.86, -1.45],
        [-0.86, -1.45],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.36, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.3, 20]} />
            <meshStandardMaterial color="#0e0e12" roughness={0.8} />
          </mesh>
          <mesh position={[0, Math.sign(x) * 0.16, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.03, 16]} />
            <meshStandardMaterial color="#d9dde5" metalness={1} roughness={0.2} />
          </mesh>
        </group>
      ))}
      {/* lights: front is -Z in car space */}
      {[-0.62, 0.62].map((x) => (
        <React.Fragment key={x}>
          <mesh position={[x, 0.66, -2.36]}>
            <boxGeometry args={[0.36, 0.13, 0.05]} />
            <meshBasicMaterial color={hdr("#fff4dc", lights ? 6 : 1.2)} toneMapped={false} />
          </mesh>
          <mesh position={[x, 0.7, 2.33]}>
            <boxGeometry args={[0.42, 0.11, 0.05]} />
            <meshBasicMaterial color={hdr("#ff2244", lights ? 4 : 1.6)} toneMapped={false} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
};

const ParkedCars: React.FC = () => {
  const cars = useMemo(() => {
    const rnd = mulberry(77);
    const out: { pos: [number, number, number]; yaw: number; color: string }[] = [];
    const slots = [
      [1, 14], [1, -12], [1, -36], [1, -104], [1, -140], [-1, 4], [-1, -24], [-1, -58], [-1, -112], [-1, -160], [1, -175],
    ];
    slots.forEach(([side, z], i) => {
      out.push({
        pos: [side * (STREET_HALF - 1.25), 0, z],
        yaw: side > 0 ? 0 : Math.PI,
        color: CAR_COLORS[(i * 3 + Math.floor(rnd() * 3)) % CAR_COLORS.length],
      });
    });
    return out;
  }, []);
  return (
    <group>
      {cars.map((c, i) => (
        <Car key={i} {...c} />
      ))}
    </group>
  );
};

/** A car cruising toward the camera on the opposite lane — sells the "living city". */
const TrafficCar: React.FC = () => {
  const frame = useCurrentFrame();
  const z = -40 + (frame - 205) * 0.5;
  return <Car pos={[-3.4, 0, z]} yaw={Math.PI} color="#ff4f9a" lights />;
};

// ------------------------------------------------------------------ WORLD
export const World: React.FC = () => {
  const buildings = useBuildings();
  return (
    <group>
      <EnvMap />
      <Sky />
      <Street />
      {buildings.map((b, i) => (
        <BuildingMesh key={i} b={b} />
      ))}
      <RooftopSign pos={[9, 21, -93]} text="ARGENTIMATE" color={BRAND_BLUE} scale={1.5} />
      <RooftopSign pos={[-15, 17, -98]} text="MATE CITY" color="#ff3fa4" scale={1.1} />
      <Palms />
      <StreetLights />
      <ParkedCars />
      <TrafficCar />
    </group>
  );
};
