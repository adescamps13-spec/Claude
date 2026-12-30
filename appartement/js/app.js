// Interface : barre de vues, pièces, et quatre rubriques (Matières, Meubles, Ambiance, Chantier).
import * as Sc from './scene.js';
import * as E from './etat.js';
import { PIECES, NOMS_MURS, VUES, OUVERTURES, dansPoly, pieceDe } from './plan.js';
import { NOM_GROUPE, AMBIANCES, NUANCIER, GROUPE, OPTIONS } from './donnees.js';
import { TYPES, NOM_SLOT } from './meubles.js';
import { vignette } from './matieres.js';
import { verifier } from './verif.js';
import { CHANTIER } from './chantier.js';
import * as Pa from './partage.js';

const $ = (i) => document.getElementById(i), S = Sc.S, etat = E.etat;
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const num = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString().replace('.', ',');
const tactile = matchMedia('(pointer:coarse)').matches, petit = matchMedia('(max-width:760px)');
// état de l'interface
const U = { onglet: 'matieres', cle: null, id: null, slot: null, mur: false, cat: 'peinture', vue: null, ouvert: true };
let muet = 0, downloads = null, ouverts = new Set();

// ---------------- matières : nommer, afficher ----------------
const SANS_NOM = (s) => { const { nom, id, ref, url, prix, ox, oz, ...r } = s; if (s.k === 'photo') r.url = url; return JSON.stringify(Object.entries(r).sort()); };
const CONNUS = new Map(); for (const g of NUANCIER) for (const s of g.items) if (!CONNUS.has(SANS_NOM(s))) CONNUS.set(SANS_NOM(s), s.nom);
const NOM_K = { peinture: 'Peinture', bois: 'Bois', parquet: 'Parquet', pierre: 'Pierre', terrazzo: 'Terrazzo', metal: 'Métal', beton: 'Béton ciré', photo: 'Photo', verre: 'Verre', carreau: 'Carreau' };
const teintes = (id) => NUANCIER.find((g) => g.id === id).items.map((s) => [s.nom.toLowerCase(), rvb(s.c)]), TEINTES = teintes('peinture'), BOIS = teintes('bois');
function rvb(h) { const n = parseInt(String(h).slice(1), 16) || 0; return [n >> 16, (n >> 8) & 255, n & 255]; }
function teinte(h, T = TEINTES) { const a = rvb(h); let m = 1e9, r = ''; for (const [n, b] of T) { const d = 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2; if (d < m) { m = d; r = n; } } return r; }
function nomMat(s) { const n = s.nom || CONNUS.get(SANS_NOM(s)); if (n) return n; const st = { zellige: 'Zellige', gres: 'Grès', pierre: 'Grès effet pierre', email: 'Faïence' }[s.style]; return (s.k === 'carreau' ? `${st || 'Carreau'} ${num(s.w || 10)}×${num(s.h || s.w || 10)}` : NOM_K[s.k] || 'Matière') + (s.k === 'metal' ? (s.poli ? ' chromé' : ' brossé') : s.k === 'photo' || !s.c ? '' : ', ' + (s.k === 'carreau' && s.pose === 'damier' ? 'damier ' : '') + teinte(s.c, s.k === 'bois' || s.k === 'parquet' ? BOIS : TEINTES)); }
const nomPrecis = (s) => nomMat(s) + (s.ref ? ', réf. ' + s.ref : '') + (/^#/.test(s.c || '') ? ` (${s.c}${s.c2 && s.k === 'carreau' && s.pose !== 'droit' ? ' et ' + s.c2 : ''})` : '');
const past = (s, extra = '') => `<i class="past" ${extra} data-spec="${esc(JSON.stringify(s))}"></i>`;
const file = []; let actif = false; // les vignettes se dessinent une par une pour ne pas bloquer l'écran
function peindre(racine) { for (const e of racine.querySelectorAll('[data-spec]')) { const s = JSON.parse(e.dataset.spec); e.removeAttribute('data-spec'); if (s.k === 'peinture' || s.k === 'verre') e.style.backgroundColor = s.c; else { if (s.k === 'photo') e.style.backgroundSize = Math.max(100, (s.w || 60) * 4) + '%'; e.style.backgroundColor = s.c || '#ddd'; file.push([e, s]); } } if (!actif && file.length) { actif = true; setTimeout(suite, 0); } }
function suite() { const t = performance.now(); while (file.length && performance.now() - t < 12) { const [e, s] = file.shift(); if (!e.isConnected) continue; try { const u = vignette(s); if (u && !/["\\)]/.test(u)) e.style.backgroundImage = `url("${u}")`; } catch { /* aperçu absent */ } } if (file.length) setTimeout(suite, 0); else actif = false; }

const nomCle = (c) => { if (NOM_GROUPE[c]) return NOM_GROUPE[c]; const [t, p, i] = c.split('.'); if (t === 'mur') return i === undefined ? 'Tous les murs' : NOMS_MURS[p]?.[i] || 'Mur'; return { sol: 'Sol', plafond: 'Plafond' }[t] || c; };
const pieceCle = (c) => { const m = /^(?:mur|sol|plafond)\.(\w+)/.exec(c) || /^(cuisine|sdb|wc|entree)\./.exec(c); return m && PIECES[m[1]] ? m[1] : null; };
const surfaces = () => Sc.surfacesListe().map((m) => m.userData);
const aireCle = (c) => surfaces().filter((u) => ['sol', 'mur', 'plafond'].includes(u.genre) && E.chaine(u.cle).includes(c)).reduce((a, u) => a + (u.aire || 0), 0);
const visibles = () => E.meubles().filter((m) => !m.nosel);
const dePiece = (m) => pieceDe(m.x, m.z) || m.p;
const FINS = ['boiseries', 'portes', 'fenetres'];
function clesPiece(p) { // ce qu'on peut changer dans une pièce, du plus visible au détail
  const r = ['sol.' + p, 'mur.' + p]; for (const c of Object.keys(etat.v.mat).concat(p === 'entree' ? 'mur.entree.2' : [])) if (c.startsWith('mur.' + p + '.') && !GROUPE[c] && !r.includes(c)) r.push(c);
  if (p === 'sdb') r.push('sdb.carreau'); for (const m of visibles()) if (dePiece(m) === p) for (const c of Object.values(m.s || {})) if (NOM_GROUPE[c]) r.push(c);
  return [...new Set(r.filter((c) => !FINS.includes(c)).concat('plafond.' + p, FINS))];
}

// ---------------- dessin du panneau ----------------
let vueAvant = '';
function rendre() {
  const c = $('contenu'), cleVue = [U.onglet, U.cle, U.id, U.slot, U.vue, S.piece].join('|'), haut = cleVue === vueAvant ? c.scrollTop : 0; vueAvant = cleVue;
  c.innerHTML = { matieres: vMatieres, meubles: vMeubles, ambiances: vAmbiances, chantier: vChantier }[U.onglet](); c.scrollTop = haut; peindre(c); barres();
}
function barres() {
  for (const b of document.querySelectorAll('#onglets button')) b.setAttribute('aria-pressed', U.ouvert && b.dataset.v === U.onglet);
  for (const b of document.querySelectorAll('#modes button')) b.setAttribute('aria-pressed', b.dataset.v === S.mode);
  $('pieces').querySelectorAll('button').forEach((b) => { b.setAttribute('aria-pressed', (b.dataset.v || null) === S.piece); b.hidden = !b.dataset.v && S.mode === 'visite'; });
  $('b-annuler').disabled = !E.peutAnnuler(); $('b-refaire').disabled = !E.peutRefaire(); $('panneau').classList.toggle('ferme', !U.ouvert);
}
const retour = (t, a = 'fermer') => `<button class="retour" data-a="${a}">‹ ${esc(t)}</button>`;

function vMatieres() {
  if (U.cle || U.slot) return vMatiere();
  if (!S.piece) return `<h2>Matières</h2><p class="note">Touchez un sol, un mur ou un meuble dans la maquette, ou choisissez une pièce.</p>${Object.entries(PIECES).map(([k, p]) => `<button class="ligne" data-a="piece" data-v="${k}">${past(E.matDe('sol.' + k))}${past(E.matDe(k === 'sdb' ? 'sdb.carreau' : 'mur.' + k))}<span><b>${p.nom}</b><small>${num(p.surface, 2)} m²</small></span></button>`).join('')}`;
  const p = S.piece; return `<h2>${PIECES[p].nom}</h2><p class="note">${num(PIECES[p].surface, 2)} m², ${PIECES[p].h} cm sous plafond</p>${clesPiece(p).map((c) => { const s = E.matDe(c), a = /^(sol|mur|plafond|sdb\.carreau)/.test(c) ? aireCle(c) : 0; return `<button class="ligne" data-a="cle" data-v="${c}">${past(s)}<span><b>${esc(nomCle(c))}</b><small>${esc(nomMat(s))}</small></span>${a ? `<em>${num(a)} m²</em>` : ''}</button>`; }).join('')}<p class="note" style="margin-top:14px">Pour un seul mur, touchez-le dans la maquette.</p>`;
}
const cible = () => { if (U.cle) return { lire: () => E.matDe(U.cle), nom: nomCle(U.cle) }; const it = E.meuble(U.id); return it && { lire: () => Sc.matSlot(it, U.slot), nom: `${NOM_SLOT[U.slot] || 'Matière'}, ${it.nom}` }; };
function poser(spec, histoire = true) {
  if (U.cle) { if (histoire) E.poserMat(U.cle, spec); else E.modifier((v) => { v.mat[U.cle] = spec; }, 'mat', false); }
  else if (U.id && U.slot) { const it = E.meuble(U.id); E.majMeuble(U.id, { m: { ...(etat.v.items[U.id]?.m || it.m), [U.slot]: spec } }, histoire); }
}
const CATS = () => [...NUANCIER.map((g) => [g.id, g.nom]), ['refs', 'Mes références']];
function vMatiere() {
  const q = cible(); if (!q) { U.id = U.slot = null; return vMatieres(); } const s = q.lire(), sig = SANS_NOM(s), p = U.cle && pieceCle(U.cle), mur = /^mur\.(\w+)/.exec(U.cle || '') || (U.murDe && U.cle === 'sdb.carreau');
  const items = U.cat === 'refs' ? Pa.liste('materiaux').filter((m) => m.k) : NUANCIER.find((g) => g.id === U.cat).items;
  return `${retour(p ? PIECES[p].nom : 'Retour')}<h2>${esc(q.nom)}</h2><p class="note">${esc(nomMat(s))}${p && /^(sol|mur|plaf|sdb\.c)/.test(U.cle) ? `, ${num(aireCle(U.cle))} m²` : ''}</p>
  ${mur && U.murDe ? `<div class="seg" role="group"><button data-a="portee" data-v="0" aria-pressed="${U.cle !== U.murDe}">${GROUPE[U.murDe] ? 'Tout le carrelage' : 'Tous les murs'}</button><button data-a="portee" data-v="1" aria-pressed="${U.cle === U.murDe}">Ce mur seulement</button></div>` : ''}
  ${U.id ? `<button class="b" style="margin-top:10px" data-a="voirmeuble">Taille et réglages du meuble</button>` : ''}
  <div class="puces">${CATS().map(([k, n]) => `<button data-a="cat" data-v="${k}" aria-pressed="${k === U.cat}">${n}</button>`).join('')}</div>
  <div class="grille">${items.map((m, i) => `<button data-a="mat" data-v="${i}" aria-pressed="${SANS_NOM(m) === sig}">${past(m)}${esc(m.nom)}</button>`).join('')}</div>
  ${U.cat === 'refs' ? vRefMat(items) : ''}
  <h3>Ajuster</h3>${vAjuster(s)}`;
}
const opt = (l, v) => l.map(([k, n]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${n}</option>`).join('');
const FORMATS = ['5x5', '10x10', '13x13', '15x15', '20x20', '30x30', '60x60', '5x15', '6.5x20', '7.5x15', '7.5x30', '10x30', '30x60', '60x120'];
function vAjuster(s) {
  const c = (k, n, d) => `<label>${n}<input type="color" id="aj-${k}" data-aj="${k}" value="${esc(/^#[0-9a-f]{6}$/i.test(s[k]) ? s[k] : d)}"></label>`, sel = (k, n, l, v) => `<label>${n}<select id="aj-${k}" data-aj="${k}">${opt(l, v)}</select></label>`, r = []; const f = `${s.w || 10}x${s.h || s.w || 10}`;
  if (s.k !== 'photo') r.push(c('c', 'Couleur', '#dddddd'));
  if (['damier', 'rayures', 'hexa'].includes(s.pose) || s.k === 'pierre') r.push(c('c2', '2e couleur', '#ffffff'));
  if (s.k === 'carreau') r.push(c('g', 'Joint', '#cfc8ba'), sel('format', 'Format (cm)', [...new Set([f, ...FORMATS])].map((x) => [x, x.replace('x', ' × ').replaceAll('.', ',')]), f), sel('pose', 'Pose', [['droit', 'Droite'], ['quinconce', 'Quinconce'], ['damier', 'Damier'], ['rayures', 'Rayures'], ['batons', 'Bâtons'], ['hexa', 'Hexagones']], s.pose), sel('style', 'Matière', [['zellige', 'Zellige'], ['gres', 'Grès'], ['pierre', 'Effet pierre'], ['email', 'Faïence']], s.style));
  if (s.k === 'parquet') r.push(sel('pose', 'Pose', [['anglaise', 'Droite'], ['hongrie', 'Hongrie'], ['batons', 'Bâtons']], s.pose), sel('w', 'Largeur lame', [6, 7, 8, 9, 12, 14, 18, 22].map((x) => [x, x + ' cm']), s.w));
  if (s.k === 'photo') r.push(`<label>Largeur (cm)<input inputmode="decimal" id="aj-w" data-aj="w" value="${esc(s.w)}"></label><label>Hauteur (cm)<input inputmode="decimal" id="aj-h" data-aj="h" value="${esc(s.h)}"></label>`);
  if (['peinture', 'carreau', 'photo'].includes(s.k)) r.push(sel('f', 'Finition', [['mat', 'Mat'], ['satin', 'Satiné'], ['brillant', 'Brillant']], s.f || (s.style === 'zellige' ? 'brillant' : 'mat')));
  if (!['peinture', 'terrazzo', 'beton'].includes(s.k)) r.push(sel('r', 'Sens', [[0, 'Normal'], [90, 'Tourné'], [45, 'Diagonale']], s.r || 0));
  return `<div class="champs">${r.join('')}</div>${U.cle && etat.v.mat[U.cle] ? '<button class="b" data-a="matdefaut">Revenir à la matière de l’ambiance</button>' : ''}`;
}
const vRefMat = (l) => `${l.length ? '' : '<p class="note">Aucune référence enregistrée. Donnez un nom, un lien ou une photo à Claude dans la conversation, ou ajoutez-la ici.</p>'}
  <details id="d-refmat"><summary>Ajouter une peinture ou un carreau</summary><form data-f="refmat"><div class="champs"><label class="l">Nom ou référence<input id="rm-nom" required maxlength="80"></label><label>Couleur<input type="color" id="rm-c" value="#b9613f"></label><label>Largeur (cm)<input id="rm-w" inputmode="decimal" placeholder="10"></label><label>Hauteur (cm)<input id="rm-h" inputmode="decimal" placeholder="10"></label><label class="l">Photo du motif, prise bien à plat (facultatif)<input type="file" id="rm-photo" accept="image/*"></label></div><p class="note">Sans dimensions, c'est une peinture. Avec, c'est un carreau. La photo couvre la surface indiquée.</p><button class="b p">Ajouter et poser</button></form></details>${l.length ? `<details id="d-supmat"><summary>Supprimer une référence</summary>${l.map((m) => `<button class="ligne" data-a="supmat" data-v="${esc(m.id)}"><span><b>${esc(m.nom)}</b></span><em>Supprimer</em></button>`).join('')}</details>` : ''}`;

// ---------------- meubles ----------------
const TITRE = ['Ça rentre', 'Ça rentre, mais c’est juste', 'Ça ne rentre pas'];
const dims = (m) => [m.L, m.P, m.H].map((v) => num(v)).join(' × ') + ' cm';
function verdict(it) { const v = verifier(it, E.meubles()); return `<div class="verdict v${v.note}" id="verdict"><b>${TITRE[v.note]}</b><ul>${v.pts.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul></div>`; }
function vMeubles() {
  if (U.vue === 'ajout' || U.vue === 'remplacer') return vCatalogue(); const it = U.id && E.meuble(U.id); if (it) return vMeuble(it);
  const tous = E.meubles(), l = tous.filter((m) => !m.nosel && m.t !== 'elec' && (!S.piece || dePiece(m) === S.piece)), par = {}; for (const m of l) (par[dePiece(m)] ||= []).push(m);
  return `<h2>Meubles</h2><p class="note">Ouvrez un élément pour changer sa taille ou le remplacer par une référence.</p><button class="b p" data-a="ajout">Ajouter un meuble</button>${Object.entries(par).map(([p, ms]) => `<h3>${PIECES[p]?.nom || 'Ailleurs'}</h3>${ms.map((m) => { const n = verifier(m, tous).note, montre = n === 2 || (n && etat.v.items[m.id]); return `<button class="ligne" data-a="meuble" data-v="${esc(m.id)}"><span><b>${esc(m.nom)}</b><small>${dims(m)}</small></span>${montre ? `<i class="point n${n}" title="${TITRE[n]}"></i>` : ''}</button>`; }).join('')}`).join('') || '<p class="note" style="margin-top:16px">Cette pièce est vide pour l’instant.</p>'}`;
}
function vMeuble(it) {
  const t = TYPES[it.t] || TYPES.bloc, ch = (k, n, v) => `<label>${n}<input id="mb-${k}" data-dim="${k}" inputmode="decimal" value="${num(v)}"></label>`, change = etat.v.items[it.id];
  return `${retour('Meubles')}<h2>${esc(it.nom)}</h2><p class="note">${esc(it.ref || t.nom)}${/^https:\/\//.test(it.url || '') ? ` · <a href="${esc(it.url)}" target="_blank" rel="noopener">voir la fiche</a>` : ''}</p>${verdict(it)}
  <div class="champs">${ch('L', 'Largeur', it.L)}${ch('P', 'Profondeur', it.P)}${ch('H', 'Hauteur', it.H)}</div>
  ${it.t === 'elec' ? '' : `<div class="suite"><button class="b p" data-a="remplacer">Remplacer par une référence</button></div>`}
  <h3>Couleurs et matières</h3>${t.s.map((s) => { const m = Sc.matSlot(it, s); return `<button class="ligne" data-a="slot" data-v="${s}">${past(m)}<span><b>${NOM_SLOT[s] || s}</b><small>${esc(nomMat(m))}</small></span></button>`; }).join('') || '<p class="note">Rien à régler.</p>'}
  <h3>Position</h3><label class="bascule">Déplacer au doigt dans la vue<input type="checkbox" id="mb-libre" data-libre ${it.fixe ? '' : 'checked'}></label>
  <div class="champs">${ch('x', 'Vers la droite', it.x)}${ch('z', 'Vers le bas', it.z)}${ch('e', 'Hauteur du sol', it.e)}</div>
  <div class="suite"><button class="b" data-a="tourner">Tourner de 90°</button><button class="b" data-a="dupliquer">Dupliquer</button></div>
  <div class="suite">${E.estBase(it.id) && change ? '<button class="b" data-a="origine">Remettre l’original</button>' : ''}<button class="b d" data-a="supprimer">Retirer de la pièce</button></div>`;
}
const FAMS = () => { const g = {}; for (const [k, t] of Object.entries(TYPES)) if (!['elec', 'mesure', 'spot', 'plan'].includes(k)) (g[t.fam] ||= []).push([k, t.nom]); return Object.entries(g).map(([f, l]) => `<optgroup label="${f}">${opt(l)}</optgroup>`).join(''); };
const borne = (v, a, b, d) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
function refSaine(r) { // une référence peut venir d'un autre appareil : on ne garde que des valeurs sûres
  const t = TYPES[r.t] ? r.t : 'bloc', d = TYPES[t].d, m = {}; for (const [k, s] of Object.entries(r.m || {})) if (s && typeof s === 'object') m[k] = s;
  return { t, nom: String(r.nom || TYPES[t].nom).slice(0, 80), ref: r.ref ? String(r.ref).slice(0, 80) : undefined, url: r.url ? String(r.url).slice(0, 400) : undefined, L: borne(r.L, 0.5, 600, d[0]), P: borne(r.P, 0.5, 600, d[1]), H: borne(r.H, 0.2, 300, d[2]), ...(r.e != null && { e: borne(r.e, 0, 280, 0) }), m, o: r.o && typeof r.o === 'object' ? r.o : {}, cat: r.id };
}
function vCatalogue() {
  const it = U.vue === 'remplacer' && E.meuble(U.id), l = Pa.liste('catalogue'), t0 = it?.t || 'canape', d = it ? [it.L, it.P, it.H] : TYPES[t0].d;
  return `${retour(it ? it.nom : 'Meubles', 'finvue')}<h2>${it ? 'Remplacer' : 'Ajouter un meuble'}</h2><p class="note">${it ? `${esc(it.nom)}, ${dims(it)}. Le nouveau se cale au même endroit, dos au mur.` : S.piece ? 'Il se pose au milieu de la pièce. Glissez-le ensuite.' : 'Choisissez d’abord une pièce en haut, sinon il va dans le séjour.'}</p>
  ${l.length ? `<h3>Mes références</h3>${l.map((r) => { const s = refSaine(r); return `<button class="ligne" data-a="refmeuble" data-v="${esc(r.id)}"><span><b>${esc(s.nom)}</b><small>${esc([s.ref, dims(s)].filter(Boolean).join(', '))}</small></span></button>`; }).join('')}` : ''}
  <h3>Nouvelle référence</h3><form data-f="refmeuble"><div class="champs"><label class="l">Type<select id="rf-t">${FAMS().replace(`value="${t0}"`, `value="${t0}" selected`)}</select></label><label class="l">Nom ou référence<input id="rf-nom" required maxlength="80" placeholder="Marque, modèle"></label><label>Largeur<input id="rf-L" inputmode="decimal" required value="${num(d[0])}"></label><label>Profondeur<input id="rf-P" inputmode="decimal" required value="${num(d[1])}"></label><label>Hauteur<input id="rf-H" inputmode="decimal" required value="${num(d[2])}"></label><label class="l">Lien (facultatif)<input id="rf-url" type="url" placeholder="https://"></label><label class="l">Couleur principale<input type="color" id="rf-c" value="#d9d4ca"></label></div><button class="b p">Voir si ça rentre</button></form>
  <p class="note" style="margin-top:14px">Pour un meuble ressemblant, envoyez le lien ou la photo à Claude dans la conversation. La référence apparaîtra ici.</p>${l.length ? `<details id="d-supref"><summary>Supprimer une référence</summary>${l.map((r) => `<button class="ligne" data-a="supref" data-v="${esc(r.id)}"><span><b>${esc(r.nom)}</b></span><em>Supprimer</em></button>`).join('')}</details>` : ''}`;
}
function murLong(p) { const q = PIECES[p].poly; let b = null; q.forEach((a, i) => { const c = q[(i + 1) % q.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (!b || l > b.l) b = { l, x: (a[0] + c[0]) / 2, z: (a[1] + c[1]) / 2, nx: -(c[1] - a[1]) / l, nz: (c[0] - a[0]) / l }; }); if (!dansPoly(b.x + b.nx * 5, b.z + b.nz * 5, q)) { b.nx *= -1; b.nz *= -1; } return b; }
function placer(r) {
  const it = U.vue === 'remplacer' && E.meuble(U.id); let id;
  if (it) { // on garde le dos du meuble en place
    const a = (it.rot * Math.PI) / 180, dx = it.x - (Math.sin(a) * it.P) / 2, dz = it.z - (Math.cos(a) * it.P) / 2, meme = it.t === r.t; id = it.id;
    E.modifier((v) => { v.items[id] = JSON.parse(JSON.stringify({ ...r, neuf: 1, x: +(dx + (Math.sin(a) * r.P) / 2).toFixed(1), z: +(dz + (Math.cos(a) * r.P) / 2).toFixed(1), rot: it.rot, e: r.e ?? (it.t === 'suspension' && meme ? it.e + it.H - r.H : it.e), fixe: it.fixe, p: it.p, s: meme && !Object.keys(r.m).length ? it.s || {} : {}, o: { ...(meme ? it.o : {}), ...r.o } })); }, 'meubles');
  } else {
    const p = S.piece || 'sejour', t = TYPES[r.t], q = PIECES[p].poly, mur = t.mural && murLong(p), xs = q.map((a) => a[0]), zs = q.map((a) => a[1]), c = VUES[p].centre || [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2]; id = E.nouvelId();
    E.modifier((v) => { v.items[id] = JSON.parse(JSON.stringify({ ...r, x: mur ? +(mur.x + (mur.nx * r.P) / 2).toFixed(1) : c[0], z: mur ? +(mur.z + (mur.nz * r.P) / 2).toFixed(1) : c[1], rot: mur ? ((Math.round((Math.atan2(mur.nx, mur.nz) * 180) / Math.PI) + 360) % 360) : 0, e: r.e ?? (r.t === 'suspension' ? PIECES[p].h - r.H : t.mural ? 120 : 0), fixe: false, p })); }, 'meubles');
  }
  U.vue = null; ouvrirMeuble(id);
}
function ouvrirMeuble(id) { U.onglet = 'meubles'; U.id = id; U.cle = U.slot = U.vue = null; const it = E.meuble(id); silence(() => Sc.selectionner(it ? { id, nom: it.nom } : null)); rendre(); }

// ---------------- ambiances et lumière ----------------
const BANDE = ['cuisine.bar', 'sol.cuisine', 'cuisine.bas', 'cuisine.haut', 'cuisine.plan', 'mur.sejour'];
function matsDe(v) { const garde = etat.v; etat.v = v; const r = BANDE.map((c) => E.matDe(c)); etat.v = garde; return r; }
const bande = (l) => `<span class="bande">${l.map((s) => `<i data-spec="${esc(JSON.stringify(s))}"></i>`).join('')}</span>`;
const bascule = (k, n, inv) => `<label class="bascule">${n}<input type="checkbox" id="op-${k.replace(':', '-')}" data-op="${k}" ${inv ? 'data-inv' : ''} ${!!etat.v.opts[k] !== !!inv ? 'checked' : ''}></label>`;
const seg = (k, l) => `<div class="seg" role="group">${l.map(([v, n]) => `<button data-a="op" data-k="${k}" data-v="${v}" aria-pressed="${etat.v.opts[k] === v}">${n}</button>`).join('')}</div>`;
const heure = (h) => `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const lireEtat = (t) => { try { return E.sain(typeof t === 'string' ? JSON.parse(t) : t); } catch { return null; } };
function vAmbiances() {
  const pur = !Object.keys(etat.v.mat).length, m = Pa.liste('ambiances').map((a) => ({ ...a, v: lireEtat(a.etat) })).filter((a) => a.v);
  return `<h2>Ambiance</h2><p class="note">Un point de départ complet. Vous changez ensuite ce que vous voulez.</p><h3>Lumière</h3><label>Heure : <b id="t-heure">${heure(etat.v.opts.heure)}</b><input type="range" id="op-heure" min="6" max="23" step="0.5" value="${etat.v.opts.heure}"></label>${seg('saison', [['hiver', 'Hiver'], ['mi', 'Mi-saison'], ['ete', 'Été']])}${bascule('lampes', 'Lampes allumées')}
  <h3>Mes ambiances</h3>${m.map((a) => `<button class="amb" data-a="charger" data-v="${esc(a.id)}">${bande(matsDe(a.v))}<b>${esc(a.nom)}</b></button>`).join('')}<form data-f="ambiance"><label>Garder l'état actuel sous le nom<input id="am-nom" required maxlength="60" placeholder="Bar vert, parquet clair"></label><div class="suite"><button class="b p">Enregistrer</button></div></form>${m.length ? `<details id="d-supamb"><summary>Supprimer une ambiance</summary>${m.map((a) => `<button class="ligne" data-a="supamb" data-v="${esc(a.id)}"><span><b>${esc(a.nom)}</b></span><em>Supprimer</em></button>`).join('')}</details>` : ''}
  <h3>Points de départ</h3>${AMBIANCES.map((a) => `<button class="amb" data-a="ambiance" data-v="${a.id}" aria-pressed="${pur && etat.v.amb === a.id}">${bande(matsDe({ ...etat.v, amb: a.id, mat: {} }))}<b>${a.nom}</b><small>${esc(a.note)}</small></button>`).join('')}
  <h3>Formes</h3><p class="note">Bar</p>${seg('bar', [['carre', 'Carré'], ['arrondi', 'Arrondi']])}<p class="note" style="margin-top:12px">Poignées</p>${seg('poignee', [['gorge', 'Gorge'], ['barre', 'Barre'], ['bouton', 'Bouton']])}
  <div style="margin-top:12px">${bascule('placards', "Placards d'entrée du projet")}${bascule('moulures', 'Moulures des plafonds')}${bascule('existant', 'Cheminée et radiateurs')}${OUVERTURES.filter((o) => o.gond).map((o) => bascule('f:' + o.id, o.nom + ' ouverte', 1)).join('')}</div>
  <div class="suite"><button class="b d" data-a="zero">Tout remettre comme au départ</button></div>`;
}

// ---------------- chantier ----------------
const NOM_EL = { prise: 'Prises', inter: 'Interrupteurs', rj45: 'Réseau', '20A': 'Circuit 20 A', '32A': 'Circuit 32 A', eau: 'Eau', lumiere: 'Sortie de câble' };
const elecs = () => { const o = etat.v.opts.elec; etat.v.opts.elec = true; const r = E.meubles().filter((m) => m.t === 'elec'); etat.v.opts.elec = o; return r; };
const faits = () => Pa.liste('chantier').find((d) => d.id === 'liste')?.faits || {};
function habillages() { // carrelage posé sur des volumes, en plus des murs et des sols
  const r = {}; for (const m of E.meubles()) for (const s of TYPES[m.t]?.s || []) { const a = { habillage: m.t === 'bar' ? (m.L + m.P) * m.H : m.L * m.H, carreau: m.t === 'muret' ? 2 * m.L * (m.o?.m || m.H) : m.L * m.H, tablier: m.L * m.H, sol: m.L * m.P, plan: m.L * m.P }[s]; if (!a) continue; const x = Sc.matSlot(m, s); if (!['carreau', 'photo', 'pierre', 'terrazzo'].includes(x.k)) continue; const n = nomMat(x) + ' (volumes)'; r[n] = (r[n] || 0) + a / 1e4; } return r;
}
function quantites() { const r = { Sols: {}, Murs: {}, Plafonds: {} }; for (const u of surfaces()) { const g = { sol: 'Sols', mur: 'Murs', plafond: 'Plafonds' }[u.genre]; if (!g || u.piece === 'balcon' || !PIECES[u.piece]) continue; const n = nomMat(E.matDe(u.cle)); (r[g][n] ||= { a: 0, p: new Set() }).a += u.aire || 0; r[g][n].p.add(PIECES[u.piece].nom); } return r; }
function vChantier() {
  const f = faits(), tot = CHANTIER.flatMap((s) => s[1]).length, ok = CHANTIER.flatMap((s) => s[1]).filter((x) => f[x[0]]).length, el = elecs(), par = {}; for (const m of el) (par[dePiece(m)] ||= []).push(m); const q = quantites(), hb = Object.entries(habillages());
  return `<h2>Chantier</h2><p class="note">${ok} point${ok > 1 ? 's' : ''} réglé${ok > 1 ? 's' : ''} sur ${tot}. À parcourir avec l'entrepreneur.</p>${CHANTIER.map(([t, l]) => `<details id="c-${t.length}" ${ouverts.has('c-' + t.length) ? 'open' : ''}><summary>${t}</summary>${l.map(([id, n, d]) => `<label class="coche"><input type="checkbox" id="k-${id}" data-fait="${id}" ${f[id] ? 'checked' : ''}><span><b>${n}</b><small>${d}</small></span></label>`).join('')}</details>`).join('')}
  <h3>Prises, interrupteurs et eau</h3><p class="note">Première proposition, à valider sur place avec l'électricien.</p>${bascule('elec', 'Afficher dans la maquette')}<div class="legende">${Object.entries(NOM_EL).map(([k, n]) => `<span><i style="background:${Sc.COUL_REP[k][0]}"></i>${n}</span>`).join('')}</div>
  ${Object.entries(par).map(([p, l]) => `<details id="e-${p}" ${ouverts.has('e-' + p) ? 'open' : ''}><summary>${PIECES[p]?.nom || p} (${l.length})</summary>${l.map((m) => `<button class="ligne" data-a="elec" data-v="${esc(m.id)}"><i class="point" style="background:${(Sc.COUL_REP[m.o?.v] || ['#888'])[0]}"></i><span><b>${esc(m.nom)}</b><small>${m.o?.n > 1 ? m.o.n + ' postes, ' : ''}à ${num(m.e, 0)} cm du sol</small></span></button>`).join('')}</details>`).join('')}
  <form data-f="elec"><div class="champs"><label class="l">Ajouter un point<select id="el-v">${opt(Object.entries(NOM_EL))}</select></label><label>Pièce<select id="el-p">${opt(Object.entries(PIECES).map(([k, p]) => [k, p.nom]), S.piece || 'cuisine')}</select></label><label>Postes<select id="el-n">${opt([[1, 1], [2, 2], [3, 3], [4, 4]])}</select></label><label>Hauteur<input id="el-e" inputmode="decimal" value="25"></label></div><button class="b">Ajouter, puis glisser</button></form>
  <h3>Quantités</h3><p class="note">Surfaces nettes, sans les chutes. Comptez 10 % de plus, 15 % en diagonale ou en point de Hongrie.</p>${Object.entries(q).map(([g, l]) => `<details id="q-${g}" ${ouverts.has('q-' + g) ? 'open' : ''}><summary>${g} (${num(Object.values(l).reduce((a, x) => a + x.a, 0))} m²)</summary>${Object.entries(l).sort((a, b) => b[1].a - a[1].a).map(([n, x]) => `<div class="ligne"><span><b>${esc(n)}</b><small>${[...x.p].join(', ')}</small></span><em>${num(x.a)} m²</em></div>`).join('')}${g === 'Murs' ? hb.map(([n, a]) => `<div class="ligne"><span><b>${esc(n)}</b><small>Bar, coffrages, plans, crédences</small></span><em>${num(a)} m²</em></div>`).join('') : ''}</details>`).join('')}
  <h3>Pour l'entrepreneur</h3><p class="note">Matières, équipements, prises et points encore ouverts, en texte.</p><div class="suite"><button class="b p" data-a="copier">Copier le récapitulatif</button></div><textarea id="recap" hidden readonly aria-label="Récapitulatif"></textarea>`;
}
function recap() {
  const l = ['PROJET APPARTEMENT : RÉCAPITULATIF', '']; for (const [p, P] of Object.entries(PIECES)) {
    l.push(`${P.nom.toUpperCase()} (${num(P.surface, 2)} m², ${P.h} cm sous plafond)`); for (const c of clesPiece(p)) if (!['boiseries', 'portes', 'fenetres'].includes(c)) { const a = /^(sol|mur|plafond|sdb\.carreau)/.test(c) ? ` : ${num(aireCle(c))} m²` : ''; l.push(`- ${nomCle(c)}${a}, ${nomPrecis(E.matDe(c))}`); }
    const ms = visibles().filter((m) => dePiece(m) === p && m.t !== 'elec'); if (ms.length) l.push('  Équipements (L × P × H) :', ...ms.map((m) => `  - ${m.nom}, ${dims(m)}${m.ref ? ', réf. ' + m.ref : ''}`));
    const el = elecs().filter((m) => dePiece(m) === p); if (el.length) l.push('  Électricité et eau :', ...el.map((m) => `  - ${m.nom}${m.o?.n > 1 ? ' ×' + m.o.n : ''}, à ${num(m.e, 0)} cm du sol`)); l.push('');
  }
  const f = faits(); l.push('POINTS À RÉGLER'); for (const [, s] of CHANTIER) for (const [id, n, d] of s) if (!f[id]) l.push(`- ${n} : ${d}`); return l.join('\n');
}

// ---------------- actions ----------------
let tb; function bulle(t, a) { const b = $('bulle'); b.textContent = t; if (a) { const x = document.createElement('button'); x.textContent = a[0]; x.onclick = () => { b.hidden = true; a[1](); }; b.append(x); } b.hidden = false; clearTimeout(tb); tb = setTimeout(() => { b.hidden = true; }, 5000); }
const silence = (f) => { muet++; try { f(); } finally { muet--; } };
const defaire = ['Annuler', () => E.annuler()];
const echec = () => bulle("L'enregistrement n'a pas marché. Réessayez dans un instant.");
function aller(mode, piece) { Sc.vue(mode, piece); $('manette').hidden = !(tactile && mode === 'visite'); barres(); const b = $('pieces').querySelector('[aria-pressed=true]'); b?.scrollIntoView({ inline: 'center', block: 'nearest' }); etiquettes(); }
function versCle(c, mur) { U.onglet = 'matieres'; U.cle = c; U.murDe = mur || null; U.id = U.slot = null; categorie(); }
function categorie() { const s = cible()?.lire(); if (s) U.cat = { peinture: 'peinture', carreau: 'carrelage', parquet: 'sol', terrazzo: 'sol', beton: 'sol', bois: 'bois', pierre: 'pierre', metal: 'pierre', photo: 'refs' }[s.k] || 'peinture'; if (Pa.liste('materiaux').some((m) => m.nom && m.nom === s?.nom)) U.cat = 'refs'; }
const A = {
  mode(v) { const p = S.piece; U.cle = U.id = U.slot = null; silence(() => Sc.selectionner(null)); aller(v, v === 'visite' ? p || 'cuisine' : p); rendre(); if (v === 'visite') bulle(tactile ? 'Glissez pour regarder, la manette sert à marcher.' : 'Glissez pour regarder, flèches ou ZQSD pour marcher.'); },
  piece(v) { U.cle = U.id = U.slot = null; silence(() => Sc.selectionner(null)); aller(S.mode, v || null); rendre(); },
  onglet(v) { if (petit.matches && U.ouvert && U.onglet === v) U.ouvert = false; else { U.ouvert = true; if (U.onglet !== v) { if (v !== 'meubles') U.vue = null; if (!(v === 'meubles' && U.id)) { U.id = null; } U.slot = null; U.cle = null; } U.onglet = v; } rendre(); },
  fermer() { if (U.slot && U.id) { U.slot = null; U.onglet = 'meubles'; return rendre(); } U.cle = U.id = U.slot = null; silence(() => Sc.selectionner(null)); rendre(); },
  finvue() { U.vue = null; rendre(); }, annuler: () => E.annuler(), refaire: () => E.refaire(),
  cle(v) { versCle(v); silence(() => { const u = surfaces().find((x) => x.cle === v && ['sol', 'mur'].includes(x.genre)); Sc.selectionner(u ? { ...u } : null); }); rendre(); },
  portee(v) { const m = U.murDe; U.cle = v === '1' ? m : E.chaine(m).at(-1); rendre(); },
  cat(v) { U.cat = v; rendre(); const b = $('contenu').querySelector('.puces [aria-pressed=true]'); b?.scrollIntoView({ inline: 'center', block: 'nearest' }); },
  mat(v) { const l = U.cat === 'refs' ? Pa.liste('materiaux').filter((m) => m.k) : NUANCIER.find((g) => g.id === U.cat).items, { id, ...s } = l[+v], av = cible().lire(); poser({ ...s, ...(s.k === 'peinture' && !s.f && av.k === 'peinture' && av.f && { f: av.f }) }); },
  matdefaut() { const c = U.cle; E.modifier((v) => { delete v.mat[c]; }, 'mat'); },
  voirmeuble() { ouvrirMeuble(U.id); }, meuble(v) { ouvrirMeuble(v); }, slot(v) { const it = E.meuble(U.id), c = Sc.cleSlot(it, v); U.onglet = 'matieres'; if (c) { const id = U.id; versCle(c); U.id = id; } else { U.slot = v; U.cle = null; } categorie(); rendre(); },
  ajout() { U.vue = 'ajout'; rendre(); }, remplacer() { U.vue = 'remplacer'; rendre(); },
  refmeuble(v) { const r = Pa.liste('catalogue').find((x) => x.id === v); if (r) placer(refSaine(r)); },
  supref(v) { Pa.effacer('catalogue', v).catch(echec); }, supmat(v) { Pa.effacer('materiaux', v).catch(echec); }, supamb(v) { Pa.effacer('ambiances', v).catch(echec); },
  tourner() { const it = E.meuble(U.id); E.majMeuble(U.id, { rot: (it.rot + 90) % 360 }); },
  dupliquer() { const { id, base, opt: o, ...it } = E.meuble(U.id), n = E.nouvelId(), a = (it.rot * Math.PI) / 180; E.modifier((v) => { v.items[n] = JSON.parse(JSON.stringify({ ...it, x: +(it.x + Math.cos(a) * (it.L + 2)).toFixed(1), z: +(it.z - Math.sin(a) * (it.L + 2)).toFixed(1), fixe: false })); }, 'meubles'); ouvrirMeuble(n); },
  origine() { const id = U.id; E.modifier((v) => { delete v.items[id]; }, 'meubles'); },
  supprimer() { const n = E.meuble(U.id).nom; E.supprimerMeuble(U.id); U.id = null; silence(() => Sc.selectionner(null)); rendre(); bulle(n + ' retiré', defaire); },
  ambiance(v) { E.modifier((e) => { e.amb = v; e.mat = {}; }, 'mat'); bulle('Ambiance posée', defaire); },
  charger(v) { const a = Pa.liste('ambiances').find((x) => x.id === v), s = a && lireEtat(a.etat); if (s) { E.modifier((e) => Object.assign(e, s), 'tout'); bulle(a.nom, defaire); } },
  op(v, b) { E.modifier((e) => { e.opts[b.dataset.k] = v; }, b.dataset.k === 'saison' ? 'lumiere' : 'meubles'); },
  zero() { E.modifier((e) => { e.amb = 'inspi'; e.mat = {}; e.items = {}; e.opts = { ...OPTIONS }; }, 'tout'); bulle('Projet remis au départ', defaire); },
  elec(v) { const p = dePiece(elecs().find((m) => m.id === v)); if (!etat.v.opts.elec) E.modifier((e) => { e.opts.elec = true; }, 'meubles', false); if (S.piece !== p) aller(S.mode, p); ouvrirMeuble(v); },
  async copier() { const t = recap(), z = $('recap'); try { await navigator.clipboard.writeText(t); bulle('Récapitulatif copié'); } catch { z.hidden = false; z.value = t; z.focus(); z.select(); bulle('Sélectionnez le texte pour le copier'); } },
  async photo() { const b = await Sc.photo(), n = `appart-${S.piece || 'vue'}-${Date.now().toString(36)}.jpg`; if (downloads) { try { await downloads.save({ filename: n, data: b }); } catch { /* refusé par la personne */ } } else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.v, b); });
$('contenu').addEventListener('toggle', (e) => { if (e.target.id) ouverts[e.target.open ? 'add' : 'delete'](e.target.id); }, true);
let glisse = null; // couleur ou curseur en cours : une seule étape dans l'historique
$('contenu').addEventListener('input', (e) => {
  const t = e.target; if (t.id === 'op-heure') { const neuf = glisse !== t.id; glisse = t.id; $('t-heure').textContent = heure(+t.value); silence(() => E.modifier((v) => { v.opts.heure = +t.value; }, 'lumiere', neuf)); }
  else if (t.type === 'color' && t.dataset.aj) { const neuf = glisse !== t.id; glisse = t.id; const { nom, ...s } = cible().lire(); silence(() => poser({ ...s, [t.dataset.aj]: t.value }, neuf)); }
});
$('contenu').addEventListener('change', (e) => {
  const t = e.target, d = t.dataset; if (glisse === t.id && glisse) { glisse = null; return rendre(); } glisse = null;
  if (d.aj) { const { nom, ...s } = cible().lire(); if (d.aj === 'format') { const [w, h] = t.value.split('x').map(Number); poser({ ...s, w, h }); } else { const v = ['r', 'w', 'h'].includes(d.aj) ? borne(t.value, 0, 300, s[d.aj] || 10) : t.value; poser({ ...s, [d.aj]: v, ...(d.aj === 'pose' && ['damier', 'rayures', 'hexa'].includes(v) && !s.c2 && { c2: '#ecdcc0' }) }); } }
  else if (d.op) { const v = t.checked !== ('inv' in d); E.modifier((x) => { x.opts[d.op] = v; }, d.op === 'lampes' ? 'lumiere' : d.op.startsWith('f:') ? 'portes' : d.op === 'moulures' ? 'tout' : 'meubles'); }
  else if (d.fait) { const f = { ...faits(), [d.fait]: t.checked }; Pa.ecrire('chantier', 'liste', { faits: f }).catch(echec); }
  else if ('libre' in d) E.majMeuble(U.id, { fixe: !t.checked });
  else if (d.dim) { const it = E.meuble(U.id), k = d.dim, v = borne(t.value, 'xze'.includes(k) ? (k === 'e' ? 0 : -400) : 0.5, k === 'H' ? 300 : 1000, it[k]), n = { [k]: v }; if (k === 'P') { const a = (it.rot * Math.PI) / 180; n.x = +(it.x + (Math.sin(a) * (v - it.P)) / 2).toFixed(2); n.z = +(it.z + (Math.cos(a) * (v - it.P)) / 2).toFixed(2); } if (k === 'H' && it.t === 'suspension') n.e = it.e + it.H - v; E.majMeuble(U.id, n); }
  else if (t.id === 'rf-t') { const x = TYPES[t.value].d; ['L', 'P', 'H'].forEach((k, i) => { $('rf-' + k).value = num(x[i]); }); }
});
const F = {
  async refmeuble() { const t = $('rf-t').value, r = { t, nom: $('rf-nom').value.trim(), url: $('rf-url').value.trim(), L: borne($('rf-L').value, 0.5, 600, 60), P: borne($('rf-P').value, 0.5, 600, 60), H: borne($('rf-H').value, 0.2, 300, 60), m: {} }, s0 = TYPES[t].s[0], it = U.vue === 'remplacer' && E.meuble(U.id); if (s0 && !(it?.t === t && $('rf-c').value === '#d9d4ca')) r.m[s0] = { k: 'peinture', c: $('rf-c').value, f: 'satin' }; const id = E.nouvelId(); Pa.ecrire('catalogue', id, r).catch(echec); placer(refSaine({ ...r, id })); },
  async refmat() { const nom = $('rm-nom').value.trim(), c = $('rm-c').value, w = $('rm-w').value && borne($('rm-w').value, 1, 300, 10), h = $('rm-h').value ? borne($('rm-h').value, 1, 300, 10) : w, ph = $('rm-photo').files[0]; let s; try { s = ph ? { k: 'photo', url: await Pa.envoyerPhoto(ph), w: w || 60, h: h || 60, c, f: 'satin' } : w ? { k: 'carreau', style: 'email', c, w, h, pose: 'droit', g: '#cfc8ba', f: 'satin' } : { k: 'peinture', c }; } catch { return bulle("La photo n'a pas pu être lue. Essayez un JPEG ou un PNG."); } s.nom = nom; poser(s); try { await Pa.ecrire('materiaux', E.nouvelId(), s); } catch { echec(); } },
  async ambiance() { const nom = $('am-nom').value.trim(); try { await Pa.ecrire('ambiances', E.nouvelId(), { nom, etat: JSON.stringify(etat.v), le: Date.now() }); bulle('« ' + nom + ' » enregistrée'); } catch { echec(); } },
  async elec() { const v = $('el-v').value, n = +$('el-n').value, p = $('el-p').value, e = borne($('el-e').value, 0, 250, 25), b = murLong(p), id = E.nouvelId(); E.modifier((x) => { x.opts.elec = true; x.items[id] = { t: 'elec', nom: NOM_EL[v] + ' ajouté' + (/s$/.test(NOM_EL[v]) ? 's' : ''), x: +(b.x + b.nx * 0.6).toFixed(1), z: +(b.z + b.nz * 0.6).toFixed(1), rot: (Math.round((Math.atan2(b.nx, b.nz) * 180) / Math.PI) + 360) % 360, L: 7.2 * n, P: 1.2, H: 8, e, fixe: false, o: { v, n }, p }; }, 'meubles'); aller(S.mode, p); ouvrirMeuble(id); },
};
document.addEventListener('submit', (e) => { e.preventDefault(); F[e.target.dataset.f]?.(); });

// ---------------- maquette <-> panneau ----------------
Sc.ecouter('sel', (s) => {
  if (muet) return; if (!s) { if (U.vue) return; U.cle = U.id = U.slot = null; return rendre(); } U.ouvert = true; U.vue = null;
  if (s.id) { const it = E.meuble(s.id); if (!it) return; if (U.onglet === 'meubles' || it.t === 'elec' || !TYPES[it.t].s.includes(s.slot)) return ouvrirMeuble(s.id); const c = Sc.cleSlot(it, s.slot); if (c) { versCle(c); U.id = s.id; } else { U.onglet = 'matieres'; U.id = s.id; U.slot = s.slot; U.cle = null; } categorie(); return rendre(); }
  if (s.genre === 'porte' && !s.cle) return; const c = s.cle; if (!c) return; if (s.genre === 'mur') { const seul = etat.v.mat[c] || (c === 'mur.entree.2'); versCle(seul ? c : E.chaine(c).at(-1), c); } else versCle(c); rendre();
});
Sc.ecouter('bouger', (id, d, neuf) => { silence(() => E.majMeuble(id, d, !!neuf)); const it = E.meuble(id), z = $('verdict'); if (it && z) z.outerHTML = verdict(it); });
Sc.ecouter('lache', () => rendre());
Sc.ecouter('image', () => etiquettes());
const etq = Object.entries(PIECES).map(([k, p]) => { const b = document.createElement('button'), s = document.createElement('small'), q = p.poly, xs = q.map((a) => a[0]), zs = q.map((a) => a[1]); b.dataset.a = 'piece'; b.dataset.v = k; b.textContent = p.nom; s.textContent = num(p.surface) + ' m²'; b.append(s); $('etiquettes').append(b); return { b, c: k === 'entree' ? [300, 400] : VUES[k].centre || [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2] }; });
function etiquettes() { const v = S.mode !== 'visite' && !S.piece; $('etiquettes').hidden = !v; if (!v) return; for (const { b, c } of etq) { const [x, y] = Sc.ecran(c[0], S.mode === 'plan' ? 0 : 120, c[1]); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }
$('pieces').innerHTML = `<button data-a="piece" data-v="">Tout</button>` + ['cuisine', 'sdb', 'wc', 'sejour', 'chambre1', 'chambre2', 'entree'].map((k) => `<button data-a="piece" data-v="${k}">${PIECES[k].nom}</button>`).join('');
{ const m = $('manette'), i = m.firstElementChild; let id = null; const bouge = (e) => { const r = m.getBoundingClientRect(); let x = (e.clientX - r.left - 56) / 42, y = (e.clientY - r.top - 56) / 42; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } i.style.transform = `translate(${x * 32}px,${y * 32}px)`; Sc.joystick(x, -y); }, fin = () => { id = null; i.style.transform = ''; Sc.joystick(0, 0); };
  m.addEventListener('pointerdown', (e) => { id = e.pointerId; m.setPointerCapture(id); bouge(e); }); m.addEventListener('pointermove', (e) => { if (e.pointerId === id) bouge(e); }); m.addEventListener('pointerup', fin); m.addEventListener('pointercancel', fin); }

// ---------------- projet partagé entre appareils ----------------
const CLE_SYNC = 'appart-3d-sync', sync = { rev: null, sale: 0 }; try { Object.assign(sync, JSON.parse(localStorage.getItem(CLE_SYNC)) || {}); } catch { /* rien */ }
const noterSync = () => { try { localStorage.setItem(CLE_SYNC, JSON.stringify(sync)); } catch { /* rien */ } }; let tSync, recoit = false;
function envoyer() { clearTimeout(tSync); tSync = setTimeout(async () => { if (!Pa.P.pret || !sync.sale) return; const rev = E.nouvelId(), le = sync.sale; sync.rev = rev; try { await Pa.ecrire('projet', 'actuel', { etat: JSON.stringify(etat.v), rev, le }); if (sync.sale === le) sync.sale = 0; noterSync(); } catch { /* lecture seule ou hors ligne : l'état reste sur cet appareil */ } }, 1500); }
Pa.surDonnees((c) => {
  if (c === 'projet') { const d = Pa.liste('projet').find((x) => x.id === 'actuel'); if (d && d.rev !== sync.rev && !(sync.sale > (d.le || 0))) { const v = lireEtat(d.etat); sync.rev = d.rev; sync.sale = 0; noterSync(); if (v) { recoit = true; E.modifier((e) => Object.assign(e, v), 'tout'); recoit = false; } } else if (sync.sale) envoyer(); return; }
  if (!pret || $('contenu').contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'checkbox') return; rendre();
});
let pret = false;
E.surChange((q) => {
  if (!recoit) { sync.sale = Date.now(); noterSync(); envoyer(); } if (!pret) return;
  if (q === 'mat' || q === 'tout') Sc.majMatieres(); if (q === 'meubles' || q?.meuble || q === 'tout' || q === 'mat') Sc.majMeubles(); if (q === 'lumiere' || q === 'tout') Sc.majLumiere(); if (q === 'portes' || q === 'tout') Sc.majPortes();
  if (U.id && !E.meuble(U.id)) U.id = U.slot = null; if (!muet) rendre(); else barres();
});

// ---------------- démarrage ----------------
E.charger();
if (petit.matches) U.ouvert = false; barres();
try {
  await Sc.demarrer($('toile'), (p, t) => { $('avance').style.width = Math.max(4, p * 100) + '%'; $('etape').textContent = t; });
  pret = true; aller('maquette', null); rendre(); $('attente').style.opacity = 0; setTimeout(() => $('attente').remove(), 520); window.appart = { Sc, E, A, U };
  Pa.connecter(); window.claude?.use?.('downloads').then((d) => { downloads = d; }).catch(() => {});
} catch (e) { console.error(e); $('etape').textContent = "Cet appareil n'arrive pas à afficher la 3D. Essayez dans Chrome ou Safari à jour, avec l'accélération graphique active."; document.querySelector('.barre').remove(); }
