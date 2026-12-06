"""Données de la fiche speech V1.1 (06/12/2026), recopiées mot pour mot.

Textes à générer : section 4 (chiffres et noms écrits comme ils se prononcent, section 2).
Descriptions de voix et pangrammes tagués : section 3.
"""

PANGRAMME = ("Un beau matin, Benoît, mon voisin, m'a apporté du pain. Tu dis quoi ? Huit jeunes gens ont vu "
             "le chat jouer dans la neige ! Bah, peu importe, prends ça. Regarde là-bas : la fille au soleil fait signe.")

# Notes de réalisation communes, pour que le modèle ne change jamais le texte.
NOTES = ("Read the transcript exactly once, word for word, in order. Never repeat a line, never add, drop or "
         "change a word. Bracketed tags are acting directions: never say them aloud. Accent: Metropolitan French "
         "from France throughout.")
NOTES_REPLIQUES = NOTES + " Leave about one second of silence between lines."

PERSOS = {
    "collegue_homme": dict(
        profil="A French man in his late thirties with a bright, medium-pitched, slightly nasal voice that carries a little too far for an office. Eager and pleased with himself, fast and bouncy, words tumbling out, a grin audible in every line. Metropolitan French from France, Parisian standard; no Canadian, Québécois or Belgian intonation. Recorded close in a quiet room, dry, no reverb.",
        pangramme="[cheerful, leaning over a colleague's desk] Un beau matin, [proud, building it up] Benoît, mon voisin, m'a apporté du pain. [mock-shocked] Tu dis quoi ? [excited, too loud for the office] Huit jeunes gens ont vu le chat jouer dans la neige ! [laughing at his own story] Bah, peu importe, [conspiratorial] prends ça. [delighted, pointing] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Puck", "Fenrir", "Sadachbia", "Achird", "Zubenelgenubi"]),
    "collegue": dict(
        profil="A French woman in her early thirties with a medium-low, slightly husky voice. Flat, unhurried and deadpan, barely any pitch movement, the voice of someone answering without looking up from her screen, mildly tired, never rude. Metropolitan French from France, Parisian standard; no Canadian, Québécois or Belgian intonation. Recorded close in a quiet room, dry, no reverb.",
        pangramme="[flat, eyes still on her screen] Un beau matin, [dry, bored] Benoît, mon voisin, m'a apporté du pain. [barely curious] Tu dis quoi ? [deadpan, no rise at all] Huit jeunes gens ont vu le chat jouer dans la neige ! [tiny tired exhale] Bah, peu importe, [low, half-mumbled] prends ça. [flat, already elsewhere] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Kore", "Gacrux", "Callirrhoe", "Despina", "Erinome"]),
    "conjointe": dict(
        profil="A French woman in her mid thirties with a soft, medium-high voice. Here she whispers in a dark bedroom at night: a close, breathy, urgent whisper bursting with excitement she can barely hold in, quick, the consonants crisp even in the whisper. Metropolitan French from France, Parisian standard; no Canadian, Québécois or Belgian intonation. Recorded very close in a quiet room, dry, no reverb.",
        pangramme="[whispering in a dark bedroom, trying not to wake anyone] Un beau matin, [whispering, giddy] Benoît, mon voisin, m'a apporté du pain. [whispered gasp] Tu dis quoi ? [whispering, bursting with excitement] Huit jeunes gens ont vu le chat jouer dans la neige ! [stifled giggle] Bah, peu importe, [whispering, urgent] prends ça. [whispering, thrilled] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Leda", "Zephyr", "Aoede", "Achernar", "Laomedeia"]),
    "conjoint": dict(
        profil="A French man in his mid thirties with a low, warm, slightly gravelly voice, heavy with sleep: thick, slow, half-swallowed sounds from someone woken in the middle of the night. Metropolitan French from France; no Canadian, Québécois or Belgian intonation. Recorded close in a quiet room, dry, no reverb.",
        pangramme="[sleepy, mumbling] Un beau matin, [groggy] Benoît, mon voisin, m'a apporté du pain. [half-asleep, puzzled] Tu dis quoi ? [sleepy but louder] Huit jeunes gens ont vu le chat jouer dans la neige ! [long tired exhale] Bah, peu importe, [mumbling] prends ça. [drifting back to sleep] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Algenib", "Charon", "Enceladus", "Orus", "Umbriel"]),
    "voisin_bavard": dict(
        profil="A French man in his mid forties with a clear, medium tenor voice, a touch nasal. Chatty and pleased with a fact he finds remarkable, explaining it as if it were news, slightly pedantic, filling the silence of a lift. Metropolitan French from France, Parisian standard; no Canadian, Québécois or Belgian intonation. Recorded close in a small hard-walled space, dry, a very short reflection.",
        pangramme="[chatty, turning to a neighbour in a lift] Un beau matin, [explaining, pleased] Benoît, mon voisin, m'a apporté du pain. [surprised by himself] Tu dis quoi ? [impressed, emphatic] Huit jeunes gens ont vu le chat jouer dans la neige ! [little chuckle] Bah, peu importe, [insisting] prends ça. [satisfied] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Iapetus", "Rasalgethi", "Sadaltager", "Schedar", "Zubenelgenubi"]),
    "voisin_mutique": dict(
        profil="A French man in his late sixties with a low, dry, slightly rough voice. Economical and unmoved: every sound short, flat and final, the voice of a man who does not want a conversation. Metropolitan French from France; no Canadian, Québécois or Belgian intonation. Recorded close in a small hard-walled space, dry, a very short reflection.",
        pangramme="[dry, unmoved] Un beau matin, [flat] Benoît, mon voisin, m'a apporté du pain. [short, unimpressed] Tu dis quoi ? [cold, still controlled] Huit jeunes gens ont vu le chat jouer dans la neige ! [short nasal exhale] Bah, peu importe, [low, curt] prends ça. [flat, final] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Algenib", "Charon", "Alnilam", "Orus", "Enceladus"]),
    "amie_hugo": dict(
        profil="A French woman in her late twenties with a bright, quick, medium-high voice. Lively and impulsive, cutting into a conversation with delighted urgency, words rushing out, a laugh close under the surface. Metropolitan French from France, Parisian standard; no Canadian, Québécois or Belgian intonation. Recorded close in a lively bistro, dry, no reverb (the room ambience is added later).",
        pangramme="[cutting in at a dinner table, delighted] Un beau matin, [rushing, excited] Benoît, mon voisin, m'a apporté du pain. [gasping] Tu dis quoi ? [thrilled, loud over the table] Huit jeunes gens ont vu le chat jouer dans la neige ! [laughing] Bah, peu importe, [eager] prends ça. [bright, insisting] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Zephyr", "Laomedeia", "Autonoe", "Pulcherrima", "Leda"]),
    "amie_resignee": dict(
        profil="A French woman in her early thirties with a calm, medium-low, slightly smoky voice. Relaxed storytelling at a dinner table, unhurried, a dry sense of humour. Metropolitan French from France, Parisian standard; no Canadian, Québécois or Belgian intonation. Recorded close, dry, no reverb.",
        pangramme="[telling a story at a dinner table, relaxed] Un beau matin, [dry humour] Benoît, mon voisin, m'a apporté du pain. [amused] Tu dis quoi ? [animated, getting to the good part] Huit jeunes gens ont vu le chat jouer dans la neige ! [soft laugh] Bah, peu importe, [casual] prends ça. [resigned sigh] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Sulafat", "Gacrux", "Despina", "Callirrhoe", "Vindemiatrix"]),
    "passager": dict(
        profil="A French man in his late twenties with a light, clear tenor voice. Polite and hopeful, a little too eager, leaning forward from the back seat to make conversation, using the formal \"vous\". Metropolitan French from France, Parisian standard; no Canadian, Québécois or Belgian intonation. Recorded close inside a car, dry, no reverb.",
        pangramme="[leaning forward from the back seat, hopeful] Un beau matin, [eager, friendly] Benoît, mon voisin, m'a apporté du pain. [curious] Tu dis quoi ? [excited] Huit jeunes gens ont vu le chat jouer dans la neige ! [small awkward laugh] Bah, peu importe, [insisting gently] prends ça. [bright, proud] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Achird", "Puck", "Iapetus", "Sadachbia", "Zubenelgenubi"]),
    "chauffeur": dict(
        profil="A French man in his early fifties with a deep, warm, calm bass voice. Courteous but completely closed, unhurried, every word level and final, never irritated, never curious. Metropolitan French from France, Parisian standard; no Canadian, Québécois or Belgian intonation. Recorded close inside a car, dry, no reverb.",
        pangramme="[calm, eyes on the road] Un beau matin, [level, polite] Benoît, mon voisin, m'a apporté du pain. [flat, uninterested] Tu dis quoi ? [calm, unmoved] Huit jeunes gens ont vu le chat jouer dans la neige ! [quiet exhale] Bah, peu importe, [courteous, final] prends ça. [level] Regarde là-bas : la fille au soleil fait signe.",
        candidates=["Charon", "Algieba", "Alnilam", "Orus", "Schedar"]),
}

# Répliques par scène. "texte" = ce qui doit être entendu (contrôle mot à mot), "tagged" = ce qu'on génère.
SCENES = {
    1: dict(titre="L'open space", lignes=[
        dict(n=1, perso="collegue_homme", script="Devine mon âge musical !", texte="Devine mon âge musical !",
             tagged="[leaning over his bored colleague's desk, teasing and a bit heavy, sing-song, sure she'll never guess] Devine mon âge musical !"),
        dict(n=2, perso="collegue", script="30 ans ?", texte="Trente ans ?",
             tagged="[bored, half-heartedly playing along, a vague shrug, trailing off] Trente ans ?.."),
        dict(n=3, perso="collegue_homme", script="76 ans ! Mais c'est trop moi quoi !", texte="Soixante-seize ans ! Mais c'est trop moi quoi !",
             tagged="[proud of himself, cracking up at his own hilarious fun fact] Soixante-seize ans ! [chuckling, half to himself, stating the obvious] Mais c'est trop moi quoi !"),
    ]),
    2: dict(titre="La chambre", lignes=[
        dict(n=1, perso="conjointe", script="Bébé… Tu dors ?", texte="Bébé… Tu dors ?",
             tagged="[whispering in a dark bedroom, giddy, trying to wake him gently] Bébé… [whispering] Tu dors ?"),
        dict(n=2, perso="conjoint", script="Mmh…", texte="Mmh…",
             tagged="[asleep, a low groggy hum through closed lips] Mmh…"),
        dict(n=3, perso="conjointe", script="Je suis dans le top 0,1 % des auditeurs de KAYTRANADA !",
             texte="Je suis dans le top zéro virgule un pour cent des auditeurs de Kaïtranada !",
             tagged="[whispering, dropping a huge revelation she's so proud of] Je suis dans le top zéro virgule un pour cent des auditeurs de Kaïtranada !"),
        dict(n=4, perso="conjoint", script="(souffle)", texte="(souffle, aucune syllabe)",
             tagged="[long, tired exhale through the nose]"),
    ]),
    3: dict(titre="L'ascenseur", lignes=[
        dict(n=1, perso="voisin_bavard", script="J'ai écouté 64 000 minutes cette année. Ça fait presque 45 jours.",
             texte="J'ai écouté soixante-quatre mille minutes cette année. Ça fait presque quarante-cinq jours.",
             tagged="[leaning in, confiding a crazy fact he just can't keep to himself] J'ai écouté soixante-quatre mille minutes cette année. [lowering his voice, proud, like a secret] Ça fait presque quarante-cinq jours."),
        dict(n=2, perso="voisin_mutique", script="Mmh. (bouche fermée ; remplace « Ah. » à la demande d'Aurélien)", texte="Mmh.",
             tagged="[mouth closed, a short flat hum: impressive, but he couldn't care less] Mmh."),
        dict(n=3, perso="voisin_bavard", script="45 jours entiers, hein.", texte="Quarante-cinq jours entiers, hein.",
             tagged="[pleased with himself, nodding, pretty impressed] Quarante-cinq jours entiers, hein."),
    ]),
    4: dict(titre="Le restaurant", lignes=[
        dict(n=0, perso="amie_resignee", script="…et du coup je lui dis, écoute, si vraiment tu veux qu'on parte en… (arrêt sur « parte en… », retour d'Aurélien)",
             texte="…et du coup je lui dis, écoute, si vraiment tu veux qu'on parte en…",
             tagged="[telling a story at a dinner table, relaxed] …et du coup je lui dis, écoute, si vraiment tu veux qu'on parte en…"),
        dict(n=1, perso="amie_hugo", script="Ah mais attendez, je vous ai pas montré le message d'HugoDécrypte ?!",
             texte="Ah mais attendez, je vous ai pas montré le message d'Hugo Décrypte ?!",
             tagged="[cutting in, hysterical with excitement, forcing it on everyone] Ah mais attendez, [squealing, way too loud, talking over everyone] je vous ai pas montré le message d'Hugo Décrypte ?!"),
    ]),
    5: dict(titre="Le VTC", lignes=[
        dict(n=1, perso="passager", script="Vous voulez deviner mon artiste préféré de l'année ?",
             texte="Vous voulez deviner mon artiste préféré de l'année ?",
             tagged="[leaning forward from the back seat, hopeful and a little too eager] Vous voulez deviner mon artiste préféré de l'année ?"),
        dict(n=2, perso="chauffeur", script="Non. (« Non merci. » raccourci à la demande d'Aurélien)", texte="Non.",
             tagged="[big man, calm and unbothered, eyes on the road, courteous and final] Non merci."),
        dict(n=4, perso="passager", script="C'est Jul.", texte="C'est Djoul.",
             tagged="[blurting it out quickly under his breath, he just can't hold it in] C'est Djoul."),
    ]),
}

# Montage cible (section 4) : silence AVANT chaque réplique, dans l'ordre ; tête = 1,0 s ; queue mini.
# overlap = la réplique démarre ce nombre de secondes avant la fin de la précédente.
MONTAGE = {
    1: dict(ordre=[1, 2, 3], avant={1: 1.0, 2: 0.2, 3: 0.4}, queue=1.3),
    2: dict(ordre=[1, 2, 3, 4], avant={1: 1.0, 2: 0.3, 3: 0.3, 4: 0.4}, queue=1.0),
    3: dict(ordre=[1, 2, 3], avant={1: 1.0, 2: 0.6, 3: 0.6}, queue=1.1),
    4: dict(ordre=[0, 1], avant={0: 1.0, 1: -0.1}, queue=2.4),
    5: dict(ordre=[1, 2, 4], avant={1: 1.0, 2: 0.3, 4: 1.0}, queue=1.0),
}
