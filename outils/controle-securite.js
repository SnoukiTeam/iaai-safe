// Contrôle automatique : le code livré ne doit contenir aucun moyen de faire
// sortir des données ni d'exécuter du code dynamique.
'use strict';
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');
const FICHIERS = ['moteur/moteur.js', 'page/app.js', 'dist/diagnostic.html'];
const INTERDITS = [
  [/\bfetch\s*\(/, 'fetch()'],
  [/XMLHttpRequest/, 'XMLHttpRequest'],
  [/WebSocket/, 'WebSocket'],
  [/EventSource/, 'EventSource'],
  [/navigator\.sendBeacon/, 'sendBeacon'],
  [/\beval\s*\(/, 'eval()'],
  [/new\s+Function\s*\(/, 'new Function()'],
  [/\.innerHTML\s*=/, 'innerHTML'],
  [/\.outerHTML\s*=/, 'outerHTML'],
  [/document\.write/, 'document.write'],
  [/\bimportScripts\b/, 'importScripts'],
  [/localStorage|sessionStorage|indexedDB/, 'stockage navigateur'],
  [/https?:\/\/(?!www\.w3\.org\/2000\/svg)/, 'adresse web externe']
];

let problemes = 0;
for (const f of FICHIERS) {
  const chemin = path.join(RACINE, f);
  if (!fs.existsSync(chemin)) { console.error(`Fichier absent : ${f} (lancer d'abord la fabrication)`); problemes++; continue; }
  const texte = fs.readFileSync(chemin, 'utf8');
  for (const [motif, nom] of INTERDITS) {
    if (motif.test(texte)) { console.error(`Interdit dans ${f} : ${nom}`); problemes++; }
  }
}
const html = fs.readFileSync(path.join(RACINE, 'dist/diagnostic.html'), 'utf8');
if (!/default-src 'none'/.test(html)) { console.error('CSP absente ou trop permissive'); problemes++; }
if (/unsafe-inline|unsafe-eval/.test(html)) { console.error('CSP : unsafe-inline ou unsafe-eval interdit'); problemes++; }

if (problemes) { console.error(`${problemes} problème(s) de sécurité.`); process.exit(1); }
console.log('Contrôle de sécurité : aucun appel réseau, aucun code dynamique, CSP stricte.');
