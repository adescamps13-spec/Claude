# Voix — Spotify Wrapped « Sorry about that. » · livraison du 06/12/2026

D'après la fiche speech V1.1. Le texte d'Aurélien n'a pas changé : seuls les tags de la fiche ont été ajoutés.

## Outil et réglages

- **Flora**, modèle **Eleven v4** (`t2a-elevenlabs-v4-t2a`), **stabilité 0,75**.
- Voix tirées de la bibliothèque ElevenLabs, toutes étiquetées français de France (parisien ou standard).
- Sortie de Flora : MP3 44,1 kHz à 128 kbps, converti en WAV 44,1 kHz mono. Flora ne propose pas le 192 kbps.
- Coût : 30 générations à 0,048 $, soit **1,44 $**.
- Changement de méthode demandé par Aurélien : pas de pangramme ; 3 voix candidates par personnage, et chacune dit directement les vraies répliques de la scène, en un seul fichier par voix. Chaque fichier est donc à la fois une audition et une prise.
- Contrôle automatique : chaque prise a été transcrite par Gemini (modèle de transcription), puis mesurée par silencedetect. La transcription automatique se trompe parfois (voir « À écouter »). Le choix final se fait à l'oreille.

## Les prises : 3 voix par personnage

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

**Changer une voix :** dans `outils/choix.py`, remplacer le numéro `prise` du personnage, puis lancer `python3 outils/pistes.py`. Les pistes, les MP4 et les timecodes se refont seuls, avec les fenêtres déjà mesurées.

## Les pistes de scène (pré-sélection ★)

Fichiers : `pistes/s[n]_piste.wav` et `pistes/s[n]_piste.mp4` (vidéo noire 1280×720, H.264, AAC, piste posée à zéro, même durée entière). Le détail est dans `pistes/timecodes.json`.

Chaque piste contient 1 s de silence en tête et au moins 1 s en queue, et aucun son autre que les voix. Les silences entre répliques suivent le montage cible, mesurés de la fin d'une voix au début de la suivante : écart de 0,02 s au plus.

### Scène 1 — L'open space · **9 s** (cible 7 s)
| Réplique | Début | Fin |
|---|---|---|
| 1. collegue_homme « Devine mon âge musical ! » | 1,00 | 2,32 |
| 2. collegue « 30 ans ? » | 2,52 | 3,23 |
| 3. collegue_homme « 76 ans ! Mais c'est trop moi quoi ! » | 3,64 | 7,02 |

Le cut vers le plan 2 tombe entre 3,23 et 3,64. La réplique 3 dure 3,4 s contre 2,2 s prévues : c'est le rire qui l'allonge.

### Scène 2 — La chambre · **12 s** (cible 8 s, dépassement annoncé par la fiche)
| Réplique | Début | Fin |
|---|---|---|
| 1. conjointe « Bébé… Tu dors ? » | 1,01 | 2,66 |
| 2. conjoint « Mmh… » | 2,97 | 3,93 |
| 3. conjointe « Je suis dans le top 0,1 % des auditeurs de KAYTRANADA ! » | 4,23 | 9,62 |
| 4. conjoint (souffle) | 10,03 | 10,68 |

### Scène 3 — L'ascenseur · **10 s** (cible 9 s)
| Réplique | Début | Fin |
|---|---|---|
| 1. voisin_bavard « J'ai écouté 64 000 minutes cette année. Ça fait presque 45 jours. » | 1,00 | 5,15 |
| 2. voisin_mutique « Ah. » | 5,76 | 6,33 |
| 3. voisin_bavard « 45 jours entiers, hein. » | 6,93 | 8,43 |

De 8,43 à 10,00 : place pour le ding, posé au montage.

### Scène 4 — Le restaurant · **11 s** (cible 7 s)
| Réplique | Début | Fin |
|---|---|---|
| 0. amie_resignee « …et du coup je lui dis, écoute, si vraiment tu veux qu'on parte en ju— » (**proposition, à valider**) | 1,01 | 5,12 |
| 1. amie_hugo « Ah mais attendez, je vous ai pas montré le message d'HugoDécrypte ?! » | 5,02 | 8,08 |

De 8,08 à 11,00 : plan 2, son du téléphone posé au montage. La réplique 1 chevauche la 0 d'un dixième. silencedetect ne sépare pas deux voix qui se chevauchent : la fin de la 0 et le début de la 1 viennent donc du placement. La réplique proposée dure 4,1 s, contre 1,3 s prévues : la raccourcir ramènerait la scène vers 8 s.

### Scène 5 — Le VTC · **7 s** (cible 7 s)
| Réplique | Début | Fin |
|---|---|---|
| 1. passager « Vous voulez deviner mon artiste préféré de l'année ? » | 1,01 | 3,09 |
| 2. chauffeur « Non merci. » | 3,40 | 4,09 |
| 4. passager « C'est Jul. » | 5,11 | 5,81 |

Le cut tombe entre 3,09 et 3,40. Le silence du script entre 4,09 et 5,11 fait 1,02 s.

## À écouter avant de valider

1. **« d'Hugo Décrypte »** (S4) : la transcription entend « du Godécrypte ». C'est normal en français (« d'Hugo » se dit « du-go »), mais il faut vérifier que « Décrypte » garde bien son « p ».
2. **« Kaïtranada »** chuchoté (S2) : la transcription hésite entre « Kaytranada » et « Kyra Nada ».
3. **« je lui dis »** (S4, Mathilde) : une transcription entend « je lui dis », une autre « je lui ai dit ».
4. **Sons du conjoint** (S2) : vérifier que le 1er son est bien un « Mmh… » bouche fermée, et le dernier un souffle sans syllabe.
5. **Durées** : S1, S2 et S4 dépassent la cible. Consigne de la fiche : on décide au montage, sans compresser la parole ; une accélération de 5 % reste possible.

## Si une regénération est nécessaire

Les répliques très courtes sont souvent répétées par Eleven v4. On garde la 1re occurrence, ce qui ne coûte rien. Pour la conjointe, si Paula M ne convient pas : regénérer Léa ou Lisa avec un premier tag plus court sur la réplique 3 (`[whispering, bursting with excitement]`), car « she can barely hold in » a été dit à voix haute. Chaque prise coûte 0,048 $ sur Flora.
