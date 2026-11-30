// Assemble le référentiel (dossier referentiel/) en un seul objet.
// Utilisé par le validateur, les tests et la fabrication de la page.
'use strict';
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..', 'referentiel');
const lire = (...p) => JSON.parse(fs.readFileSync(path.join(RACINE, ...p), 'utf8'));

function compiler() {
  const index = lire('packs', 'index.json');
  const packs = { index };
  for (const id of Object.keys(index.packs)) packs[id] = lire('packs', index.packs[id].fichier);
  return {
    meta: lire('meta.json'),
    questions: [
      ...lire('coeur', 'fuite.json'),
      ...lire('coeur', 'donnees.json'),
      ...lire('coeur', 'autres.json')
    ],
    usages: lire('coeur', 'usages.json'),
    controles: lire('coeur', 'controles.json'),
    carte: lire('coeur', 'carte.json'),
    pilotage: lire('coeur', 'pilotage.json'),
    mobile: lire('mobile.json'),
    iaWeb: lire('ia-web.json'),
    perimetre: lire('perimetre.json'),
    fournisseurs: lire('fournisseurs.json'),
    livrables: lire('livrables.json'),
    actions: lire('coeur', 'actions.json'),
    correspondances: lire('correspondances.json'),
    renouvellement: lire('renouvellement.json'),
    detecteurs: lire('detecteurs.json'),
    packs
  };
}

module.exports = { compiler };
