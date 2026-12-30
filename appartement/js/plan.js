// Géométrie de l'appartement, relevée sur les plans d'architecte (état projeté).
// Unités : centimètres. X vers la droite du plan, Z vers le bas du plan, Y vers le haut.
// Origine : angle nord-ouest intérieur de la cuisine.

export const HP = 268;                 // hauteur sous plafond courante
export const NORD_PLAN = 25;           // cap (en degrés) de la direction « haut du plan »

// Pièces : polygones intérieurs. h = hauteur sous plafond.
export const PIECES = {
  sejour:   { nom: 'Séjour', surface: 26.99, h: 268, corniche: 1, plinthe: 11,
    poly: [[397.5, -358], [846.5, -358], [846.5, 243], [397.5, 243]] },
  chambre1: { nom: 'Chambre 1', surface: 12.49, h: 268, corniche: 1, plinthe: 11,
    poly: [[78, -358], [367, -358], [367, -15], [0, -15], [0, -239.6]] },
  chambre2: { nom: 'Chambre 2', surface: 12.18, h: 268, corniche: 1, plinthe: 11,
    poly: [[-265.5, 128.7], [8.2, 128.7], [8.2, 437], [119, 437], [119, 528], [-265.5, 528]] },
  cuisine:  { nom: 'Cuisine', surface: 6.44, h: 253, plinthe: 8,
    poly: [[0, 0], [271, 0], [271, 249], [15, 249], [15, 149], [35, 149], [35, 112], [0, 112]] },
  sdb:      { nom: 'Salle de bain', surface: 4.12, h: 258,
    // les murs nord et sud sont coupés à x=144 : zone humide carrelée / zone sèche
    poly: [[45, 256], [144, 256], [263, 256], [263, 430], [144, 430], [27, 430], [27, 271], [45, 271]] },
  wc:       { nom: 'Toilettes', surface: 2.37, h: 268, plinthe: 8,
    poly: [[-43.8, 564.4], [118.8, 564.4], [118.8, 687], [-43.8, 687]] },
  entree:   { nom: 'Entrée', surface: 10.32, h: 268, plinthe: 11,
    poly: [[271, 0], [367, 0], [367, 687], [126, 687], [126, 437], [271, 437], [271, 249]] },
};

// Noms lisibles des murs (index de l'arête dans le polygone)
export const NOMS_MURS = {
  sejour: ['Mur cheminée', 'Mur fenêtres', 'Mur du fond', 'Mur entrée'],
  chambre1: ['Mur du fond', 'Mur séjour', 'Mur cuisine', 'Mur fenêtre', 'Pan coupé'],
  chambre2: ['Mur fenêtre', 'Mur salle de bain', 'Retour salle de bain', 'Mur porte', 'Mur WC', 'Mur du fond'],
  cuisine: ['Mur évier', 'Ouverture entrée', 'Mur cuisson', 'Fond frigo', 'Retour poteau', 'Poteau', 'Retour poteau', 'Mur fenêtre'],
  sdb: ['Mur douche (nord)', 'Mur sèche-serviettes', 'Mur porte', 'Mur miroir', 'Mur baignoire', 'Mur robinetterie', 'Gaine', 'Gaine'],
  wc: ['Mur placard', 'Mur porte', 'Mur lave-mains', 'Mur du fond'],
  entree: ['Mur chambre 1', 'Mur séjour', "Mur porte d'entrée", 'Mur portes WC / chambre 2', 'Mur salle de bain (retour)', 'Mur salle de bain', 'Ouverture cuisine'],
};

// Percements. r = emprise au sol [x0,z0,x1,z1] dans l'épaisseur du mur.
// Les pièces qui touchent l'emprise sont percées automatiquement.
export const OUVERTURES = [
  { id: 'baie-sejour', type: 'baie', nom: 'Passage séjour', r: [367, 22, 397.5, 163], y: [0, 209] },
  { id: 'libre-cuisine', type: 'libre', nom: 'Cuisine ouverte', r: [271, 0, 271, 249], y: [0, 253] },
  { id: 'p-ch1', type: 'porte', nom: 'Porte chambre 1', r: [278, -15, 356, 0], y: [0, 209], gond: [280, 0], vers: [0, 1], libre: [1, 0] },
  { id: 'p-ch2', type: 'porte', nom: 'Porte chambre 2', r: [119, 449, 126, 519], y: [0, 209], gond: [119, 517], vers: [-1, 0], libre: [0, -1] },
  { id: 'p-wc', type: 'porte', nom: 'Porte WC', r: [118.8, 567, 126, 634], y: [0, 209], gond: [119, 569], vers: [-1, 0], libre: [0, 1] },
  { id: 'p-sdb', type: 'porte', nom: 'Porte salle de bain', r: [263, 265, 271, 335], y: [0, 209], gond: [271, 267], vers: [1, 0], libre: [0, 1] },
  { id: 'p-entree', type: 'entree', nom: "Porte d'entrée", r: [195, 687, 336, 717], y: [0, 225] },
  { id: 'f-sej-n', type: 'pf', nom: 'Porte-fenêtre nord', r: [846.5, -245, 876.5, -129], y: [0, 232], ext: [1, 0] },
  { id: 'f-sej-s', type: 'pf', nom: 'Porte-fenêtre sud', r: [846.5, 71, 876.5, 187], y: [0, 232], ext: [1, 0] },
  { id: 'f-ch1', type: 'fenetre', nom: 'Fenêtre chambre 1', r: [-30, -210, 0, -94], y: [62, 228], ext: [-1, 0], garde: 1 },
  { id: 'f-cuisine', type: 'fenetre', nom: 'Fenêtre cuisine', r: [-30, 7, 0, 95], y: [110, 200], ext: [-1, 0] },
  { id: 'f-ch2', type: 'fenetre', nom: 'Fenêtre chambre 2', r: [-257.5, 98.7, -141.5, 128.7], y: [62, 228], ext: [0, -1], garde: 1 },
  { id: 'f-wc-a', type: 'embrasure', nom: 'Fenêtre WC', r: [-74, 664, -43.8, 687], y: [165, 232] },
  { id: 'f-wc-b', type: 'embrasure', nom: 'Fenêtre WC', r: [-43.8, 687, -22.7, 717], y: [165, 232] },
];

// Murs pleins : servent au poché (dessus noir), aux ombres, aux collisions et au calcul de lumière.
const H = [0, HP];
const linteau = (o) => ({ r: o.r, y: [o.y[1], HP] });
const allege = (o) => ({ r: o.r, y: [0, o.y[0]] });
const O = Object.fromEntries(OUVERTURES.map((o) => [o.id, o]));
const R = (x0, z0, x1, z1, y = H) => ({ r: [x0, z0, x1, z1], y });
const Q = (poly, y = H) => ({ poly, y });

export const MURS = [
  // enveloppe nord + pan coupé
  Q([[62.5, -388], [876.5, -388], [876.5, -358], [78, -358]]),
  Q([[-30, -249], [62.5, -388], [78, -358], [0, -239.6]]),
  // façade cour (chambre 1, cuisine)
  Q([[-30, -249], [0, -239.6], [0, -210], [-30, -210]]),
  R(-30, -94, 0, 7), R(-30, 95, 0, 112), linteau(O['f-ch1']), allege(O['f-ch1']),
  linteau(O['f-cuisine']), allege(O['f-cuisine']),
  // chambre 2
  R(-295.5, 98.7, -257.5, 128.7), R(-141.5, 98.7, 0, 128.7), linteau(O['f-ch2']), allege(O['f-ch2']),
  R(-295.5, 128.7, -265.5, 558), R(-265.5, 528, -44, 558), R(-44, 528, 119, 535),
  // poteau + cloison chambre 2 / cuisine
  R(0, 112, 35, 149), R(8.2, 128.7, 15, 249), R(0, 112, 8.2, 128.7),
  // salle de bain
  R(8.2, 249, 27, 437), R(27, 249, 271, 256), R(27, 430, 271, 437), R(27, 256, 45, 271),
  R(263, 256, 271, 265), R(263, 335, 271, 430), linteau(O['p-sdb']),
  // cloison chambre 2 / wc / entrée
  R(119, 437, 126, 449), R(119, 519, 126, 567), R(119, 634, 126, 687), linteau(O['p-ch2']), linteau(O['p-wc']),
  // wc : gaine, placard existant, murs extérieurs, embrasure biaise
  R(-44, 535, 119, 564.4),
  R(-74, 558, -43.8, 664),
  Q([[-74, 664], [-43.8, 664], [-63, 711], [-63, 717], [-74, 717]]),
  Q([[-43.8, 664], [-43.8, 687], [-22.7, 687], [-35, 717], [-63, 717], [-63, 711]], [232, HP]),
  Q([[-43.8, 664], [-43.8, 687], [-22.7, 687], [-35, 717], [-63, 717], [-63, 711]], [0, 165]),
  Q([[-22.7, 687], [195, 687], [195, 717], [-35, 717]]),
  R(336, 687, 397.5, 717), linteau(O['p-entree']),
  // refend entrée / séjour
  R(367, -358, 397.5, 22), R(367, 163, 397.5, 687), linteau(O['baie-sejour']),
  // séjour
  R(397.5, 243, 876.5, 273),
  R(846.5, -358, 876.5, -245), R(846.5, -129, 876.5, 71), R(846.5, 187, 876.5, 243),
  linteau(O['f-sej-n']), linteau(O['f-sej-s']),
  // cloison chambre 1 / cuisine
  R(0, -15, 278, 0), R(356, -15, 367, 0), linteau(O['p-ch1']),
];

export const BALCON = { r: [876.5, -388, 987, 273] };

// Points d'éclairage (servent au calcul de lumière « lampes allumées »)
export const LAMPES = [
  { p: [241, 165, 74], f: 0.9 }, { p: [110, 246, 85], f: 0.55 }, { p: [110, 246, 170], f: 0.55 }, { p: [195, 246, 170], f: 0.55 },
  { p: [205, 250, 300], f: 0.8 }, { p: [85, 226, 400], f: 0.5 }, { p: [205, 226, 405], f: 0.6 },
  { p: [40, 255, 625], f: 0.9 },
  { p: [319, 255, 210], f: 0.9 }, { p: [265, 255, 560], f: 0.9 },
  { p: [622, 215, -190], f: 1.7 }, { p: [622, 245, 130], f: 1.4 },
  { p: [200, 230, -180], f: 1.7 }, { p: [-130, 230, 330], f: 1.7 },
];

// Points de vue proposés : œil (x,z) et point regardé (x,y,z)
export const VUES = {
  cuisine: { oeil: [390, 130, 150], vers: [115, 104, 112], dir: [1, 0.85, 0.12] },
  sdb: { oeil: [258, 300, 150], vers: [60, 95, 385], dir: [0.75, 1, -0.42] },
  wc: { oeil: [112, 600, 150], vers: [-30, 80, 645], dir: [0.8, 1, -0.5] },
  sejour: { oeil: [440, 200, 155], vers: [690, 115, -340], centre: [622, -58] },
  chambre1: { oeil: [330, -50, 155], vers: [20, 100, -270], centre: [185, -186] },
  chambre2: { oeil: [-15, 505, 155], vers: [-215, 105, 130], centre: [-110, 330] },
  entree: { oeil: [335, 660, 158], vers: [300, 110, 60], centre: [270, 380] },
};

// ---- outils géométriques ----
export const aire = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
export function dansPoly(x, z, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, zi] = p[i], [xj, zj] = p[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
export const pieceDe = (x, z) => Object.keys(PIECES).find((k) => dansPoly(x, z, PIECES[k].poly));
export const polyDe = (m) => m.poly || [[m.r[0], m.r[1]], [m.r[2], m.r[1]], [m.r[2], m.r[3]], [m.r[0], m.r[3]]];

// Percements d'une arête : [{a,b,y0,y1,o}] avec a,b en cm le long de l'arête
export function percements(A, B) {
  const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz), res = [];
  if (Math.abs(dx) > 0.01 && Math.abs(dz) > 0.01) return res;
  const horiz = Math.abs(dz) < 0.01;
  for (const o of OUVERTURES) {
    const [x0, z0, x1, z1] = o.r;
    const c = horiz ? A[1] : A[0], lo = horiz ? z0 : x0, hi = horiz ? z1 : x1;
    if (c < lo - 1 || c > hi + 1 || (Math.abs(c - lo) > 1 && Math.abs(c - hi) > 1)) continue;
    const s = horiz ? Math.sign(dx) : Math.sign(dz), o0 = horiz ? A[0] : A[1];
    let a = ((horiz ? x0 : z0) - o0) * s, b = ((horiz ? x1 : z1) - o0) * s;
    if (a > b) [a, b] = [b, a];
    a = Math.max(0, a); b = Math.min(L, b);
    if (b - a > 2) res.push({ a, b, y0: o.y[0], y1: o.y[1], o });
  }
  return res.sort((p, q) => p.a - q.a);
}
