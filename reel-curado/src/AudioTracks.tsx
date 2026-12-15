import React from 'react';
import {Audio, getStaticFiles, staticFile} from 'remotion';

/** Pista de audio mezclada (música + efectos + voz) generada por scripts/mix_audio.py */
export const AudioTracks: React.FC<{withVoice: boolean}> = ({withVoice}) => {
  const name = withVoice ? 'audio/mix_con_voz.wav' : 'audio/mix_sin_voz.wav';
  const exists = getStaticFiles().some((f) => f.name === name);
  if (!exists) return null;
  return <Audio src={staticFile(name)} />;
};
