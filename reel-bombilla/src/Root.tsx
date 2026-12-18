import {Composition} from 'remotion';
import {Reel} from './Reel';
import {Curar, CURAR_FRAMES} from './videos/Curar';
import {Hongos} from './videos/Hongos';
import {CalabazaMadera} from './videos/CalabazaMadera';
import {LimpiarBombilla} from './videos/LimpiarBombilla';
import {W, H} from './lib';

const common = {durationInFrames: 720, fps: 30, width: W, height: H};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} {...common} />
    <Composition id="Curar" component={Curar} {...common} durationInFrames={CURAR_FRAMES} />
    <Composition id="Hongos" component={Hongos} {...common} />
    <Composition id="CalabazaMadera" component={CalabazaMadera} {...common} />
    <Composition id="LimpiarBombilla" component={LimpiarBombilla} {...common} />
  </>
);
