// « Est-ce que ça rentre ? » : collisions avec les murs, les autres meubles, les portes, et dégagements.
import { MURS, OUVERTURES, PIECES, polyDe, pieceDe } from './plan.js';
import { TYPES } from './meubles.js';

export function emprise(it) { const a = (it.rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), w = it.L / 2, d = it.P / 2; return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [it.x + x * c + z * s, it.z - x * s + z * c]); }
const convexe = (p) => { let g = 0; for (let i = 0; i < p.length; i++) { const [a, b, c] = [p[i], p[(i + 1) % p.length], p[(i + 2) % p.length]], k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(k) < 1e-6) continue; if (g && Math.sign(k) !== g) return false; g = Math.sign(k); } return true; };
export function penetration(A, B) { let m = 1e9; for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, pr = (Q) => { let lo = 1e9, hi = -1e9; for (const q of Q) { const t = q[0] * nx + q[1] * nz; lo = Math.min(lo, t); hi = Math.max(hi, t); } return [lo, hi]; }, [a0, a1] = pr(A), [b0, b1] = pr(B), o = Math.min(a1, b1) - Math.max(a0, b0); if (o <= 0) return 0; m = Math.min(m, o); } return m; }
const PLEINS = MURS.map((m) => ({ p: polyDe(m), y: m.y })).filter((m) => convexe(m.p));
const croise = (a, b, c, d) => Math.min(b, d) - Math.max(a, c);
const pose = (t) => TYPES[t]?.pose;
const secteurs = OUVERTURES.filter((o) => o.gond).map((o) => { const r = Math.max(o.r[2] - o.r[0], o.r[3] - o.r[1]) - 7.4, k = [0, 0.25, 0.5, 0.75, 1].map((t) => [o.gond[0] + r * (o.libre[0] * Math.cos((t * Math.PI) / 2) + o.vers[0] * Math.sin((t * Math.PI) / 2)), o.gond[1] + r * (o.libre[1] * Math.cos((t * Math.PI) / 2) + o.vers[1] * Math.sin((t * Math.PI) / 2))]); return { nom: o.nom, p: [o.gond, ...k] }; });

function lancer(x, z, dx, dz, polys) { let best = 1e9; for (const p of polys) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], ex = b[0] - a[0], ez = b[1] - a[1], det = dx * ez - dz * ex; if (Math.abs(det) < 1e-9) continue; const t = ((a[0] - x) * ez - (a[1] - z) * ex) / det, u = ((a[0] - x) * dz - (a[1] - z) * dx) / det; if (t > 0.05 && u >= 0 && u <= 1) best = Math.min(best, t); } return best; }
const cm = (v) => (v < 10 ? v.toFixed(1).replace('.', ',').replace(',0', '') : Math.round(v)) + ' cm';

export function verifier(it, tous) {
  const E = emprise(it), y0 = it.e, y1 = it.e + it.H, pts = [], piece = pieceDe(it.x, it.z), TOL = 0.7; let pire = 0; const dit = (n, t) => { pire = Math.max(pire, n); pts.push([n, t]); };
  if (it.t === 'elec' || TYPES[it.t]?.mural) return { note: 0, pts: [[0, 'Se fixe au mur : glissez-le pour le déplacer']], piece };
  if (!piece) dit(2, "Il est en dehors des pièces de l'appartement");
  else if (y1 > PIECES[piece].h + 0.6) dit(2, `Trop haut de ${cm(y1 - PIECES[piece].h)} (plafond à ${PIECES[piece].h} cm)`);
  if (!pose(it.t)) {
    let mur = 0; for (const m of PLEINS) if (croise(y0, y1, m.y[0], m.y[1]) > TOL) mur = Math.max(mur, penetration(E, m.p)); if (mur > TOL) dit(2, `Entre de ${cm(mur)} dans un mur`);
    for (const q of tous) { if (q.id === it.id || pose(q.t) || q.t === 'elec' || croise(y0, y1, q.e, q.e + q.H) <= TOL) continue; const d = penetration(E, emprise(q)); if (d > TOL) dit(2, `Chevauche « ${q.nom} » de ${cm(d)}`); }
    if (y0 < 200 && it.H > 4) for (const s of secteurs) if (penetration(E, s.p) > 1.5) dit(1, `Gêne l'ouverture : ${s.nom.toLowerCase()}`);
    const autres = tous.filter((q) => q.id !== it.id && !pose(q.t) && q.t !== 'elec' && q.H > 4 && croise(Math.max(y0, 2), Math.min(y1, 200), q.e, q.e + q.H) > 2).map(emprise).concat(PLEINS.filter((m) => croise(Math.max(y0, 2), Math.min(y1, 200), m.y[0], m.y[1]) > 2).map((m) => m.p));
    const a = (it.rot * Math.PI) / 180, f = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], ray = (d, larg, dep) => Math.min(...[-0.45, 0, 0.45].map((k) => { const o = d === f ? r : f; return lancer(it.x + d[0] * dep + o[0] * larg * k, it.z + d[1] * dep + o[1] * larg * k, d[0], d[1], autres); }));
    const av = ray(f, it.L, it.P / 2 - 0.5) - 0.5, g = ray([-r[0], -r[1]], it.P, it.L / 2 - 0.5) - 0.5, dr = ray(r, it.P, it.L / 2 - 0.5) - 0.5;
    if (y0 < 90 && av < 900 && it.H > 4) { if (av < 1) dit(0, 'Devant : au contact'); else if (av < 60) dit(1, `Devant : ${cm(Math.max(0, av))}, trop juste pour passer`); else if (av < 90) dit(1, `Devant : ${cm(av)}, passage étroit (90 cm est confortable)`); else dit(0, `Devant : ${cm(av)} de dégagement`); }
    const cote = [g, dr].map((v) => (v > 900 ? null : Math.max(0, v))); if (cote.some((v) => v !== null)) pts.push([0, 'Sur les côtés : ' + cote.map((v) => (v === null ? 'libre' : v < 0.8 ? 'au contact' : cm(v))).join(' à gauche, ') + ' à droite']);
  }
  return { note: pire, pts, piece };
}
