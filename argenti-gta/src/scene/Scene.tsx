import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { useVideoConfig } from "remotion";
import { PostFX } from "./PostFX";
import { cameraAt } from "../lib/camera";
import { charPos } from "../lib/timeline";
import { Argenti, BRAND_BLUE } from "./Argenti";
import { Pickups } from "./Pickups";
import { ArgentiGLB, hasArgentiGLB } from "./ArgentiGLB";
import { FOG_COLOR, SUN_DIR, World } from "./World";

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { pos, look, roll } = cameraAt(frame);
  camera.position.set(...pos);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(...look);
  camera.updateMatrixWorld();
  return null;
};

const Lights: React.FC = () => {
  const frame = useCurrentFrame();
  const [x, , z] = charPos(frame);
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(x, 0, z - 4);
  target.updateMatrixWorld();
  const sun = SUN_DIR.clone().multiplyScalar(40);
  return (
    <group>
      <primitive object={target} />
      <directionalLight
        position={[x + sun.x, 9, z + sun.z]}
        target={target}
        intensity={2.6}
        color="#ffb07a"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={90}
      />
      {/* soft key from the camera side so Argenti's face reads (studio fill) */}
      <directionalLight position={[x - 2, 5, z + 10]} intensity={1.3} color="#fff4ee" />
      <hemisphereLight args={["#a77bff", "#3a1430", 0.55]} />
      {/* brand-blue + neon-pink kickers that wrap the character */}
      <pointLight position={[x + 2.2, 2.6, z - 1.5]} color={BRAND_BLUE} intensity={14} distance={7} decay={2} />
      <pointLight position={[x - 2.4, 2.2, z + 1]} color="#ff3fa4" intensity={4} distance={6} decay={2} />
    </group>
  );
};

export const Scene: React.FC<{ post?: boolean }> = ({ post = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [x, , z] = charPos(frame);
  return (
    <>
      <fogExp2 attach="fog" args={[FOG_COLOR, 0.0062]} />
      <CameraRig />
      <Lights />
      <World />
      <Pickups />
      {hasArgentiGLB() ? <ArgentiGLB /> : <Argenti />}
      {post && <PostFX focus={new THREE.Vector3(x, 1.3, z)} width={width} height={height} />}
    </>
  );
};
