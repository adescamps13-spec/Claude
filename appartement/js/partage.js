// Données partagées (références, matières, ambiances, suivi). En ligne : base de l'artefact. Sinon : ce navigateur.
const COL = ['catalogue', 'materiaux', 'ambiances', 'chantier', 'projet'], donnees = Object.fromEntries(COL.map((c) => [c, {}])), ecoute = [];
export const P = { db: null, assets: null, pret: false };
const cle = (c) => 'appart-3d-' + c;
export const liste = (c) => Object.entries(donnees[c]).map(([id, v]) => ({ ...v, id }));
export const surDonnees = (f) => ecoute.push(f);
const dire = (c) => ecoute.forEach((f) => f(c));
const local = (c) => { try { localStorage.setItem(cle(c), JSON.stringify(donnees[c])); } catch { /* plein ou refusé */ } };
export async function connecter() {
  for (const c of COL) try { donnees[c] = JSON.parse(localStorage.getItem(cle(c))) || {}; } catch { donnees[c] = {}; }
  COL.forEach(dire); if (!window.claude?.use) return;
  const [db, assets] = await Promise.all([claude.use('db').catch(() => null), claude.use('assets').catch(() => null)]); P.assets = assets; if (!db) return; P.db = db;
  for (const c of COL) db.collection(c).onSnapshot((s) => { if (s.metadata.fromCache && s.empty) return; donnees[c] = Object.fromEntries(s.docs.map((d) => [d.id, structuredClone(d.data())])); P.pret = true; dire(c); }, (e) => { console.warn('données partagées', c, e.code); });
}
export async function ecrire(c, id, v) { const avant = donnees[c][id]; donnees[c] = { ...donnees[c], [id]: v }; dire(c); if (P.db) { try { await P.db.doc(c + '/' + id).set(v); } catch (e) { if (avant) donnees[c][id] = avant; else delete donnees[c][id]; dire(c); throw e; } } else local(c); }
export async function effacer(c, id) { const { [id]: x, ...r } = donnees[c]; donnees[c] = r; dire(c); if (P.db) await P.db.doc(c + '/' + id).delete(); else local(c); }
// photo d'un carreau ou d'une matière : réduite puis stockée ; renvoie une adresse utilisable comme texture
export async function envoyerPhoto(fichier) {
  const img = await createImageBitmap(fichier), k = Math.min(1, 1024 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  if (P.assets) { const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86)), r = await P.assets.upload(b); return '/_blob/' + r.id; }
  const d = document.createElement('canvas'); d.width = d.height = 384; d.getContext('2d').drawImage(c, 0, 0, 384, 384); return d.toDataURL('image/jpeg', 0.8);
}
