// Données du projet : équipements posés par défaut, matières, ambiances, nuancier.
const p = (c, f, nom) => ({ k: 'peinture', c, ...(f && { f }), ...(nom && { nom }) });
const zel = (c, w = 10, h = 10, x = {}) => ({ k: 'carreau', style: 'zellige', c, w, h, pose: 'droit', ...x });
const damier = (c, c2, w = 15, x = {}) => ({ k: 'carreau', style: 'gres', c, c2, w, h: w, pose: 'damier', g: '#cfc4b2', f: 'satin', ...x });

// ---------------- matières de départ (cuisine façon image d'inspiration) ----------------
const parquet = { k: 'parquet', pose: 'anglaise', c: '#9d7249', w: 7 };
export const BASE = {
  'sol.sejour': { k: 'parquet', pose: 'hongrie', c: '#9d7249', w: 8, r: 90 }, 'sol.chambre1': parquet, 'sol.chambre2': parquet, 'sol.entree': { ...parquet, r: 90 },
  'sol.cuisine': damier('#b9613f', '#ecdcc0'), 'sol.sdb': damier('#7d1f1c', '#ecdfc8', 10), 'sol.wc': damier('#b9613f', '#ecdcc0', 10),
  'sol.balcon': { k: 'beton', c: '#a9a69f' },
  'mur.sejour': p('#f3eee4'), 'mur.chambre1': p('#f3eee4'), 'mur.chambre2': p('#f3eee4'), 'mur.entree': p('#f3eee4'), 'mur.entree.2': p('#b08280'), 'mur.cuisine': p('#f1eadc'), 'mur.sdb': p('#7a1613', 'satin'), 'mur.wc': p('#f1eadc'),
  'plafond.sejour': p('#faf8f3'), 'plafond.chambre1': p('#faf8f3'), 'plafond.chambre2': p('#faf8f3'), 'plafond.entree': p('#faf8f3'), 'plafond.cuisine': p('#faf6ee'), 'plafond.sdb': p('#faf6ee'), 'plafond.wc': p('#faf8f3'),
  boiseries: p('#f7f4ec', 'satin'), portes: p('#f7f4ec', 'satin'), fenetres: p('#f4f2ec', 'satin'),
  'cuisine.bas': { k: 'bois', c: '#70503a' }, 'cuisine.haut': p('#eadfc8', 'satin'), 'cuisine.colonne': { k: 'bois', c: '#70503a' }, 'cuisine.plan': { k: 'metal', c: '#cfccc6' }, 'cuisine.credence': { k: 'metal', c: '#c9c6c0' },
  'cuisine.bar': zel('#8e1b16', 13, 13, { g: '#c98f80' }), 'cuisine.poignees': { k: 'metal', c: '#c9a45c' }, 'cuisine.niche': zel('#e9dfc8', 5, 15), 'cuisine.electro': { k: 'metal', c: '#c4c1bb' }, 'cuisine.robinet': { k: 'metal', c: '#d4d2ce', poli: 1 }, 'cuisine.suspension': p('#e2641f', 'satin'),
  'sdb.carreau': zel('#e6dcc4', 5, 15, { g: '#d9cfba' }), 'sdb.podium': zel('#e6dcc4', 5, 15, { g: '#d9cfba' }), 'sdb.meuble': { k: 'bois', c: '#7a573d' }, 'sdb.plan': { k: 'pierre', c: '#efe6d9', c2: '#cdb9a2', style: 'quartz' }, 'sdb.robinet': { k: 'metal', c: '#d4d2ce', poli: 1 }, 'sdb.profil': { k: 'metal', c: '#8d8a85' }, 'sdb.seche': p('#f4f2ec', 'satin'), 'sdb.globes': p('#7a1613', 'satin'),
  'wc.bati': zel('#e9dfc8', 10, 10), 'wc.tablette': { k: 'bois', c: '#7a573d' }, 'entree.placards': p('#f3e7cf', 'satin'),
};
// Surfaces qui partagent une matière commune
export const GROUPE = { 'mur.sdb.0': 'sdb.carreau', 'mur.sdb.4': 'sdb.carreau', 'mur.sdb.5': 'sdb.carreau', 'mur.sdb.6': 'sdb.carreau', 'mur.sdb.7': 'sdb.carreau' };
export const NOM_GROUPE = {
  'cuisine.bas': 'Meubles bas', 'cuisine.haut': 'Meubles hauts', 'cuisine.colonne': 'Colonnes', 'cuisine.plan': 'Plan de travail', 'cuisine.credence': 'Crédence', 'cuisine.bar': 'Habillage du bar', 'cuisine.poignees': 'Poignées', 'cuisine.niche': 'Niche', 'cuisine.electro': 'Électroménager', 'cuisine.robinet': 'Robinetterie cuisine', 'cuisine.suspension': 'Suspension',
  'sdb.carreau': 'Carrelage douche et bain', 'sdb.podium': 'Podium douche', 'sdb.meuble': 'Meuble vasque', 'sdb.plan': 'Plan vasque', 'sdb.robinet': 'Robinetterie', 'sdb.profil': 'Profilés de paroi', 'sdb.seche': 'Sèche-serviettes', 'sdb.globes': 'Appliques', 'wc.bati': 'Coffrage WC', 'wc.tablette': 'Tablette WC', 'entree.placards': "Placards d'entrée", boiseries: 'Plinthes et moulures', portes: 'Portes', fenetres: 'Fenêtres',
};
export const AMBIANCES = [
  { id: 'inspi', nom: 'Bar rouge', note: "L'image d'inspiration : zellige rouge, damier, noyer, inox", mat: {} },
  { id: 'archi', nom: 'Esquisse archi', note: 'Les matières des coupes : noyer, crème, bejmat clair', mat: { 'cuisine.bar': { k: 'bois', c: '#8a6244' }, 'cuisine.bas': { k: 'bois', c: '#8a6244' }, 'cuisine.colonne': { k: 'bois', c: '#8a6244' }, 'cuisine.haut': p('#fdf0dc', 'satin'), 'cuisine.plan': { k: 'pierre', c: '#f0e4da', c2: '#d8c2b0', style: 'quartz' }, 'cuisine.credence': zel('#e6dfc9', 5, 15), 'sol.cuisine': { k: 'carreau', style: 'gres', c: '#d9d0bf', w: 60, h: 60, pose: 'droit', g: '#bfb5a4', f: 'mat' }, 'sol.sdb': { k: 'carreau', style: 'gres', c: '#d9d0bf', w: 30, h: 30, pose: 'droit', g: '#bfb5a4', f: 'mat' }, 'sol.wc': { k: 'carreau', style: 'gres', c: '#d9d0bf', w: 30, h: 30, pose: 'droit', g: '#bfb5a4', f: 'mat' } } },
  { id: 'sauge', nom: 'Sauge et chêne', note: 'Chêne clair, zellige vert, terrazzo', mat: { 'cuisine.bas': p('#8f9c82', 'satin'), 'cuisine.colonne': { k: 'bois', c: '#bf9b6d' }, 'cuisine.haut': { k: 'bois', c: '#bf9b6d' }, 'cuisine.bar': zel('#6f8168', 10, 10, { g: '#d8d6c8' }), 'cuisine.plan': { k: 'pierre', c: '#f2efe8', c2: '#c9c4b9', style: 'quartz' }, 'cuisine.credence': zel('#f0eadc', 10, 10), 'sol.cuisine': { k: 'terrazzo', c: '#ebe5d8', eclats: ['#8f9c82', '#c98d62', '#b9b3a5', '#5f6b57'] }, 'cuisine.suspension': p('#f1ede2', 'satin'), 'sdb.carreau': zel('#dfe3d3', 10, 10), 'sdb.podium': zel('#dfe3d3', 5, 15), 'mur.sdb': p('#7f8f78', 'satin'), 'sdb.globes': p('#7f8f78', 'satin'), 'sdb.meuble': { k: 'bois', c: '#bf9b6d' }, 'sol.sdb': { k: 'terrazzo', c: '#ebe5d8', eclats: ['#8f9c82', '#c98d62', '#b9b3a5', '#5f6b57'] }, 'sol.wc': { k: 'terrazzo', c: '#ebe5d8', eclats: ['#8f9c82', '#c98d62', '#b9b3a5', '#5f6b57'] }, 'mur.wc': p('#b9c2ad'), 'mur.entree.2': p('#b9c2ad'), 'wc.tablette': { k: 'bois', c: '#bf9b6d' } } },
  { id: 'bleu', nom: 'Bleu nuit', note: 'Bleu profond, laiton, marbre', mat: { 'cuisine.bas': p('#24344a', 'satin'), 'cuisine.colonne': p('#24344a', 'satin'), 'cuisine.haut': p('#f0ebe0', 'satin'), 'cuisine.bar': zel('#23405f', 6.5, 20, { g: '#c9c6bc' }), 'cuisine.plan': { k: 'pierre', c: '#efece6', c2: '#8f8d8a' }, 'cuisine.credence': { k: 'pierre', c: '#efece6', c2: '#8f8d8a' }, 'sol.cuisine': damier('#2b3440', '#e9e4d8', 20), 'cuisine.suspension': { k: 'metal', c: '#c9a45c' }, 'cuisine.robinet': { k: 'metal', c: '#c9a45c' }, 'sdb.robinet': { k: 'metal', c: '#c9a45c' }, 'sdb.profil': { k: 'metal', c: '#c9a45c' }, 'mur.sdb': p('#24344a', 'satin'), 'sdb.globes': { k: 'metal', c: '#c9a45c' }, 'sdb.carreau': zel('#f0ece2', 10, 10), 'sdb.podium': zel('#f0ece2', 10, 10), 'sol.sdb': damier('#2b3440', '#e9e4d8', 10), 'sol.wc': damier('#2b3440', '#e9e4d8', 10), 'mur.wc': p('#24344a'), 'mur.entree.2': p('#24344a') } },
  { id: 'ocre', nom: 'Terre et ocre', note: 'Tomettes, chaux ocre, chêne fumé', mat: { 'cuisine.bas': p('#c98a52', 'satin'), 'cuisine.colonne': { k: 'bois', c: '#4f3422' }, 'cuisine.haut': p('#f1e3cb', 'satin'), 'cuisine.bar': zel('#d08a3c', 10, 10, { g: '#efe0c6' }), 'cuisine.plan': { k: 'bois', c: '#8a5a35' }, 'cuisine.credence': zel('#f0e2c8', 10, 10), 'sol.cuisine': { k: 'carreau', pose: 'hexa', style: 'gres', c: '#a8523a', c2: '#96442f', w: 16, h: 16, g: '#8c5a45', f: 'satin' }, 'sol.wc': { k: 'carreau', pose: 'hexa', style: 'gres', c: '#a8523a', c2: '#96442f', w: 16, h: 16, g: '#8c5a45', f: 'satin' }, 'sol.sdb': { k: 'carreau', pose: 'hexa', style: 'gres', c: '#a8523a', c2: '#96442f', w: 16, h: 16, g: '#8c5a45', f: 'satin' }, 'mur.sdb': p('#c98a52'), 'sdb.globes': p('#c98a52', 'satin'), 'sdb.carreau': zel('#f0e2c8', 10, 10), 'sdb.podium': zel('#f0e2c8', 10, 10), 'mur.cuisine': p('#f2e4cc'), 'mur.entree.2': p('#c98a52'), 'cuisine.suspension': p('#f3ead8', 'satin') } },
];
export const OPTIONS = { bar: 'carre', poignee: 'gorge', placards: false, elec: false, existant: true, moulures: true, 'f:p-ch1': true, heure: 10.5, saison: 'mi', lampes: true };

// ---------------- équipements posés ----------------
// (x, z) : point au dos du meuble, contre le mur ; rot : 0 face au sud, 90 face à l'est, 180 face au nord, 270 face à l'ouest
const pose = (id, t, nom, x, z, rot, L, P, H, e, plus = {}) => { const a = (rot * Math.PI) / 180; return { id, t, nom, x: +(x + Math.sin(a) * P / 2).toFixed(2), z: +(z + Math.cos(a) * P / 2).toFixed(2), rot, L, P, H, e, fixe: true, ...plus }; };
const bas = { facade: 'cuisine.bas', caisson: 'cuisine.bas', poignee: 'cuisine.poignees' }, haut = { facade: 'cuisine.haut', poignee: 'cuisine.poignees' }, col = { facade: 'cuisine.colonne', poignee: 'cuisine.poignees' };
const planN = [[0, 0], [271, 0], [271, 114], [211, 114], [211, 60], [31, 60], [31, 112], [0, 112]].map(([x, z]) => [x - 135.5, z]);
export const MEUBLES = [
  // mur évier (nord) + retour sous fenêtre
  pose('k-retour', 'bas', 'Retour sous fenêtre', 0, 85, 90, 53.5, 30, 86, 0, { p: 'cuisine', s: bas }),
  pose('k-evier-m', 'bas', 'Meuble sous évier', 61, 0, 0, 60, 58, 86, 0, { p: 'cuisine', s: bas, o: { v: 'evier' } }),
  pose('k-lv', 'bas', 'Lave-vaisselle intégré', 121, 0, 0, 60, 58, 86, 0, { p: 'cuisine', s: bas }),
  pose('k-tiroirs', 'bas', 'Tiroirs évier', 181, 0, 0, 60, 58, 86, 0, { p: 'cuisine', s: bas, o: { v: 'tiroirs3' } }),
  pose('k-bar', 'bar', 'Bloc bar', 271, 55, 270, 110, 60, 86, 0, { p: 'cuisine', s: { habillage: 'cuisine.bar', ...bas } }),
  pose('k-plan-n', 'plan', 'Plan évier + bar', 135.5, 0, 0, 271, 114, 4, 86, { p: 'cuisine', s: { plan: 'cuisine.plan' }, o: { poly: planN, rond: [75.5, 135.5, 0, 114], trouDe: 'k-evier' } }),
  pose('k-evier', 'evier', 'Évier', 58, 13, 0, 40, 40, 18, 72, { p: 'cuisine', s: { cuve: 'cuisine.electro', robinet: 'cuisine.robinet' }, o: { rx: 0 } }),
  pose('k-colonne-bar', 'colonne', 'Placard haut du bar', 241, 0, 0, 60, 37, 150, 90, { p: 'cuisine', s: col, o: { n: 2, pose: 1 } }),
  pose('k-haut-n', 'haut', 'Meuble haut évier', 171, 0, 0, 80, 35, 90, 150, { p: 'cuisine', s: haut, o: { n: 2 } }),
  pose('k-niche', 'niche', 'Niche murale', 35.5, -10, 0, 52, 10, 71, 129, { p: 'cuisine', s: { fond: 'cuisine.niche', etagere: 'cuisine.colonne' } }),
  pose('k-cred-n', 'panneau', 'Crédence évier', 105.5, 0, 0, 211, 1, 15, 90, { p: 'cuisine', s: { carreau: 'cuisine.credence' } }),
  pose('k-cred-o', 'panneau', 'Crédence fenêtre', 0, 56, 90, 112, 1, 15, 90, { p: 'cuisine', s: { carreau: 'cuisine.credence' } }),
  pose('k-globe', 'applique', 'Applique évier', 35, 0, 0, 16, 18, 16, 210, { p: 'cuisine', s: { corps: 'cuisine.poignees' } }),
  // mur cuisson (sud)
  pose('k-cave', 'cave', 'Casier à bouteilles', 25, 249, 180, 20, 60, 253, 0, { p: 'cuisine', s: { facade: 'cuisine.colonne' } }),
  pose('k-frigo', 'colonne', 'Frigo-congélateur intégré', 65, 249, 180, 60, 60, 253, 0, { p: 'cuisine', s: col, o: { rangs: [103, 140] } }),
  pose('k-tiroirs-g', 'bas', 'Tiroirs cuisson (côté frigo)', 125, 249, 180, 60, 58, 86, 0, { p: 'cuisine', s: bas, o: { v: 'tiroirs4' } }),
  pose('k-piano', 'piano', 'Cuisinière', 185, 249, 180, 60, 60, 91, 0, { p: 'cuisine', s: { corps: 'cuisine.electro' }, m: { poignee: { k: 'metal', c: '#8f8c87' } } }),
  pose('k-tiroirs-d', 'bas', 'Tiroirs cuisson (côté entrée)', 243, 249, 180, 56, 58, 86, 0, { p: 'cuisine', s: bas, o: { v: 'tiroirs4' } }),
  pose('k-plan-g', 'plan', 'Plan (côté frigo)', 125, 249, 180, 60, 60, 4, 86, { p: 'cuisine', s: { plan: 'cuisine.plan' } }),
  pose('k-plan-d', 'plan', 'Plan (côté entrée)', 243, 249, 180, 56, 60, 4, 86, { p: 'cuisine', s: { plan: 'cuisine.plan' } }),
  pose('k-cred-s', 'panneau', 'Crédence cuisson', 183, 249, 180, 176, 1, 60, 90, { p: 'cuisine', s: { carreau: 'cuisine.credence' } }),
  pose('k-haut-s', 'haut', 'Meubles hauts et hotte', 183, 249, 180, 176, 37, 103, 150, { p: 'cuisine', s: { ...haut, caisson: 'cuisine.haut' }, o: { n: 6, hotte: [-2, 60] } }),
  pose('k-suspension', 'suspension', 'Suspension du bar', 241, 49, 0, 50, 50, 90, 163, { p: 'cuisine', s: { corps: 'cuisine.suspension' } }),
  ...[[110, 85], [110, 170], [195, 170]].map(([x, z], i) => pose('k-spot-' + i, 'spot', 'Spot', x, z, 0, 8, 8, 1, 252, { p: 'cuisine', nosel: 1 })),
  // salle de bain
  pose('s-podium', 'dalle', 'Podium douche', 85.5, 256, 0, 117, 174, 15, 0, { p: 'sdb', s: { sol: 'sdb.podium', nez: 'sdb.podium' }, o: { coin: [18, 15] } }),
  pose('s-caniveau', 'caniveau', 'Caniveau de douche', 30, 313.5, 90, 84, 13.5, 0.4, 15, { p: 'sdb', s: { corps: 'sdb.robinet' } }),
  pose('s-douche', 'douche', 'Colonne de douche', 27, 312, 90, 28, 45, 125, 112, { p: 'sdb', s: { robinet: 'sdb.robinet' } }),
  pose('s-bain', 'baignoire', 'Baignoire 112 × 72', 83, 430, 180, 112, 72, 55, 15, { p: 'sdb', s: { tablier: 'sdb.carreau' } }),
  pose('s-bain-rob', 'mitigeurbain', 'Robinet de bain', 27, 394, 90, 18, 20, 14, 82, { p: 'sdb', s: { robinet: 'sdb.robinet' } }),
  pose('s-muret', 'muret', 'Muret + vitrage', 139, 394, 90, 72, 5, 220, 15, { p: 'sdb', s: { carreau: 'sdb.carreau', profil: 'sdb.profil' }, o: { m: 90 } }),
  pose('s-paroi', 'paroi', 'Porte de douche', 142.5, 307, 90, 102, 2, 220, 15, { p: 'sdb', s: { profil: 'sdb.profil' }, o: { porte: 1 } }),
  pose('s-vasque-m', 'suspendu', 'Meuble vasque', 174, 430, 180, 60, 58, 51, 35, { p: 'sdb', s: { facade: 'sdb.meuble', poignee: 'cuisine.poignees' } }),
  pose('s-ll', 'bas', 'Lave-linge caché', 234, 430, 180, 58, 58, 86, 0, { p: 'sdb', s: { facade: 'sdb.meuble', poignee: 'cuisine.poignees' } }),
  pose('s-plan', 'plan', 'Plan vasque', 203.5, 430, 180, 119, 60, 4, 86, { p: 'sdb', s: { plan: 'sdb.plan' }, o: { trouDe: 's-vasque' } }),
  pose('s-vasque', 'evier', 'Vasque', 174, 417, 180, 44, 36, 14, 76, { p: 'sdb', s: { robinet: 'sdb.robinet' }, m: { cuve: p('#f6f5f1', 'brillant') }, o: { rh: 20 } }),
  pose('s-cred', 'panneau', 'Crédence vasque', 203.5, 430, 180, 119, 1, 15, 90, { p: 'sdb', s: { carreau: 'sdb.carreau' } }),
  pose('s-miroir', 'miroir', 'Miroir', 203.5, 430, 180, 119, 3, 104, 105, { p: 'sdb', s: { cadre: 'sdb.profil' } }),
  pose('s-globe-1', 'applique', 'Applique miroir', 205, 430, 180, 16, 18, 16, 222, { p: 'sdb', s: { corps: 'sdb.globes' } }),
  pose('s-globe-2', 'applique', 'Applique bain', 83, 430, 180, 16, 18, 16, 222, { p: 'sdb', s: { corps: 'sdb.globes' } }),
  pose('s-seche', 'seche', 'Sèche-serviettes', 204, 256, 0, 60, 9, 100, 70, { p: 'sdb', s: { corps: 'sdb.seche' } }),
  // toilettes
  pose('w-bati', 'bati', 'Coffrage bâti-support', -43.8, 625.7, 90, 122.6, 25, 110, 0, { p: 'wc', s: { habillage: 'wc.bati', tablette: 'wc.tablette' } }),
  pose('w-tuyau', 'tuyau', 'Colonne technique', -43, 605, 90, 20, 20, 158, 110, { p: 'wc', m: { corps: p('#efe9dc', 'satin') } }),
  pose('w-wc', 'wc', 'WC suspendu', -18.8, 644, 90, 36, 54, 40, 0, { p: 'wc' }),
  pose('w-lm', 'lavemains', 'Lave-mains', 93, 687, 180, 50, 25, 14, 76, { p: 'wc', s: { robinet: 'sdb.robinet' } }),
  pose('w-placard', 'placardcoul', 'Placard existant', 58, 564.4, 0, 119, 4, 209, 0, { p: 'wc', m: { facade: p('#f3e7cf', 'satin') } }),
  pose('w-douchette', 'douchette', 'Douchette WC', 2, 687, 180, 12, 9, 70, 32, { p: 'wc', s: { robinet: 'sdb.robinet' } }),
  // existant conservé
  pose('x-cheminee', 'cheminee', 'Cheminée en marbre', 622, -358, 0, 128, 32, 108, 0, { p: 'sejour', opt: 'existant' }),
  pose('x-rad-ch1', 'radiateur', 'Radiateur', 1, -152, 90, 96, 18, 50, 0, { p: 'chambre1', opt: 'existant', s: { corps: 'fenetres' } }),
  pose('x-rad-ch2', 'radiateur', 'Radiateur', -199.5, 129.7, 0, 96, 18, 50, 0, { p: 'chambre2', opt: 'existant', s: { corps: 'fenetres' } }),
  pose('x-rad-s1', 'radiateur', 'Radiateur', 845.5, 215, 270, 36, 18, 95, 0, { p: 'sejour', opt: 'existant', s: { corps: 'fenetres' } }),
  pose('x-rad-s2', 'radiateur', 'Radiateur', 845.5, -300, 270, 48, 18, 70, 0, { p: 'sejour', opt: 'existant', s: { corps: 'fenetres' } }),
  // placards d'entrée du projet archi (option)
  pose('e-pl-1', 'colonne', 'Placard tableau électrique', 126, 661, 90, 51, 54, 209, 0, { p: 'entree', opt: 'placards', s: { facade: 'entree.placards', poignee: 'cuisine.poignees' }, o: { pose: 1 } }),
  pose('e-pl-2', 'colonne', 'Placard chaussures', 126, 543, 90, 44, 54, 209, 0, { p: 'entree', opt: 'placards', s: { facade: 'entree.placards', poignee: 'cuisine.poignees' }, o: { pose: 1 } }),
  pose('e-pl-3', 'haut', 'Placards hauts', 126, 562, 90, 249, 54, 59, 209, { p: 'entree', opt: 'placards', s: { facade: 'entree.placards', caisson: 'entree.placards', poignee: 'cuisine.poignees' }, o: { n: 4 } }),
];

// ---------------- électricité et eau : première proposition, à valider sur place ----------------
// [pièce, type, nombre, x, z, rot, hauteur, nom]
const E = [
  ['cuisine', 'prise', 3, 195, 1, 0, 93, 'Prises plan de travail évier'], ['cuisine', 'prise', 3, 250, 248, 180, 96, 'Prises plan cuisson, côté entrée'], ['cuisine', 'prise', 2, 125, 248, 180, 110, 'Prises plan cuisson, côté frigo'],
  ['cuisine', '32A', 1, 185, 249, 180, 12, 'Cuisinière (32 A si électrique)'], ['cuisine', '20A', 1, 92, 0, 0, 30, 'Lave-vaisselle (circuit dédié)'], ['cuisine', 'prise', 1, 65, 249, 180, 205, 'Frigo (circuit dédié conseillé)'], ['cuisine', 'prise', 1, 185, 249, 180, 225, 'Hotte'],
  ['cuisine', 'prise', 1, 272, 95, 90, 70, 'Prise du bar, côté entrée'], ['cuisine', 'eau', 1, 61, 0, 0, 45, 'Arrivée et évacuation évier'], ['entree', 'inter', 2, 367, 200, 270, 105, 'Interrupteurs cuisine : spots + suspension'],
  ['sdb', 'prise', 3, 248, 429, 180, 93, 'Prises vasque (rasoir, sèche-cheveux)'], ['sdb', '20A', 1, 234, 430, 180, 60, 'Lave-linge (circuit dédié)'], ['sdb', 'eau', 1, 215, 430, 180, 45, 'Eau vasque et lave-linge'], ['sdb', 'lumiere', 1, 178, 256, 0, 60, 'Sèche-serviettes (sortie de câble)'],
  ['entree', 'inter', 2, 271, 346, 90, 105, 'Interrupteurs salle de bain'], ['entree', 'inter', 1, 126, 642, 90, 105, 'Interrupteur WC'], ['wc', 'eau', 1, 40, 687, 180, 45, 'Eau douchette et lave-mains'],
  ['entree', 'prise', 1, 367, 420, 270, 25, 'Prise ménage'], ['entree', 'inter', 1, 367, 640, 270, 105, 'Va-et-vient entrée'], ['entree', 'rj45', 1, 126, 660, 90, 160, 'Tableau électrique et box internet'],
  ['sejour', 'prise', 2, 480, 243, 180, 25, 'Prises mur du fond'], ['sejour', 'prise', 3, 700, 243, 180, 25, 'Prises TV'], ['sejour', 'rj45', 2, 728, 243, 180, 25, 'Réseau TV'], ['sejour', 'prise', 2, 846.5, -30, 270, 25, 'Prises entre fenêtres'], ['sejour', 'prise', 1, 520, -358, 0, 25, 'Prise gauche cheminée'], ['sejour', 'prise', 1, 725, -358, 0, 25, 'Prise droite cheminée'], ['sejour', 'prise', 2, 397.5, -180, 90, 25, 'Prises canapé'], ['sejour', 'inter', 2, 397.5, 172, 90, 105, 'Interrupteurs séjour'],
  ['chambre1', 'prise', 2, 100, -358, 0, 25, 'Chevet gauche'], ['chambre1', 'prise', 2, 330, -358, 0, 25, 'Chevet droit'], ['chambre1', 'prise', 1, 367, -120, 270, 25, 'Prise'], ['chambre1', 'inter', 1, 367, -40, 270, 105, 'Va-et-vient chambre'],
  ['chambre2', 'prise', 2, -265.5, 250, 90, 25, 'Chevet'], ['chambre2', 'prise', 2, -265.5, 440, 90, 25, 'Chevet'], ['chambre2', 'prise', 2, -60, 128.7, 0, 25, 'Prises bureau'], ['chambre2', 'rj45', 1, -30, 128.7, 0, 25, 'Réseau bureau'], ['chambre2', 'inter', 1, 105, 437, 0, 105, 'Interrupteur chambre'],
];
E.forEach(([piece, v, n, x, z, rot, e, nom], i) => MEUBLES.push(pose('el-' + i, 'elec', nom, x, z, rot, 7.2 * n, 1.2, 8, e, { p: piece, opt: 'elec', fixe: false, o: { v, n } })));

// ---------------- nuancier ----------------
const c = (nom, hex, f) => ({ nom, k: 'peinture', c: hex, ...(f && { f }) });
export const NUANCIER = [
  { id: 'peinture', nom: 'Peinture', items: [
    c('Blanc chaud', '#f3eee4'), c('Blanc pur', '#fbfbf8'), c('Lin', '#e8dcc6'), c('Crème', '#f1e3cb'), c('Sable', '#d9c5a5'), c('Grège', '#c4b7a3'), c('Argile', '#b79b80'), c('Taupe', '#8d7d6e'),
    c('Rose poudré', '#dcb8a8'), c('Vieux rose', '#b08280'), c('Pêche', '#e8b48f'), c('Terracotta', '#b9613f'), c('Brique', '#9a4230'), c('Rouge sang', '#7a1613'), c('Bordeaux', '#4e1418'), c('Framboise', '#9b2f45'),
    c('Beurre', '#f0d98c'), c('Ocre', '#c98a3a'), c('Moutarde', '#b98a22'), c('Orange 70', '#e2641f'), c('Vert d’eau', '#c3d2c2'), c('Sauge', '#8f9c82'), c('Olive', '#6b6b3a'), c('Sapin', '#263c30'),
    c('Bleu ciel', '#bcd0dc'), c('Bleu gris', '#7f95a3'), c('Pétrole', '#1f4a52'), c('Bleu nuit', '#24344a'), c('Lilas', '#b9a9c4'), c('Gris perle', '#d5d4cf'), c('Gris ardoise', '#565a5c'), c('Noir doux', '#22211f')] },
  { id: 'carrelage', nom: 'Carrelage', items: [
    { nom: 'Zellige rouge', ...zel('#8e1b16', 13, 13, { g: '#c98f80' }) }, { nom: 'Zellige crème', ...zel('#e9dfc8') }, { nom: 'Bejmat crème 5×15', ...zel('#e6dcc4', 5, 15) }, { nom: 'Bejmat terracotta', ...zel('#b4583a', 5, 15, { g: '#d8b8a0' }) },
    { nom: 'Zellige vert', ...zel('#4f6d55') }, { nom: 'Zellige bleu', ...zel('#23405f') }, { nom: 'Zellige ocre', ...zel('#d08a3c', 10, 10, { g: '#efe0c6' }) }, { nom: 'Zellige rose', ...zel('#d9a795') },
    { nom: 'Métro blanc', k: 'carreau', style: 'email', c: '#f3f2ec', w: 15, h: 7.5, pose: 'quinconce', g: '#cfcbc2', f: 'brillant' }, { nom: 'Blanc 10×10', k: 'carreau', style: 'email', c: '#f5f4ef', w: 10, h: 10, pose: 'droit', g: '#c9c5bc', f: 'brillant' }, { nom: 'Blanc joint rouge', k: 'carreau', style: 'email', c: '#f5f4ef', w: 10, h: 10, pose: 'droit', g: '#9a2f25', f: 'brillant', j: 0.4 }, { nom: 'Bâtonnets verts', k: 'carreau', style: 'email', c: '#7d9a86', w: 2.5, h: 15, pose: 'droit', g: '#e6e3d8', f: 'brillant' },
    { nom: 'Damier terracotta', ...damier('#b9613f', '#ecdcc0') }, { nom: 'Damier noir', ...damier('#26241f', '#efeae0', 20) }, { nom: 'Damier bordeaux', ...damier('#6b1a1a', '#ecdfc8', 10) }, { nom: 'Damier vert', ...damier('#5f7a5e', '#eee6d3', 15) },
    { nom: 'Tomettes', k: 'carreau', pose: 'hexa', style: 'gres', c: '#a8523a', c2: '#96442f', w: 16, h: 16, g: '#8c5a45', f: 'satin' }, { nom: 'Hexagones blancs', k: 'carreau', pose: 'hexa', style: 'email', c: '#f1efe8', c2: '#f1efe8', w: 5, h: 5, g: '#a9a59c' }, { nom: 'Grès sable 60×60', k: 'carreau', style: 'gres', c: '#d9d0bf', w: 60, h: 60, pose: 'droit', g: '#bfb5a4', f: 'mat' }, { nom: 'Rayures', k: 'carreau', style: 'email', c: '#b9613f', c2: '#f0e6d2', w: 10, h: 10, pose: 'rayures', g: '#d9cdb8' }] },
  { id: 'sol', nom: 'Parquet et sols', items: [
    { nom: 'Parquet existant', ...parquet }, { nom: 'Point de Hongrie', k: 'parquet', pose: 'hongrie', c: '#9d7249', w: 8 }, { nom: 'Bâtons rompus', k: 'parquet', pose: 'batons', c: '#9d7249', w: 8, n: 5, r: 45 }, { nom: 'Vitrifié clair', ...parquet, c: '#bf9b6d' }, { nom: 'Chêne naturel mat', ...parquet, c: '#b99468', f: 'mat' }, { nom: 'Chêne blanchi', ...parquet, c: '#d3bf9f', f: 'mat' }, { nom: 'Teinté foncé', ...parquet, c: '#5b3a22' }, { nom: 'Hongrie clair', k: 'parquet', pose: 'hongrie', c: '#bf9b6d', w: 8 },
    { nom: 'Terrazzo rouge', k: 'terrazzo', c: '#efe6d6' }, { nom: 'Terrazzo gris', k: 'terrazzo', c: '#dcdad3', eclats: ['#8b8a85', '#f5f3ec', '#5a5955', '#b7a98f'] }, { nom: 'Terrazzo sauge', k: 'terrazzo', c: '#ebe5d8', eclats: ['#8f9c82', '#c98d62', '#b9b3a5', '#5f6b57'] }, { nom: 'Béton ciré clair', k: 'beton', c: '#c9c2b6' }, { nom: 'Béton ciré gris', k: 'beton', c: '#96938d' }, { nom: 'Béton ciré terre', k: 'beton', c: '#b17a5c' }] },
  { id: 'bois', nom: 'Bois', items: [
    { nom: 'Noyer', k: 'bois', c: '#70503a' }, { nom: 'Noyer clair', k: 'bois', c: '#8a6244' }, { nom: 'Chêne naturel', k: 'bois', c: '#bf9b6d' }, { nom: 'Chêne clair', k: 'bois', c: '#d8bc93' }, { nom: 'Chêne fumé', k: 'bois', c: '#4f3422' }, { nom: 'Teck', k: 'bois', c: '#a5672f' }, { nom: 'Merisier', k: 'bois', c: '#a04f2c' }, { nom: 'Frêne noir', k: 'bois', c: '#2b2522' }] },
  { id: 'pierre', nom: 'Plan et métal', items: [
    { nom: 'Inox brossé', k: 'metal', c: '#cfccc6' }, { nom: 'Laiton', k: 'metal', c: '#c9a45c' }, { nom: 'Chrome', k: 'metal', c: '#d8d8d8', poli: 1 }, { nom: 'Cuivre', k: 'metal', c: '#c17a55' }, { nom: 'Noir métal', k: 'metal', c: '#35322f' },
    { nom: 'Marbre blanc', k: 'pierre', c: '#efece6', c2: '#8f8d8a' }, { nom: 'Marbre rouge', k: 'pierre', c: '#7c2f28', c2: '#e2cfc4' }, { nom: 'Marbre vert', k: 'pierre', c: '#2f4a3c', c2: '#cfd8cc' }, { nom: 'Marbre noir', k: 'pierre', c: '#201f1f', c2: '#d9d4c9' }, { nom: 'Travertin', k: 'pierre', style: 'travertin', c: '#dccbb0', c2: '#b59a78', f: 'mat' }, { nom: 'Quartz blanc', k: 'pierre', style: 'quartz', c: '#f2efe8', c2: '#c9c4b9' }, { nom: 'Quartz sable', k: 'pierre', style: 'quartz', c: '#e3d5bf', c2: '#b59a78' }, { nom: 'Granit gris', k: 'pierre', style: 'quartz', c: '#a5a29c', c2: '#3b3a38' }] },
];
