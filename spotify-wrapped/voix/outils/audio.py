"""Outils audio : lecture/écriture WAV, silences (silencedetect), découpe aux silences, hauteur médiane."""
import subprocess, re, wave, numpy as np

SR = 44100

def read(path):
    with wave.open(path) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768

def write(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                                capture_output=True, text=True).stdout)

def silences(path, noise="-40dB", d=0.25):
    """Liste des silences (début, fin) selon ffmpeg silencedetect."""
    err = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", f"silencedetect=n={noise}:d={d}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    total = duration(path)
    if len(en) < len(st): en.append(total)
    return list(zip(st, en)), total

def speech_spans(path, noise="-40dB", d=0.25):
    """Intervalles de parole = complément des silences."""
    sil, total = silences(path, noise, d)
    spans, t = [], 0.0
    for s, e in sil:
        if s - t > 0.02: spans.append((t, s))
        t = e
    if total - t > 0.02: spans.append((t, total))
    return spans

def split_n(path, n, noise="-40dB", d=0.12):
    """Coupe en n répliques aux n-1 plus longs silences (jamais dans un mot)."""
    spans = speech_spans(path, noise, d)
    if len(spans) < n:
        return None, spans
    gaps = sorted(range(len(spans) - 1), key=lambda i: spans[i + 1][0] - spans[i][1], reverse=True)[: n - 1]
    cuts = sorted(gaps)
    out, start = [], 0
    for c in cuts + [len(spans) - 1]:
        out.append((spans[start][0], spans[c][1])); start = c + 1
    return out, spans

def median_f0(x, sr=SR):
    """Hauteur médiane (Hz) par autocorrélation sur trames voisées, pour comparer les voix d'une scène."""
    fr, hop = int(0.04 * sr), int(0.01 * sr)
    f0s = []
    for i in range(0, len(x) - fr, hop):
        f = x[i:i + fr]
        if np.sqrt(np.mean(f ** 2)) < 0.02: continue
        f = f - f.mean()
        ac = np.correlate(f, f, "full")[fr - 1:]
        lo, hi = int(sr / 400), int(sr / 60)
        k = lo + np.argmax(ac[lo:hi])
        if ac[k] > 0.45 * ac[0]: f0s.append(sr / k)
    return float(np.median(f0s)) if f0s else 0.0
