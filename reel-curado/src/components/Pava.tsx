import React, {useId} from 'react';

/**
 * Pava esmaltada azul marino con tapa y manija de acero.
 * Se dibuja dentro de un <svg>. El ORIGEN (0,0) es la punta del pico,
 * así la rotación de vertido gira alrededor del pico.
 */
export const Pava: React.FC<{x: number; y: number; angle?: number; scale?: number; children?: React.ReactNode}> = ({
  x,
  y,
  angle = 0,
  scale = 1,
  children,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const u = (n: string) => `url(#${n}${id})`;
  return (
    <g transform={`translate(${x},${y}) rotate(${angle}) scale(${scale})`}>
      <defs>
        <linearGradient id={`body${id}`} x1="0" x2="1" y1="0" y2="0.3">
          <stop offset="0" stopColor="#2f4c7d" />
          <stop offset="0.35" stopColor="#1c3863" />
          <stop offset="0.75" stopColor="#13294B" />
          <stop offset="1" stopColor="#0a1629" />
        </linearGradient>
        <linearGradient id={`met${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#7d8794" />
          <stop offset="0.35" stopColor="#f4f6f9" />
          <stop offset="0.65" stopColor="#b9c2ce" />
          <stop offset="1" stopColor="#6b7482" />
        </linearGradient>
        <filter id={`bl${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {/* manija */}
      <path d="M160,40 C160,-70 300,-70 300,40" stroke="#0a1220" strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M163,34 C166,-56 292,-56 296,30" stroke="#3b4a63" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
      {/* pico */}
      <path d="M128,118 C92,106 46,58 8,-8 L-6,4 C26,64 70,150 126,182 Z" fill={u('body')} />
      <path d="M8,-8 C40,48 80,98 122,122" stroke="#5d7fb6" strokeWidth={3} fill="none" opacity={0.7} />
      <ellipse cx="1" cy="-2" rx="9" ry="6" fill="#0a1220" transform="rotate(-35 1 -2)" />
      {/* cuerpo */}
      <path d="M142,32 Q228,6 312,32 L340,190 Q342,224 302,228 L152,228 Q112,224 114,190 Z" fill={u('body')} />
      <ellipse cx="170" cy="110" rx="18" ry="62" fill="#ffffff" opacity={0.18} filter={u('bl')} />
      <path d="M312,32 L340,190" stroke="#A9CCFF" strokeWidth={4} opacity={0.35} />
      {/* banda inferior y tapa */}
      <path d="M116,200 L338,200 L340,212 Q342,228 302,230 L152,230 Q112,228 114,212 Z" fill={u('met')} />
      <ellipse cx="227" cy="28" rx="80" ry="15" fill={u('met')} />
      <ellipse cx="227" cy="24" rx="62" ry="10" fill="#aeb7c3" />
      <path d="M212,20 Q227,-6 242,20 Z" fill={u('met')} />
      <circle cx="227" cy="4" r="9" fill="#0a1220" />
      {children}
    </g>
  );
};
