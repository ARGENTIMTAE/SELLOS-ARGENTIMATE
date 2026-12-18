"""Banda de sonido del Ep. 2: voces + efectos sintetizados, SIN música (la agrega el usuario en edición).
Uso: python3 audio.py salida.wav  (requiere sync.json y voces.wav de sync.py)"""
import sys, wave, json
import numpy as np

SR = 44100
S = json.load(open('sync.json'))
A = S['anchors']
END = S['new_end']
N = int(END * SR)
rng = np.random.default_rng(3)
sfx = np.zeros(N)


def Wt(o):  # tiempo de la animación -> tiempo final
    for k in range(1, len(A)):
        if o <= A[k][0]:
            (o0, n0), (o1, n1) = A[k - 1], A[k]
            return n0 + (n1 - n0) * (o - o0) / (o1 - o0) if o1 > o0 else n0
    return A[-1][1]


def add(t, sig, g=1.0):
    i = int(Wt(t) * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    sfx[i:j] += sig[: j - i] * g


def env(n, a=.005, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r:
        nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr)
    return e


def noise(d): return rng.uniform(-1, 1, int(d * SR))


def lp(x, a):
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x):
        s += a * (v - s); y[i] = s
    return y


def tone(f, d, dec=6.0, harm=(1,)):
    tt = np.arange(int(d * SR)) / SR
    return sum(np.sin(2 * np.pi * f * h * tt) / (i + 1) for i, h in enumerate(harm)) * np.exp(-dec * tt) * env(len(tt), .003)


def thud(t, g=.6):
    tt = np.arange(int(.3 * SR)) / SR
    add(t, (np.sin(2 * np.pi * 75 * tt) * np.exp(-14 * tt) + lp(noise(.3), .2) * np.exp(-20 * tt)), g)


def buzz(t):
    tt = np.arange(int(.45 * SR)) / SR
    add(t, np.sin(2 * np.pi * 165 * tt) * (np.sin(2 * np.pi * 18 * tt) > 0) * env(len(tt), .01, .05), .3)
    add(t + .05, tone(1760, .6, 7, (1, 2)), .22)


def tape(t, d):
    s = lp(noise(d), .5) * (0.6 + 0.4 * np.sin(np.arange(int(d * SR)) / SR * 2 * np.pi * 9)) * env(int(d * SR), .02, .05)
    add(t, s, .14)


def whoosh(t, d=.35, g=.5): add(t, lp(noise(d), .12) * np.hanning(int(d * SR)), g)


# E1 caos
thud(.62); buzz(1.1); tape(2.4, .9); tape(4.6, .8); thud(9.35, .5); buzz(9.1)
# E2 montaje
for v in [10.3, 11.1, 11.9, 13.3]: whoosh(v, .3, .45)
tt = np.arange(int(.8 * SR)) / SR
add(11.2, (np.sign(np.sin(2 * np.pi * 230 * tt)) * .12) * env(len(tt), .02, .2), .3)
for k in range(4): add(12.0 + k * .4, tone(1200, .15, 30), .25)
for k in range(6): whoosh(13.6 + k * .18, .2, .15)
thud(15.55, .55); whoosh(17.25, .3, .3)
# E3 mirar atrás
whoosh(18.95, .9, .25)
for k, f in enumerate([880, 1108, 1318, 1760]): add(22.6 + k * .09, tone(f, 1.2, 3, (1, 2)), .12)
rain = lp(noise(5.4), .35) * env(int(5.4 * SR), .4, .6)
add(27.2, rain, .15)
for k in range(10): add(27.4 + k * .5, lp(noise(.03), .3) * env(int(.03 * SR), .001, .02), .25)
for k, f in enumerate([660, 880, 1046]): add(32.9 + k * .12, tone(f, 1.4, 2.5, (1, 2)), .12)
for v in [34.0, 35.2, 36.4]: add(v, tone(1568, .5, 8, (1, 2.01)), .2)
# E4 logros
whoosh(38.3, .8, .35)
clap = lp(noise(.12), .7) * np.exp(-np.arange(int(.12 * SR)) / SR * 40)
add(42.6, clap, .7)
# E5 gracias
add(58.15, tone(2637, 1.0, 4, (1, 1.5, 2.7)), .25)
add(58.17, tone(3136, 1.0, 4, (1, 1.5)), .18)
# Placa final
add(60.25, tone(660, .25, 18, (1, 2)), .35)
for k, f in enumerate([523, 659, 784, 1046]): add(60.9 + k * .15, tone(f, 1.6, 2, (1, 2)), .12)

with wave.open('voces.wav') as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
mix = sfx * .6 + vo
mix /= max(1e-9, np.abs(mix).max()) / .9
fo = int(.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([mix, mix], 1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', round(END, 2))
