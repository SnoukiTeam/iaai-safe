// Fabrique, à partir du référentiel :
//  - dist/skill/iaai-safe/ : le skill (format SKILL.md), autonome ;
//  - dist/prompt-universel-fr.md et -en.md : à coller dans n'importe quel assistant IA.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { compiler } = require('./compiler');
const { valider } = require('./valider');

const RACINE = path.join(__dirname, '..');
const DIST = path.join(RACINE, 'dist');
const NOM = 'iaai-safe';
const SKILL = path.join(DIST, 'skill', NOM);

const ref = compiler();
const erreurs = valider(ref);
if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }
if (!fs.existsSync(path.join(DIST, 'diagnostic.html'))) { console.error('Lancer d\'abord outils/construire.js'); process.exit(1); }

const textes = JSON.parse(fs.readFileSync(path.join(RACINE, 'page', 'textes.json'), 'utf8'));

function questionnaire(langue, seulementCles) {
  const L = (o) => (o ? o[langue] : '');
  const l = [];
  l.push(langue === 'fr' ? '# Questionnaire (cœur universel)' : '# Questionnaire (universal core)', '');
  l.push(langue === 'fr'
    ? `Référentiel ${ref.meta.version}. Utiliser exactement les identifiants et les codes entre crochets. « Non concerné » = réponse de gravité na. Une question sans réponse est laissée de côté.`
    : `Framework ${ref.meta.version}. Use the exact IDs and the codes in brackets. Unanswered questions are left out.`, '');
  ref.meta.familles.forEach((f) => {
    l.push(`## ${L(f.libelle)}${f.multiplicateur > 1 ? ' (×' + f.multiplicateur + ')' : ''}`, '');
    ref.questions.filter((q) => q.famille === f.id && (!seulementCles || q.cle)).forEach((q) => {
      l.push(`### ${q.id} — ${L(q.texte)}`);
      if (q.aide) l.push(`_${L(q.aide)}_`);
      q.reponses.forEach((r) => l.push(`- \`${r.code}\` — ${L(r.texte)} (${r.gravite})`));
      l.push('');
    });
  });
  return l.join('\n');
}

function usagesMd() {
  const l = ['# Uses · Usages', '', 'Each use: one task, one AI tool, some data. Fields:', ''];
  for (const [cle, c] of Object.entries(ref.usages.champs)) {
    let ligne = `- \`${cle}\` — ${c.libelle.en} / ${c.libelle.fr}`;
    if (c.type === 'choix') ligne += ' — ' + Object.entries(c.valeurs).map(([v, lib]) => `\`${v}\` (${lib.en})`).join(', ');
    else if (c.type === 'oui-non') ligne += ' — `true` / `false`';
    else ligne += ' — free text, short';
    l.push(ligne);
  }
  l.push('', 'Data colours / couleurs de données:', '');
  for (const [k, v] of Object.entries(ref.meta.classement_donnees)) l.push(`- **${k}**: ${v.en} / ${v.fr}`);
  l.push('', 'Rules applied to each use:', '');
  ref.usages.regles.forEach((r) => l.push(`- ${r.id} (${r.gravite}): ${r.texte.en}`));
  return l.join('\n') + '\n';
}

function packMd(id) {
  const p = ref.packs[id];
  const l = [`# Pack ${p.libelle.en} / ${p.libelle.fr}`, '', `Maturity: ${ref.packs.index.maturites[ref.packs.index.packs[id].maturite].en}.`, '', p.avertissement.en, '', p.avertissement.fr, ''];
  p.questions.forEach((q) => {
    l.push(`## ${q.id} — ${q.reference}${q.pays ? ' (only: ' + q.pays.join(', ') + ')' : ''}`);
    l.push(`- FR : ${q.texte.fr}`, `- EN : ${q.texte.en}`);
    q.reponses.forEach((r) => l.push(`  - \`${r.code}\` — ${r.texte.fr} / ${r.texte.en} (${r.gravite})`));
    l.push('');
  });
  return l.join('\n');
}

function ecrire(rel, contenu) {
  const f = path.join(SKILL, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, contenu);
}
function copier(src, rel) { ecrire(rel, fs.readFileSync(path.join(RACINE, src))); }

fs.rmSync(SKILL, { recursive: true, force: true });
copier('skill/SKILL.md', 'SKILL.md');
ecrire('references/questionnaire-fr.md', questionnaire('fr'));
ecrire('references/questionnaire-en.md', questionnaire('en'));
ecrire('references/questions-cles-fr.md', questionnaire('fr', true));
ecrire('references/questions-cles-en.md', questionnaire('en', true));
ecrire('references/usages.md', usagesMd());
ecrire('references/pack-ue.md', packMd('ue'));
copier('skill/format-saisie.md', 'references/format-saisie.md');
copier('collecteurs/collecte_poste.py', 'scripts/collecte_poste.py');
copier('collecteurs/analyse_export.py', 'scripts/analyse_export.py');
copier('referentiel/chemins-poste.json', 'scripts/chemins-poste.json');
copier('referentiel/detecteurs.json', 'scripts/detecteurs.json');
copier('moteur/moteur.js', 'scripts/moteur.js');
copier('moteur/rapport.js', 'scripts/rapport.js');
copier('moteur/livrables.js', 'scripts/livrables.js');
copier('moteur/preuve.js', 'scripts/preuve.js');
ecrire('scripts/referentiel.json', JSON.stringify(ref));
ecrire('scripts/textes.json', JSON.stringify(textes));
copier('dist/diagnostic.html', 'assets/diagnostic.html');
copier('SECURITE.md', 'SECURITE.md');
copier('LICENCE.md', 'LICENCE.md');

// Empreintes de chaque fichier du skill.
function lister(d, base = '') {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? lister(path.join(d, e.name), base + e.name + '/') : [base + e.name]);
}
const fichiers = lister(SKILL).filter((f) => f !== 'EMPREINTES.txt').sort();
ecrire('EMPREINTES.txt', fichiers.map((f) =>
  crypto.createHash('sha256').update(fs.readFileSync(path.join(SKILL, f))).digest('hex') + '  ' + f).join('\n') + '\n');

// Prompt universel : pour les assistants qui n'acceptent pas les skills.
function prompt(langue) {
  const fr = langue === 'fr';
  const entete = fr ? [
    '# iaai safe — prompt universel',
    '',
    'Copiez tout ce texte dans votre assistant IA (ChatGPT, Claude, Gemini, Le Chat, Copilot…).',
    '',
    '---',
    '',
    'Tu vas conduire un diagnostic des usages de l\'IA de mon organisation. Règles :',
    '1. Pose-moi les questions ci-dessous, famille par famille, quelques-unes à la fois. J\'ai le droit de répondre « je ne sais pas » : la question est alors laissée de côté.',
    '2. Demande-moi ensuite mes principaux usages de l\'IA (champs plus bas), puis mon pays, ma taille et mon secteur.',
    '3. Ne calcule JAMAIS de score toi-même et n\'en invente pas. À la fin, donne-moi uniquement un bloc JSON au format indiqué, avec les identifiants et codes exacts. Je l\'ouvrirai dans la page hors ligne du diagnostic (bouton « Ouvrir un diagnostic enregistré »), qui calcule le score.',
    '4. Ne me demande jamais de te donner de données personnelles, de clés ou de mots de passe : seulement des réponses aux questions.',
    ''
  ] : [
    '# iaai safe — universal prompt',
    '',
    'Paste all of this text into your AI assistant (ChatGPT, Claude, Gemini, Le Chat, Copilot…).',
    '',
    '---',
    '',
    'You will run a diagnostic of my organisation\'s AI use. Rules:',
    '1. Ask me the questions below, family by family, a few at a time. I may answer "I don\'t know": the question is then left out.',
    '2. Then ask for my main AI uses (fields below), then my country, size and sector.',
    '3. NEVER compute or invent a score. At the end, give me only a JSON block in the format below, with exact IDs and codes. I will open it in the offline diagnostic page ("Open a saved diagnostic"), which computes the score.',
    '4. Never ask me for personal data, keys or passwords: only answers to the questions.',
    ''
  ];
  return [
    ...entete,
    questionnaire(langue),
    usagesMd(),
    fs.readFileSync(path.join(RACINE, 'skill', 'format-saisie.md'), 'utf8')
  ].join('\n');
}
// Dossier téléchargeable « revue-locale » : la page et les scripts côte à côte,
// pour lancer la revue du poste sans agent IA.
const REVUE = path.join(DIST, 'revue-locale');
fs.rmSync(REVUE, { recursive: true, force: true });
fs.mkdirSync(REVUE, { recursive: true });
for (const [src, dst] of [
  ['dist/diagnostic.html', 'diagnostic.html'],
  ['collecteurs/collecte_poste.py', 'collecte_poste.py'],
  ['collecteurs/collecte_poste_macos.js', 'collecte_poste_macos.js'],
  ['collecteurs/collecte_poste_windows.ps1', 'collecte_poste_windows.ps1'],
  ['lanceurs/Lancer la revue - Mac.command', 'Lancer la revue - Mac.command'],
  ['lanceurs/Lancer la revue - Windows.cmd', 'Lancer la revue - Windows.cmd'],
  ['lanceurs/lancer-revue-linux.sh', 'lancer-revue-linux.sh'],
  ['collecteurs/analyse_export.py', 'analyse_export.py'],
  ['referentiel/chemins-poste.json', 'chemins-poste.json'],
  ['referentiel/detecteurs.json', 'detecteurs.json'],
  ['SECURITE.md', 'SECURITE.md'],
  ['LICENCE.md', 'LICENCE.md']
]) {
  fs.copyFileSync(path.join(RACINE, src), path.join(REVUE, dst));
  if (/\.(command|sh)$/.test(dst)) fs.chmodSync(path.join(REVUE, dst), 0o755); // double-clic sur Mac et Linux
}
fs.writeFileSync(path.join(REVUE, 'LISEZMOI.txt'), [
  'REVUE LOCALE DES RISQUES DE L\'IA / LOCAL AI RISK REVIEW',
  '',
  '1. Ouvrez diagnostic.html dans votre navigateur et cliquez sur « Lancer la revue ».',
  '   Open diagnostic.html in your browser and click "Start the review".',
  '',
  '2. Revue de ce poste, rien à installer / Review this computer, nothing to install.',
  '   Double-cliquez sur le lanceur de votre système / Double-click the launcher for your system:',
  '     Mac     : « Lancer la revue - Mac.command »',
  '               (première fois / first time : clic droit › Ouvrir ; si macOS refuse : Réglages Système ›',
  '                Confidentialité et sécurité › « Ouvrir quand même » / System Settings › Privacy & Security › Open Anyway)',
  '     Windows : « Lancer la revue - Windows.cmd »',
  '               (si SmartScreen s\'affiche / if SmartScreen appears : « Informations complémentaires › Exécuter quand même »)',
  '     Linux   : ./lancer-revue-linux.sh',
  '   Le lanceur montre ce qui sera regardé, demande votre accord, puis ouvre directement vos résultats (revue.html).',
  '   The launcher shows what will be looked at, asks for your consent, then opens your results directly (revue.html).',
  '   En ligne de commande / From a terminal: collecte_poste_macos.js (osascript -l JavaScript), collecte_poste_windows.ps1, collecte_poste.py, avec / with --plan ou / or --sortie inventaire.json.',
  '   En ligne de commande, chargez ensuite inventaire.json dans la page / From a terminal, then load inventaire.json in the page.',
  '',
  '3. Conversations IA : chargez l\'export dans la page, ou pour un très gros export :',
  '   AI conversations: load the export in the page, or for a very large export:',
  '     python3 analyse_export.py export.zip --sortie analyse.json',
  '',
  'Rien n\'est envoyé. Nothing is sent. Voir / see SECURITE.md.',
  ''
].join('\n'));
const revueFichiers = fs.readdirSync(REVUE).filter((f) => f !== 'EMPREINTES.txt').sort();
fs.writeFileSync(path.join(REVUE, 'EMPREINTES.txt'), revueFichiers.map((f) =>
  crypto.createHash('sha256').update(fs.readFileSync(path.join(REVUE, f))).digest('hex') + '  ' + f).join('\n') + '\n');

// Dossier « parc » : pour le service informatique (déploiement et synthèse du parc).
const PARC = path.join(DIST, 'parc');
fs.rmSync(PARC, { recursive: true, force: true });
fs.mkdirSync(path.join(PARC, 'collecteur'), { recursive: true });
fs.mkdirSync(path.join(PARC, 'modeles'), { recursive: true });
for (const [src, dst] of [
  ['collecteurs/collecte_poste.py', 'collecteur/collecte_poste.py'],
  ['collecteurs/collecte_poste_macos.js', 'collecteur/collecte_poste_macos.js'],
  ['collecteurs/collecte_poste_windows.ps1', 'collecteur/collecte_poste_windows.ps1'],
  ['lanceurs/Lancer la revue - Mac.command', 'collecteur/Lancer la revue - Mac.command'],
  ['lanceurs/Lancer la revue - Windows.cmd', 'collecteur/Lancer la revue - Windows.cmd'],
  ['lanceurs/lancer-revue-linux.sh', 'collecteur/lancer-revue-linux.sh'],

  ['referentiel/chemins-poste.json', 'collecteur/chemins-poste.json'],
  ['dist/diagnostic.html', 'diagnostic.html'],
  ['moteur/parc.js', 'parc.js'],
  ['moteur/parc-synthese.js', 'parc-synthese.js'],
  ['moteur/rapport.js', 'rapport.js'],
  ['moteur/moteur.js', 'moteur.js'],
  ['moteur/livrables.js', 'livrables.js'],
  ['parc/DEPLOIEMENT.md', 'DEPLOIEMENT.md'],
  ['parc/modeles/note-information-salaries.md', 'modeles/note-information-salaries.md'],
  ['parc/modeles/consultation-cse-parc.md', 'modeles/consultation-cse-parc.md'],
  ['parc/modeles/organisation.json', 'modeles/organisation.json'],
  ['SECURITE.md', 'SECURITE.md'],
  ['LICENCE.md', 'LICENCE.md']
]) {
  fs.copyFileSync(path.join(RACINE, src), path.join(PARC, dst));
  if (/\.(command|sh)$/.test(dst)) fs.chmodSync(path.join(PARC, dst), 0o755);
}
fs.writeFileSync(path.join(PARC, 'referentiel.json'), JSON.stringify(ref));
fs.writeFileSync(path.join(PARC, 'textes.json'), JSON.stringify(textes));
const listerParc = (d, base = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listerParc(path.join(d, e.name), base + e.name + '/') : [base + e.name]));
const fichiersParc = listerParc(PARC).filter((f) => f !== 'EMPREINTES.txt').sort();
fs.writeFileSync(path.join(PARC, 'EMPREINTES.txt'), fichiersParc.map((f) =>
  crypto.createHash('sha256').update(fs.readFileSync(path.join(PARC, f))).digest('hex') + '  ' + f).join('\n') + '\n');

fs.writeFileSync(path.join(DIST, 'prompt-universel-fr.md'), prompt('fr'));
fs.writeFileSync(path.join(DIST, 'prompt-universel-en.md'), prompt('en'));

console.log(`Skill fabriqué : dist/skill/${NOM}/ (${fichiers.length} fichiers)`);
console.log('Prompts universels : dist/prompt-universel-fr.md, dist/prompt-universel-en.md');
