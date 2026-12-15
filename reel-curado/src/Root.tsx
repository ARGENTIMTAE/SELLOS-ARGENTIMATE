import React from 'react';
import {Composition, Folder} from 'remotion';
import './fonts';
import {SCENES, OVERLAP, TOTAL_FRAMES, SceneKey} from './timeline';
import {S1Gancho} from './scenes/S1Gancho';
import {S2Local} from './scenes/S2Local';
import {S3PorQue} from './scenes/S3PorQue';
import {S4Pasos} from './scenes/S4Pasos';
import {S5Acero} from './scenes/S5Acero';
import {S6Cierre} from './scenes/S6Cierre';
import {S7Placa} from './scenes/S7Placa';
import {Reel} from './Reel';
import {Portada} from './Portada';
import {Test} from './Test';

const scene = (id: string, C: React.FC, key: SceneKey) => (
  <Composition
    key={id}
    id={id}
    component={C}
    durationInFrames={SCENES[key].to - SCENES[key].from + (key === 'end' ? 0 : OVERLAP)}
    fps={30}
    width={1080}
    height={1920}
  />
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withVoice: true, withAudio: true}} />
    <Composition id="ReelSinVoz" component={Reel} durationInFrames={TOTAL_FRAMES} fps={30} width={1080} height={1920} defaultProps={{withVoice: false, withAudio: true}} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Folder name="Escenas">
      {scene('S1-Gancho', S1Gancho, 'hook')}
      {scene('S2-Local', S2Local, 'shop')}
      {scene('S3-PorQue', S3PorQue, 'why')}
      {scene('S4-Pasos', S4Pasos, 'steps')}
      {scene('S5-Acero', S5Acero, 'bonus')}
      {scene('S6-Cierre', S6Cierre, 'close')}
      {scene('S7-Placa', S7Placa, 'end')}
    </Folder>
    <Folder name="Dev">
      <Composition id="Test" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
    </Folder>
  </>
);
