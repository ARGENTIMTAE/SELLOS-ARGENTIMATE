"""Banda de sonido del Ep. 1: musica de guitarra (Karplus-Strong) + efectos, sintetizados.
Uso: python3 audio.py salida.wav"""
import sys, wave
import numpy as np

SR = 44100
import json
_S = json.load(open('sync.json'))
_A = _S['anchors']
def Wt(o):  # tiempo viejo -> nuevo
    for k in range(1, len(_A)):
        if o <= _A[k][0]:
            (o0, n0), (o1, n1) = _A[k - 1], _A[k]
            return n0 + (n1 - n0) * (o - o0) / (o1 - o0) if o1 > o0 else n0
    return _A[-1][1]
END = _S['new_end']
N = int(END * SR)
rng = np.random.default_rng(7)
mus = np.zeros(N)
sfx = np.zeros(N)


def add(buf, t, sig, gain=1.0):
    if buf is sfx:
        t = Wt(t)
    i = int(t * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def env(n, a=0.005, r=None):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    if r:
        nr = min(n, int(r * SR))
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def pluck(f, dur=1.6, bright=0.5):
    n = int(dur * SR)
    p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = (1 - bright * 0.5) * 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p]) + bright * 0.5 * 0.996 * buf[i % p]
    return out * env(n, 0.002, 0.3)


_cache = {}
def note(f, dur=1.6):
    k = (round(f, 2), dur)
    if k not in _cache:
        _cache[k] = pluck(f, dur)
    return _cache[k]


def hz(name):
    names = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
    n, o = name[:-1], int(name[-1])
    return 440 * 2 ** ((names[n] + 12 * (o + 1) - 69) / 12)


CH = {
    'Am': ['A2', 'E3', 'A3', 'C4', 'E4'], 'F': ['F2', 'C3', 'F3', 'A3', 'C4'],
    'C': ['C3', 'G3', 'C4', 'E4', 'G4'], 'G': ['G2', 'D3', 'G3', 'B3', 'D4'],
    'Dm': ['D3', 'A3', 'D4', 'F4', 'A4'], 'E': ['E2', 'B2', 'E3', 'G#3', 'B3'],
}


def playful(t0, t1, gain=0.5, prog=('Am', 'F', 'C', 'G'), bpm=100):
    beat = 60 / bpm
    bar = 4 * beat
    k = 0
    t = t0
    pat = [(0, 0), (.5, 2), (1, 3), (1.5, 4), (2, 1), (2.5, 3), (3, 4), (3.5, 2)]
    while t < t1 - 0.05:
        ch = [hz(x) for x in CH[prog[k % len(prog)]]]
        for pos, idx in pat:
            tt = t + pos * beat + (0.07 if pos % 1 else 0)
            if tt < t1 - 0.05:
                add(mus, tt, note(ch[idx], 1.2), gain * (1.0 if idx < 2 else 0.6))
        t += bar
        k += 1


def strum(t, chord, gain=0.5, dur=2.0):
    for i, x in enumerate(CH[chord]):
        add(mus, t + i * 0.018, note(hz(x), dur), gain * 0.55)


def sparse(t0, t1, gain=0.4):  # melancholic
    prog = ['Am', 'Dm', 'Am', 'E']
    t, k = t0, 0
    while t < t1 - 0.3:
        ch = [hz(x) for x in CH[prog[k % 4]]]
        for pos, idx in [(0, 0), (0.6, 2), (1.2, 3), (1.8, 4)]:
            if t + pos < t1 - 0.2:
                add(mus, t + pos, note(ch[idx], 1.8), gain * (1 if idx == 0 else .55))
        t += 2.4
        k += 1


def noise(d):
    return rng.uniform(-1, 1, int(d * SR))


def lowpass(x, a):
    y = np.zeros_like(x)
    s = 0.0
    for i, v in enumerate(x):
        s += a * (v - s)
        y[i] = s
    return y


def tone(f, d, decay=6.0, harm=(1,)):
    tt = np.arange(int(d * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * h * tt) / (i + 1) for i, h in enumerate(harm))
    return s * np.exp(-decay * tt) * env(len(tt), 0.003)


# ---------------- music ----------------
playful(Wt(2.5), Wt(13.0), 0.42)
add(mus, 13.0, np.zeros(1))
for i, c in enumerate(['Am', 'F', 'C', 'G']):
    strum(Wt(17.3) + i * (Wt(21.5) - Wt(17.3)) / 4.1, c, 0.55 + 0.1 * i, 1.6)
sparse(Wt(21.6), Wt(28.0), 0.38)
playful(Wt(28.1), Wt(36.3), 0.36, prog=('C', 'G', 'Am', 'F'))
playful(Wt(39.6), Wt(56.8), 0.4, prog=('C', 'Am', 'F', 'G'))
strum(END - 1.4, 'C', 0.8, 2.0)
# hard cuts where the edit asks for silence
for a, b in [(Wt(13.0), Wt(15.3)), (Wt(36.3), Wt(39.6))]:
    mus[int(a * SR):int(b * SR)] *= 0
fade = int(0.08 * SR)
for a in [Wt(13.0), Wt(17.0), Wt(36.3)]:
    i = int(a * SR)
    mus[i - fade:i] *= np.linspace(1, 0, fade)
    mus[i:i + int(0.02 * SR)] = 0
mus[int(Wt(15.3) * SR):int(Wt(17.0) * SR)] *= 0  # silence under "¿qué podía salir mal?" except the ding

# ---------------- sfx ----------------
for k in range(5):  # tick-tock
    c = noise(0.03) * env(int(.03 * SR), .001, .02)
    add(sfx, 0.1 + k * 0.5, lowpass(c, 0.5 if k % 2 else 0.25), 0.5)
tt = np.arange(int(2.5 * SR)) / SR
add(sfx, 0, np.sin(2 * np.pi * 120 * tt) * 0.04 * env(len(tt), .3, .3))
for k in range(6):  # paper crinkle
    add(sfx, 2.7 + k * 0.35, lowpass(noise(0.12), 0.6) * env(int(.12 * SR), .005, .08), 0.12)
# record scratch
d = 0.35; tt = np.arange(int(d * SR)) / SR
f = 900 * np.exp(-6 * tt) + 200
add(sfx, 12.98, (np.sin(2 * np.pi * np.cumsum(f) / SR) * .4 + noise(d) * .35) * env(len(tt), .005, .1), 0.6)
add(sfx, 13.05, lowpass(noise(.35), .15) * np.hanning(int(.35 * SR)), 0.9)  # whoosh
add(sfx, 15.35, tone(1568, 1.2, 4, (1, 2.01, 3.02)), 0.35)  # ding
# laser buzz
tt = np.arange(int(1.4 * SR)) / SR
add(sfx, 17.0, (np.sign(np.sin(2 * np.pi * 230 * tt)) * .15 + noise(1.4) * .05) * env(len(tt), .02, .2), 0.35)
add(sfx, 18.45, tone(3520, 1.0, 5, (1, 1.5, 2.7)), 0.25)  # shing
for v in [21.9, 23.4, 25.0]:  # phone vibration
    tt = np.arange(int(.42 * SR)) / SR
    add(sfx, v, np.sin(2 * np.pi * 165 * tt) * (np.sin(2 * np.pi * 18 * tt) > 0) * env(len(tt), .01, .05), 0.35)
add(sfx, 24.8, tone(1318, 1.4, 3, (1, 2.4)), 0.3)  # door bell
add(sfx, 24.95, tone(1760, 1.4, 3, (1, 2.4)), 0.3)
rain = lowpass(noise(1.6), .35) * env(int(1.6 * SR), .1, .2)
add(sfx, 24.7, rain, 0.22)
def crickets(t0, d, g=0.12):
    tt = np.arange(int(d * SR)) / SR
    s = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 30 * tt) > .3) * (np.sin(2 * np.pi * 1.6 * tt) > 0)
    add(sfx, t0, s * env(len(tt), .05, .1), g)
crickets(26.3, 1.8)
add(sfx, 33.85, lowpass(noise(.4), .3) * env(int(.4 * SR), .02, .1), 0.3)  # sip
for k in range(3):  # cough
    add(sfx, 34.0 + k * .18, lowpass(noise(.12), .25) * env(int(.12 * SR), .003, .08), 0.5)
crickets(38.5, 1.1, 0.14)
tt = np.arange(int(.55 * SR)) / SR
add(sfx, 47.85, np.sin(2 * np.pi * 1000 * tt) * env(len(tt), .005, .01), 0.25)  # censor beep
add(sfx, 52.9, tone(2093, .9, 5, (1, 1.5)), 0.3)  # ka-ching
add(sfx, 52.95, tone(2637, .9, 5, (1, 1.5)), 0.3)
add(sfx, 52.88, lowpass(noise(.15), .5) * env(int(.15 * SR), .002, .1), 0.3)
add(sfx, 54.25, tone(660, .25, 18, (1, 2)), 0.4)  # logo pop

with wave.open('voces.wav') as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
lvl = np.abs(vo)
k = int(0.25 * SR)
duck = np.convolve(lvl > 0.02, np.ones(k) / k, mode='same')
duck = 1 - 0.6 * np.clip(duck * 3, 0, 1)
mix = mus * 0.75 * duck + sfx * 0.7 + vo * 1.0
mix /= max(1e-9, np.max(np.abs(mix))) / 0.85
fo = int(.5 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([mix, mix], 1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', END)
