"""Monte les pistes de scène (section 4 de la fiche) à partir des prises retenues (choix.py).

Sorties dans pistes/ : s[n]_piste.wav (44,1 kHz mono), s[n]_piste.mp4 (vidéo noire 720p H.264, même durée entière),
et timecodes.json : début et fin de chaque réplique au centième, mesurés par silencedetect sur la piste finale.
"""
import json, math, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import audio, fiche, choix

ROOT = os.path.join(os.path.dirname(__file__), "..")
SR = audio.SR
CIBLE_RMS = {2: 0.035}          # scène chuchotée : plus bas que les autres
CIBLE_RMS_DEFAUT = 0.07         # environ -23 dBFS RMS sur les parties parlées

def prise_path(s, p):
    """Fichier retenu pour (scène, perso), nom de la voix et numéro de prise, lus dans le nom du fichier."""
    f = choix.PRISES[(s, p)]["retenue"]
    nom, k = f.rsplit("_", 1)[1], int(f.split("_prise")[1][:2])
    return os.path.join(ROOT, "prises", f + ".wav"), nom, k

def voiced_rms(x):
    fr = int(0.02 * SR)
    f = x[: len(x) // fr * fr].reshape(-1, fr)
    r = np.sqrt((f ** 2).mean(1))
    v = r[r > 10 ** (-45 / 20)]
    return float(np.sqrt((v ** 2).mean())) if len(v) else 1e-6

def fade(x, n_in, n_out):
    x = x.copy()
    if n_in: x[:n_in] *= np.linspace(0, 1, n_in)
    if n_out: x[-n_out:] *= np.linspace(1, 0, n_out)
    return x

def bornes_voix(x, seuil_db=-45):
    """Premier et dernier instant (s) où la voix dépasse le seuil, trames de 10 ms."""
    fr = int(0.01 * SR)
    env = np.abs(x[: len(x) // fr * fr].reshape(-1, fr)).max(1)   # crête, comme silencedetect
    on = np.where(env > 10 ** (seuil_db / 20))[0]
    return (on[0] * 0.01, (on[-1] + 1) * 0.01) if len(on) else (0.0, len(x) / SR)

def coupe_dans_le_mot(x):
    """Coupe au milieu de la dernière syllabe : creux d'énergie avant la fin, puis 60 % de la syllabe."""
    fr = int(0.01 * SR)
    env = np.sqrt((x[: len(x) // fr * fr].reshape(-1, fr) ** 2).mean(1))
    end = len(env)
    look = env[max(0, end - 60):]
    seuil = 0.25 * env.max()
    dips = [i for i in range(1, len(look) - 3) if look[i] < seuil and look[i] <= look[i - 1] and look[i] <= look[i + 1]]
    dip = (end - len(look) + dips[-1]) if dips else end - 25
    cut = int((dip + 0.6 * (end - dip)) * fr)
    return fade(x[:cut], 0, int(0.012 * SR))

def extrait(s, p, n_local, gain_ref):
    c = choix.PRISES[(s, p)]
    path, nom, k = prise_path(s, p)
    x = audio.read(path)
    a, b = c["fenetres"][c["retenue"]][n_local]
    i0, i1 = max(0, int((a - 0.03) * SR)), min(len(x), int((b + 0.05) * SR))
    seg = x[i0:i1] * gain_ref
    return fade(seg, int(0.008 * SR), int(0.02 * SR)), path, nom, k

def monte(s):
    sc, mt = fiche.SCENES[s], fiche.MONTAGE[s]
    lignes = {l["n"]: l for l in sc["lignes"]}
    gains = {}
    for p in {l["perso"] for l in sc["lignes"]}:
        path, _, _ = prise_path(s, p)
        gains[p] = CIBLE_RMS.get(s, CIBLE_RMS_DEFAUT) / voiced_rms(audio.read(path))
    placed, t = [], None
    for n in mt["ordre"]:
        l = lignes[n]
        n_local = [m["n"] for m in sc["lignes"] if m["perso"] == l["perso"]].index(n)
        seg, path, nom, k = extrait(s, l["perso"], n_local, gains[l["perso"]])
        if (s, n) in choix.COUPE_DANS_LE_MOT:
            seg = coupe_dans_le_mot(seg)
        v0, v1 = bornes_voix(seg)
        # Les silences du montage cible se comptent de fin de voix à début de voix.
        start = (mt["avant"][n] if t is None else t + mt["avant"][n]) - v0
        placed.append(dict(n=n, perso=l["perso"], voix=nom, prise=k, source=os.path.basename(path),
                           start=round(start, 3), end=round(start + len(seg) / SR, 3), seg=seg,
                           v_start=start + v0, v_end=start + v1))
        t = start + v1
    T = min(15, max(4, math.ceil(max(t, placed[-1]["end"]) + mt["queue"] - 1e-6)))
    mix = np.zeros(int(T * SR))
    for pl in placed:
        i = int(round(pl["start"] * SR)); mix[i:i + len(pl["seg"])] += pl["seg"]
    pk = np.abs(mix).max()
    if pk > 0.89: mix *= 0.89 / pk
    os.makedirs(os.path.join(ROOT, "pistes"), exist_ok=True)
    wav = os.path.join(ROOT, "pistes", f"s{s}_piste.wav")
    audio.write(wav, mix)
    mp4 = wav[:-4] + ".mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", f"color=c=black:s=1280x720:r=24:d={T}",
                    "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-t", str(T), mp4], check=True)
    # Mesure sur la piste finale.
    spans = audio.speech_spans(wav, "-45dB", 0.10)
    mesures = []
    for pl in placed:
        own = [(a, b) for a, b in spans if min(b, pl["end"]) - max(a, pl["start"]) > 0.02
               and all(min(b, q["end"]) - max(a, q["start"]) <= min(b, pl["end"]) - max(a, pl["start"]) for q in placed if q is not pl)]
        deb, fin = (min(a for a, _ in own), max(b for _, b in own)) if own else (pl["start"], pl["end"])
        mesures.append(dict(n=pl["n"], perso=pl["perso"], voix=pl["voix"], source=pl["source"],
                            texte=lignes[pl["n"]]["script"], debut=round(deb, 2), fin=round(fin, 2)))
    # Réplique qui chevauche la précédente (scène 4) : silencedetect ne peut pas séparer, on donne le placement.
    for i, pl in enumerate(placed):
        if i and pl["v_start"] < placed[i - 1]["v_end"]:
            mesures[i - 1]["fin"] = round(placed[i - 1]["v_end"], 2)
            mesures[i]["debut"] = round(pl["v_start"], 2)
            mesures[i]["note"] = "chevauche la réplique précédente : début et fin de la précédente donnés par le placement"
    vdur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4],
                                capture_output=True, text=True).stdout)
    return dict(scene=s, titre=sc["titre"], duree=T, duree_mp4=round(vdur, 3), repliques=mesures)

if __name__ == "__main__":
    res = [monte(s) for s in (map(int, sys.argv[1:]) if sys.argv[1:] else fiche.SCENES)]
    json.dump(res, open(os.path.join(ROOT, "pistes", "timecodes.json"), "w"), ensure_ascii=False, indent=1)
    for r in res:
        print(f"\nScène {r['scene']} — {r['titre']} · piste {r['duree']} s (mp4 {r['duree_mp4']} s)")
        for m in r["repliques"]:
            print(f"  {m['debut']:5.2f}–{m['fin']:5.2f}  r{m['n']} {m['perso']:15s} ({m['voix']})  {m['texte']}" + (f"  [{m['note']}]" if m.get('note') else ""))
