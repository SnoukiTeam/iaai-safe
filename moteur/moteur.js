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

  // ---------- tableau des accès de chaque IA présente sur le poste ----------
  // Une ligne par outil : ce qu'il peut lire, exécuter, recevoir de l'extérieur, envoyer,
  // et s'il demande une validation humaine.
  var RANG_PORTEE = { disque: 3, 'dossier-personnel': 2, dossiers: 1 };
  function tableauAcces(inventaire) {
    if (!inventaire || inventaire.format !== 'inventaire-poste/1') return [];
    var lignes = {};
    function ligne(nom, type) {
      if (!lignes[nom]) lignes[nom] = { outil: nom, type: type, fichiers: type === 'modele-local' ? 'aucun' : 'ce-que-vous-donnez',
        chemins: [], donnees: [], commandes: false, exterieur: false, envoi: false, validation: 'sans-objet', serveurs: 0 };
      return lignes[nom];
    }
    (inventaire.applications || []).forEach(function (a) { ligne(a.nom, a.modele_local ? 'modele-local' : 'application'); });
    (inventaire.commandes || []).forEach(function (c) {
      var l = ligne(c.nom, c.modele_local ? 'modele-local' : 'agent');
      if (!c.modele_local) { l.type = 'agent'; l.fichiers = 'dossier-de-travail'; l.commandes = true; l.validation = 'par-action'; }
    });
    var appParId = {};
    (inventaire.applications || []).forEach(function (a) { appParId[a.id] = a.nom; });
    (inventaire.configurations || []).forEach(function (conf) {
      // La configuration d'une application installée (Claude Desktop pour Claude…) complète sa ligne.
      var l = ligne(appParId[conf.application] || conf.outil, 'agent');
      if (l.type !== 'modele-local') l.type = 'agent';
      if (l.validation === 'sans-objet') l.validation = 'par-outil';
      (conf.serveurs || []).forEach(function (s) {
        l.serveurs++;
        var cats = s.categories || [];
        if (s.portee_fichiers) {
          var actuel = RANG_PORTEE[l.fichiers] || 0;
          if (RANG_PORTEE[s.portee_fichiers] > actuel) l.fichiers = s.portee_fichiers;
          (s.chemins_autorises || []).forEach(function (c) { if (l.chemins.indexOf(c) === -1) l.chemins.push(c); });
        } else if (cats.indexOf('donnees-privees') !== -1 && l.donnees.indexOf(s.nom) === -1) l.donnees.push(s.nom);
        if (cats.indexOf('execution') !== -1) l.commandes = true;
        if (cats.indexOf('contenu-externe') !== -1) l.exterieur = true;
        if (cats.indexOf('sortie') !== -1) l.envoi = true;
      });
    });
    (inventaire.reglages_agents || []).forEach(function (r) {
      var l = ligne(r.outil, 'agent');
      l.type = 'agent';
      l.commandes = true;
      l.fichier_reglages = r.fichier || null;
      if (r.id === 'claude-code-reglages') {
        if (r.mode === 'bypassPermissions') { l.validation = 'jamais'; l.fichiers = 'disque'; }
        else if (r.commandes_sans_validation) l.validation = 'jamais';
        else if (l.validation === 'sans-objet') l.validation = 'par-action';
        if (l.fichiers === 'ce-que-vous-donnez') l.fichiers = 'dossier-de-travail';
      }
      if (r.id === 'codex-reglages') {
        if (r.approbation === 'never') l.validation = 'jamais';
        else if (r.approbation) l.validation = 'par-action';
        if (r.bac_a_sable === 'danger-full-access') l.fichiers = 'disque';
        else if (r.bac_a_sable === 'read-only') l.fichiers = 'lecture-dossier';
        else if (l.fichiers === 'ce-que-vous-donnez') l.fichiers = 'dossier-de-travail';
      }
    });
    return Object.keys(lignes).sort().map(function (k) {
      var l = lignes[k];
      l.alerte = l.fichiers === 'disque' || l.fichiers === 'dossier-personnel' || l.validation === 'jamais';
      return l;
    });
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
      // Noms (outils et applications, jamais de chemins) pour des preuves lisibles.
      f.noms_apps_grand_public = apps.filter(function (a) { return a.grand_public === true; }).map(function (a) { return a.nom; }).join(', ');
      var tableau = tableauAcces(inventaire);
      f.noms_outils = tableau.map(function (l) { return l.outil; }).join(', ');
      f.nb_outils_ia = tableau.length; // même décompte que le tableau (une application et sa configuration = un outil)
      var total = tableau.filter(function (l) { return l.fichiers === 'disque' || l.fichiers === 'dossier-personnel'; });
      f.nb_acces_total = total.length;
      f.noms_acces_total = total.map(function (l) { return l.outil; }).join(', ');
      var reglages = Array.isArray(inventaire.reglages_agents) ? inventaire.reglages_agents : [];
      f.nb_agents_reglages = reglages.length;
      var sansValidation = tableau.filter(function (l) { return l.validation === 'jamais'; });
      f.nb_sans_validation = sansValidation.length;
      f.noms_sans_validation = sansValidation.map(function (l) { return l.outil; }).join(', ');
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

  // ---------- détail concret de chaque constat automatique ----------
  // Ce qui est concerné, où le trouver et quoi faire. Ces détails restent sur le poste :
  // ils sont affichés dans la page ou écrits dans le rapport local.
  function ouRenouveler(ref, nomVariable) {
    var r = ref.renouvellement;
    for (var i = 0; i < r.par_variable.length; i++) {
      if (new RegExp(r.par_variable[i].motif, 'i').test(nomVariable)) return r.par_variable[i].ou;
    }
    return r.defaut;
  }

  function proposerVersion(commande, paquet) {
    var c = String(commande || '').toLowerCase();
    var p = paquet || '<paquet>';
    if (c === 'docker' || c === 'podman') return p + ':<version>';
    if (c === 'uvx' || c === 'pipx') return p + '==<version>';
    return p + '@<version>';
  }

  function serveursDe(inventaire) {
    var out = [];
    (Array.isArray(inventaire && inventaire.configurations) ? inventaire.configurations : []).forEach(function (c) {
      (Array.isArray(c.serveurs) ? c.serveurs : []).forEach(function (s) { out.push({ conf: c, s: s }); });
    });
    return out;
  }

  var GROUPE_DU_CONTROLE = {
    'AUTO-EXPORT-PERSONNEL': 'personnel', 'AUTO-EXPORT-SENSIBLE': 'sensible',
    'AUTO-EXPORT-SECRETS': 'secret', 'AUTO-EXPORT-CLIENTS': 'clients'
  };

  function detailsControle(ref, id, inventaire, analyse) {
    var motif = new RegExp(ref.controles.motif_secret, 'i');
    switch (id) {
      case 'AUTO-SECRETS-CONFIG':
        return serveursDe(inventaire).map(function (x) {
          var noms = (x.s.variables || []).concat(x.s.entetes || []).filter(function (n) { return motif.test(String(n)); });
          if (!noms.length) return null;
          return { outil: x.conf.outil, fichier: x.conf.fichier || null, serveur: x.s.nom, variables: noms,
            ou: noms.map(function (n) { return { variable: n, ou: ouRenouveler(ref, n) }; }) };
        }).filter(Boolean);
      case 'AUTO-TROIS-ELEMENTS':
        return (inventaire.configurations || []).filter(function (c) { return c.trois_elements === true; }).map(function (c) {
          return { outil: c.outil, fichier: c.fichier || null,
            roles: (c.serveurs || []).filter(function (s) { return (s.categories || []).length; })
              .map(function (s) { return { serveur: s.nom, categories: s.categories }; }) };
        });
      case 'AUTO-NON-EPINGLES':
        return serveursDe(inventaire).filter(function (x) { return x.s.lanceur === true && x.s.version_epinglee === false; }).map(function (x) {
          return { outil: x.conf.outil, fichier: x.conf.fichier || null, serveur: x.s.nom, commande: x.s.commande,
            paquet: x.s.paquet || null, proposition: proposerVersion(x.s.commande, x.s.paquet) };
        });
      case 'AUTO-SERVEURS-DISTANTS':
        return serveursDe(inventaire).filter(function (x) { return x.s.type === 'distant'; }).map(function (x) {
          return { outil: x.conf.outil, fichier: x.conf.fichier || null, serveur: x.s.nom, hote: x.s.hote || null };
        });
      case 'AUTO-CLES-ENVIRONNEMENT':
        return (inventaire.variables_cles || []).map(function (n) { return { variable: n, ou: ouRenouveler(ref, n) }; });
      case 'AUTO-APPS-GRAND-PUBLIC':
        return (inventaire.applications || []).filter(function (a) { return a.grand_public === true; }).map(function (a) { return { application: a.nom }; });
      case 'AUTO-OUTILS-DISPERSES':
        var vus = {};
        (inventaire.applications || []).concat(inventaire.commandes || []).forEach(function (o) { vus[o.nom] = true; });
        (inventaire.configurations || []).forEach(function (c) { vus[c.outil] = true; });
        return Object.keys(vus).sort().map(function (n) { return { outil: n }; });
      case 'AUTO-MODELE-LOCAL':
        return [];
      case 'AUTO-ACCES-TOTAL':
        return tableauAcces(inventaire).filter(function (l) { return l.fichiers === 'disque' || l.fichiers === 'dossier-personnel'; }).map(function (l) {
          var noms = {};
          (inventaire.applications || []).forEach(function (a) { noms[a.id] = a.nom; });
          var conf = (inventaire.configurations || []).filter(function (c) { return (noms[c.application] || c.outil) === l.outil; })[0];
          return { outil: l.outil, fichier: (conf && conf.fichier) || l.fichier_reglages || null, portee: l.fichiers, chemins: l.chemins };
        });
      case 'AUTO-SANS-VALIDATION':
        return tableauAcces(inventaire).filter(function (l) { return l.validation === 'jamais'; }).map(function (l) {
          return { outil: l.outil, fichier: l.fichier_reglages || null };
        });
      default:
        var groupe = GROUPE_DU_CONTROLE[id];
        if (!groupe || !analyse) return [];
        return (Array.isArray(analyse.details) ? analyse.details : []).filter(function (d) {
          return (d.groupes || []).indexOf(groupe) !== -1;
        }).map(function (d) {
          return { source: analyse.source, id: d.id || null, titre: d.titre || null, date: d.date || null,
            categories: d.categories || [], types_cles: d.types_cles || [],
            ou: (d.types_cles || []).map(function (tc) { return { type: tc, ou: ref.renouvellement.par_type[tc] || ref.renouvellement.defaut }; }) };
        });
    }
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
        gravite: touche ? c.gravite : 'vert', action: touche ? c.action : null,
        details: touche ? detailsControle(ref, c.id, saisie.inventaire || {}, saisie.analyseExport) : []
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
    // Couverture : sans les familles prioritaires et assez de familles évaluées,
    // aucun niveau n'est attribué (un score sur peu de familles rassurerait à tort).
    var regleCouv = ref.meta.score.couverture;
    var evaluees = ref.meta.familles.filter(function (f) { return scoresFamilles[f.id].score !== null; }).map(function (f) { return f.id; });
    var manquantes = ref.meta.familles.filter(function (f) { return scoresFamilles[f.id].score === null; }).map(function (f) { return f.id; });
    var partiel = final !== null && (
      regleCouv.familles_obligatoires.some(function (id) { return evaluees.indexOf(id) === -1; }) ||
      evaluees.length < regleCouv.familles_min);
    var niveau = null;
    if (final !== null && partiel) niveau = 'partiel';
    else if (final !== null) {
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
    // Pays : celui indiqué, sinon celui déduit des réglages du poste (à confirmer).
    var paysDeduit = false;
    if (!profil.pays && saisie.inventaire && saisie.inventaire.format === 'inventaire-poste/1' && /^[A-Z]{2}$/.test(String(saisie.inventaire.region_systeme || ''))) {
      profil = Object.assign({}, profil, { pays: saisie.inventaire.region_systeme });
      paysDeduit = true;
    }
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
      obligations.push({ id: q.id, reference: q.reference, gravite: rep ? rep.gravite : null, reponse: rep ? code : null,
        declenchee: q.declenche_si ? evaluerCondition(q.declenche_si, faits) : false });
    });

    obligations.sort(function (a, b) { return (b.declenchee ? 1 : 0) - (a.declenchee ? 1 : 0); });

    return {
      referentiel: ref.meta.version,
      profil: { pays: String(profil.pays || '').toUpperCase() || null, paysDeduit: paysDeduit, taille: profil.taille || null, secteur: profil.secteur || null },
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
        nomPoste: (saisie.inventaire && saisie.inventaire.format === 'inventaire-poste/1' && saisie.inventaire.nom_poste) || null,
        acces: tableauAcces(saisie.inventaire),
        poste: faits.poste_analyse,
        export: faits.export_analyse,
        faits: faits,
        controles: elements.filter(function (e) { return e.source === 'auto'; }).length
      },
      partiel: partiel,
      couverture: {
        familles: ref.meta.familles.length,
        famillesEvaluees: evaluees,
        famillesNonEvaluees: manquantes,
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

  var Moteur = { evaluer: evaluer, choisirPack: choisirPack, evaluerCondition: evaluerCondition, tableauAcces: tableauAcces, version: '0.1.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports = Moteur;
  else racine.Moteur = Moteur;
})(typeof globalThis !== 'undefined' ? globalThis : this);
