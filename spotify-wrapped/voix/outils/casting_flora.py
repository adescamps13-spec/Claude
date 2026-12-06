"""Casting sur le texte réel : 3 voix ElevenLabs (bibliothèque, accent de France) par personnage.
Chaque voix dit toutes les répliques du personnage dans sa scène, en un seul fichier (Eleven v4 via Flora, stabilité 0,75)."""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import fiche

VOIX = {  # personnage : [(nom, voice_id ElevenLabs), ...]
    "collegue_homme": [("Victor", "qbcUCuBjo1M1zPB7flaB"), ("Zak", "xU6On3LjUXqeTQyn96xT"), ("Ilan", "ozVFcYMzEYF561D1IKA0")],
    "collegue":       [("Nathalie", "vJIkU9VKgBTSARRTRRcn"), ("Corinne", "b9MUGtGAP6nQ8OvTjnzf"), ("Celine", "F8x6XjxKvssqR6OCDaUc")],
    "conjointe":      [("Lea", "wfDtV888aGZ8ogLCfmeT"), ("Lisa", "SS96pcQPRECLpa3gaFwY"), ("PaulaM", "r77acJhQ7tAysM3mQTBA")],
    "conjoint":       [("Tristan", "RifiCrMB5eCvdoo8hu3h"), ("Emilio", "FmOMKTYDTzzmpxukR0kC"), ("NathanDore", "Ayvd8fDj52DfUWXZeAFe")],
    "voisin_bavard":  [("Romain", "18NUO6C3U1qa5bYQCTq3"), ("Alexandre", "GupDAaofQtpwvAknVJOn"), ("Jean", "Pusu0gPf7gLZlyRLR2qN")],
    "voisin_mutique": [("HenryD", "59dhv4BKONM60oDSKECM"), ("GrandPere", "t4fHUMAMZxaaV2inHOnb"), ("Nori", "pdUsV4Sn8HJ8YdQHuHK0")],
    "amie_hugo":      [("Elisa", "rPVufKNutioPFV4by3r0"), ("Aurelie", "qaBJ6hBx6hjpiLFDX16U"), ("Camille", "hDH6b8TXNUAEmwSgWIz5")],
    "amie_resignee":  [("Sabrina", "FZo4J4ksP3rihj4k77bi"), ("Mathilde", "6DxNjjgC78TfjXZkyocP"), ("Marine", "Uzw1MMvdK6ceBzGkH2Lq")],
    "passager":       [("Lucas", "9tZ0TkblLDiUBWp2EbTv"), ("MaxDore", "Xy5q4w05TJGcKXPWeWoz"), ("Mehdi", "ELBUhw2Z1b7OUu3aGSX5")],
    "chauffeur":      [("Pierre", "tNzBzSLJ9eF9PpvcnIms"), ("JustinDore", "3BZLNrQEzQVYs6kPOW4S"), ("Travolta", "8ncZuffVKAza1DxrqWsr")],
}
SEP = "\n\n[long pause]\n\n"
PROJECT = "prj_ns7ey07hg5n3759zf4kqcykwj18khwy0"

def fichiers():
    """(scène, personnage, prompt, nb de répliques) pour chaque fichier personnage × scène."""
    for s, sc in fiche.SCENES.items():
        persos = []
        for l in sc["lignes"]:
            if l["perso"] not in persos: persos.append(l["perso"])
        for p in persos:
            lignes = [l for l in sc["lignes"] if l["perso"] == p]
            yield s, p, SEP.join(l["tagged"] for l in lignes), len(lignes)

if __name__ == "__main__":
    out = []
    for s, p, prompt, n in fichiers():
        for nom, vid in VOIX[p]:
            out.append(dict(key=f"s{s}_{p}_{nom}", gen=dict(project_id=PROJECT, type="audio", model="t2a-elevenlabs-v4-t2a",
                       prompt=prompt, params=dict(voice_id=vid, stability=0.75))))
    json.dump(out, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
    print(len(out))
