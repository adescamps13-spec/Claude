# Maquette 3D de l'appartement (`appartement/`)

Page three.js sans étape de build, publiée comme artefact claude.ai privé. Répondre en français.
Dépôt public : ne jamais y mettre plans, photos, vidéo, devis, noms ni adresse.

## Repères
Unités en cm, x vers la droite du plan, z vers le bas, y vers le haut. Origine : angle intérieur nord-ouest de la cuisine.
`rot` : 0 face au sud (bas du plan), 90 à l'est, 180 au nord, 270 à l'ouest. `x, z` = centre de l'emprise au sol, `e` = hauteur du dessous.

- `js/plan.js` : pièces, murs, ouvertures, points de vue
- `js/donnees.js` : matières de départ, ambiances, équipements posés, points électriques, nuancier
- `js/matieres.js` : textures procédurales à l'échelle réelle ; `js/meubles.js` : formes 3D (`TYPES`)
- `js/scene.js`, `js/lumiere.js` : rendu ; `js/verif.js` : est-ce que ça rentre ; `js/chantier.js` : aide-mémoire
- `js/partage.js` : base partagée ; `js/app.js` : interface ; `js/etat.js` : état, annuler, refaire

## Ajouter une référence partagée par l'utilisateur (sans republier)
Relever les dimensions exactes sur la fiche du fabricant, puis `db_write` sur l'artefact :

- `catalogue/{id}` : `{nom, ref, url, t, L, P, H, e?, m:{emplacement: matière}, o:{}}`. `t` = clé de `TYPES`.
  Forme sur mesure : `t:'mesure'`, `o.parts:[{s:'box|cyl|sph|tube|tour|plaque', m:'corps', p:[x,y,z], l,h,d,r,rot}]`, origine au milieu du dos, au sol.
- `materiaux/{id}` : une matière plus `nom`, `ref`.
  - `{k:'peinture', c:'#rrggbb', f:'mat|satin|brillant'}`
  - `{k:'carreau', style:'zellige|gres|pierre|email', c, c2?, g (joint), w, h, pose:'droit|quinconce|damier|rayures|hexa|batons', f, r, v}`. `v` = nuance entre carreaux (0,05 presque uni). `ox, oz` = départ du calepinage en cm. `pierre` : `c2` = teinte des nuages
  - `{k:'parquet', pose:'anglaise|hongrie|batons', c, w, r}`, `{k:'bois', c}`, `{k:'pierre', style:'marbre|travertin|quartz', c, c2}`, `{k:'terrazzo', c, eclats}`, `{k:'metal', c, poli}`, `{k:'beton', c}`
  - `{k:'photo', url:'/_blob/<id>', w, h}` après `upload_asset` ; `w, h` = surface réelle couverte par la photo
  - `{k:'verre', c, o (opacité)}` pour les meubles transparents. Vasque ronde en verre cannelé : `t:'vasque'`, `o.v:'cannelee'`
- `projet/actuel` : projet en cours, `{etat: JSON en texte, rev, le}`. `etat` = `{amb, mat:{clé: matière}, opts, items:{id: meuble}}`. Pour poser directement un choix : lire, modifier `etat`, mettre un `rev` nouveau et `le` = maintenant en ms.
- `ambiances/{id}` : `{nom, etat, le}`. `chantier/liste` : `{faits:{id:true}}`.

## Contrôle d'un devis
Comparer au récapitulatif de l'onglet Chantier (`recap()` dans `app.js`) : quantités, références, points d'eau et d'électricité, points encore ouverts.

## Vérifier avant de publier
`node --check` sur `js/*.js`, servir le dossier en HTTP, regarder sur ordinateur et à 393 px. L'implantation d'origine doit donner zéro conflit (`note` 2) dans `verif.js`.
Les clés d'état et les ids des équipements ne changent jamais : des projets enregistrés s'y réfèrent.
