import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Scene } from "./scene/Scene";
import { EndCard, HelpBox, IntroTitles, Minimap, MissionBanner, Subtitles, TopRight } from "./hud/Hud";
import { fontsReady } from "./lib/fonts";
import { preloadMateTextures } from "./scene/Pickups";
import { preloadArgentiGLB } from "./scene/ArgentiGLB";

export const ArgentiMateCity: React.FC<{ post?: boolean }> = ({ post = true }) => {
  const { width, height } = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([fontsReady, preloadMateTextures(), preloadArgentiGLB()]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#12082a" }}>
      {ready && (
        <ThreeCanvas
          width={width}
          height={height}
          shadows="soft"
          dpr={1}
          gl={{ antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true }}
          camera={{ fov: 52, near: 0.1, far: 2500, position: [0, 2, 6] }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.NoToneMapping; // tone mapping happens in post (Neutral)
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
        >
          <Scene post={post} />
        </ThreeCanvas>
      )}
      <Minimap />
      <TopRight />
      <HelpBox />
      <Subtitles />
      <IntroTitles />
      <MissionBanner />
      <EndCard />
      <Audio src={staticFile("audio/soundtrack.wav")} />
    </AbsoluteFill>
  );
};
