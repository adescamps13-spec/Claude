"""Choix des prises et fenêtres des répliques dans chaque prise (secondes, mesurées par silencedetect à -45 dB).

Pour changer de prise : mettre dans "retenue" un autre fichier de "fenetres" (nom sans .wav, dossier prises/),
puis relancer outils/pistes.py. Une fenêtre = la réplique dans le fichier ; les répétitions et les tags
prononcés par le modèle restent hors fenêtre.

Lot 2 (retours d'Aurélien) : voix retenues par Aurélien, nouveaux tags, stabilité 0,5. Nathan reste au lot 1.
"""

PRISES = {
    (1, "collegue_homme"): dict(retenue="s1_collegue_homme_lot2_prise01_Zak", fenetres={
        # Le modèle redit « Devine mon âge musical ». Aurélien : prise 1, à partir de la 2e occurrence.
        "s1_collegue_homme_lot2_prise01_Zak": [(2.48, 4.91), (6.24, 10.01)],
        "s1_collegue_homme_lot2_prise02_Zak": [(0.00, 2.26), (5.69, 9.07)],
        "s1_collegue_homme_lot2_prise03_Zak": [(0.00, 2.32), (6.22, 10.06)]}),
    (1, "collegue"): dict(retenue="s1_collegue_lot2b_prise01_Nathalie", fenetres={
        # Lot 2b : « Trente ans ?.. » qui joue le jeu sans conviction (retour d'Aurélien).
        "s1_collegue_lot2b_prise01_Nathalie": [(0.00, 1.09)],
        "s1_collegue_lot2b_prise02_Nathalie": [(0.00, 1.10)],
        "s1_collegue_lot2b_prise03_Nathalie": [(0.00, 1.02)],
        "s1_collegue_lot2_prise01_Nathalie": [(0.00, 0.90)],   # prononce ensuite le tag : hors fenêtre
        "s1_collegue_lot2_prise02_Nathalie": [(0.00, 0.92)],
        "s1_collegue_lot2_prise03_Nathalie": [(0.00, 0.88)]}), # répète « Trente ans » : 1re occurrence
    (2, "conjointe"): dict(retenue="s2_conjointe_lot2_prise01_Lisa", fenetres={
        "s2_conjointe_lot2_prise01_Lisa": [(0.13, 1.84), (4.14, 8.17)],
        "s2_conjointe_lot2_prise02_Lisa": [(0.11, 2.02), (3.90, 8.10)],
        "s2_conjointe_lot2_prise03_Lisa": [(0.13, 1.77), (3.83, 7.96)]}),
    (2, "conjoint"): dict(retenue="s2_conjoint_prise03_NathanDore", fenetres={
        "s2_conjoint_prise03_NathanDore": [(0.15, 1.11), (6.37, 7.05)]}),  # lot 1, gardé tel quel
    (3, "voisin_bavard"): dict(retenue="s3_voisin_bavard_lot2_prise02_Alexandre", fenetres={
        "s3_voisin_bavard_lot2_prise01_Alexandre": [(0.16, 5.42), (7.11, 8.65)],
        "s3_voisin_bavard_lot2_prise02_Alexandre": [(0.00, 5.50), (6.80, 8.24)],
        "s3_voisin_bavard_lot2_prise03_Alexandre": [(0.00, 5.47), (6.89, 8.37)]}),
    (3, "voisin_mutique"): dict(retenue="s3_voisin_mutique_lot2_prise01_HenryD", fenetres={
        # Le modèle lit le tag à voix haute (« Hmm, impressive… ») puis fait le « Mmh » bouche fermée à la fin.
        "s3_voisin_mutique_lot2_prise01_HenryD": [(3.12, 3.44)],
        "s3_voisin_mutique_lot2_prise02_HenryD": [(3.13, 3.42)],
        "s3_voisin_mutique_lot2_prise03_HenryD": [(3.14, 3.43)]}),
    (4, "amie_resignee"): dict(retenue="s4_amie_resignee_lot2_prise01_Sabrina", fenetres={
        "s4_amie_resignee_lot2_prise01_Sabrina": [(0.10, 3.82)],
        "s4_amie_resignee_lot2_prise02_Sabrina": [(0.00, 3.70)]}),
        # prise 3 écartée : « je lui ai dit » au lieu de « je lui dis »
    (4, "amie_hugo"): dict(retenue="s4_amie_hugo_lot2_prise02_Aurelie", fenetres={
        "s4_amie_hugo_lot2_prise02_Aurelie": [(0.00, 3.48)],   # « Hugo Décrypte » douteux à l'écoute automatique
        "s4_amie_hugo_lot2_prise03_Aurelie": [(0.00, 3.40)]}),
        # prise 1 écartée : « Ah merde, oui » au lieu de « Ah mais attendez »
    (5, "passager"): dict(retenue="s5_passager_lot2_prise02_Lucas", fenetres={
        # Lucas redit « C'est Djoul » ; la 2e occurrence, plus rapide (0,66 s), est retenue en prises 1 et 2.
        "s5_passager_lot2_prise01_Lucas": [(0.00, 2.39), (4.90, 5.56)],
        "s5_passager_lot2_prise02_Lucas": [(0.00, 2.33), (5.56, 6.21)],
        "s5_passager_lot2_prise03_Lucas": [(0.00, 2.39), (4.39, 5.49)]}),
    (5, "chauffeur"): dict(retenue="s5_chauffeur_lot2c_prise01_Sid", fenetres={
        # Lot 2c : « Non. » seul, sec et désintéressé (Aurélien). Le modèle le dit deux fois : 1re occurrence.
        "s5_chauffeur_lot2c_prise01_Sid": [(0.00, 0.52)],
        "s5_chauffeur_lot2c_prise02_Sid": [(0.00, 0.52)],
        "s5_chauffeur_lot2c_prise03_Sid": [(0.00, 0.52)],
        "s5_chauffeur_lot2_prise01_Bass": [(0.13, 1.04)],   # répète : 1re occurrence
        "s5_chauffeur_lot2_prise01_Sid": [(0.29, 0.42)],   # « Non » seul (Aurélien) : l'extrait finit à 0,47 s, avant le « m » (0,47-0,51) et le « è » (0,52-0,58) de « merci »
        "s5_chauffeur_lot2_prise01_Isac": [(0.14, 0.91)]}),
}

# Répliques coupées net dans le dernier mot. Vide depuis le lot 2 : la scène 4 s'arrête sur « parte en… ».
COUPE_DANS_LE_MOT = set()
