import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Mate, mateBox} from '../components/Mate';
export const MateTest: React.FC = () => (
  <AbsoluteFill style={{background: '#eef0f2'}}>
    <div style={mateBox(640, 540, 900)}><Mate size={640} /></div>
  </AbsoluteFill>
);
