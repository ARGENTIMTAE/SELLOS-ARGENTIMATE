"""Genera las voces con ElevenLabs (voces gratuitas, con marcas de tiempo por letra) y arma la línea de tiempo.
Escribe voces/NN.mp3, voces.wav (pista completa) y timeline.json (frases y palabras con sus tiempos)."""
import json, base64, subprocess, os, numpy as np, wave

NARRADOR = 'TX3LPaxmHKxFdv7VOQHJ'   # Liam (gratis)
HUGO = 'N2lVS1w4EtoT3dr4eOWO'       # Callum (gratis)
LINES = [
    ('N', '¿Qué pasaría si nunca más lavaras tu mate?', 0.4),
    ('N', 'Nada de enjuagar. Nada de secar. Nada.', 0.3),
    ('N', 'Un día: la yerba vieja sigue ahí, y el mate tiene gusto a ayer.', 0.35),
    ('N', 'Tres días: aparece un vecino nuevo. Un hongo. Se llama Hugo.', 0.25),
    ('H', '¡Hola! ¿Me pasás un mate?', 0.35),
    ('N', 'Una semana: Hugo invitó a toda la familia.', 0.3),
    ('N', 'La bombilla se tapa, y cada sorbo es un esfuerzo olímpico.', 0.35),
    ('N', 'Un mes: el mate ya no es tuyo. Ahora es de ellos.', 0.25),
    ('H', '¡Este es nuestro hogar ahora!', 0.35),
    ('N', 'Un año: sos el guardián oficial de un ecosistema.', 0.6),
    ('N', 'Mentira. A la semana ya lo estás tirando.', 0.4),
    ('N', 'El mate se cuida: sacá la yerba, enjuagalo con agua caliente, y dejalo secar boca arriba.', 0.35),
    ('N', 'Y si el tuyo ya tiene a Hugo adentro… en Argentimate tenemos tu próximo mate.', 0.35),
    ('N', 'Seguinos para más contenido matero.', 0.0),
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
mix = np.zeros(N); hugo = np.zeros(N)
for t0, a, who in tracks:
    i = int(t0 * SR); mix[i:i + len(a)] += a
    if who == 'H': hugo[i:i + len(a)] += a
mix /= max(1e-9, np.abs(mix).max()) / 0.9
with wave.open('voces.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
fps = 30; hop = SR // fps; nf = int(END * fps)
rms = np.array([np.sqrt(np.mean(hugo[k * hop:(k + 1) * hop] ** 2)) for k in range(nf)])
ref = np.percentile(rms[rms > 1e-3], 90) if (rms > 1e-3).any() else 1
json.dump({'end': round(END, 2), 'lines': timeline, 'hugo_mouth': [round(float(min(1, v / ref)), 3) for v in rms]}, open('timeline.json', 'w'), ensure_ascii=False)
for l in timeline: print(f"{l['i']:2d} {l['who']} {l['t0']:6.2f}-{l['t1']:6.2f} {l['text']}")
print('FIN', round(END, 2))
