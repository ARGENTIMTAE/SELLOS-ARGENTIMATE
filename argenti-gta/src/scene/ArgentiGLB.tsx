import React from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getStaticFiles, staticFile, useCurrentFrame } from "remotion";
import { charHeading, charPos, distAt, runAmount } from "../lib/timeline";

/** If public/argenti.glb exists it replaces the procedural character. */
export const GLB_NAME = "argenti.glb";
export const hasArgentiGLB = () => getStaticFiles().some((f) => f.name === GLB_NAME);

let MODEL: THREE.Group | null = null;
export const preloadArgentiGLB = async () => {
  if (!hasArgentiGLB() || MODEL) return;
  const gltf = await new GLTFLoader().loadAsync(staticFile(GLB_NAME));
  const root = gltf.scene;
  // normalise: feet on the ground, ~2.1 m tall, facing +Z
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const k = 2.1 / size.y;
  root.scale.setScalar(k);
  const box2 = new THREE.Box3().setFromObject(root);
  root.position.y -= box2.min.y;
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  MODEL = root;
};

export const ArgentiGLB: React.FC = () => {
  const frame = useCurrentFrame();
  if (!MODEL) return null;
  const [x, , z] = charPos(frame);
  const run = runAmount(frame);
  const ph = distAt(frame) * 1.05;
  const bounce = Math.abs(Math.sin(ph)) * 0.1 * run;
  return (
    <group position={[x, bounce, z]} rotation={[0, charHeading(frame), 0]}>
      <group rotation={[0.14 * run, 0, Math.sin(ph) * 0.06 * run]}>
        <primitive object={MODEL} />
      </group>
    </group>
  );
};
