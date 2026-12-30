// Lumière précalculée : pour chaque sommet, ce qu'il reçoit du ciel (par les fenêtres),
// des lampes, et des rebonds. Refait au chargement, indépendant des couleurs choisies.
import { MURS, OUVERTURES, PIECES, LAMPES, aire, pieceDe, HP } from './plan.js';

const B = []; // boîtes pleines (cm)
for (const m of MURS) {
  let r = m.r;
  if (!r) { const xs = m.poly.map((p) => p[0]), zs = m.poly.map((p) => p[1]); r = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; if (Math.abs(aire(m.poly)) < 0.9 * (r[2] - r[0]) * (r[3] - r[1])) continue; }
  B.push(r[0], m.y[0], r[1], r[2], m.y[1], r[3]);
}
const NB = B.length;
export function libre(ax, ay, az, bx, by, bz) { // le segment a→b passe-t-il ?
  const dx = bx - ax, dy = by - ay, dz = bz - az, ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9);
  for (let i = 0; i < NB; i += 6) {
    let a = (B[i] - ax) * ix, b = (B[i + 3] - ax) * ix; if (a > b) { const t = a; a = b; b = t; }
    let c = (B[i + 1] - ay) * iy, d = (B[i + 4] - ay) * iy; if (c > d) { const t = c; c = d; d = t; }
    let e = (B[i + 2] - az) * iz, f = (B[i + 5] - az) * iz; if (e > f) { const t = e; e = f; f = t; }
    const n = Math.max(a, c, e, 0), m = Math.min(b, d, f, 1); if (n < m - 1e-4) return false;
  }
  return true;
}
// échantillons de ciel aux fenêtres
const CIEL = [];
for (const o of OUVERTURES) if (o.ext) {
  const [x0, z0, x1, z1] = o.r, larg = o.ext[0] ? z1 - z0 : x1 - x0, bas = o.type === 'pf' ? 45 : o.y[0], haut = o.y[1], nu = 3, nv = 3, A = (larg * (haut - bas) * 0.78) / 1e4 / (nu * nv);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const t = (i + 0.5) / nu, y = bas + ((haut - bas) * (j + 0.5)) / nv;
    CIEL.push([o.ext[0] ? (o.ext[0] > 0 ? x1 - 14 : x0 + 14) : x0 + larg * t, y, o.ext[1] ? (o.ext[1] > 0 ? z1 - 14 : z0 + 14) : z0 + larg * t, -o.ext[0], -o.ext[1], A * (0.7 + (0.6 * j) / nv)]);
  }
}
CIEL.push([-46, 198, 700, 0.35, -0.94, 0.3]);

const REB = {}; // rebonds moyens par pièce { ciel, lampe }
function direct(x, y, z, nx, ny, nz, r) {
  let c = 0, l = 0;
  for (const [sx, sy, sz, wx, wz, A] of CIEL) {
    const dx = (sx - x) / 100, dy = (sy - y) / 100, dz = (sz - z) / 100, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2), cs = (dx * nx + dy * ny + dz * nz) / d, cw = -(dx * wx + dz * wz) / d;
    if (cs <= 0.01 || cw <= 0.01 || d > 9) continue; const e = (A * cs * cw) / (Math.PI * Math.max(d2, 0.35)); if (e > 1e-4 && libre(x, y, z, sx, sy, sz)) c += e;
  }
  for (const { p, f } of LAMPES) {
    const dx = (p[0] - x) / 100, dy = (p[1] - y) / 100, dz = (p[2] - z) / 100, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 30) continue; const d = Math.sqrt(d2), cs = (dx * nx + dy * ny + dz * nz) / d;
    if (cs <= 0.01) continue; const e = (f * 0.42 * cs) / Math.max(d2, 0.3); if (e > 2e-3 && libre(x, y, z, p[0], p[1], p[2])) l += e;
  }
  r[0] = c; r[1] = l;
}
// occlusion douce dans les angles (1 = dégagé)
const DIR = Array.from({ length: 14 }, (_, i) => { const u = (i + 0.5) / 14, a = i * 2.39996, r = Math.sqrt(u); return [Math.cos(a) * r, Math.sqrt(1 - u), Math.sin(a) * r]; });
function occl(x, y, z, nx, ny, nz, H) {
  const t = Math.abs(ny) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let ux = ny * t[2] - nz * t[1], uy = nz * t[0] - nx * t[2], uz = nx * t[1] - ny * t[0]; const q = Math.hypot(ux, uy, uz); ux /= q; uy /= q; uz /= q;
  const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux; let s = 0; const R = 90;
  for (const [a, n, b] of DIR) { const dx = ux * a + nx * n + vx * b, dy = uy * a + ny * n + vy * b, dz = uz * a + nz * n + vz * b, ey = y + dy * R; if (ey > 0 && ey < H && libre(x, y, z, x + dx * R, ey, z + dz * R)) s++; else if (libre(x, y, z, x + dx * 35, y + dy * 35, z + dz * 35) && y + dy * 35 > 0 && y + dy * 35 < H) s += 0.6; }
  return s / DIR.length;
}
const R = [0, 0];
export function preparerRebonds() {
  for (const [k, p] of Object.entries(PIECES)) {
    const xs = p.poly.map((q) => q[0]), zs = p.poly.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2; let c = 0, l = 0, n = 0;
    for (let x = Math.min(...xs) + 20; x < Math.max(...xs); x += 55) for (let z = Math.min(...zs) + 20; z < Math.max(...zs); z += 55) if (pieceDe(x, z) === k) { direct(x, 2, z, 0, 1, 0, R); c += R[0]; l += R[1]; const sx = Math.sign(cx - x) || 1, sz = Math.sign(cz - z) || 1; direct(x, 130, z, sx, 0, 0, R); c += R[0]; l += R[1]; direct(x, 130, z, 0, 0, sz, R); c += R[0]; l += R[1]; n += 3; }
    REB[k] = { c: c / n, l: l / n, S: (2 * Math.abs(aire(p.poly))) / 1e4 + 10 * 2.6 };
  }
  const d = Object.fromEntries(Object.entries(REB).map(([k, v]) => [k, { c: v.c * 1.7, l: v.l * 1.5 }]));
  const lien = (a, b, A) => { const [ca, cb] = [REB[a], REB[b]].map((v) => v.c), [la, lb] = [REB[a].l, REB[b].l]; REB[a].dc = (REB[a].dc || 0) + (cb * A * 2.4) / REB[a].S; REB[b].dc = (REB[b].dc || 0) + (ca * A * 2.4) / REB[b].S; REB[a].dl = (REB[a].dl || 0) + (lb * A * 2) / REB[a].S; REB[b].dl = (REB[b].dl || 0) + (la * A * 2) / REB[b].S; };
  lien('cuisine', 'entree', 5.5); lien('sejour', 'entree', 2.9); lien('sdb', 'entree', 1.4); lien('wc', 'entree', 1.4); lien('chambre1', 'entree', 1.5); lien('chambre2', 'entree', 1.4);
  for (const k in REB) { REB[k].c = d[k].c + (REB[k].dc || 0); REB[k].l = d[k].l + (REB[k].dl || 0); }
}
// Remplit l'attribut bake d'une géométrie (positions en mètres, repère monde)
export function cuire(pos, nor, n, piece, fin, centre) {
  const out = new Float32Array(n * 3), memo = new Map();
  for (let i = 0; i < n; i++) {
    let x = pos[i * 3] * 100, y = pos[i * 3 + 1] * 100, z = pos[i * 3 + 2] * 100; const nx = nor[i * 3], ny = nor[i * 3 + 1], nz = nor[i * 3 + 2];
    const cle = fin ? null : `${Math.round(x / 6)},${Math.round(y / 6)},${Math.round(z / 6)},${Math.round(nx * 3)},${Math.round(ny * 3)},${Math.round(nz * 3)}`;
    let v = cle && memo.get(cle);
    if (!v) {
      if (centre) { const c = centre(i); x += Math.sign(c[0] - x) * Math.min(3, Math.abs(c[0] - x)); y += Math.sign(c[1] - y) * Math.min(3, Math.abs(c[1] - y)); z += Math.sign(c[2] - z) * Math.min(3, Math.abs(c[2] - z)); }
      x += nx * 2; y += ny * 2; z += nz * 2; const k = piece || pieceDe(x, z) || 'entree', p = PIECES[k], r = REB[k];
      direct(x, y, z, nx, ny, nz, R); const c = R[0], l = R[1], a = fin ? 0.25 + 0.75 * occl(x, y, z, nx, ny, nz, p ? p.h : HP) : 0.72 + 0.2 * ny;
      v = [a, c + r.c * a, l + r.l * a]; if (cle) memo.set(cle, v);
    }
    out[i * 3] = v[0]; out[i * 3 + 1] = v[1]; out[i * 3 + 2] = v[2];
  }
  return out;
}
