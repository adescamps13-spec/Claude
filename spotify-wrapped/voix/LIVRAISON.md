# Voix — Spotify Wrapped « Sorry about that. » · livraison du 06/12/2026 (lot 2)

D'après la fiche speech V1.1 et le debrief d'Aurélien (voix retenues, intentions, ses 6 enregistrements de référence). Le texte d'Aurélien est inchangé, avec deux exceptions qu'il a demandées : le voisin mutique fait « Mmh. » bouche fermée au lieu de « Ah. », et la scène 4 s'arrête sur « parte en… » au lieu de « en ju— ».

## Outil et réglages

- **Flora**, modèle **Eleven v4** (`t2a-elevenlabs-v4-t2a`). Stabilité **0,5** au lot 2, contre 0,75 au lot 1, pour un jeu plus vivant.
- Sortie de Flora : MP3 44,1 kHz à 128 kbps, converti en WAV 44,1 kHz mono.
- Coût : lot 1, 30 générations, 1,44 $ ; lot 2, 27 générations, 1,30 $ ; lot 2b (Nathalie), 3 générations, 0,14 $ ; lot 2c (« Non » du chauffeur), 3 générations, 0,14 $. **Total : 3,02 $.**
- Lot 2 : 3 prises pour chaque voix retenue par Aurélien, avec de nouveaux tags tirés de ses notes, et 3 nouvelles voix pour le chauffeur. Nathan n'est pas regénéré : sa prise du lot 1 est gardée.
- Contrôle : transcription Gemini de chaque prise, puis mesure par silencedetect. Le choix final se fait à l'oreille.

## Voix retenues

| Personnage | Voix (ElevenLabs via Flora) | ID |
|---|---|---|
| S1 @char_collegue_homme | Zak | `xU6On3LjUXqeTQyn96xT` |
| S1 @char_collegue | Nathalie | `vJIkU9VKgBTSARRTRRcn` |
| S2 @char_conjointe | Lisa | `SS96pcQPRECLpa3gaFwY` |
| S2 @char_conjoint | Nathan Doré (lot 1) | `Ayvd8fDj52DfUWXZeAFe` |
| S3 @char_voisin_bavard | Alexandre | `GupDAaofQtpwvAknVJOn` |
| S3 @char_voisin_mutique | HenryD | `59dhv4BKONM60oDSKECM` |
| S4 @char_amie_resignee | Sabrina | `FZo4J4ksP3rihj4k77bi` |
| S4 @char_amie_hugo | Aurélie | `qaBJ6hBx6hjpiLFDX16U` |
| S5 @char_passager | Lucas | `9tZ0TkblLDiUBWp2EbTv` |
| S5 @char_chauffeur | Sid (« Non » seul) | `V8kvppYJoYqSL61Tr8Dn` |

## Prises du lot 2

Fichiers : `prises/s[scène]_[personnage]_lot2_prise[nn]_[voix].wav`. ★ = choix d'Aurélien, utilisé dans les pistes.

| Personnage | Prise 01 | Prise 02 | Prise 03 | Remarques |
|---|---|---|---|---|
| Zak | ★ | oui | oui | Le modèle redit « Devine mon âge musical ». Aurélien garde la prise 1 à partir de la 2e occurrence. |
| Nathalie | lit son tag ensuite | oui | répète | Lot 2 trop surpris : regénéré en lot 2b (`s1_collegue_lot2b_prise0[1-3]_Nathalie.wav`), « Trente ans ?.. » qui joue le jeu sans conviction. ★ = lot 2b prise 01 en attendant ton écoute. |
| Lisa | ★ | oui | oui | Chuchoté : vérifier « Bébé » et « Kaïtranada » à l'oreille. |
| Alexandre | oui | ★ | oui | Les 3 sont justes. |
| HenryD | ★ | oui | oui | Le modèle lit le tag à voix haute (« Hmm, impressive… »), puis fait le « Mmh » bouche fermée vers 3,1 s. C'est ce son qui est gardé. |
| Sabrina | ★ | oui | ✗ « je lui ai dit » | |
| Aurélie | ✗ « Ah merde, oui » | ★ | oui | |
| Lucas | oui | ★ | oui | « C'est Djoul » est dit deux fois. Aurélien garde la 2e, celle de la fin de la prise 2. |
| Chauffeur | Bass | Sid ★ | Isac | Aurélien garde Sid et seulement le « Non ». Regénéré en lot 2c (`s5_chauffeur_lot2c_prise0[1-3]_Sid.wav`) avec un « Non. » sec et désintéressé, dit deux fois par le modèle : 1re occurrence gardée. ★ = lot 2c prise 01 en attendant ton écoute. |

**Changer une prise :** dans `outils/choix.py`, mettre un autre nom de fichier dans `retenue`, puis lancer `python3 outils/pistes.py`. Les pistes, les MP4 et les timecodes se refont seuls.

## Les pistes de scène (choix ★)

Fichiers : `pistes/s[n]_piste.wav` et `pistes/s[n]_piste.mp4` (vidéo noire 1280×720, H.264, AAC, même durée entière). Le détail est dans `pistes/timecodes.json`. Chaque piste a 1 s de silence en tête, au moins 1 s en queue, et uniquement des voix.

### Scène 1 — L'open space · **11 s**
| Réplique | Voix | Début | Fin |
|---|---|---|---|
| 1. collegue_homme « Devine mon âge musical ! » | Zak | 1,00 | 3,37 |
| 2. collegue « 30 ans ? » | Nathalie | 3,59 | 4,66 |
| 3. collegue_homme « 76 ans ! Mais c'est trop moi quoi ! » | Zak | 5,07 | 8,83 |

### Scène 2 — La chambre · **11 s**
| Réplique | Voix | Début | Fin |
|---|---|---|---|
| 1. conjointe « Bébé… Tu dors ? » | Lisa | 1,01 | 2,63 |
| 2. conjoint « Mmh… » | NathanDore | 2,94 | 3,90 |
| 3. conjointe « Je suis dans le top 0,1 % des auditeurs de KAYTRANADA ! » | Lisa | 4,21 | 8,23 |
| 4. conjoint « (souffle) » | NathanDore | 8,64 | 9,29 |

### Scène 3 — L'ascenseur · **11 s**
| Réplique | Voix | Début | Fin |
|---|---|---|---|
| 1. voisin_bavard « J'ai écouté 64 000 minutes cette année. Ça fait presque 45 jours. » | Alexandre | 1,00 | 6,43 |
| 2. voisin_mutique « Mmh. » | HenryD | 7,04 | 7,31 |
| 3. voisin_bavard « 45 jours entiers, hein. » | Alexandre | 7,91 | 9,34 |

### Scène 4 — Le restaurant · **11 s**
| Réplique | Voix | Début | Fin |
|---|---|---|---|
| 0. amie_resignee « …et du coup je lui dis, écoute, si vraiment tu veux qu'on parte en… » | Sabrina | 1,00 | 4,72 |
| 1. amie_hugo « Ah mais attendez, je vous ai pas montré le message d'HugoDécrypte ?! » | Aurelie | 4,62 | 8,15 |

La réplique 1 chevauche la 0 d'un dixième : elle coupe la parole. silencedetect ne sépare pas deux voix qui se chevauchent : la fin de la 0 et le début de la 1 viennent donc du placement.

### Scène 5 — Le VTC · **7 s**
| Réplique | Voix | Début | Fin |
|---|---|---|---|
| 1. passager « Vous voulez deviner mon artiste préféré de l'année ? » | Lucas | 1,01 | 3,24 |
| 2. chauffeur « Non. » | Sid | 3,56 | 4,02 |
| 4. passager « C'est Jul. » | Lucas | 5,04 | 5,63 |

## À trancher ou à écouter

1. **Nathalie (lot 2b)** : 3 nouvelles prises de « Trente ans ?.. », jouées sans conviction. La prise 01 est dans la piste en attendant ton choix.
2. **« Non » du chauffeur (lot 2c)** : 3 nouvelles prises, sèches et désintéressées. La prise 01 est dans la piste en attendant ton choix.
3. **Scène 4** : le texte s'arrête sur « …si vraiment tu veux qu'on parte en… ». Si tu veux « que ça parte en… », il faut regénérer Sabrina.
4. **Le texte modifié à ta demande** : « Mmh. » au lieu de « Ah. » (S3), et « Non. » au lieu de « Non merci. » (S5).

## Lot 1 — casting (archivé)
Fichiers : `prises/s[scène]_[personnage]_prise[nn]_[voix].wav`. ★ = pré-sélection de Claude, utilisée dans les pistes.

| Personnage | Prise 01 | Prise 02 | Prise 03 | Remarques |
|---|---|---|---|---|
| S1 @char_collegue_homme | ★ Victor `qbcUCuBjo1M1zPB7flaB` | Zak `xU6On3LjUXqeTQyn96xT` | Ilan `ozVFcYMzEYF561D1IKA0` | Les 3 justes. Victor : réplique 1 en 1,3 s, pile la cible. |
| S1 @char_collegue | ★ Nathalie `vJIkU9VKgBTSARRTRRcn` | Corinne `b9MUGtGAP6nQ8OvTjnzf` | Céline `F8x6XjxKvssqR6OCDaUc` | Le modèle répète « Trente ans ? » 2 ou 3 fois : seule la 1re occurrence est gardée. |
| S2 @char_conjointe | Léa `wfDtV888aGZ8ogLCfmeT` ✗ | Lisa `SS96pcQPRECLpa3gaFwY` ✗ | ★ Paula M `r77acJhQ7tAysM3mQTBA` | Léa ajoute une phrase improvisée entre les répliques. Lisa dit « Dis-dis » au lieu de « Bébé ». Seule Paula M est juste. |
| S2 @char_conjoint | Tristan `RifiCrMB5eCvdoo8hu3h` | Emilio `FmOMKTYDTzzmpxukR0kC` | ★ Nathan Doré `Ayvd8fDj52DfUWXZeAFe` | Sons seulement. Le modèle en fait plusieurs : gardés le 1er (« Mmh… ») et le dernier (le souffle). |
| S3 @char_voisin_bavard | ★ Romain `18NUO6C3U1qa5bYQCTq3` | Alexandre `GupDAaofQtpwvAknVJOn` | Jean `Pusu0gPf7gLZlyRLR2qN` | Les 3 justes, durées quasi identiques. |
| S3 @char_voisin_mutique | ★ HenryD `59dhv4BKONM60oDSKECM` | Grand-père `t4fHUMAMZxaaV2inHOnb` ✗ | Nori `pdUsV4Sn8HJ8YdQHuHK0` | « Ah. » répété : 1re occurrence gardée. Grand-père dit « Oh », écarté. |
| S4 @char_amie_resignee | Sabrina `FZo4J4ksP3rihj4k77bi` ✗ | ★ Mathilde `6DxNjjgC78TfjXZkyocP` | Marine `Uzw1MMvdK6ceBzGkH2Lq` | Sabrina dit « je lui ai dit », écartée. Mathilde est coupée en plein « ju ». |
| S4 @char_amie_hugo | Elisa `rPVufKNutioPFV4by3r0` | ★ Aurélie `qaBJ6hBx6hjpiLFDX16U` | Camille `hDH6b8TXNUAEmwSgWIz5` | Elisa : « Décrypte » douteux. |
| S5 @char_passager | ★ Lucas `9tZ0TkblLDiUBWp2EbTv` | Max Doré `Xy5q4w05TJGcKXPWeWoz` | Mehdi `ELBUhw2Z1b7OUu3aGSX5` | Mehdi répète « C'est Djoul » : 1re occurrence gardée. |
| S5 @char_chauffeur | ★ Pierre `tNzBzSLJ9eF9PpvcnIms` | Justin Doré `3BZLNrQEzQVYs6kPOW4S` | Travolta `8ncZuffVKAza1DxrqWsr` | Justin répète « Non merci » : 1re occurrence gardée. |
