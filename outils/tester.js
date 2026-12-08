// Tests du moteur : banc d'essai, déterminisme, robustesse.
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const Moteur = require('../moteur/moteur');
const { compiler } = require('./compiler');
const { valider } = require('./valider');

const ref = compiler();
const erreursRef = valider(ref);
if (erreursRef.length) { console.error(erreursRef.join('\n')); process.exit(1); }

const banc = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'banc', 'entreprises.json'), 'utf8'));

function reponsesDeBase(base) {
  const r = {};
  if (base === 'sans-base') return r;
  for (const q of ref.questions) {
    const vert = q.reponses.find((x) => x.gravite === 'vert');
    const pire = q.reponses.find((x) => x.gravite === 'rouge') || q.reponses.find((x) => x.gravite === 'orange');
    r[q.id] = (base === 'mauvaises-pratiques' ? pire : vert).code;
  }
  return r;
}

function saisieDe(e) {
  return {
    profil: e.profil,
    reponses: Object.assign(reponsesDeBase(e.base), e.reponses),
    usages: e.usages,
    packReponses: e.packReponses || {}
  };
}

let echecs = 0;
let reussis = 0;
function test(nom, fn) {
  try { fn(); reussis++; console.log('  ok   ' + nom); }
  catch (err) { echecs++; console.log('  ÉCHEC ' + nom + '\n        ' + err.message); }
}

console.log('Banc d\'essai');
for (const e of banc.entreprises) {
  const r = Moteur.evaluer(ref, saisieDe(e));
  const a = e.attendu;
  const rouges = r.constats.filter((c) => c.gravite === 'rouge');
  const idsRouges = rouges.map((c) => c.id);
  const idsOranges = r.constats.filter((c) => c.gravite === 'orange').map((c) => c.id);
  test(`${e.id} (score ${r.score}, ${r.niveau})`, () => {
    assert.deepStrictEqual(r.erreurs, [], 'erreurs de saisie');
    if (a.score_min !== undefined) assert.ok(r.score >= a.score_min, `score ${r.score} < ${a.score_min}`);
    if (a.score_max !== undefined) assert.ok(r.score <= a.score_max, `score ${r.score} > ${a.score_max}`);
    if (a.niveau) assert.strictEqual(r.niveau, a.niveau);
    for (const id of a.rouges_inclus || []) assert.ok(idsRouges.includes(id), `rouge attendu absent : ${id}`);
    for (const id of a.oranges_inclus || []) assert.ok(idsOranges.includes(id), `orange attendu absent : ${id}`);
    if (a.aucun_rouge) assert.deepStrictEqual(idsRouges, [], 'aucun rouge attendu');
    for (const f of a.rouges_exclus_familles || []) assert.ok(!rouges.some((c) => c.famille === f), `rouge inattendu en ${f}`);
    for (const [u, d] of Object.entries(a.decisions || {})) {
      const m = r.molecules.find((x) => x.id === u);
      assert.ok(m, `usage absent : ${u}`);
      assert.strictEqual(m.decision, d, `décision pour ${u}`);
    }
    if (a.pack) assert.strictEqual(r.pack.id, a.pack);
    if (a.a_venir !== undefined) assert.strictEqual(r.pack.aVenir, a.a_venir);
    if (a.plafonds) assert.deepStrictEqual(r.plafondsAppliques, a.plafonds);
    const oblig = r.pack.obligations.map((o) => o.id);
    for (const id of a.obligations_incluses || []) assert.ok(oblig.includes(id), `obligation absente : ${id}`);
    for (const id of a.obligations_exclues || []) assert.ok(!oblig.includes(id), `obligation inattendue : ${id}`);
    const sem1 = r.plan.filter((p) => p.semaine === 1).map((p) => p.action);
    for (const act of a.premiere_semaine_inclut || []) assert.ok(sem1.includes(act), `semaine 1 sans ${act}`);
    if (a.premiere_action) assert.strictEqual(r.actionsPrioritaires[0], a.premiere_action);
    if (a.couverture_max !== undefined) assert.ok(r.couverture.repondues <= a.couverture_max);
  });
}

console.log('Propriétés du moteur');
test('déterminisme : deux calculs identiques', () => {
  for (const e of banc.entreprises) {
    assert.strictEqual(JSON.stringify(Moteur.evaluer(ref, saisieDe(e))), JSON.stringify(Moteur.evaluer(ref, saisieDe(e))));
  }
});
test('déterminisme : l\'ordre des réponses ne change rien', () => {
  for (const e of banc.entreprises) {
    const s = saisieDe(e);
    const inverse = Object.fromEntries(Object.entries(s.reponses).reverse());
    assert.strictEqual(JSON.stringify(Moteur.evaluer(ref, s)), JSON.stringify(Moteur.evaluer(ref, Object.assign({}, s, { reponses: inverse }))));
  }
});
test('tout vert sans usage donne 100', () => {
  const r = Moteur.evaluer(ref, { profil: { pays: 'FR' }, reponses: reponsesDeBase('bonnes-pratiques') });
  assert.strictEqual(r.score, 100);
  assert.strictEqual(r.niveau, 'solide');
});
test('aucune réponse donne un score nul (null), pas 0', () => {
  const r = Moteur.evaluer(ref, {});
  assert.strictEqual(r.score, null);
  assert.strictEqual(r.couverture.repondues, 0);
});
test('une réponse inconnue est signalée, pas inventée', () => {
  const r = Moteur.evaluer(ref, { reponses: { 'FUITE-01': 'peut-etre' } });
  assert.strictEqual(r.erreurs.length, 1);
  assert.strictEqual(r.couverture.repondues, 1);
});
test('un rouge en fuite plafonne à 49 même si tout le reste est vert', () => {
  const rep = reponsesDeBase('bonnes-pratiques');
  rep['FUITE-06'] = 'sans-regle';
  rep['FUITE-12'] = 'non';
  const r = Moteur.evaluer(ref, { reponses: rep });
  assert.ok(r.scoreBrut > 49);
  assert.strictEqual(r.score, 49);
});
test('un usage incomplet est traité avec prudence (offre inconnue = externe)', () => {
  const r = Moteur.evaluer(ref, { usages: [{ id: 'x', donnees: 'rouge' }] });
  assert.ok(r.constats.some((c) => c.id === 'U-ROUGE-HORS-LOCAL@x' && c.gravite === 'rouge'));
});
test('pays en minuscules reconnu', () => {
  assert.strictEqual(Moteur.evaluer(ref, { profil: { pays: 'fr' } }).pack.id, 'ue');
});

console.log('Revue automatique');
const INVENTAIRE = {
  format: 'inventaire-poste/1', systeme: 'macos',
  applications: [{ id: 'chatgpt', nom: 'ChatGPT', grand_public: true, modele_local: false }],
  commandes: [{ id: 'claude-code', nom: 'Claude Code', modele_local: false }],
  configurations: [{
    id: 'claude-desktop', outil: 'Claude Desktop', nb_serveurs: 3, nb_distants: 1, trois_elements: true,
    serveurs: [
      { nom: 'fichiers', type: 'local', commande: 'npx', categories: ['donnees-privees'], lanceur: true, version_epinglee: false, variables: [], entetes: [] },
      { nom: 'notion', type: 'local', commande: 'npx', categories: ['donnees-privees'], lanceur: true, version_epinglee: true, variables: ['NOTION_TOKEN'], entetes: [] },
      { nom: 'recherche', type: 'distant', commande: null, categories: ['contenu-externe', 'sortie'], lanceur: false, version_epinglee: null, variables: [], entetes: ['Authorization'] }
    ]
  }],
  variables_cles: ['OPENAI_API_KEY']
};
const ANALYSE = { format: 'analyse-export/1', conversations: 40, conversations_avec_donnees: 12, mots_recherches: false, groupes: { personnel: 9, sensible: 3 }, categories: {} };
test('revue seule, sans aucune question : des constats et un score', () => {
  const r = Moteur.evaluer(ref, { inventaire: INVENTAIRE, analyseExport: ANALYSE });
  const ids = r.constats.map((c) => c.id + ':' + c.gravite);
  for (const attendu of ['AUTO-SECRETS-CONFIG:rouge', 'AUTO-TROIS-ELEMENTS:rouge', 'AUTO-NON-EPINGLES:orange', 'AUTO-SERVEURS-DISTANTS:orange',
    'AUTO-CLES-ENVIRONNEMENT:orange', 'AUTO-APPS-GRAND-PUBLIC:orange', 'AUTO-MODELE-LOCAL:orange', 'AUTO-EXPORT-PERSONNEL:rouge', 'AUTO-EXPORT-SENSIBLE:rouge']) {
    assert.ok(ids.includes(attendu), 'absent : ' + attendu);
  }
  assert.ok(!ids.some((x) => x.startsWith('AUTO-EXPORT-CLIENTS')), 'clients non recherchés : contrôle non applicable');
  assert.strictEqual(r.couverture.repondues, 0);
  assert.ok(r.score !== null && r.score <= 49);
  assert.strictEqual(r.automatique.faits.nb_serveurs_secrets, 2);
  assert.strictEqual(r.actionsPrioritaires.length, 3);
});
test('chaque constat automatique dit où et quoi', () => {
  const inv = JSON.parse(JSON.stringify(INVENTAIRE));
  inv.configurations[0].fichier = '~/Library/Application Support/Claude/claude_desktop_config.json';
  inv.configurations[0].serveurs[0].paquet = '@modelcontextprotocol/server-filesystem';
  inv.configurations[0].serveurs[2].hote = 'mcp.exemple.com';
  const ana = Object.assign({}, ANALYSE, { source: 'chatgpt', details: [
    { id: '6650a1b2-0000-4000-8000-000000000002', titre: 'Clé du projet', date: '2024-01-01', categories: ['cle-api'], groupes: ['secret'], types_cles: ['GitHub (ghp_…)'] }] });
  ana.groupes = Object.assign({}, ana.groupes, { secret: 1 });
  const r = Moteur.evaluer(ref, { inventaire: inv, analyseExport: ana });
  const d = (id) => r.constats.find((c) => c.id === id).details;
  const sec = d('AUTO-SECRETS-CONFIG');
  assert.strictEqual(sec.length, 2);
  assert.strictEqual(sec[0].fichier, '~/Library/Application Support/Claude/claude_desktop_config.json');
  assert.deepStrictEqual(sec.find((x) => x.serveur === 'notion').variables, ['NOTION_TOKEN']);
  assert.strictEqual(sec.find((x) => x.serveur === 'notion').ou[0].ou.fr, 'Notion › My integrations');
  assert.strictEqual(d('AUTO-NON-EPINGLES')[0].proposition, '@modelcontextprotocol/server-filesystem@<version>');
  assert.strictEqual(d('AUTO-SERVEURS-DISTANTS')[0].hote, 'mcp.exemple.com');
  assert.strictEqual(d('AUTO-TROIS-ELEMENTS')[0].roles.length, 3);
  assert.strictEqual(d('AUTO-CLES-ENVIRONNEMENT')[0].ou.fr, 'platform.openai.com › API keys');
  const conv = d('AUTO-EXPORT-SECRETS')[0];
  assert.strictEqual(conv.titre, 'Clé du projet');
  assert.ok(conv.ou[0].ou.fr.startsWith('GitHub'));
});
test('poste propre : contrôles verts, score élevé', () => {
  const propre = { format: 'inventaire-poste/1', applications: [{ id: 'ollama', nom: 'Ollama', modele_local: true }], commandes: [],
    configurations: [{ id: 'cursor', outil: 'Cursor', trois_elements: false, serveurs: [{ nom: 'docs', type: 'local', commande: 'npx', categories: [], lanceur: true, version_epinglee: true, variables: [], entetes: [] }] }],
    variables_cles: [] };
  const r = Moteur.evaluer(ref, { inventaire: propre });
  assert.deepStrictEqual(r.constats, []);
  assert.strictEqual(r.score, 100);
  assert.strictEqual(r.niveau, 'partiel'); // le poste seul ne couvre pas assez de familles
});
test('peu de familles évaluées : résultat partiel, jamais « Solide »', () => {
  const propre = { format: 'inventaire-poste/1', applications: [{ id: 'ollama', nom: 'Ollama', modele_local: true }], commandes: [], configurations: [], variables_cles: [] };
  const r = Moteur.evaluer(ref, { inventaire: propre });
  assert.strictEqual(r.score, 100);
  assert.strictEqual(r.partiel, true);
  assert.strictEqual(r.niveau, 'partiel');
  assert.ok(r.couverture.famillesNonEvaluees.includes('donnees'));
});
test('couverture suffisante : niveau attribué', () => {
  const r = Moteur.evaluer(ref, { reponses: reponsesDeBase('bonnes-pratiques') });
  assert.strictEqual(r.partiel, false);
  assert.strictEqual(r.niveau, 'solide');
});
test('France déduite du poste et obligations RGPD déclenchées par les preuves', () => {
  const inv = Object.assign({}, INVENTAIRE, { region_systeme: 'FR' });
  const r = Moteur.evaluer(ref, { inventaire: inv, analyseExport: ANALYSE });
  assert.strictEqual(r.profil.pays, 'FR');
  assert.strictEqual(r.profil.paysDeduit, true);
  assert.strictEqual(r.pack.id, 'ue');
  const dec = r.pack.obligations.filter((o) => o.declenchee).map((o) => o.id);
  for (const id of ['UE-01', 'UE-02', 'UE-03', 'UE-04', 'UE-05', 'UE-07', 'UE-08']) assert.ok(dec.includes(id), 'non déclenchée : ' + id);
  assert.ok(!dec.includes('UE-10'), 'clients non recherchés');
  assert.ok(r.pack.obligations.some((o) => o.id === 'UE-FR-01'), 'CSE listé pour la France');
  assert.strictEqual(r.pack.obligations[0].declenchee, true, 'déclenchées en premier');
});
test('pays indiqué par l\'utilisateur prioritaire sur le poste', () => {
  const inv = Object.assign({}, INVENTAIRE, { region_systeme: 'FR' });
  const r = Moteur.evaluer(ref, { profil: { pays: 'CA' }, inventaire: inv });
  assert.strictEqual(r.profil.pays, 'CA');
  assert.strictEqual(r.profil.paysDeduit, false);
});
test('tableau des accès : portée des fichiers, commandes, validation', () => {
  const inv = {
    format: 'inventaire-poste/1',
    applications: [{ id: 'chatgpt', nom: 'ChatGPT', grand_public: true }, { id: 'ollama', nom: 'Ollama', modele_local: true }],
    commandes: [{ id: 'claude-code', nom: 'Claude Code' }],
    configurations: [{ id: 'claude-desktop', outil: 'Claude Desktop', fichier: '~/Library/Application Support/Claude/claude_desktop_config.json', trois_elements: false, serveurs: [
      { nom: 'filesystem', type: 'local', categories: ['donnees-privees'], portee_fichiers: 'dossier-personnel', chemins_autorises: ['~'], variables: [], entetes: [] },
      { nom: 'gmail', type: 'local', categories: ['donnees-privees', 'contenu-externe', 'sortie'], variables: [], entetes: [] }] }],
    reglages_agents: [{ id: 'claude-code-reglages', outil: 'Claude Code', fichier: '~/.claude/settings.json', mode: 'bypassPermissions', commandes_sans_validation: false }],
    variables_cles: []
  };
  const r = Moteur.evaluer(ref, { inventaire: inv });
  const t = Object.fromEntries(r.automatique.acces.map((l) => [l.outil, l]));
  assert.strictEqual(t['ChatGPT'].fichiers, 'ce-que-vous-donnez');
  assert.strictEqual(t['Ollama'].type, 'modele-local');
  assert.strictEqual(t['Claude Desktop'].fichiers, 'dossier-personnel');
  assert.deepStrictEqual(t['Claude Desktop'].donnees, ['gmail']);
  assert.ok(t['Claude Desktop'].envoi && t['Claude Desktop'].exterieur);
  assert.strictEqual(t['Claude Code'].validation, 'jamais');
  assert.strictEqual(t['Claude Code'].fichiers, 'disque');
  const ids = r.constats.map((c) => c.id);
  assert.ok(ids.includes('AUTO-ACCES-TOTAL') && ids.includes('AUTO-SANS-VALIDATION'));
  const apps = r.constats.find((c) => c.id === 'AUTO-APPS-GRAND-PUBLIC');
  assert.strictEqual(r.automatique.faits.noms_apps_grand_public, 'ChatGPT');
  assert.ok(apps);
  const total = r.constats.find((c) => c.id === 'AUTO-ACCES-TOTAL').details;
  assert.deepStrictEqual(total.map((x) => x.outil).sort(), ['Claude Code', 'Claude Desktop']);
  // Avec l'application Claude installée, sa configuration rejoint la même ligne.
  const inv2 = JSON.parse(JSON.stringify(inv));
  inv2.applications.push({ id: 'claude', nom: 'Claude', grand_public: true });
  inv2.configurations[0].application = 'claude';
  const noms = Moteur.evaluer(ref, { inventaire: inv2 }).automatique.acces.map((l) => l.outil);
  assert.ok(noms.includes('Claude') && !noms.includes('Claude Desktop'));
  const r2 = Moteur.evaluer(ref, { inventaire: inv2 });
  assert.strictEqual(r2.automatique.faits.nb_outils_ia, r2.automatique.acces.length, 'le décompte suit le tableau');
});
test('carte des dangers, périmètre, fiches par outil, indicateurs et rôles', () => {
  const inv = Object.assign({}, INVENTAIRE, { systeme: 'macos', elements_regardes: ['application:chatgpt', 'commande:claude-code', 'configuration:claude-desktop'] });
  const r = Moteur.evaluer(ref, { inventaire: inv });
  const carte = Object.fromEntries(r.carte.map((c) => [c.id, c.etat]));
  assert.strictEqual(carte['fuite'], 'rouge');
  assert.strictEqual(carte['tout-en-acces'], 'rouge');
  assert.strictEqual(carte['rgpd'], 'non-evalue', 'sans export ni réponses, le RGPD n\'est pas évalué');
  assert.strictEqual(carte['cout-par-appel'], 'non-evalue');
  assert.strictEqual(r.carte.length, ref.carte.dangers.length);
  assert.ok(r.perimetre.nonVerifie.includes('export'));
  assert.ok(r.perimetre.nonVerifie.includes('macos-tcc'));
  assert.strictEqual(r.perimetre.verifie.applications, 1);
  const mol = r.automatique.molecules.find((m) => m.outil === 'Claude Desktop');
  assert.strictEqual(mol.decision, 'arreter', 'trois éléments : arrêter');
  assert.strictEqual(mol.conditions.outils, 'non');
  assert.strictEqual(mol.pret, false);
  assert.strictEqual(r.pilotage.indicateurs.length, 4);
  assert.strictEqual(r.pilotage.roles.length, 4);
  const avec = Moteur.evaluer(ref, { inventaire: inv, analyseExport: ANALYSE, reponses: { 'BUDGET-02': 'oui', 'GOUV-01': 'oui' } });
  assert.ok(!avec.perimetre.nonVerifie.includes('export'));
  assert.strictEqual(avec.pilotage.indicateurs.find((x) => x.id === 'cout-resultat').etat, 'mesure');
  assert.strictEqual(avec.pilotage.roles.find((x) => x.id === 'controle').etat, 'designe');
  assert.strictEqual(Object.fromEntries(avec.carte.map((c) => [c.id, c.etat]))['rgpd'], 'rouge');
});
test('dossier RGPD : 7 parties, pré-rempli, CSE seulement en France', () => {
  const Livrables = require('../moteur/livrables');
  const TX = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'page', 'textes.json'), 'utf8'));
  const inv = Object.assign({}, INVENTAIRE, { nom_poste: 'poste-test', region_systeme: 'FR' });
  inv.configurations = inv.configurations.map((c) => Object.assign({}, c, { serveurs: c.serveurs.map((s) => Object.assign({}, s, { hote: s.type === 'distant' ? 'mcp.exemple.com' : null })) }));
  const saisie = { inventaire: inv, analyseExport: ANALYSE, reponses: { 'DONNEES-04': 'certains' } };
  const r = Moteur.evaluer(ref, saisie);
  const md = Livrables.dossierRgpd(ref, r, saisie, 'fr', '30 novembre 2026', TX.fr);
  for (const n of [1, 2, 3, 4, 5, 6, 7]) assert.ok(md.includes('## ' + n + '. '), 'partie ' + n + ' absente');
  assert.ok(md.includes('Usage de l\'IA : ChatGPT'), 'fiche de registre par outil');
  assert.ok(md.includes('| OpenAI | ChatGPT | États-Unis | à obtenir ou vérifier |'), 'contrat à obtenir');
  assert.ok(md.includes('serveur d\'outil distant : mcp.exemple.com'));
  assert.ok(md.includes('des données sensibles ont été trouvées'), 'analyse d\'impact déclenchée');
  assert.ok(md.includes('la CNIL'), 'autorité française');
  assert.ok(md.includes('Licence Snouki 1.0'));
  const us = Moteur.evaluer(ref, Object.assign({}, saisie, { profil: { pays: 'US' } }));
  const mdUs = Livrables.dossierRgpd(ref, us, Object.assign({}, saisie, { profil: { pays: 'US' } }), 'en', 'today', TX.en);
  assert.ok(!mdUs.includes('## 5. '), 'pas de note CSE hors de France');
  assert.ok(mdUs.includes('# GDPR file'));
});
test('synthèse direction : une page, aucune donnée sensible', () => {
  const Livrables = require('../moteur/livrables');
  const TX = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'page', 'textes.json'), 'utf8'));
  const inv = JSON.parse(JSON.stringify(INVENTAIRE));
  inv.nom_poste = 'MacBook-de-Jean-Dupont';
  inv.configurations[0].fichier = '~/Library/Application Support/Claude/claude_desktop_config.json';
  inv.configurations[0].serveurs[0].chemins_autorises = ['~/Clients/Durand'];
  const ana = Object.assign({}, ANALYSE, { source: 'chatgpt', details: [{ id: '6650a1b2-0000-4000-8000-000000000002', titre: 'Licenciement de Paul', date: '2024-01-01', categories: ['rh'], groupes: ['sensible'], types_cles: [] }] });
  const saisie = { profil: { pays: 'FR' }, inventaire: inv, analyseExport: ana };
  const r = Moteur.evaluer(ref, saisie);
  const md = Livrables.syntheseDirection(ref, r, saisie, 'fr', '30 novembre 2026', '30 décembre 2026', TX.fr);
  for (const interdit of ['Jean-Dupont', 'claude_desktop_config', 'Durand', 'Licenciement', 'fichiers', 'notion', 'NOTION_TOKEN', 'chatgpt.com']) {
    assert.ok(!md.includes(interdit), 'donnée sensible dans la synthèse : ' + interdit);
  }
  assert.ok(md.includes('## Décisions demandées à la direction'));
  assert.ok(md.includes('Corriger') || md.includes('corriger'), 'dangers rouges : décision de correction');
  assert.ok(md.includes('35 M€') || md.includes('20 M€') || md.includes('10 M€'), 'sanction maximale indiquée');
  assert.ok(md.split('\n').length < 70, 'tient sur une page');
});
test('avant / après : dangers corrigés, nouveaux, carte et décisions', () => {
  const avant = Moteur.evaluer(ref, { inventaire: INVENTAIRE, analyseExport: ANALYSE });
  const propre = JSON.parse(JSON.stringify(INVENTAIRE));
  propre.configurations[0].trois_elements = false;
  propre.configurations[0].serveurs = propre.configurations[0].serveurs.map((s) => Object.assign({}, s, { variables: [], entetes: [], version_epinglee: s.lanceur ? true : null }));
  propre.variables_cles = [];
  const apres = Moteur.evaluer(ref, { inventaire: propre, analyseExport: ANALYSE, reponses: { 'BUDGET-02': 'non' } });
  const c = Moteur.comparer(avant, apres);
  for (const id of ['AUTO-SECRETS-CONFIG', 'AUTO-TROIS-ELEMENTS', 'AUTO-NON-EPINGLES', 'AUTO-CLES-ENVIRONNEMENT']) assert.ok(c.corriges.includes(id), 'corrigé absent : ' + id);
  assert.ok(c.nouveaux.includes('BUDGET-02'), 'nouveau constat absent');
  assert.ok(c.persistants.includes('AUTO-EXPORT-PERSONNEL'));
  assert.ok(c.ecart > 0, 'le score progresse');
  assert.strictEqual(c.carte.find((x) => x.id === 'tout-en-acces').sens, 'mieux');
  assert.strictEqual(c.carte.find((x) => x.id === 'cout-par-appel').sens, 'evalue');
  assert.deepStrictEqual(c.decisions.map((d) => d.outil), ['Claude Desktop']);
  assert.strictEqual(Moteur.comparer(null, apres), null);
});
test('smartphone : constats, plateforme, carte et périmètre', () => {
  const r0 = Moteur.evaluer(ref, { reponses: { 'FUITE-01': 'oui-appliquee' } });
  assert.ok(r0.perimetre.nonVerifie.includes('smartphone'));
  const r = Moteur.evaluer(ref, { reponses: { 'FUITE-01': 'oui-appliquee' }, mobile: { plateforme: 'ios', reponses: { 'MOB-CLAVIER': 'acces-complet', 'MOB-ACCESSIBILITE': 'oui', 'MOB-ENREGISTREMENT': 'oui' } } });
  const ids = r.constats.map((c) => c.id + ':' + c.gravite);
  assert.ok(ids.includes('MOB-CLAVIER:rouge') && ids.includes('MOB-ENREGISTREMENT:rouge'));
  assert.ok(!ids.some((x) => x.startsWith('MOB-ACCESSIBILITE')), 'accessibilité : Android seulement');
  assert.ok(!r.perimetre.nonVerifie.includes('smartphone'));
  assert.strictEqual(Object.fromEntries(r.carte.map((c) => [c.id, c.etat]))['rgpd'], 'rouge');
  assert.strictEqual(r.mobile.plateforme, 'ios');
  assert.ok(r.score <= 49, 'un rouge mobile en fuite plafonne aussi');
  const { rapportMarkdown } = require('../moteur/rapport');
  const TX = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'page', 'textes.json'), 'utf8'));
  const md = rapportMarkdown(ref, TX, r, {}, 'fr', true);
  assert.ok(md.includes('Vu sur le smartphone'), 'les constats du smartphone s\'affichent dans le rapport');
});
test('dossier de preuves : non évaluée, déclarée, prouvée', () => {
  const h = 'a'.repeat(64);
  const r = Moteur.evaluer(ref, { profil: { pays: 'FR' }, reponses: { 'FUITE-01': 'oui-appliquee', 'GOUV-03': 'oui' }, packReponses: { 'UE-02': 'oui' },
    preuves: { 'GOUV-03': [{ nom: 'charte-ia.pdf', taille: 1200, sha256: h, date: '2026-11-30' }], 'UE-02': [{ nom: 'dpa.pdf', sha256: h }], 'FUITE-05': [{ nom: 'faux', sha256: 'pas-une-empreinte' }] } });
  const e = Object.fromEntries(r.preuves.exigences.map((x) => [x.id, x.statut]));
  assert.strictEqual(e['GOUV-03'], 'prouvee');
  assert.strictEqual(e['UE-02'], 'prouvee');
  assert.strictEqual(e['FUITE-01'], 'declaree');
  assert.strictEqual(e['FUITE-05'], 'non-evaluee', 'une empreinte invalide ne compte pas');
  assert.strictEqual(r.preuves.compte.prouvee, 2);
  assert.strictEqual(r.preuves.total, 36 + r.pack.obligations.length);
});
test('preuve.js : empreinte notée, vérification, dossier pour l\'auditeur', () => {
  const os = require('os');
  const { execFileSync } = require('child_process');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'preuve-'));
  const saisieF = path.join(d, 'saisie.json');
  const doc = path.join(d, 'charte.txt');
  fs.writeFileSync(saisieF, JSON.stringify({ format: 'diagnostic-ia/1', saisie: { profil: { pays: 'FR' }, reponses: { 'GOUV-03': 'oui' } } }));
  fs.writeFileSync(doc, 'Charte d\'usage de l\'IA');
  const script = path.join(__dirname, '..', 'moteur', 'preuve.js');
  execFileSync('node', [script, saisieF, 'GOUV-03', doc]);
  const s2 = JSON.parse(fs.readFileSync(saisieF, 'utf8')).saisie;
  assert.strictEqual(s2.preuves['GOUV-03'][0].sha256, require('crypto').createHash('sha256').update(fs.readFileSync(doc)).digest('hex'));
  assert.ok(!JSON.stringify(s2).includes('Charte d'), 'le contenu du fichier n\'est jamais copié');
  execFileSync('node', [script, saisieF, '--verifier', 'GOUV-03', doc]);
  fs.writeFileSync(doc, 'modifié');
  assert.throws(() => execFileSync('node', [script, saisieF, '--verifier', 'GOUV-03', doc], { stdio: 'pipe' }), 'un fichier modifié est détecté');
  const Livrables = require('../moteur/livrables');
  const TX = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'page', 'textes.json'), 'utf8'));
  const r = Moteur.evaluer(ref, s2);
  const md = Livrables.dossierPreuves(ref, r, s2, 'fr', '30 novembre 2026', TX.fr);
  assert.ok(md.includes('| **GOUV-03**') && md.includes('Prouvée') && md.includes('charte.txt'));
  assert.ok(md.includes('ISO/IEC 42001'), 'correspondances affichées');
  fs.rmSync(d, { recursive: true, force: true });
});
test('IA du navigateur : déclarées, comptées dans le tableau des accès, alerte si compte personnel', () => {
  const sans = Moteur.evaluer(ref, { profil: { pays: 'FR' } });
  assert.ok(!sans.constats.some((c) => c.id === 'AUTO-IA-WEB-PERSO'), 'non applicable tant que rien n\'est déclaré');
  const aucune = Moteur.evaluer(ref, { profil: { pays: 'FR' }, iaWeb: [] });
  assert.ok(!aucune.constats.some((c) => c.id === 'AUTO-IA-WEB-PERSO' && c.gravite !== 'vert'));
  const r = Moteur.evaluer(ref, { profil: { pays: 'FR' }, iaWeb: [{ id: 'chatgpt', compte: 'perso-gratuit' }, { id: 'claude', compte: 'pro' }, { id: 'inconnue' }, { id: 'chatgpt', compte: 'pro' }] });
  const c = r.constats.find((x) => x.id === 'AUTO-IA-WEB-PERSO');
  assert.strictEqual(c.gravite, 'orange');
  assert.deepStrictEqual(c.details.map((d) => d.application), ['ChatGPT'], 'Claude en compte pro ne déclenche rien ; doublon et service inconnu ignorés');
  const web = r.automatique.acces.filter((l) => l.type === 'web').map((l) => l.outil);
  assert.deepStrictEqual(web, ['ChatGPT', 'Claude']);
  // Une application installée et utilisée aussi dans le navigateur reste une seule ligne.
  const inv = { format: 'inventaire-poste/1', systeme: 'macos', applications: [{ id: 'chatgpt', nom: 'ChatGPT', grand_public: true }], commandes: [], configurations: [], reglages_agents: [], variables_cles: [] };
  const r2 = Moteur.evaluer(ref, { profil: { pays: 'FR' }, inventaire: inv, iaWeb: [{ id: 'chatgpt', compte: 'perso-payant' }] });
  assert.strictEqual(r2.automatique.acces.filter((l) => l.outil === 'ChatGPT').length, 1);
});
test('parc : postes jugés sur eux-mêmes, organisation à part, pseudonymisation, évolution', () => {
  const Parc = require('../moteur/parc');
  const TX = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'page', 'textes.json'), 'utf8'));
  const base = (id, o) => Object.assign({ format: 'inventaire-poste/1', id_poste: id, mode: 'parc', systeme: 'macos', nom_poste: null,
    applications: [{ id: 'chatgpt', nom: 'ChatGPT', grand_public: true }], commandes: [], configurations: [], reglages_agents: [], variables_cles: [] }, o);
  const risque = base('P-b2', { configurations: [{ id: 'claude-desktop', outil: 'Claude Desktop', fichier: '~/Library/x.json', trois_elements: true, serveurs: [
    { nom: 'filesystem', type: 'local', categories: ['donnees-privees'], lanceur: true, version_epinglee: false, portee_fichiers: 'dossier-personnel', chemins_autorises: ['~/Clients/Durand'], variables: ['GITHUB_TOKEN'], entetes: [] },
    { nom: 'gmail', type: 'local', categories: ['contenu-externe', 'donnees-privees', 'sortie'], variables: [], entetes: [] }] }] });
  const invs = [base('P-a1'), risque, base('P-c3', { applications: [{ id: 'ollama', nom: 'Ollama', modele_local: true }] })];
  const org = { profil: { pays: 'FR' }, reponses: { 'FUITE-01': 'non' } };
  const s = Parc.syntheseParc(Moteur, ref, invs, org);
  assert.strictEqual(s.postes, 3);
  assert.strictEqual(s.postesSansRouge, 2, 'la réponse de l\'organisation ne met pas tous les postes en danger');
  assert.strictEqual(s.prioritaires[0].id, 'P-b2');
  assert.strictEqual(s.dangers.find((d) => d.id === 'AUTO-ACCES-TOTAL').postes, 1);
  assert.strictEqual(s.outils.find((o) => o.outil === 'ChatGPT').postes, 2);
  assert.strictEqual(s.carte.find((c) => c.id === 'fuite').etatOrganisation, 'rouge');
  assert.ok(s.organisation.constats.some((c) => c.id === 'FUITE-01'));
  const md = Parc.rapportParc(ref, TX, s, 'fr', null, '30 novembre 2026');
  for (const interdit of ['Durand', 'Library', 'GITHUB_TOKEN', 'gmail', 'filesystem']) assert.ok(!md.includes(interdit), 'donnée sensible dans le rapport de parc : ' + interdit);
  const dir = Parc.directionParc(ref, TX, s, 'fr', '30 novembre 2026');
  assert.ok(!dir.includes('P-b2'), 'aucun poste nommé dans la synthèse direction');
  const corrige = Parc.syntheseParc(Moteur, ref, [base('P-a1'), base('P-b2'), base('P-c3')], org);
  const ev = Parc.comparerParc(s, corrige);
  assert.strictEqual(ev.sansRougeApres, 3);
  assert.ok(ev.dangers.some((d) => d.id === 'AUTO-ACCES-TOTAL' && d.avant === 1 && d.apres === 0));
});
test('parc : regroupement par service, petits services regroupés, aucun service sous le seuil détaillé', () => {
  const Parc = require('../moteur/parc');
  const TX = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'page', 'textes.json'), 'utf8'));
  const inv = (id, service, o) => Object.assign({ format: 'inventaire-poste/1', id_poste: id, mode: 'parc', systeme: 'windows', nom_poste: null, service,
    applications: [{ id: 'chatgpt', nom: 'ChatGPT', grand_public: true }], commandes: [], configurations: [], reglages_agents: [], variables_cles: [] }, o);
  const risque = { configurations: [{ id: 'claude-desktop', outil: 'Claude Desktop', fichier: '~/x.json', trois_elements: true, serveurs: [
    { nom: 'filesystem', type: 'local', categories: ['donnees-privees'], lanceur: true, version_epinglee: false, portee_fichiers: 'dossier-personnel', chemins_autorises: [], variables: [], entetes: [] }] }] };
  const invs = [];
  for (let i = 0; i < 6; i++) invs.push(inv('P-c' + i, 'Comptabilité', i < 2 ? risque : {}));
  for (let i = 0; i < 5; i++) invs.push(inv('P-v' + i, 'Ventes'));
  invs.push(inv('P-j1', 'Juridique'), inv('P-j2', 'Juridique'), inv('P-d1', 'Direction', risque), inv('P-x1', undefined));
  const s = Parc.syntheseParc(Moteur, ref, invs, { profil: { pays: 'FR' } });
  const sv = s.services;
  assert.strictEqual(sv.seuil, 5);
  assert.strictEqual(sv.etiquetes, 14);
  const compta = sv.liste.find((x) => x.service === 'Comptabilité');
  assert.strictEqual(compta.postes, 6);
  assert.strictEqual(compta.postesSansRouge, 4);
  assert.ok(compta.dangers.some((d) => d.id === 'AUTO-ACCES-TOTAL' && d.postes === 2));
  assert.strictEqual(compta.outils.find((o) => o.outil === 'ChatGPT').postes, 6);
  assert.ok(sv.liste.find((x) => x.service === 'Ventes'));
  assert.ok(!sv.liste.some((x) => x.service === 'Juridique' || x.service === 'Direction'), 'un service de moins de 5 postes n\'est jamais nommé');
  const autres = sv.liste.find((x) => x.regroupe);
  assert.strictEqual(autres.services, 2);
  assert.strictEqual(autres.postes, 3);
  assert.ok(autres.trop_petit, 'regroupement sous le seuil : chiffres non détaillés');
  assert.ok(sv.liste.find((x) => x.sans_etiquette && x.postes === 1 && x.trop_petit));
  const md = Parc.rapportParc(ref, TX, s, 'fr', null, '8 décembre 2026');
  assert.ok(md.includes('## Par service') && md.includes('| Comptabilité | 6 | 4 |'));
  assert.ok(!md.split('## Par service')[1].split('## ')[0].includes('Juridique'));
  const dir = Parc.directionParc(ref, TX, s, 'fr', '8 décembre 2026');
  assert.ok(dir.includes('Comptabilité — 4 poste(s) sur 6 sans danger rouge'));
  assert.ok(!dir.includes('Juridique') && !dir.includes('P-c0'));
  const en = Parc.rapportParc(ref, TX, s, 'en', null, '8 December 2026');
  assert.ok(en.includes('## By department'));
  // Sans aucune étiquette : pas de section par service.
  const sans = Parc.syntheseParc(Moteur, ref, [inv('P-1'), inv('P-2')], {});
  assert.strictEqual(sans.services.liste.length, 0);
  assert.ok(!Parc.rapportParc(ref, TX, sans, 'fr', null, 'x').includes('## Par service'));
});
test('inventaire au mauvais format : ignoré', () => {
  const r = Moteur.evaluer(ref, { inventaire: { format: 'autre' } });
  assert.strictEqual(r.automatique.poste, false);
  assert.strictEqual(r.score, null);
});

console.log(`\n${reussis} réussi(s), ${echecs} échec(s).`);
process.exit(echecs ? 1 : 0);
