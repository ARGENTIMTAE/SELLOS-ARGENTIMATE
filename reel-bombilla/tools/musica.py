"""Genera una música de fondo folklórica (guitarra + bombo + shaker, 6/8) y la
baja automáticamente cuando hablan los personajes.

uso: python3 tools/musica.py <voces.wav> <salida.wav>
<voces.wav> es la pista de voces del video (mono 44.1 kHz); define duración y "ducking".
"""
import sys, wave, struct
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def read_wav(p):
    w = wave.open(p)
    n = w.getnframes()
    x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    if w.getnchannels() == 2:
        x = x.reshape(-1, 2).mean(1)
    return x

def pluck(freq, dur, bright=0.5, decay=0.996):
    """Cuerda punteada (Karplus-Strong) vectorizada por bloques."""
    N = int(SR / freq)
    total = int(SR * dur)
    buf = rng.uniform(-1, 1, N).astype(np.float32)
    # suavizar la excitación: menos brillo = más redondo
    for _ in range(int((1 - bright) * 4)):
        buf = 0.5 * (buf + np.roll(buf, 1))
    out = np.zeros(total + N, dtype=np.float32)
    out[:N] = buf
    i = N
    while i < total:
        prev = out[i - N:i]
        nxt = decay * 0.5 * (prev + np.concatenate(([out[i - N - 1] if i - N - 1 >= 0 else 0], prev[:-1])))
        L = min(N, total - i)
        out[i:i + L] = nxt[:L]
        i += N
    env = np.ones(total, dtype=np.float32)
    rel = int(0.03 * SR)
    env[-rel:] = np.linspace(1, 0, rel)
    return out[:total] * env

def bombo(dur=0.35):
    t = np.arange(int(SR * dur)) / SR
    f = 48 + 70 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 9)).astype(np.float32)

def shaker(dur=0.06):
    n = int(SR * dur)
    x = rng.uniform(-1, 1, n).astype(np.float32)
    x = np.diff(np.concatenate(([0], x)))  # paso-alto simple
    return x * np.exp(-np.arange(n) / SR * 60)

NOTE = {'E2': 82.41, 'G2': 98.0, 'A2': 110.0, 'B2': 123.47, 'C3': 130.81, 'D3': 146.83, 'E3': 164.81,
        'F#3': 185.0, 'G3': 196.0, 'A3': 220.0, 'B3': 246.94, 'C4': 261.63, 'D4': 293.66, 'E4': 329.63,
        'F#4': 369.99, 'G4': 392.0, 'A4': 440.0, 'B4': 493.88, 'C5': 523.25, 'D5': 587.33}
CHORDS = {
    'G': ('G2', 'D3', ['G3', 'B3', 'D4']),
    'D': ('D3', 'A2', ['F#3', 'A3', 'D4']),
    'C': ('C3', 'G2', ['G3', 'C4', 'E4']),
    'Em': ('E2', 'B2', ['G3', 'B3', 'E4']),
}
PROG = ['G', 'G', 'D', 'D', 'C', 'C', 'D', 'D', 'G', 'G', 'Em', 'Em', 'C', 'D', 'G', 'G']
# melodía simple (una nota por compás, cada 2 vueltas) para darle vida
MELO = {0: ['D5', 'B4'], 2: ['A4', 'F#4'], 4: ['G4', 'E4'], 6: ['F#4', 'A4'], 8: ['B4', 'D5'], 10: ['B4', 'G4'], 12: ['E4', 'G4'], 13: ['F#4', 'A4'], 14: ['G4', 'B4']}

def main(voces_path, out_path):
    voz = read_wav(voces_path)
    total = len(voz)
    mix = np.zeros(total + SR * 2, dtype=np.float32)
    def add(sig, t, g):
        i = int(t * SR)
        if i >= len(mix):
            return
        L = min(len(sig), len(mix) - i)
        mix[i:i + L] += sig[:L] * g

    eighth = 60 / 96 / 3
    bar = eighth * 6
    nbars = int(np.ceil(total / SR / bar)) + 1
    kick = bombo()
    for b in range(nbars):
        name = PROG[b % len(PROG)]
        root, fifth, tones = CHORDS[name]
        t0 = b * bar
        # 1: bajo · 2-3: rasguido · 4: quinta · 5-6: rasguido (vals/chamamé)
        add(pluck(NOTE[root], 1.2, 0.3, 0.997), t0, 0.55)
        add(pluck(NOTE[fifth], 1.0, 0.3, 0.997), t0 + 3 * eighth, 0.45)
        for e in (1, 2, 4, 5):
            for k, tn in enumerate(tones):
                add(pluck(NOTE[tn], 0.7, 0.55, 0.994), t0 + e * eighth + k * 0.012, 0.22 if e in (1, 4) else 0.16)
        add(kick, t0, 0.5)
        add(kick, t0 + 3 * eighth, 0.32)
        for e in range(6):
            add(shaker(), t0 + e * eighth, 0.05 if e % 3 else 0.08)
        if b % len(PROG) in MELO and b >= 2:
            m = MELO[b % len(PROG)]
            add(pluck(NOTE[m[0]], 1.0, 0.7, 0.996), t0, 0.28)
            add(pluck(NOTE[m[1]], 1.0, 0.7, 0.996), t0 + 3 * eighth, 0.24)
    mix = mix[:total]
    # un poco de "sala": dos ecos cortos
    for d, g in ((0.043, 0.25), (0.071, 0.15)):
        k = int(d * SR)
        mix[k:] += mix[:-k] * g
    mix /= np.max(np.abs(mix)) + 1e-9

    # ducking: cuando hay voz, la música baja
    hop = SR // 100
    nfr = len(voz) // hop + 1
    rms = np.array([np.sqrt(np.mean(voz[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(nfr)])
    active = (rms > 0.02).astype(np.float32)
    g = np.zeros_like(active)
    lvl = 0.0
    for i, a in enumerate(active):
        lvl = lvl + (a - lvl) * (0.5 if a > lvl else 0.04)  # ataque rápido, suelta lenta
        g[i] = lvl
    gain = np.interp(np.arange(total) / hop, np.arange(nfr), g)
    voice_rms = np.sqrt(np.mean(voz[voz != 0] ** 2)) if np.any(voz) else 0.1
    base = voice_rms * 0.55     # nivel de música sin voz
    ducked = voice_rms * 0.22   # nivel debajo de la voz
    music_rms = np.sqrt(np.mean(mix ** 2))
    level = (base + (ducked - base) * gain) / music_rms
    out = mix * level
    # fade in/out
    fi, fo = int(0.4 * SR), int(1.5 * SR)
    out[:fi] *= np.linspace(0, 1, fi)
    out[-fo:] *= np.linspace(1, 0, fo)
    out = np.clip(out, -1, 1)
    w = wave.open(out_path, 'wb')
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
    w.close()
    print('ok', out_path, round(total / SR, 2), 's')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
