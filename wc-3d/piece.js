// Géométrie du WC, en mètres, relevée sur le plan coté.
// x : 0 = mur derrière le WC → 1,63 = mur de la porte
// z : 0 = façade du placard → 1,23 = mur du lavabo ; y : hauteur
import * as T from 'three';

export const D = {
  L: 1.63, P: 1.23, H: 2.68,            // pièce, HP 2,68
  gaine: 0.42, placardP: 0.30, placardH: 2.10,
  batiP: 0.25, batiH: 1.10,             // wc bâti-support ht 110
  wcZ: 0.80, wcProj: 0.53, wcLarg: 0.36, // 98 / 25 cm de part et d'autre
  porteZ0: 0.04, porteZ1: 0.675, porteH: 2.04,
  lavX0: 1.13, lavP: 0.25, lavH: 0.85,
  tuyX: 0.113, tuyZ: 0.404,
  // hauteurs de fenêtre estimées sur photo (absentes du plan)
  allege: 1.54, linteau: 2.30,
};
const { L, P, H } = D;

const geo = (pos, uv, idx) => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};

// Polygone plan orienté vers `n` ; UV en mètres pour garder l'échelle réelle des matériaux.
function poly(pts, n, holes = []) {
  const N = new T.Vector3(...n).normalize();
  const up = Math.abs(N.y) > 0.9 ? new T.Vector3(0, 0, -1) : new T.Vector3(0, 1, 0);
  const U = new T.Vector3().crossVectors(up, N).normalize(), V = new T.Vector3().crossVectors(N, U);
  const all = [pts, ...holes].map(r => r.map(p => new T.Vector3(...p)));
  const flat = all.map(r => r.map(p => new T.Vector2(p.dot(U), p.dot(V))));
  if (T.ShapeUtils.isClockWise(flat[0])) { flat[0].reverse(); all[0].reverse(); }
  for (let i = 1; i < flat.length; i++) if (!T.ShapeUtils.isClockWise(flat[i])) { flat[i].reverse(); all[i].reverse(); }
  const tri = T.ShapeUtils.triangulateShape(flat[0], flat.slice(1));
  return geo(all.flat().flatMap(p => p.toArray()), flat.flat().flatMap(p => [p.x, p.y]), tri.flat());
}

const anneau = (cotes, haut) => { // superpose des contours et ferme les extrémités demandées
  const pos = [], uv = [], idx = [], n = cotes[0].length;
  cotes.forEach(c => c.forEach(p => { pos.push(...p); uv.push(p[0], p[2]); }));
  for (let i = 0; i < cotes.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n;
    idx.push(a, b, a + n, b, b + n, a + n);
  }
  const bouche = (i, inv) => {
    const c = pos.length / 3, r = cotes[i], m = [0, 1, 2].map(k => r.reduce((s, p) => s + p[k], 0) / n);
    pos.push(...m); uv.push(m[0], m[2]);
    for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(...(inv ? [c, b, a] : [c, a, b])); }
  };
  bouche(cotes.length - 1, true); if (haut) bouche(0, false);
  return geo(pos, uv, idx);
};

// Contour de cuvette : dos plat, avant arrondi
function contourWC(l, w, n = 40) {
  const e = l * 0.62, o = [[0, -w], [(l - e) / 2, -w]];
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + Math.PI * i / n, c = Math.cos(a), s = Math.sin(a), k = 2 / 2.5;
    o.push([l - e + e * Math.abs(c) ** k, w * Math.sign(s) * Math.abs(s) ** k]);
  }
  o.push([(l - e) / 2, w], [0, w]);
  return o;
}
function rectRond(x0, y0, x1, y1, r) {
  const s = new T.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0);
  s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2);
  s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
// même nombre de points quel que soit le retrait, pour pouvoir superposer les contours
const points = s => s.curves.filter(c => c.isEllipseCurve).flatMap(c => c.getPoints(10));
const extr = (shape, depth, b = 0.003) => new T.ExtrudeGeometry(shape, {
  depth: depth - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 4, curveSegments: 20,
}).translate(0, 0, b);

// Vantail à panneaux : cadre plein + panneaux en retrait, dans le plan XY, face vers +z
function vantail(l, h, e, panneaux) {
  const s = new T.Shape([[0, 0], [l, 0], [l, h], [0, h]].map(p => new T.Vector2(...p)));
  panneaux.forEach(([x0, y0, x1, y1]) => s.holes.push(new T.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(p => new T.Vector2(...p)))));
  const fond = new T.BoxGeometry(l - 0.01, h - 0.01, e - 0.02).translate(l / 2, h / 2, e / 2);
  return [extr(s, e, 0.002), fond];
}

export function construire(mats, opt) {
  const racine = new T.Group();
  const groupes = {};
  // Chaque groupe s'efface quand la caméra passe derrière le mur qui le porte
  const g = (nom, masque) => (groupes[nom] ??= (() => { const x = new T.Group(); x.userData.masque = masque; racine.add(x); return x; })());
  const add = (grp, zone, geom, ombre = true) => {
    const m = new T.Mesh(geom, mats[zone]); m.userData.zone = zone; m.castShadow = ombre; m.receiveShadow = true; grp.add(m); return m;
  };
  const cyl = (grp, zone, r, a, b, r2 = r) => {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
    const c = new T.CylinderGeometry(r2, r, d.length(), 40);
    c.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()));
    const m = A.add(B).multiplyScalar(0.5); return add(grp, zone, c.translate(m.x, m.y, m.z));
  };
  const box = (grp, zone, x0, y0, z0, x1, y1, z1) =>
    add(grp, zone, new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));

  const murs = g('murs'), s = opt.soubassement / 100;
  const { gaine: G, placardP: Q, placardH: K, porteZ0: p0, porteZ1: p1, porteH: ph, allege: al, linteau: li } = D;

  // --- Sol et plafond
  add(murs, 'sol', poly([[0, 0, 0], [L, 0, 0], [L, 0, P], [0, 0, P]], [0, 1, 0]));
  add(murs, 'sol', poly([[L, 0, D.porteZ0], [L + .1, 0, D.porteZ0], [L + .1, 0, D.porteZ1], [L, 0, D.porteZ1]], [0, 1, 0]));
  add(murs, 'plafond', poly([[0, H, 0], [G, H, 0], [G, H, -Q], [L, H, -Q], [L, H, P], [0, H, P]], [0, -1, 0]));

  // --- Mur du fond (derrière le WC) avec l'ébrasement de la fenêtre dans l'angle
  const zA = 0.98, xD = 0.21, B = [-0.198, 1.48], C = [0.107, 1.48];
  const pente = z => H - (H - li) * (z - zA) / (C[1] - zA);
  add(murs, 'murWC', poly([[0, 0, 0], [0, 0, P], [0, al, P], [0, al, zA], [0, H, zA], [0, H, 0]], [1, 0, 0]));
  add(murs, 'murWC', poly([[0, H, zA], [0, H, P], [0, pente(P), P]], [1, 0, 0]));
  // --- Mur du lavabo
  const bas = (zone, pts, n) => add(murs, zone, poly(pts, n));
  const h0 = Math.max(s, 0);
  if (h0) bas('soubassement', [[0, 0, P], [L, 0, P], [L, h0, P], [0, h0, P]], [0, 0, -1]);
  bas('murLavabo', [[0, h0, P], [L, h0, P], [L, H, P], [0, H, P], [0, pente(P), P], [xD, pente(P), P], [xD, al, P], [0, al, P]], [0, 0, -1]);
  // --- Niche
  const n1 = new T.Vector3(C[1] - zA, 0, -B[0]).normalize(), n2 = new T.Vector3(-(C[1] - P), 0, -(xD - C[0])).normalize();
  add(murs, 'murWC', poly([[0, al, zA], [B[0], al, B[1]], [B[0], li, B[1]], [0, H, zA]], n1.toArray()));
  add(murs, 'murLavabo', poly([[xD, al, P], [C[0], al, C[1]], [C[0], li, C[1]], [xD, pente(P), P]], n2.toArray()));
  add(murs, 'murWC', poly([[0, al, zA], [B[0], al, B[1]], [C[0], al, C[1]], [xD, al, P], [0, al, P]], [0, 1, 0]));
  add(murs, 'murWC', poly([[0, H, zA], [B[0], li, B[1]], [C[0], li, C[1]], [xD, pente(P), P], [0, pente(P), P]], [0, -(C[1] - zA), -(H - li)]));

  // --- Mur de la porte
  if (h0) {
    bas('soubassement', [[L, 0, 0], [L, 0, p0], [L, h0, p0], [L, h0, 0]], [-1, 0, 0]);
    bas('soubassement', [[L, 0, p1], [L, 0, P], [L, h0, P], [L, h0, p1]], [-1, 0, 0]);
    bas('soubassement', [[0, 0, 0], [G, 0, 0], [G, h0, 0], [0, h0, 0]], [0, 0, 1]);
  }
  bas('murPorte', [[L, h0, 0], [L, h0, p0], [L, ph, p0], [L, ph, p1], [L, h0, p1], [L, h0, P], [L, H, P], [L, H, 0]], [-1, 0, 0]);
  add(g('placard', c => c.z < 0), 'murPorte', poly([[L, K, 0], [L, H, 0], [L, H, -Q], [L, K, -Q]], [-1, 0, 0]));
  // --- Gaine et dessus du placard
  bas('murPlacard', [[0, h0, 0], [G, h0, 0], [G, H, 0], [0, H, 0]], [0, 0, 1]);
  add(g('placard', c => c.z < 0), 'murPlacard', poly([[G, K, 0], [G, K, -Q], [G, H, -Q], [G, H, 0]], [1, 0, 0]));
  bas('murPlacard', [[G, K, -Q], [L, K, -Q], [L, H, -Q], [G, H, -Q]], [0, 0, 1]);
  add(g('placard', c => c.z < 0), 'placard', poly([[G, K, -Q], [L, K, -Q], [L, K, 0], [G, K, 0]], [0, 1, 0]));

  // --- Bâti-support : 25 cm sur toute la largeur, ht 110
  const b = D.batiP, bh = opt.hBati / 100, bati = g('bati', c => c.x < 0);
  add(bati, 'batiFace', poly([[b, 0, 0], [b, 0, P], [b, bh - 0.02, P], [b, bh - 0.02, 0]], [1, 0, 0]));
  box(bati, 'batiDessus', 0.001, bh - 0.02, 0.001, b + 0.008, bh, P - 0.001);
  // plaque de commande
  const pl = extr(rectRond(-0.123, -0.082, 0.123, 0.082, 0.008), 0.012).rotateY(Math.PI / 2).translate(b, 0.975, D.wcZ);
  add(bati, 'plaque', pl);
  [[.036, .043], [-.054, .034]].forEach(([z, r]) => { // deux touches rondes, grande à gauche
    const y = .97, x = b + .012; cyl(bati, 'metal', r + .0025, [x, y, D.wcZ + z], [x + .0015, y, D.wcZ + z]); cyl(bati, 'plaque', r, [x, y, D.wcZ + z], [x + .003, y, D.wcZ + z]);
  });

  // --- Cuvette suspendue
  const wc = g('wc', c => c.x < 0.2); // Geberit G600 Pure Mat, 36 × 53 cm
  const niv = [[.398, .512, .171], [.392, .52, .176], [.34, .517, .1755], [.27, .497, .171], [.20, .462, .161], [.15, .42, .149], [.118, .375, .136], [.099, .33, .12], [.089, .28, .10], [.085, .22, .075]];
  const niveau = ([y, l, w]) => contourWC(l, w).map(([x, z]) => [b + x, y, D.wcZ + z]);
  add(wc, 'ceramique', anneau(niv.map(niveau), true));
  const forme = (l, w) => new T.Shape(contourWC(l, w).map(p => new T.Vector2(p[0], -p[1])));
  add(wc, 'ceramique', extr(forme(.485, .18), .04, .008).rotateX(-Math.PI / 2).translate(b + .045, .402, D.wcZ));

  // --- Colonne EU et canalisations conservées
  const tu = g('tuyaux', c => c.x < 0), tx = D.tuyX, tz = D.tuyZ;
  cyl(tu, 'tuyaux', .065, [tx, bh, tz], [tx, 2.12, tz]);
  cyl(tu, 'tuyaux', .074, [tx, bh, tz], [tx, bh + .025, tz]);
  cyl(tu, 'tuyaux', .076, [tx, 2.04, tz], [tx, 2.13, tz]);
  cyl(tu, 'tuyaux', .072, [tx, 2.13, tz], [tx, 2.40, tz], .092);
  cyl(tu, 'tuyaux', .1, [tx, 2.40, tz], [tx, 2.52, tz]);
  cyl(tu, 'tuyaux', .09, [tx, 2.52, tz], [tx, H, tz]);
  cyl(tu, 'tuyaux', .02, [.026, bh, .026], [.026, H, .026]);
  cyl(tu, 'tuyaux', .024, [.026, 1.62, .026], [.026, 1.66, .026]);
  const ch = g('chauffage', c => c.x > L || c.z < 0);
  [[1.612, .014], [1.590, .014]].forEach(([x, z], i) => {
    const y = 2.22 + i * .04;
    cyl(ch, 'tuyaux', .008, [x, 0, z], [x, y, z]);
    cyl(ch, 'tuyaux', .008, [x, y, z + .006], [x, y, -Q]);
    [.9, 1.5].forEach(k => cyl(ch, 'tuyaux', .011, [x, k, z], [x, k + .014, z]));
  });

  // --- Placard existant, deux vantaux à panneaux
  const pc = g('placard', c => c.z < 0);
  box(pc, 'placard', G, 0, -.02, G + .035, K, .012);
  box(pc, 'placard', L - .055, 0, -.02, L, K, .004);
  box(pc, 'placard', G, K - .07, -.02, L, K, .012);
  box(pc, 'placard', G, K, -.02, L, K + .022, .032);
  box(pc, 'placard', G, 0, -.02, L, .07, .012);
  const xv = G + .037, lv = (L - .057 - xv) / 2, hv = K - .07 - .074;
  [0, 1].forEach(i => vantail(lv - .003, hv, .022, [[.075, .09, lv - .078, .80], [.075, .90, lv - .078, hv - .09]])
    .forEach(q => add(pc, 'placard', q.translate(xv + i * lv, .072, 0))));
  cyl(pc, 'metal', .009, [xv + lv + .035, .93, .02], [xv + lv + .035, .93, .045], .013);

  // --- Porte 63 cm, ouvrant vers l'intérieur, charnières côté placard
  const po = g('porte', c => c.x > L && !opt.porteOuverte);
  const lp = p1 - p0 - .006, pan = [[.1, .12, lp - .1, .62], [.1, .72, lp - .1, .88], [.1, 1.02, lp - .1, ph - .13]];
  const pivot = new T.Group(); pivot.position.set(opt.porteOuverte ? L - .02 : L + .034, .006, p0 + (opt.porteOuverte ? .04 : .003));
  pivot.rotation.y = -Math.PI / 2 - (opt.porteOuverte ? T.MathUtils.degToRad(88) : 0);
  vantail(lp, ph - .01, .036, pan).forEach(q => add(pivot, 'porte', q.translate(0, 0, 0)));
  [-1, 1].forEach(k => {
    const bz = k > 0 ? .036 : 0;
    cyl(pivot, 'metal', .012, [lp - .05, .95, bz], [lp - .05, .95, bz + k * .022]);
    add(pivot, 'lavabo', new T.SphereGeometry(.026, 32, 20).scale(1, 1, .8).translate(lp - .05, .95, bz + k * .04));
  });
  po.add(pivot);
  const hu = g('huisserie', c => c.x > L);
  box(hu, 'porte', L - .012, 0, p0 - .022, L + .02, ph + .035, p0);
  box(hu, 'porte', L - .012, 0, p1, L + .02, ph + .035, p1 + .035);
  box(hu, 'porte', L - .012, ph, p0, L + .02, ph + .035, p1);
  add(g('couloir', c => c.y > H), 'couloir', poly([[L + .1, 0, p0 - .1], [L + .1, 0, p1 + .1], [L + .1, ph + .1, p1 + .1], [L + .1, ph + .1, p0 - .1]], [-1, 0, 0]), false);
  // interrupteur
  add(hu, 'blanc', extr(rectRond(-.04, -.04, .04, .04, .006), .009).rotateY(-Math.PI / 2).translate(L, 1.1, .80));
  add(hu, 'blanc', extr(rectRond(-.022, -.022, .022, .022, .003), .004, .001).rotateY(-Math.PI / 2).translate(L - .009, 1.1, .80));

  // --- Fenêtre PVC
  const fe = g('fenetre', c => c.z > 1.6), [fx0, fx1, fz] = [B[0], C[0], C[1]];
  const cadre = (x0, y0, x1, y1, t, z, e) => {
    const sh = new T.Shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => new T.Vector2(...p)));
    sh.holes.push(new T.Path([[x0 + t, y0 + t], [x0 + t, y1 - t], [x1 - t, y1 - t], [x1 - t, y0 + t]].map(p => new T.Vector2(...p))));
    add(fe, 'fenetre', extr(sh, e, .003).translate(0, 0, z));
  };
  cadre(fx0, al, fx1, li, .035, fz - .01, .05);
  cadre(fx0 + .025, al + .025, fx1 - .025, li - .025, .045, fz - .03, .04);
  add(murs, 'vitre', poly([[fx0, al, fz], [fx1, al, fz], [fx1, li, fz], [fx0, li, fz]], [0, 0, -1]), false);
  box(fe, 'blanc', fx1 - .056, al + .30, fz - .042, fx1 - .040, al + .36, fz - .03);
  box(fe, 'blanc', fx1 - .055, al + .24, fz - .058, fx1 - .041, al + .345, fz - .044);

  // --- Lave-mains 50 × 25, robinet à droite
  const lv2 = g('lavabo', c => c.z > P), x0 = D.lavX0, x1 = L - .002, z0 = P - D.lavP, lh = D.lavH;
  const cont = rectRond(x0, -P + .001, x1, -z0, .012);
  const cuve = (m, r) => rectRond(x0 + .018 + m, -(P - .02) + m, 1.527 - m, -(z0 + .018) - m, r);
  cont.holes.push(new T.Path(points(cuve(0, .03))));
  add(lv2, 'lavabo', extr(cont, .12, .004).rotateX(-Math.PI / 2).translate(0, lh - .12, 0));
  const an = (m, r, y) => points(cuve(m, r)).map(p => [p.x, y, -p.y]);
  const cv = add(lv2, 'lavaboInt', anneau([an(-.001, .03, lh - .003), an(.004, .032, lh - .03), an(.009, .036, lh - .07), an(.02, .04, lh - .085), an(.04, .04, lh - .092)], false));
  cv.castShadow = false;
  const vx = 1.334, vz = 1.10;
  cyl(lv2, 'metal', .021, [vx, lh - .0935, vz], [vx, lh - .088, vz]);
  cyl(lv2, 'metal', .016, [vx, lh - .22, vz], [vx, lh - .11, vz]);
  cyl(lv2, 'metal', .03, [vx, lh - .32, vz], [vx, lh - .20, vz]);
  cyl(lv2, 'metal', .013, [vx, lh - .27, vz], [vx, lh - .27, P]);
  const rx = 1.578;
  cyl(lv2, 'metal', .024, [rx, lh, vz], [rx, lh + .006, vz]);
  cyl(lv2, 'metal', .019, [rx, lh, vz], [rx, lh + .125, vz]);
  cyl(lv2, 'metal', .011, [rx, lh + .085, vz], [1.425, lh + .10, vz]);
  cyl(lv2, 'metal', .010, [1.434, lh + .10, vz], [1.434, lh + .078, vz]);
  cyl(lv2, 'metal', .0195, [rx, lh + .128, vz], [rx, lh + .15, vz]);
  cyl(lv2, 'metal', .005, [rx, lh + .142, vz], [rx, lh + .165, vz - .06]);
  if (opt.miroir) {
    add(lv2, 'miroir', extr(rectRond(x0, 1.12, x1 - .02, 1.92, .006), .006, .001).rotateY(Math.PI).translate(x0 + x1 - .02, 0, P));
  }

  // --- Plinthes
  if (opt.plinthe && !h0) {
    const e = .009, hp = .07;
    add(murs, 'plinthe', poly([[b, 0, P - e], [L, 0, P - e], [L, hp, P - e], [b, hp, P - e]], [0, 0, -1]));
    add(murs, 'plinthe', poly([[b, hp, P - e], [L, hp, P - e], [L, hp, P], [b, hp, P]], [0, 1, 0]));
    add(murs, 'plinthe', poly([[L - e, 0, p1 + .035], [L - e, 0, P], [L - e, hp, P], [L - e, hp, p1 + .035]], [-1, 0, 0]));
    add(murs, 'plinthe', poly([[L - e, hp, p1 + .035], [L - e, hp, P], [L, hp, P], [L, hp, p1 + .035]], [0, 1, 0]));
    add(murs, 'plinthe', poly([[b, 0, e], [G, 0, e], [G, hp, e], [b, hp, e]], [0, 0, 1]));
    add(murs, 'plinthe', poly([[b, hp, 0], [G, hp, 0], [G, hp, e], [b, hp, e]], [0, 1, 0]));
  }

  // --- Applique existante au-dessus de la porte
  const la = g('lampe', c => c.x > L);
  add(la, 'lampe', new T.SphereGeometry(.13, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .32, 1).rotateZ(Math.PI / 2).translate(L - .012, 2.36, .45), false);
  return { racine, groupes };
}

// Cotes du plan, affichées en vue de dessus
export function cotes(couleur) {
  const g = new T.Group(), pts = [], y = H + .02;
  const mat = new T.LineBasicMaterial({ color: couleur, depthTest: false });
  const cote = (a, b, txt, dx = 0, dz = 0) => {
    const v = b[0] !== a[0], t = .025;
    pts.push(a[0], y, a[1], b[0], y, b[1]);
    [a, b].forEach(p => pts.push(p[0] - (v ? 0 : t), y, p[1] - (v ? t : 0), p[0] + (v ? 0 : t), y, p[1] + (v ? t : 0)));
    const c = document.createElement('canvas'); c.width = 192; c.height = 80; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(6, 8, 180, 64, 14); x.fill();
    x.fillStyle = couleur; x.font = '600 48px Archivo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 96, 43);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, toneMapped: false }));
    s.scale.set(.168, .07, 1); s.position.set((a[0] + b[0]) / 2 + dx, y, (a[1] + b[1]) / 2 + dz); s.renderOrder = 10; g.add(s);
  };
  cote([0, P + .40], [L, P + .40], '163');
  cote([0, -.12], [.42, -.12], '42'); cote([.42, -.12], [L, -.12], '121');
  cote([-.32, 0], [-.32, P], '123'); cote([L + .2, -.3], [L + .2, 0], '30');
  cote([0, .16], [.25, .16], '25'); cote([.25, D.wcZ], [.78, D.wcZ], '53');
  cote([.52, .98], [.52, P], '25'); cote([.52, 0], [.52, .62], '62');
  cote([1.13, .90], [L, .90], '50'); cote([L + .2, p1z(0)], [L + .2, p1z(1)], '63');
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  const l = new T.LineSegments(ge, mat); l.renderOrder = 9; g.add(l);
  return g;
}
const p1z = i => i ? D.porteZ1 : D.porteZ0;
