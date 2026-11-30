#!/usr/bin/env node
/*
 * Synthèse d'un parc : lit tous les inventaires déposés par le mode parc du
 * collecteur, calcule chaque poste avec le moteur, puis agrège.
 *
 *   node parc.js <dossier des inventaires> [--organisation saisie.json] [--langue fr|en]
 *                [--rapport parc.md] [--direction direction-parc.md] [--resultat parc-resultat.json]
 *                [--precedent ancien-parc-resultat.json]
 *
 * --organisation : réponses aux 5 questions clés et pays, valables pour toute l'organisation.
 * Les postes n'apparaissent que sous leur identifiant pseudonymisé. Aucun accès réseau.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ICI = __dirname;
function charger() {
  if (fs.existsSync(path.join(ICI, 'referentiel.json'))) {
    return {
      Moteur: require(path.join(ICI, 'moteur.js')),
      REF: JSON.parse(fs.readFileSync(path.join(ICI, 'referentiel.json'), 'utf8')),
      TX: JSON.parse(fs.readFileSync(path.join(ICI, 'textes.json'), 'utf8'))
    };
  }
  return {
    Moteur: require('./moteur'),
    REF: require('../outils/compiler').compiler(),
    TX: JSON.parse(fs.readFileSync(path.join(ICI, '..', 'page', 'textes.json'), 'utf8'))
  };
}

function lireInventaires(dossier) {
  const out = [];
  for (const nom of fs.readdirSync(dossier).sort()) {
    if (!/^inventaire-.*\.json$/.test(nom)) continue;
    try {
      const inv = JSON.parse(fs.readFileSync(path.join(dossier, nom), 'utf8'));
      if (inv && inv.format === 'inventaire-poste/1') out.push(inv);
    } catch (e) { /* fichier illisible : ignoré, compté plus bas */ }
  }
  return out;
}

// ---------- calcul ----------
function syntheseParc(Moteur, REF, inventaires, organisation) {
  const org = organisation || {};
  const postes = inventaires.map((inv, i) => {
    const id = inv.id_poste || `poste-${i + 1}`;
    // Chaque poste est jugé sur ce qui a été trouvé sur lui ; les réponses de l'organisation sont traitées à part.
    const r = Moteur.evaluer(REF, { profil: org.profil || {}, inventaire: inv });
    return { id, systeme: inv.systeme || null, r };
  });
  const n = postes.length;
  const pct = (k) => (n ? Math.round((100 * k) / n) : 0);

  // Dangers automatiques : nombre de postes touchés.
  const dangers = REF.controles.controles.map((c) => {
    const touches = postes.filter((p) => p.r.constats.some((x) => x.id === c.id));
    const gravite = touches.length ? touches[0].r.constats.find((x) => x.id === c.id).gravite : null;
    return { id: c.id, gravite, postes: touches.length, pourcentage: pct(touches.length) };
  }).filter((d) => d.postes > 0).sort((a, b) => (a.gravite === b.gravite ? b.postes - a.postes : a.gravite === 'rouge' ? -1 : 1));

  // Outils d'IA du parc.
  const outils = {};
  postes.forEach((p) => (p.r.automatique.acces || []).forEach((a) => {
    const o = outils[a.outil] || (outils[a.outil] = { outil: a.outil, postes: 0, accesTotal: 0, sansValidation: 0, troisElements: 0 });
    o.postes++;
    if (a.fichiers === 'disque' || a.fichiers === 'dossier-personnel') o.accesTotal++;
    if (a.validation === 'jamais') o.sansValidation++;
    if (a.troisElements) o.troisElements++;
  }));

  // Carte des dangers du parc : le pire état observé, et le nombre de postes en danger.
  const rang = { rouge: 0, orange: 1, vert: 2, 'non-evalue': 3 };
  // Résultat de l'organisation (questions clés), calculé une seule fois.
  const rOrg = Moteur.evaluer(REF, { profil: org.profil || {}, reponses: org.reponses || {}, packReponses: org.packReponses || {} });
  const carte = REF.carte.dangers.map((d) => {
    const etats = postes.map((p) => p.r.carte.find((c) => c.id === d.id).etat);
    const etatOrg = rOrg.carte.find((c) => c.id === d.id).etat;
    const pire = etats.concat([etatOrg]).reduce((a, b) => (rang[b] < rang[a] ? b : a), 'non-evalue');
    return { id: d.id, groupe: d.groupe, etat: pire, etatOrganisation: etatOrg, postesRouge: etats.filter((e) => e === 'rouge').length, postesOrange: etats.filter((e) => e === 'orange').length };
  });

  // Postes à corriger en priorité.
  const prioritaires = postes.map((p) => ({
    id: p.id,
    score: p.r.score,
    rouges: p.r.constats.filter((c) => c.source === 'auto' && c.gravite === 'rouge').map((c) => c.id),
    oranges: p.r.constats.filter((c) => c.source === 'auto' && c.gravite === 'orange').length
  })).filter((p) => p.rouges.length || p.oranges).sort((a, b) => b.rouges.length - a.rouges.length || b.oranges - a.oranges || (a.score - b.score));

  // Plan d'action du parc : chaque action avec le nombre de postes concernés.
  const actions = {};
  postes.forEach((p) => p.r.plan.forEach((x) => {
    const a = actions[x.action] || (actions[x.action] = { action: x.action, semaine: x.semaine, postes: 0 });
    a.postes++;
    a.semaine = Math.min(a.semaine, x.semaine);
  }));

  const scores = postes.map((p) => p.r.score).filter((s) => s !== null).sort((a, b) => a - b);
  const mediane = scores.length ? scores[Math.floor((scores.length - 1) / 2)] : null;
  // Obligations déclenchées sur au moins un poste.
  const obligations = (rOrg.pack.obligations || []).map((o) => ({ id: o.id, reference: o.reference, gravite: o.gravite,
    postes: postes.filter((p) => (p.r.pack.obligations || []).some((x) => x.id === o.id && x.declenchee)).length }));

  return {
    format: 'parc/1',
    postes: n,
    systemes: postes.reduce((m, p) => { m[p.systeme || 'inconnu'] = (m[p.systeme || 'inconnu'] || 0) + 1; return m; }, {}),
    scoreMedian: mediane, scoreMin: scores.length ? scores[0] : null, scoreMax: scores.length ? scores[scores.length - 1] : null,
    postesSansRouge: postes.filter((p) => !p.r.constats.some((c) => c.gravite === 'rouge' && c.source === 'auto')).length,
    dangers, carte, prioritaires,
    outils: Object.values(outils).sort((a, b) => b.postes - a.postes),
    actions: Object.values(actions).sort((a, b) => a.semaine - b.semaine || b.postes - a.postes),
    organisation: { reponses: Object.keys(org.reponses || {}).length, pays: rOrg.profil.pays, pack: rOrg.pack.id, maturite: rOrg.pack.maturite,
      constats: rOrg.constats.filter((c) => c.source === 'question').map((c) => ({ id: c.id, gravite: c.gravite, action: c.action })) },
    obligations,
    pilotage: rOrg.pilotage
  };
}

function comparerParc(avant, apres) {
  if (!avant || avant.format !== 'parc/1') return null;
  const parId = (l) => Object.fromEntries(l.map((d) => [d.id, d]));
  const a = parId(avant.dangers), b = parId(apres.dangers);
  const ids = Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).sort();
  return {
    postesAvant: avant.postes, postesApres: apres.postes,
    medianeAvant: avant.scoreMedian, medianeApres: apres.scoreMedian,
    sansRougeAvant: avant.postesSansRouge, sansRougeApres: apres.postesSansRouge,
    dangers: ids.map((id) => ({ id, avant: a[id] ? a[id].postes : 0, apres: b[id] ? b[id].postes : 0 })).filter((x) => x.avant !== x.apres)
  };
}

// ---------- rapports ----------
function dateDuJour(langue) {
  try { return new Date().toLocaleDateString(langue === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long' }); } catch (e) { return new Date().toISOString().slice(0, 10); }
}

function rapportParc(REF, TX, s, langue, evolution, dateTexte) {
  const t = TX[langue];
  const P = t.parc;
  const L = (o) => (o ? o[langue] || o.fr : '');
  const ctl = (id) => L(REF.controles.controles.find((x) => x.id === id).texte);
  const l = [`# ${P.titre}`, '', `**${P.date.replace('{d}', dateTexte)}** — ${P.postes.replace('{n}', s.postes)}`, ''];
  l.push(`> ${P.confidentialite}`, '');
  if (evolution) {
    l.push(`## ${P.evolution}`, '');
    l.push(`- ${P.ev_postes.replace('{a}', evolution.postesAvant).replace('{b}', evolution.postesApres)}`);
    l.push(`- ${P.ev_mediane.replace('{a}', evolution.medianeAvant ?? '—').replace('{b}', evolution.medianeApres ?? '—')}`);
    l.push(`- ${P.ev_sans_rouge.replace('{a}', evolution.sansRougeAvant).replace('{b}', evolution.sansRougeApres)}`);
    evolution.dangers.forEach((d) => l.push(`- ${ctl(d.id)}${langue === 'fr' ? ' : ' : ': '}${d.avant} → ${d.apres} ${P.postes_court}`));
    l.push('');
  }
  l.push(`## ${P.etat}`, '');
  l.push(`- ${P.mediane.replace('{m}', s.scoreMedian ?? '—').replace('{min}', s.scoreMin ?? '—').replace('{max}', s.scoreMax ?? '—')}`);
  l.push(`- ${P.sans_rouge.replace('{k}', s.postesSansRouge).replace('{n}', s.postes)}`);
  l.push(`- ${P.systemes}${langue === 'fr' ? ' : ' : ': '}${Object.entries(s.systemes).map(([k, v]) => `${k} (${v})`).join(', ')}`);
  l.push(`- ${P.organisation.replace('{n}', s.organisation.reponses)}`, '');

  l.push(`## ${P.dangers_titre}`, '');
  if (!s.dangers.length) l.push(P.aucun_danger, '');
  else {
    l.push(`| ${P.col_danger} | ${P.col_postes} | % |`, '|---|---|---|');
    s.dangers.forEach((d) => l.push(`| ${d.gravite === 'rouge' ? '⛔' : '⚠'} ${ctl(d.id)} | ${d.postes} | ${d.pourcentage} % |`));
    l.push('');
  }

  l.push(`## ${t.carte_titre}`, '');
  l.push(`| ${t.carte_colonnes.danger} | ${t.carte_colonnes.etat} | ${P.col_postes_rouge} | ${P.col_organisation} |`, '|---|---|---|---|');
  s.carte.forEach((c) => {
    const d = REF.carte.dangers.find((x) => x.id === c.id);
    l.push(`| ${L(d.libelle)} | ${t.carte_etats[c.etat]} | ${c.postesRouge || '—'} | ${t.carte_etats[c.etatOrganisation]} |`);
  });
  l.push('');
  l.push(`## ${P.organisation_titre}`, '');
  if (!s.organisation.reponses) l.push(P.organisation_vide, '');
  else if (!s.organisation.constats.length) l.push(P.organisation_rien, '');
  else {
    s.organisation.constats.forEach((c) => l.push(`- ${c.gravite === 'rouge' ? '⛔' : '⚠'} ${L(REF.questions.find((q) => q.id === c.id).texte)}${c.action ? ' — ' + L(REF.actions[c.action].titre) : ''}`));
    l.push('');
  }

  l.push(`## ${P.outils_titre}`, '');
  if (!s.outils.length) l.push(t.acces_aucun, '');
  else {
    l.push(`| ${P.col_outil} | ${P.col_postes} | ${P.col_acces_total} | ${P.col_sans_validation} | ${P.col_trois} |`, '|---|---|---|---|---|');
    s.outils.forEach((o) => l.push(`| ${o.outil} | ${o.postes} | ${o.accesTotal || '—'} | ${o.sansValidation || '—'} | ${o.troisElements || '—'} |`));
    l.push('');
  }

  l.push(`## ${P.prioritaires_titre}`, '', P.prioritaires_aide, '');
  if (!s.prioritaires.length) l.push(P.aucun_prioritaire, '');
  else {
    l.push(`| ${P.col_poste} | ${t.score} | ${P.col_dangers} |`, '|---|---|---|');
    s.prioritaires.slice(0, 50).forEach((p) => l.push(`| ${p.id} | ${p.score ?? '—'} | ${p.rouges.map(ctl).join(' ; ') || P.oranges.replace('{n}', p.oranges)} |`));
    if (s.prioritaires.length > 50) l.push('', P.et_autres.replace('{n}', s.prioritaires.length - 50));
    l.push('');
  }

  l.push(`## ${P.plan_titre}`, '');
  [1, 2, 3, 4].forEach((sem) => {
    const items = s.actions.filter((a) => a.semaine === sem);
    if (!items.length) return;
    l.push(`### ${t.semaine.replace('{n}', sem)}`, '');
    items.forEach((a) => l.push(`- **${L(REF.actions[a.action].titre)}** — ${P.sur_postes.replace('{n}', a.postes)}. ${L(REF.actions[a.action].detail)}`));
    l.push('');
  });

  if (s.organisation.pays) {
    const pack = REF.packs[s.organisation.pack];
    l.push(`## ${(pack.libelle_analyse ? L(pack.libelle_analyse) : t.obligations_resultat_titre)} — ${L(pack.libelle)}`, '');
    const dec = s.obligations.filter((o) => o.postes > 0);
    if (dec.length) dec.forEach((o) => {
      const q = pack.questions.find((x) => x.id === o.id);
      l.push(`- **${o.reference}** — ${P.declenchee_sur.replace('{n}', o.postes)}`);
      if (q && q.danger) l.push(`  - **${t.danger}** ${L(q.danger)}`);
      if (q) l.push(`  - **${t.a_faire}** ${L(q.action)}`);
    });
    else l.push(P.aucune_obligation);
    l.push('');
  } else l.push(`## ${t.obligations_resultat_titre}`, '', P.pays_manquant, '');

  l.push(`## ${t.roles_titre}`, '');
  s.pilotage.roles.forEach((x) => { const d = REF.pilotage.roles.find((y) => y.id === x.id); l.push(`- ${L(d.libelle)} — ${t.roles_etats[x.etat]}`); });
  l.push('', `## ${P.non_verifie_titre}`, '');
  P.non_verifie.forEach((x) => l.push(`- ${x}`));
  l.push('', '---', '', t.mention_licence);
  return l.join('\n') + '\n';
}

function directionParc(REF, TX, s, langue, dateTexte) {
  const t = TX[langue];
  const P = t.parc;
  const L = (o) => (o ? o[langue] || o.fr : '');
  const ctl = (id) => L(REF.controles.controles.find((x) => x.id === id).texte);
  const l = [`# ${P.direction_titre}`, '', `**${P.date.replace('{d}', dateTexte)}** — ${P.postes.replace('{n}', s.postes)}`, '', `*${P.direction_conf}*`, ''];
  l.push(`## ${P.etat}`, '', P.sans_rouge.replace('{k}', s.postesSansRouge).replace('{n}', s.postes) + ` ${P.mediane_courte.replace('{m}', s.scoreMedian ?? '—')}`, '');
  l.push(`## ${P.a_retenir}`, '');
  const top = s.dangers.slice(0, 3);
  if (!top.length) l.push(`- ${P.aucun_danger}`);
  top.forEach((d) => l.push(`- ${d.gravite === 'rouge' ? '⛔' : '⚠'} ${ctl(d.id)} — ${d.pourcentage} % ${P.des_postes}`));
  l.push('', `## ${P.decisions_titre}`, '');
  const dec = [];
  if (s.dangers.some((d) => d.gravite === 'rouge')) dec.push(P.dec_corriger.replace('{n}', s.prioritaires.filter((p) => p.rouges.length).length));
  if (s.pilotage.roles.some((x) => x.etat === 'a-designer')) dec.push(P.dec_roles);
  dec.push(P.dec_charte, P.dec_formation, P.dec_nouvelle_campagne);
  dec.forEach((x, i) => l.push(`${i + 1}. ${x}`));
  l.push('', '---', '', t.mention_licence);
  return l.join('\n') + '\n';
}

function main(argv) {
  const args = { langue: 'fr' };
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--langue') args.langue = argv[++i];
    else if (a === '--organisation') args.organisation = argv[++i];
    else if (a === '--rapport') args.rapport = argv[++i];
    else if (a === '--direction') args.direction = argv[++i];
    else if (a === '--resultat') args.resultat = argv[++i];
    else if (a === '--precedent') args.precedent = argv[++i];
    else pos.push(a);
  }
  if (!pos[0] || !['fr', 'en'].includes(args.langue)) {
    console.error('Usage : node parc.js <dossier des inventaires> [--organisation saisie.json] [--langue fr|en] [--rapport parc.md] [--direction direction-parc.md] [--resultat parc-resultat.json] [--precedent ancien.json]');
    return 2;
  }
  const { Moteur, REF, TX } = charger();
  const inventaires = lireInventaires(pos[0]);
  if (!inventaires.length) { console.error('Aucun inventaire trouvé dans ' + pos[0]); return 1; }
  let org = {};
  if (args.organisation) { const o = JSON.parse(fs.readFileSync(args.organisation, 'utf8')); org = o.format === 'diagnostic-ia/1' ? o.saisie : o; }
  const s = syntheseParc(Moteur, REF, inventaires, org);
  let evolution = null;
  if (args.precedent && fs.existsSync(args.precedent)) {
    try { evolution = comparerParc(JSON.parse(fs.readFileSync(args.precedent, 'utf8')), s); } catch (e) { console.error('Synthèse précédente illisible.'); }
  }
  const date = dateDuJour(args.langue);
  const md = rapportParc(REF, TX, s, args.langue, evolution, date);
  if (args.resultat) fs.writeFileSync(args.resultat, JSON.stringify(Object.assign({ date: new Date().toISOString() }, s), null, 2));
  if (args.direction) fs.writeFileSync(args.direction, directionParc(REF, TX, s, args.langue, date));
  if (args.rapport) fs.writeFileSync(args.rapport, md);
  const P = TX[args.langue].parc;
  process.stdout.write(P.resume.replace('{n}', s.postes).replace('{k}', s.postesSansRouge).replace('{m}', s.scoreMedian ?? '—') + '\n');
  return 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { syntheseParc, comparerParc, rapportParc, directionParc, lireInventaires };
