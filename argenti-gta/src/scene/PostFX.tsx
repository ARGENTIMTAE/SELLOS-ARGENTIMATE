import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BloomEffect,
  DepthOfFieldEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  SMAAEffect,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from "postprocessing";

/**
 * Synchronous post-processing stack (built in useMemo so it is ready on the very
 * first rendered frame). Rendering is triggered by Remotion's advance() call —
 * nothing animates by itself.
 */
export const PostFX: React.FC<{ focus: THREE.Vector3; width: number; height: number }> = ({ focus, width, height }) => {
  const { gl, scene, camera } = useThree();
  const fx = useMemo(() => {
    const composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
    composer.addPass(new RenderPass(scene, camera));
    const dof = new DepthOfFieldEffect(camera, { worldFocusRange: 16, bokehScale: 1.4, resolutionScale: 0.5 });
    dof.target = new THREE.Vector3();
    const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.05, luminanceSmoothing: 0.08, intensity: 0.75, radius: 0.7 });
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
    const vignette = new VignetteEffect({ offset: 0.32, darkness: 0.5 });
    const smaa = new SMAAEffect();
    composer.addPass(new EffectPass(camera, smaa));
    composer.addPass(new EffectPass(camera, dof));
    composer.addPass(new EffectPass(camera, bloom, tone, vignette));
    composer.setSize(width, height);
    return { composer, dof };
  }, [gl, scene, camera, width, height]);
  useEffect(() => () => fx.composer.dispose(), [fx]);

  fx.dof.target!.copy(focus);

  useFrame(() => {
    fx.composer.render(1 / 30);
  }, 1);
  return null;
};
