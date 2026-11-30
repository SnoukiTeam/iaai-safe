/*
 * Dossier RGPD généré à partir du résultat de la revue : fiches de registre,
 * analyses d'impact, contrats, charte, note CSE, plan de réaction, questions au DPO.
 * Fonction pure (la date est fournie par l'appelant). Aucune dépendance, aucun réseau.
 * Navigateur (window.Livrables) et Node (require).
 */
(function (racine) {
  'use strict';

  function remplacer(modele, vars) {
    return String(modele).replace(/\{(\w+)\}/g, function (_, k) { return vars[k] === undefined || vars[k] === null ? '' : String(vars[k]); });
  }

  function dossierRgpd(ref, r, saisie, langue, dateTexte, textesUi) {
    var T = ref.livrables[langue] || ref.livrables.fr;
    var UI = textesUi || {};
    var F = ref.fournisseurs;
    var L = function (o) { return o ? (o[langue] || o.fr) : ''; };
    var ac = function (x) { return remplacer(T.a_completer, { x: x }); };
    var reponses = (saisie && saisie.reponses) || {};
    var packRep = (saisie && saisie.packReponses) || {};
    var pays = r.profil.pays;
    var ue = F.pays_ue.indexOf(pays) !== -1;
    var mols = r.automatique.molecules || [];
    var acces = r.automatique.acces || [];
    var analyse = saisie && saisie.analyseExport && saisie.analyseExport.format === 'analyse-export/1' ? saisie.analyseExport : null;
    var l = [];

    var fournisseurDe = function (outil) { return F.outils[outil] || null; };
    var nomPays = function (code) {
      try { return new Intl.DisplayNames([langue], { type: 'region' }).of(code) || code; } catch (e) { return code; }
    };

    l.push('# ' + T.titre, '');
    l.push(remplacer(T.sous_titre, { date: dateTexte, poste: r.automatique.nomPoste || T.inconnu }), '');
    l.push('> ' + T.avertissement, '');

    // 1. Registre
    l.push('## ' + T.s1_titre, '', T.s1_intro, '');
    var donneesConstatees = '';
    if (analyse && analyse.groupes) {
      var g = Object.keys(analyse.groupes).filter(function (k) { return analyse.groupes[k] > 0; });
      if (g.length) donneesConstatees = remplacer(T.f_donnees_constat, { liste: g.map(function (k) { return T.groupes[k] || k; }).join(' ; ') });
    }
    var outilsRegistre = acces.map(function (a) { return a.outil; });
    (saisie.usages || []).forEach(function (u) { if (u.outil && outilsRegistre.indexOf(u.outil) === -1) outilsRegistre.push(u.outil); });
    outilsRegistre.forEach(function (outil) {
      var a = acces.filter(function (x) { return x.outil === outil; })[0];
      var fo = fournisseurDe(outil);
      var usage = (saisie.usages || []).filter(function (u) { return u.outil === outil; })[0];
      var local = (fo && fo.local) || (a && a.type === 'modele-local');
      var transferts = local ? T.f_transferts_non
        : fo && fo.pays && F.pays_ue.indexOf(fo.pays) === -1 ? remplacer(T.f_transferts_us, { editeur: fo.editeur, pays: nomPays(fo.pays) })
          : ac(T.f_transferts_val);
      var securite = a ? remplacer(T.f_securite_val, {
        fichiers: (UI.acces_fichiers && UI.acces_fichiers[a.fichiers]) || a.fichiers,
        validation: (UI.acces_validation && UI.acces_validation[a.validation]) || a.validation,
        secrets: a.secrets ? T.oui : T.non
      }) : ac(T.f_securite);
      l.push('### ' + remplacer(T.f_nom_val, { outil: outil }), '');
      l.push('| | |', '|---|---|');
      l.push('| ' + T.f_responsable + ' | ' + ac(T.f_responsable_val) + ' |');
      l.push('| ' + T.f_finalite + ' | ' + (usage && usage.nom ? usage.nom + ' — ' : '') + ac(remplacer(T.f_finalite_val, { outil: outil })) + ' |');
      l.push('| ' + T.f_personnes + ' | ' + ac(T.f_personnes_val) + ' |');
      l.push('| ' + T.f_donnees + ' | ' + (local ? '' : donneesConstatees ? donneesConstatees + ' — ' : '') + ac(T.f_donnees_val) + ' |');
      l.push('| ' + T.f_destinataires + ' | ' + (local ? T.f_destinataires_local : fo && fo.editeur ? remplacer(T.f_destinataires_val, { editeur: fo.editeur }) : ac(T.f_destinataires)) + ' |');
      l.push('| ' + T.f_transferts + ' | ' + transferts + ' |');
      l.push('| ' + T.f_conservation + ' | ' + ac(T.f_conservation_val) + ' |');
      l.push('| ' + T.f_securite + ' | ' + securite + ' |', '');
    });

    // 2. Analyses d'impact
    l.push('## ' + T.s2_titre, '');
    var raisons = [];
    if (r.automatique.faits.export_conv_sensibles > 0) raisons.push(remplacer(T.s2_raisons['export-sensible'], { n: r.automatique.faits.export_conv_sensibles }));
    if (reponses['DONNEES-03'] === 'oui-garanties' || reponses['DONNEES-03'] === 'oui-sans-garantie') raisons.push(T.s2_raisons['donnees-sensibles']);
    if (reponses['DONNEES-07'] === 'oui-humain' || reponses['DONNEES-07'] === 'oui-sans-humain') raisons.push(T.s2_raisons.decisions);
    if (packRep['UE-04'] === 'non' || packRep['UE-04'] === 'ne-sait-pas') raisons.push(T.s2_raisons['aipd-non']);
    if (packRep['UE-09'] === 'haut-risque') raisons.push(T.s2_raisons['haut-risque']);
    if (raisons.length) {
      l.push(T.s2_declenchee, '');
      raisons.forEach(function (x) { l.push('- ' + x); });
      l.push('');
    }
    l.push(raisons.length ? '' : T.s2_aucune, '');
    if (!raisons.length) { T.s2_criteres.forEach(function (c, i) { l.push((i + 1) + '. ' + c); }); l.push(''); }

    // 3. Contrats
    l.push('## ' + T.s3_titre, '', T.s3_intro, '');
    var parEditeur = {};
    acces.forEach(function (a) {
      var fo = fournisseurDe(a.outil);
      if (!fo || fo.local || !fo.editeur || !fo.pays) return;
      (parEditeur[fo.editeur] = parEditeur[fo.editeur] || { pays: fo.pays, outils: [] }).outils.push(a.outil);
    });
    var inv = saisie.inventaire && saisie.inventaire.format === 'inventaire-poste/1' ? saisie.inventaire : null;
    (inv ? inv.configurations || [] : []).forEach(function (c) {
      (c.serveurs || []).forEach(function (s) {
        if (s.type !== 'distant' || !s.hote) return;
        (parEditeur[s.hote] = parEditeur[s.hote] || { pays: null, outils: [] }).outils.push(remplacer(T.s3_distant, { hote: s.hote }));
      });
    });
    var signe = reponses['DONNEES-04'] === 'tous' || packRep['UE-02'] === 'oui';
    var editeurs = Object.keys(parEditeur).sort();
    if (!editeurs.length) l.push(T.s3_aucun, '');
    else {
      l.push('| ' + T.s3_col.join(' | ') + ' |', '|' + T.s3_col.map(function () { return '---'; }).join('|') + '|');
      editeurs.forEach(function (e) {
        var x = parEditeur[e];
        l.push('| ' + e + ' | ' + x.outils.join(', ') + ' | ' + (x.pays ? nomPays(x.pays) : T.inconnu) + ' | ' + (signe ? T.s3_etat_signe : T.s3_etat_verifier) + ' |');
      });
      l.push('');
    }

    // 4. Charte
    l.push('## ' + T.s4_titre, '', '*' + T.s4_intro + '*', '');
    l.push('### ' + T.s4_outils, '');
    if (mols.length) mols.forEach(function (m) { l.push('- ' + remplacer(T.s4_outil_ligne, { outil: m.outil, statut: T.s4_statuts[m.decision] })); });
    else l.push('- ' + ac(T.s4_outils));
    l.push('', '### ' + T.s4_couleurs, '');
    ['vert', 'orange', 'rouge'].forEach(function (c) { l.push('- ' + remplacer(T.s4_couleurs_lignes[c], { t: L(ref.meta.classement_donnees[c]) })); });
    l.push('', '### ' + T.s4_interdits, '');
    T.s4_interdits_lignes.forEach(function (x) { l.push('- ' + x); });
    l.push('', T.s4_controle, '', remplacer(T.s4_signalement, { contact: ac(T.s4_signalement_val) }), '', T.s4_formation, '', remplacer(T.s4_date, { date: ac(T.s4_date_val) }), '');

    // 5. CSE (France uniquement)
    if (pays === 'FR') {
      l.push('## ' + T.s5_titre, '', T.s5_intro, '');
      var iv = 0;
      T.s5_lignes.forEach(function (x) {
        if (x.indexOf('{outils}') !== -1) { l.push('- ' + remplacer(x, { outils: acces.map(function (a) { return a.outil; }).join(', ') || ac('outils') })); return; }
        if (x.indexOf('{x}') !== -1) { l.push('- ' + remplacer(x, { x: ac(T.s5_valeurs[iv++]) })); return; }
        l.push('- ' + x);
      });
      l.push('');
    }

    // 6. Plan de réaction
    var cleAutorite = pays === 'FR' ? 'FR' : ue ? 'ue' : (F.autorites[pays] ? pays : 'autre');
    l.push('## ' + T.s6_titre, '');
    T.s6_etapes.forEach(function (x, i) { l.push((i + 1) + '. ' + remplacer(x, { autorite: L(F.autorites[cleAutorite]) })); });
    l.push('');
    var deja = r.constats.filter(function (c) {
      return c.source === 'auto' && c.gravite === 'rouge' && ['AUTO-SECRETS-CONFIG', 'AUTO-EXPORT-SECRETS', 'AUTO-EXPORT-SENSIBLE', 'AUTO-EXPORT-PERSONNEL', 'AUTO-ACCES-TOTAL', 'AUTO-TROIS-ELEMENTS'].indexOf(c.id) !== -1;
    });
    if (deja.length) {
      l.push(T.s6_deja, '');
      deja.forEach(function (c) {
        var ctl = ref.controles.controles.filter(function (x) { return x.id === c.id; })[0];
        l.push('- ' + L(ctl.texte));
      });
      l.push('');
    }
    l.push(remplacer(T.s6_contacts, { x1: ac(T.s6_contacts_val[0]), x2: ac(T.s6_contacts_val[1]), fournisseurs: editeurs.join(', ') || T.inconnu }), '');

    // 7. Questions au DPO
    l.push('## ' + T.s7_titre, '');
    T.s7_base.forEach(function (x) { l.push('- ' + x); });
    var pack = ref.packs[r.pack.id];
    (r.pack.obligations || []).filter(function (o) { return o.declenchee || o.gravite === 'rouge' || o.gravite === 'orange'; }).forEach(function (o) {
      var q = pack.questions.filter(function (x) { return x.id === o.id; })[0];
      if (q) l.push('- ' + remplacer(T.s7_par_obligation, { reference: q.reference, texte: L(q.texte) }));
    });
    (r.carte || []).filter(function (c) { return c.etat === 'non-evalue'; }).forEach(function (c) {
      var d = ref.carte.dangers.filter(function (x) { return x.id === c.id; })[0];
      l.push('- ' + remplacer(T.s7_non_evalue, { danger: L(d.libelle) }));
    });
    l.push('', '---', '', '*' + T.pied + '*');
    if (UI.mention_licence) l.push('', UI.mention_licence);
    return l.join('\n') + '\n';
  }

  // ---------- synthèse d'une page pour la direction ----------
  // Aucune donnée sensible : ni chemin, ni nom de serveur, ni conversation, ni nom de poste.
  function donneesDirection(ref, r, saisie, langue, dateTexte, prochaineTexte, textesUi) {
    var T = ref.livrables[langue] || ref.livrables.fr;
    var UI = textesUi || {};
    var L = function (o) { return o ? (o[langue] || o.fr) : ''; };
    var reponses = (saisie && saisie.reponses) || {};
    var danger = function (id) { return L(ref.carte.dangers.filter(function (d) { return d.id === id; })[0].libelle); };

    var etat = r.score === null ? T.d_perimetre_elements.rien
      : r.partiel ? remplacer(T.d_etat_partiel, { score: r.score, n: r.couverture.famillesEvaluees.length, t: r.couverture.familles })
        : remplacer(T.d_etat_complet, { score: r.score, niveau: L((ref.meta.score.niveaux.filter(function (n) { return n.id === r.niveau; })[0] || {}).libelle) });

    var elements = [];
    if (r.automatique.poste) elements.push(T.d_perimetre_elements.poste);
    if (r.automatique.export) elements.push(remplacer(T.d_perimetre_elements.conversations, { n: r.automatique.faits.export_conversations }));
    if (r.couverture.repondues) elements.push(remplacer(T.d_perimetre_elements.reponses, { n: r.couverture.repondues }));

    var messages = [];
    r.carte.filter(function (c) { return c.etat === 'rouge'; }).forEach(function (c) { messages.push({ etat: 'rouge', texte: remplacer(T.d_message_danger, { danger: danger(c.id) }) }); });
    r.carte.filter(function (c) { return c.etat === 'orange'; }).forEach(function (c) { messages.push({ etat: 'orange', texte: remplacer(T.d_message_surveiller, { danger: danger(c.id) }) }); });
    messages = messages.slice(0, 3);
    if (!messages.length) messages.push({ etat: 'vert', texte: T.d_message_rien });
    var nonEvalues = r.carte.filter(function (c) { return c.etat === 'non-evalue'; });
    if (nonEvalues.length) messages.push({ etat: 'non-evalue', texte: remplacer(T.d_message_non_evalue, { n: nonEvalues.length, liste: nonEvalues.map(function (c) { var x = danger(c.id); return /^[A-Z]{2,}/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1); }).join(', ') }) });

    var pack = ref.packs[r.pack.id];
    var declenchees = (r.pack.obligations || []).filter(function (o) { return o.declenchee || o.gravite === 'rouge' || o.gravite === 'orange'; })
      .map(function (o) { return pack.questions.filter(function (q) { return q.id === o.id; })[0]; }).filter(Boolean);
    var aVerifier = (r.pack.obligations || []).filter(function (o) { return !o.gravite; }).length;
    var pire = declenchees.filter(function (q) { return q.sanction; }).sort(function (a, b) { return b.sanction.rang - a.sanction.rang; })[0];
    var juridique = r.profil.pays ? {
      texte: declenchees.length
        ? remplacer(T.d_juridique_declenchees, { n: declenchees.length, liste: declenchees.map(function (q) { return q.reference; }).join(' ; ') })
        : remplacer(T.d_juridique_aucune, { n: aVerifier }),
      sanction: pire ? remplacer(T.d_juridique_sanction, { s: L(pire.sanction) }) : null
    } : null;

    var D = T.d_decisions_lignes;
    var decisions = [];
    if (r.carte.some(function (c) { return c.etat === 'rouge'; })) decisions.push(D.corriger);
    if (!r.automatique.export) decisions.push(D.conversations);
    if (r.pilotage.roles.some(function (x) { return x.etat === 'a-designer'; })) decisions.push(D.roles);
    if (reponses['GOUV-03'] !== 'oui') decisions.push(D.charte);
    if (reponses['GOUV-02'] !== 'majorite') decisions.push(D.formation);
    if (reponses['BUDGET-01'] !== 'par-usage') decisions.push(D.budget);
    if (r.pack.id !== 'generique') decisions.push(D.dpo);

    return {
      titre: T.d_titre,
      sousTitre: remplacer(T.d_sous_titre, { date: dateTexte }),
      confidentialite: T.d_confidentialite,
      etat: etat,
      perimetre: remplacer(T.d_perimetre, { elements: elements.length ? elements.join(', ') : T.d_perimetre_elements.rien }),
      messages: messages,
      carte: r.carte.map(function (c) { return { libelle: danger(c.id), etat: c.etat }; }),
      ia: (r.automatique.molecules || []).map(function (m) { return { outil: m.outil, decision: T.d_decision_noms[m.decision] }; }),
      juridique: juridique,
      decisions: decisions.slice(0, 5),
      prochaine: remplacer(T.d_prochaine, { date: prochaineTexte }),
      mention: UI.mention_licence || ''
    };
  }

  function markdownDirection(d, T, UI) {
    var marque = { rouge: '⛔', orange: '⚠', vert: '✓', 'non-evalue': '?' };
    var etats = (UI && UI.carte_etats) || {};
    var l = ['# ' + d.titre, '', '**' + d.sousTitre + '**', '', '*' + d.confidentialite + '*', ''];
    l.push('## ' + T.d_etat, '', d.etat, '', d.perimetre, '');
    l.push('## ' + T.d_messages, '');
    d.messages.forEach(function (m) { l.push('- ' + marque[m.etat] + ' ' + m.texte); });
    l.push('', '## ' + T.d_carte, '');
    d.carte.forEach(function (c) { l.push('- ' + marque[c.etat] + ' ' + c.libelle + ' — ' + (etats[c.etat] || c.etat)); });
    if (d.ia.length) {
      l.push('', '## ' + T.d_ia, '');
      d.ia.forEach(function (x) { l.push('- ' + remplacer(T.d_ia_ligne, x)); });
    }
    if (d.juridique) {
      l.push('', '## ' + T.d_juridique, '', d.juridique.texte);
      if (d.juridique.sanction) l.push('', d.juridique.sanction);
    }
    l.push('', '## ' + T.d_decisions, '');
    d.decisions.forEach(function (x, i) { l.push((i + 1) + '. ' + x); });
    l.push('', d.prochaine, '', '---', '', d.mention);
    return l.join('\n') + '\n';
  }

  function syntheseDirection(ref, r, saisie, langue, dateTexte, prochaineTexte, textesUi) {
    var T = ref.livrables[langue] || ref.livrables.fr;
    return markdownDirection(donneesDirection(ref, r, saisie, langue, dateTexte, prochaineTexte, textesUi), T, textesUi);
  }

  // ---------- dossier de preuves pour l'auditeur ----------
  function dossierPreuves(ref, r, saisie, langue, dateTexte, UI) {
    var L = function (o) { return o ? (o[langue] || o.fr) : ''; };
    var preuves = (saisie && saisie.preuves) || {};
    var st = UI.preuves_statuts || {};
    var pack = ref.packs[r.pack.id];
    var l = ['# ' + UI.preuves_titre, '', dateTexte + (r.automatique.nomPoste ? ' — ' + r.automatique.nomPoste : ''), '', '> ' + UI.preuves_niveau, ''];
    l.push(remplacer(UI.preuves_compte, { p: r.preuves.compte.prouvee, d: r.preuves.compte.declaree, n: r.preuves.compte['non-evaluee'], t: r.preuves.total }), '');
    l.push('| Exigence | ' + (langue === 'fr' ? 'Statut' : 'Status') + ' | ' + (langue === 'fr' ? 'Preuves (nom, date, SHA-256)' : 'Evidence (name, date, SHA-256)') + ' | ' + (langue === 'fr' ? 'Références' : 'References') + ' |', '|---|---|---|---|');
    r.preuves.exigences.forEach(function (e) {
      var q = e.source === 'coeur' ? ref.questions.filter(function (x) { return x.id === e.id; })[0] : (pack.questions.filter(function (x) { return x.id === e.id; })[0]);
      var texte = q ? L(q.texte) : e.id;
      var liste = (preuves[e.id] || []).filter(function (p) { return /^[0-9a-f]{64}$/.test(String(p.sha256 || '')); })
        .map(function (p) { return String(p.nom).replace(/\|/g, '/') + ' (' + (p.date || '') + ', `' + p.sha256 + '`)'; }).join('<br>');
      var refs = e.source === 'coeur' ? (e.correspondances || []).map(function (c) { return ref.correspondances[c] || c; }).join(' ; ') : (e.reference || '');
      l.push('| **' + e.id + '** ' + texte.replace(/\|/g, '/') + ' | ' + (st[e.statut] || e.statut) + ' | ' + (liste || '—') + ' | ' + refs + ' |');
    });
    l.push('', UI.mention_licence || '');
    return l.join('\n') + '\n';
  }

  var Livrables = { dossierRgpd: dossierRgpd, donneesDirection: donneesDirection, syntheseDirection: syntheseDirection, dossierPreuves: dossierPreuves };
  if (typeof module !== 'undefined' && module.exports) module.exports = Livrables;
  else racine.Livrables = Livrables;
})(typeof globalThis !== 'undefined' ? globalThis : this);
