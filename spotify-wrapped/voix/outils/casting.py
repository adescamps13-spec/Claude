"""Étape 1 : casting. Chaque voix candidate dit le pangramme tagué du personnage."""
import os, sys, json, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(__file__))
import tts, fiche
OUT = os.path.join(os.path.dirname(__file__), "..", "casting")
def job(p, v):
    d = os.path.join(OUT, p); os.makedirs(d, exist_ok=True)
    f = os.path.join(d, f"casting_{p}_{v}.wav")
    if not os.path.exists(f):
        tts.generate(fiche.PERSOS[p]["profil"], fiche.PERSOS[p]["pangramme"], v, f, fiche.NOTES)
    return f
jobs = [(p, v) for p in (sys.argv[1:] or fiche.PERSOS) for v in fiche.PERSOS[p]["candidates"]]
with cf.ThreadPoolExecutor(1) as ex:
    for f in ex.map(lambda a: job(*a), jobs): print(os.path.basename(f), flush=True)
