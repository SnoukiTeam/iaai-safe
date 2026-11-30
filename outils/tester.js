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

console.log(`\n${reussis} réussi(s), ${echecs} échec(s).`);
process.exit(echecs ? 1 : 0);
