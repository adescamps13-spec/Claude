// Constructeurs de meubles et d'équipements, paramétrés par L × P × H (cm).
// Repère local : x centré, y = 0 au bas du meuble, z = 0 au dos, face avant vers +z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const CM = 0.01;
export class Atelier {
  constructor() { this.parts = {}; this.extra = []; }
  add(slot, g) { g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); (this.parts[slot] ||= []).push(g); return this; }
  // boîte : centre x, bas y, arrière z ; g:'h' = veinage horizontal
  box(slot, x, y, z, w, h, d, o = {}) {
    if (w <= 0 || h <= 0 || d <= 0) return this;
    const g = o.r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(o.r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d);
    const G = g.index ? g.toNonIndexed() : g, p = G.attributes.position, n = G.attributes.normal, uv = G.attributes.uv, du = o.du ?? (x + z) * 0.37;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i) + x, Y = p.getY(i) + y + h / 2, Z = p.getZ(i) + z + d / 2, nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
      let a, b; if (ny > nx && ny > nz) [a, b] = [Z, X]; else if (nx > nz) [a, b] = [Z, Y]; else [a, b] = [X, Y];
      if (o.g === 'h') [a, b] = [b, a]; uv.setXY(i, (a + du) * CM, b * CM);
    }
    G.translate(x, y + h / 2, z + d / 2); if (o.rot) { G.translate(-x, -y, -z); G.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot))); G.translate(x, y, z); }
    return this.add(slot, G);
  }
  cyl(slot, x, y, z, r, h, o = {}) {
    const g = new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 28, 1, !!o.ouvert); this.uv(g, 2 * Math.PI * r, h); g.translate(0, h / 2, 0);
    if (o.rot) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot))); g.translate(x, y, z); return this.add(slot, g);
  }
  uv(g, a, b) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a * CM, u.getY(i) * b * CM); }
  sph(slot, x, y, z, r, e = [1, 1, 1], seg = 24) { const g = new THREE.SphereGeometry(r, seg, seg * 0.7 | 0); g.scale(...e); this.uv(g, 6 * r, 3 * r); g.translate(x, y, z); return this.add(slot, g); }
  tour(slot, x, y, z, pts, seg = 56) { let v = pts.map((p) => new THREE.Vector2(...p)); if (pts.lisse) v = new THREE.SplineCurve(v).getPoints(18); const g = new THREE.LatheGeometry(v, seg); this.uv(g, 100, 40); g.translate(x, y, z); return this.add(slot, g); }
  tube(slot, pts, r, seg = 24) { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.3), g = new THREE.TubeGeometry(c, seg, r, 10); this.uv(g, 100, 6 * r); return this.add(slot, g); }
  // plaque horizontale découpée (x, z), épaisseur vers le haut
  plaque(slot, y, ep, contour, trous = []) {
    const s = contour instanceof THREE.Shape ? contour : forme(contour); trous.forEach((t) => s.holes.push(t instanceof THREE.Path ? t : forme(t)));
    const g = new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: false, curveSegments: 20 }); g.rotateX(Math.PI / 2); g.translate(0, y + ep, 0);
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const h = Math.abs(n.getY(i)) > 0.5; u.setXY(i, (h ? p.getZ(i) : p.getY(i)) * CM, (h ? p.getX(i) : p.getX(i) + p.getZ(i)) * CM); }
    return this.add(slot, g);
  }
  fin() { const r = {}; for (const [k, l] of Object.entries(this.parts)) { const g = mergeGeometries(l); g.scale(CM, CM, CM); r[k] = g; } return { parts: r, extra: this.extra }; }
}
const forme = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); s.closePath(); return s; };
const arrondi = (x, z, w, d, r) => { r = Math.min(r, w / 2, d / 2); const s = new THREE.Shape(), a = x - w / 2, b = z, c = x + w / 2, e = z + d; s.moveTo(a + r, b); s.lineTo(c - r, b); s.absarc(c - r, b + r, r, -Math.PI / 2, 0); s.lineTo(c, e - r); s.absarc(c - r, e - r, r, 0, Math.PI / 2); s.lineTo(a + r, e); s.absarc(a + r, e - r, r, Math.PI / 2, Math.PI); s.lineTo(a, b + r); s.absarc(a + r, b + r, r, Math.PI, Math.PI * 1.5); return s; };

const lis = (p) => Object.assign(p, { lisse: 1 });
const J = 0.35; // jeu entre façades
// Façade(s) : cols colonnes × hauteurs de rangs (de haut en bas, en fractions)
function facades(b, slot, x, y, z, w, h, cols, rangs, o = {}) {
  const tot = rangs.reduce((a, c) => a + c, 0), W = w / cols; let top = y + h;
  rangs.forEach((q, k) => {
    const hh = (h * q) / tot, y0 = top - hh; top = y0;
    for (let i = 0; i < cols; i++) {
      const cx = x - w / 2 + W * (i + 0.5), g = o.poignee === 'gorge' && !o.haut ? 2 : 0;
      b.box(slot, cx, y0 + J / 2, z, W - J, hh - J - g, 1.9, { du: x * 1.7 + i * 23 + k * 11, g: o.g });
      const tiroir = rangs.length > 1 && hh < 45;
      if (o.poignee === 'barre') {
        if (tiroir) b.box('poignee', cx, y0 + hh - 6, z + 3.4, Math.min(W * 0.5, 30), 1, 1).box('poignee', cx - 8, y0 + hh - 6, z + 1.9, 1, 1, 2).box('poignee', cx + 8, y0 + hh - 6, z + 1.9, 1, 1, 2);
        else { const px = cx + (cols > 1 && i % 2 ? -1 : 1) * (W / 2 - 4), py = o.haut ? y0 + 5 : y0 + Math.min(hh - 28, Math.max(hh * 0.5, 80)); b.box('poignee', px, py, z + 3.4, 1, 20, 1).box('poignee', px, py + 2, z + 1.9, 1, 1, 2).box('poignee', px, py + 17, z + 1.9, 1, 1, 2); }
      } else if (o.poignee === 'bouton') {
        const px = tiroir ? cx : cx + (cols > 1 && i % 2 ? -1 : 1) * (W / 2 - 5), py = tiroir ? y0 + hh / 2 : o.haut ? y0 + 6 : y0 + hh - 8;
        b.cyl('poignee', px, py, z + 1.9, 0.6, 1.6, { rot: [Math.PI / 2, 0, 0], seg: 12 }).sph('poignee', px, py, z + 4, 1.6, [1, 1, 0.7], 14);
      }
    }
  });
}
const robinet = (b, x, y, z, h = 32, a = 18, s = 'robinet') => b.cyl(s, x, y, z, 2.4, 2).cyl(s, x, y, z, 1.4, 8)
  .tube(s, [[x, y + 5, z], [x, y + h * 0.75, z], [x, y + h, z + a * 0.3], [x, y + h, z + a * 0.7], [x, y + h * 0.72, z + a]], 1.1, 30).cyl(s, x + 2, y + 5, z, 0.8, 7, { rot: [0, 0, -Math.PI / 2 + 0.3], seg: 10 });

// vasque ronde en verre cannelé : paroi festonnée, fond épais à rayons
function cannelee(b, D, H, o) {
  const R = D / 2, n = o.n || 84, N = n * 6, fond = o.fond || 2.4, pts = Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI, r = R - 0.55 * (1 - Math.abs(Math.sin((a * n) / 2))); return [Math.cos(a) * r, R + Math.sin(a) * r]; });
  const rond = (r) => { const p = new THREE.Path(); p.absarc(0, R, r, 0, 2 * Math.PI, true); return p; }; b.plaque('cuve', 0.1, H - 0.1, pts, [rond(R - 1.3)]).plaque('culot', 0, fond, pts.map(([x, z]) => [x * 0.985, R + (z - R) * 0.985]));
  const v = [], nu = []; for (let i = 0; i < n * 2; i++) { const p = (k, r) => { const a = (k / (n * 2)) * 2 * Math.PI; return [Math.cos(a) * r, fond + (k % 2 ? 0.28 : 0.03), R + Math.sin(a) * r]; }; for (const q of [p(i, 2.6), p(i + 1, R - 1.3), p(i, R - 1.3), p(i, 2.6), p(i + 1, 2.6), p(i + 1, R - 1.3)]) { v.push(...q); nu.push(q[0] * 0.01, q[2] * 0.01); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(nu, 2)); g.computeVertexNormals(); b.add('culot', g);
  b.cyl('robinet', 0, fond, R, 3, 0.7, { r2: 2.6 }); for (const z of [-1, 0, 1]) b.box('noir', 0, fond + 0.7, R + z - 0.15, 3.2, 0.03, 0.3); robinet(b, 0, 0, -5, o.rh || 30, o.rp || 17);
}
export const TYPES = {
  // --- cuisine ---
  bas: { nom: 'Meuble bas', fam: 'Cuisine', d: [60, 58, 86], s: ['facade', 'caisson', 'poignee'], f(b, L, P, H, o) {
    const rg = { porte: [1], portes: [1], evier: [1, 3], tiroirs3: [1, 1, 2], tiroirs4: [1, 1, 1, 1], vide: [1] }[o.v || (L > 65 ? 'portes' : 'porte')];
    b.box('noir', 0, 0, 2, L - 0.2, 10, P - 9).box('caisson', 0, 10, 0, L, H - 10, P - 2.2).box('noir', 0, H - 3, P - 2.3, L - 0.4, 3, 0.4);
    facades(b, 'facade', 0, 10, P - 1.9, L, H - 10, L > 65 ? 2 : 1, rg, o);
  } },
  suspendu: { nom: 'Meuble suspendu', fam: 'Salle de bain', d: [60, 58, 51], s: ['facade', 'caisson', 'poignee'], f(b, L, P, H, o) { b.box('caisson', 0, 0, 0, L, H, P - 2); facades(b, 'facade', 0, 0, P - 1.9, L, H, L > 100 ? 2 : 1, [1, 1], o); } },
  haut: { nom: 'Meuble haut', fam: 'Cuisine', d: [80, 35, 90], s: ['facade', 'caisson', 'poignee'], f(b, L, P, H, o) {
    const n = o.n || Math.max(1, Math.round(L / 45)); b.box('caisson', 0, 0, 0, L, H, P - 2.1); facades(b, 'facade', 0, 0, P - 1.9, L, H, n, [1], { ...o, haut: 1 });
    if (o.hotte) b.box('inox', o.hotte[0], -0.6, 4, o.hotte[1], 0.8, P - 10).box('noir', o.hotte[0], -0.8, 8, o.hotte[1] - 14, 0.4, P - 18);
  } },
  colonne: { nom: 'Colonne', fam: 'Cuisine', d: [60, 60, 220], s: ['facade', 'caisson', 'poignee'], f(b, L, P, H, o) {
    const pl = o.pose ? 0 : 10; if (pl) b.box('noir', 0, 0, 2, L - 0.2, 10, P - 9);
    b.box('facade', 0, pl, 0, L, H - pl, P - 2.2); facades(b, 'facade', 0, pl, P - 1.9, L, H - pl, o.n || 1, o.rangs || [1], o);
  } },
  frigo: { nom: 'Réfrigérateur', fam: 'Cuisine', d: [60, 65, 185], s: ['corps', 'poignee'], f(b, L, P, H) {
    b.box('noir', 0, 0, 3, L - 2, 4, P - 8).box('corps', 0, 4, 0, L, H - 4, P - 6); const s = H * 0.36;
    b.box('corps', 0, 4.5, P - 5.4, L, s - 5, 5.4, { r: 1 }).box('corps', 0, s + 0.4, P - 5.4, L, H - s - 0.5, 5.4, { r: 1 });
    b.box('poignee', -L / 2 + 5, s + 8, P + 0.2, 1.6, 45, 2.4).box('poignee', -L / 2 + 5, s - 36, P + 0.2, 1.6, 28, 2.4);
  } },
  cave: { nom: 'Casier à bouteilles', fam: 'Cuisine', d: [20, 60, 253], s: ['facade'], f(b, L, P, H) {
    b.box('facade', -L / 2 + 1, 0, 0, 2, H, P).box('facade', L / 2 - 1, 0, 0, 2, H, P).box('facade', 0, 0, 0, L - 4, H, 1.5);
    const n = Math.round(H / 38); for (let i = 0; i <= n; i++) b.box('facade', 0, (i * (H - 2)) / n, 0, L - 4, 2, P, { g: 'h' });
    for (let i = 0; i < n; i++) { const y = (i * (H - 2)) / n + 2; for (const [dx, dy] of i % 3 === 2 ? [[0, 0]] : [[-4, 0], [4, 0], [0, 7]]) b.cyl(dy ? 'verreb' : 'bouteille', dx, y + 3.8 + dy, P - 32, 3.7, 20, { rot: [Math.PI / 2, 0, 0], seg: 14 }).cyl('bouteille', dx, y + 3.8 + dy, P - 12, 1.5, 8, { rot: [Math.PI / 2, 0, 0], seg: 10 }); }
  } },
  piano: { nom: 'Cuisinière', fam: 'Cuisine', d: [60, 60, 91], s: ['corps', 'poignee'], f(b, L, P, H) {
    b.box('noir', 0, 0, 4, L - 6, 9, P - 12).box('corps', 0, 9, 0, L, H - 10, P - 2).box('corps', 0, H - 2, 0, L, 2, P);
    b.box('corps', 0, H - 15, P - 2, L, 12, 2.5).box('corps', 0, 26, P - 2, L - 1, H - 42.5, 2.5).box('vitre', 0, 36, P + 0.4, L * 0.62, H - 64, 0.5).box('corps', 0, 10, P - 2, L - 1, 14.5, 2);
    const n = Math.max(5, Math.round(L / 12)); for (let i = 0; i < n; i++) b.cyl('poignee', -L / 2 + (L * (i + 0.5)) / n, H - 9, P + 0.5, 2, 2.6, { rot: [Math.PI / 2, 0, 0], seg: 18 });
    b.tube('poignee', [[-L / 2 + 6, H - 21, P + 5], [L / 2 - 6, H - 21, P + 5]], 1, 2).box('poignee', -L / 2 + 8, H - 21.6, P, 1.2, 1.2, 5).box('poignee', L / 2 - 8, H - 21.6, P, 1.2, 1.2, 5);
    const c = L > 75 ? 3 : 2; for (let i = 0; i < c; i++) for (let k = 0; k < 2; k++) { const x = (i - (c - 1) / 2) * (L * 0.86 / c), z = P * (k ? 0.7 : 0.28); b.cyl('noir', x, H, z, 4.5, 1.4).cyl('corps', x, H + 1.4, z, 2.8, 0.6); const q = Math.min(12, L / c / 2.2); for (const [w, d] of [[q * 2, 1], [1, q * 2]]) b.box('fonte', x, H + 2, z - d / 2, w, 1.4, d); for (const s of [-1, 1]) b.box('fonte', x + s * q, H, z - q, 1, 3.2, q * 2).box('fonte', x, H, z + s * q - 0.5, q * 2, 3.2, 1); }
  } },
  plaque: { nom: 'Plaque de cuisson', fam: 'Cuisine', d: [59, 52, 1], s: ['corps'], pose: 1, f(b, L, P, H) { b.box('vitre', 0, 0, 0, L, H, P, { r: 0.4 }); for (const x of [-1, 1]) for (const z of [0.28, 0.7]) b.tour('gris', (x * L) / 4, H, P * z, [[9, 0.02], [9.2, 0.05], [9.4, 0.02]]); } },
  four: { nom: 'Lave-vaisselle / four', fam: 'Cuisine', d: [60, 58, 86], s: ['corps', 'poignee'], f(b, L, P, H) { b.box('noir', 0, 0, 2, L - 1, 10, P - 9).box('corps', 0, 10, 0, L, H - 10, P - 2).box('corps', 0, 10.5, P - 2, L - 0.6, H - 24, 2).box('corps', 0, H - 13, P - 2, L - 0.6, 12.6, 2); b.tube('poignee', [[-L / 2 + 6, H - 17, P + 4], [L / 2 - 6, H - 17, P + 4]], 0.9, 2).box('poignee', -L / 2 + 8, H - 17.6, P, 1, 1, 4).box('poignee', L / 2 - 8, H - 17.6, P, 1, 1, 4); } },
  bar: { nom: 'Bloc bar', fam: 'Cuisine', d: [110, 58, 86], s: ['habillage', 'facade', 'poignee'], f(b, L, P, H, o) {
    b.box('habillage', 0, 0, 0, L, H, 2).box('habillage', L / 2 - 1, 0, 2, 2, H, P - 2).box('caisson', -1, 10, 2, L - 2, H - 10, P - 4.2).box('noir', -1, 0, 2, L - 2, 10, P - 9);
    const w = L - 60 - 2; b.box('noir', L / 2 - 2 - w / 2, H - 3, P - 2.3, w, 3, 0.4); facades(b, 'facade', L / 2 - 2 - w / 2, 10, P - 1.9, w, H - 10, 1, [1, 2], o);
  } },
  plan: { nom: 'Plan de travail', fam: 'Cuisine', d: [120, 60, 4], s: ['plan'], pose: 1, f(b, L, P, H, o) {
    const t = (o.trous || []).map(([x, z, w, d, r]) => arrondi(x, z, w, d, r ?? 2));
    if (!o.poly) return b.plaque('plan', 0, H, arrondi(0, 0, L, P, 0.3), t);
    let s = forme(o.poly);
    if (o.rond) { const [x0, x1, z0, z1] = o.rond, r = (x1 - x0) / 2; s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(x1, z0); s.lineTo(x1, z1 - r); s.absarc(x0 + r, z1 - r, r, 0, Math.PI); o.poly.slice(4).forEach((p) => s.lineTo(...p)); s.closePath(); }
    b.plaque('plan', 0, H, s, t);
  } },
  evier: { nom: 'Évier', fam: 'Cuisine', d: [44, 40, 18], s: ['cuve', 'robinet'], pose: 1, f(b, L, P, H, o) {
    // cuve sous plan : le haut (y=H) affleure le plan
    b.box('cuve', 0, 0, 0, L, 1, P).box('cuve', -L / 2 + 0.5, 0, 0, 1, H - 0.4, P).box('cuve', L / 2 - 0.5, 0, 0, 1, H - 0.4, P).box('cuve', 0, 0, 0, L, H - 0.4, 1).box('cuve', 0, 0, P - 1, L, H - 0.4, 1).cyl('robinet', 0, 1, P / 2, 3, 0.4);
    robinet(b, o.rx || 0, H, -5, o.rh || 32, 20);
  } },
  vasque: { nom: 'Vasque à poser', fam: 'Salle de bain', d: [42, 38, 13], s: ['cuve', 'robinet'], pose: 1, f(b, L, P, H, o) { if (o.v === 'cannelee') return cannelee(b, L, H, o);  b.plaque('cuve', 1, H - 1, arrondi(0, 0, L, P, Math.min(L, P) / 3), [arrondi(0, 1.6, L - 3.2, P - 3.2, Math.min(L, P) / 3 - 1.6)]); b.plaque('cuve', 0, 2, arrondi(0, 0, L, P, Math.min(L, P) / 3)); b.cyl('robinet', 0, 2, P / 2, 2.4, 0.5); robinet(b, 0, 0, -4, 26, 15); } },
  suspension: { nom: 'Suspension', fam: 'Luminaire', d: [50, 50, 90], s: ['corps'], libre: 1, f(b, L, P, H, o) {
    const r = L / 2, z = P / 2, h = Math.min(H, r * 1.08);
    if (o.v === 'boule') { b.sph('lampe', 0, r, z, r).cyl('corps', 0, 2 * r - 1, z, 3, 5); }
    else if (o.v === 'dome') { b.tour('corps', 0, 0, z, [[r, 0], [r * 0.97, r * 0.25], [r * 0.75, r * 0.6], [r * 0.35, r * 0.85], [3, r * 0.92], [3, r]]).sph('lampe', 0, r * 0.35, z, 5); }
    else { // abat-jour à lamelles superposées
      b.tour('corps', 0, h * 0.3, z, lis([[r, 0], [r * 0.98, h * 0.03], [r * 0.72, h * 0.13], [r * 0.4, h * 0.2]]));
      b.tour('corps', 0, h * 0.06, z, lis([[r * 0.44, 0], [r * 0.48, h * 0.08], [r * 0.4, h * 0.2], [r * 0.3, h * 0.24]])).tour('corps', 0, 0, z, lis([[r * 0.2, 0], [r * 0.24, h * 0.04], [r * 0.22, h * 0.1]]));
      b.tour('corps', 0, h * 0.52, z, lis([[r * 0.56, 0], [r * 0.54, h * 0.03], [r * 0.3, h * 0.1], [r * 0.16, h * 0.12]])).tour('corps', 0, h * 0.62, z, lis([[r * 0.17, 0], [r * 0.17, h * 0.16], [r * 0.12, h * 0.2], [1, h * 0.22]]));
      b.cyl('lampe', 0, h * 0.1, z, r * 0.16, h * 0.42);
    }
    const haut = o.v === 'boule' ? 2 * r : o.v === 'dome' ? r : h * 0.8; if (H > haut) b.cyl('corps', 0, haut, z, 0.35, H - haut - 1, { seg: 8 }).cyl('corps', 0, H - 2.5, z, 5.5, 2.5);
  } },
  applique: { nom: 'Applique globe', fam: 'Luminaire', d: [16, 18, 16], s: ['corps'], pose: 1, mural: 1, f(b, L, P) { const r = L / 2; b.cyl('corps', 0, r, 0, r * 0.75, 2.5, { rot: [Math.PI / 2, 0, 0] }).sph('lampe', 0, r, P - r, r * 0.95); } },
  spot: { nom: 'Spot', fam: 'Luminaire', d: [8, 8, 1], s: [], pose: 1, libre: 1, f(b, L, P, H) { b.cyl('blanc', 0, 0, P / 2, L / 2, H).cyl('lampe', 0, -0.15, P / 2, L * 0.36, H); } },
  niche: { nom: 'Niche murale', fam: 'Cuisine', d: [52, 10, 71], s: ['fond', 'etagere'], pose: 1, mural: 1, f(b, L, P, H) {
    b.box('fond', 0, 0, 0, L, H, 0.5).box('fond', 0, 0, 0, L, 0.5, P).box('fond', 0, H - 0.5, 0, L, 0.5, P).box('fond', -L / 2 + 0.25, 0, 0, 0.5, H, P).box('fond', L / 2 - 0.25, 0, 0, 0.5, H, P);
    for (const y of [0.22, 0.73]) b.box('etagere', 0, H * y, 0, L - 1, 2, P + 1, { g: 'h' });
    b.cyl('ceram', -14, H * 0.22 + 2, 5, 3.4, 11).cyl('ceram2', -5, H * 0.22 + 2, 5, 3, 8).cyl('verreb', 12, H * 0.22 + 2, 5, 3, 16);
  } },
  panneau: { nom: 'Revêtement mural', fam: 'Cuisine', d: [100, 1, 60], s: ['carreau'], pose: 1, mural: 1, f(b, L, P, H) { b.box('carreau', 0, 0, 0, L, H, P, { du: 0 }); } },
  // --- salle de bain / wc ---
  baignoire: { nom: 'Baignoire', fam: 'Salle de bain', d: [170, 70, 57], s: ['tablier', 'cuve'], f(b, L, P, H) {
    b.box('tablier', 0, 0, P - 1, L, H - 3, 1, { du: 0 }).box('tablier', L / 2 - 0.5, 0, 0, 1, H - 3, P - 1, { du: 0 }).box('tablier', -L / 2 + 0.5, 0, 0, 1, H - 3, P - 1, { du: 0 });
    const t = arrondi(0, 6, L - 11, P - 12, 16); b.plaque('cuve', H - 3, 3, arrondi(0, 0, L, P, 1.5), [t]);
    const n = 9, w = L - 11, d = P - 12; for (let i = 0; i < n; i++) { const q = i / n, e = 9 * q * q, y1 = H - 3 - (H - 14) * (i / n); b.plaque('cuve', y1 - (H - 14) / n, (H - 14) / n + 0.01, arrondi(0, 3.5 + e, w + 5 - 2 * e, d + 5 - 2 * e, 17), [arrondi(0, 6 + e, w - 2 * e, d - 2 * e, 16)]); }
    b.plaque('cuve', 6, 2.5, arrondi(0, 12, w - 12, d - 12, 14));
  } },
  mitigeurbain: { nom: 'Robinet mural', fam: 'Salle de bain', d: [18, 20, 14], s: ['robinet'], pose: 1, mural: 1, f(b, L, P) { b.cyl('robinet', -8, 4, 0, 2.6, 5, { rot: [Math.PI / 2, 0, 0] }).cyl('robinet', 8, 4, 0, 2.6, 5, { rot: [Math.PI / 2, 0, 0] }).cyl('robinet', -9, 4, 5, 1.5, 18, { rot: [0, 0, -Math.PI / 2] }).tube('robinet', [[0, 4, 5], [0, 5, P * 0.6], [0, 1, P]], 1.2); } },
  douche: { nom: 'Colonne de douche', fam: 'Salle de bain', d: [28, 45, 125], s: ['robinet'], pose: 1, mural: 1, f(b, L, P, H) {
    b.cyl('robinet', -9, 12, 5, 2, 18, { rot: [0, 0, -Math.PI / 2] }).cyl('robinet', 0, 12, 0, 2, 5, { rot: [Math.PI / 2, 0, 0] }).tube('robinet', [[0, 12, 5], [0, H - 12, 5], [0, H - 5, 9], [0, H - 4, P * 0.5], [0, H - 5, P - 13]], 1, 50);
    b.cyl('robinet', 0, H - 7.5, P - 13, 12.5, 1, { seg: 40 }).cyl('robinet', 0, H - 6.5, P - 13, 2, 3).cyl('robinet', 0, H * 0.66, 0, 1, 5, { rot: [Math.PI / 2, 0, 0] });
    b.cyl('robinet', 5, H * 0.6, 7, 1.1, 18, { rot: [0.35, 0, 0] }).cyl('robinet', 5, H * 0.73, 12, 4.5, 2, { rot: [1.2, 0, 0] }).tube('robinet', [[4, 11, 5], [9, -8, 7], [12, 10, 8], [7, H * 0.5, 8], [5, H * 0.6, 7]], 0.6, 40);
  } },
  caniveau: { nom: 'Caniveau de douche', fam: 'Salle de bain', d: [84, 14, 0.4], s: ['corps'], pose: 1, f(b, L, P, H) { b.box('corps', 0, 0, 0, L, H, P).box('noir', 0, H, 1, L - 2, 0.05, 0.8).box('noir', 0, H, P - 1.8, L - 2, 0.05, 0.8); } },
  paroi: { nom: 'Paroi de douche', fam: 'Salle de bain', d: [103, 2, 220], s: ['profil'], pose: 1, f(b, L, P, H, o) {
    b.box('verre', 0, 1, 0.6, L - 1, H - 2, 0.8); b.box('profil', -L / 2 + 0.7, 0, 0, 1.4, H, P).box('profil', L / 2 - 0.7, 0, 0, 1.4, H, P).box('profil', 0, H - 1.4, 0, L, 1.4, P);
    if (o.porte) b.box('profil', L * 0.32, H * 0.38, 2, 1.4, 40, 2.4).box('profil', L * 0.32, H * 0.38, -2.4, 1.4, 40, 2.4);
  } },
  muret: { nom: 'Muret + vitrage', fam: 'Salle de bain', d: [72, 5, 220], s: ['carreau', 'profil'], f(b, L, P, H, o) { const m = o.m || 90; b.box('carreau', 0, 0, 0, L, m, P, { du: 0 }).box('verre', 0, m, P / 2 - 0.4, L, H - m, 0.8).box('profil', 0, m, P / 2 - 1, L, 1, 2).box('profil', 0, H - 1.4, P / 2 - 1, L, 1.4, 2); } },
  miroir: { nom: 'Miroir', fam: 'Salle de bain', d: [120, 3, 104], s: ['cadre'], pose: 1, mural: 1, f(b, L, P, H, o) { if (o.v === 'rond') { b.cyl('cadre', 0, H / 2, 0, L / 2, P - 0.3, { rot: [Math.PI / 2, 0, 0], seg: 60 }); b.extra.push({ miroir: [L - 3, H - 3], rond: 1, y: H / 2, z: P }); } else { b.box('cadre', 0, 0, 0, L, H, P - 0.3); b.extra.push({ miroir: [L - 3, H - 3], y: H / 2, z: P }); } } },
  seche: { nom: 'Sèche-serviettes', fam: 'Salle de bain', d: [60, 9, 100], s: ['corps'], mural: 1, f(b, L, P, H) {
    for (const s of [-1, 1]) b.cyl('corps', s * (L / 2 - 1.6), 0, P - 4, 1.6, H).cyl('corps', s * (L / 2 - 1.6), H * 0.85, 0, 1, P - 4, { rot: [Math.PI / 2, 0, 0], seg: 12 }).cyl('corps', s * (L / 2 - 1.6), H * 0.12, 0, 1, P - 4, { rot: [Math.PI / 2, 0, 0], seg: 12 });
    const n = Math.max(4, Math.round(H / 10)); for (let i = 0; i < n; i++) b.cyl('corps', -L / 2 + 2, 5 + (i * (H - 10)) / (n - 1), P - 4, 1.1, L - 4, { rot: [0, 0, -Math.PI / 2], seg: 14 });
  } },
  wc: { nom: 'WC suspendu', fam: 'Toilettes', d: [36, 54, 40], s: ['cuve', 'plaque'], f(b, L, P, H, o) {
    const s = (w, d, z) => { const q = new THREE.Shape(), r = w / 2; q.moveTo(-r, z); q.lineTo(r, z); q.lineTo(r, d - r); q.absarc(0, d - r, r, 0, Math.PI); q.lineTo(-r, z); return q; };
    const n = 7, y0 = o.sol ? 0 : 8; for (let i = 0; i < n; i++) { const q = (i + 1) / n, e = Math.sin((q * Math.PI) / 2); b.plaque('cuve', y0 + ((H - 4 - y0) * i) / n, (H - 4 - y0) / n + 0.02, s(L * (0.55 + 0.45 * e), P * (0.6 + 0.4 * e), 0)); }
    b.plaque('cuve', H - 3.7, 1.6, s(L + 0.6, P + 0.4, 3)).plaque('cuve', H - 1.9, 1.9, s(L + 0.6, P + 0.4, 3));
    if (o.sol) b.box('cuve', 0, H, 0, L, 38, 16, { r: 2 }); else b.box('plaque', 0, 58 + (H - 40), 0, 24, 16, 1.2, { r: 0.5 }).cyl('plaque', -4.5, 66 + (H - 40), 1, 4.6, 0.6, { rot: [Math.PI / 2, 0, 0] }).cyl('plaque', 6.5, 66 + (H - 40), 1, 3, 0.6, { rot: [Math.PI / 2, 0, 0] });
  } },
  bati: { nom: 'Coffrage bâti-support', fam: 'Toilettes', d: [123, 25, 110], s: ['habillage', 'tablette'], f(b, L, P, H) { b.box('habillage', 0, 0, 0, L, H - 2, P - 0.5, { du: 0 }).box('tablette', 0, H - 2, 0, L, 2, P, { g: 'h' }); } },
  tuyau: { nom: 'Colonne technique', fam: 'Toilettes', d: [20, 20, 158], s: ['corps'], f(b, L, P, H) { b.cyl('corps', 0, 0, P / 2, L / 2, H, { seg: 32 }); } },
  douchette: { nom: 'Douchette WC', fam: 'Toilettes', d: [12, 9, 70], s: ['robinet'], pose: 1, mural: 1, f(b, L, P, H) { // H : du bas de la boucle du flexible à la tête
    const y = H * 0.55; b.box('robinet', 0, y, 0, 5, 7, 3, { r: 1 }).cyl('robinet', 0, y + 1, 5, 1.1, 14, { rot: [0.12, 0, 0], seg: 16 }).cyl('robinet', 0, y + 16, 6, 2, 3, { rot: [1, 0, 0], r2: 2.4, seg: 20 });
    b.tube('robinet', [[0, y + 1, 5], [0, y - 14, 6], [4, 2, 5], [9, 8, 3], [9, 18, 2]], 0.6, 40).cyl('robinet', 9, 20, 0, 1.6, 4, { rot: [Math.PI / 2, 0, 0], seg: 16 }).cyl('robinet', 9, 20, 4, 2.2, 1.4, { rot: [Math.PI / 2, 0, 0], seg: 6 }); } },
  elec: { nom: 'Point électrique ou eau', fam: 'Chantier', d: [8, 1.2, 8], s: ['corps'], pose: 1, mural: 1, f(b, L, P, H, o) {
    const n = o.n || 1, w = 7.2; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; b.box('blanc', x, 0, 0, w - 0.1, H, P, { r: 0.4 }); if (o.v === 'inter') b.box('blanc', x, 1.4, P, 4.6, 5.2, 0.5, { r: 0.2 }); else b.cyl('gris', x, H / 2, P - 0.3, 2, 0.4, { rot: [Math.PI / 2, 0, 0] }); }
    b.extra.push({ repere: o.v || 'prise', n, y: H / 2, z: P + 1 }); } },
  lavemains: { nom: 'Lave-mains', fam: 'Toilettes', d: [50, 25, 14], s: ['cuve', 'robinet'], f(b, L, P, H) { const t = arrondi(-L * 0.12, 3, L * 0.62, P - 6, 4); b.plaque('cuve', H * 0.35, H * 0.65, arrondi(0, 0, L, P, 2), [t]).plaque('cuve', 0, H * 0.35 + 0.02, arrondi(0, 0, L, P, 2)); const x = L * 0.34; b.cyl('robinet', x, H, P / 2, 1.4, 11).tube('robinet', [[x, H + 9, P / 2], [x - 5, H + 11, P / 2], [x - 13, H + 8, P / 2]], 1).cyl('robinet', x, H + 11, P / 2, 0.6, 4, { seg: 8 }).cyl('robinet', -L * 0.12, H * 0.35, P / 2, 2, 0.4); } },
  lavelinge: { nom: 'Lave-linge', fam: 'Salle de bain', d: [60, 60, 85], s: ['corps'], f(b, L, P, H) { b.box('corps', 0, 0, 0, L, H, P - 3, { r: 1 }).box('gris', 0, H - 13, P - 3.4, L - 2, 11, 0.8); b.tour('gris', 0, H * 0.47, P - 3, [[0, 0]].concat([[L * 0.29, 0], [L * 0.29, 1], [L * 0.24, 2], [L * 0.24, 0]])); const g = new THREE.TorusGeometry(L * 0.26, 2, 12, 48); g.translate(0, H * 0.45, P - 2); b.add('gris', g); b.sph('vitre', 0, H * 0.45, P - 3, L * 0.25, [1, 1, 0.12]); b.cyl('gris', L * 0.3, H - 7.5, P - 3, 2.6, 2, { rot: [Math.PI / 2, 0, 0] }); } },
  placardcoul: { nom: 'Portes de placard', fam: 'Toilettes', d: [121, 4, 209], s: ['facade', 'poignee'], f(b, L, P, H) { b.box('facade', -L / 4 + 1, 0.5, 0, L / 2 + 1, H - 0.5, 1.8).box('facade', L / 4 - 0.5, 0.5, 2, L / 2, H - 0.5, 1.8); b.cyl('poignee', -7, H / 2, 1.8, 2, 0.4, { rot: [Math.PI / 2, 0, 0] }).cyl('poignee', L / 2 - 8, H / 2, 3.8, 2, 0.4, { rot: [Math.PI / 2, 0, 0] }); } },
  dalle: { nom: 'Podium', fam: 'Salle de bain', d: [117, 174, 15], s: ['sol', 'nez'], pose: 1, f(b, L, P, H, o) { const c = o.coin ? [[-L / 2 + o.coin[0], 0], [L / 2, 0], [L / 2, P], [-L / 2, P], [-L / 2, o.coin[1]], [-L / 2 + o.coin[0], o.coin[1]]] : [[-L / 2, 0], [L / 2, 0], [L / 2, P], [-L / 2, P]]; b.plaque('sol', H - 1, 1, c).box('nez', L / 2 - 0.5, 0, 0, 1, H - 1, P, { du: 0 }); } },
  // --- mobilier ---
  canape: { nom: 'Canapé', fam: 'Salon', d: [220, 95, 82], s: ['tissu', 'pieds'], f(b, L, P, H, o) { const a = 18, n = Math.max(1, Math.round((L - 2 * a) / 80)), w = (L - 2 * a) / n; for (const x of [-1, 1]) { for (const z of [8, P - 12]) b.cyl('pieds', x * (L / 2 - 10), 0, z, 2, 14); b.box('tissu', x * (L / 2 - a / 2), 12, 2, a, H * 0.72 - 12, P - 2, { r: 5 }); } b.box('tissu', 0, 14, 2, L - 4, 16, P - 4, { r: 3 }).box('tissu', 0, 20, 0, L - 6, H - 24, 18, { r: 6 }); for (let i = 0; i < n; i++) { const x = -L / 2 + a + w * (i + 0.5); b.box('tissu', x, 29, 20, w - 0.6, 16, P - 21, { r: 5 }).box('tissu', x, 42, 13, w - 1.5, H - 42, 20, { r: 7, rot: [-0.14, 0, 0] }); } } },
  fauteuil: { nom: 'Fauteuil', fam: 'Salon', d: [78, 80, 78], s: ['tissu', 'pieds'], f(b, L, P, H) { for (const x of [-1, 1]) { for (const z of [10, P - 10]) b.cyl('pieds', x * (L / 2 - 8), 0, z, 1.6, 18); b.box('tissu', x * (L / 2 - 6), 18, 4, 12, H * 0.45, P - 8, { r: 5 }); } b.box('tissu', 0, 16, 4, L - 14, 26, P - 5, { r: 6 }).box('tissu', 0, 30, 0, L - 10, H - 30, 18, { r: 8, rot: [-0.12, 0, 0] }); } },
  table: { nom: 'Table', fam: 'Séjour', d: [180, 90, 75], s: ['plateau', 'pieds'], f(b, L, P, H) { b.box('plateau', 0, H - 3.5, 0, L, 3.5, P, { g: 'v', r: 0.5 }).box('pieds', 0, H - 11, 6, L - 16, 7.5, P - 12); for (const x of [-1, 1]) for (const z of [7, P - 7]) b.cyl('pieds', x * (L / 2 - 8), 0, z, 2, H - 4, { r2: 3.2 }); } },
  tableronde: { nom: 'Table ronde', fam: 'Séjour', d: [120, 120, 75], s: ['plateau', 'pieds'], f(b, L, P, H) { const g = new THREE.CylinderGeometry(0.5, 0.5, 3, 64); g.scale(L, 1, P); b.uv(g, 200, 100); g.translate(0, H - 1.5, P / 2); b.add('plateau', g); b.tour('pieds', 0, 0, P / 2, [[L * 0.26, 0], [L * 0.26, 2], [L * 0.1, 6], [5, 22], [5, H - 18], [L * 0.16, H - 3]]); } },
  tablebasse: { nom: 'Table basse', fam: 'Salon', d: [110, 60, 36], s: ['plateau', 'pieds'], f(b, L, P, H) { b.plaque('plateau', H - 4, 4, arrondi(0, 0, L, P, P * 0.4)); for (const x of [-1, 1]) for (const z of [0.25, 0.75]) b.cyl('pieds', x * L * 0.3, 0, P * z, 2.5, H - 4); } },
  chaise: { nom: 'Chaise', fam: 'Séjour', d: [46, 52, 80], s: ['assise', 'pieds'], f(b, L, P, H) { for (const x of [-1, 1]) { b.cyl('pieds', x * (L / 2 - 4), 0, P - 6, 1.5, 44).cyl('pieds', x * (L / 2 - 4), 0, 5, 1.5, H - 2); } b.box('assise', 0, 43, 4, L - 2, 4, P - 6, { r: 2 }).box('assise', 0, H - 22, 3, L - 6, 20, 3, { r: 1.5 }); } },
  tabouret: { nom: 'Tabouret de bar', fam: 'Cuisine', d: [38, 38, 65], s: ['assise', 'pieds'], f(b, L, P, H) { b.cyl('assise', 0, H - 4, P / 2, L / 2, 4); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, r = L * 0.4; b.tube('pieds', [[Math.cos(a) * r * 1.1, 0, P / 2 + Math.sin(a) * r * 1.1], [Math.cos(a) * r * 0.75, H - 4, P / 2 + Math.sin(a) * r * 0.75]], 1.3, 2); } const g = new THREE.TorusGeometry(L * 0.38, 0.8, 8, 32); g.rotateX(Math.PI / 2); g.translate(0, H * 0.35, P / 2); b.add('pieds', g); } },
  lit: { nom: 'Lit', fam: 'Chambre', d: [160, 210, 105], s: ['cadre', 'tissu'], f(b, L, P, H) { b.box('cadre', 0, 0, 0, L + 0, H, 6, { r: 2 }).box('cadre', 0, 10, 5, L, 18, P - 5, { r: 1.5 }); for (const x of [-1, 1]) b.cyl('cadre', x * (L / 2 - 8), 0, P - 10, 2.5, 10); b.box('blanc', 0, 26, 7, L - 4, 22, P - 9, { r: 5 }).box('tissu', 0, 34, 62, L + 2, 17, P - 64, { r: 6 }); for (const x of [-1, 1]) b.box('blanc', (x * L) / 4, 48, 12, L / 2 - 12, 14, 42, { r: 7 }); } },
  commode: { nom: 'Commode / buffet', fam: 'Rangement', d: [160, 45, 75], s: ['facade', 'pieds', 'poignee'], f(b, L, P, H, o) { for (const x of [-1, 1]) for (const z of [5, P - 6]) b.cyl('pieds', x * (L / 2 - 8), 0, z, 1.6, 14); b.box('facade', 0, 13, 0, L, H - 13, P - 2, { g: 'v' }); facades(b, 'facade', 0, 14.5, P - 1.9, L - 3, H - 16.5, Math.max(1, Math.round(L / 60)), o.v === 'portes' ? [1] : [1, 1, 1].slice(0, Math.max(1, Math.round((H - 13) / 24))), { poignee: 'bouton' }); } },
  etagere: { nom: 'Étagère / bibliothèque', fam: 'Rangement', d: [80, 30, 200], s: ['facade'], f(b, L, P, H) { b.box('facade', -L / 2 + 1, 0, 0, 2, H, P).box('facade', L / 2 - 1, 0, 0, 2, H, P).box('facade', 0, 0, 0, L - 4, H, 0.8); const n = Math.max(1, Math.round(H / 36)); for (let i = 0; i <= n; i++) b.box('facade', 0, (i * (H - 2)) / n, 0, L - 4, 2, P, { g: 'h' }); } },
  armoire: { nom: 'Armoire / dressing', fam: 'Rangement', d: [200, 60, 240], s: ['facade', 'poignee'], f(b, L, P, H, o) { b.box('facade', 0, 0, 0, L, H, P - 2.2); facades(b, 'facade', 0, 6, P - 1.9, L, H - 6, Math.max(1, Math.round(L / 50)), [1], { poignee: o.poignee === 'gorge' ? 'bouton' : o.poignee }); } },
  bureau: { nom: 'Bureau', fam: 'Chambre', d: [120, 60, 75], s: ['plateau', 'pieds'], f(b, L, P, H) { b.box('plateau', 0, H - 3, 0, L, 3, P, { r: 0.4 }); for (const x of [-1, 1]) for (const z of [4, P - 4]) b.cyl('pieds', x * (L / 2 - 5), 0, z, 1.5, H - 3); } },
  tapis: { nom: 'Tapis', fam: 'Salon', d: [230, 160, 1], s: ['tissu'], pose: 1, f(b, L, P, H) { b.box('tissu', 0, 0, 0, L, H, P, { r: 0.4 }); } },
  plante: { nom: 'Plante', fam: 'Déco', d: [60, 60, 130], s: ['pot'], f(b, L, P, H) { const r = Math.min(L, P) * 0.27, z = P / 2; b.tour('pot', 0, 0, z, [[0.1, 0], [r * 0.75, 0], [r, H * 0.24], [r * 0.9, H * 0.24], [r * 0.8, H * 0.2], [0.1, H * 0.2]]); for (let i = 0; i < 26; i++) { const a = i * 2.4, t = 0.35 + (0.65 * ((i * 7) % 26)) / 26, R = (Math.min(L, P) / 2) * (0.45 + 0.5 * Math.sin(t * 2.6)); const g = new THREE.SphereGeometry(1, 8, 6); g.scale(R * 0.62, 0.5, R * 0.2); g.rotateZ(0.7 - t * 0.3); g.translate(R * 0.5, 0, 0); g.rotateY(a); g.translate(0, H * (0.2 + 0.76 * t), z); b.uv(g, 10, 10); b.add('feuille', g); } b.cyl('terre', 0, H * 0.2, z, 1.2, H * 0.62, { seg: 8 }); } },
  lampadaire: { nom: 'Lampadaire', fam: 'Luminaire', d: [40, 40, 160], s: ['corps'], f(b, L, P, H) { const z = P / 2; b.cyl('corps', 0, 0, z, L * 0.35, 2).cyl('corps', 0, 2, z, 1, H - 30).tour('ecru', 0, H - 32, z, [[L / 2, 0], [L * 0.36, 32]]).sph('lampe', 0, H - 18, z, 6); } },
  bloc: { nom: 'Volume simple', fam: 'Autre', d: [60, 60, 90], s: ['corps'], f(b, L, P, H) { b.box('corps', 0, 0, 0, L, H, P, { r: 0.6 }); } },
  // --- existant ---
  cheminee: { nom: 'Cheminée marbre', fam: 'Existant', d: [128, 32, 108], s: ['marbre'], f(b, L, P, H) {
    b.box('marbre', 0, H - 4, 0, L, 4, P, { r: 1 }).box('marbre', 0, H - 8, 0, L - 7, 4, P - 5).box('marbre', 0, H - 30, 0, L - 14, 22, P - 9);
    for (const x of [-1, 1]) b.box('marbre', x * (L / 2 - 17), 0, 0, 20, H - 30, P - 9).box('marbre', x * (L / 2 - 17), 0, 0, 22, 9, P - 6).box('marbre', x * (L / 2 - 17), 14, P - 9.5, 12, H - 48, 1.5).box('marbre', x * (L / 2 - 17), H - 34, 0, 22, 8, P - 5);
    b.box('marbre', 0, H - 24, P - 9.5, 26, 14, 3, { r: 1.4 }).box('noir', 0, 0, 1, L - 54, H - 30, 8).box('fonte', 0, 0, 8, L - 54, 2, P - 14).box('marbre', 0, 0, P - 6, L, 1, 26);
    for (const x of [-1, 1]) b.box('fonte', x * (L / 2 - 31), 0, 6, 8, H - 30, 10); b.box('fonte', 0, H - 42, 6, L - 54, 12, 10);
  } },
  radiateur: { nom: 'Radiateur fonte', fam: 'Existant', d: [90, 18, 50], s: ['corps'], f(b, L, P, H) { const n = Math.round(L / 6); for (let i = 0; i < n; i++) { const x = -L / 2 + (L * (i + 0.5)) / n; for (const z of [5, P - 5]) b.cyl('corps', x, 5, z, 1.7, H - 8, { seg: 8 }); b.box('corps', x, 4, 3, 4.6, 5, P - 6, { r: 2 }).box('corps', x, H - 6, 3, 4.6, 6, P - 6, { r: 2 }); } for (const x of [-1, 1]) b.box('corps', x * (L / 2 - 5), 0, 4, 3, 5, P - 8); } },
  // --- référence sur mesure : parts = liste de primitives JSON (voir CLAUDE.md) ---
  mesure: { nom: 'Modèle sur mesure', fam: 'Autre', d: [60, 60, 60], s: ['corps'], f(b, L, P, H, o) {
    for (const p of (Array.isArray(o.parts) ? o.parts : []).slice(0, 200)) {
      const s = p.m || 'corps', [x = 0, y = 0, z = 0] = p.p || [], n = (v, d) => (Number.isFinite(+v) ? +v : d), rot = Array.isArray(p.rot) ? p.rot.map((a) => (a * Math.PI) / 180) : undefined;
      if (p.s === 'cyl') b.cyl(s, x, y, z, n(p.r, 5), n(p.h, 10), { r2: p.r2, rot }); else if (p.s === 'sph') b.sph(s, x, y, z, n(p.r, 5), p.e);
      else if (p.s === 'tube' && Array.isArray(p.pts) && p.pts.length > 1) b.tube(s, p.pts, n(p.r, 1)); else if (p.s === 'tour' && Array.isArray(p.pts)) b.tour(s, x, y, z, p.pts);
      else if (p.s === 'plaque') b.plaque(s, y, n(p.h, 2), arrondi(x, z, n(p.l, 10), n(p.d, 10), n(p.r, 1))); else b.box(s, x, y, z, n(p.l, 10), n(p.h, 10), n(p.d, 10), { r: p.r, rot, g: p.g });
    }
    if (!b.parts || !Object.keys(b.parts).length) b.box('corps', 0, 0, 0, L, H, P);
  } },
};

// Matières par défaut des slots, hors slots partagés de la cuisine / sdb
export const MAT_SLOT = {
  culot: { k: 'peinture', c: '#2e2623', f: 'brillant' },
  noir: { k: 'peinture', c: '#1b1a19', f: 'satin' }, fonte: { k: 'peinture', c: '#262524', f: 'satin' }, gris: { k: 'peinture', c: '#8f8f8c', f: 'satin' }, vitre: { k: 'peinture', c: '#121416', f: 'brillant' },
  blanc: { k: 'peinture', c: '#f4f2ec', f: 'satin' }, ecru: { k: 'peinture', c: '#efe4cf' }, inox: { k: 'metal', c: '#cfccc6' }, caisson: { k: 'peinture', c: '#e9e4da' }, facade: { k: 'bois', c: '#8a5a35' },
  corps: { k: 'peinture', c: '#d9d4ca', f: 'satin' }, poignee: { k: 'metal', c: '#c9a45c' }, plan: { k: 'metal', c: '#cfccc6' }, cuve: { k: 'peinture', c: '#f6f5f1', f: 'brillant' }, robinet: { k: 'metal', c: '#d4d2ce', poli: 1 },
  plaque: { k: 'peinture', c: '#f1efe9', f: 'satin' }, habillage: { k: 'peinture', c: '#f1ede4' }, tablette: { k: 'bois', c: '#8a5a35' }, cadre: { k: 'peinture', c: '#22201e', f: 'satin' }, profil: { k: 'metal', c: '#c9a45c' },
  tissu: { k: 'peinture', c: '#b9a98f' }, pieds: { k: 'bois', c: '#6b4527' }, plateau: { k: 'bois', c: '#9a6a3f' }, assise: { k: 'peinture', c: '#7a2a22' }, pot: { k: 'peinture', c: '#b4532f' }, feuille: { k: 'peinture', c: '#4b6b3a', f: 'satin' }, terre: { k: 'peinture', c: '#4a3626' },
  marbre: { k: 'pierre', c: '#e9e6e0', c2: '#8f8b86' }, bouteille: { k: 'peinture', c: '#1d2a1c', f: 'brillant' }, verreb: { k: 'peinture', c: '#5a2a1c', f: 'brillant' }, ceram: { k: 'peinture', c: '#ece4d4', f: 'satin' }, ceram2: { k: 'peinture', c: '#b34a2b', f: 'satin' },
  carreau: { k: 'carreau', style: 'zellige', c: '#e9dfc8', w: 10, h: 10, pose: 'droit' }, tablier: { k: 'carreau', style: 'zellige', c: '#e9dfc8', w: 10, h: 10, pose: 'droit' }, fond: { k: 'peinture', c: '#efe9dc' }, etagere: { k: 'bois', c: '#8a5a35' }, sol: { k: 'peinture', c: '#ddd' }, nez: { k: 'peinture', c: '#ddd' },
};
export const NOM_SLOT = { facade: 'Façades', caisson: 'Caisson', poignee: 'Poignées', corps: 'Corps', plan: 'Plan', cuve: 'Cuve', robinet: 'Robinetterie', habillage: 'Habillage', tablette: 'Tablette', cadre: 'Cadre', profil: 'Profilés', tissu: 'Tissu', pieds: 'Pieds', plateau: 'Plateau', assise: 'Assise', pot: 'Pot', marbre: 'Marbre', carreau: 'Carrelage', tablier: 'Tablier', fond: 'Fond', etagere: 'Étagères', sol: 'Sol', nez: 'Contremarche', plaque: 'Plaque' };

export function construire(type, L, P, H, o) { const b = new Atelier(), t = TYPES[type] || TYPES.bloc; t.f(b, L, P, H, o || {}); return b.fin(); }
