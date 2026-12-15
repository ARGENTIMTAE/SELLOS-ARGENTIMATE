"""Música original y efectos generados por código + mezcla con la voz.
Uso: python3 scripts/mix_audio.py   (después de scripts/plan_voice.py)
Salidas: public/audio/mix_con_voz.wav, public/audio/mix_sin_voz.wav (48 kHz, estéreo)
Todo el audio es sintetizado acá: sin samples ni música de terceros.
"""
import json, re
import numpy as np, soundfile as sf
import pyloudnorm as pyln
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve

SR = 48000
FPS = 30
rng = np.random.default_rng(7)

plan = open('src/voice-plan.ts').read()
get = lambda name: json.loads(re.search(name + r'[^=]*= (.*?);\n', plan).group(1).replace(' as const', ''))
SC = get('PLAN_SCENES'); BL = get('PLAN_BLOCKS'); LINES = get('PLAN_LINES'); WORDS = get('VOICE_TIMING')
TOTAL = get('PLAN_TOTAL')
TXT = json.load(open('scripts/lines.json'))
N = int(TOTAL / FPS * SR)
fs = lambda fr: fr / FPS  # frame → s
word = lambda lid, w: WORDS[lid][[t.lower().strip('¿?¡!.,:…') for t in TXT[lid].split()].index(w)][0]

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)
def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def T(d):
    return np.arange(int(d * SR)) / SR

# ---------------------------------------------------------------- efectos
def sfx_crack():
    out = np.zeros(int(0.9 * SR))
    for k in range(9):  # astilladas
        i = int((0.004 * k + rng.random() * 0.01 + (0.03 if k > 4 else 0)) * SR)
        n = int(0.025 * SR)
        b = bp(rng.standard_normal(n), 1500 + rng.random() * 2500, 7000) * env(n, 0.0005, 0.006)
        out[i:i + n] += b * (1.0 - k * 0.06)
    n = int(0.5 * SR)  # crujido de madera
    cr = bp(rng.standard_normal(n), 500, 1600, 3) * env(n, 0.002, 0.09) * (0.6 + 0.4 * np.sign(np.sin(T(0.5) * 2 * np.pi * 37)))
    out[:n] += 0.5 * cr
    th = np.sin(2 * np.pi * (90 * T(0.35) - 60 * T(0.35) ** 2)) * env(int(0.35 * SR), 0.001, 0.08)
    out[:len(th)] += 0.8 * th
    return out * 0.9

def sfx_pop(f0=820):
    t = T(0.09)
    return 0.6 * np.sin(2 * np.pi * (f0 * t - f0 * 2.5 * t ** 2)) * env(len(t), 0.001, 0.025)

def sfx_tic(hi=True):
    n = int(0.03 * SR)
    x = bp(rng.standard_normal(n), 2500 if hi else 1500, 6000) * env(n, 0.0002, 0.003)
    return x * 0.9 + 0.25 * np.sin(2 * np.pi * (3200 if hi else 2400) * T(0.03)) * env(n, 0.0002, 0.006)

def sfx_ding(f0=1760, d=1.6):
    t = T(d)
    x = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / (d * dd)) for r, a, dd in [(1, 1, 0.45), (2.76, 0.4, 0.2), (5.4, 0.2, 0.1), (0.5, 0.15, 0.5)])
    return 0.32 * x * np.minimum(1, t / 0.002)

def sfx_whoosh(d=0.45, lo=300, hi=3000):
    n = int(d * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n); step = 512
    for i in range(0, n, step):  # barrido de filtro
        p = i / n
        fc = lo + (hi - lo) * p
        seg = x[max(0, i - 2048): i + step]
        y = bp(seg, fc * 0.7, min(fc * 1.4, 20000))[-min(step, n - i):]
        out[i:i + len(y)] = y
    shape = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
    return 0.55 * out * shape

def sfx_water(d, intensity=1.0):
    n = int(d * SR)
    x = bp(rng.standard_normal(n), 700, 4500)
    am = 0.6 + 0.4 * lp(rng.standard_normal(n), 30) / 0.1
    x = x * np.clip(am, 0.2, 1.4)
    for _ in range(int(d * 26)):  # burbujas
        i = int(rng.random() * (n - 0.05 * SR)); f0 = 500 + rng.random() * 900
        t = T(0.04)
        x[i:i + len(t)] += 0.6 * np.sin(2 * np.pi * (f0 * t + 6000 * t ** 2)) * env(len(t), 0.001, 0.01)
    fade = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.08 * SR))
    return 0.22 * intensity * x * fade

def sfx_rustle(d, lo=1500, hi=8000, amt=1.0):
    n = int(d * SR)
    grains = (rng.random(n) < 0.004).astype(float)
    g = np.convolve(grains, np.exp(-np.arange(int(0.008 * SR)) / (0.002 * SR)), 'same')
    x = bp(rng.standard_normal(n), lo, hi) * (0.25 + g)
    fade = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (0.05 * SR))
    return 0.25 * amt * x * fade

def sfx_thud():
    t = T(0.4)
    x = np.sin(2 * np.pi * (140 * t - 90 * t ** 2)) * env(len(t), 0.001, 0.07)
    n = int(0.02 * SR)
    x[:n] += bp(rng.standard_normal(n), 800, 5000) * env(n, 0.0002, 0.004) * 0.6
    return 0.8 * x

def sfx_sparkle():
    out = np.zeros(int(0.8 * SR))
    for k in range(5):
        d = sfx_ding(2600 + k * 420 + rng.random() * 200, 0.4) * 0.35
        i = int(k * 0.07 * SR); out[i:i + len(d)] += d
    return out

sfx = np.zeros((N, 2))
def add(x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    x = x[: N - i] * gain
    sfx[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.414
    sfx[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.414

# --- gancho
add(sfx_water(fs(54 - 44) + 0.15, 1.2), fs(44), 0.9, 0.25)
add(sfx_crack(), fs(55), 1.0)
add(sfx_tic(False), fs(55), 0.6)
# --- transiciones
for k, g, p in [('shop', 0.6, -0.3), ('why', 0.55, 0.0), ('steps', 0.5, 0.3), ('bonus', 0.4, 0), ('close', 0.7, -0.5), ('end', 0.5, 0)]:
    add(sfx_whoosh(), fs(SC[k]['from']) - 0.3, g, p)
# --- globos
for lid, pan in [('m1', -0.3), ('s1', 0.35), ('m2', -0.3), ('c1', 0)]:
    add(sfx_pop(760 if pan <= 0 else 920), LINES[lid][0] - 0.08, 0.55, pan)
# --- lupa: rajadura microscópica
add(sfx_crack(), word('w2', 'raja') - 0.15, 0.75)
add(sfx_pop(600), word('w1', 'poros'), 0.3, 0.4); add(sfx_pop(700), word('w1', 'fibras'), 0.3, -0.4)
# --- pasos
s = [b['from'] / FPS for b in BL]
for i in range(1, 5): add(sfx_tic(), s[i] + 2 / FPS, 0.5); add(sfx_pop(980), s[i] + 4 / FPS, 0.35)
add(sfx_pop(700), fs(BL[1]['from'] + 4), 0.3, 0.5)                         # plato
add(sfx_rustle(1.3, 300, 2500, 0.7), fs(BL[1]['from'] + 36), 0.6)           # pincel untando
for k in range(5): add(sfx_tic(), fs(BL[1]['from'] + 86 + k * 6), 0.35, 0.5)  # cronómetro
add(sfx_ding(2093, 0.8), fs(BL[1]['from'] + 116), 0.5, 0.5)
add(sfx_rustle(1.1, 1200, 9000, 1.0), fs(BL[1]['from'] + 134), 0.7)          # papel de cocina
add(sfx_rustle(1.1, 2000, 9000, 0.9), fs(BL[2]['from'] + 14), 0.6, 0.2)      # yerba
add(sfx_water(fs(BL[2]['to'] - 14 - BL[2]['from'] - 64), 0.8), fs(BL[2]['from'] + 64), 0.8, 0.2)
for k in range(int((BL[3]['to'] - 12 - BL[3]['from'] - 14) / 8)):             # reloj
    add(sfx_tic(k % 2 == 0), fs(BL[3]['from'] + 14 + k * 8), 0.32, 0.3)
add(sfx_rustle(0.8, 1500, 8000, 0.9), fs(BL[4]['from'] + 6), 0.6, -0.3)      # volcar
add(sfx_water(fs(42), 1.0), fs(BL[4]['from'] + 30), 0.8, -0.2)              # enjuague
for k, fr_ in enumerate([92, 116, 140]): add(sfx_pop(820 + k * 120), fs(BL[4]['from'] + fr_), 0.5)
add(sfx_sparkle(), fs(BL[4]['from'] + 140), 0.5)
# --- acero
add(sfx_ding(1568, 1.2), fs(SC['bonus']['from'] + 24), 0.35, 0.2)
add(sfx_thud(), word('b1', 'no'), 0.8)
# --- placa
add(sfx_ding(1760, 1.8), fs(SC['end']['from'] + 38), 0.55)
add(sfx_pop(900), fs(SC['end']['from'] + 62), 0.4)

# ---------------------------------------------------------------- música
BPM = 92; beat = 60 / BPM; bar = 4 * beat
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
# D | Bm | G | A  (re mayor, cálido)
CH = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]

def ks(f0, d, bright=0.5):  # cuerda pulsada (Karplus-Strong)
    n = int(d * SR); L = int(SR / f0)
    buf = lp(rng.standard_normal(L), 2000 + 4000 * bright, 1)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % L]
        buf[i % L] = 0.5 * (buf[i % L] + buf[(i + 1) % L]) * 0.996
    return out * env(n, 0.002, d * 0.6)

pluck_cache = {}
def pluck(m, d=1.4):
    if (m, d) not in pluck_cache: pluck_cache[(m, d)] = ks(midi(m), d)
    return pluck_cache[(m, d)]

def pad(notes, d):
    t = T(d); x = np.zeros(len(t))
    for m in notes[:4]:
        f = midi(m + 12 if m < 50 else m)
        for det in (-0.12, 0.12):
            ff = f * 2 ** (det / 12)
            x += sum(np.sin(2 * np.pi * ff * h * t) / h ** 1.6 for h in (1, 2, 3))
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.5)
    return lp(x, 2200) * a * 0.05

def kick():
    t = T(0.3); return np.sin(2 * np.pi * (55 * t + 60 * (1 - np.exp(-t * 30)) / 30)) * env(len(t), 0.001, 0.09) * 0.7
def shaker():
    n = int(0.06 * SR); return hp(rng.standard_normal(n), 6000) * env(n, 0.004, 0.015) * 0.18
def rim():
    n = int(0.05 * SR); return bp(rng.standard_normal(n), 1500, 4500) * env(n, 0.0005, 0.01) * 0.3

mus = np.zeros((N + 3 * SR, 2))
def madd(x, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i < 0 or i >= len(mus): return
    x = x[: len(mus) - i] * g
    mus[i:i + len(x), 0] += x * (1 - pan) ** 0.5; mus[i:i + len(x), 1] += x * (1 + pan) ** 0.5

t_imp = fs(55); t_shop = fs(SC['shop']['from']); t_why = fs(SC['why']['from']); t_steps = fs(SC['steps']['from'])
t_end = fs(SC['end']['from']); t_fin = TOTAL / FPS
# sección: (inicio, fin, drums, pluck, bass)
sections = [(0.0, t_imp, False, True, False), (t_shop - 0.25, t_why, True, True, True), (t_why, t_steps, False, False, True),
            (t_steps, t_end, True, True, True)]
for (a, b, drums, pl, bass) in sections:
    t0 = a
    while t0 < b - 0.05:
        k = int(round((t0 - a) / bar)) % 4
        ch = CH[k]; d = min(bar, b - t0)
        madd(pad(ch, d + 0.4), t0, 1.0)
        if bass:
            for q in (0, 2.5, 3):
                if q * beat < d: madd(np.sin(2 * np.pi * midi(ch[0] - 12) * T(beat * 0.95)) * env(int(beat * 0.95 * SR), 0.01, 0.35) * 0.28, t0 + q * beat)
        if pl:
            arp = [ch[1], ch[2], ch[3], ch[4], ch[3], ch[2], ch[4], ch[3]]
            for j, m in enumerate(arp):
                if j * beat / 2 < d: madd(pluck(m) * 0.22, t0 + j * beat / 2, 1.0, -0.35 if j % 2 else 0.35)
        if drums:
            for q in range(8):
                if q * beat / 2 >= d: break
                madd(shaker() * (1.0 if q % 2 else 0.6), t0 + q * beat / 2, 1.0, 0.4)
            for q in (0, 2):
                if q * beat < d: madd(kick(), t0 + q * beat)
            for q in (1, 3):
                if q * beat < d: madd(rim(), t0 + q * beat, 1.0, -0.2)
        t0 += bar
# acorde final que queda sonando
for j, m in enumerate(CH[0]):
    madd(pluck(m, 3.0) * 0.25, t_end + 0.05 + j * 0.06, 1.0, (j - 2) * 0.2)
madd(pad(CH[0], t_fin - t_end + 1.0), t_end, 1.2)
# reverb simple
ir = rng.standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (0.35 * SR))
ir = lp(ir, 5000)
for c in range(2):
    mus[:, c] += 0.16 * fftconvolve(mus[:, c], ir * (1 if c == 0 else -1) ** 0, 'full')[: len(mus)] / np.sqrt(np.sum(ir ** 2)) * 0.25
mus = mus[:N]
tt = np.arange(N) / SR
mus *= np.clip(tt / 0.3, 0, 1)[:, None]                            # entrada
mus *= np.clip((t_fin - tt) / 1.2, 0, 1)[:, None]                  # salida
# la música se corta en el impacto del gancho (queda la cola)
cut = (tt > t_imp) & (tt < t_shop - 0.25)
mus[cut] *= np.exp(-(tt[cut] - t_imp) / 0.25)[:, None]

# ---------------------------------------------------------------- voz + ducking
voice, sr_ = sf.read('public/audio/voz.wav', dtype='float64')
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
meter = pyln.Meter(SR)
active = np.abs(voice) > 1e-4
voice *= 10 ** ((-16 - meter.integrated_loudness(voice[:, None].repeat(2, 1))) / 20)
# envolvente de la voz para el ducking (ataque 40 ms, release 350 ms)
e = np.sqrt(lp(voice ** 2, 20, 1).clip(0))
on = (e > 0.01).astype(float)
duck = np.zeros(N); a_, r_ = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.35 * SR)); v = 0.0
for i in range(0, N, 64):
    tgt = on[i]; c = a_ if tgt > v else r_
    v = tgt + (v - tgt) * c ** 64
    duck[i:i + 64] = v
mus_gain = 10 ** (-9 * duck / 20)

def master(with_voice, gain=None):
    m = mus * mus_gain[:, None]
    lm = meter.integrated_loudness(m + 1e-9)
    m *= 10 ** ((-27 - lm) / 20)          # cama musical bien abajo de la voz
    s = sfx * 10 ** ((-24 - meter.integrated_loudness(sfx + 1e-9)) / 20)
    mix = m + s + (voice[:, None] * np.array([1, 1]) if with_voice else 0)
    if gain is None: gain = 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)  # -14 LUFS (Instagram)
    mix *= gain
    # limitador de picos reales (true peak, sobremuestreo x4) a -1 dBTP
    ceil = 10 ** (-1.2 / 20)
    up = resample_poly(mix, 4, 1, axis=0)
    pk = np.abs(up).max(1).reshape(-1, 4).max(1)[: len(mix)]
    pk = np.pad(pk, (0, len(mix) - len(pk)), constant_values=0)
    g = np.minimum(1, ceil / np.maximum(pk, 1e-9))
    look = int(0.005 * SR)
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(g, size=2 * look + 1)
    gs = np.copy(g); r = np.exp(-1 / (0.08 * SR))
    for i in range(1, len(gs)):
        gs[i] = min(g[i], gs[i - 1] * r + (1 - r) * g[i]) if g[i] >= gs[i - 1] else g[i]
    mix *= gs[:, None]
    tp = 20 * np.log10(np.abs(resample_poly(mix, 4, 1, axis=0)).max())
    if tp > -1.0: mix *= 10 ** ((-1.05 - tp) / 20)
    tp = 20 * np.log10(np.abs(resample_poly(mix, 4, 1, axis=0)).max())
    print(('con voz' if with_voice else 'sin voz'), 'LUFS', round(meter.integrated_loudness(mix), 1), 'true peak dBTP', round(tp, 2))
    return mix, gain

mix, g0 = master(True)
sf.write('public/audio/mix_con_voz.wav', mix, SR, subtype='PCM_24')
sf.write('public/audio/mix_sin_voz.wav', master(False, g0)[0], SR, subtype='PCM_24')
