"""Sincroniza el video con las voces de ElevenLabs.
Lee voces/*.mp3, calcula un mapa de tiempos (viejo -> nuevo) para que cada globo dure lo que su audio,
y escribe: sync.json (mapa + apertura de boca por cuadro) y voces.wav (pista de voces ya ubicada)."""
import json, subprocess, re
import numpy as np

SR, FPS = 44100, 30
OLD_END = 58.2
# (t0, t1) de cada línea en film.html, en orden, con sus audios
LINES = [
    (2.7, 5.6, ['B01']), (5.7, 8.5, ['A01']), (8.7, 13.0, ['B02']), (13.1, 15.2, ['A02']),
    (15.3, 17.0, ['B03']), (17.4, 20.3, ['B04']), (20.3, 21.5, ['A03']), (25.4, 28.0, ['R01']),
    (28.2, 31.6, ['A04']), (31.7, 33.8, ['R02']), (34.5, 36.2, ['B05']), (36.4, 38.4, ['R03']),
    (39.7, 42.5, ['A05']), (42.6, 44.8, ['B06']), (44.9, 46.6, ['A06']), (46.7, 48.9, ['B07']),
    (49.0, 51.4, ['A07']), (51.5, 52.3, ['B08']), (52.4, 54.0, ['A08', 'B09']), (54.5, 57.6, ['R04']),
]
LEAD = 0.05  # el globo aparece apenas antes que la voz
TEMPO = 1.10
AF = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
      'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,atempo=%.2f' % TEMPO)
KEEP_GAP = {0, 7, 10, 12, 19}  # pausas que son parte del chiste: apertura, montaje, tos, silencio incómodo, placa final
GAP = 0.22  # hueco máximo entre frases


def load(name):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voces/{name}.mp3', '-af', AF, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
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
tracks = {k: np.zeros(N) for k in 'ABR'}
for st, n in place:
    c = clips[n]; i = int(st * SR)
    tracks[n[0]][i:i + len(c)] += c

voice = tracks['A'] + tracks['B'] + tracks['R']
voice /= max(1e-9, np.abs(voice).max()) / 0.9
import wave
with wave.open('voces.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((voice * 32767).astype('<i2').tobytes())

nf = int(round(NEW_END * FPS))
mouth = {}
for k in 'ABR':
    x = tracks[k]; hop = SR // FPS
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(nf)])
    ref = np.percentile(rms[rms > 1e-4], 90) if (rms > 1e-4).any() else 1
    m = np.clip(rms / ref, 0, 1)
    m[m < 0.08] = 0
    mouth[k] = [round(float(v), 3) for v in m]

json.dump({'anchors': anchors, 'old_end': OLD_END, 'new_end': NEW_END, 'fps': FPS, 'mouth': mouth}, open('sync.json', 'w'))
print('nuevo final: %.2f s' % NEW_END)
