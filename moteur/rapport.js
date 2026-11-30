#!/usr/bin/env node
/*
 * Rapport en ligne de commande : calcule le diagnostic avec le moteur et
 * l'affiche en Markdown. C'est ce script, et non l'IA, qui donne le score.
 *
 * Usage :
 *   node rapport.js [saisie.json] [--inventaire inventaire.json] [--analyse analyse-export.json]
 *                   [--langue fr|en] [--resultat resultat.json] [--rapport rapport.md]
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

function rapportMarkdown(REF, TX, r, saisie, langue) {
  const t = TX[langue];
  const L = (o) => (o ? o[langue] || o.fr : '');
  const f = (cle, v) => String(t[cle]).replace(/\{(\w+)\}/g, (_, k) => (v[k] === undefined ? '' : v[k]));
  const fam = (id) => REF.meta.familles.find((x) => x.id === id);
  const niveau = REF.meta.score.niveaux.find((n) => n.id === r.niveau);
  const g = t.gravite_titre;
  const sep = langue === 'fr' ? ' : ' : ': ';
  const l = [];
  l.push(`# ${t.titre}`, '');
  l.push(`**${t.score}${sep}${r.score === null ? '—' : r.score} ${t.sur_100}** — ${niveau ? L(niveau.libelle) : t.non_evalue}`, '');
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
    else if (c.source === 'auto') {
      const ctl = REF.controles.controles.find((x) => x.id === c.id);
      const preuve = L(ctl.preuve).replace(/\{(\w+)\}/g, (_, k) => (r.automatique.faits[k] === undefined ? '' : r.automatique.faits[k]));
      titre = `${L(ctl.texte)} — ${t.trouve_par_revue}${sep}${preuve}`;
    } else {
      const m = r.molecules.find((x) => x.id === c.usage);
      titre = `${m ? m.nom : c.usage} : ${L(REF.usages.regles.find((x) => x.id === c.regle).texte)}`;
    }
    l.push(`- [${g[c.gravite]}] ${titre} _(${c.id} · ${L(fam(c.famille).libelle)})_`);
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
  l.push(`## ${t.obligations_resultat_titre} — ${L(pack.libelle)}`, '');
  l.push(`_${f('maturite', { m: L(REF.packs.index.maturites[r.pack.maturite]) })}_`, '');
  if (r.pack.aVenir) l.push(`> ${L(REF.packs.index.message_a_venir)}`, '');
  if (!r.pack.obligations.length) l.push(`> ${L(pack.avertissement)}`, '');
  r.pack.obligations.forEach((o) => {
    const q = pack.questions.find((x) => x.id === o.id);
    l.push(`- [${o.gravite ? g[o.gravite] : t.sans_reponse}] ${L(q.texte)} _(${q.reference})_`);
    if (o.gravite !== 'vert' && o.gravite !== 'na') l.push(`  - ${L(q.action)}`);
  });
  l.push('');
  l.push(`_${f('couverture', { r: r.couverture.repondues, t: r.couverture.questions, u: r.couverture.usages })}_`);
  l.push(`_${f('referentiel', { v: r.referentiel, statut: L(REF.meta.statut) })}_`);
  return l.join('\n') + '\n';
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
  if (r.erreurs.length) {
    console.error('Réponses non reconnues :');
    r.erreurs.forEach((e) => console.error(`  - ${e.id} : ${e.message}`));
  }
  const md = rapportMarkdown(REF, TX, r, saisie, args.langue);
  if (args.resultat) fs.writeFileSync(args.resultat, JSON.stringify({ format: 'diagnostic-ia/1', referentiel: REF.meta.version, saisie, resultat: r }, null, 2));
  if (args.rapport) fs.writeFileSync(args.rapport, md);
  process.stdout.write(md);
  return r.erreurs.length ? 1 : 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = { rapportMarkdown };
