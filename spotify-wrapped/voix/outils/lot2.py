"""Lot 2 (06/12) : intentions d'Aurélien (debrief + enregistrements de référence) traduites en tags.
Eleven v4 via Flora, stabilité 0,5 (plus expressive que 0,75, jugée trop plate). 3 prises par personnage."""
import json, sys
PROJECT = "prj_ns7ey07hg5n3759zf4kqcykwj18khwy0"
SEP = "\n\n[long pause]\n\n"
STAB = 0.5
LOT = {
 # (scène, perso, voix, voice_id) : [répliques taguées dans l'ordre]
 (1, "collegue_homme", "Zak", "xU6On3LjUXqeTQyn96xT"): [
   "[leaning over his bored colleague's desk, teasing and a bit heavy, sing-song, sure she'll never guess] Devine mon âge musical !",
   "[proud of himself, cracking up at his own hilarious fun fact] Soixante-seize ans ! [chuckling, half to himself, stating the obvious] Mais c'est trop moi quoi !"],
 (1, "collegue", "Nathalie", "vJIkU9VKgBTSARRTRRcn"): [
   "[fed up, couldn't care less, not even pretending to be interested] Trente ans ?"],
 (2, "conjointe", "Lisa", "SS96pcQPRECLpa3gaFwY"): [
   "[whispering in a dark bedroom, giddy, trying to wake him gently] Bébé… [whispering] Tu dors ?",
   "[whispering, dropping a huge revelation she's so proud of] Je suis dans le top zéro virgule un pour cent des auditeurs de Kaïtranada !"],
 (3, "voisin_bavard", "Alexandre", "GupDAaofQtpwvAknVJOn"): [
   "[leaning in, confiding a crazy fact he just can't keep to himself] J'ai écouté soixante-quatre mille minutes cette année. [lowering his voice, proud, like a secret] Ça fait presque quarante-cinq jours.",
   "[pleased with himself, nodding, pretty impressed] Quarante-cinq jours entiers, hein."],
 (3, "voisin_mutique", "HenryD", "59dhv4BKONM60oDSKECM"): [
   "[mouth closed, a short flat hum: impressive, but he couldn't care less] Mmh."],
 (4, "amie_resignee", "Sabrina", "FZo4J4ksP3rihj4k77bi"): [
   "[telling a story at a dinner table, relaxed] …et du coup je lui dis, écoute, si vraiment tu veux qu'on parte en…"],
 (4, "amie_hugo", "Aurelie", "qaBJ6hBx6hjpiLFDX16U"): [
   "[cutting in, hysterical with excitement, forcing it on everyone] Ah mais attendez, [squealing, way too loud, talking over everyone] je vous ai pas montré le message d'Hugo Décrypte ?!"],
 (5, "passager", "Lucas", "9tZ0TkblLDiUBWp2EbTv"): [
   "[leaning forward from the back seat, hopeful and a little too eager] Vous voulez deviner mon artiste préféré de l'année ?",
   "[blurting it out quickly under his breath, he just can't hold it in] C'est Djoul."],
}
CHAUFFEUR = [("Bass", "wQjKP9DkO6pDLKdaqFn6"), ("Sid", "V8kvppYJoYqSL61Tr8Dn"), ("Isac", "SomyDQQmnE7TsltdiDgp")]
CHAUFFEUR_LIGNE = "[big man, calm and unbothered, eyes on the road, courteous and final] Non merci."

def jobs():
    out = []
    for (s, p, nom, vid), lignes in LOT.items():
        for k in range(1, 4):
            out.append((f"s{s}_{p}_lot2_prise{k:02d}_{nom}", dict(project_id=PROJECT, type="audio", model="t2a-elevenlabs-v4-t2a",
                        prompt=SEP.join(lignes), params=dict(voice_id=vid, stability=STAB))))
    for k, (nom, vid) in enumerate(CHAUFFEUR, 1):
        out.append((f"s5_chauffeur_lot2_prise{k:02d}_{nom}", dict(project_id=PROJECT, type="audio", model="t2a-elevenlabs-v4-t2a",
                    prompt=CHAUFFEUR_LIGNE, params=dict(voice_id=vid, stability=STAB))))
    return out

if __name__ == "__main__":
    j = jobs()
    json.dump([k for k, _ in j], open(sys.argv[1], "w"))
    print(len(j)); print(json.dumps([g for _, g in j[:20]], ensure_ascii=False)); print("----"); print(json.dumps([g for _, g in j[20:]], ensure_ascii=False))
