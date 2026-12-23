"""Efectos de sonido del video del autocebante (sin música; la música la agrega el usuario).
Uso: python3 audio.py salida.wav"""
import sys, wave
import numpy as np

SR, END = 44100, 42.0
N = int(END * SR)
rng = np.random.default_rng(11)
out = np.zeros(N)


def add(t, sig, g=1.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(sig)); out[i:j] += sig[:j - i] * g


def env(n, a=.004, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r:
        nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr)
    return e


def noise(d): return rng.uniform(-1, 1, int(d * SR))


def lp(x, a):
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y


def tone(f, d, dec=6, harm=(1,)):
    tt = np.arange(int(d * SR)) / SR
    return sum(np.sin(2 * np.pi * f * h * tt) / (i + 1) for i, h in enumerate(harm)) * np.exp(-dec * tt) * env(len(tt))


def pop(t, g=.35): add(t, tone(700, .18, 22, (1, 2)), g)
def whoosh(t, d=.4, g=.45): add(t, lp(noise(d), .12) * np.hanning(int(d * SR)), g)
def sip(t, d=.6, g=.35): add(t, lp(noise(d), .35) * env(int(d * SR), .05, .15) * (0.6 + 0.4 * np.sin(np.arange(int(d * SR)) / SR * 2 * np.pi * 7)), g)
def pour(t, d, g=.22): add(t, lp(noise(d), .45) * env(int(d * SR), .1, .2), g)
def click(t, g=.25): add(t, lp(noise(.025), .7) * env(int(.025 * SR), .001, .015), g)


# S1 hook: sip, freeze crackle, shiver
sip(.35)
add(.92, (noise(.35) * np.exp(-np.arange(int(.35 * SR)) / SR * 10)), .35)
add(.95, tone(2200, .6, 5, (1, 1.5, 2.3)), .2)
tt = np.arange(int(1.2 * SR)) / SR
add(1.05, np.sin(2 * np.pi * 110 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * tt)) * env(len(tt), .05, .3), .18)
pop(.2); pop(1.0)
# S2 the problem
tt = np.arange(int(.5 * SR)) / SR
add(2.95, np.sin(2 * np.pi * (1600 - 2400 * tt) * tt) * env(len(tt), .01, .1), .18)   # rewind
whoosh(3.0, .5)
pour(3.4, 1.2)
for k in range(int((8.2 - 4.7) / .09)):
    if not (5.0 < 4.7 + k * .09 < 5.5): click(4.7 + k * .09 + rng.uniform(0, .03), .12)
for k in range(2):  # phone ring
    tt = np.arange(int(.22 * SR)) / SR
    s = (np.sin(2 * np.pi * 880 * tt) + np.sin(2 * np.pi * 1100 * tt)) * (np.sin(2 * np.pi * 25 * tt) > 0) * env(len(tt), .005, .02)
    add(5.0 + k * .26, s, .16)
for k in range(9): add(6.1 + k * .23, lp(noise(.02), .6) * env(int(.02 * SR), .001, .01), .25)   # clock ticks
pop(5.6)
add(8.6, tone(220, .4, 5, (1, 2)), .3)   # "-10 min"
pour(8.8, 1.2); pop(8.3)
add(10.6, tone(1318, .8, 4, (1, 2)), .2); pop(10.55)
# S3 reveal
whoosh(12.0, .5, .5)
for k, f in enumerate([1046, 1318, 1568, 2093]): add(12.3 + k * .07, tone(f, .9, 4, (1, 2)), .12)
pop(12.25); pop(12.95)
# S4 how it works
for k in range(6): click(15.6 + k * .1, .2)
add(16.05, tone(520, .2, 18), .25)
for k in range(30): add(16.5 + rng.uniform(0, 1.0), lp(noise(.015), .8) * env(int(.015 * SR), .001, .01), .12)   # yerba
pour(18.4, 1.4)
for k in range(8): click(20.4 + k * .1, .2)
sip(21.5, .9, .3)
pop(16.2); pop(18.2); pop(20.2); pop(23.25)
# S5 features
for i in range(5): pop(27.2 + i * .65, .3)
tt = np.arange(int(.6 * SR)) / SR
add(29.8, (np.sign(np.sin(2 * np.pi * 240 * tt)) * .12) * env(len(tt), .02, .1), .3)
for v in [30.8, 31.6, 32.4]: add(v, tone(3200, .5, 6, (1, 1.5)), .14)
# S6 payoff
whoosh(33.5, .4); sip(34.1, .8, .32); pop(35.35); pop(33.6)
# S7 CTA
pop(38.05, .4)
for k, f in enumerate([523, 659, 784, 1046]): add(38.4 + k * .12, tone(f, 1.5, 2, (1, 2)), .12)
pop(39.0); pop(39.4)

out /= max(1e-9, np.abs(out).max()) / .85
fo = int(.5 * SR); out[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([out, out], 1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok')
