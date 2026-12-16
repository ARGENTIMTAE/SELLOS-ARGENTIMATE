"""Corta la locución de ElevenLabs en frases, ajusta tempo y arma el plan de tiempos.
Uso: python3 scripts/plan_voice.py
Salidas: public/audio/voz.wav (voz ubicada en la línea de tiempo) y src/voice-plan.ts
"""
import json, subprocess, tempfile, os, re
import numpy as np, soundfile as sf

SR = 48000
SRC = 'assets/voz/elevenlabs_jorge.mp3'
# sub-segmentos crudos (segundos en el archivo original), por frase
SEG = {
 'hook1': [(0.000, 0.849)],
 'hook2': [(1.177, 2.056)],
 'm1': [(2.488, 4.743)],
 's1': [(5.100, 6.618)],
 'm2': [(6.980, 7.698), (7.991, 9.741)],
 'w1': [(10.061, 11.227), (11.587, 13.007)],
 'w2': [(13.369, 14.812), (15.086, 15.899)],
 'p0': [(16.468, 18.261)],
 'p1': [(18.751, 19.152), (19.500, 24.988)],
 'p2': [(25.444, 25.917), (26.231, 28.962)],
 'p3': [(29.398, 29.826), (30.112, 32.915)],
 'p4': [(33.316, 33.726), (34.059, 38.556)],
 'b1': [(38.996, 39.731), (40.065, 40.823), (41.111, 42.343)],
 'c1': [(42.800, 43.410), (43.721, 45.760)],
 'e1': [(46.249, 47.283), (47.677, 48.670)],
}
# cuántos tokens del texto van en cada sub-segmento
SPLIT = {'m2': [1], 'w1': [4], 'w2': [4], 'p1': [1], 'p2': [1], 'p3': [1], 'p4': [1], 'b1': [4, 3], 'c1': [2], 'e1': [3]}
# pausa interna (s) entre sub-segmentos
INNER = {'m2': 0.22, 'w1': 0.25, 'w2': 0.32, 'p1': 0.2, 'p2': 0.2, 'p3': 0.2, 'p4': 0.2, 'b1': 0.22, 'c1': 0.2, 'e1': 0.32}
TEXT = json.load(open('scripts/lines.json'))
SYL_OVERRIDE = {'12': 2, '24': 5}
PRE, POST = 0.02, 0.07

def syl(w):
    n = re.sub(r'[^a-záéíóúñü0-9]', '', w.lower())
    if n in SYL_OVERRIDE: return SYL_OVERRIDE[n]
    m = re.findall(r'[aeiouáéíóúü]+', n)
    return max(1, len(m))

tmp = tempfile.mkdtemp()
subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', SRC, '-ac', '1', '-ar', str(SR), f'{tmp}/full.wav'], check=True)
full, _ = sf.read(f'{tmp}/full.wav', dtype='float32')

def load(path):
    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', path, '-ac', '1', '-ar', str(SR), f'{tmp}/x.wav'], check=True)
    x, _ = sf.read(f'{tmp}/x.wav', dtype='float32')
    return x

def trim(x, thr_db=-45):
    """(inicio, fin) en segundos de la parte con sonido."""
    thr = 10 ** (thr_db / 20); idx = np.where(np.abs(x) > thr)[0]
    return idx[0] / SR, idx[-1] / SR

def rms_db(x):
    x = x[np.abs(x) > 10 ** (-40 / 20)]
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

# Mariana: voz propia (otra voz de ElevenLabs), igualada en volumen con la locución principal
REF_DB = rms_db(full)
MAR = load('assets/voz/mariana_frase.mp3'); MAR *= 10 ** ((REF_DB - rms_db(MAR)) / 20)
LAUGH = load('assets/voz/mariana_risa.mp3'); LAUGH *= 10 ** ((REF_DB - 3 - rms_db(LAUGH)) / 20)
la, lb = trim(LAUGH); LAUGH = LAUGH[int(max(0, la - 0.02) * SR): int((lb + 0.05) * SR)]
LAUGH_DUR = len(LAUGH) / SR
EXT = {'s1': (MAR, [trim(MAR)])}

def stretch(x, T):
    sf.write(f'{tmp}/a.wav', x, SR)
    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-i', f'{tmp}/a.wav', '-af', f'atempo={T}', f'{tmp}/b.wav'], check=True)
    y, _ = sf.read(f'{tmp}/b.wav', dtype='float32')
    return y

def build(T):
    """Devuelve por frase: audio, duración, y tiempos de palabras relativos."""
    out = {}
    for lid, segs in SEG.items():
        src = full
        if lid in EXT: src, segs = EXT[lid]
        toks = TEXT[lid].split()
        groups, i = [], 0
        for n in SPLIT.get(lid, []) + [len(toks)]:
            groups.append(toks[i:i + n] if n != len(toks) or not groups else toks[i:]); i += n
        if len(groups) != len(segs): groups = groups[:len(segs) - 1] + [toks[sum(len(g) for g in groups[:len(segs) - 1]):]]
        pieces, words, t = [], [], 0.0
        for k, ((a, b), g) in enumerate(zip(segs, groups)):
            x = src[int(max(0, a - PRE) * SR): int(min(len(src) / SR, b + POST) * SR)]
            y = stretch(x, T) if abs(T - 1) > 1e-3 else x
            fade = int(0.01 * SR); y = y.copy(); y[:fade] *= np.linspace(0, 1, fade); y[-fade:] *= np.linspace(1, 0, fade)
            d = len(y) / SR
            core0, core1 = t + PRE / T, t + d - POST / T
            w = [syl(x) + 0.35 for x in g]; tot = sum(w); c = core0
            for tok, wi in zip(g, w):
                dd = (core1 - core0) * wi / tot
                words.append((c, c + dd)); c += dd
            pieces.append(y); t += d
            if k < len(segs) - 1:
                gap = INNER[lid] - (PRE + POST) / T
                pieces.append(np.zeros(int(max(0, gap) * SR), dtype='float32')); t += max(0, gap)
        out[lid] = dict(audio=np.concatenate(pieces), dur=t, words=words)
    return out

def plan(T, V):
    L = {}
    def put(lid, start):
        L[lid] = start; return start + V[lid]['dur'] - POST / T
    sc = {}
    # hook (fijo, sincronizado con el impacto)
    sc['hook'] = (0.0, 4.0); put('hook1', 0.5); put('hook2', 2.45)
    # local (fijo: los gestos están puestos a mano)
    e = put('m1', 4.85); e = put('s1', max(7.15, e + 0.3)); e = put('m2', max(9.0, e + 0.2))
    L['laugh'] = e + 0.05  # Mariana se ríe del chiste
    sc['shop'] = (4.0, max(12.4, e + 0.85, L['laugh'] + LAUGH_DUR + 0.3))
    s = sc['shop'][1]; e = put('w1', s + 0.4); e = put('w2', e + 0.3); sc['why'] = (s, e + 0.35)
    s = sc['why'][1]; blocks = []
    e = put('p0', s + 0.12); b0 = (s, max(s + 2.0, e + 0.25)); blocks.append(b0)
    s = b0[1]; e = put('p1', s + 0.12); blocks.append((s, e + 0.3))
    s = blocks[-1][1]; e = put('p2', s + 0.12); blocks.append((s, e + 0.3))
    s = blocks[-1][1]; e = put('p3', s + 0.25); blocks.append((s, e + 0.3))
    s = blocks[-1][1]; e = put('p4', s + 0.25); blocks.append((s, e + 0.4))
    sc['steps'] = (blocks[0][0], blocks[-1][1])
    s = sc['steps'][1]; e = put('b1', s + 0.2); sc['bonus'] = (s, e + 0.25)
    s = sc['bonus'][1]; e = put('c1', s + 0.3); sc['close'] = (s, e + 0.45)
    s = sc['close'][1]; e = put('e1', s + 0.45); sc['end'] = (s, e + 1.0)
    return L, sc, blocks

def fr(x): return int(round(x * 30))

best = None
for T in [1.0, 1.02, 1.04, 1.05, 1.06, 1.07, 1.08, 1.09, 1.1, 1.11, 1.12]:
    V = build(T); L, sc, blocks = plan(T, V)
    total = sc['end'][1]
    print(f'T={T} total={total:.2f}')
    if total <= 50.0: best = (T, V, L, sc, blocks); break
T, V, L, sc, blocks = best
# escenas en frames, contiguas
sf_ = {k: [fr(a), fr(b)] for k, (a, b) in sc.items()}
keys = list(sf_)
for i in range(1, len(keys)): sf_[keys[i]][0] = sf_[keys[i - 1]][1]
bl = [[fr(a), fr(b)] for a, b in blocks]
bl[0][0] = sf_['steps'][0]; bl[-1][1] = sf_['steps'][1]
for i in range(1, len(bl)): bl[i][0] = bl[i - 1][1]
total_f = sf_['end'][1]
# voz en la línea de tiempo
track = np.zeros(int(total_f / 30 * SR) + SR, dtype='float32')
lines, words = {}, {}
laugh_t = L.pop('laugh')
track[int(laugh_t * SR): int(laugh_t * SR) + len(LAUGH)] += LAUGH
for lid, st in L.items():
    a = V[lid]['audio']; i0 = int((st - PRE / T) * SR)
    track[i0:i0 + len(a)] += a
    ws = [(round(st + w0, 3), round(st + w1, 3)) for w0, w1 in V[lid]['words']]
    words[lid] = ws; lines[lid] = (ws[0][0], ws[-1][1])
track = track[:int(total_f / 30 * SR)]
sf.write('public/audio/voz.wav', track, SR, subtype='PCM_24')
with open('src/voice-plan.ts', 'w') as fo:
    fo.write('// Generado por scripts/plan_voice.py a partir de la locución real. No editar a mano.\n')
    fo.write(f'export const VOICE_TEMPO = {T};\n')
    fo.write(f'export const PLAN_SCENES = {json.dumps({k: {"from": a, "to": b} for k, (a, b) in sf_.items()})} as const;\n')
    fo.write(f'export const PLAN_TOTAL = {total_f};\n')
    fo.write(f'export const PLAN_BLOCKS = {json.dumps([{"from": a, "to": b} for a, b in bl])};\n')
    fo.write(f'export const PLAN_LINES: Record<string, [number, number]> = {json.dumps(lines)};\n')
    fo.write(f'export const PLAN_LAUGH: [number, number] = {json.dumps([round(laugh_t, 3), round(laugh_t + LAUGH_DUR, 3)])};\n')
    fo.write(f'export const VOICE_TIMING: Record<string, [number, number][]> = {json.dumps(words)};\n')
print('T', T, 'frames', total_f, sf_, bl)
for k, v in lines.items(): print(k, v)
