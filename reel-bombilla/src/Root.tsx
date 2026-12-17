import {Composition} from 'remotion';
import {Reel} from './Reel';
import {W, H} from './lib';

export const RemotionRoot: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={720} fps={30} width={W} height={H} />
);
