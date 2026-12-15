import {FPS} from './lib/anim';
import {VOICE_TIMING} from './voice-timing';

/** Escenas en frames globales (30 fps) */
export const SCENES = {
  hook: {from: 0, to: 120},
  shop: {from: 120, to: 390},
  why: {from: 390, to: 570},
  steps: {from: 570, to: 1095},
  bonus: {from: 1095, to: 1185},
  close: {from: 1185, to: 1305},
  end: {from: 1305, to: 1455},
} as const;
export type SceneKey = keyof typeof SCENES;
export const TOTAL_FRAMES = 1455;
/** Solapamiento de transiciones */
export const OVERLAP = 16;

/** Sub-bloques de los pasos (frames globales) */
export const STEP_BLOCKS = [
  {from: 570, to: 630}, // intro
  {from: 630, to: 780}, // paso 1: untar, esperar, retirar
  {from: 780, to: 885}, // paso 2: yerba usada + agua tibia
  {from: 885, to: 975}, // paso 3: reposo 12 a 24 h
  {from: 975, to: 1095}, // paso 4: enjuagar y secar
];

export type Speaker = 'vo' | 'martin' | 'sofi';
export type Display = 'title' | 'caption' | 'bubble';
export type Line = {
  id: string;
  speaker: Speaker;
  text: string;
  start: number; // segundos
  end: number; // segundos
  display: Display;
};

export const LINES: Line[] = [
  {id: 'hook1', speaker: 'vo', text: 'Primer mate.', start: 0.5, end: 1.5, display: 'title'},
  {id: 'hook2', speaker: 'vo', text: 'Primer error.', start: 2.45, end: 3.5, display: 'title'},
  {id: 'm1', speaker: 'martin', text: '¡Lo estrené ayer y ya se partió!', start: 5.0, end: 6.8, display: 'bubble'},
  {id: 's1', speaker: 'sofi', text: '¿Y lo curaste antes de usarlo?', start: 7.15, end: 8.8, display: 'bubble'},
  {id: 'm2', speaker: 'martin', text: '¿Curarlo? ¿Es un mate o un paciente?', start: 9.2, end: 11.4, display: 'bubble'},
  {id: 'w1', speaker: 'vo', text: 'El algarrobo es natural: tiene poros y fibras.', start: 13.4, end: 16.0, display: 'caption'},
  {id: 'w2', speaker: 'vo', text: 'Agua hirviendo de golpe… y se raja.', start: 16.4, end: 18.6, display: 'caption'},
  {id: 'p0', speaker: 'vo', text: 'Así se cura un mate de algarrobo:', start: 19.15, end: 21.0, display: 'caption'},
  {id: 'p1', speaker: 'vo', text: 'Uno: untá el interior con manteca o aceite, dejalo actuar unos minutos y retiralo con papel de cocina.', start: 21.2, end: 25.9, display: 'caption'},
  {id: 'p2', speaker: 'vo', text: 'Dos: llenalo con yerba usada y agregale agua tibia.', start: 26.2, end: 28.9, display: 'caption'},
  {id: 'p3', speaker: 'vo', text: 'Tres: dejalo reposar de 12 a 24 horas.', start: 29.5, end: 31.9, display: 'caption'},
  {id: 'p4', speaker: 'vo', text: 'Cuatro: enjuagalo con agua tibia y dejalo secar bien, sin humedad y sin sol.', start: 32.6, end: 36.2, display: 'caption'},
  {id: 'b1', speaker: 'vo', text: '¿Y los de acero? No se curan. Lavalo y a cebar.', start: 36.7, end: 39.4, display: 'caption'},
  {id: 'c1', speaker: 'martin', text: 'Ahora sí: primero lo curo, después lo estreno.', start: 39.9, end: 42.8, display: 'bubble'},
  {id: 'e1', speaker: 'vo', text: 'Mates que duran. Si los curás.', start: 44.1, end: 46.4, display: 'title'},
];

/** Palabras clave en celeste hielo */
const KEY = [
  'curaste', 'curarlo', 'natural', 'poros', 'fibras', 'yerba', 'usada', 'manteca', 'aceite', 'papel',
  'tibia', '12', '24', 'horas', 'reposar', 'enjuagalo', 'secar', 'cebar', 'acero', 'curo', 'curás',
  'algarrobo', 'madera', 'lavalo', 'estreno', 'duran',
];
/** Palabras de error en coral */
const ERR = ['error', 'partió', 'hirviendo', 'raja'];

const norm = (w: string) => w.toLowerCase().replace(/[^a-záéíóúñü0-9]/g, '');
export const wordKind = (w: string): 'key' | 'err' | 'plain' => {
  const n = norm(w);
  if (ERR.includes(n)) return 'err';
  if (KEY.includes(n)) return 'key';
  return 'plain';
};

export type Word = {text: string; start: number; end: number; kind: 'key' | 'err' | 'plain'; syl: number};

const syllables = (w: string) => {
  const m = norm(w).match(/[aeiouáéíóúü]+/g);
  return Math.max(1, m ? m.length : 1);
};

/** Reparte los tiempos de cada palabra según su largo (o usa la alineación real de la voz). */
export const wordsOf = (line: Line): Word[] => {
  const real = VOICE_TIMING[line.id];
  const tokens = line.text.split(/\s+/).filter(Boolean);
  if (real && real.length === tokens.length) {
    return tokens.map((t, i) => ({text: t, start: real[i][0], end: real[i][1], kind: wordKind(t), syl: syllables(t)}));
  }
  const weights = tokens.map((t) => syllables(t) * 1.0 + 0.35);
  const pauses: number[] = tokens.map((t) => (/[.:?!…]$/.test(t) ? 0.9 : /,$/.test(t) ? 0.45 : 0));
  const total = weights.reduce((a, b) => a + b, 0) + pauses.reduce((a, b) => a + b, 0);
  const span = line.end - line.start;
  let t = line.start;
  return tokens.map((tok, i) => {
    const d = (weights[i] / total) * span;
    const w: Word = {text: tok, start: t, end: t + d, kind: wordKind(tok), syl: syllables(tok)};
    t += d + (pauses[i] / total) * span;
    return w;
  });
};

export const sec = (f: number) => f / FPS;

/** Apertura de boca (0..1) para un personaje en el frame global dado */
export const mouthFor = (speaker: Speaker, globalFrame: number) => {
  const t = sec(globalFrame);
  for (const line of LINES) {
    if (line.speaker !== speaker || t < line.start - 0.1 || t > line.end + 0.1) continue;
    for (const w of wordsOf(line)) {
      if (t >= w.start && t <= w.end) {
        const p = (t - w.start) / (w.end - w.start);
        const s = Math.abs(Math.sin(p * Math.PI * w.syl));
        return 0.25 + 0.75 * s * (0.8 + 0.2 * Math.sin(globalFrame * 1.3));
      }
    }
    return 0.05;
  }
  return 0;
};

export const isSpeaking = (speaker: Speaker, globalFrame: number) => {
  const t = sec(globalFrame);
  return LINES.some((l) => l.speaker === speaker && t >= l.start && t <= l.end);
};

export const lineById = (id: string) => LINES.find((l) => l.id === id)!;
