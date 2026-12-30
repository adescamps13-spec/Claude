// La scène 3D : murs, sols, menuiseries, meubles, lumière, caméras et sélection.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PIECES, OUVERTURES, MURS, BALCON, VUES, NOMS_MURS, NORD_PLAN, HP, aire, percements, polyDe, dansPoly, pieceDe } from './plan.js';
import { materiau, eclairer, LUM, quandImage, reglerDensite } from './matieres.js';
import { construire, Atelier, TYPES, MAT_SLOT } from './meubles.js';
import { cuire, preparerRebonds } from './lumiere.js';
import { matDe, etat, meubles } from './etat.js';

const M = 0.01, V3 = THREE.Vector3;
const mobile = matchMedia('(pointer:coarse)').matches;
export const S = { mode: 'maquette', piece: null, sel: null, occupe: false };
let rendu, scene, cam, orb, soleil, composeur, ao, passe, toile, cadre;
const gFixe = new THREE.Group(), gMeubles = new THREE.Group(), gVisite = new THREE.Group(), gAide = new THREE.Group(), surfaces = [], poches = [];
const parPiece = {}; // groupes d'architecture par pièce
const objets = new Map(); // id → groupe du meuble
let sale = true, bouge = 0, net = false; export const demander = () => { sale = true; };
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------------- petites matières fixes ----------------
const FIXE = {};
const fixe = (k, f) => (FIXE[k] ||= f());
const verre = () => fixe('verre', () => new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.025, roughness: 0.03, metalness: 0, depthWrite: false, side: THREE.DoubleSide }));
const lampe = () => fixe('lampe', () => new THREE.MeshBasicMaterial({ color: '#fff3dc' }));
const encre = () => fixe('encre', () => new THREE.MeshBasicMaterial({ color: '#2a2622', side: THREE.DoubleSide }));

// ---------------- maillages ----------------
function geo(tri) { // tri : { p:[], n:[], u:[], c:[] (centre) }
  const g = new THREE.BufferGeometry(), p = new Float32Array(tri.p.map((v) => v * M)), n = new Float32Array(tri.n);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tri.u.map((v) => v * M)), 2)); return g;
}
const vide = () => ({ p: [], n: [], u: [], c: [] });
function quad(t, P, n, uv, centre) { for (const i of [0, 1, 2, 0, 2, 3]) { t.p.push(...P[i]); t.n.push(...n); t.u.push(...uv[i]); t.c.push(centre); } }
const pas = (a, b, d) => { const k = Math.max(1, Math.ceil((b - a) / d - 0.05)); return Array.from({ length: k + 1 }, (_, i) => a + ((b - a) * i) / k); };
function ajoute(parent, tri, piece, props = {}) {
  if (!tri.p.length) return null; const g = geo(tri), n = tri.p.length / 3;
  g.setAttribute('bake', new THREE.BufferAttribute(cuire(g.attributes.position.array, g.attributes.normal.array, n, piece, true, (i) => tri.c[i]), 3));
  const m = new THREE.Mesh(g, materiau({ k: 'peinture', c: '#ffffff' })); m.receiveShadow = true; Object.assign(m.userData, props); parent.add(m); if (props.cle) surfaces.push(m); return m;
}
// face de mur : rectangle [u0,u1]×[y0,y1] le long de A→B
function faceMur(t, A, d, n, u0, u1, y0, y1) {
  const us = pas(u0, u1, 28), ys = pas(y0, y1, 28), c = [A[0] + d[0] * (u0 + u1) / 2, (y0 + y1) / 2, A[1] + d[1] * (u0 + u1) / 2], P = (u, y) => [A[0] + d[0] * u, y, A[1] + d[1] * u];
  for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) quad(t, [P(us[i], ys[j]), P(us[i + 1], ys[j]), P(us[i + 1], ys[j + 1]), P(us[i], ys[j + 1])], n, [[us[i], ys[j]], [us[i + 1], ys[j]], [us[i + 1], ys[j + 1]], [us[i], ys[j + 1]]], c);
}
function plat(t, poly, y, haut) { // sol ou plafond, maillé
  const xs = [...new Set(poly.map((p) => p[0]))].sort((a, b) => a - b), zs = [...new Set(poly.map((p) => p[1]))].sort((a, b) => a - b), X = xs.slice(1).flatMap((b, i) => pas(xs[i], b, 28).slice(1)), Z = zs.slice(1).flatMap((b, i) => pas(zs[i], b, 28).slice(1)); X.unshift(xs[0]); Z.unshift(zs[0]);
  const N = [0, haut ? 1 : -1, 0], biais = poly.length === 5; const cx = (xs[0] + xs.at(-1)) / 2, cz = (zs[0] + zs.at(-1)) / 2;
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) {
    let c = [[X[i], Z[j]], [X[i], Z[j + 1]], [X[i + 1], Z[j + 1]], [X[i + 1], Z[j]]]; const mx = (X[i] + X[i + 1]) / 2, mz = (Z[j] + Z[j + 1]) / 2;
    if (biais) { c = rogne(c, poly); if (c.length < 3) continue; } else if (!dansPoly(mx, mz, poly)) continue;
    for (let k = 1; k < c.length - 1; k++) for (const q of haut ? [c[0], c[k], c[k + 1]] : [c[0], c[k + 1], c[k]]) { t.p.push(q[0], y, q[1]); t.n.push(...N); t.u.push(q[0], -q[1]); t.c.push(biais ? [cx, y, cz] : [mx, y, mz]); }
  }
}
function rogne(c, poly) { // découpe convexe (poly horaire, z vers le bas)
  for (let i = 0; i < poly.length && c.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], s = (p) => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]), r = []; for (let k = 0; k < c.length; k++) { const p = c[k], q = c[(k + 1) % c.length], a = s(p), b = s(q); if (a >= -1e-6) r.push(p); if ((a > 1e-6 && b < -1e-6) || (a < -1e-6 && b > 1e-6)) { const t = a / (a - b); r.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } c = r; }
  return c;
}
function monter(b, parent, x, y, z, rot, mats, piece, props = {}, ombre = true) { // pose un Atelier dans la scène
  const g = new THREE.Group(); g.position.set(x * M, y * M, z * M); g.rotation.y = (rot * Math.PI) / 180; g.updateMatrixWorld(true); parent.updateWorldMatrix(true, false); g.matrixWorld.multiplyMatrices(parent.matrixWorld, g.matrix);
  const { parts, extra } = b.fin ? b.fin() : b;
  for (const [slot, geom] of Object.entries(parts)) {
    const mat = typeof mats === 'function' ? mats(slot) : mats[slot], m = new THREE.Mesh(geom, mat.mat || (mat.isMaterial ? mat : materiau(mat.cle ? matDe(mat.cle) : mat)));
    Object.assign(m.userData, props, { slot }, mat.cle && { cle: mat.cle }); if (mat.cle) surfaces.push(m);
    if (!m.material.isMeshBasicMaterial) cuireObjet(geom, g.matrixWorld, piece); const net = slot === 'verre' || slot === 'lampe'; m.castShadow = ombre && !net; m.receiveShadow = !net; g.add(m);
  }
  parent.add(g); return { g, extra };
}
function cuireObjet(geom, mat, piece) {
  const p = geom.attributes.position.clone().applyMatrix4(mat), n = geom.attributes.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(mat));
  geom.setAttribute('bake', new THREE.BufferAttribute(cuire(p.array, n.array, p.count, piece, false), 3));
}

// ---------------- architecture ----------------
function batir() {
  for (const [k, P] of Object.entries(PIECES)) {
    const g = (parPiece[k] = new THREE.Group()), v = (parPiece[k + '+'] = new THREE.Group()); gFixe.add(g); gVisite.add(v); const poly = P.poly, bo = new Atelier(), co = new Atelier();
    let t = vide(); plat(t, poly, 0, true); ajoute(g, t, k, { cle: 'sol.' + k, piece: k, nom: 'Sol', aire: Math.abs(aire(poly)) / 1e4, genre: 'sol' });
    t = vide(); plat(t, poly, P.h, false); ajoute(g, t, k, { cle: 'plafond.' + k, piece: k, nom: 'Plafond', aire: Math.abs(aire(poly)) / 1e4, genre: 'plafond' });
    poly.forEach((A, i) => {
      const B = poly[(i + 1) % poly.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-d[1], 0, d[0]], trous = percements(A, B); t = vide(); let u = 0, S0 = 0;
      const f = (a, b, y0, y1) => { if (b - a > 0.05 && y1 - y0 > 0.05) { faceMur(t, A, d, n, a, b, y0, y1); S0 += ((b - a) * (y1 - y0)) / 1e4; } };
      for (const o of trous) { f(u, o.a, 0, P.h); f(o.a, o.b, 0, Math.min(o.y0, P.h)); f(o.a, o.b, o.y1, P.h); u = o.b; } f(u, L, 0, P.h);
      ajoute(g, t, k, { cle: `mur.${k}.${i}`, piece: k, nom: NOMS_MURS[k]?.[i] || 'Mur', aire: S0, genre: 'mur', seg: [A, B], n });
      // plinthes et corniches, dans le repère du mur (x le long, z vers la pièce)
      const rot = (Math.atan2(n[0], n[2]) * 180) / Math.PI, base = (bb, slot, a, b, y, h, e, z = 0) => { const c = (a + b) / 2; bb.box(slot, 0, 0, 0, b - a, h, e); const G = bb.parts[slot].at(-1), m4 = new THREE.Matrix4().makeRotationY((rot * Math.PI) / 180); G.translate(0, 0, z); G.applyMatrix4(m4); G.translate(A[0] + d[0] * c, y, A[1] + d[1] * c); };
      if (P.plinthe) { let a = 0; for (const o of [...trous.filter((q) => q.y0 < 1), { a: L, b: L }]) { const m = o.a < L ? 7 : 0; if (o.a - m - a > 1) base(bo, 'bois', a, o.a - m, 0, P.plinthe, 1.4); a = o.b + (o.o && o.o.type !== 'libre' ? 7 : 0); } }
      if (P.corniche) { base(co, 'bois', 0, L, P.h - 11, 3, 2.5); base(co, 'bois', 0, L, P.h - 8, 4, 5); base(co, 'bois', 0, L, P.h - 4, 4, 11); }
    });
    if (P.plinthe) monter(bo, g, 0, 0, 0, 0, { bois: { cle: 'boiseries' } }, k, { nom: 'Plinthes', piece: k, genre: 'bois' }, false);
    if (P.corniche) { const r = monter(co, v, 0, 0, 0, 0, { bois: { cle: 'plafond.' + k } }, k, { nom: 'Moulures', piece: k, genre: 'bois' }, false); r.g.name = 'moulures'; }
  }
  // seuils
  for (const o of OUVERTURES) if (['porte', 'baie', 'entree', 'pf'].includes(o.type)) { const t = vide(), [a, b, c, d] = o.r; plat(t, [[a, b], [c, b], [c, d], [a, d]], 0, true); ajoute(gFixe, t, o.type === 'pf' ? 'sejour' : 'entree', { cle: o.type === 'pf' ? 'sol.balcon' : 'sol.entree', piece: 'entree', nom: 'Seuil', genre: 'seuil' }); const q = gFixe.children.at(-1); q.userData.pour = zones(o); reperes.push(q); }
  // poché : dessus des murs + masque d'ombre
  for (const m of MURS) {
    const s = new THREE.Shape(polyDe(m).map(([x, z]) => new THREE.Vector2(x * M, z * M)));
    if (m.y[1] === HP) { const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); const c = new THREE.Mesh(g, encre()); c.position.y = HP * M; c.userData.bb = bornes(polyDe(m)); gFixe.add(c); poches.push(c); }
    const e = new THREE.ExtrudeGeometry(s, { depth: (m.y[1] - m.y[0]) * M, bevelEnabled: false }); e.rotateX(Math.PI / 2); const o = new THREE.Mesh(e, fixe('ombre', () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }))); o.position.y = m.y[1] * M; o.castShadow = true; o.renderOrder = -1; gFixe.add(o);
  }
  for (const [k, P] of Object.entries(PIECES)) {
    const n = P.poly.length, E = P.poly.map((A, i) => { const B = P.poly[(i + 1) % n], L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = (B[1] - A[1]) / L, nz = -(B[0] - A[0]) / L; return [A[0] + nx * 8, A[1] + nz * 8, (B[0] - A[0]) / L, (B[1] - A[1]) / L]; });
    const ext = E.map((e, i) => { const p = E[(i + n - 1) % n], det = p[2] * e[3] - p[3] * e[2]; if (Math.abs(det) < 1e-6) return [e[0], e[1]]; const t = ((e[0] - p[0]) * e[3] - (e[1] - p[1]) * e[2]) / det; return [p[0] + p[2] * t, p[1] + p[3] * t]; });
    const s = new THREE.Shape(ext.map(([x, z]) => new THREE.Vector2(x * M, z * M))); s.holes.push(new THREE.Path(P.poly.map(([x, z]) => new THREE.Vector2(x * M, z * M)))); const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); const c = new THREE.Mesh(g, encre()); c.position.y = P.h * M; c.userData.piece = k; gFixe.add(c); poches.push(c);
  }
  const toit = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.1, 11.4), FIXE.ombre); toit.position.set(3.1, HP * M + 0.06, 1.65); toit.castShadow = true; gVisite.add(toit);
  // retombée du plafond de la cuisine au-dessus de l'évier, poutre du séjour
  const cui = new Atelier(); cui.box('pl', 135.5, 240, 0, 271, 13, 37); monter(cui, parPiece['cuisine+'], 0, 0, 0, 0, { pl: { cle: 'plafond.cuisine' } }, 'cuisine', { nom: 'Plafond', piece: 'cuisine', genre: 'plafond' }, false);
  const pou = new Atelier(); pou.box('pl', 622, 240, -12, 449, 28, 30); for (const z of [-17, 18]) pou.box('pl', 622, 260, z, 449, 8, 5); monter(pou, parPiece['sejour+'], 0, 0, 0, 0, { pl: { cle: 'plafond.sejour' } }, 'sejour', { nom: 'Poutre', piece: 'sejour', genre: 'plafond' }, false);
  for (const o of OUVERTURES) menuiserie(o);
  const nb = gFixe.children.length; balcon(); exterieur.push(...gFixe.children.slice(nb)); decor();
}
const bornes = (p) => { const x = p.map((q) => q[0]), z = p.map((q) => q[1]); return [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)]; };

const portes = {}, reperes = [], exterieur = [];
const zones = (o) => Object.keys(PIECES).filter((k) => { const q = bornes(PIECES[k].poly); return o.r[2] >= q[0] - 1 && o.r[0] <= q[2] + 1 && o.r[3] >= q[1] - 1 && o.r[1] <= q[3] + 1 && PIECES[k].poly.some((A, i) => percements(A, PIECES[k].poly[(i + 1) % PIECES[k].poly.length]).some((t) => t.o === o)); });
function menuiserie(o) {
  const nb = gFixe.children.length; menuiserie2(o); const p = zones(o);
  for (const g of gFixe.children.slice(nb)) { g.userData.pour = p; reperes.push(g); }
}
function menuiserie2(o) {
  const [x0, z0, x1, z1] = o.r, b = new Atelier(), h = o.y[1], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, mats = { porte: { cle: 'portes' }, bois: { cle: 'boiseries' }, fen: { cle: 'fenetres' }, verre: { mat: verre() }, pierre: { k: 'peinture', c: '#d9d2c2' }, fer: { k: 'peinture', c: '#23211f', f: 'satin' }, bouton: { k: 'peinture', c: '#f2efe6', f: 'brillant' }, laiton: { k: 'metal', c: '#a88644' } };
  if (o.type === 'porte' || o.type === 'baie' || o.type === 'entree') {
    const enX = x1 - x0 > z1 - z0, W = enX ? x1 - x0 : z1 - z0, T = enX ? z1 - z0 : x1 - x0, rot = enX ? 0 : 90, c = o.type === 'baie' ? 2.5 : 3.5;
    for (const s of [-1, 1]) { b.box('bois', s * (W / 2 - c / 2), 0, -T / 2 - 0.4, c, h, T + 0.8); for (const f of [-1, 1]) b.box('bois', s * (W / 2 + 2.5), 0, f > 0 ? T / 2 : -T / 2 - 1.6, 7, h + 4, 1.6); }
    b.box('bois', 0, h - c, -T / 2 - 0.4, W - 2 * c, c, T + 0.8); for (const f of [-1, 1]) b.box('bois', 0, h - 1, f > 0 ? T / 2 : -T / 2 - 1.6, W, 7, 1.6);
    const props = { nom: 'Encadrement', piece: 'entree', genre: 'bois', ouv: o.id }; monter(b, gFixe, cx, 0, cz, rot, mats, null, props, false);
    if (o.type === 'baie') return;
    const vantail = (L, H, poi = true) => { const v = new Atelier(); v.box('porte', L / 2, 0.8, -2, L, H, 4); for (const f of [2, -2.7]) { const pan = (y, hh) => { v.box('porte', L / 2, y, f, L - 20, hh, 0.7, { r: 0.3 }); v.box('porte', L / 2, y + 3, f + (f > 0 ? 0.5 : -0.5), L - 26, hh - 6, 0.7, { r: 0.3 }); }; pan(12, 52); pan(70, 18); pan(94, H - 106); }
      if (poi) for (const f of [1, -1]) v.cyl('laiton', L - 5, 102, f * 2, 2.4, 0.6, { rot: [f * Math.PI / 2, 0, 0], seg: 18 }).cyl('laiton', L - 5, 102, f * 2, 0.8, 4, { rot: [f * Math.PI / 2, 0, 0], seg: 10 }).sph('bouton', L - 5, 102, f * 7.5, 2.8, [1, 1, 0.85], 18); return v; };
    if (o.type === 'porte') { const L = W - 2 * c - 0.4, pi = pieceDe(o.gond[0] + o.vers[0] * 30, o.gond[1] + o.vers[1] * 30); const r = monter(vantail(L, h - c - 1.2), gFixe, o.gond[0], 0, o.gond[1], 0, mats, pi, { nom: o.nom, piece: pi, genre: 'porte', porte: o.id }); const an = ([dx, dz]) => Math.atan2(-dz, dx); portes[o.id] = { g: r.g, ouvert: an(o.vers), ferme: an(o.libre), o }; r.g.rotation.y = etat.v.opts['f:' + o.id] ? portes[o.id].ferme : portes[o.id].ouvert; }
    else { const L = (W - 2 * c) / 2; for (const s of [-1, 1]) monter(vantail(L - 0.3, h - c - 1.2, s > 0), gFixe, cx + s * (L), 0, 690, s > 0 ? 180 : 0, mats, 'entree', { nom: o.nom, piece: 'entree', genre: 'porte' }); }
    return;
  }
  if (!o.ext) { if (o.id === 'f-wc-b') { const w = new Atelier(), hh = o.y[1] - o.y[0]; w.box('fen', 0, 0, 0, 28, 4, 5).box('fen', 0, hh - 4, 0, 28, 4, 5).box('fen', -12, 4, 0, 4, hh - 8, 5).box('fen', 12, 4, 0, 4, hh - 8, 5).box('verre', 0, 4, 2, 20, hh - 8, 0.6); monter(w, gFixe, -49, o.y[0], 710, 0, mats, 'wc', { nom: 'Fenêtre WC', piece: 'wc', genre: 'fenetre' }, false);
      // embrasure biaise
      const t = vide(), y0 = o.y[0], y1 = o.y[1], q = (a, c, n) => { quad(t, [[a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]]], n, [[0, y0], [40, y0], [40, y1], [0, y1]], [-45, 195, 690]); }; q([-63, 711], [-43.8, 664], [0.93, 0, 0.38]); q([-22.7, 687], [-35, 711], [-0.9, 0, -0.45]);
      for (const [y, n] of [[y0, 1], [y1, -1]]) { const p = [[-43.8, 664], [-63, 711], [-35, 711], [-22.7, 687], [-43.8, 687]]; const P = n > 0 ? p : [...p].reverse(); for (let i = 1; i < 4; i++) for (const k of [0, i, i + 1]) { t.p.push(P[k][0], y, P[k][1]); t.n.push(0, n, 0); t.u.push(...P[k]); t.c.push([-45, 195, 690]); } }
      ajoute(gFixe, t, 'wc', { cle: 'mur.wc.3', piece: 'wc', nom: 'Embrasure', genre: 'seuil' }); } return; }
  const e = o.ext, W = e[0] ? z1 - z0 : x1 - x0, T = 30, rot = (Math.atan2(-e[0], -e[1]) * 180) / Math.PI, y0 = o.y[0], H = o.y[1] - y0, piece = o.id.includes('sej') ? 'sejour' : o.id.includes('ch1') ? 'chambre1' : o.id.includes('ch2') ? 'chambre2' : 'cuisine';
  const px = e[0] ? (e[0] > 0 ? x0 : x1) : cx, pz = e[1] ? (e[1] > 0 ? z0 : z1) : cz, bas = o.type === 'pf' ? 45 : 0;
  // dormant + ouvrants
  for (const s of [-1, 1]) { b.box('fen', s * (W / 2 - 2.5), 0, -7, 5, H, 7); const l = W / 2 - 5.5, x = s * (l / 2 + 0.5); for (const q of [-1, 1]) b.box('fen', x + q * (l / 2 - 2.8), 5, -6, 5.6, H - 10, 5); b.box('fen', x, 5, -6, l - 11, bas || 6, 5).box('fen', x, H - 11, -6, l - 11, 6, 5).box('fen', x, 5 + (H - 10) * 0.72, -5, l - 11, 2.4, 3); if (bas) b.box('fen', x, 14, -2, l - 20, 26, 1.8, { r: 0.6 }); b.box('verre', x, 5 + (bas || 6), -3.8, l - 11, H - 16 - (bas || 6), 0.6); }
  b.box('fen', 0, H - 5, -7, W - 10, 5, 7).box('fen', 0, 0, -7, W - 10, 5, 7).box('fen', 0, 5, -1.2, 3.4, H - 10, 1.6).cyl('laiton', 0, Math.min(H * 0.45, 105 - Math.min(y0, 60)), 0.4, 1, 9, { seg: 10 });
  for (const s of [-1, 1]) b.box('pierre', s * (W / 2 + 0.4), 0, -T, 1, H, T - 7); b.box('pierre', 0, H, -T, W, 1, T - 7).box('pierre', 0, -1, -T - 3, W + 4, 1, T - 4);
  for (const s of [-1, 1]) b.box('bois', s * (W / 2 + 3), bas || y0 < 80 ? -y0 : -8, 0, 8, H + 8 + (y0 < 80 ? y0 : 8), 1.6); b.box('bois', 0, H - 0.5, 0, W, 8.5, 1.6); if (y0 > 1) b.box('bois', 0, -4, 0, W, 4, 3);
  if (o.garde) { b.box('fer', 0, 40, -22, W, 3, 4); b.box('fer', 0, 5, -21, W, 1.4, 1.4); for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(11, 0.7, 6, 28); g.translate(-W / 2 + (W * (i + 0.5)) / 4, 20, -20); b.uv(g, 10, 1); b.add('fer', g); } }
  monter(b, gFixe, px, y0, pz, rot, mats, piece, { nom: o.nom, piece, genre: 'fenetre' });
}
function balcon() {
  const [x0, z0, x1, z1] = BALCON.r, t = vide(); plat(t, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], -3, true); const g = geo(t); g.setAttribute('bake', new THREE.BufferAttribute(new Float32Array(t.p.length).fill(0.5), 3)); const s = new THREE.Mesh(g, materiau(matDe('sol.balcon'))); s.receiveShadow = true; Object.assign(s.userData, { cle: 'sol.balcon', nom: 'Sol du balcon', piece: 'balcon', genre: 'sol', aire: 6.83 }); surfaces.push(s); gFixe.add(s);
  const b = new Atelier(), cote = (L, dx) => { b.box('fer', dx, 97, -1.5, L, 3, 3).box('fer', dx, 80, -0.6, L, 1.2, 1.2).box('fer', dx, 6, -0.6, L, 1.2, 1.2); const n = Math.round(L / 28); for (let i = 0; i <= n; i++) b.box('fer', dx - L / 2 + (L * i) / n, 0, -0.8, 1.6, 97, 1.6); for (let i = 0; i < n; i++) { const x = dx - L / 2 + (L * (i + 0.5)) / n; for (const [y, r] of [[58, 11], [28, 11], [88.5, 5.5]]) { const g2 = new THREE.TorusGeometry(r, 0.7, 5, 20); g2.translate(x, y, 0); b.uv(g2, 10, 1); b.add('fer', g2); } } };
  cote(z1 - z0, 0); const fer = { fer: { k: 'peinture', c: '#23211f', f: 'satin' } }, m = monter(b, gFixe, x1 - 4, -3, (z0 + z1) / 2, 90, fer, 'sejour', { nosel: 1 }, true);
  for (const z of [z0 + 3, z1 - 3]) { const c = new Atelier(); const L = x1 - x0 - 6; c.box('fer', 0, 97, -1.5, L, 3, 3).box('fer', 0, 6, -0.6, L, 1.2, 1.2); for (let i = 0; i <= 7; i++) c.box('fer', -L / 2 + (L * i) / 7, 0, -0.8, 1.6, 97, 1.6); monter(c, gFixe, (x0 + x1) / 2, -3, z, 0, fer, 'sejour', { nosel: 1 }, true); }
  m.g.traverse((q) => { q.raycast = () => {}; });
  // façade vue du balcon
  const f = vide(), A = [x0, z1], d = [0, -1], n = [1, 0, 0], tr = OUVERTURES.filter((o) => o.type === 'pf').map((o) => [z1 - o.r[3], z1 - o.r[1], o.y[1]]).sort((p, q) => p[0] - q[0]); let u = 0; for (const [a, c, h] of tr) { faceMur(f, A, d, n, u, a, -10, 320); faceMur(f, A, d, n, a, c, h, 320); u = c; } faceMur(f, A, d, n, u, z1 - z0, -10, 320);
  const fg = geo(f); fg.setAttribute('bake', new THREE.BufferAttribute(new Float32Array(f.p.length).fill(0.35), 3)); const fm = new THREE.Mesh(fg, materiau({ k: 'peinture', c: '#d8ccb2' })); fm.receiveShadow = true; fm.userData.nosel = 1; gVisite.add(fm);
}
function decor() { // arrière-plan flou : arbres et immeubles, vu par les fenêtres
  const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const g = c.getContext('2d'), ciel = g.createLinearGradient(0, 0, 0, 512); ciel.addColorStop(0, '#b9cfe0'); ciel.addColorStop(0.55, '#e4ebee'); ciel.addColorStop(1, '#d6d3c8'); g.fillStyle = ciel; g.fillRect(0, 0, 2048, 512); let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.filter = 'blur(2px)'; for (let x = -20; x < 2048;) { const w = 90 + r() * 120, h = 210 + r() * 90, y = 470 - h; g.fillStyle = ['#d9cdb4', '#e2d8c4', '#cfc2a9', '#dcd3c3'][(r() * 4) | 0]; g.fillRect(x, y, w, 512); g.fillStyle = '#7f8790'; g.fillRect(x, y - 24, w, 26); g.fillStyle = '#6f747a'; for (let i = x + 12; i < x + w - 16; i += 24) for (let j = y + 14; j < 480; j += 38) g.fillRect(i, j, 10, 22); x += w; }
  g.filter = 'blur(5px)'; for (let i = 0; i < 420; i++) { const x = r() * 2048, q = r(); if (Math.sin(x / 160) < -0.35) continue; g.fillStyle = ['#5e7a48', '#7b9458', '#48633a', '#8da565'][(r() * 4) | 0]; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(x, 380 + q * 130, 24 + r() * 26, 18 + r() * 20, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; const m = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 22, 48, 1, true), fixe('decor', () => new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, toneMapped: false }))); m.position.set(3, 1.5, 1.5); m.raycast = () => {}; gVisite.add(m);
}

// ---------------- meubles ----------------
const slotMat = (it) => (slot) => slot === 'verre' ? { mat: verre() } : slot === 'lampe' ? { mat: lampe() } : it.m?.[slot] || (it.s?.[slot] && !it.perso?.[slot] ? { cle: it.s[slot] } : MAT_SLOT[slot] || { k: 'peinture', c: '#d9d4ca' });
export const cleSlot = (it, slot) => (it.m?.[slot] ? null : it.s?.[slot] || null);
export const matSlot = (it, slot) => { const c = cleSlot(it, slot); return it.m?.[slot] || (c ? matDe(c) : MAT_SLOT[slot]) || { k: 'peinture', c: '#d9d4ca' }; };
export function versLocal(it, x, z) { const a = (it.rot * Math.PI) / 180, dx = x - it.x, dz = z - it.z; return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a) + it.P / 2]; }
function monterMeuble(it, tous) {
  const o = { ...it.o, poignee: etat.v.opts.poignee };
  if (o.trouDe) { const s = tous.find((q) => q.id === o.trouDe); if (s && TYPES[s.t] === TYPES.evier) { const [x, z] = versLocal(it, s.x, s.z); o.trous = [[x, z - s.P / 2, s.L - 1.6, s.P - 1.6, 3]]; } }
  if (o.rond && etat.v.opts.bar !== 'arrondi') delete o.rond;
  if (it.id === 'k-bar' && etat.v.opts.bar === 'arrondi') it = { ...it, L: it.L - 26, z: it.z - 13 };
  const b = construire(it.t, it.L, it.P, it.H, o), g = new THREE.Group(), a = (it.rot * Math.PI) / 180; gMeubles.add(g);
  const r = monter(b, g, it.x - (Math.sin(a) * it.P) / 2, it.e, it.z - (Math.cos(a) * it.P) / 2, it.rot, slotMat(it), pieceDe(it.x, it.z) || it.p, { id: it.id, piece: it.p, nom: it.nom, ...(it.nosel && { nosel: 1 }) });
  for (const x of b.extra) {
    if (x.miroir) { const mi = new Reflector(x.rond ? new THREE.CircleGeometry((x.miroir[0] * M) / 2, 64) : new THREE.PlaneGeometry(x.miroir[0] * M, x.miroir[1] * M), { textureWidth: 1024, textureHeight: 1024, multisample: mobile ? 0 : 4, color: 0xbfc3c1 }); mi.position.set(0, x.y * M, x.z * M + 0.001); mi.userData = { id: it.id, nom: it.nom, slot: 'cadre', piece: it.p, glace: 1 }; r.g.add(mi); }
    if (x.repere) { const sp = new THREE.Sprite(repere(x.repere, x.n)); sp.scale.setScalar(0.2); sp.position.set(0, x.y * M, x.z * M + 0.02); sp.renderOrder = 9; sp.userData = { id: it.id, nom: it.nom, piece: it.p, slot: 'corps' }; r.g.add(sp); }
  }
  g.userData = { id: it.id, piece: pieceDe(it.x, it.z) || it.p }; objets.set(it.id, g); return g;
}
const REP = { prise: ['#1f5fbf', 'P'], inter: ['#c77700', 'I'], rj45: ['#6a3fa0', 'RJ'], '20A': ['#b3261e', '20'], '32A': ['#b3261e', '32'], eau: ['#0b7f8c', 'E'], lumiere: ['#c77700', 'S'] };
export const COUL_REP = REP;
function repere(v, n) { return fixe('rep' + v + n, () => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), [f, l] = REP[v] || REP.prise; g.fillStyle = f; g.beginPath(); g.arc(48, 48, 42, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '600 38px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n > 1 && v !== 'rj45' ? n + l : l, 48, 51); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false }); }); }
function retirer(id) { const g = objets.get(id); if (!g) return; g.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); if (m.dispose) m.dispose(); const i = surfaces.indexOf(m); if (i >= 0) surfaces.splice(i, 1); } }); g.removeFromParent(); objets.delete(id); }
const signatures = new Map();
export function majMeubles() {
  const tous = meubles(), vus = new Set(), op = etat.v.opts;
  for (const it of tous) { vus.add(it.id); const src = it.o?.trouDe && tous.find((q) => q.id === it.o.trouDe), sig = JSON.stringify([it, op.bar, op.poignee, src && [src.t, src.x, src.z, src.L, src.P]]); if (signatures.get(it.id) === sig && objets.has(it.id)) continue; retirer(it.id); try { monterMeuble(it, tous); signatures.set(it.id, sig); } catch (e) { console.error('meuble', it.id, e); } }
  for (const id of [...objets.keys()]) if (!vus.has(id)) { retirer(id); signatures.delete(id); } ombres();
  visibilites(); surligner();
}
export function majMatieres() { for (const m of surfaces) if (m.userData.cle) m.material = materiau(matDe(m.userData.cle)); demander(); }

// ---------------- lumière du jour ----------------
const EXPO = { sejour: 1.08, entree: 1.28, wc: 1.28, sdb: 1.25, chambre2: 1.22, chambre1: 1.12 }; // l'œil s'habitue aux pièces sombres
export function majLumiere() {
  const { heure, saison, lampes } = etat.v.opts, dec = ({ hiver: -21, mi: 4, ete: 22 }[saison] * Math.PI) / 180, lat = 0.8533, dH = ({ hiver: 0.86, mi: 1.86, ete: 1.9 }[saison]), ha = ((heure - 12 - dH) * 15 * Math.PI) / 180;
  const sinH = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha), h = Math.asin(sinH), az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha)), phi = az - (NORD_PLAN * Math.PI) / 180;
  const jour = THREE.MathUtils.smoothstep(h, -0.12, 0.35), bas = 1 - THREE.MathUtils.smoothstep(h, 0.02, 0.45);
  soleil.position.set(3 + Math.sin(phi) * Math.cos(h) * 20, Math.max(0.05, sinH) * 20, 1.5 - Math.cos(phi) * Math.cos(h) * 20); soleil.intensity = h > 0 ? 4.2 * THREE.MathUtils.smoothstep(h, 0, 0.25) : 0; soleil.color.setRGB(1, 0.95 - bas * 0.22, 0.86 - bas * 0.42);
  const maq = S.mode !== 'visite', soir = lampes ? 1 : 0;
  LUM.uCiel.value.setRGB(1 + bas * 0.02, 1, 1.05 - bas * 0.05).multiplyScalar(jour * (maq ? 1.6 : 4.4)); LUM.uLampe.value.setRGB(1, 0.87, 0.71).multiplyScalar(soir * (jour > 0.6 ? 0.55 : 1.15)); LUM.uAmb.value = maq ? 0.3 + 0.45 * jour : 0.03 + 0.16 * jour;
  FIXE.lampe?.color.set(soir ? '#fff3dc' : '#d8d2c4'); FIXE.decor?.color.setRGB(0.08 + 1.0 * jour, 0.1 + (0.98 - bas * 0.1) * jour, 0.2 + (0.9 - bas * 0.2) * jour); rendu.toneMappingExposure = maq ? 1 : 1.42 * (EXPO[pieceDe(vis.pos.x * 100, vis.pos.z * 100)] || 1); rendu.shadowMap.needsUpdate = true; demander();
}

// ---------------- caméras ----------------
const vise = new V3(), vis = { yaw: 0, pitch: 0, pos: new V3(), touches: new Set(), joy: [0, 0] }; let anim = null;
function fov() { const r = cam.aspect; cam.fov = S.mode === 'visite' ? (r < 0.8 ? 82 : r < 1.3 ? 70 : 60) : S.mode === 'plan' ? 14 : 34; cam.near = S.mode === 'visite' ? 0.06 : 0.4; cam.far = S.mode === 'plan' ? 160 : 70; const w = toile.clientWidth || 2, h = toile.clientHeight || 2; if (S.mode === 'visite') cam.clearViewOffset(); else cam.setViewOffset(w, h, 0, -46, w, h); cam.updateProjectionMatrix(); }
function cadrer(bb, dir) { const [x0, z0, x1, z1] = bb.map((v) => v * M), f = (cam.fov * Math.PI) / 360, w = x1 - x0, d = z1 - z0; const c = new V3((x0 + x1) / 2, S.mode === 'plan' ? 0 : 0.9, (z0 + z1) / 2), H = S.mode === 'plan' ? 0 : 2.2; const dist = Math.max((d * 0.5 + H * 0.45) / Math.tan(f), (w * 0.5 + 0.2) / (Math.tan(f) * cam.aspect)) * (1 + 60 / Math.max(300, toile.clientHeight)) * (S.mode === 'plan' ? 1.08 : 0.98) + (S.mode === 'plan' ? 2.7 : d * 0.25 + (S.piece ? 0.7 : 0)); return [c.clone().addScaledVector(dir.normalize(), dist), c]; }
function voler(pos, cible, fin) { if (calme) { cam.position.copy(pos); vise.copy(cible); orb.target.copy(cible); cam.lookAt(cible); fin?.(); demander(); return; } anim = { t: 0, p0: cam.position.clone(), p1: pos, c0: vise.clone(), c1: cible, fin }; }
export function vue(mode, piece) {
  const change = mode !== S.mode; S.mode = mode; S.piece = piece || null; anim = null; fov(); orb.enabled = mode !== 'visite'; orb.enableRotate = mode === 'maquette'; orb.mouseButtons.LEFT = mode === 'plan' ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; orb.touches.ONE = mode === 'plan' ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
  visibilites(); if (change) majLumiere();
  if (mode === 'visite') { const v = VUES[piece || 'cuisine'], o = new V3(v.oeil[0] * M, v.oeil[2] * M, v.oeil[1] * M), d = new V3(v.vers[0] * M, v.vers[1] * M, v.vers[2] * M).sub(o).normalize(); vis.pos.copy(o); vis.yaw = Math.atan2(-d.x, -d.z); vis.pitch = Math.asin(d.y); S.piece = piece || 'cuisine'; cam.rotation.order = 'YXZ'; }
  else { const bb = piece ? bornes(PIECES[piece].poly) : [-295, -388, 987, 717], m = piece ? 18 : 10, q = [bb[0] - m, bb[1] - m, bb[2] + m, bb[3] + m], [p, c] = cadrer(q, mode === 'plan' ? new V3(0, 1, 0.0001) : new V3(...(piece ? VUES[piece].dir || [0.25, 1, 0.72] : [0.12, 1, 0.62]))); if (change) { cam.position.copy(p); vise.copy(c); orb.target.copy(c); cam.lookAt(c); orb.update(); } else voler(p, c); }
  surligner(); demander();
}
function visibilites() {
  const v = S.mode === 'visite', f = v ? null : S.piece, op = etat.v.opts; gVisite.visible = v;
  for (const k of Object.keys(PIECES)) { parPiece[k].visible = !f || f === k; parPiece[k + '+'].visible = v; } gVisite.traverse((g) => { if (g.name === 'moulures') g.visible = op.moulures; });
  for (const g of objets.values()) g.visible = !f || g.userData.piece === f;
  for (const c of poches) c.visible = c.userData.piece ? f === c.userData.piece : !v && !f;
  for (const g of reperes) g.visible = !f || g.userData.pour.includes(f); for (const g of exterieur) g.visible = !f;
  if (scene) scene.background = v ? null : cadre; demander();
}
function bloque(x, z) { // collisions de la visite
  const X = x * 100, Z = z * 100, r = 17;
  for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (!pieceDe(X + dx, Z + dz) && !OUVERTURES.some((o) => ['porte', 'baie', 'libre', 'pf'].includes(o.type) && X + dx >= o.r[0] - 1 && X + dx <= o.r[2] + 1 && Z + dz >= o.r[1] - 1 && Z + dz <= o.r[3] + 1) && !(X + dx > BALCON.r[0] && X + dx < BALCON.r[2] - 5 && Z + dz > BALCON.r[1] && Z + dz < BALCON.r[3])) return true;
  return meubles().some((m) => { if (m.H < 25 || m.e > 120 || TYPES[m.t]?.pose) return false; const [lx, lz] = versLocal(m, X, Z); return Math.abs(lx) < m.L / 2 + 8 && lz > -8 && lz < m.P + 8; });
}
function avancer(dt) {
  let f = vis.joy[1], l = vis.joy[0]; const T = vis.touches, on = (...k) => k.some((q) => T.has(q)); if (on('KeyW', 'ArrowUp')) f += 1; if (on('KeyS', 'ArrowDown')) f -= 1; if (on('KeyD')) l += 1; if (on('KeyA')) l -= 1; if (on('ArrowLeft')) { vis.yaw += dt * 1.6; demander(); bouge = performance.now(); } if (on('ArrowRight')) { vis.yaw -= dt * 1.6; demander(); bouge = performance.now(); }
  if (!f && !l) return; const v = 1.5 * dt, sx = -Math.sin(vis.yaw), sz = -Math.cos(vis.yaw), dx = (sx * f - sz * l) * v, dz = (sz * f + sx * l) * v, dedans = bloque(vis.pos.x, vis.pos.z);
  if (dedans || !bloque(vis.pos.x + dx, vis.pos.z)) vis.pos.x += dx; if (dedans || !bloque(vis.pos.x, vis.pos.z + dz)) vis.pos.z += dz; bouge = performance.now(); demander();
}
export const joystick = (x, y) => { vis.joy = [x, y]; demander(); };

// ---------------- sélection ----------------
const rayon = new THREE.Raycaster(), souris = new THREE.Vector2();
function toucher(ev) { const r = toile.getBoundingClientRect(); souris.set(((ev.clientX - r.left) / r.width) * 2 - 1, (-(ev.clientY - r.top) / r.height) * 2 + 1); rayon.setFromCamera(souris, cam); const l = rayon.intersectObjects([gFixe, gMeubles, gVisite], true); return l.filter((h) => { let o = h.object; for (let q = o; q; q = q.parent) if (!q.visible) return false; return !o.userData.nosel && (o.userData.cle || o.userData.id || o.userData.genre) && o.userData.slot !== 'verre' && !(S.mode !== 'visite' && o.userData.genre === 'plafond'); }); }
export function surligner() {
  gAide.clear(); const s = S.sel; if (!s) return demander(); const mat = fixe('trait', () => new THREE.LineBasicMaterial({ color: '#e4572e', depthTest: false, transparent: true, opacity: 0.95, toneMapped: false })); let g;
  if (s.id) { const it = meubles().find((m) => m.id === s.id); if (!it) return; g = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(it.L * M + 0.01, it.H * M + 0.01, it.P * M + 0.01)), mat); g.position.set(it.x * M, (it.e + it.H / 2) * M, it.z * M); g.rotation.y = (it.rot * Math.PI) / 180; }
  else if (s.seg) { const [A, B] = s.seg, h = PIECES[s.piece].h * M - 0.01, n = s.n, p = (q, y) => new V3(q[0] * M + n[0] * 0.012, y, q[1] * M + n[2] * 0.012); g = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([p(A, 0.01), p(B, 0.01), p(B, h), p(A, h)]), mat); }
  else if (s.genre === 'sol' && PIECES[s.piece]) g = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(PIECES[s.piece].poly.map(([x, z]) => new V3(x * M, 0.012, z * M))), mat);
  if (g) { g.renderOrder = 10; gAide.add(g); } demander();
}
export function selectionner(s) { S.sel = s; surligner(); evt.sel?.(s); }
const evt = {}; export const ecouter = (k, f) => { evt[k] = f; };
export const majPortes = () => { for (const [id, p] of Object.entries(portes)) p.g.rotation.y = etat.v.opts['f:' + id] ? p.ferme : p.ouvert; ombres(); };

function pointeur() {
  let d = null, tire = null; const doigts = new Set();
  toile.addEventListener('pointerdown', (e) => {
    doigts.add(e.pointerId); if (doigts.size > 1) { d = null; tire = null; return; } d = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; toile.focus({ preventScroll: true });
    const it = S.sel?.id && meubles().find((m) => m.id === S.sel.id); if (it && !it.fixe) { const h = toucher(e)[0]; if (h?.object.userData.id === it.id) { orb.enabled = false; tire = { it, mural: !!TYPES[it.t]?.mural, y: h.point.y, dx: it.x - h.point.x * 100, dz: it.z - h.point.z * 100, neuf: 1 }; toile.setPointerCapture(e.pointerId); } }
  });
  toile.addEventListener('pointermove', (e) => {
    if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.m = Math.max(d.m, Math.hypot(e.clientX - d.x, e.clientY - d.y), d.m);
    if (tire) { if (d.m < 5) return; const r = toile.getBoundingClientRect(); souris.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1); rayon.setFromCamera(souris, cam);
      if (tire.mural) { const h = rayon.intersectObjects(surfaces.filter((m) => m.userData.genre === 'mur' && m.parent.visible), false)[0]; if (h) { const n = h.object.userData.n, it = tire.it; evt.bouger?.(it.id, { x: +(h.point.x * 100 + (n[0] * it.P) / 2).toFixed(1), z: +(h.point.z * 100 + (n[2] * it.P) / 2).toFixed(1), rot: Math.round((Math.atan2(n[0], n[2]) * 180) / Math.PI + 360) % 360, e: Math.max(0, Math.round(h.point.y * 100 - it.H / 2)) }, tire.neuf); tire.neuf = 0; } }
      else { const p = rayon.ray.intersectPlane(new THREE.Plane(new V3(0, 1, 0), -tire.y), new V3()); if (p) { evt.bouger?.(tire.it.id, { x: Math.round(p.x * 100 + tire.dx), z: Math.round(p.z * 100 + tire.dz) }, tire.neuf); tire.neuf = 0; } } return; }
    if (S.mode === 'visite') { const k = 0.0042; vis.yaw += (e.clientX - (d.lx ?? d.x)) * k; vis.pitch = Math.max(-1.3, Math.min(1.3, vis.pitch + (e.clientY - (d.ly ?? d.y)) * k)); d.lx = e.clientX; d.ly = e.clientY; bouge = performance.now(); demander(); }
  });
  const fin = (e) => { doigts.delete(e.pointerId); if (tire) { orb.enabled = S.mode !== 'visite'; if (!tire.neuf) evt.lache?.(tire.it.id); } if (d && d.m < 6 && performance.now() - d.t < 600 && e.type === 'pointerup' && !(tire && !tire.neuf)) { const h = toucher(e)[0]; const u = h?.object.userData; if (!u) selectionner(null); else { const s = u.id ? { id: u.id, slot: u.slot, nom: u.nom } : { ...u }; if (S.mode === 'visite' && u.genre === 'sol' && S.sel?.cle === u.cle && !bloque(h.point.x, h.point.z)) { vis.pos.x = h.point.x; vis.pos.z = h.point.z; bouge = performance.now(); demander(); return (d = tire = null); } selectionner(s); } } d = null; tire = null; };
  toile.addEventListener('pointerup', fin); toile.addEventListener('pointercancel', fin);
  toile.addEventListener('wheel', (e) => { if (S.mode !== 'visite') return; e.preventDefault(); const v = -Math.sign(e.deltaY) * 0.18, x = vis.pos.x - Math.sin(vis.yaw) * v, z = vis.pos.z - Math.cos(vis.yaw) * v; if (!bloque(x, z)) { vis.pos.x = x; vis.pos.z = z; } bouge = performance.now(); demander(); }, { passive: false });
  addEventListener('keydown', (e) => { if (S.mode !== 'visite' || /input|textarea|select/i.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; vis.touches.add(e.code); if (e.code.startsWith('Arrow') && document.activeElement === toile) e.preventDefault(); });
  addEventListener('keyup', (e) => vis.touches.delete(e.code)); addEventListener('blur', () => vis.touches.clear());
}

// ---------------- démarrage et boucle ----------------
export async function demarrer(canvas, avance) {
  toile = canvas; const pause = () => new Promise((r) => setTimeout(r, 0));
  if (mobile) reglerDensite(6);
  rendu = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); rendu.toneMapping = THREE.NeutralToneMapping; rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap; rendu.shadowMap.autoUpdate = false;
  scene = new THREE.Scene(); cadre = new THREE.Color('#d9d6cf'); cam = new THREE.PerspectiveCamera(34, 1, 0.4, 70);
  const pm = new THREE.PMREMGenerator(rendu); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.95;
  scene.add(gFixe, gMeubles, gVisite, gAide);
  soleil = new THREE.DirectionalLight('#fff', 4); soleil.castShadow = true; soleil.target.position.set(3, 0.5, 1.5); const c = soleil.shadow.camera; c.left = -8.5; c.right = 8.5; c.top = 8.5; c.bottom = -8.5; c.near = 1; c.far = 40; soleil.shadow.mapSize.setScalar(mobile ? 2048 : 4096); soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.012; soleil.shadow.radius = 2.5; scene.add(soleil, soleil.target);
  orb = new OrbitControls(cam, canvas); orb.enableDamping = !calme; orb.dampingFactor = 0.12; orb.maxPolarAngle = 1.35; orb.minDistance = 1; orb.maxDistance = 60; orb.zoomToCursor = true; orb.addEventListener('change', () => { bouge = performance.now(); demander(); });
  avance?.(0.1, 'Lumière'); await pause(); preparerRebonds(); avance?.(0.3, 'Murs et sols'); await pause(); batir(); avance?.(0.55, 'Meubles'); await pause(); majMeubles(); avance?.(0.75, 'Matières'); await pause();
  const cles = [...new Set(surfaces.map((m) => m.userData.cle).filter(Boolean))]; for (let i = 0; i < cles.length; i++) { materiau(matDe(cles[i])); if (i % 4 === 3) { avance?.(0.75 + (0.23 * i) / cles.length, 'Matières'); await pause(); } } majMatieres();
  passe = new RenderPass(scene, cam); ao = new GTAOPass(scene, cam, 4, 4); ao.updateGtaoMaterial({ radius: 0.22, distanceExponent: 1.4, thickness: 1, scale: 1.1, samples: 12, distanceFallOff: 1, screenSpaceRadius: false }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, radiusExponent: 1, rings: 2, samples: 16 }); ao.blendIntensity = 0.85;
  const caches = []; ao._overrideVisibility = () => { caches.length = 0; scene.traverse((o) => { if (o.visible && (o.isLine || o.isSprite || o.userData.glace || o.userData.slot === 'verre' || o.material?.transparent || o.material === FIXE.ombre || o.material === FIXE.verre)) { o.visible = false; caches.push(o); } }); }; ao._restoreVisibility = () => { caches.forEach((o) => { o.visible = true; }); caches.length = 0; };
  composeur = new EffectComposer(rendu, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); composeur.addPass(passe); composeur.addPass(ao); composeur.addPass(new OutputPass());
  quandImage(demander); pointeur(); new ResizeObserver(taille).observe(canvas.parentElement); taille(); majLumiere(); vue('maquette'); let av = performance.now();
  rendu.setAnimationLoop((t) => {
    const dt = Math.min(0.05, (t - av) / 1000); av = t; if (document.hidden) return;
    if (S.mode === 'visite') { avancer(dt); const xp = 1.42 * (EXPO[pieceDe(vis.pos.x * 100, vis.pos.z * 100)] || 1), dx = xp - rendu.toneMappingExposure; if (Math.abs(dx) > 0.004) { rendu.toneMappingExposure += calme || Math.abs(dx) < 0.02 ? dx : dx * Math.min(1, dt * 5); demander(); } cam.position.copy(vis.pos); cam.rotation.set(vis.pitch, vis.yaw, 0); }
    else if (anim) { anim.t = Math.min(1, anim.t + dt / 0.7); const k = anim.t < 0.5 ? 4 * anim.t ** 3 : 1 - (-2 * anim.t + 2) ** 3 / 2; cam.position.lerpVectors(anim.p0, anim.p1, k); vise.lerpVectors(anim.c0, anim.c1, k); cam.lookAt(vise); orb.target.copy(vise); if (anim.t >= 1) { anim.fin?.(); anim = null; orb.update(); } bouge = t; demander(); }
    else { orb.update(); vise.copy(orb.target); }
    if (sale) { sale = false; net = false; if (t - bouge < 160) { rendu.render(scene, cam); evt.image?.(); } else { soigne(); } }
    else if (!net && t - bouge > 160) soigne();
  });
}
function soigne() { try { ao.enabled = S.mode === 'visite' || (S.mode === 'maquette' && !!S.piece); if (ao.enabled) composeur.render(); else rendu.render(scene, cam); } catch (e) { rendu.render(scene, cam); } net = true; evt.image?.(); }
function taille() { const p = toile.parentElement, w = Math.max(2, p.clientWidth), h = Math.max(2, p.clientHeight), dpr = Math.min(devicePixelRatio, mobile ? 1.75 : 2); rendu.setPixelRatio(dpr); rendu.setSize(w, h, false); composeur.setPixelRatio(dpr); composeur.setSize(w, h); cam.aspect = w / h; fov(); demander(); }
export function photo() { gAide.visible = false; composeur.render(); const p = new Promise((r) => toile.toBlob(r, 'image/jpeg', 0.93)); gAide.visible = true; demander(); return p; }
export const ecran = (x, y, z) => { const v = new V3(x * M, y * M, z * M).project(cam); return [((v.x + 1) / 2) * toile.clientWidth, ((1 - v.y) / 2) * toile.clientHeight, v.z < 1]; };
export const surfacesListe = () => surfaces; export const ombres = () => { rendu.shadowMap.needsUpdate = true; demander(); };
export const regard = () => ({ x: vis.pos.x * 100, z: vis.pos.z * 100 });
