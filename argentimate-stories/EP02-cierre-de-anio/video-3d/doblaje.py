"""Reemplaza las voces generadas por Canva con las voces de ElevenLabs (carpeta ../video/voces).
Para cada frase busca dónde habla el personaje en el clip de Canva y encaja ahí el audio de ElevenLabs,
ajustando la velocidad para que coincida con el movimiento de la boca. El resto del sonido de Canva
(risas, cajas, ambiente) se conserva.
Uso: python3 doblaje.py   -> escribe clips/clipN_dub.wav y imprime lo que detectó."""
import subprocess, numpy as np, wave, json

SR = 48000
VOCES = '../video/voces'
TRIM = {'C01': (1.10, 6.90), 'C02': (0.55, 7.95)}  # mismos recortes que en el Ep. 2 2D
CLEAN = ('silenceremove=stop_periods=-1:stop_duration=0.4:stop_threshold=-36dB:stop_silence=0.25,'
         'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,'
         'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse')
# frases por clip: (audios, ventana aproximada en el clip según el storyboard)
CLIPS = {
    1: [(['C01'], 0.0, 6.0), (['N01'], 6.0, 10.0)],
    2: [(['C02'], 0.0, 5.5), (['N02'], 5.5, 8.0), (['C03'], 8.0, 11.0)],
    3: [(['N03'], 0.0, 4.5), (['C04'], 4.5, 9.5)],
    4: [(['N04'], 0.0, 6.0), (['C05'], 6.0, 12.0)],
    5: [(['N05'], 0.0, 5.5)],
    6: [(['C06'], 0.0, 3.0), (['N06'], 3.0, 9.5)],
    7: [(['C07'], 0.0, 5.5), (['N07'], 5.5, 8.5), (['C08', 'N08'], 8.5, 11.5)],
}


def ff_load(args, af=None):
    cmd = ['ffmpeg', '-v', 'error', *args] + (['-af', af] if af else []) + ['-f', 's16le', '-ac', '1', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, '<i2').astype(np.float64) / 32768


def voice(name, tempo):
    cut = ['-ss', str(TRIM[name][0]), '-to', str(TRIM[name][1])] if name in TRIM else []
    t = []
    r = tempo
    while r > 2.0: t.append('atempo=2.0'); r /= 2.0
    while r < 0.5: t.append('atempo=0.5'); r /= 0.5
    t.append(f'atempo={r:.4f}')
    return ff_load([*cut, '-i', f'{VOCES}/{name}.mp3'], CLEAN + ',' + ','.join(t))


def env(x, hop=480):
    n = len(x) // hop
    return np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)]), hop / SR


report = {}
for k, lines in CLIPS.items():
    bed = ff_load(['-i', f'clips/clip{k}.mp4'])
    e, dt = env(bed)
    thr = max(0.012, np.percentile(e, 60) * 0.9)
    out_v = np.zeros(len(bed) + SR * 2)
    mask = np.ones(len(bed))
    rep = []
    prev_end = 0.0
    for i, (names, w0, w1) in enumerate(lines):
        lo = max(prev_end, w0 - 0.5)
        hi = w1 + 0.6 if i == len(lines) - 1 else w1 + 0.3
        idx = [j for j in range(int(lo / dt), min(len(e), int(hi / dt))) if e[j] > thr]
        if idx:
            s, en = idx[0] * dt, (idx[-1] + 1) * dt
        else:
            s, en = w0 + 0.2, w1 - 0.2
        base_len = max(len(voice(n, 1.0)) for n in names) / SR
        tempo = float(np.clip(base_len / max(0.4, en - s), 0.8, 1.4))
        clips = [voice(n, tempo) for n in names]
        L = max(len(c) for c in clips)
        v = np.zeros(L)
        for c in clips:
            c = c / max(1e-6, np.sqrt(np.mean(c ** 2))) * 0.08
            v[:len(c)] += c
        a = int(s * SR)
        out_v[a:a + L] += v
        m0, m1 = max(0, int((s - 0.06) * SR)), min(len(mask), int((max(en, s + L / SR) + 0.12) * SR))
        mask[m0:m1] = 0
        prev_end = s + L / SR
        rep.append({'frase': '+'.join(names), 'canva': [round(s, 2), round(en, 2)], 'velocidad': round(tempo, 2), 'fin_voz': round(prev_end, 2)})
    # smooth mask edges (40 ms)
    kern = np.ones(int(0.04 * SR)) / int(0.04 * SR)
    mask = np.convolve(mask, kern, mode='same')
    mix = bed * mask * 0.9 + out_v[:len(bed)]
    mix /= max(1e-9, np.abs(mix).max()) / 0.9
    with wave.open(f'clips/clip{k}_dub.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())
    report[k] = rep
    print(k, rep)
json.dump(report, open('doblaje.json', 'w'), indent=1)
