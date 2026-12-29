// Bibliothèque de matériaux et fabrication des textures à l'échelle réelle.
// Pour ajouter un matériau : déposer l'image dans materiaux/ et ajouter une ligne à BIBLIO.
//   image  : 'materiaux/nom.jpg'       iw : largeur réelle couverte par l'image, en cm (0 = l'image montre un seul carreau)
//   pose   : continu | droit | decale | tiers | baton      tw, th : format du carreau en cm
//   nv : nombre de carreaux différents empilés dans l'image      re : ondulation de l'émail, 0 → 1
//   joint  : mm      ru : rugosité 0 (miroir) → 1 (mat)     va : variation de teinte entre carreaux
import * as T from 'three';

export const BASE = { nom: '', image: '', motif: '', couleur: '#ffffff', iw: 100, pose: 'continu', tw: 20, th: 20, joint: 2, jc: '#cfcac1', ru: .6, me: 0, va: 0, rot: 0, dx: 0, dy: 0, nv: 1, re: 0 };

export const BIBLIO = [
  // Matériaux choisis pour le projet, tirés des photos prises en magasin
  { id: 'sol-master', nom: 'Grès effet pierre beige Master 60,5×121', image: 'materiaux/sol-pierre-beige.jpg', iw: 125, pose: 'droit', tw: 121, th: 60.5, joint: 2, jc: '#b9a98f', ru: .72, va: .015, dx: 42, dy: -1 },
  { id: 'bricklane', nom: 'Zellige Bricklane beige 7,4×30,1', image: 'materiaux/zellige-bricklane-beige.jpg', nv: 3, iw: 0, pose: 'baton', tw: 30.1, th: 7.4, joint: 3, jc: '#dcc6a8', ru: .13, va: .03, re: 1, rot: 45 },
  { id: 'ocre', nom: 'V33 Ocre rouge velours', couleur: '#a66e5d', ru: .72 },
  { id: 'blanc-velours', nom: 'Blanc velours', couleur: '#f3f1ec', ru: .55 },
  { id: 'pure-mat', nom: 'Céramique blanc mat', couleur: '#f4f2ed', ru: .48 },
  { id: 'satine', nom: 'Chromé satiné', couleur: '#c9cbcc', ru: .34, me: 1 },
  { id: 'blanc-mat', nom: 'Peinture blanche mate', couleur: '#f1efea', ru: .92 },
  { id: 'creme', nom: 'Crème existant', couleur: '#ece0c6', ru: .7 },
  { id: 'vert', nom: 'Peinture vert sauge', couleur: '#8d9b82', ru: .9 },
  { id: 'terracotta', nom: 'Peinture terracotta', couleur: '#b5694a', ru: .9 },
  { id: 'bleu', nom: 'Peinture bleu nuit', couleur: '#2f4257', ru: .9 },
  { id: 'zellige', nom: 'Zellige blanc 10×10', couleur: '#eee9dd', pose: 'droit', tw: 10, th: 10, joint: 1.5, jc: '#d9d3c6', ru: .16, va: .045 },
  { id: 'zellige-vert', nom: 'Zellige vert 5×15', couleur: '#4d7363', pose: 'decale', tw: 15, th: 5, joint: 1.5, jc: '#c9c5b8', ru: .16, va: .22 },
  { id: 'metro', nom: 'Métro blanc 15×7,5', couleur: '#f4f3ef', pose: 'decale', tw: 15, th: 7.5, joint: 2, jc: '#bdb9b0', ru: .12, va: .02 },
  { id: 'pierre', nom: 'Grès pierre 60×60', motif: 'pierre', couleur: '#cfc5b4', iw: 140, pose: 'droit', tw: 60, th: 60, joint: 2, jc: '#b5ab9b', ru: .62, va: .03 },
  { id: 'terrazzo', nom: 'Terrazzo clair 60×60', motif: 'terrazzo', couleur: '#e9e4da', iw: 100, pose: 'droit', tw: 60, th: 60, joint: 1.5, jc: '#d8d2c6', ru: .35 },
  { id: 'chene', nom: 'Chêne clair', motif: 'bois', couleur: '#c79d6c', iw: 60, ru: .55 },
  { id: 'chene-baton', nom: 'Chêne bâton rompu', motif: 'bois', couleur: '#bb9161', iw: 60, pose: 'baton', tw: 50, th: 10, joint: .4, jc: '#5f452b', ru: .5, va: .14 },
  { id: 'emaille', nom: 'Céramique blanche', couleur: '#f6f6f3', ru: .08 },
  { id: 'chrome', nom: 'Chrome', couleur: '#dfe2e4', ru: .06, me: 1 },
  { id: 'laiton', nom: 'Laiton brossé', couleur: '#c39a55', ru: .3, me: 1 },
  { id: 'noir', nom: 'Noir mat', couleur: '#1d1d1d', ru: .5, me: .2 },
];
export const depuisBiblio = id => ({ ...BASE, ...BIBLIO.find(b => b.id === id) });

const alea = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; };

// Motifs provisoires, raccordables sur les quatre bords
const MOTIFS = {
  bois(x, n, r) {
    for (let i = 0; i < 1500; i++) {
      const y = r() * n, f = 1 + Math.floor(r() * 2), a = 2 + r() * 9, p = r() * 6.3;
      x.strokeStyle = r() < .6 ? `rgba(70,38,12,${r() * .13})` : `rgba(255,228,185,${r() * .13})`; x.lineWidth = .6 + r() * 2.4;
      for (const o of [-n, 0, n]) { x.beginPath(); for (let k = 0; k <= 32; k++) x.lineTo(k * n / 32, y + o + a * Math.sin(p + f * 6.2832 * k / 32)); x.stroke(); }
    }
  },
  terrazzo(x, n, r) {
    const t = ['#b9a68c', '#8c8a84', '#d9c3a5', '#6f6a64', '#c98d6b', '#f8f5ee', '#a7ada6'];
    for (let i = 0; i < 1100; i++) {
      const cx = r() * n, cy = r() * n, R = 2 + r() ** 3 * 20, k = 5 + Math.floor(r() * 3), p = Array.from({ length: k }, (_, j) => { const a = 6.2832 * (j + r() * .6) / k, q = R * (.6 + r() * .5); return [Math.cos(a) * q, Math.sin(a) * q]; });
      x.fillStyle = t[Math.floor(r() * t.length)]; x.globalAlpha = .8;
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { x.beginPath(); p.forEach(q => x.lineTo(cx + ox + q[0], cy + oy + q[1])); x.fill(); }
    }
    x.globalAlpha = 1;
  },
  pierre(x, n, r) {
    for (let i = 0; i < 700; i++) {
      const cx = r() * n, cy = r() * n, R = 10 + r() ** 2 * 150, c = r() < .5 ? '90,72,50' : '255,248,232', a = .015 + r() * .05, s = .25 + r() * .4;
      for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
        x.save(); x.translate(cx + ox, cy + oy); x.scale(1, s);
        const g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore();
      }
    }
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < .5 ? '70,55,40' : '255,250,240'},${r() * .16})`; x.fillRect(r() * n, r() * n, 1.5, 1.5); }
  },
};
const cacheImg = new Map();
async function source(m) {
  if (m.image) {
    if (!cacheImg.has(m.image)) cacheImg.set(m.image, new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('Image illisible')); i.src = m.image; }));
    try { return await cacheImg.get(m.image); } catch (e) { cacheImg.delete(m.image); throw e; }
  }
  if (!MOTIFS[m.motif]) return null;
  const c = toile(1024, 1024), x = c.getContext('2d');
  x.fillStyle = m.couleur; x.fillRect(0, 0, 1024, 1024); MOTIFS[m.motif](x, 1024, alea(7)); return c;
}

// Liste des carreaux d'une période répétable : [x, y, largeur, hauteur, vertical]
function calepinage(m) {
  const j = m.joint / 10, a = m.tw + j, h = m.th + j;
  if (m.pose === 'baton') {
    const lon = Math.max(m.tw, m.th), lar = Math.min(m.tw, m.th), k = Math.max(2, Math.round((lon + j) / (lar + j))), u = lar + j, n = 2 * k, out = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const d = ((x - y) % n + n) % n;
      if (d === 0) out.push([x * u, y * u, k * u, u, false]);
      if (d === n - 1) out.push([x * u, y * u, u, k * u, true]);
    }
    return { W: n * u, H: n * u, out };
  }
  const pas = m.pose === 'decale' ? 2 : m.pose === 'tiers' ? 3 : 1;
  const nx = Math.min(24, Math.max(2, Math.ceil(110 / a))), ny = pas * Math.ceil(Math.min(24, Math.max(2, Math.ceil(110 / h))) / pas), out = [];
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) out.push([x * a + (y % pas) * a / pas, y * h, a, h, false]);
  return { W: nx * a, H: ny * h, out };
}

// Ondulation d'émail artisanal, en carte de normales raccordable (24 cm)
let ondeC; function onde() {
  if (ondeC) return ondeC; const n = 384, r = alea(11), w = Array.from({ length: 26 }, () => { const f = 1 + Math.floor(r() * 7), g = Math.floor(r() * 15) - 7; return [f, g, r() * 6.3, .5 / Math.hypot(f, g) ** .55]; });
  ondeC = toile(n, n); const x = ondeC.getContext('2d'), d = x.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let a = 0, b = 0; for (const [f, g, p, k] of w) { const c = Math.cos(6.2832 * (f * i + g * j) / n + p) * k, h = Math.hypot(f, g); a += c * f / h; b += c * g / h; }
    d.data.set([128 + a * 3, 128 + b * 3, 254, 255], (j * n + i) * 4);
  }
  x.putImageData(d, 0, 0); return ondeC;
}
const tex = (c, couleur) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; if (couleur) t.colorSpace = T.SRGBColorSpace; return t; };

export async function fabriquer(mat, m) {
  const src = await source(m), ancien = [mat.map, mat.normalMap, mat.roughnessMap];
  const sw = src?.naturalWidth || src?.width, sh = (src?.naturalHeight || src?.height) / (m.nv || 1);
  let W, Ht, map = null, nor = null, rug = null;
  if (m.pose === 'continu') {
    if (src) {
      const k = Math.min(1, 2048 / Math.max(sw, sh)), c = toile(sw * k, sh * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
      map = tex(c, true); W = m.iw || 100; Ht = W * sh / sw;
    }
  } else {
    const cal = calepinage(m); W = cal.W; Ht = cal.H;
    const k = Math.min(2048 / Math.max(W, Ht), 28), j = m.joint / 10 * k, r = alea(42);
    const c = toile(W * k, Ht * k), n = toile(W * k, Ht * k), q = toile(W * k, Ht * k), kx = c.width / W, ky = c.height / Ht;
    const [x, y, z] = [c, n, q].map(t => t.getContext('2d'));
    x.fillStyle = m.jc; x.fillRect(0, 0, c.width, c.height);
    y.fillStyle = 'rgb(128,128,255)'; y.fillRect(0, 0, c.width, c.height);
    z.fillStyle = 'rgb(0,235,0)'; z.fillRect(0, 0, c.width, c.height);
    const biseau = Math.max(1, .12 * k), g = Math.round(m.ru * 255);
    for (const [cx, cy, cw, chh, vert] of cal.out) {
      const v = (r() * 2 - 1) * m.va, px = r(), py = r(), demi = r() < .5, tx = (r() - .5) * m.va * 60, ty = (r() - .5) * m.va * 60, iv = Math.floor(r() * (m.nv || 1));
      // bords irréguliers du zellige
      const bord = m.re ? Array.from({ length: 28 }, () => (r() - .35) * .055 * k * m.re) : null;
      for (const ox of [0, -W]) for (const oy of [0, -Ht]) {
        if (cx + cw + ox <= 0 || cy + chh + oy <= 0) continue;
        const X = (cx + ox) * kx + j / 2, Y = (cy + oy) * ky + j / 2, w = cw * kx - j, h = chh * ky - j;
        const trace = t => { t.beginPath(); if (!bord) return t.rect(X, Y, w, h);
          const K = 7; for (let i = 0; i < K; i++) t.lineTo(X + w * i / K, Y + bord[i]); for (let i = 0; i < K; i++) t.lineTo(X + w - bord[7 + i], Y + h * i / K);
          for (let i = 0; i < K; i++) t.lineTo(X + w - w * i / K, Y + h - bord[14 + i]); for (let i = 0; i < K; i++) t.lineTo(X + bord[21 + i], Y + h - h * i / K); t.closePath(); };
        x.save(); trace(x); x.clip();
        if (src) {
          x.translate(X + w / 2, Y + h / 2);
          let l = w, t = h; const large = m.iw > 0 && m.iw > Math.max(m.tw, m.th) * 1.05;
          if (vert) { x.rotate(Math.PI / 2); [l, t] = [h, w]; }
          else if (!large && (sw > sh * 1.2) !== (l > t * 1.2) && (sh > sw * 1.2 || sw > sh * 1.2) && Math.abs(l / t - 1) > .2) { x.rotate(Math.PI / 2); [l, t] = [t, l]; }
          if (demi && (m.va > 0 || large)) x.rotate(Math.PI);
          // image plus grande que le carreau : découpe aléatoire à l'échelle réelle ; sinon l'image remplit le carreau
          const e = large ? Math.max(m.iw * k / sw, l / sw, t / sh) : Math.max(l / sw, t / sh), iw = sw * e, ih = sh * e;
          const f = large ? [px, py] : [.5, .5];
          x.drawImage(src, 0, iv * sh, sw, sh, -l / 2 - (iw - l) * f[0], -t / 2 - (ih - t) * f[1], iw, ih);
          x.setTransform(1, 0, 0, 1, 0, 0);
        } else { x.fillStyle = m.couleur; x.fillRect(X, Y, w, h); }
        if (v) { x.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; x.fillRect(X, Y, w, h); }
        x.restore();
        y.save(); trace(y); y.clip(); y.fillStyle = `rgb(${128 + tx},${128 + ty},254)`; y.fillRect(X, Y, w, h);
        if (m.re) { const o = onde(), t = 24 * k; y.globalAlpha = m.re; for (let a = X - px * t; a < X + w; a += t) for (let b = Y - py * t; b < Y + h; b += t) y.drawImage(o, a, b, t, t); y.globalAlpha = 1; }
        const b = biseau, cote = (co, ...p) => { y.fillStyle = co; y.beginPath(); for (let i = 0; i < 8; i += 2) y.lineTo(p[i], p[i + 1]); y.fill(); };
        cote('rgb(60,128,236)', X, Y, X + b, Y + b, X + b, Y + h - b, X, Y + h);
        cote('rgb(196,128,236)', X + w, Y, X + w - b, Y + b, X + w - b, Y + h - b, X + w, Y + h);
        cote('rgb(128,196,236)', X, Y, X + b, Y + b, X + w - b, Y + b, X + w, Y);
        cote('rgb(128,60,236)', X, Y + h, X + b, Y + h - b, X + w - b, Y + h - b, X + w, Y + h);
        y.restore(); z.fillStyle = `rgb(0,${g},255)`; trace(z); z.fill();
      }
    }
    map = tex(c, true); nor = tex(n); rug = tex(q);
  }
  for (const t of [map, nor, rug]) if (t) {
    t.repeat.set(100 / W, 100 / Ht); t.rotation = m.rot * Math.PI / 180; t.offset.set(-m.dx / W, -m.dy / Ht);
  }
  mat.map = map; mat.normalMap = nor; mat.roughnessMap = rug;
  mat.color.set(map ? '#ffffff' : m.couleur);
  mat.roughness = rug ? 1 : m.ru; mat.metalness = m.me; mat.needsUpdate = true;
  ancien.forEach(t => t?.dispose());
}
