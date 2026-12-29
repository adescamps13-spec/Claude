# Maquette WC 3D

Maquette three.js du WC (2,37 m², HP 2,68 m) d'après le plan coté.

- `piece.js` : géométrie en mètres, cotes regroupées dans `D`
- `materiaux.js` : bibliothèque `BIBLIO`, calepinage et textures à l'échelle réelle
- `app.js` : lumière, points de vue, rendu réaliste, panneau
- `materiaux/` : photos des matériaux

Ajouter un matériau : déposer l'image dans `materiaux/`, puis ajouter une ligne à `BIBLIO`
(`image`, `iw` = largeur réelle couverte en cm, `pose`, `tw`/`th` = format du carreau en cm, `joint` en mm, `ru` = rugosité).

Lancer en local : `python3 -m http.server` dans ce dossier, puis ouvrir http://localhost:8000.

## Matériaux retenus

- WC : Geberit G600 Pure Mat, cuvette 36 × 53 cm, plaque à deux touches rondes
- Sol : grès effet pierre beige Master 60,5 × 121 cm ; texture étendue à partir de la photo
- Coffrage : Artens Bricklane beige 7,4 × 30,1 cm, bâton rompu à 45°, joint 3 mm ; planche en chêne
- Murs, plafond, tuyaux : V33 Ocre rouge velours, teinte estimée sur photo (#a66e5d)
- Placard et porte : blanc

Le bâti du G600 est donné pour 112 à 132 cm de haut ; le plan prévoit 110 cm.

## Cotes à vérifier

Estimé d'après photos, à mesurer : allège (154 cm) et linteau (230 cm) de la fenêtre, hauteur du placard (210 cm),
hauteur de porte (204 cm). Hauteur du lave-mains (85 cm) et de l'assise (43 cm) : valeurs usuelles.
