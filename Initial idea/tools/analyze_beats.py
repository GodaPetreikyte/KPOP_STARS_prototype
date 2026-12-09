# tools/analyze_beats.py — estimate bpm, first-beat offset and per-half-beat onset strength of a song.
# Usage: python analyze_beats.py <audio file> [maxSeconds]
# Needs numpy and ffmpeg on PATH. Prints one JSON line; tools/build_assets.py pastes it into shared/song-beats.js.
import json, subprocess, sys
import numpy as np

SR = 11025          # analysis sample rate, Hz
HOP = 128           # samples per onset frame (~11.6 ms)
WIN = 1024

def decode(path, max_sec):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-t', str(max_sec), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

def onset_envelope(x):
    n = 1 + (len(x) - WIN) // HOP
    idx = np.arange(WIN)[None, :] + HOP * np.arange(n)[:, None]
    frames = x[idx] * np.hanning(WIN)[None, :]
    mag = np.log1p(10 * np.abs(np.fft.rfft(frames, axis=1)))
    flux = np.maximum(0, np.diff(mag, axis=0)).sum(axis=1)
    flux = np.concatenate([[0], flux])
    flux -= np.convolve(flux, np.ones(16) / 16, mode='same')   # remove slow trend
    return np.maximum(flux, 0)

def main():
    path = sys.argv[1]
    max_sec = float(sys.argv[2]) if len(sys.argv) > 2 else 120
    x = decode(path, max_sec)
    env = onset_envelope(x)
    fps = SR / HOP
    best = None
    for bpm10 in range(800, 1700):                 # 80.0 .. 169.9 bpm in 0.1 steps
        bpm = bpm10 / 10
        period = fps * 60 / bpm
        beats = np.arange(0, len(env) / period - 1)
        for phase_i in range(24):
            phase = period * phase_i / 24
            pos = (beats * period + phase).astype(int)
            score = env[pos].mean()
            if best is None or score > best[0]:
                best = (score, bpm, phase / fps)
    _, bpm, offset = best
    # prefer the 90..150 range for a kids rhythm game
    while bpm < 90: bpm *= 2
    while bpm > 150: bpm /= 2
    half = 60 / bpm / 2
    n_half = int((len(x) / SR - offset) / half)
    strength = []
    for i in range(n_half):
        f = int((offset + i * half) * fps)
        strength.append(float(env[max(0, f - 2):f + 3].max()) if f < len(env) else 0.0)
    s = np.array(strength)
    s = np.clip(s / (np.percentile(s, 95) + 1e-9) * 9, 0, 9).round().astype(int)
    print(json.dumps({'bpm': round(bpm, 2), 'offset': round(offset, 3),
                      'halfBeats': ''.join(str(v) for v in s)}))

main()
