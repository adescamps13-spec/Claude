import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { D, construire, cotes } from './piece.js';
import { BASE, BIBLIO, depuisBiblio, fabriquer } from './materiaux.js';

const $ = id => document.getElementById(id);
const ZONES = [
  ['sol', 'Sol', 'sol-master'], ['murs', 'Tous les murs', 'ocre'],
  ['murWC', 'Mur derrière le WC', 0], ['murLavabo', 'Mur du lave-mains', 0], ['murPorte', 'Mur de la porte', 0], ['murPlacard', 'Mur côté placard', 0],
  ['plafond', 'Plafond', 'ocre'], ['tuyaux', 'Tuyaux', 'ocre'],
  ['batiFace', 'Coffrage, face', 'bricklane'], ['batiDessus', 'Coffrage, planche en bois', 'chene'],
  ['soubassement', 'Soubassement', 'bricklane'], ['plinthe', 'Plinthes', 'sol-master'],
  ['placard', 'Placard', 'blanc-velours'], ['porte', "Porte d'entrée", 'blanc-velours'],
  ['ceramique', 'WC', 'pure-mat'], ['plaque', 'Plaque de commande', 'satine'], ['lavabo', 'Lave-mains', 'emaille'], ['metal', 'Robinet', 'chrome'],
];
const NOM = Object.fromEntries(ZONES), MURS = ['murWC', 'murLavabo', 'murPorte', 'murPlacard'];
const defaut = () => ({
  mats: { ...Object.fromEntries(ZONES.map(([z, , b]) => [z, b ? depuisBiblio(b) : { comme: true }])), plinthe: { ...depuisBiblio('sol-master'), pose: 'continu', dx: 0 } },
  opt: { hBati: 110, soubassement: 0, plinthe: true, porteOuverte: false, miroir: false, temp: 3500, expo: 1, jour: true },
});

// --- État conservé dans le navigateur (photos comprises)
const bdd = new Promise(ok => { try { const r = indexedDB.open('maquette-wc', 1); r.onupgradeneeded = () => r.result.createObjectStore('etat'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
const lire = async () => { const b = await bdd; return b && new Promise(ok => { const r = b.transaction('etat').objectStore('etat').get('v2'); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
let tEcrit; const ecrire = () => { clearTimeout(tEcrit); tEcrit = setTimeout(async () => { const b = await bdd; try { b?.transaction('etat', 'readwrite').objectStore('etat').put(etat, 'v2'); } catch { } }, 300); };
let etat = defaut();
const garde = await Promise.race([lire(), new Promise(r => setTimeout(r, 1500))]);
if (garde?.mats) { Object.assign(etat.mats, garde.mats); Object.assign(etat.opt, garde.opt); }
const passe = [];
const memoriser = cle => { const p = passe.at(-1); if (cle && p?.cle === cle && Date.now() - p.t < 1500) { p.t = Date.now(); return; } passe.push({ cle, t: Date.now(), s: structuredClone(etat) }); if (passe.length > 40) passe.shift(); };

// --- Rendu temps réel
const hote = $('scene'), mobile = matchMedia('(pointer:coarse)').matches;
const rendu = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
rendu.toneMapping = T.NeutralToneMapping; rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
hote.prepend(rendu.domElement);
const scene = new T.Scene(); const FOND = new T.Color('#c9cdd0'); scene.background = FOND;
const cam = new T.PerspectiveCamera(50, 1, .05, 40), orb = new OrbitControls(cam, rendu.domElement);
orb.enableDamping = false; orb.minDistance = .25; orb.maxDistance = 25; orb.zoomSpeed = .7;

const phys = o => new T.MeshPhysicalMaterial(o);
const mats = {};
for (const [z] of ZONES) mats[z] = phys({ side: T.FrontSide });
Object.assign(mats, {
  lavaboInt: phys({ color: '#f6f6f3', roughness: .08, side: T.DoubleSide }), blanc: phys({ color: '#f4f4f2', roughness: .35 }), fenetre: phys({ color: '#f1f1ef', roughness: .4 }),
  vitre: phys({ color: '#0b0d10', roughness: .05 }), couloir: phys({ color: '#8f8a82', roughness: .95 }),
  lampe: phys({ color: '#fff', emissive: '#fff', emissiveIntensity: 3 }), miroir: phys({ color: '#eef1f1', metalness: 1, roughness: .02 }),
});

const lampe = new T.PointLight('#fff', 2.1, 0, 2); lampe.position.set(D.L - .17, 2.34, .45); lampe.castShadow = true;
lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.camera.near = .05; lampe.shadow.camera.far = 5; lampe.shadow.bias = -.002; lampe.shadow.normalBias = .012; lampe.shadow.radius = 5;
const ciel = new T.SpotLight('#eef3ff', 1.5, 0, 1.15, 1, 2); ciel.position.set(-.05, 1.95, 1.43); ciel.target.position.set(.75, .9, .3); ciel.castShadow = true;
ciel.shadow.mapSize.set(1024, 1024); ciel.shadow.camera.near = .03; ciel.shadow.normalBias = .012; ciel.shadow.radius = 6;
scene.add(lampe, ciel, ciel.target);

const comp = new EffectComposer(rendu, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }));
const ao = new GTAOPass(scene, cam, 4, 4); ao.blendIntensity = .6;
ao.updateGtaoMaterial({ radius: .22, distanceExponent: 1.4, thickness: 1, scale: 1, samples: mobile ? 8 : 16 });
comp.addPass(new RenderPass(scene, cam)); comp.addPass(ao); comp.addPass(new OutputPass());

let piece, mesures = cotes('#1240e0'), sale = true, envSale = true; mesures.visible = false; const calque = new T.Scene(); calque.add(mesures);
function batir() {
  if (piece) { scene.remove(piece.racine); piece.racine.traverse(o => o.geometry?.dispose()); }
  piece = construire(mats, etat.opt); scene.add(piece.racine); envSale = sale = true; refaire();
}
const masquer = tout => { for (const g of Object.values(piece.groupes)) g.visible = tout || !g.userData.masque?.(cam.position); };

// Lumière indirecte : la pièce est capturée depuis son centre, donc ses matériaux teintent l'ambiance
const pmrem = new T.PMREMGenerator(rendu); let env;
// Une sphère blanche au milieu de la pièce sert de charte : elle règle exposition et balance des blancs
const charte = new T.Scene(), boule = new T.Mesh(new T.SphereGeometry(.1, 24, 16), new T.MeshStandardMaterial({ color: '#f1f1f1', roughness: 1 })), oeil = new T.OrthographicCamera(-.06, .06, .06, -.06, .01, 1), petit = new T.WebGLRenderTarget(16, 16, { type: T.FloatType });
boule.position.set(.95, 1.3, .6); charte.add(boule);
function mesurer() {
  const s = [0, 0, 0], p = new Float32Array(16 * 16 * 4), tm = rendu.toneMapping, l = [lampe, ciel].filter(x => x.visible);
  charte.environment = env.texture; charte.add(...l); l.forEach(x => x.castShadow = false); rendu.toneMapping = T.NoToneMapping; rendu.setRenderTarget(petit);
  for (const d of [[1, .2, 0], [-1, .2, 0], [0, .2, 1], [0, .2, -1], [.1, 1, 0]]) { oeil.position.set(...d).multiplyScalar(.4).add(boule.position); oeil.lookAt(boule.position); rendu.render(charte, oeil); rendu.readRenderTargetPixels(petit, 0, 0, 16, 16, p); for (let i = 0; i < p.length; i++) if (i % 4 < 3) s[i % 4] += p[i] / 1280; }
  rendu.setRenderTarget(null); rendu.toneMapping = tm; l.forEach(x => x.castShadow = true); scene.add(...l); return s;
}
function teinter(g) { const c = kelvin(etat.opt.temp); lampe.color.setRGB(c.r * g[0], c.g * g[1], c.b * g[2]); mats.lampe.emissive.copy(lampe.color); c.set('#eef3ff'); ciel.color.setRGB(c.r * g[0], c.g * g[1], c.b * g[2]); }
function capter() { teinter([1, 1, 1]); ambiance(); const m = mesurer(), l = .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; teinter(m.map(v => (l / v) ** .68)); ambiance(); rendu.toneMappingExposure = Math.min(4, Math.max(.4, .78 / l)) * etat.opt.expo; }
function ambiance() {
  masquer(true); const bg = scene.background; scene.background = null; scene.environment = null;
  for (let i = 0; i < 3; i++) { const e = pmrem.fromScene(scene, .01, .05, 10, { size: 128, position: new T.Vector3(.95, 1.35, .6) }); env?.dispose(); env = e; scene.environment = e.texture; }
  scene.background = bg; envSale = false;
}
function kelvin(k) { // teinte en partie corrigée, comme la balance des blancs d'un appareil photo
  k /= 100; const c = v => Math.min(255, Math.max(0, v)) / 255;
  const r = k <= 66 ? 1 : c(329.7 * (k - 60) ** -.1332), v = k <= 66 ? c(99.47 * Math.log(k) - 161.12) : c(288.12 * (k - 60) ** -.0755), b = k >= 66 ? 1 : c(138.52 * Math.log(k - 10) - 305.04);
  return new T.Color().setRGB(r, v, b, T.SRGBColorSpace).lerp(new T.Color('#fff'), .84);
}
function eclairer() {
  const o = etat.opt; 
  ciel.visible = o.jour; mats.vitre.emissive.set(o.jour ? '#dbe8ff' : '#000'); mats.vitre.emissiveIntensity = o.jour ? 3 : 0;
  $('hTemp').textContent = o.temp + ' K'; envSale = sale = true; refaire();
}
const resolu = z => MURS.includes(z) && etat.mats[z].comme ? etat.mats.murs : etat.mats[z];
const enCours = {};
async function appliquer(z) {
  const cibles = z === 'murs' ? ['murs', ...MURS.filter(m => etat.mats[m].comme)] : [z];
  for (const c of cibles) {
    const jeton = enCours[c] = {}; const m = structuredClone(resolu(c));
    try { await fabriquer(mats[c], m); if (enCours[c] !== jeton) continue; } catch (e) { dire(e.message + ' : ' + NOM[z]); }
  }
  if (z === 'lavabo') { mats.lavaboInt.color.copy(mats.lavabo.color); mats.lavaboInt.roughness = etat.mats.lavabo.ru; }
  envSale = sale = true; refaire();
}

// --- Rendu réaliste (lancer de rayons)
let pt = null, actif = false, aRefaire = false, surfaces, dehors, tRefaire; const CIBLE = 600;
const refaire = () => { if (actif) { clearTimeout(tRefaire); tRefaire = setTimeout(() => { aRefaire = true; }, 250); } };
const pause = () => new Promise(r => setTimeout(r, 30));
async function realiste(oui) {
  if (!oui) { actif = false; $('fidele').setAttribute('aria-pressed', 'false'); $('fidele').textContent = 'Rendu réaliste'; dire(''); taille(); return; }
  $('fidele').setAttribute('aria-pressed', 'true'); $('fidele').textContent = 'Revenir au temps réel'; dire('Préparation du rendu…'); await pause();
  try {
    if (!pt) {
      const { WebGLPathTracer, ShapedAreaLight, GradientEquirectTexture } = await import('three-gpu-pathtracer');
      pt = new WebGLPathTracer(rendu); pt.tiles.set(mobile ? 3 : 2, mobile ? 3 : 2); pt.bounces = 7; pt.filterGlossyFactor = 1; pt.renderDelay = 0; pt.minSamples = 1; pt.fadeDuration = 0; pt.rasterizeScene = false; pt.dynamicLowRes = true;
      // écrête les rebonds extrêmes, sinon des points blancs persistent près des lampes
      for (const m of [pt._pathTracer.material, pt._lowResPathTracer.material]) {
        m.fragmentShader = m.fragmentShader
          .replace('gl_FragColor.rgb += directLightContribution( - ray.direction, surf, state, hitPoint );', 'gl_FragColor.rgb += min( directLightContribution( - ray.direction, surf, state, hitPoint ), vec3( state.firstRay ? 40.0 : 1.2 ) );')
          .replace('gl_FragColor.rgb += lightRec.emission * state.throughputColor * misWeight;', 'gl_FragColor.rgb += min( lightRec.emission * state.throughputColor * misWeight, vec3( 1.2 ) );');
        m.needsUpdate = true;
      }
      dehors = new GradientEquirectTexture(16); dehors.topColor.set('#aaa'); dehors.bottomColor.set('#aaa'); dehors.update();
      pt.textureSize.setScalar(mobile ? 1024 : 2048);
      const a = new ShapedAreaLight('#fff', 1, .28, .28); a.isCircular = true; a.position.set(D.L - .07, 2.36, .45); a.lookAt(D.L - 1.2, 1.75, .55);
      const f = new ShapedAreaLight('#fff', 1, .2, .62); f.position.set(-.045, 1.92, 1.42); f.lookAt(.35, 1.75, .5); surfaces = { a, f };
    }
    actif = true; preparer(); taille();
  } catch (e) { console.error(e); actif = false; await realiste(false); dire('Le rendu réaliste ne fonctionne pas sur cet appareil.'); }
}
function preparer() {
  aRefaire = false; if (envSale) capter(); masquer(false); piece.groupes.lampe.visible = false;
  const { a, f } = surfaces, e = scene.environment;
  a.color.copy(lampe.color); a.intensity = 2.4 * lampe.intensity / (Math.PI * .14 ** 2); f.color.copy(ciel.color); f.intensity = ciel.intensity / .124; f.visible = etat.opt.jour;
  lampe.visible = ciel.visible = false; scene.add(a, f);
  // hors de la pièce, un gris uniforme éclaire la tranche des objets coupés par la vue
  const p = cam.position, dedans = p.x > 0 && p.x < D.L && p.z > 0 && p.z < D.P && p.y < D.H; scene.environment = dedans ? null : dehors;
  pt.setScene(scene, cam); if (dedans) pt._pathTracer.material.environmentIntensity = pt._lowResPathTracer.material.environmentIntensity = 0;
  scene.remove(a, f); scene.environment = e; lampe.visible = true; ciel.visible = etat.opt.jour;
}

const dire = t => { if ($('etat').textContent !== t) $('etat').textContent = t; };
function image() { // une image, dans le mode courant
  if (actif) {
    if (aRefaire) preparer();
    if (pt.samples < CIBLE) pt.renderSample();
    dire(pt.samples < CIBLE ? `Affinage ${Math.min(100, Math.floor(pt.samples / CIBLE * 100))} %` : 'Rendu terminé'); return;
  }
  if (!sale) return; sale = false;
  if (envSale) capter();
  masquer(false); comp.render();
  if (mesures.visible) { rendu.setRenderTarget(null); rendu.autoClear = false; rendu.render(calque, cam); rendu.autoClear = true; }
}
let fovVue = 50;
function taille() {
  const w = hote.clientWidth, h = hote.clientHeight; if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio, actif ? 1.25 : 2);
  rendu.setPixelRatio(dpr); rendu.setSize(w, h, false); comp.setPixelRatio(dpr); comp.setSize(w, h);
  cam.aspect = w / h; const hmin = T.MathUtils.degToRad(fovVue * .84);
  cam.fov = Math.min(95, Math.max(fovVue, T.MathUtils.radToDeg(2 * Math.atan(Math.tan(hmin / 2) / cam.aspect)))); cam.updateProjectionMatrix();
  sale = true; if (actif) pt.updateCamera();
}
new ResizeObserver(taille).observe(hote);
orb.addEventListener('change', () => { sale = true; if (actif) { pt.updateCamera(); refaire(); } });

// --- Points de vue
const VUES = {
  entree: ['Entrée', [1.6, 1.5, .40], [.1, .98, .66], 72], wc: ['WC', [1.75, 1.4, .3], [.25, .8, .78], 58], lavabo: ['Lave-mains', [.45, 1.5, -.35], [1.3, .92, 1.15], 55],
  placard: ['Placard', [.85, 1.45, 3.1], [.85, 1.25, 0], 50], porte: ['Porte', [-1.25, 1.5, .55], [1.6, 1.2, .6], 50], dessus: ['Plan coté', [.80, 19, .421], [.80, 0, .42], 9], ensemble: ['Ensemble', [4.6, 4.6, -2.6], [.72, 1.2, .62], 32],
};
let vue;
function voir(v) {
  vue = v; const [, p, c, f] = VUES[v]; fovVue = f; cam.position.set(...p); orb.target.set(...c); mesures.visible = v === 'dessus'; orb.update(); taille(); refaire();
  for (const b of $('vues').children) b.setAttribute('aria-pressed', b.dataset.v === v);
}
$('vues').innerHTML = Object.entries(VUES).map(([k, v]) => `<button data-v="${k}">${v[0]}</button>`).join('');
$('vues').onclick = e => { const b = e.target.closest('button'); if (b) voir(b.dataset.v); };

// --- Choix d'une surface dans la maquette
let appui; const ray = new T.Raycaster();
rendu.domElement.addEventListener('pointerdown', e => appui = [e.clientX, e.clientY]);
rendu.domElement.addEventListener('pointerup', e => {
  if (!appui || Math.hypot(e.clientX - appui[0], e.clientY - appui[1]) > 5) return;
  const r = rendu.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
  masquer(false);
  const t = ray.intersectObjects(Object.values(piece.groupes).filter(g => g.visible), true)[0]; if (!t) return;
  let z = t.object.userData.zone; if (z === 'lavaboInt') z = 'lavabo'; if (!etat.mats[z]) return;
  if (etat.mats[z].comme) z = 'murs'; choisir(z);
});

// --- Panneau
let zone = 'sol';
$('zone').innerHTML = ZONES.map(([z, n]) => `<option value="${z}">${n}</option>`).join('');
$('biblio').innerHTML = BIBLIO.map(b => `<button data-b="${b.id}" title="${b.nom}" aria-label="${b.nom}"></button>`).join('');
const CHAMPS = ['pose', 'tw', 'th', 'joint', 'jc', 'iw', 'couleur', 'ru', 'va', 'rot', 'dx', 'dy'];
function remplir() {
  const m = etat.mats[zone], mur = MURS.includes(zone), o = etat.opt;
  $('zone').value = zone; $('ligneComme').hidden = !mur; $('comme').checked = !!m.comme; $('editeur').hidden = !!m.comme;
  if (!m.comme) {
    for (const c of CHAMPS) if (document.activeElement !== $(c)) $(c).value = m[c];
    $('metal').checked = m.me > .5; const img = !!(m.image || m.motif);
    document.querySelectorAll('.carreau').forEach(e => e.hidden = m.pose === 'continu');
    $('ligneIw').hidden = !img; $('ligneCouleur').hidden = !!m.image;
    for (const b of $('biblio').children) b.setAttribute('aria-pressed', BIBLIO.find(x => x.id === b.dataset.b).nom === m.nom);
  }
  $('hhBati').textContent = o.hBati + ' cm';
  for (const c of ['hBati', 'soubassement', 'temp', 'expo']) $(c).value = o[c];
  for (const c of ['plinthe', 'porteOuverte', 'miroir', 'jour']) $(c).checked = o[c];
  $('hSoub').textContent = o.soubassement ? o.soubassement + ' cm' : 'aucun'; $('annuler').disabled = !passe.length;
}
function choisir(z) { zone = z; remplir(); }
const poser = m => { memoriser(); etat.mats[zone] = m; if (zone === 'soubassement' && !etat.opt.soubassement) { etat.opt.soubassement = 110; batir(); } remplir(); ecrire(); appliquer(zone); };
$('zone').onchange = e => choisir(e.target.value);
$('comme').onchange = e => poser(e.target.checked ? { comme: true } : { ...etat.mats.murs });
$('biblio').onclick = e => { const b = e.target.closest('button'); if (b) poser(depuisBiblio(b.dataset.b)); };
let tMat;
for (const c of CHAMPS) $(c).addEventListener('input', e => {
  let v = e.target.value; if (e.target.type === 'number' || e.target.type === 'range') { if (v === '' || !isFinite(v)) return; v = +v; if (e.target.min !== '') v = Math.max(+e.target.min, v); if (e.target.max !== '') v = Math.min(+e.target.max, v); }
  memoriser(zone + c); etat.mats[zone][c] = v; if (c === 'pose') remplir(); $('annuler').disabled = false; ecrire(); const z = zone; clearTimeout(tMat); tMat = setTimeout(() => appliquer(z), 120);
});
$('metal').onchange = e => { memoriser(); etat.mats[zone].me = +e.target.checked; remplir(); ecrire(); appliquer(zone); };
for (const c of ['hBati', 'soubassement', 'plinthe', 'porteOuverte', 'miroir', 'temp', 'expo', 'jour']) $(c).addEventListener('input', e => {
  memoriser(c); etat.opt[c] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; remplir(); ecrire();
  ['temp', 'expo', 'jour'].includes(c) ? eclairer() : batir();
});
async function importer(f) {
  if (!f) return;
  try {
    const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode(); URL.revokeObjectURL(u);
    const k = Math.min(1, 2048 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const a = etat.mats[zone]; poser({ ...BASE, ...(a.comme ? {} : a), nom: f.name, motif: '', image: c.toDataURL('image/jpeg', .9), va: 0, nv: 1, re: 0, iw: a.pose && a.pose !== 'continu' ? 0 : 100 });
    dire('Photo posée. Indiquez ses dimensions réelles dans le panneau.');
  } catch { dire('Cette image ne peut pas être lue. Essayez en JPG ou PNG.'); }
}
$('fichier').onchange = e => { importer(e.target.files[0]); e.target.value = ''; };
const dep = $('depot'); dep.ondragover = e => { e.preventDefault(); dep.classList.add('sur'); }; dep.ondragleave = () => dep.classList.remove('sur');
dep.ondrop = e => { e.preventDefault(); dep.classList.remove('sur'); importer(e.dataTransfer.files[0]); };
const toutRefaire = async () => { remplir(); batir(); eclairer(); await Promise.all(ZONES.filter(z => !MURS.includes(z[0]) || !etat.mats[z[0]].comme).map(z => appliquer(z[0]))); };
$('annuler').onclick = () => { const p = passe.pop(); if (p) { etat = p.s; ecrire(); toutRefaire(); } };
$('zero').onclick = () => { memoriser(); etat = defaut(); ecrire(); toutRefaire(); };
$('copier').onclick = async () => {
  const s = structuredClone(etat); for (const m of Object.values(s.mats)) if (m.image?.startsWith('data:')) m.image = '(photo : ' + m.nom + ')';
  try { await navigator.clipboard.writeText(JSON.stringify(s)); dire('Réglages copiés.'); } catch { dire('La copie a été refusée par le navigateur.'); }
};
$('fidele').onclick = () => realiste(!actif);
window.claude?.use?.('downloads').then(d => {
  if (!d) return; $('photo').hidden = false;
  $('photo').onclick = () => { if (actif) pt.renderSample(); else { sale = true; image(); } rendu.domElement.toBlob(b => d.save({ filename: `wc-${vue}.png`, data: b }).catch(() => dire("L'image n'a pas été enregistrée.")), 'image/png'); };
}).catch(() => { });

// Vignettes de la bibliothèque
(async () => { for (const b of BIBLIO) { const m = new T.MeshBasicMaterial(); try { await fabriquer(m, { ...BASE, ...b }); } catch { continue; }
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = b.couleur || '#fff'; x.fillRect(0, 0, 96, 96);
  if (m.map) { const i = m.map.image, cm = b.pose ? Math.max(24, (b.tw || 20) * 1.3) : 30, px = Math.min(i.width * m.map.repeat.x * cm / 100, i.width, i.height); x.drawImage(i, 0, 0, px, px, 0, 0, 96, 96); }
  document.querySelector(`[data-b="${b.id}"]`).style.backgroundImage = `url(${c.toDataURL()})`; m.map?.dispose(); m.normalMap?.dispose(); m.roughnessMap?.dispose(); m.dispose(); await pause(); } })();

await toutRefaire(); voir('entree'); $('attente').remove();
rendu.setAnimationLoop(image);
window.maquette = { cam, orb, voir, realiste, etat: () => etat, echantillons: () => pt?.samples, get pt() { return pt; }, get surfaces() { return surfaces; }, lampe, ciel, mats, preparer };
