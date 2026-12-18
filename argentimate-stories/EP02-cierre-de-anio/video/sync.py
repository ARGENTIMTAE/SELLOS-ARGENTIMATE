"""Sincroniza el video con las voces de ElevenLabs.
Lee voces/*.mp3, calcula un mapa de tiempos (viejo -> nuevo) para que cada globo dure lo que su audio,
y escribe: sync.json (mapa + apertura de boca por cuadro) y voces.wav (pista de voces ya ubicada)."""
import json, subprocess, re
import numpy as np

SR, FPS = 44100, 30
OLD_END = 64.0
LINES = [
    (2.0, 6.5, ['C01']), (6.6, 9.0, ['N01']), (10.2, 15.0, ['C02']), (15.3, 17.0, ['N02']),
    (17.1, 18.8, ['C03']), (20.2, 23.4, ['N03']), (23.6, 27.0, ['C04']), (27.4, 32.4, ['N04']),
    (32.8, 38.0, ['C05']), (38.4, 43.0, ['N05']), (43.6, 45.6, ['C06']), (45.7, 50.4, ['N06']),
    (50.5, 55.0, ['C07']), (55.1, 57.6, ['N07']), (57.8, 60.0, ['C08', 'N08']),
]
TRACK = {'C': 'A', 'N': 'B'}
# recortes manuales: (desde, hasta) en segundos del audio original
# C01: respiración al inicio y sonidos sueltos al final; C02: la frase se repetía desde el segundo 9
TRIM = {'C01': (1.10, 6.90), 'C02': (0.55, 7.95)}  # Carlos = personaje A (derecha), Nacho = B (izquierda)
LEAD = 0.05  # el globo aparece apenas antes que la voz
TEMPO = 1.15
AF = ('silenceremove=stop_periods=-1:stop_duration=0.4:stop_threshold=-36dB:stop_silence=0.25,'
      'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
      'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,atempo=%.2f' % TEMPO)
KEEP_GAP = {0, 2, 5, 10}  # apertura, celular, cambio de clima, choque de manos
GAP = 0.3  # hueco máximo entre frases


def load(name):
    cut = ['-ss', str(TRIM[name][0]), '-to', str(TRIM[name][1])] if name in TRIM else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', *cut, '-i', f'voces/{name}.mp3', '-af', AF, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<i2').astype(np.float64) / 32768


clips = {n: load(n) for l in LINES for n in l[2]}
anchors = [(0.0, 0.0)]
prev_old, prev_new = 0.0, 0.0
place = []  # (new_start, name)
for li, (t0, t1, names) in enumerate(LINES):
    g = t0 - prev_old
    n0 = prev_new + (g if li in KEEP_GAP else min(g, GAP))
    dur = max(len(clips[n]) for n in names) / SR + LEAD + 0.06
    n1 = n0 + dur
    anchors += [(t0, n0), (t1, n1)]
    place += [(n0 + LEAD, n) for n in names]
    prev_old, prev_new = t1, n1
NEW_END = prev_new + (OLD_END - prev_old)
anchors.append((OLD_END, NEW_END))

N = int(NEW_END * SR) + SR
tracks = {k: np.zeros(N) for k in 'AB'}
for st, n in place:
    c = clips[n]; i = int(st * SR)
    tracks[TRACK[n[0]]][i:i + len(c)] += c

voice = tracks['A'] + tracks['B']
voice /= max(1e-9, np.abs(voice).max()) / 0.9
import wave
with wave.open('voces.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((voice * 32767).astype('<i2').tobytes())

nf = int(round(NEW_END * FPS))
mouth = {}
for k in 'AB':
    x = tracks[k]; hop = SR // FPS
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(nf)])
    ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
    m = np.clip(rms / ref, 0, 1)
    m[m < 0.08] = 0
    mouth[k] = [round(float(v), 3) for v in m]

shape = {}
for k in 'AB':
    x = tracks[k]; hop = SR // FPS; out = []
    for i in range(nf):
        f = x[i * hop:(i + 1) * hop]
        if np.sqrt(np.mean(f ** 2)) < 0.01: out.append(0.5); continue
        sp = np.abs(np.fft.rfft(f * np.hanning(len(f))))
        fr = np.fft.rfftfreq(len(f), 1 / SR)
        c = (sp * fr).sum() / max(1e-9, sp.sum())
        out.append(round(float(np.clip((c - 600) / 2400, 0, 1)), 3))
    sm = np.convolve(out, np.ones(3) / 3, mode='same')
    shape[k] = [round(float(v), 3) for v in sm]
json.dump({'shape': shape, 'anchors': anchors, 'old_end': OLD_END, 'new_end': NEW_END, 'fps': FPS, 'mouth': mouth}, open('sync.json', 'w'))
print('nuevo final: %.2f s' % NEW_END)
