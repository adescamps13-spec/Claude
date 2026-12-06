"""Choix des prises et fenêtres des répliques dans chaque prise (secondes, mesurées par silencedetect à -45 dB).

Pour changer de voix : changer "prise" (le numéro dans le nom de fichier) puis relancer outils/pistes.py.
Une fenêtre = la réplique dans le fichier de la prise ; les répétitions ajoutées par le modèle restent hors fenêtre.
"""

# s, perso : prise retenue et, pour CHAQUE prise valable, les fenêtres de ses répliques dans l'ordre de la scène.
PRISES = {
    (1, "collegue_homme"): dict(prise=1, fenetres={
        1: [(0.00, 1.52), (2.92, 6.31)],   # Victor
        2: [(0.00, 1.40), (3.07, 6.23)],   # Zak
        3: [(0.00, 1.68), (2.05, 5.34)]}), # Ilan
    (1, "collegue"): dict(prise=1, fenetres={
        1: [(0.09, 0.79)],   # Nathalie (répète la réplique : 1re occurrence)
        2: [(0.17, 0.83)],   # Corinne (idem, 3 fois)
        3: [(0.09, 0.78)]}), # Céline (idem)
    (2, "conjointe"): dict(prise=3, fenetres={
        3: [(0.09, 1.75), (3.30, 8.71)]}),  # Paula M ; Léa (phrase improvisée) et Lisa (« Dis-dis » au lieu de « Bébé ») écartées
    (2, "conjoint"): dict(prise=3, fenetres={
        1: [(0.17, 1.93), (5.93, 7.01)],    # Tristan : 1er son et dernier souffle
        2: [(0.11, 0.96), (8.19, 9.28)],    # Emilio
        3: [(0.15, 1.11), (6.37, 7.05)]}),  # Nathan Doré
    (3, "voisin_bavard"): dict(prise=1, fenetres={
        1: [(0.12, 4.27), (5.89, 7.39)],    # Romain
        2: [(0.00, 4.32), (5.85, 7.32)],    # Alexandre
        3: [(0.10, 4.29), (5.90, 7.45)]}),  # Jean
    (3, "voisin_mutique"): dict(prise=1, fenetres={
        1: [(0.12, 0.68)],   # HenryD (répète : 1re occurrence)
        3: [(0.10, 0.70)]}), # Nori (idem) ; Grand-père (dit « Oh ») écarté
    (4, "amie_resignee"): dict(prise=2, fenetres={
        2: [(0.20, 4.31)],   # Mathilde
        3: [(0.00, 4.14)]}), # Marine ; Sabrina (« je lui ai dit ») écartée
    (4, "amie_hugo"): dict(prise=2, fenetres={
        1: [(0.00, 3.01)],   # Elisa (« Décrypte » douteux à l'écoute automatique)
        2: [(0.00, 3.10)],   # Aurélie
        3: [(0.00, 3.04)]}), # Camille
    (5, "passager"): dict(prise=1, fenetres={
        1: [(0.17, 2.29), (4.20, 4.97)],    # Lucas
        2: [(0.19, 2.59), (3.75, 4.75)],    # Max Doré
        3: [(0.11, 2.66), (4.39, 5.51)]}),  # Mehdi (répète « C'est Djoul » : 1re occurrence)
    (5, "chauffeur"): dict(prise=1, fenetres={
        1: [(0.13, 0.86)],   # Pierre
        2: [(0.34, 1.12)],   # Justin Doré (répète : 1re occurrence)
        3: [(0.00, 0.93)]}), # Travolta
}

# Répliques coupées net dans le dernier mot (scène 4, réplique 0 : couper en plein « ju »).
COUPE_DANS_LE_MOT = {(4, 0)}
