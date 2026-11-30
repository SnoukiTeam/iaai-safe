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
  // Seule exception : les modèles de liens vers une conversation, que l'utilisateur peut ouvrir
  // lui-même (aucune connexion automatique ; la CSP interdit toute requête sortante).
  const texte = fs.readFileSync(chemin, 'utf8').split('https://chatgpt.com/c/{id}').join('').split('https://claude.ai/chat/{id}').join('');
  for (const [motif, nom] of INTERDITS) {
    if (motif.test(texte)) { console.error(`Interdit dans ${f} : ${nom}`); problemes++; }
  }
}
// Fichiers JavaScript du moteur de détection et du rapport : mêmes interdits réseau et code dynamique.
for (const f of ['moteur/detecteurs.js', 'moteur/rapport.js', 'moteur/livrables.js', 'moteur/preuve.js', 'moteur/parc.js']) {
  const texte = fs.readFileSync(path.join(RACINE, f), 'utf8');
  for (const [motif, nom] of INTERDITS.slice(0, 7)) {
    if (motif.test(texte)) { console.error(`Interdit dans ${f} : ${nom}`); problemes++; }
  }
}

// Scripts Python : aucune fonction réseau, aucun lancement de programme,
// aucun parcours de dossier, aucune exécution dynamique.
const INTERDITS_PY = [
  [/^\s*(?:import|from)\s+(?:socket|urllib|http|requests|ftplib|smtplib|telnetlib|ssl|asyncio)\b/m, 'module réseau'],
  [/^\s*(?:import|from)\s+(?:subprocess|ctypes|pickle|marshal)\b/m, 'lancement de programme ou désérialisation'],
  [/\bos\.(?:system|popen|exec\w*|spawn\w*|walk|listdir|scandir|remove|unlink|rmdir|rename|replace|chmod|chown)\b/, 'action système ou parcours de dossier'],
  [/\b(?:glob|shutil\.(?:rmtree|move|copy\w*))\b/, 'parcours ou modification de fichiers'],
  // Fonctions intégrées appelées directement (re.compile, méthode d'un module, reste permis).
  [/(?<![.\w])(?:eval|exec|compile|__import__)\s*\(/, 'exécution dynamique'],
  [/https?:\/\//, 'adresse web']
];
for (const f of ['collecteurs/collecte_poste.py', 'collecteurs/analyse_export.py']) {
  const texte = fs.readFileSync(path.join(RACINE, f), 'utf8');
  for (const [motif, nom] of INTERDITS_PY) {
    if (motif.test(texte)) { console.error(`Interdit dans ${f} : ${nom}`); problemes++; }
  }
  // Les seules écritures autorisées : le fichier de sortie choisi par l'utilisateur.
  const ecritures = (texte.match(/open\([^)]*["']w["']/g) || []).length;
  if (ecritures > 1) { console.error(`${f} : plus d'une écriture de fichier`); problemes++; }
}

// Le skill fabriqué ne doit contenir que les fichiers attendus (aucun binaire, aucun exécutable).
const SKILL = path.join(RACINE, 'dist/skill/diagnostic-usages-ia');
if (fs.existsSync(SKILL)) {
  const lister = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lister(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of lister(SKILL)) {
    if (!/\.(md|py|js|json|html|txt)$|LICENSE$/.test(f)) { console.error(`Fichier inattendu dans le skill : ${f}`); problemes++; }
  }
}

const html = fs.readFileSync(path.join(RACINE, 'dist/diagnostic.html'), 'utf8');
if (!/default-src 'none'/.test(html)) { console.error('CSP absente ou trop permissive'); problemes++; }
if (/unsafe-inline|unsafe-eval/.test(html)) { console.error('CSP : unsafe-inline ou unsafe-eval interdit'); problemes++; }

if (problemes) { console.error(`${problemes} problème(s) de sécurité.`); process.exit(1); }
console.log('Contrôle de sécurité : aucun appel réseau, aucun code dynamique, CSP stricte.');
