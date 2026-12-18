"""Cambia las voces de los clips de Canva a las voces de ElevenLabs (Voice Changer / speech-to-speech).
Conserva el ritmo y la entonación de cada frase, así que la voz queda sincronizada con la boca.
Usa los tramos detectados por doblaje.py (doblaje.json). La clave de API la pone el proxy del entorno.
Escribe clips/clipN_dub.wav (mismo nombre que usa unir.py)."""
import subprocess, json, os, wave, numpy as np

SR = 48000
VOZ = {'C': 'HAsl3FenyWHYwECSP6Hl',   # Jorge  -> Carlos
       'N': 'QK4xDwo9ESPHA4JNUpX3'}   # Tomas  -> Nacho
TMP = 'sts_tmp'
os.makedirs(TMP, exist_ok=True)
rep = json.load(open('doblaje.json'))


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<i2').astype(np.float64) / 32768


def sts(src, voice, dst):
    if os.path.exists(dst) and os.path.getsize(dst) > 1000:
        return
    r = subprocess.run(['curl', '-sS', '-m', '120', '-X', 'POST',
                        f'https://api.elevenlabs.io/v1/speech-to-speech/{voice}?output_format=mp3_44100_128',
                        '-H', 'xi-api-key: proxy-injected',
                        '-F', f'audio=@{src}',
                        '--form-string', 'model_id=eleven_multilingual_sts_v2',
                        '--form-string', 'remove_background_noise=true',
                        '--form-string', 'voice_settings={"stability":0.5,"similarity_boost":0.8,"style":0.2}',
                        '-o', dst, '-w', '%{http_code}'], capture_output=True, text=True)
    if r.stdout.strip() != '200':
        raise SystemExit(f'ElevenLabs respondió {r.stdout.strip()}: {open(dst, errors="ignore").read()[:300]}')


for k, lines in rep.items():
    bed = load(f'clips/clip{k}.mp4')
    out = np.zeros(len(bed))
    mask = np.ones(len(bed))
    for j, ln in enumerate(lines):
        s, e = ln['canva']
        a, b = max(0.0, s - 0.12), min(len(bed) / SR, e + 0.15)
        seg = f'{TMP}/c{k}_{j}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'clips/clip{k}.mp4', '-ss', f'{a:.3f}', '-to', f'{b:.3f}',
                        '-vn', '-ac', '1', '-ar', '44100', seg], check=True)
        mix = np.zeros(int((b - a) * SR) + SR)
        for who in sorted({n[0] for n in ln['frase'].split('+')}):
            dst = f'{TMP}/c{k}_{j}_{who}.mp3'
            sts(seg, VOZ[who], dst)
            v = load(dst)[:len(mix)]
            v = v / max(1e-6, np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2)) if (np.abs(v) > 0.01).any() else 1) * 0.1
            mix[:len(v)] += v
        i0 = int(a * SR)
        n = min(len(mix), len(out) - i0)
        out[i0:i0 + n] += mix[:n]
        mask[max(0, int((a - 0.02) * SR)):min(len(mask), int((b + 0.02) * SR))] = 0
        print(k, ln['frase'], f'{a:.2f}-{b:.2f}')
    kern = np.ones(int(0.04 * SR)) / int(0.04 * SR)
    mask = np.convolve(mask, kern, mode='same')
    mixall = bed * mask * 0.9 + out
    mixall /= max(1e-9, np.abs(mixall).max()) / 0.9
    with wave.open(f'clips/clip{k}_dub.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mixall * 32767).astype('<i2').tobytes())
print('listo')
