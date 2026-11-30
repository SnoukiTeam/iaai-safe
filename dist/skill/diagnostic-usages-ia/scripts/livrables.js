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

  var Livrables = { dossierRgpd: dossierRgpd };
  if (typeof module !== 'undefined' && module.exports) module.exports = Livrables;
  else racine.Livrables = Livrables;
})(typeof globalThis !== 'undefined' ? globalThis : this);
