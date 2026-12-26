"""Voces (voces.wav) + efectos, sin música. Uso: python3 audio.py salida.wav"""
import sys, wave, json
import numpy as np
SR = 44100
TLd = json.load(open('timeline.json')); END = TLd['end']; Ls = TLd['lines']
N = int(END * SR); rng = np.random.default_rng(8); fx = np.zeros(N)
T = lambda i: Ls[i - 1]['t0']; WT = lambda i, k: Ls[i - 1]['words'][min(k, len(Ls[i - 1]['words']) - 1)]['t0']
def add(t, s, g=1.):
    i = int(t * SR); j = min(N, i + len(s)); fx[i:j] += s[:j - i] * g
def env(n, a=.004, r=None):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr)
    return e
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def lp(x, a):
    y = np.zeros_like(x); s = 0.
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def tone(f, d, dec=6, h=(1,)):
    tt = np.arange(int(d * SR)) / SR
    return sum(np.sin(2 * np.pi * f * k * tt) / (i + 1) for i, k in enumerate(h)) * np.exp(-dec * tt) * env(len(tt))
pop = lambda t, g=.3: add(t, tone(700, .18, 22, (1, 2)), g)
whoosh = lambda t, d=.35, g=.35: add(t, lp(noise(d), .12) * np.hanning(int(d * SR)), g)
for i in [3, 7, 9]: whoosh(T(i) - .15); add(T(i), tone(1046, .5, 6, (1, 2)), .18)   # time badges
for k in range(4): pop(T(2) + k * .12, .2)
pop(WT(2, 1)); whoosh(WT(2, 3))
for k in range(5): add(T(3) + .2 + k * .3, tone(1800 + k * 200, .15, 20), .12)          # energy zaps
for k in range(10): add(WT(3, 6) + k * .12, lp(noise(.06), .5) * env(int(.06 * SR), .005, .03), .2)   # folding
pop(WT(3, 10) + .2)
for k in range(6): pop(T(4) + k * .15, .18)
add(WT(4, 3), tone(1568, .6, 5, (1, 1.5)), .2)
pop(WT(5, 3)); add(WT(5, 7), lp(noise(1.4), .4) * env(int(1.4 * SR), .1, .2), .25)
for k in [4, 6, 7]: add(WT(6, k) - .05, (np.sin(2 * np.pi * 90 * np.arange(int(.25 * SR)) / SR) * np.exp(-np.arange(int(.25 * SR)) / SR * 14)), .45); pop(WT(6, k))
pop(T(8)); whoosh(WT(9, 5) - .1); add(WT(9, 5), tone(523, 1.2, 2, (1, 1.5, 2)), .2)
tt = np.arange(int(.35 * SR)) / SR
add(T(10) - .05, (np.sin(2 * np.pi * np.cumsum(900 * np.exp(-6 * tt) + 200) / SR) * .4 + noise(.35) * .3) * env(len(tt), .005, .1), .45)
pop(WT(10, 7) - .2, .35); pop(T(11) + .1)
for k in range(5): pop(T(12) + k * .15, .2)
pop(T(13) + 1.0); pop(END - 3.15, .4)
with wave.open('voces.wav') as w: vo = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
mix = vo + fx * .5; mix /= max(1e-9, np.abs(mix).max()) / .9
fo = int(.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([mix, mix], 1)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok')
