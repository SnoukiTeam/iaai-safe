/*
 * Moteur de diagnostic — calcul déterministe.
 *
 * Règles de ce fichier (vérifiées automatiquement par outils/controle-securite.js) :
 *  - aucune dépendance, aucun accès réseau, aucun accès fichier ;
 *  - aucune horloge ni hasard : mêmes entrées, même résultat, partout ;
 *  - l'IA ne calcule jamais : tout score vient d'ici.
 *
 * Fonctionne tel quel dans un navigateur (window.Moteur) et dans Node (require).
 */
(function (racine) {
  'use strict';

  var GRAVITES_CLASSEES = { rouge: 0, orange: 1, vert: 2, na: 3 };

  // ---------- conditions sur les usages ----------
  function evaluerCondition(cond, usage) {
    if (!cond) return true;
    if (cond.tous) return cond.tous.every(function (c) { return evaluerCondition(c, usage); });
    if (cond.un_de) return cond.un_de.some(function (c) { return evaluerCondition(c, usage); });
    if (cond.non) return !evaluerCondition(cond.non, usage);
    var v = usage[cond.champ];
    if (Object.prototype.hasOwnProperty.call(cond, 'egal')) return v === cond.egal;
    if (cond.dans) return cond.dans.indexOf(v) !== -1;
    if (Object.prototype.hasOwnProperty.call(cond, 'min')) return typeof v === 'number' && v >= cond.min;
    throw new Error('Condition inconnue : ' + JSON.stringify(cond));
  }

  // ---------- choix du pack pays ----------
  function choisirPack(ref, pays) {
    var code = String(pays || '').toUpperCase();
    var packs = ref.packs.index.packs;
    var ids = Object.keys(packs).sort();
    for (var i = 0; i < ids.length; i++) {
      if (packs[ids[i]].pays.indexOf(code) !== -1) {
        return { id: ids[i], maturite: packs[ids[i]].maturite, aVenir: false };
      }
    }
    return {
      id: 'generique',
      maturite: packs.generique.maturite,
      aVenir: Object.prototype.hasOwnProperty.call(ref.packs.index.a_venir, code)
    };
  }

  // ---------- faits établis par la revue locale (sans question) ----------
  function faitsAutomatiques(ref, inventaire, analyse) {
    var f = { poste_analyse: false, export_analyse: false, export_mots_recherches: false };
    if (inventaire && inventaire.format === 'inventaire-poste/1') {
      var motif = new RegExp(ref.controles.motif_secret, 'i');
      var confs = Array.isArray(inventaire.configurations) ? inventaire.configurations : [];
      var serveurs = [];
      confs.forEach(function (c) { (Array.isArray(c.serveurs) ? c.serveurs : []).forEach(function (s) { serveurs.push(s); }); });
      var apps = Array.isArray(inventaire.applications) ? inventaire.applications : [];
      var cmds = Array.isArray(inventaire.commandes) ? inventaire.commandes : [];
      var noms = {};
      apps.concat(cmds).forEach(function (o) { noms[String(o.nom)] = true; });
      f.poste_analyse = true;
      f.nb_serveurs = serveurs.length;
      f.nb_serveurs_distants = serveurs.filter(function (s) { return s.type === 'distant'; }).length;
      f.nb_serveurs_secrets = serveurs.filter(function (s) {
        return (s.variables || []).concat(s.entetes || []).some(function (n) { return motif.test(String(n)); });
      }).length;
      f.nb_serveurs_lanceurs = serveurs.filter(function (s) { return s.lanceur === true; }).length;
      f.nb_serveurs_non_epingles = serveurs.filter(function (s) { return s.lanceur === true && s.version_epinglee === false; }).length;
      f.nb_agents_trois_elements = confs.filter(function (c) { return c.trois_elements === true; }).length;
      f.nb_cles_environnement = Array.isArray(inventaire.variables_cles) ? inventaire.variables_cles.length : 0;
      f.nb_apps_grand_public = apps.filter(function (a) { return a.grand_public === true; }).length;
      f.nb_outils_ia = Object.keys(noms).length + confs.filter(function (c) { return !noms[c.outil]; }).length;
      f.modele_local = apps.concat(cmds).some(function (o) { return o.modele_local === true; });
    }
    if (analyse && analyse.format === 'analyse-export/1') {
      var g = analyse.groupes || {};
      f.export_analyse = true;
      f.export_conversations = analyse.conversations || 0;
      f.export_conv_personnelles = g.personnel || 0;
      f.export_conv_sensibles = g.sensible || 0;
      f.export_conv_secrets = g.secret || 0;
      f.export_conv_clients = g.clients || 0;
      f.export_mots_recherches = analyse.mots_recherches === true;
    }
    return f;
  }

  function familleParId(ref) {
    var m = {};
    ref.meta.familles.forEach(function (f) { m[f.id] = f; });
    return m;
  }

  // ---------- calcul principal ----------
  function evaluer(ref, saisie) {
    saisie = saisie || {};
    var profil = saisie.profil || {};
    var reponses = saisie.reponses || {};
    var usages = saisie.usages || [];
    var packReponses = saisie.packReponses || {};
    var familles = familleParId(ref);
    var valeurs = {};
    Object.keys(ref.meta.gravites).forEach(function (g) { valeurs[g] = ref.meta.gravites[g].valeur; });

    var elements = [];
    var erreurs = [];
    var nonEvaluees = [];

    // 1. Questions du cœur
    ref.questions.forEach(function (q) {
      if (!Object.prototype.hasOwnProperty.call(reponses, q.id)) { nonEvaluees.push(q.id); return; }
      var code = reponses[q.id];
      var rep = null;
      for (var i = 0; i < q.reponses.length; i++) if (q.reponses[i].code === code) rep = q.reponses[i];
      if (!rep) { erreurs.push({ id: q.id, message: 'Réponse inconnue : ' + code }); return; }
      elements.push({
        source: 'question', id: q.id, famille: q.famille, poids: q.poids,
        gravite: rep.gravite, reponse: code, action: rep.action || null
      });
    });

    // 2. Règles appliquées à chaque usage (chaque usage est une molécule)
    var molecules = usages.map(function (u, index) {
      var idUsage = u.id || ('usage-' + (index + 1));
      var declenchees = [];
      ref.usages.regles.forEach(function (r) {
        if (!evaluerCondition(r.applicable, u)) return;
        var touche = evaluerCondition(r.declencheur, u);
        var gravite = touche ? r.gravite : 'vert';
        elements.push({
          source: 'usage', id: r.id + '@' + idUsage, regle: r.id, usage: idUsage,
          famille: r.famille, poids: r.poids, gravite: gravite, action: touche ? r.action : null
        });
        if (touche) declenchees.push({ regle: r.id, gravite: r.gravite });
      });
      return {
        id: idUsage, nom: u.nom || idUsage, outil: u.outil || '', donnees: u.donnees || null,
        offre: u.offre || null, regles: declenchees,
        pire: declenchees.reduce(function (p, d) {
          return GRAVITES_CLASSEES[d.gravite] < GRAVITES_CLASSEES[p] ? d.gravite : p;
        }, 'vert'),
        decision: decider(ref, declenchees)
      };
    });

    // 2 bis. Contrôles automatiques de la revue locale
    var faits = faitsAutomatiques(ref, saisie.inventaire, saisie.analyseExport);
    ref.controles.controles.forEach(function (c) {
      if (!evaluerCondition(c.applicable, faits)) return;
      var touche = evaluerCondition(c.declencheur, faits);
      elements.push({
        source: 'auto', id: c.id, famille: c.famille, poids: c.poids,
        gravite: touche ? c.gravite : 'vert', action: touche ? c.action : null
      });
    });

    // 3. Scores par famille
    var scoresFamilles = {};
    ref.meta.familles.forEach(function (f) {
      var num = 0, den = 0, rouges = 0, oranges = 0;
      elements.forEach(function (e) {
        if (e.famille !== f.id || valeurs[e.gravite] === null) return;
        num += e.poids * valeurs[e.gravite];
        den += e.poids;
        if (e.gravite === 'rouge') rouges++;
        if (e.gravite === 'orange') oranges++;
      });
      scoresFamilles[f.id] = {
        score: den > 0 ? Math.round((100 * num) / den) : null,
        rouges: rouges, oranges: oranges
      };
    });

    // 4. Score global, plafonds et niveau
    var sNum = 0, sDen = 0;
    ref.meta.familles.forEach(function (f) {
      var s = scoresFamilles[f.id].score;
      if (s === null) return;
      sNum += f.multiplicateur * s;
      sDen += f.multiplicateur;
    });
    var brut = sDen > 0 ? Math.round(sNum / sDen) : null;
    var final = brut;
    var plafonds = [];
    if (brut !== null) {
      ref.meta.score.plafonds.forEach(function (p) {
        var compte = p.familles.reduce(function (n, fid) {
          var f = scoresFamilles[fid];
          if (!f) return n;
          return n + (p.gravite === 'rouge' ? f.rouges : f.oranges);
        }, 0);
        var declenche = compte >= p.min;
        if (declenche && final > p.plafond) { final = p.plafond; }
        if (declenche) plafonds.push(p.id);
      });
    }
    var niveau = null;
    if (final !== null) {
      for (var n = 0; n < ref.meta.score.niveaux.length; n++) {
        if (final >= ref.meta.score.niveaux[n].min) { niveau = ref.meta.score.niveaux[n].id; break; }
      }
    }

    // 5. Constats triés : rouge avant orange, fuite et données d'abord, puis poids, puis identifiant
    var constats = elements.filter(function (e) { return e.gravite === 'rouge' || e.gravite === 'orange'; });
    constats.sort(function (a, b) {
      return (GRAVITES_CLASSEES[a.gravite] - GRAVITES_CLASSEES[b.gravite]) ||
        (familles[a.famille].ordre - familles[b.famille].ordre) ||
        (b.poids - a.poids) ||
        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });

    // 6. Plan à 30 jours
    var prioritaires = ['fuite', 'donnees'];
    function semaine(e) {
      var prio = prioritaires.indexOf(e.famille) !== -1;
      if (e.gravite === 'rouge') return prio ? 1 : 2;
      return prio ? 3 : 4;
    }
    var vues = {};
    var plan = [];
    constats.forEach(function (c) {
      if (!c.action) return;
      var s = semaine(c);
      if (vues[c.action]) {
        var existante = vues[c.action];
        existante.constats.push(c.id);
        if (s < existante.semaine) existante.semaine = s;
        return;
      }
      vues[c.action] = { action: c.action, semaine: s, constats: [c.id] };
      plan.push(vues[c.action]);
    });
    plan.sort(function (a, b) { return a.semaine - b.semaine; }); // tri stable : l'ordre de priorité est conservé
    var nbPrio = ref.meta.plan.actions_prioritaires;

    // 7. Pack pays (hors score)
    var pack = choisirPack(ref, profil.pays);
    var packDef = ref.packs[pack.id];
    var obligations = [];
    packDef.questions.forEach(function (q) {
      if (q.pays && q.pays.indexOf(String(profil.pays || '').toUpperCase()) === -1) return;
      var code = packReponses[q.id];
      var rep = null;
      if (code !== undefined) {
        for (var i = 0; i < q.reponses.length; i++) if (q.reponses[i].code === code) rep = q.reponses[i];
        if (!rep) erreurs.push({ id: q.id, message: 'Réponse inconnue : ' + code });
      }
      obligations.push({ id: q.id, reference: q.reference, gravite: rep ? rep.gravite : null, reponse: rep ? code : null });
    });

    return {
      referentiel: ref.meta.version,
      profil: { pays: String(profil.pays || '').toUpperCase() || null, taille: profil.taille || null, secteur: profil.secteur || null },
      score: final,
      scoreBrut: brut,
      niveau: niveau,
      plafondsAppliques: plafonds,
      familles: scoresFamilles,
      constats: constats,
      molecules: molecules,
      plan: plan,
      actionsPrioritaires: plan.slice(0, nbPrio).map(function (p) { return p.action; }),
      pack: { id: pack.id, maturite: pack.maturite, aVenir: pack.aVenir, obligations: obligations },
      automatique: {
        poste: faits.poste_analyse,
        export: faits.export_analyse,
        faits: faits,
        controles: elements.filter(function (e) { return e.source === 'auto'; }).length
      },
      couverture: {
        questions: ref.questions.length,
        repondues: ref.questions.length - nonEvaluees.length,
        nonEvaluees: nonEvaluees,
        usages: usages.length
      },
      erreurs: erreurs
    };
  }

  function decider(ref, declenchees) {
    var ids = declenchees.map(function (d) { return d.regle; });
    var rouges = declenchees.filter(function (d) { return d.gravite === 'rouge'; }).length;
    var oranges = declenchees.filter(function (d) { return d.gravite === 'orange'; }).length;
    var liste = ref.usages.decisions;
    for (var i = 0; i < liste.length; i++) {
      var d = liste[i];
      if (d.si_regles) {
        if (d.si_regles.some(function (r) { return ids.indexOf(r) !== -1; })) return d.decision;
        continue;
      }
      if (d.si_gravite_min) {
        if (rouges > 0 || oranges >= (d.ou_oranges_min || Infinity)) return d.decision;
        continue;
      }
      return d.decision;
    }
    return null;
  }

  var Moteur = { evaluer: evaluer, choisirPack: choisirPack, evaluerCondition: evaluerCondition, version: '0.1.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports = Moteur;
  else racine.Moteur = Moteur;
})(typeof globalThis !== 'undefined' ? globalThis : this);
