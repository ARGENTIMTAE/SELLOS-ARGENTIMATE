import { Composition } from "remotion";
import { ArgentiMateCity } from "./Video";
import T from "./timeline.json";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ArgentiMateCity"
      component={ArgentiMateCity}
      durationInFrames={T.durationInFrames}
      fps={T.fps}
      width={1080}
      height={1920}
    />
  );
};
