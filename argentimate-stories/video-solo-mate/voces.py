"""Video "solo mate". Genera las voces con ElevenLabs (voces gratuitas, con marcas de tiempo por letra) y arma la línea de tiempo.
Escribe voces/NN.mp3, voces.wav (pista completa) y timeline.json (frases y palabras con sus tiempos)."""
import json, base64, subprocess, os, numpy as np, wave

NARRADOR = 'TX3LPaxmHKxFdv7VOQHJ'   # Liam (gratis)
HUGO = 'N2lVS1w4EtoT3dr4eOWO'       # Callum (gratis)
LINES = [
    ('N', '¿Qué pasaría si solo te alimentaras a base de mate?', 0.35),
    ('N', 'Nada de comida. Solo mate.', 0.35),
    ('N', 'Dos horas: estás a full. Ordenaste tu casa… y la del vecino.', 0.35),
    ('N', 'La cafeína despierta a tu cerebro, y no lo deja dormir ni la siesta.', 0.3),
    ('N', 'Tu panza pregunta: ¿y la comida? Y le mandás otro mate.', 0.3),
    ('N', 'Ya fuiste al baño once veces. Doce. Trece.', 0.4),
    ('N', 'Tres días: ya no es gracioso. Estás cansado, mareado… y hablás con el termo.', 0.25),
    ('T', 'Che… comé algo, ¿querés?', 0.4),
    ('N', 'Diez años: sos el Emperador del Mate. Tu trono es de yerba, y tu corona, de bombillas.', 0.6),
    ('N', 'Mentira. A la semana ya estás pidiendo una milanesa.', 0.35),
    ('N', 'El mate acompaña, pero no reemplaza.', 0.35),
    ('N', '¿Vos con qué lo acompañás? Contanos en los comentarios.', 0.3),
    ('N', 'Y si buscás tu compañero ideal, está en Argentimate.', 0.0),
]
SR = 44100
os.makedirs('voces', exist_ok=True)
timeline, tracks, t = [], [], 0.35
for i, (who, text, gap) in enumerate(LINES):
    mp3, js = f'voces/{i + 1:02d}.mp3', f'voces/{i + 1:02d}.json'
    if not os.path.exists(js):
        body = json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2',
                           'voice_settings': {'stability': 0.4, 'similarity_boost': 0.75, 'style': 0.35}})
        r = subprocess.run(['curl', '-sS', '-m', '120', '-X', 'POST',
                            f'https://api.elevenlabs.io/v1/text-to-speech/{NARRADOR if who == "N" else HUGO}/with-timestamps?output_format=mp3_44100_128',
                            '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json', '--data-binary', '@-'],
                           input=body.encode(), capture_output=True)
        d = json.loads(r.stdout)
        if 'audio_base64' not in d: raise SystemExit(f'línea {i + 1}: {str(d)[:300]}')
        open(mp3, 'wb').write(base64.b64decode(d['audio_base64']))
        json.dump(d['alignment'], open(js, 'w'))
    al = json.load(open(js))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    a = np.frombuffer(raw, '<i2').astype(np.float64) / 32768
    dur = len(a) / SR
    # words from character alignment
    chars, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    words, cur, w0 = [], '', None
    for c, s0, e0 in zip(chars, st, en):
        if c.isspace():
            if cur: words.append({'w': cur, 't0': round(t + w0, 3), 't1': round(t + last, 3)}); cur = ''
            continue
        if not cur: w0 = s0
        cur += c; last = e0
    if cur: words.append({'w': cur, 't0': round(t + w0, 3), 't1': round(t + last, 3)})
    timeline.append({'i': i + 1, 'who': who, 'text': text, 't0': round(t, 3), 't1': round(t + dur, 3), 'words': words})
    tracks.append((t, a, who))
    t += dur + gap
END = t + 3.2   # end card
N = int(END * SR) + SR
mix = np.zeros(N); hugo = np.zeros(N); narr = np.zeros(N)
for t0, a, who in tracks:
    i = int(t0 * SR); mix[i:i + len(a)] += a
    if who == 'T': hugo[i:i + len(a)] += a
    else: narr[i:i + len(a)] += a
mix /= max(1e-9, np.abs(mix).max()) / 0.9
with wave.open('voces.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
fps = 30; hop = SR // fps; nf = int(END * fps)
def curve(x):
    rms = np.array([np.sqrt(np.mean(x[k * hop:(k + 1) * hop] ** 2)) for k in range(nf)])
    ref = np.percentile(rms[rms > 1e-3], 90) if (rms > 1e-3).any() else 1
    m = np.clip(rms / ref, 0, 1); m[m < .08] = 0
    return [round(float(v), 3) for v in m]
json.dump({'end': round(END, 2), 'lines': timeline, 'hugo_mouth': curve(hugo), 'guy_mouth': curve(narr)}, open('timeline.json', 'w'), ensure_ascii=False)
for l in timeline: print(f"{l['i']:2d} {l['who']} {l['t0']:6.2f}-{l['t1']:6.2f} {l['text']}")
print('FIN', round(END, 2))
