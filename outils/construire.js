// Fabrique dist/diagnostic.html : un seul fichier, autonome, hors ligne.
// Le moteur, le référentiel, les textes, l'interface et le style y sont intégrés.
// La politique de sécurité (CSP) n'autorise que ce script et ce style précis,
// identifiés par leur empreinte SHA-256, et interdit toute connexion sortante.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { compiler } = require('./compiler');
const { valider } = require('./valider');

const RACINE = path.join(__dirname, '..');
const lire = (p) => fs.readFileSync(path.join(RACINE, p), 'utf8');
const empreinte = (texte) => 'sha256-' + crypto.createHash('sha256').update(texte, 'utf8').digest('base64');

const ref = compiler();
const erreurs = valider(ref);
if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }

// Empêche une séquence </script> de fermer le bloc par erreur.
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const script = [
  lire('moteur/moteur.js'),
  lire('moteur/detecteurs.js'),
  lire('moteur/livrables.js'),
  lire('moteur/parc-synthese.js'),
  'window.REFERENTIEL = ' + json(ref) + ';',
  'window.DETECTEURS = ' + json(JSON.parse(lire('referentiel/detecteurs.json'))) + ';',
  'window.TEXTES = ' + json(JSON.parse(lire('page/textes.json'))) + ';',
  lire('page/app.js')
].join('\n');
const style = lire('page/style.css');

const html = lire('page/modele.html')
  .replace('{{HASH_SCRIPT}}', empreinte(script))
  .replace('{{HASH_STYLE}}', empreinte(style))
  .replace('{{STYLE}}', () => style)
  .replace('{{SCRIPT}}', () => script);

fs.mkdirSync(path.join(RACINE, 'dist'), { recursive: true });
const sortie = path.join(RACINE, 'dist', 'diagnostic.html');
fs.writeFileSync(sortie, html);
const somme = crypto.createHash('sha256').update(html).digest('hex');
fs.writeFileSync(path.join(RACINE, 'dist', 'EMPREINTES.txt'), `${somme}  diagnostic.html\n`);
console.log(`Page fabriquée : dist/diagnostic.html (${Math.round(html.length / 1024)} Ko)`);
console.log(`SHA-256 : ${somme}`);
