#!/usr/bin/env node
/*
 * Rapport en ligne de commande : calcule le diagnostic avec le moteur et
 * l'affiche en Markdown. C'est ce script, et non l'IA, qui donne le score.
 *
 * Usage :
 *   node rapport.js [saisie.json] [--inventaire inventaire.json] [--analyse analyse-export.json]
 *                   [--langue fr|en] [--resultat resultat.json] [--rapport rapport.md] [--rgpd dossier-rgpd.md] [--direction synthese-direction.md] [--precedent ancien-resultat.json] [--preuves dossier-preuves.md]
 *
 * saisie.json : soit { "format": "diagnostic-ia/1", "saisie": {...} }, soit directement la saisie.
 * Aucune dépendance, aucun accès réseau. Ne lit que les fichiers indiqués.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ICI = __dirname;
// Dans le skill, moteur, référentiel et textes sont à côté de ce script ;
// dans le dépôt, on les assemble depuis les sources.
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

function dateRapport(langue) {
  try {
    return new Date().toLocaleString(langue === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' });
  } catch (e) {
    return new Date().toISOString().slice(0, 16).replace('T', ' ');
  }
}

function rapportMarkdown(REF, TX, r, saisie, langue, avecDetails) {
  const t = TX[langue];
  const L = (o) => (o ? o[langue] || o.fr : '');
  const f = (cle, v) => String(t[cle]).replace(/\{(\w+)\}/g, (_, k) => (v[k] === undefined ? '' : v[k]));
  const fam = (id) => REF.meta.familles.find((x) => x.id === id);
  const niveau = REF.meta.score.niveaux.find((n) => n.id === r.niveau);
  const g = t.gravite_titre;
  const sep = langue === 'fr' ? ' : ' : ': ';
  const l = [];
  l.push(`# ${t.titre}`, '');
  l.push(`**${r.automatique.nomPoste ? f('entete_poste', { p: r.automatique.nomPoste }) : t.entete_sans_poste}**  `);
  l.push(f('entete_date', { d: dateRapport(langue) }), '');
  const couv = REF.meta.score.couverture;
  const libNiveau = r.partiel ? L(couv.libelle) : (niveau ? L(niveau.libelle) : t.non_evalue);
  l.push(`**${t.score}${sep}${r.score === null ? '—' : r.score} ${t.sur_100}** — ${libNiveau}`, '');
  if (r.partiel) {
    l.push(`> ${L(couv.explication).replace('{n}', r.couverture.famillesEvaluees.length).replace(/\{t\}/g, r.couverture.familles).replace('{min}', couv.familles_min)}`, '>');
    l.push(`> **${t.pour_completer}**`);
    r.couverture.famillesNonEvaluees.forEach((id) => { const x = fam(id); l.push(`> - ${L(x.libelle)}${sep}${L(x.pour_evaluer)}`); });
    l.push('');
  }
  if (r.evolution) evolutionMarkdown(REF, t, L, sep, r.evolution, langue).forEach((x) => l.push(x));
  l.push(`${r.automatique.poste ? t.source_poste_oui : t.source_poste_non} · ${r.automatique.export ? t.source_export_oui : t.source_export_non} · ${f('source_questions', { n: r.couverture.repondues })}`, '');
  if (r.plafondsAppliques.length && r.score < r.scoreBrut) {
    const p = r.plafondsAppliques.map((id) => REF.meta.score.plafonds.find((x) => x.id === id)).sort((a, b) => a.plafond - b.plafond)[0];
    l.push(`> ${t.plafond}${sep}${L(p.explication)} ${f('score_brut', { s: r.scoreBrut })}`, '');
  }
  if (r.actionsPrioritaires.length) {
    l.push(`## ${t.prioritaires_titre}`, '');
    r.actionsPrioritaires.forEach((id, i) => {
      const a = REF.actions[id];
      l.push(`${i + 1}. **${L(a.titre)}** — ${L(a.detail)}`);
    });
    l.push('');
  }
  // Périmètre : ce qui a été vérifié, et surtout ce qui ne l'a pas été.
  const pv = r.perimetre.verifie;
  const vl = t.verifie_lignes;
  l.push(`## ${t.perimetre_titre}`, '', `**${t.verifie_titre}**`, '');
  if (r.automatique.poste) {
    l.push(`- ${vl.applications.replace('{n}', pv.applications)}`);
    l.push(`- ${vl.commandes.replace('{n}', pv.commandes)}`);
    l.push(`- ${vl.configurations.replace('{t}', pv.configurationsTrouvees).replace('{n}', pv.configurations)}`);
    l.push(`- ${vl.reglages.replace('{t}', pv.reglagesTrouves).replace('{n}', pv.reglages)}`);
    l.push(`- ${vl.cles}`);
  }
  if (pv.conversations !== null) l.push(`- ${vl.conversations.replace('{n}', pv.conversations)}`);
  l.push(`- ${vl.reponses.replace('{n}', pv.reponses).replace('{t}', r.couverture.questions)}`, '');
  l.push(`**${t.non_verifie_titre}**`, '');
  r.perimetre.nonVerifie.forEach((id) => l.push(`- ${L(REF.perimetre.non_verifie.find((x) => x.id === id).texte)}`));
  l.push('');

  // Carte des dangers du manuel.
  l.push(`## ${t.carte_titre}`, '');
  Object.keys(REF.carte.groupes).forEach((gid) => {
    l.push(`**${L(REF.carte.groupes[gid])}**`, '');
    l.push(`| ${t.carte_colonnes.danger} | ${t.carte_colonnes.etat} | ${t.carte_colonnes.comment} |`, '|---|---|---|');
    r.carte.filter((c) => c.groupe === gid).forEach((c) => {
      const d = REF.carte.dangers.find((x) => x.id === c.id);
      const marque = c.etat === 'rouge' ? '⛔ ' : c.etat === 'orange' ? '⚠ ' : c.etat === 'vert' ? '✓ ' : '? ';
      l.push(`| ${L(d.libelle)} | ${marque}${t.carte_etats[c.etat]} | ${c.etat === 'non-evalue' ? L(d.pour_evaluer) : '—'} |`);
    });
    l.push('');
  });

  // Tableau des accès de chaque IA. Dans le résumé (lu par un agent), ni chemins ni noms de sources de données.
  if (r.automatique.poste) {
    const titreAcces = avecDetails && r.automatique.nomPoste ? f('acces_titre_poste', { p: r.automatique.nomPoste }) : t.acces_titre;
    l.push(`## ${titreAcces}`, '');
    const lignes = r.automatique.acces || [];
    if (!lignes.length) l.push(t.acces_aucun, '');
    else {
      const c = t.acces_colonnes;
      const on = (b) => (b ? t.oui_court : t.non_court);
      l.push(`| ${c.outil} | ${c.type} | ${c.fichiers} | ${c.donnees} | ${c.commandes} | ${c.exterieur} | ${c.envoi} | ${c.validation} |`);
      l.push('|---|---|---|---|---|---|---|---|');
      lignes.forEach((x) => {
        const fichiers = (t.acces_fichiers[x.fichiers] || x.fichiers) + (avecDetails && x.chemins.length ? ` (${x.chemins.map((p) => '`' + p + '`').join(', ')})` : '');
        const donnees = x.donnees.length ? (avecDetails ? x.donnees.join(', ') : String(x.donnees.length)) : '—';
        l.push(`| ${x.alerte ? '⚠ ' : ''}${x.outil} | ${t.acces_types[x.type] || x.type} | ${fichiers} | ${donnees} | ${on(x.commandes)} | ${on(x.exterieur)} | ${on(x.envoi)} | ${t.acces_validation[x.validation] || x.validation} |`);
      });
      l.push('');
      if (saisie.inventaire && saisie.inventaire.systeme === 'macos') l.push(`> ${t.acces_macos}`, '');
    }
  }
  // Piloter : une fiche et une décision par outil d'IA trouvé.
  const mols = r.automatique.molecules || [];
  if (mols.length) {
    l.push(`## ${t.pilotage_titre}`, '', t.pilotage_intro, '');
    const k = ['tache', 'donnees', 'outils', 'budget', 'trace'];
    l.push(`| IA | ${t.colonne_decision} | ${k.map((x) => t.conditions[x]).join(' | ')} | ${t.colonne_raisons} |`);
    l.push(`|---|---|${k.map(() => '---').join('|')}|---|`);
    mols.forEach((m) => {
      l.push(`| ${m.outil} | **${t.decision[m.decision]}** | ${k.map((x) => t.conditions_etats[m.conditions[x]]).join(' | ')} | ${m.raisons.length ? m.raisons.map((x) => t.raisons[x]).join(' ; ') : (m.pret ? t.pret_oui : t.pret_non)} |`);
    });
    l.push('');
  }
  // Les quatre indicateurs et les quatre rôles du manuel.
  l.push(`### ${t.indicateurs_titre}`, '');
  l.push(`| ${t.colonne_indicateur} | ${t.colonne_comment} | ${t.colonne_etat} |`, '|---|---|---|');
  r.pilotage.indicateurs.forEach((x) => {
    const d = REF.pilotage.indicateurs.find((y) => y.id === x.id);
    l.push(`| ${L(d.libelle)} | ${L(d.comment)} | ${t.indicateurs_etats[x.etat]} |`);
  });
  l.push('', `### ${t.roles_titre}`, '');
  l.push(`| ${t.colonne_role} | ${t.colonne_question} | ${t.colonne_etat} |`, '|---|---|---|');
  r.pilotage.roles.forEach((x) => {
    const d = REF.pilotage.roles.find((y) => y.id === x.id);
    l.push(`| ${L(d.libelle)} | ${L(d.question)} | ${t.roles_etats[x.etat]} |`);
  });
  l.push('');
  l.push(`## ${t.familles_titre}`, '');
  l.push(`| | ${t.score} |`, '|---|---|');
  REF.meta.familles.forEach((x) => {
    const s = r.familles[x.id].score;
    l.push(`| ${L(x.libelle)}${x.multiplicateur > 1 ? ' ×' + x.multiplicateur : ''} | ${s === null ? t.non_evalue : s + ' / 100'} |`);
  });
  l.push('');
  if (r.molecules.length) {
    l.push(`## ${t.molecules_titre}`, '');
    r.molecules.forEach((m) => {
      l.push(`- **${m.nom}** — ${g[m.pire]} — ${t.decision[m.decision]}`);
      m.regles.forEach((d) => l.push(`  - ${L(REF.usages.regles.find((x) => x.id === d.regle).texte)}`));
    });
    l.push('');
  }
  l.push(`## ${t.constats_titre}`, '');
  if (!r.constats.length) l.push(t.aucun_constat);
  r.constats.forEach((c) => {
    let titre;
    if (c.source === 'question') titre = L(REF.questions.find((q) => q.id === c.id).texte);
    else if (c.source === 'mobile') {
      const v = REF.mobile.verifications.find((x) => x.id === c.id);
      titre = `${L(v.texte)} — ${t.trouve_smartphone}${sep}${L(v.pourquoi)}`;
    }
    else if (c.source === 'auto') {
      const ctl = REF.controles.controles.find((x) => x.id === c.id);
      const preuve = L(ctl.preuve).replace(/\{(\w+)\}/g, (_, k) => (r.automatique.faits[k] === undefined ? '' : r.automatique.faits[k]));
      titre = `${L(ctl.texte)} — ${t.trouve_par_revue}${sep}${preuve}`;
    } else {
      const m = r.molecules.find((x) => x.id === c.usage);
      titre = `${m ? m.nom : c.usage} : ${L(REF.usages.regles.find((x) => x.id === c.regle).texte)}`;
    }
    l.push(`- [${g[c.gravite]}] ${titre} _(${c.id} · ${L(fam(c.famille).libelle)})_`);
    if (c.source === 'auto' && avecDetails) detailsMarkdown(REF, t, L, sep, c).forEach((x) => l.push(x));
  });
  l.push('');
  if (r.plan.length) {
    l.push(`## ${t.plan_titre}`, '');
    [1, 2, 3, 4].forEach((s) => {
      const items = r.plan.filter((p) => p.semaine === s);
      if (!items.length) return;
      l.push(`### ${f('semaine', { n: s })}`, '');
      items.forEach((p) => l.push(`- **${L(REF.actions[p.action].titre)}** — ${L(REF.actions[p.action].detail)}`));
      l.push('');
    });
  }
  const pack = REF.packs[r.pack.id];
  const titreAnalyse = pack.libelle_analyse ? L(pack.libelle_analyse) : t.obligations_resultat_titre;
  if (!r.profil.pays) {
    l.push(`## ${titreAnalyse}`, '', t.pays_manquant, '');
  } else {
    l.push(`## ${titreAnalyse} — ${L(pack.libelle)}`, '');
    let nomPays = r.profil.pays;
    try { nomPays = new Intl.DisplayNames([langue], { type: 'region' }).of(r.profil.pays) || r.profil.pays; } catch (e) { /* code ISO à défaut */ }
    l.push(f('pays_affiche', { p: nomPays }) + (r.profil.paysDeduit ? ' ' + t.pays_deduit : ''), '');
    l.push(`_${f('maturite', { m: L(REF.packs.index.maturites[r.pack.maturite]) })}. ${L(pack.avertissement)}_`, '');
    if (r.pack.aVenir) l.push(`> ${L(REF.packs.index.message_a_venir)}`, '');
    const q = (o) => pack.questions.find((x) => x.id === o.id);
    const declenchees = r.pack.obligations.filter((o) => o.declenchee || o.gravite === 'rouge' || o.gravite === 'orange');
    const autres = r.pack.obligations.filter((o) => !declenchees.includes(o) && o.gravite !== 'vert' && o.gravite !== 'na');
    const obligation = (o, avecPourquoi) => {
      const x = q(o);
      l.push(`- [${o.gravite ? g[o.gravite] : t.a_verifier}] **${x.reference}**`);
      if (x.danger) l.push(`  - **${t.danger}** ${L(x.danger)}`);
      if (avecPourquoi && o.declenchee && x.motif) l.push(`  - **${t.pourquoi}** ${L(x.motif)}`);
      l.push(`  - ${t.a_verifier_question} ${L(x.texte)}`);
      if (o.gravite !== 'vert') l.push(`  - **${t.a_faire}** ${L(x.action)}`);
    };
    if (declenchees.length) {
      l.push(`**${f('obligations_declenchees', { n: declenchees.length })}**`, '');
      declenchees.forEach((o) => obligation(o, true));
      l.push('');
    }
    if (autres.length) {
      l.push(`**${f('obligations_a_verifier', { n: autres.length })}**`, '');
      autres.forEach((o) => obligation(o, false));
      l.push('');
    }
  }
  l.push(`_${f('couverture', { r: r.couverture.repondues, t: r.couverture.questions, u: r.couverture.usages })}_`);
  l.push(`_${f('referentiel', { v: r.referentiel, statut: L(REF.meta.statut) })}_`);
  l.push('', '---', '', t.mention_licence);
  return l.join('\n') + '\n';
}

function libelleConstatCourt(REF, L, id) {
  const ctl = REF.controles.controles.find((x) => x.id === id);
  if (ctl) return L(ctl.texte);
  const mv = REF.mobile.verifications.find((x) => x.id === id);
  if (mv) return L(mv.texte);
  const q = REF.questions.find((x) => x.id === id);
  if (q) return L(q.texte);
  const base = id.split('@')[0];
  const rg = REF.usages.regles.find((x) => x.id === base);
  return rg ? L(rg.texte) + (id.includes('@') ? ` (${id.split('@')[1]})` : '') : id;
}

function evolutionMarkdown(REF, t, L, sep, ev, langue) {
  const out = [];
  let date = t.evolution_date_inconnue;
  if (ev.date) { try { date = new Date(ev.date).toLocaleDateString(langue === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long' }); } catch (e) { date = ev.date.slice(0, 10); } }
  out.push(`## ${t.evolution_titre.replace('{d}', date)}`, '');
  const signe = ev.ecart === null ? '' : ev.ecart > 0 ? '+' + ev.ecart : String(ev.ecart);
  out.push(t.evolution_score.replace('{a}', ev.scoreAvant === null ? '—' : ev.scoreAvant).replace('{b}', ev.scoreApres === null ? '—' : ev.scoreApres).replace('{e}', signe), '');
  const bloc = (titre, ids) => { if (!ids.length) return; out.push(`**${titre} (${ids.length})**`, ''); ids.forEach((id) => out.push(`- ${libelleConstatCourt(REF, L, id)}`)); out.push(''); };
  bloc(t.evolution_corriges, ev.corriges);
  bloc(t.evolution_nouveaux, ev.nouveaux);
  bloc(t.evolution_persistants, ev.persistants);
  const changes = ev.carte.filter((c) => c.sens !== 'egal');
  if (changes.length) {
    out.push(`**${t.evolution_carte}**`, '');
    changes.forEach((c) => {
      const d = REF.carte.dangers.find((x) => x.id === c.id);
      out.push(`- ${L(d.libelle)}${sep}${t.carte_etats[c.avant]} → ${t.carte_etats[c.apres]} (${t.evolution_sens[c.sens]})`);
    });
    out.push('');
  }
  if (ev.decisions.length) {
    out.push(`**${t.evolution_decisions}**`, '');
    ev.decisions.forEach((x) => out.push(`- ${x.outil}${sep}${x.avant ? t.decision[x.avant] : t.evolution_absent} → ${x.apres ? t.decision[x.apres] : t.evolution_absent}`));
    out.push('');
  }
  return out;
}

// Détail concret d'un constat automatique : où, quoi, comment corriger.
function detailsMarkdown(REF, t, L, sep, c) {
  const ch = t.champs;
  const out = [];
  const cat = (id) => {
    const d = REF.detecteurs.categories.find((x) => x.id === id);
    return d ? L(d.libelle) : (id === 'mots-fournis' ? t.f_mots_fournis : id);
  };
  const lien = (source, id) => {
    const m = (REF.detecteurs.liens || {})[source];
    return m && id && /^[A-Za-z0-9-]{8,64}$/.test(id) ? m.replace('{id}', id) : null;
  };
  (c.details || []).forEach((it, i) => {
    const champs = [];
    if (it.titre !== undefined || it.date !== undefined) {
      const u = lien(it.source, it.id);
      const titre = it.titre || t.sans_titre;
      champs.push(`${ch.conversation}${sep}${u ? `[${titre}](${u})` : titre}`);
      if (it.date) champs.push(`${ch.date}${sep}${it.date}`);
      if ((it.categories || []).length) champs.push(`${ch.categories}${sep}${it.categories.map(cat).join(', ')}`);
      if ((it.types_cles || []).length) champs.push(`${ch.types_cles}${sep}${it.types_cles.join(', ')}`);
    }
    if (it.application) champs.push(`${ch.application}${sep}${it.application}`);
    if (it.outil) champs.push(`${ch.outil}${sep}${it.outil}`);
    if (it.fichier) champs.push(`${ch.fichier}${sep}\`${it.fichier}\``);
    if (it.serveur) champs.push(`${ch.serveur}${sep}\`${it.serveur}\``);
    if ((it.variables || []).length) champs.push(`${ch.variables}${sep}${it.variables.map((v) => '`' + v + '`').join(', ')}`);
    if (it.commande) champs.push(`${ch.commande}${sep}\`${it.commande}\``);
    if (it.paquet) champs.push(`${ch.paquet}${sep}\`${it.paquet}\``);
    if (it.proposition) champs.push(`${ch.proposition}${sep}\`${it.proposition}\``);
    if (it.hote) champs.push(`${ch.hote}${sep}\`${it.hote}\``);
    if (it.portee) champs.push(`${ch.portee}${sep}${t.acces_fichiers[it.portee] || it.portee}`);
    if ((it.chemins || []).length) champs.push(`${ch.chemins}${sep}${it.chemins.map((p) => '`' + p + '`').join(', ')}`);
    if (it.variable) champs.push(`${ch.variable}${sep}\`${it.variable}\``);
    if (it.roles) champs.push(`${ch.roles}${sep}${it.roles.map((r) => '`' + r.serveur + '` (' + r.categories.map((x) => t.roles[x] || x).join(', ') + ')').join(' ; ')}`);
    if (Array.isArray(it.ou) && it.ou.length) champs.push(`${ch.ou}${sep}${it.ou.map((o) => (o.variable ? '`' + o.variable + '` → ' : o.type ? o.type + ' → ' : '') + L(o.ou)).join(' ; ')}`);
    else if (it.ou && it.ou.fr) champs.push(`${ch.ou}${sep}${L(it.ou)}`);
    out.push(`  ${i + 1}. ${champs.join('  \n     ')}`);
  });
  const ctl = REF.controles.controles.find((x) => x.id === c.id);
  out.push(`  - **${t.etapes_titre}**`);
  L(ctl.etapes).forEach((e, i) => out.push(`    ${i + 1}. ${e}`));
  return out;
}

function main(argv) {
  const args = { langue: 'fr' };
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--langue') args.langue = argv[++i];
    else if (argv[i] === '--resultat') args.resultat = argv[++i];
    else if (argv[i] === '--rapport') args.rapport = argv[++i];
    else if (argv[i] === '--inventaire') args.inventaire = argv[++i];
    else if (argv[i] === '--analyse') args.analyse = argv[++i];
    else if (argv[i] === '--rgpd') args.rgpd = argv[++i];
    else if (argv[i] === '--direction') args.direction = argv[++i];
    else if (argv[i] === '--precedent') args.precedent = argv[++i];
    else if (argv[i] === '--preuves') args.preuves = argv[++i];
    else pos.push(argv[i]);
  }
  if ((!pos[0] && !args.inventaire && !args.analyse) || !['fr', 'en'].includes(args.langue)) {
    console.error('Usage : node rapport.js [saisie.json] [--inventaire inventaire.json] [--analyse analyse-export.json] [--langue fr|en] [--resultat resultat.json] [--rapport rapport.md]');
    return 2;
  }
  const { Moteur, REF, TX } = charger();
  const brut = pos[0] ? JSON.parse(fs.readFileSync(pos[0], 'utf8')) : {};
  const saisie = Object.assign({}, brut && brut.format === 'diagnostic-ia/1' ? brut.saisie : brut);
  // Les résultats de la revue locale sont lus depuis leurs fichiers, tels quels.
  if (args.inventaire) saisie.inventaire = JSON.parse(fs.readFileSync(args.inventaire, 'utf8'));
  if (args.analyse) saisie.analyseExport = JSON.parse(fs.readFileSync(args.analyse, 'utf8'));
  const r = Moteur.evaluer(REF, saisie);
  // Revue précédente (fichier --resultat d'une revue antérieure) : lue avant toute écriture.
  if (args.precedent && fs.existsSync(args.precedent)) {
    try {
      const p = JSON.parse(fs.readFileSync(args.precedent, 'utf8'));
      if (p && p.resultat) r.evolution = Object.assign({ date: p.date || null }, Moteur.comparer(p.resultat, r));
    } catch (e) { console.error('Revue précédente illisible : ' + args.precedent); }
  }
  if (r.erreurs.length) {
    console.error('Réponses non reconnues :');
    r.erreurs.forEach((e) => console.error(`  - ${e.id} : ${e.message}`));
  }
  // Le rapport complet (fichiers, serveurs, titres de conversations) est écrit sur le poste.
  // Ce qui s'affiche à l'écran, et qu'un agent IA lit, se limite au résumé quand un fichier est demandé.
  const complet = rapportMarkdown(REF, TX, r, saisie, args.langue, true);
  if (args.resultat) fs.writeFileSync(args.resultat, JSON.stringify({ format: 'diagnostic-ia/1', licence: TX[args.langue].mention_licence, referentiel: REF.meta.version, date: new Date().toISOString(), saisie, resultat: r }, null, 2));
  if (args.direction) {
    const Livrables = fs.existsSync(path.join(ICI, 'livrables.js')) ? require(path.join(ICI, 'livrables.js')) : require('./livrables');
    const loc = args.langue === 'fr' ? 'fr-FR' : 'en-GB';
    const j = new Date();
    const j30 = new Date(j.getTime() + 30 * 24 * 3600 * 1000);
    const fmt = (d) => { try { return d.toLocaleDateString(loc, { dateStyle: 'long' }); } catch (e) { return d.toISOString().slice(0, 10); } };
    fs.writeFileSync(args.direction, Livrables.syntheseDirection(REF, r, saisie, args.langue, fmt(j), fmt(j30), TX[args.langue]));
  }
  if (args.preuves) {
    const Livrables = fs.existsSync(path.join(ICI, 'livrables.js')) ? require(path.join(ICI, 'livrables.js')) : require('./livrables');
    fs.writeFileSync(args.preuves, Livrables.dossierPreuves(REF, r, saisie, args.langue, dateRapport(args.langue), TX[args.langue]));
  }
  if (args.rgpd) {
    const Livrables = fs.existsSync(path.join(ICI, 'livrables.js')) ? require(path.join(ICI, 'livrables.js')) : require('./livrables');
    fs.writeFileSync(args.rgpd, Livrables.dossierRgpd(REF, r, saisie, args.langue, dateRapport(args.langue), TX[args.langue]));
  }
  if (args.rapport) {
    fs.writeFileSync(args.rapport, complet);
    const resume = rapportMarkdown(REF, TX, r, saisie, args.langue, false);
    const note = args.langue === 'fr'
      ? `\n> Détail de chaque constat (fichiers, serveurs, conversations, étapes de correction) : ouvrez ${args.rapport} sur votre poste.${args.rgpd ? ` Dossier RGPD : ${args.rgpd}.` : ''}${args.direction ? ` Synthèse pour la direction : ${args.direction}.` : ''}\n`
      : `\n> Details for each finding (files, servers, conversations, fix steps): open ${args.rapport} on your computer.${args.rgpd ? ` GDPR file: ${args.rgpd}.` : ''}${args.direction ? ` Executive summary: ${args.direction}.` : ''}\n`;
    process.stdout.write(resume + note);
  } else {
    process.stdout.write(complet);
  }
  return r.erreurs.length ? 1 : 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { rapportMarkdown };
