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
for (const f of ['moteur/detecteurs.js', 'moteur/rapport.js', 'moteur/livrables.js', 'moteur/preuve.js', 'moteur/parc.js', 'moteur/parc-synthese.js']) {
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

// Collecteur macOS (JavaScript pour osascript) : uniquement les classes Foundation de lecture
// listées ci-dessous ; aucun pilotage d'application, aucun shell, aucun réseau.
{
  const f = 'collecteurs/collecte_poste_macos.js';
  const texte = fs.readFileSync(path.join(RACINE, f), 'utf8');
  const PERMISES = new Set(['NSFileManager', 'NSProcessInfo', 'NSString', 'NSUTF8StringEncoding', 'NSUserName', 'NSDictionary']);
  for (const m of texte.matchAll(/\$\.([A-Za-z0-9]+)/g)) {
    if (!PERMISES.has(m[1])) { console.error(`Interdit dans ${f} : classe système non prévue ${m[1]}`); problemes++; }
  }
  const INTERDITS_JXA = [
    [/ObjC\.import\((?!'Foundation'\))/, 'import système autre que Foundation'],
    [/\bApplication\s*\(/, "pilotage d'application"],
    [/doShellScript|NSTask|NSAppleScript/, 'lancement de programme'],
    [/NSURL|CFNetwork|https?:\/\//, 'réseau ou adresse web'],
    ...INTERDITS.slice(5, 7)
  ];
  for (const [motif, nom] of INTERDITS_JXA) {
    if (motif.test(texte)) { console.error(`Interdit dans ${f} : ${nom}`); problemes++; }
  }
  if ((texte.match(/writeToFile/g) || []).length > 1) { console.error(`${f} : plus d'une écriture de fichier`); problemes++; }
}

// Collecteur Windows (PowerShell 5.1) : aucun téléchargement, aucune exécution dynamique,
// aucun lancement de programme, aucun parcours de dossier, aucune suppression.
{
  const f = 'collecteurs/collecte_poste_windows.ps1';
  const texte = fs.readFileSync(path.join(RACINE, f), 'utf8');
  const INTERDITS_PS = [
    [/Invoke-Expression|\biex\b|Invoke-Command|\[scriptblock\]::Create|-EncodedCommand/i, 'exécution dynamique'],
    [/Invoke-WebRequest|Invoke-RestMethod|\biwr\b|\birm\b|Net\.WebClient|DownloadString|DownloadFile|Start-BitsTransfer|Net\.Sockets|HttpClient|https?:\/\//i, 'réseau ou adresse web'],
    [/Start-Process|Start-Job|\[Diagnostics\.Process\]|Add-Type|Reflection\.Assembly/i, 'lancement de programme ou chargement de code'],
    [/Get-ChildItem|(?<![-\w])(?:gci|dir|ls)\b|EnumerateFiles|GetFiles\(/i, 'parcours de dossier'],
    [/Remove-Item|(?<![-\w])(?:rm|del)\b|Set-ItemProperty|New-ItemProperty|Registry|HKLM:|HKCU:|Set-ExecutionPolicy/i, 'modification du système']
  ];
  for (const [motif, nom] of INTERDITS_PS) {
    if (motif.test(texte)) { console.error(`Interdit dans ${f} : ${nom}`); problemes++; }
  }
  if ((texte.match(/WriteAllText|Out-File|Set-Content|Add-Content/g) || []).length > 1) { console.error(`${f} : plus d'une écriture de fichier`); problemes++; }
  if (!fs.readFileSync(path.join(RACINE, f)).subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf]))) {
    console.error(`${f} : encodage UTF-8 avec BOM requis pour Windows PowerShell 5.1`); problemes++;
  }
}

// Lanceurs à double-cliquer : ils ne font que lancer le collecteur posé à côté d'eux, ouvrir la page
// et le dossier. Aucun téléchargement, aucune élévation de droits, aucune fenêtre cachée, aucune suppression.
for (const f of fs.readdirSync(path.join(RACINE, 'lanceurs')).map((x) => 'lanceurs/' + x).concat(['outils/mac/lanceur.applescript'])) {
  const texte = fs.readFileSync(path.join(RACINE, f), 'utf8');
  const INTERDITS_LANCEURS = [
    [/curl|wget|bitsadmin|certutil|Invoke-WebRequest|DownloadString|https?:\/\//i, 'téléchargement ou adresse web'],
    [/\bsudo\b|runas|Start-Process|-Verb/i, 'élévation de droits'],
    [/-WindowStyle|-w\s+hidden|-EncodedCommand|-enc\b|-Command\b/i, 'fenêtre cachée ou commande intégrée'],
    [/(?<![-\w])(?:rm|del|rmdir|rd|erase)\s|xattr|chmod|reg\s+add|schtasks|crontab|launchctl/i, 'suppression ou modification du système'],
    [/\beval\b|\bsource\b|\bexec\b/, 'exécution dynamique']
  ];
  for (const [motif, nom] of INTERDITS_LANCEURS) {
    if (motif.test(texte)) { console.error(`Interdit dans ${f} : ${nom}`); problemes++; }
  }
  const lances = (texte.match(/collecte_poste(?:_macos\.js|_windows\.ps1|\.py)/g) || []);
  if (!lances.length) { console.error(`${f} : ne lance aucun collecteur`); problemes++; }
}

// Le skill fabriqué ne doit contenir que les fichiers attendus (aucun binaire, aucun exécutable).
const SKILL = path.join(RACINE, 'dist/skill/iaai-safe');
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
