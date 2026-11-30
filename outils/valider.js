// Vérifie la cohérence du référentiel. Sort en erreur au premier problème listé.
'use strict';
const { compiler } = require('./compiler');

function valider(ref) {
  const erreurs = [];
  const err = (m) => erreurs.push(m);
  const bilingue = (o, ou) => {
    if (!o || typeof o.fr !== 'string' || typeof o.en !== 'string' || !o.fr || !o.en) err(`Texte fr/en manquant : ${ou}`);
  };
  const familles = new Set(ref.meta.familles.map((f) => f.id));
  const gravites = new Set(Object.keys(ref.meta.gravites));
  const ids = new Set();

  for (const q of ref.questions) {
    if (ids.has(q.id)) err(`Identifiant en double : ${q.id}`);
    ids.add(q.id);
    if (!familles.has(q.famille)) err(`${q.id} : famille inconnue ${q.famille}`);
    if (!(q.poids >= 1 && q.poids <= 3)) err(`${q.id} : poids hors de 1 à 3`);
    bilingue(q.texte, `${q.id}.texte`);
    if (q.aide !== null && q.aide !== undefined) bilingue(q.aide, `${q.id}.aide`);
    const codes = new Set();
    if (!q.reponses || q.reponses.length < 2) err(`${q.id} : au moins deux réponses`);
    let aUnVert = false;
    for (const r of q.reponses || []) {
      if (codes.has(r.code)) err(`${q.id} : code en double ${r.code}`);
      codes.add(r.code);
      if (!gravites.has(r.gravite)) err(`${q.id}/${r.code} : gravité inconnue`);
      if (r.gravite === 'vert') aUnVert = true;
      if ((r.gravite === 'rouge' || r.gravite === 'orange') && !r.action) err(`${q.id}/${r.code} : action manquante`);
      if (r.action && !ref.actions[r.action]) err(`${q.id}/${r.code} : action inconnue ${r.action}`);
      bilingue(r.texte, `${q.id}/${r.code}`);
    }
    if (!aUnVert) err(`${q.id} : aucune réponse « maîtrisé »`);
    for (const c of q.correspondances || []) if (!ref.correspondances[c]) err(`${q.id} : correspondance inconnue ${c}`);
  }

  const champs = new Set(Object.keys(ref.usages.champs));
  const verifierCond = (c, ou) => {
    if (!c) return;
    if (c.tous) return c.tous.forEach((x) => verifierCond(x, ou));
    if (c.un_de) return c.un_de.forEach((x) => verifierCond(x, ou));
    if (c.non) return verifierCond(c.non, ou);
    if (!champs.has(c.champ)) err(`${ou} : champ inconnu ${c.champ}`);
  };
  for (const r of ref.usages.regles) {
    if (ids.has(r.id)) err(`Identifiant en double : ${r.id}`);
    ids.add(r.id);
    if (!familles.has(r.famille)) err(`${r.id} : famille inconnue`);
    if (!ref.actions[r.action]) err(`${r.id} : action inconnue ${r.action}`);
    verifierCond(r.applicable, r.id);
    verifierCond(r.declencheur, r.id);
    bilingue(r.texte, r.id);
    for (const c of r.correspondances || []) if (!ref.correspondances[c]) err(`${r.id} : correspondance inconnue ${c}`);
  }

  try { new RegExp(ref.controles.motif_secret, 'i'); } catch (e) { err('motif_secret invalide'); }
  for (const c of ref.controles.controles) {
    if (ids.has(c.id)) err(`Identifiant en double : ${c.id}`);
    ids.add(c.id);
    if (!familles.has(c.famille)) err(`${c.id} : famille inconnue`);
    if (!ref.actions[c.action]) err(`${c.id} : action inconnue ${c.action}`);
    if (!gravites.has(c.gravite)) err(`${c.id} : gravité inconnue`);
    bilingue(c.texte, c.id);
    bilingue(c.preuve, `${c.id}.preuve`);
    if (!c.etapes || !Array.isArray(c.etapes.fr) || !Array.isArray(c.etapes.en) || c.etapes.fr.length !== c.etapes.en.length || !c.etapes.fr.length) err(`${c.id} : étapes fr/en manquantes ou de longueurs différentes`);
    for (const x of c.correspondances || []) if (!ref.correspondances[x]) err(`${c.id} : correspondance inconnue ${x}`);
  }

  for (const r of ref.renouvellement.par_variable) { try { new RegExp(r.motif, 'i'); } catch (e) { err('renouvellement : motif invalide ' + r.motif); } bilingue(r.ou, 'renouvellement ' + r.motif); }
  const typesCles = (ref.detecteurs.categories.find((c) => c.id === 'cle-api') || {}).types || [];
  for (const tc of typesCles) if (!ref.renouvellement.par_type[tc]) err(`renouvellement : type de clé sans indication ${tc}`);

  for (const v of ref.mobile.verifications) {
    if (ids.has(v.id)) err(`Identifiant en double : ${v.id}`);
    ids.add(v.id);
    if (!familles.has(v.famille)) err(`${v.id} : famille inconnue`);
    bilingue(v.texte, v.id); bilingue(v.pourquoi, `${v.id}.pourquoi`);
    for (const pf of v.plateformes || Object.keys(ref.mobile.plateformes)) bilingue((v.ou || {})[pf], `${v.id}.ou.${pf}`);
    for (const r of v.reponses) { bilingue(r.texte, `${v.id}/${r.code}`); if (r.action && !ref.actions[r.action]) err(`${v.id}/${r.code} : action inconnue`); }
  }
  const tousIds = new Set([...ids, ...ref.usages.regles.map((r) => r.id)]);
  for (const id of Object.keys(ref.packs.index.packs)) for (const q of (ref.packs[id] || { questions: [] }).questions) tousIds.add(q.id);
  for (const d of ref.carte.dangers) {
    bilingue(d.libelle, `carte ${d.id}`);
    bilingue(d.pour_evaluer, `carte ${d.id}.pour_evaluer`);
    for (const e of d.elements) if (!tousIds.has(e)) err(`carte ${d.id} : élément inconnu ${e}`);
  }
  for (const x of ref.perimetre.non_verifie) bilingue(x.texte, `périmètre ${x.id}`);
  const cfr = Object.keys(ref.livrables.fr).sort().join(','), cen = Object.keys(ref.livrables.en).sort().join(',');
  if (cfr !== cen) err('livrables : clés différentes entre fr et en');
  for (const k of Object.keys(ref.livrables.fr)) {
    const a = ref.livrables.fr[k], b = ref.livrables.en[k];
    if (Array.isArray(a) && (!Array.isArray(b) || a.length !== b.length)) err(`livrables.${k} : listes fr/en de longueurs différentes`);
  }
  for (const x of ref.pilotage.indicateurs) { bilingue(x.libelle, x.id); bilingue(x.comment, x.id); if (x.mesure_si && !ids.has(x.mesure_si.question)) err(`indicateur ${x.id} : question inconnue`); }
  for (const x of ref.pilotage.roles) { bilingue(x.libelle, x.id); bilingue(x.question, x.id); if (x.designe_si && !ids.has(x.designe_si.question)) err(`rôle ${x.id} : question inconnue`); }

  for (const [id, a] of Object.entries(ref.actions)) {
    bilingue(a.titre, `${id}.titre`);
    bilingue(a.detail, `${id}.detail`);
  }

  for (const id of Object.keys(ref.packs.index.packs)) {
    const p = ref.packs[id];
    if (!p) { err(`Pack manquant : ${id}`); continue; }
    bilingue(p.avertissement, `pack ${id}`);
    for (const q of p.questions) {
      if (ids.has(q.id)) err(`Identifiant en double : ${q.id}`);
      ids.add(q.id);
      bilingue(q.texte, q.id);
      bilingue(q.action, `${q.id}.action`);
      bilingue(q.danger, `${q.id}.danger`);
      if (q.declenche_si) bilingue(q.motif, `${q.id}.motif`);
      for (const r of q.reponses) {
        if (!gravites.has(r.gravite)) err(`${q.id}/${r.code} : gravité inconnue`);
        bilingue(r.texte, `${q.id}/${r.code}`);
      }
    }
  }
  return erreurs;
}

if (require.main === module) {
  const ref = compiler();
  const erreurs = valider(ref);
  if (erreurs.length) {
    console.error(`Référentiel invalide (${erreurs.length} erreur(s)) :`);
    erreurs.forEach((e) => console.error('  - ' + e));
    process.exit(1);
  }
  console.log(`Référentiel valide : ${ref.controles.controles.length} contrôles automatiques, ${ref.questions.length} questions, ${ref.usages.regles.length} règles d'usage, ${Object.keys(ref.actions).length} actions, ${Object.keys(ref.packs.index.packs).length} packs.`);
}

module.exports = { valider };
