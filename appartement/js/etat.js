// État : matières, options et meubles. Tout tient dans un petit JSON { mat, opts, items }.
import { BASE, GROUPE, MEUBLES, OPTIONS, AMBIANCES } from './donnees.js';
const CLE = 'appart-3d-etat-v1', clone = (x) => JSON.parse(JSON.stringify(x));
const vide = () => ({ amb: 'inspi', mat: {}, opts: { ...OPTIONS }, items: {} });
export const etat = { v: vide() };
const passe = [], futur = [], abonnes = [];
let auto = 0; export const nouvelId = () => 'u' + Date.now().toString(36) + (auto++).toString(36);
export const surChange = (f) => abonnes.push(f);
let timer;
export function sain(v) { // accepte un état venu du stockage ou d'un tiers
  const r = vide(); if (!v || typeof v !== 'object') return r;
  if (typeof v.amb === 'string') r.amb = v.amb;
  for (const k of ['mat', 'opts', 'items']) if (v[k] && typeof v[k] === 'object') Object.assign(r[k], clone(v[k])); return r;
}
function emettre(quoi) { clearTimeout(timer); timer = setTimeout(() => { try { localStorage.setItem(CLE, JSON.stringify(etat.v)); } catch { /* stockage indisponible */ } }, 250); abonnes.forEach((f) => f(quoi)); }
export function charger() { try { const t = localStorage.getItem(CLE); if (t) etat.v = sain(JSON.parse(t)); } catch { /* rien */ } }
export function modifier(f, quoi = 'tout', histoire = true) { if (histoire) { passe.push(JSON.stringify(etat.v)); if (passe.length > 80) passe.shift(); futur.length = 0; } f(etat.v); emettre(quoi); }
export const memoriser = () => { passe.push(JSON.stringify(etat.v)); futur.length = 0; };
export function annuler() { if (!passe.length) return; futur.push(JSON.stringify(etat.v)); etat.v = JSON.parse(passe.pop()); emettre('tout'); }
export function refaire() { if (!futur.length) return; passe.push(JSON.stringify(etat.v)); etat.v = JSON.parse(futur.pop()); emettre('tout'); }
export const peutAnnuler = () => passe.length > 0, peutRefaire = () => futur.length > 0;

const baseAmb = () => (AMBIANCES.find((a) => a.id === etat.v.amb) || AMBIANCES[0]).mat;
// Cherche la matière d'une clé : la surface précise, puis son groupe, puis la pièce entière
export function chaine(cle) { const r = [cle]; if (GROUPE[cle]) r.push(GROUPE[cle]); const m = /^(mur\.\w+)\.\d+$/.exec(cle); if (m && !GROUPE[cle]) r.push(m[1]); return r; }
export function matDe(cle) { const l = chaine(cle), amb = { ...BASE, ...baseAmb() }; for (const src of [etat.v.mat, amb]) for (const k of l) if (src[k]) return src[k]; return { k: 'peinture', c: '#eeeeee' }; }
export function poserMat(cle, spec) { // une matière posée sur un groupe efface les exceptions plus précises
  modifier((v) => { for (const k of Object.keys(v.mat)) if (k !== cle && chaine(k).includes(cle)) delete v.mat[k]; v.mat[cle] = spec; }, 'mat');
}

const PAR_ID = Object.fromEntries(MEUBLES.map((m) => [m.id, m]));
export function meubles() {
  const o = etat.v.opts, r = [];
  for (const m of MEUBLES) { const s = etat.v.items[m.id]; if (s === null || (m.opt && !o[m.opt])) continue; r.push(s?.neuf ? { ...m, s: {}, m: undefined, opt: m.opt, ...s, o: { ...s.o }, base: 1 } : s ? { ...m, ...s, o: { ...m.o, ...s.o }, m: { ...m.m, ...s.m }, base: 1 } : { ...m, base: 1 }); }
  for (const [id, s] of Object.entries(etat.v.items)) if (s && !PAR_ID[id] && s.t) r.push({ rot: 0, e: 0, x: 600, z: 0, L: 60, P: 60, H: 60, ...s, id });
  return r;
}
export const meuble = (id) => meubles().find((m) => m.id === id);
export const estBase = (id) => !!PAR_ID[id];
export const majMeuble = (id, d, histoire = true) => modifier((v) => { v.items[id] = { ...(v.items[id] || {}), ...d }; }, { meuble: id }, histoire);
export const supprimerMeuble = (id) => modifier((v) => { if (PAR_ID[id]) v.items[id] = null; else delete v.items[id]; }, 'meubles');
