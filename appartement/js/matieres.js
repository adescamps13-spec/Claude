// Matières procédurales : chaque « spec » JSON devient un matériau three.js à l'échelle réelle.
// Les UV de toute la scène sont en mètres : un carreau de 10 cm fait vraiment 10 cm.
import * as THREE from 'three';

// Lumière précalculée (attribut « bake » : x = occlusion, y = ciel par les fenêtres, z = lampes)
export const LUM = { uCiel: { value: new THREE.Color(1, 1, 1) }, uLampe: { value: new THREE.Color(1, 0.8, 0.6) }, uAmb: { value: 1 } };
export function eclairer(mat) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, LUM);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bake; varying vec3 vBake;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBake = bake;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBake; uniform vec3 uCiel, uLampe; uniform float uAmb;')
      .replace('#include <aomap_fragment>', `
        vec3 lum = uAmb * vBake.x + uCiel * vBake.y + uLampe * vBake.z;
        reflectedLight.indirectDiffuse = BRDF_Lambert( material.diffuseColor ) * lum * 3.14159 + lum * .03 * ( 1. - metalnessFactor ); // rend ce que le mappage retire aux teintes sombres
        reflectedLight.indirectSpecular *= clamp( .22 + dot( lum, vec3( .33 ) ) * 1.05, .1, 1.7 ) * mix( .5, 1., metalnessFactor );`);
  };
  return mat;
}

// ---------- bruit périodique ----------
const N = 256, bruit = new Float32Array(N * N);
{
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let o = 4, amp = 0.5; o <= 64; o *= 2, amp *= 0.55) {
    const g = Float32Array.from({ length: o * o }, rnd), k = N / o;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x / k, fy = y / k, ix = fx | 0, iy = fy | 0, u = fx - ix, v = fy - iy;
      const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), X = (ix + 1) % o, Y = (iy + 1) % o;
      bruit[y * N + x] += amp * ((g[iy * o + ix] * (1 - a) + g[iy * o + X] * a) * (1 - b) + (g[Y * o + ix] * (1 - a) + g[Y * o + X] * a) * b);
    }
  }
  let mi = 9, ma = -9; for (const v of bruit) { mi = Math.min(mi, v); ma = Math.max(ma, v); }
  for (let i = 0; i < bruit.length; i++) bruit[i] = (bruit[i] - mi) / (ma - mi);
}
// bruit bilinéaire, u et v en périodes (1 = motif entier)
function fb(u, v) {
  const x = (u - Math.floor(u)) * N, y = (v - Math.floor(v)) * N, i = x | 0, j = y | 0, a = x - i, b = y - j;
  const I = (i + 1) & 255, J = ((j + 1) & 255) * N, j0 = (j & 255) * N, i0 = i & 255;
  return (bruit[j0 + i0] * (1 - a) + bruit[j0 + I] * a) * (1 - b) + (bruit[J + i0] * (1 - a) + bruit[J + I] * a) * b;
}
const h1 = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
const mod = (a, n) => ((a % n) + n) % n;
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

// ---------- calepinages : cell(x,y) en cm remplit C ----------
// a,b : identifiant du module · d : distance au joint · ex,ey : direction du joint · u,v : position dans le module · alt : 2e couleur
const C = { a: 0, b: 0, d: 0, ex: 0, ey: 0, u: 0, v: 0, alt: 0 };
function bord(u, v, w, h) {
  const l = u, r = w - u, t = v, b = h - v, m = Math.min(l, r, t, b);
  C.u = u; C.v = v; C.d = m; C.ex = m === l ? -1 : m === r ? 1 : 0; C.ey = C.ex ? 0 : m === t ? -1 : 1;
}
const CALE = {
  droit(s) {
    const pair = s.pose === 'damier' || s.pose === 'rayures';
    let n = Math.max(2, Math.round(80 / s.w)), m = Math.max(2, Math.round(80 / s.h));
    if (pair || s.pose === 'quinconce') { n += n % 2; m += m % 2; }
    return { W: n * s.w, H: m * s.h, f(x, y) {
      const j = Math.floor(y / s.h); if (s.pose === 'quinconce' && j % 2) x = mod(x + s.w / 2, n * s.w);
      const i = Math.floor(x / s.w); C.a = i; C.b = j; C.alt = s.pose === 'damier' ? (i + j) % 2 : s.pose === 'rayures' ? i % 2 : 0;
      bord(x - i * s.w, y - j * s.h, s.w, s.h);
    } };
  },
  hexa(s) {
    const w = s.w, R = w / Math.sqrt(3), n = Math.max(3, Math.round(60 / w)), m = Math.max(1, Math.round(60 / (3 * R)));
    return { W: n * w, H: m * 3 * R, f(x, y) {
      let best = 1e9, bx = 0, by = 0, bi = 0, bj = 0; const j0 = Math.round(y / (1.5 * R));
      for (let j = j0 - 1; j <= j0 + 1; j++) { const off = mod(j, 2) ? w / 2 : 0, i = Math.round((x - off) / w), cx = i * w + off, cy = j * 1.5 * R, d = (x - cx) ** 2 + (y - cy) ** 2; if (d < best) { best = d; bx = x - cx; by = y - cy; bi = mod(i, n); bj = mod(j, 2 * m); } }
      C.a = bi; C.b = bj; C.alt = h1(bi, bj, 3) < 0.33 ? 1 : 0; C.u = bx + w / 2; C.v = by + w / 2;
      let md = -1; for (const [nx, ny] of [[1, 0], [0.5, 0.866], [-0.5, 0.866]]) { const p = bx * nx + by * ny, q = Math.abs(p); if (q > md) { md = q; C.ex = Math.sign(p) * nx; C.ey = Math.sign(p) * ny; } }
      C.d = w / 2 - md;
    } };
  },
  anglaise(s) {
    const n = Math.round(150 / s.w), L = 98;
    return { W: 2 * L, H: n * s.w, f(x, y) {
      const j = Math.floor(y / s.w); x = mod(x + h1(j, 5) * 2 * L, 2 * L); const i = Math.floor(x / L);
      C.a = i; C.b = j; C.alt = 0; bord(x - i * L, y - j * s.w, L, s.w);
    } };
  },
  hongrie(s) {
    const B = s.bande || 48, p = s.w * Math.SQRT2, m = Math.round(100 / p);
    return { W: 2 * B, H: m * p, f(x, y) {
      const k = Math.floor(x / B), u = x - k * B, yy = mod(y + (k % 2 ? u : B - u), m * p), j = Math.floor(yy / p), v = (yy - j * p) / Math.SQRT2;
      C.a = k; C.b = j; C.alt = 0; bord(u, v, B, s.w);
      if (C.ey) { const e = C.ey; C.ex = (k % 2 ? 1 : -1) * 0.707 * e; C.ey = 0.707 * e; } C.u = u * 1.41;
    } };
  },
  batons(s) {
    const w = s.w, n = s.n || 5, P = 2 * n;
    return { W: P * w, H: P * w, f(x, y) {
      const i = Math.floor(x / w), j = Math.floor(y / w), t = mod(i - j, P);
      if (t < n) { C.a = mod(i - t, P); C.b = j; bord(x - (i - t) * w, y - j * w, n * w, w); C.alt = 0; }
      else { const q = P - 1 - t; C.a = i; C.b = mod(j - q, P) + 50; bord(x - i * w, y - (j - q) * w, w, n * w); const u = C.u; C.u = C.v; C.v = u; C.alt = 0; }
    } };
  },
};

const FINI = { mat: 0.85, satin: 0.45, brillant: 0.14 };
let PPC = 8; // pixels par cm
export const reglerDensite = (v) => { PPC = v; };

// Peint une texture : px(x,y,out) avec out = [r,g,b, nx,ny, rugosité]
function peindre(W, H, px, ppc = PPC, avecRug = false) {
  const w = Math.min(1024, Math.max(64, Math.round(W * ppc))), h = Math.min(1024, Math.max(64, Math.round(H * ppc)));
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); return [c, g, g.createImageData(w, h)]; };
  const [c1, g1, d1] = mk(), [c2, g2, d2] = mk(), r3 = avecRug ? mk() : null, o = [0, 0, 0, 0, 0, 0];
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) {
    o[3] = o[4] = 0; px(((i + 0.5) / w) * W, ((j + 0.5) / h) * H, o);
    d1.data[k] = o[0]; d1.data[k + 1] = o[1]; d1.data[k + 2] = o[2]; d1.data[k + 3] = 255;
    const q = 127 / Math.hypot(o[3], o[4], 1);
    d2.data[k] = 128 + o[3] * q; d2.data[k + 1] = 128 - o[4] * q; d2.data[k + 2] = 128 + q; d2.data[k + 3] = 255;
    if (r3) { r3[2].data[k + 1] = o[5] * 255; r3[2].data[k + 3] = 255; }
  }
  g1.putImageData(d1, 0, 0); g2.putImageData(d2, 0, 0); if (r3) r3[1].putImageData(r3[2], 0, 0);
  return { W, H, map: c1, normal: c2, rough: r3 && r3[0] };
}

const GEN = {
  carreau(s, ppc) {
    const cal = (s.pose === 'hexa' ? CALE.hexa : s.pose === 'batons' ? CALE.batons : CALE.droit)({ ...s, n: Math.max(2, Math.round((s.h || s.w) / s.w)) });
    const c = rgb(s.c), c2 = rgb(s.c2 || s.c), g = rgb(s.g || '#d8d2c6'), J = (s.j ?? 0.3) / 2;
    const z = s.style === 'zellige', clair = Math.max(c[0], c[1], c[2]) > 0.55 * (c[0] > 1 ? 255 : 1) && Math.min(c[0], c[1], c[2]) > 0.4 * (c[0] > 1 ? 255 : 1), vari = s.v ?? (z ? (clair ? 0.1 : 0.2) : s.style === 'gres' ? 0.05 : 0.03), nuage = (clair ? 0.12 : 0.22) * (s.v != null ? s.v / 0.1 : 1), rug = FINI[s.f || (z ? 'brillant' : 'satin')];
    return peindre(cal.W, cal.H, (x, y, o) => {
      cal.f(x, y); const h = h1(C.a, C.b, 1), t = C.alt ? c2 : c;
      if (C.d < J) { o[0] = g[0]; o[1] = g[1]; o[2] = g[2]; o[5] = 0.95; return; }
      if (s.style === 'pierre') { // grès effet pierre : nuages, grain, fines veines claires, un dessin par carreau
        const L = 1.7 * Math.max(s.w, s.h), u = C.u / L + h * 7, v = C.v / L + h1(C.a, C.b, 4) * 5, a = fb(u, v), b2 = fb(u * 5, v * 5), gr = h1(x * 91.7, y * 57.3) - 0.5, q = fb(u * 1.3 + 0.25 * a, v * 1.3 + 0.2 * b2);
        const nu = Math.min(1, Math.max(0, (a - 0.35) * 0.9 + (b2 - 0.5) * 0.55 + gr * 0.3)), ve = Math.max(0, 1 - Math.abs(q - 0.5) * 95) * Math.max(0, fb(u * 2.1 + 0.4, v * 2.1) - 0.42) * 1.5, l = 1 + (h - 0.5) * 0.05;
        for (let i = 0; i < 3; i++) { const t0 = (c[i] + (c2[i] - c[i]) * nu) * l; o[i] = t0 + (250 - t0) * Math.min(0.6, ve); }
        o[3] = gr * 0.05; o[4] = (b2 - 0.5) * 0.05; o[5] = rug; return;
      }
      let k = 1 + (h - 0.5) * vari * 2;
      const n = fb(x / cal.W, y / cal.H * 1), n2 = fb((x * 4) / cal.W + h, (y * 4) / cal.H);
      if (z) { k += (n2 - 0.5) * nuage + Math.max(0, 0.5 - C.d) * 0.18; o[3] = (h1(C.a, C.b, 7) - 0.5) * 0.09 + (n2 - 0.5) * 0.12; o[4] = (h1(C.a, C.b, 9) - 0.5) * 0.09 + (n - 0.5) * 0.1; }
      else if (s.style === 'gres') k += (n2 - 0.5) * 0.12;
      const ch = clair && k < 1 ? (1 - k) * 0.45 : 0; o[0] = t[0] * (k + ch); o[1] = t[1] * k; o[2] = t[2] * (k - ch * 0.7); o[5] = rug + (z ? n2 * 0.1 : 0);
      const e = C.d - J; if (e < 0.22) { const q = (1 - e / 0.22) * 0.7; o[3] += C.ex * q; o[4] += C.ey * q; }
    }, ppc, true);
  },
  parquet(s, ppc) {
    const cal = CALE[s.pose || 'anglaise'](s), c = rgb(s.c), rug = FINI[s.f || 'satin'], v = s.v ?? 0.12;
    return peindre(cal.W, cal.H, (x, y, o) => {
      cal.f(x, y); const h = h1(C.a, C.b, 1), h2 = h1(C.a, C.b, 2);
      const veine = fb(C.u / 240 + h, C.v / 11 + h2), fil = fb(C.u / 60 + h2, C.v / 2.4 + h);
      let k = 1 + (h - 0.5) * v * 2 + (veine - 0.5) * 0.3 + (fil - 0.5) * 0.18;
      const e = C.d; if (e < 0.14) { k *= 0.42 + e * 3; o[3] = C.ex * 0.5; o[4] = C.ey * 0.5; }
      const ch = (h2 - 0.5) * 0.07; o[0] = c[0] * k * (1 + ch); o[1] = c[1] * k; o[2] = c[2] * k * (1 - ch); o[5] = rug + (fil - 0.5) * 0.2;
    }, ppc, true);
  },
  bois(s, ppc) {
    const c = rgb(s.c), v = s.v ?? 1, W = 120, H = 240;
    return peindre(W, H, (x, y, o) => {
      const u = x / W, w = y / H, warp = fb(u, w) * 0.35, lame = Math.floor(u * 4);
      const fig = Math.abs(((fb(u * 1 + warp * 0.4, w + warp * 0.2) * 9) % 1) - 0.5) * 2, fil = fb(u * 14, w), fin = fb(u * 40 + 0.3, w * 2);
      const k = 1 + v * ((fig - 0.5) * 0.13 + (fil - 0.5) * 0.3 + (fin - 0.5) * 0.16 + (h1(lame, 4) - 0.5) * 0.1);
      o[0] = c[0] * k; o[1] = c[1] * k; o[2] = c[2] * k; o[3] = (fin - 0.5) * 0.08; o[5] = FINI[s.f || 'satin'] + (fil - 0.5) * 0.15;
    }, Math.min(ppc, 5), true);
  },
  pierre(s, ppc) {
    const c = rgb(s.c), c2 = rgb(s.c2 || '#8b8680'), W = 160, style = s.style || 'marbre';
    return peindre(W, W, (x, y, o) => {
      const u = x / W, v = y / W; let t;
      if (style === 'marbre') { const q = fb(u, v), r = fb(u + q * 0.5, v + q * 0.3); t = Math.max(0, 1 - Math.abs(r - 0.5) * 22) * (0.35 + 0.65 * fb(u * 2, v * 2 + 0.4)) + Math.max(0, q - 0.55) * 0.35; }
      else if (style === 'travertin') { t = fb(u + 0.1 * fb(u, v), v * 6) * 0.55 + (fb(u * 6, v * 14) > 0.8 ? 0.4 : 0); }
      else { t = Math.max(0, h1(Math.floor(x * 4), Math.floor(y * 4)) - 0.72) * 1.4 + (fb(u * 2, v * 2) - 0.5) * 0.12; }
      t = Math.min(1, Math.max(0, t)); for (let i = 0; i < 3; i++) o[i] = c[i] + (c2[i] - c[i]) * t; o[5] = FINI[s.f || 'satin'] * 0.7;
    }, Math.min(ppc, 6), true);
  },
  terrazzo(s, ppc) {
    const base = rgb(s.c), pal = (s.eclats || ['#b5432e', '#e8c9a0', '#6b6a64', '#f7f3ea']).map(rgb), W = 60, q = s.w || 2.4, n = Math.round(W / q), k = W / n;
    return peindre(W, W, (x, y, o) => {
      const i0 = Math.floor(x / k), j0 = Math.floor(y / k); let d1 = 9e9, d2 = 9e9, id = 0;
      for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
        const a = mod(i, n), b = mod(j, n), r = h1(a, b, 5), d = Math.hypot(x - (i + h1(a, b, 1)) * k, y - (j + h1(a, b, 2)) * k) - r * 0.5 * k;
        if (d < d1) { d2 = d1; d1 = d; id = h1(a, b, 3); } else if (d < d2) d2 = d;
      }
      const chip = d2 - d1 > 0.42 * k && id < 0.8, t = chip ? pal[Math.floor(id * 1.25 * pal.length) % pal.length] : base, m = 1 + (fb(x / W * 3, y / W * 3) - 0.5) * 0.08;
      o[0] = t[0] * m; o[1] = t[1] * m; o[2] = t[2] * m; o[5] = FINI[s.f || 'satin'];
    }, ppc, true);
  },
  metal(s, ppc) {
    const c = rgb(s.c || '#c9c7c2');
    return peindre(60, 60, (x, y, o) => { const f = fb(x / 60, (y / 60) * 40), k = 1 + (f - 0.5) * 0.05; o[0] = c[0] * k; o[1] = c[1] * k; o[2] = c[2] * k; o[4] = (f - 0.5) * 0.012; o[5] = (s.poli ? 0.08 : 0.3) + f * 0.08; }, Math.min(ppc, 8), true);
  },
  beton(s, ppc) {
    const c = rgb(s.c); return peindre(200, 200, (x, y, o) => { const u = x / 200, v = y / 200, k = 1 + (fb(u, v) - 0.5) * 0.16 + (fb(u * 3, v * 3) - 0.5) * 0.08; o[0] = c[0] * k; o[1] = c[1] * k; o[2] = c[2] * k; o[5] = 0.6; }, Math.min(ppc, 3), true);
  },
};

const cache = new Map(), images = new Map(), charge = new Map();
export let surImage = () => {};
export const quandImage = (f) => { surImage = f; };
const tex = (canvas, s, W, H, couleur) => {
  const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (couleur) t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(100 / W, 100 / H); t.offset.set(-(s.ox || 0) / W, (s.oz || 0) / H); /* ox, oz : départ du calepinage, en cm */ t.rotation = ((s.r || 0) * Math.PI) / 180; return t;
};

const cle = (s) => JSON.stringify(Object.entries(s).filter(([k]) => k !== 'nom' && k !== 'id').sort());
export function materiau(spec) {
  const k = cle(spec); if (cache.has(k)) return cache.get(k);
  let m;
  if (spec.k === 'verre') m = new THREE.MeshStandardMaterial({ color: spec.c || '#ffffff', roughness: 0.06, transparent: true, opacity: spec.o ?? 0.45, depthWrite: false, side: THREE.DoubleSide });
  else if (spec.k === 'peinture' || !GEN[spec.k]) {
    m = new THREE.MeshStandardMaterial({ color: spec.c || '#ffffff', roughness: FINI[spec.f || 'mat'] });
    if (spec.k === 'photo' && /^(data:image\/|(\.\/)?textures\/[\w.-]+$|\/_blob\/)/.test(spec.url || '')) {
      m.color.set('#ffffff'); m.roughness = FINI[spec.f || 'satin'];
      new THREE.TextureLoader().load(spec.url, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(100 / (spec.w || 60), 100 / (spec.h || 60)); t.rotation = ((spec.r || 0) * Math.PI) / 180; m.map = t; m.needsUpdate = true; surImage(); });
    }
  } else {
    const g = GEN[spec.k](spec, PPC);
    m = new THREE.MeshStandardMaterial({ map: tex(g.map, spec, g.W, g.H, true), normalMap: tex(g.normal, spec, g.W, g.H), roughnessMap: tex(g.rough, spec, g.W, g.H), roughness: 1 });
    if (spec.k === 'metal') { m.metalness = 1; m.normalScale.set(0.5, 0.5); }
  }
  m.userData.spec = spec; eclairer(m); cache.set(k, m); return m;
}
// Petites pastilles pour le nuancier
export function vignette(spec, taille = 72) {
  const k = cle(spec) + taille; if (images.has(k)) return images.get(k);
  let url;
  if (spec.k === 'peinture' || spec.k === 'verre') url = null; else if (spec.k === 'photo') url = spec.url;
  else {
    const cm = { bois: 60, pierre: 110, beton: 120, terrazzo: 22, metal: 30 }[spec.k] || (spec.k === 'parquet' ? 70 : Math.min(70, Math.max(18, (spec.w || 10) * 4)));
    const g = GEN[spec.k](spec, Math.min(5, (taille * 1.6) / cm + 0.6)), c = document.createElement('canvas'); c.width = c.height = taille;
    const x = c.getContext('2d'), p = x.createPattern(g.map, 'repeat'), e = (taille / cm) * (g.W / g.map.width);
    x.save(); x.scale(e, e); x.rotate((-(spec.r || 0) * Math.PI) / 180); x.fillStyle = p; x.fillRect(-4000, -4000, 8000, 8000); x.restore(); url = c.toDataURL('image/jpeg', 0.85);
  }
  images.set(k, url); return url;
}
