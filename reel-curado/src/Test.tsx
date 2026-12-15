import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Mate, mateBox} from './components/Mate';
import {Character} from './components/Character';
import {StudioBg, FilmFinish} from './components/Stage';

export const Test: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <StudioBg />
      <div style={mateBox(420, 540, 520)}>
        <Mate size={420} crack={1} crackGlow={0.8} frame={f} bombilla={1} fill="yerba" fillLevel={1} steam={1} />
      </div>
      <div style={{position: 'absolute', left: 0, top: 900}}>
        <Character who="martin" frame={f} width={520} face={{mouth: 0.6, smile: 0.2, brow: 0.4}} armL={{sh: -20, el: -110}}
          itemL={<g transform="translate(-60,-150) "><Mate size={120} crack={1} crackGlow={0.6} /></g>} />
      </div>
      <div style={{position: 'absolute', left: 540, top: 900}}>
        <Character who="sofi" frame={f} width={520} face={{mouth: 0, smile: 0.7, brow: 0.2, squint: 0}} armR={{sh: 10, el: -20, open: true}} />
      </div>
      <FilmFinish frame={f} />
    </AbsoluteFill>
  );
};
