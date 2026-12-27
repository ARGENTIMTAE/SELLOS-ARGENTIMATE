"""Arma la pista y timeline.json con los audios grabados en ElevenLabs (voces-jorge/NN.mp3).
Las palabras del guion toman sus tiempos de la transcripción (voces-jorge/stt/NN.json).
Si falta algún audio usa el provisorio de voces/NN.mp3."""
import json, os, re, subprocess, unicodedata, difflib, wave
import numpy as np
LINES = [l for l in json.load(open('timeline.json'))['lines']] if os.path.exists('timeline.json') else []
SCRIPT = [(l['who'], l['text']) for l in json.load(open('timeline-guion.json'))['lines']]
GAPS = [.35, .35, .35, .3, .3, .4, .25, .4, .6, .35, .35, .3, 0]
SR, fps = 44100, 30
NUM = {'11': 'once', '12': 'doce', '13': 'trece'}
norm = lambda w: NUM.get(re.sub(r'\W', '', w), unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode().strip('¿?¡!.,:;"…'))
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, '<i2').astype(np.float64) / 32768
timeline, tracks, t, faltan = [], [], .35, []
for i, (who, text) in enumerate(SCRIPT):
    n = f'{i + 1:02d}'; rec = f'voces-jorge/{n}.mp3'
    if os.path.exists(rec):
        a = load(rec); stt = json.load(open(f'voces-jorge/stt/{n}.json'))
        sw = [w for w in stt['words'] if w.get('type') == 'word']
        a0 = max(0, sw[0]['start'] - .06); a1 = min(len(a) / SR, sw[-1]['end'] + .25)
        a = a[int(a0 * SR):int(a1 * SR)]
        spoken = [(norm(w['text']), w['start'] - a0, w['end'] - a0) for w in sw]
    else:
        faltan.append(i + 1); a = load(f'voces/{n}.mp3'); al = json.load(open(f'voces/{n}.json'))
        spoken, cur = [], ''
        for c, s0, e0 in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
            if c.isspace():
                if cur: spoken.append((norm(cur), w0, last)); cur = ''
                continue
            if not cur: w0 = s0
            cur += c; last = e0
        if cur: spoken.append((norm(cur), w0, last))
    tw = text.split(); tn = [norm(w) for w in tw]
    sm = difflib.SequenceMatcher(None, tn, [s[0] for s in spoken], autojunk=False)
    times = [None] * len(tw)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size): times[blk.a + k] = spoken[blk.b + k][1:]
    known = [k for k, v in enumerate(times) if v]
    for k in range(len(tw)):           # interpolate any word not matched
        if times[k] is None:
            p = max([j for j in known if j < k], default=None); q = min([j for j in known if j > k], default=None)
            s0 = times[p][1] if p is not None else 0; s1 = times[q][0] if q is not None else len(a) / SR
            times[k] = (s0 + (s1 - s0) * .3, s0 + (s1 - s0) * .7)
    dur = len(a) / SR
    words = [{'w': w, 't0': round(t + s0, 3), 't1': round(t + s1, 3)} for w, (s0, s1) in zip(tw, times)]
    timeline.append({'i': i + 1, 'who': who, 'text': text, 't0': round(t, 3), 't1': round(t + dur, 3), 'words': words})
    tracks.append((t, a, who)); t += dur + GAPS[i]
END = t + 3.2; N = int(END * SR) + SR
mix, ter, narr = np.zeros(N), np.zeros(N), np.zeros(N)
for t0, a, who in tracks:
    k = int(t0 * SR); mix[k:k + len(a)] += a; (ter if who == 'T' else narr)[k:k + len(a)] += a
mix /= max(1e-9, np.abs(mix).max()) / .9
with wave.open('voces.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
hop, nf = SR // fps, int(END * fps)
def curve(x):
    rms = np.array([np.sqrt(np.mean(x[k * hop:(k + 1) * hop] ** 2)) for k in range(nf)])
    ref = np.percentile(rms[rms > 1e-3], 90) if (rms > 1e-3).any() else 1
    m = np.clip(rms / ref, 0, 1); m[m < .08] = 0
    return [round(float(v), 3) for v in m]
json.dump({'end': round(END, 2), 'lines': timeline, 'hugo_mouth': curve(ter), 'guy_mouth': curve(narr)}, open('timeline.json', 'w'), ensure_ascii=False)
for l in timeline: print(f"{l['i']:2d} {l['who']} {l['t0']:6.2f}-{l['t1']:6.2f} {l['text']}")
print('FIN', round(END, 2), '| provisorias (voz gratis):', faltan or 'ninguna')
