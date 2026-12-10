import React from 'react';
import { staticFile } from 'remotion';

const faces: [string, number, string][] = [
  ['Kanit', 300, 'Kanit-300.woff2'],
  ['Kanit', 400, 'Kanit-400.woff2'],
  ['Kanit', 600, 'Kanit-600.woff2'],
  ['Kanit', 700, 'Kanit-700.woff2'],
  ['Great Vibes', 400, 'GreatVibes-400.woff2'],
];

export const Fonts: React.FC = () => (
  <style>
    {faces
      .map(([f, w, file]) => `@font-face{font-family:"${f}";font-weight:${w};src:url(${staticFile('fonts/' + file)}) format("woff2");}`)
      .join('\n')}
  </style>
);
