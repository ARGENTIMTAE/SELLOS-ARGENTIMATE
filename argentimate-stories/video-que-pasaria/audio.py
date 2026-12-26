"""Voces (voces.wav) + efectos, sin música. Uso: python3 audio.py salida.wav"""
import sys, wave, json
import numpy as np
SR = 44100
TLd = json.load(open('timeline.json')); END = TLd['end']; Ls = TLd['lines']
N = int(END * SR); rng = np.random.default_rng(5); fx = np.zeros(N)
T = lambda i: Ls[i - 1]['t0']; E = lambda i: Ls[i - 1]['t1']; WT = lambda i, k: Ls[i - 1]['words'][min(k, len(Ls[i - 1]['words']) - 1)]['t0']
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
for i in [3, 4, 6, 8, 10]: whoosh(T(i) - .15); add(T(i), tone(1046, .5, 6, (1, 2)), .18)        # time badges
add(T(2) + .3, lp(noise(.3), .3) * np.hanning(int(.3 * SR)), .35); pop(T(2) + .05); pop(WT(2, 3))  # sponge / towel
pop(WT(4, 7) - .1, .4); add(WT(4, 7), tone(1568, .4, 8, (1, 1.5)), .2)                               # Hugo pops up
for k in range(6): pop(T(6) + k * .18, .22)
for k in range(40): add(T(6) + rng.uniform(0, 3), tone(rng.uniform(2000, 4000), .08, 40), .05)      # party
for k in range(6): add(T(7) + .3 + k * .5, lp(noise(.25), .35) * env(int(.25 * SR), .03, .1), .25)   # struggling sip
add(WT(7, 10), tone(1318, .8, 4, (1, 2)), .2)
tt = np.arange(int(.35 * SR)) / SR
add(T(11) - .05, (np.sin(2 * np.pi * np.cumsum(900 * np.exp(-6 * tt) + 200) / SR) * .4 + noise(.35) * .3) * env(len(tt), .005, .1), .45)  # record scratch
add(WT(11, 3) + .5, (np.sin(2 * np.pi * 80 * np.arange(int(.3 * SR)) / SR) * np.exp(-np.arange(int(.3 * SR)) / SR * 12)), .5)    # into the bin
for i, k in [(12, 4), (12, 7), (12, 12)]: pop(WT(i, k))
add(WT(12, 7), lp(noise(1.5), .45) * env(int(1.5 * SR), .1, .2), .15)                                # water
for k, f in enumerate([1046, 1318, 1568, 2093]): add(T(13) + k * .07, tone(f, .9, 4, (1, 2)), .1)    # sparkle
pop(T(14) + .3); pop(END - 3.15, .4)
with wave.open('voces.wav') as w: vo = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
mix = vo + fx * .5; mix /= max(1e-9, np.abs(mix).max()) / .9
fo = int(.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([mix, mix], 1)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok')
