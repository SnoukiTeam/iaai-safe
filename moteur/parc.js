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

const { syntheseParc, comparerParc, rapportParc, directionParc, dateDuJour } = require(path.join(ICI, 'parc-synthese.js'));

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
