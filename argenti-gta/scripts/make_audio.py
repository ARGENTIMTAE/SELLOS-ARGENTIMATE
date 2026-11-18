"""Original soundtrack + SFX for the Argentimate x Mate City story.
Everything is synthesised here (no samples, no third-party music)."""
import json, sys, wave
import numpy as np

T = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
SR = 48000
FPS = T["fps"]
DUR = T["durationInFrames"] / FPS
N = int(SR * DUR)
rng = np.random.default_rng(7)
mix = np.zeros((N, 2))
t_all = np.arange(N) / SR

def f2s(f):
    return int(f / FPS * SR)

def add(sig, start, pan=0.0, gain=1.0):
    s = int(start)
    if s >= N:
        return
    sig = sig[: N - s] * gain
    l = np.sqrt(0.5 * (1 - pan)); r = np.sqrt(0.5 * (1 + pan))
    mix[s : s + len(sig), 0] += sig * l
    mix[s : s + len(sig), 1] += sig * r

def env(n, a=0.005, d=0.2, s=0.0, sl=0.0, total=None):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-6), 1.0)
    e = e * (s + (1 - s) * np.exp(-(np.maximum(t - a, 0)) / max(d, 1e-6)))
    return e

def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)

def saw(freq, n, detune=(0, -0.08, 0.08)):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for dt in detune:
        f = freq * 2 ** (dt / 12)
        ph = (t * f + rng.random()) % 1.0
        out += 2 * ph - 1
    return out / len(detune)

def lowpass(x, cutoff):
    # simple one-pole x2
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x); z = 0.0
    for _ in range(2):
        out = np.empty_like(x); z = 0.0
        for i in range(len(x)):
            z = (1 - a) * x[i] + a * z
            out[i] = z
        x = out
    return x

beat = 60.0 / T["bpm"]
bar = beat * 4
music_start = 0.0

# ---- chords: Fm  Db  Ab  Eb (synthwave) ----
prog = [[53, 56, 60, 65], [49, 53, 56, 61], [56, 60, 63, 68], [51, 55, 58, 63]]
bass_roots = [41, 37, 44, 39]
n_bars = int(np.ceil(DUR / bar)) + 1
pad = np.zeros(N)
for b in range(n_bars):
    ch = prog[b % 4]
    s = int((music_start + b * bar) * SR); n = int(bar * SR)
    if s >= N: break
    sig = sum(saw(note(m), n) for m in ch) / 4
    e = np.minimum(1, np.arange(n) / (0.25 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.15 * SR))
    seg = sig * e
    pad[s : s + n][: len(seg[: N - s])] += seg[: N - s]
pad = lowpass(pad, 1400)
add(pad, 0, 0, 0.22)

# ---- arpeggio (pluck) 16ths from bar 1 ----
arp_pattern = [0, 1, 2, 3, 2, 1, 2, 3]
for b in range(n_bars):
    ch = prog[b % 4]
    for k in range(16):
        st = music_start + b * bar + k * beat / 4
        if st < bar * 0.5 or st > DUR: continue
        m = ch[arp_pattern[k % 8]] + 12
        n = int(0.22 * SR)
        x = saw(note(m), n, (0, 0.05)) * env(n, 0.002, 0.07)
        add(x, st * SR, pan=0.35 if k % 2 else -0.35, gain=0.10)

# ---- 808 bass ----
for b in range(n_bars):
    root = bass_roots[b % 4]
    for hit in (0, 1.5, 2.5):
        st = music_start + b * bar + hit * beat
        if st < bar or st > DUR: continue
        n = int(0.9 * beat * SR)
        tt = np.arange(n) / SR
        f = note(root - 12) * (1 + 1.5 * np.exp(-tt * 40))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = np.tanh(2.2 * np.sin(ph)) * env(n, 0.003, 0.5)
        add(x, st * SR, 0, 0.42)

# ---- drums ----
def kick():
    n = int(0.35 * SR); tt = np.arange(n) / SR
    f = 50 + 120 * np.exp(-tt * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)

def snare():
    n = int(0.3 * SR); tt = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = noise - lowpass(noise, 900)
    return (0.8 * noise * np.exp(-tt * 18) + 0.5 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt * 25))

def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR); tt = np.arange(n) / SR
    x = rng.standard_normal(n); x = x - lowpass(x, 6000)
    return x * np.exp(-tt * (18 if open_ else 70))

K, S = kick(), snare()
for b in range(n_bars):
    for k in range(16):
        st = music_start + b * bar + k * beat / 4
        if st > DUR - 0.3: continue
        if st < bar: # first bar: only hats building
            if k % 2 == 0: add(hat(), st * SR, 0.2, 0.10 * k / 16)
            continue
        if k in (0, 10): add(K, st * SR, 0, 0.75)
        if k in (4, 12): add(S, st * SR, 0, 0.42)
        triplet = (b % 2 == 1 and k >= 12)
        add(hat(open_=(k == 14)), st * SR, 0.25, 0.12 if k % 2 == 0 else 0.07)
        if triplet:
            add(hat(), (st + beat / 8) * SR, -0.25, 0.06)

# ---- SFX ----
def whoosh(dur=0.9):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = rng.standard_normal(n)
    sweep = np.zeros(n); z = 0.0
    cut = 300 + 4000 * np.sin(np.pi * tt / dur) ** 2
    a = np.exp(-2 * np.pi * cut / SR)
    for i in range(n):
        z = (1 - a[i]) * x[i] + a[i] * z
        sweep[i] = z
    return sweep * np.sin(np.pi * tt / dur) ** 1.5 * 3

def chime():
    n = int(0.55 * SR); tt = np.arange(n) / SR
    out = np.zeros(n)
    for i, m in enumerate([84, 88, 91, 96]):
        d = int(i * 0.045 * SR)
        tone = np.sin(2 * np.pi * note(m) * tt[: n - d]) + 0.3 * np.sin(2 * np.pi * note(m) * 2 * tt[: n - d])
        out[d:] += tone * np.exp(-tt[: n - d] * 7)
    return out * 0.25

def coin():
    n = int(0.25 * SR); tt = np.arange(n) / SR
    f = np.where(tt < 0.06, note(83), note(88))
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-tt * 10) * 0.12

def step():
    n = int(0.07 * SR); tt = np.arange(n) / SR
    x = rng.standard_normal(n); x = lowpass(x, 700)
    return x * np.exp(-tt * 60) * 3

def jingle():
    # original "mission complete" fanfare: rising major arpeggio + chord swell
    seq = [(0.0, 65), (0.12, 69), (0.24, 72), (0.36, 77)]
    n = int(2.4 * SR); out = np.zeros(n)
    for st, m in seq:
        s = int(st * SR); nn = n - s; tt = np.arange(nn) / SR
        tone = saw(note(m), nn, (0, 0.07, -0.07)) * np.exp(-tt * 2.2)
        out[s:] += tone * 0.5
    s = int(0.5 * SR); nn = n - s; tt = np.arange(nn) / SR
    chord = sum(saw(note(m), nn, (0, 0.1, -0.1)) for m in (53, 65, 69, 72, 77)) / 5
    out[s:] += chord * np.minimum(1, tt / 0.05) * np.exp(-tt * 1.1) * 0.9
    return lowpass(out, 3200)

def impact():
    n = int(1.4 * SR); tt = np.arange(n) / SR
    f = 40 + 90 * np.exp(-tt * 12)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3)
    x = rng.standard_normal(n); x = lowpass(x, 2500) * np.exp(-tt * 6)
    return boom + 0.4 * x

def riser(dur):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 200 * 2 ** (tt / dur * 3)
    x = saw(1, n, (0,)) * 0  # placeholder
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * rng.standard_normal(n) * (tt / dur)
    return lowpass(x, 3000) * (tt / dur) ** 2

add(whoosh(1.1), f2s(T["swingToBack"][0]), -0.3, 0.22)
for i, pf in enumerate(T["pickups"]):
    add(chime(), f2s(pf), 0.15 * (-1) ** i, 0.9)
    add(coin(), f2s(pf) + int(0.05 * SR), 0, 0.8)

# footsteps while running (match visual stride: 2 steps per stride cycle)
fs = T["runStart"] + 6
while fs < T["runEnd"] - 4:
    add(step(), f2s(fs), 0.15 if (fs // 8) % 2 else -0.15, 0.35)
    fs += 8
add(whoosh(0.9), f2s(T["swingToFront"][0]), 0.3, 0.2)
add(riser(1.2), f2s(T["missionBanner"][0]) - int(1.2 * SR), 0, 0.12)
add(jingle(), f2s(T["missionBanner"][0]), 0, 0.55)
add(impact(), f2s(T["endCard"]), 0, 0.35)

# duck music under jingle & fade out end
duck = np.ones(N)
js, je = f2s(T["missionBanner"][0]), f2s(T["missionBanner"][0] + 50)
duck[js:je] = 0.55
fade_n = int(0.8 * SR)
duck[-fade_n:] *= np.linspace(1, 0, fade_n)
fade_in = int(0.05 * SR)
duck[:fade_in] *= np.linspace(0, 1, fade_in)
mix *= duck[:, None]

# soft master limiter
peak = np.max(np.abs(mix))
mix = np.tanh(mix / peak * 1.4) * 0.89
pcm = (mix * 32767).astype(np.int16)
with wave.open(OUT, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", OUT, DUR, "s")
