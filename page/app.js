/*
 * Interface du diagnostic. Aucun accès réseau : la page déclare une politique
 * de sécurité (CSP) qui interdit toute connexion sortante.
 * Tout texte venant de l'utilisateur ou d'un fichier importé est inséré avec
 * textContent, jamais comme HTML.
 */
(function () {
  'use strict';
  var REF = window.REFERENTIEL;
  var TX = window.TEXTES;
  var Moteur = window.Moteur;
  var Parc = window.Parc;
  var PAYS = ['FR','BE','LU','DE','AT','NL','IT','ES','PT','IE','DK','SE','FI','PL','CZ','SK','SI','HR','HU','RO','BG','GR','CY','MT','EE','LV','LT',
    'US','CA','GB','CH','NO','MA','DZ','TN','SN','CI','CM','BR','MX','IN','JP','KR','SG','AU','ZA','NG','AE'];

  var etat = {
    langue: (navigator.language || 'fr').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en',
    etape: 0,
    saisie: { profil: { pays: '', taille: '', secteur: '' }, reponses: {}, usages: [], packReponses: {} },
    resultat: null
  };

  // ---------- utilitaires ----------
  function t(cle) { return TX[etat.langue][cle]; }
  function tf(cle, vars) {
    return String(t(cle)).replace(/\{(\w+)\}/g, function (_, k) { return vars[k] === undefined ? '' : String(vars[k]); });
  }
  function L(o) { return o ? (o[etat.langue] || o.fr || '') : ''; }
  function h(tag, attrs, enfants) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'texte') el.textContent = v;
      else if (k === 'classe') el.className = v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (enfants || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function nomPays(code) {
    try { return new Intl.DisplayNames([etat.langue], { type: 'region' }).of(code) || code; } catch (e) { return code; }
  }
  function famille(id) { return REF.meta.familles.filter(function (f) { return f.id === id; })[0]; }
  function packCourant() { return Moteur.choisirPack(REF, etat.saisie.profil.pays); }
  function questionsPack() {
    var p = REF.packs[packCourant().id];
    var pays = String(etat.saisie.profil.pays || '').toUpperCase();
    return p.questions.filter(function (q) { return !q.pays || q.pays.indexOf(pays) !== -1; });
  }
  var compteurId = 0;
  function nouvelId(p) { compteurId++; return p + '-' + compteurId; }

  // ---------- squelette ----------
  var racine = document.getElementById('app');
  var annonce = document.getElementById('annonce');

  function rendre() {
    document.documentElement.lang = etat.langue;
    document.title = t('titre');
    racine.textContent = '';
    racine.appendChild(entete());
    racine.appendChild(fil());
    var main = h('main', { id: 'contenu', tabindex: '-1' });
    var vues = [vueAccueil, vueProfil, vueQuestions, vueUsages, vueObligations, vueResultat, vueRevue, vueQuestionsCles, vueDirection, vueMobile, vuePreuves, vueParc];
    main.appendChild(vues[etat.etape]());
    racine.appendChild(main);
    // Mention exigée par la Licence Snouki : présente sur chaque écran et chaque impression.
    racine.appendChild(h('footer', { classe: 'mention-licence', texte: t('mention_licence') }));
  }

  function aller(etape) {
    etat.etape = etape;
    if (etape === 5) etat.resultat = Moteur.evaluer(REF, etat.saisie);
    rendre();
    var main = document.getElementById('contenu');
    if (main) main.focus();
    annonce.textContent = t('parcours')[POSITION[etape]];
    window.scrollTo(0, 0);
  }

  function entete() {
    return h('header', { classe: 'entete' }, [
      h('div', null, [
        h('p', { classe: 'provisoire', texte: t('nom_provisoire') }),
        h('h1', { texte: t('titre') }),
        h('p', { classe: 'sous-titre', texte: t('sous_titre') })
      ]),
      h('button', { type: 'button', classe: 'lien', texte: t('langue_autre'), lang: etat.langue === 'fr' ? 'en' : 'fr',
        onclick: function () { etat.langue = etat.langue === 'fr' ? 'en' : 'fr'; aller(etat.etape); } })
    ]);
  }

  // Parcours principal : Accueil › Revue automatique › Questions clés › Résultat.
  // Les écrans « Approfondir » (profil, questionnaire complet, usages, obligations) sont rattachés aux questions.
  var POSITION = { 0: 0, 6: 1, 9: 1, 7: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 3, 8: 3, 10: 3, 11: 3 };
  function fil() {
    var ol = h('ol', { classe: 'fil' });
    var pos = POSITION[etat.etape];
    t('parcours').forEach(function (nom, i) {
      ol.appendChild(h('li', { classe: i === pos ? 'actif' : (i < pos ? 'fait' : ''), 'aria-current': i === pos ? 'step' : null, texte: nom }));
    });
    return h('nav', { 'aria-label': t('etapes_label') }, [ol]);
  }

  function navigation(precedent, suivant, libelleSuivant) {
    return h('div', { classe: 'navigation' }, [
      precedent !== null ? h('button', { type: 'button', classe: 'secondaire', texte: t('precedent'), onclick: function () { aller(precedent); } }) : h('span'),
      suivant !== null ? h('button', { type: 'button', classe: 'principal', texte: libelleSuivant || t('suivant'), onclick: function () { aller(suivant); } }) : null
    ]);
  }

  // ---------- 0. accueil ----------
  function vueAccueil() {
    var fichier = h('input', { type: 'file', id: 'import', accept: 'application/json,.json', classe: 'cache', onchange: importer });
    return h('section', { classe: 'carte' }, [
      h('h2', { texte: t('accueil_fait_titre') }),
      h('ul', null, t('accueil_fait').map(function (x) { return h('li', { texte: x }); })),
      h('h2', { texte: t('accueil_jamais_titre') }),
      h('ul', { classe: 'jamais' }, t('accueil_jamais').map(function (x) { return h('li', { texte: x }); })),
      h('div', { classe: 'navigation' }, [
        h('label', { 'for': 'import', classe: 'bouton secondaire', texte: t('importer') }), fichier,
        h('button', { type: 'button', classe: 'principal', texte: t('lancer_revue'), onclick: function () { aller(6); } })
      ]),
      h('p', { classe: 'discret' }, [
        t('ou') + ' ',
        h('button', { type: 'button', classe: 'lien', texte: t('questionnaire_complet'), onclick: function () { aller(1); } })
      ]),
      h('p', { classe: 'discret' }, [
        h('button', { type: 'button', classe: 'lien', texte: t('parc').lien_accueil, onclick: function () { aller(11); } })
      ]),
      h('p', { classe: 'discret', texte: tf('referentiel', { v: REF.meta.version, statut: L(REF.meta.statut) }) })
    ]);
  }

  function importer(ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var lecteur = new FileReader();
    lecteur.onload = function () {
      try {
        var d = JSON.parse(String(lecteur.result));
        if (!d || d.format !== 'diagnostic-ia/1' || !d.saisie || typeof d.saisie !== 'object') throw new Error('format');
        var s = d.saisie;
        etat.saisie = {
          profil: { pays: String((s.profil && s.profil.pays) || ''), taille: String((s.profil && s.profil.taille) || ''), secteur: String((s.profil && s.profil.secteur) || '') },
          reponses: s.reponses && typeof s.reponses === 'object' ? s.reponses : {},
          usages: Array.isArray(s.usages) ? s.usages : [],
          packReponses: s.packReponses && typeof s.packReponses === 'object' ? s.packReponses : {}
        };
        if (s.inventaire && s.inventaire.format === 'inventaire-poste/1') etat.saisie.inventaire = s.inventaire;
        if (s.analyseExport && s.analyseExport.format === 'analyse-export/1') etat.saisie.analyseExport = s.analyseExport;
        if (s.mobile && typeof s.mobile === 'object') etat.saisie.mobile = s.mobile;
        if (s.preuves && typeof s.preuves === 'object') etat.saisie.preuves = s.preuves;
        aller(5);
      } catch (e) {
        annonce.textContent = t('import_erreur');
        window.alert(t('import_erreur'));
      }
    };
    lecteur.readAsText(f);
  }

  // ---------- 1. profil ----------
  function selecteur(id, libelle, valeur, options, surChange) {
    var sel = h('select', { id: id, onchange: function (e) { surChange(e.target.value); } });
    sel.appendChild(h('option', { value: '', texte: '—' }));
    options.forEach(function (o) {
      var opt = h('option', { value: o.v, texte: o.l });
      if (o.v === valeur) opt.selected = true;
      sel.appendChild(opt);
    });
    return h('div', { classe: 'champ' }, [h('label', { 'for': id, texte: libelle }), sel]);
  }
  function vueProfil() {
    var p = etat.saisie.profil;
    var pays = PAYS.map(function (c) { return { v: c, l: nomPays(c) }; })
      .sort(function (a, b) { return a.l.localeCompare(b.l, etat.langue); });
    pays.push({ v: 'ZZ', l: etat.langue === 'fr' ? 'Autre pays' : 'Other country' });
    var tailles = Object.keys(t('tailles')).map(function (k) { return { v: k, l: t('tailles')[k] }; });
    var secteurs = Object.keys(t('secteurs')).map(function (k) { return { v: k, l: t('secteurs')[k] }; });
    return h('section', { classe: 'carte' }, [
      h('h2', { texte: t('profil_titre') }),
      selecteur('pays', t('pays'), p.pays, pays, function (v) { p.pays = v; }),
      selecteur('taille', t('taille'), p.taille, tailles, function (v) { p.taille = v; }),
      selecteur('secteur', t('secteur'), p.secteur, secteurs, function (v) { p.secteur = v; }),
      navigation(0, 2)
    ]);
  }

  // ---------- 2. questions ----------
  function groupeQuestion(q, stock, surChange) {
    var nom = 'q-' + q.id;
    var fs = h('fieldset', { classe: 'question' }, [h('legend', null, [h('span', { classe: 'id', texte: q.id }), ' ', L(q.texte)])]);
    if (q.aide) fs.appendChild(h('p', { classe: 'aide', texte: L(q.aide) }));
    if (q.reference) fs.appendChild(h('p', { classe: 'aide', texte: q.reference }));
    var choix = h('div', { classe: 'choix' });
    q.reponses.forEach(function (r) {
      var id = nouvelId('r');
      var input = h('input', { type: 'radio', name: nom, id: id, value: r.code, onchange: function () { stock[q.id] = r.code; surChange(); } });
      if (stock[q.id] === r.code) input.checked = true;
      choix.appendChild(h('div', { classe: 'option' }, [input, h('label', { 'for': id, texte: L(r.texte) })]));
    });
    fs.appendChild(choix);
    fs.appendChild(h('button', { type: 'button', classe: 'lien petit', texte: t('effacer'), onclick: function () {
      delete stock[q.id];
      Array.prototype.forEach.call(fs.querySelectorAll('input'), function (i) { i.checked = false; });
      surChange();
    } }));
    return fs;
  }
  function vueQuestions() {
    var total = REF.questions.length;
    var compteur = h('p', { classe: 'compteur', 'aria-live': 'polite' });
    function maj() { compteur.textContent = tf('repondues', { n: Object.keys(etat.saisie.reponses).filter(function (k) { return k.indexOf('UE-') !== 0; }).length, t: total }); }
    maj();
    var section = h('section', { classe: 'carte' }, [h('h2', { texte: t('questions_titre') }), h('p', { texte: t('questions_aide') }), compteur]);
    REF.meta.familles.slice().sort(function (a, b) { return a.ordre - b.ordre; }).forEach(function (f) {
      section.appendChild(h('h3', { texte: L(f.libelle) + (f.multiplicateur > 1 ? ' ×' + f.multiplicateur : '') }));
      REF.questions.filter(function (q) { return q.famille === f.id; }).forEach(function (q) {
        section.appendChild(groupeQuestion(q, etat.saisie.reponses, maj));
      });
    });
    section.appendChild(navigation(1, 3));
    return section;
  }

  // ---------- 3. usages ----------
  function vueUsages() {
    var champs = REF.usages.champs;
    var liste = h('div', { classe: 'usages' });
    function majListe() {
      liste.textContent = '';
      if (!etat.saisie.usages.length) { liste.appendChild(h('p', { classe: 'discret', texte: t('aucun_usage') })); return; }
      var ul = h('ul');
      etat.saisie.usages.forEach(function (u, i) {
        ul.appendChild(h('li', null, [
          h('strong', { texte: u.nom }), ' — ' + (u.outil || '') + ' · ' + L(champs.donnees.valeurs[u.donnees]) + ' · ' + L(champs.offre.valeurs[u.offre]) + ' ',
          h('button', { type: 'button', classe: 'lien petit', texte: t('retirer'), onclick: function () { etat.saisie.usages.splice(i, 1); majListe(); } })
        ]));
      });
      liste.appendChild(ul);
    }
    majListe();

    var form = h('form', { classe: 'formulaire-usage', novalidate: true });
    var valeurs = {};
    var erreur = h('p', { classe: 'erreur', 'aria-live': 'assertive' });
    Object.keys(champs).forEach(function (cle) {
      var c = champs[cle];
      var id = nouvelId('u');
      if (c.type === 'texte') {
        form.appendChild(h('div', { classe: 'champ' }, [h('label', { 'for': id, texte: L(c.libelle) }),
          h('input', { type: 'text', id: id, maxlength: '80', placeholder: L(c.exemple), oninput: function (e) { valeurs[cle] = e.target.value; } })]));
      } else if (c.type === 'choix') {
        var opts = Object.keys(c.valeurs).map(function (v) { return { v: v, l: L(c.valeurs[v]) }; });
        form.appendChild(selecteur(id, L(c.libelle), '', opts, function (v) { valeurs[cle] = v; }));
      } else {
        var fs = h('fieldset', { classe: 'oui-non' }, [h('legend', { texte: L(c.libelle) })]);
        [true, false].forEach(function (b) {
          var rid = nouvelId('u');
          fs.appendChild(h('span', { classe: 'option' }, [
            h('input', { type: 'radio', name: 'u-' + cle, id: rid, onchange: function () { valeurs[cle] = b; } }),
            h('label', { 'for': rid, texte: b ? t('oui') : t('non') })]));
        });
        form.appendChild(fs);
      }
    });
    form.appendChild(erreur);
    form.appendChild(h('button', { type: 'submit', classe: 'secondaire', texte: t('ajouter_usage') }));
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nom = String(valeurs.nom || '').trim();
      if (!nom) { erreur.textContent = t('nom_requis'); return; }
      var u = { id: 'usage-' + (etat.saisie.usages.length + 1) + '-' + nom.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20) };
      Object.keys(champs).forEach(function (k) { if (valeurs[k] !== undefined && valeurs[k] !== '') u[k] = k === 'nom' ? nom : valeurs[k]; });
      etat.saisie.usages.push(u);
      erreur.textContent = '';
      aller(3);
    });

    return h('section', { classe: 'carte' }, [
      h('h2', { texte: t('usages_titre') }), h('p', { texte: t('usages_aide') }), liste, form,
      navigation(2, 4)
    ]);
  }

  // ---------- 4. obligations du pack ----------
  function vueObligations() {
    var pack = packCourant();
    var def = REF.packs[pack.id];
    var section = h('section', { classe: 'carte' }, [
      h('h2', { texte: t('obligations_titre') + ' — ' + L(def.libelle) }),
      h('p', { classe: 'avertissement', texte: L(def.avertissement) }),
      h('p', { classe: 'discret', texte: tf('maturite', { m: L(REF.packs.index.maturites[pack.maturite]) }) })
    ]);
    if (pack.aVenir) section.appendChild(h('p', { classe: 'avertissement', texte: L(REF.packs.index.message_a_venir) }));
    var qs = questionsPack();
    if (!qs.length) section.appendChild(h('p', { texte: t('pack_aucune_question') }));
    qs.forEach(function (q) { section.appendChild(groupeQuestion(q, etat.saisie.packReponses, function () {})); });
    section.appendChild(navigation(3, 5, t('voir_resultat')));
    return section;
  }

  // ---------- 5. résultat ----------
  function pastille(g) { return h('span', { classe: 'pastille ' + g, texte: t('gravite_titre')[g] }); }

  function carteMoleculaire(r) {
    var NS = 'http://www.w3.org/2000/svg';
    function s(tag, attrs, texte) {
      var el = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      if (texte) el.textContent = texte;
      return el;
    }
    var n = r.molecules.length;
    var L0 = 640, H0 = 440, cx = L0 / 2, cy = H0 / 2, R = 140;
    var svg = s('svg', { viewBox: '0 0 ' + L0 + ' ' + H0, role: 'img', 'aria-labelledby': 'carte-t carte-d', classe: 'carte-svg' });
    svg.setAttribute('class', 'carte-svg');
    svg.appendChild(s('title', { id: 'carte-t' }, t('carte_titre')));
    svg.appendChild(s('desc', { id: 'carte-d' }, r.molecules.map(function (m) { return m.nom + ' : ' + t('gravite_titre')[m.pire]; }).join(' ; ')));
    r.molecules.forEach(function (m, i) {
      var a = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(n, 1);
      var x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      svg.appendChild(s('line', { x1: cx, y1: cy, x2: x, y2: y, 'class': 'liaison ' + m.pire }));
      var trois = m.regles.some(function (d) { return d.regle === 'U-TROIS-ELEMENTS'; });
      if (trois) svg.appendChild(s('circle', { cx: x, cy: y, r: 34, 'class': 'anneau' }));
      svg.appendChild(s('circle', { cx: x, cy: y, r: 26, 'class': 'atome ' + m.pire }));
      var nom = m.nom.length > 22 ? m.nom.slice(0, 21) + '…' : m.nom;
      var dessous = Math.sin(a) < -0.3 ? -(trois ? 44 : 36) : (trois ? 56 : 48);
      svg.appendChild(s('text', { x: x, y: y + dessous, 'text-anchor': 'middle', 'class': 'etiquette' }, nom));
    });
    svg.appendChild(s('circle', { cx: cx, cy: cy, r: 40, 'class': 'noyau' }));
    svg.appendChild(s('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', 'class': 'etiquette-noyau' }, t('organisation')));
    return svg;
  }

  // ---------- détail concret d'un constat automatique : où, quoi, comment corriger ----------
  function lienConversation(source, id) {
    var modele = (window.DETECTEURS.liens || {})[source];
    if (!modele || !id || !/^[A-Za-z0-9-]{8,64}$/.test(id)) return null;
    return modele.replace('{id}', id);
  }
  function libelleCategorieDonnees(id) {
    var c = window.DETECTEURS.categories.filter(function (x) { return x.id === id; })[0];
    return c ? L(c.libelle) : (id === 'mots-fournis' ? t('f_mots_fournis') : id);
  }
  function boutonCopier(texte) {
    if (!navigator.clipboard) return null;
    var b = h('button', { type: 'button', classe: 'lien petit', texte: t('copier') });
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(texte).then(function () { b.textContent = t('copie'); }, function () {});
    });
    return b;
  }
  function ligne(cle, valeur) {
    if (valeur === null || valeur === undefined || valeur === '' || (Array.isArray(valeur) && !valeur.length)) return null;
    return h('div', { classe: 'detail-ligne' }, [h('dt', { texte: t('champs')[cle] || cle }), h('dd', null, Array.isArray(valeur) ? valeur : [valeur])]);
  }
  function code(texte) { return h('code', { texte: String(texte) }); }

  function rendreElement(item) {
    var dl = h('dl', { classe: 'detail' });
    var ajouter = function (n) { if (n) dl.appendChild(n); };
    if (item.titre !== undefined || item.date !== undefined) {
      var lien = lienConversation(item.source, item.id);
      var titre = item.titre || t('sans_titre');
      ajouter(ligne('conversation', lien
        ? h('a', { href: lien, target: '_blank', rel: 'noopener noreferrer', texte: titre })
        : h('span', { texte: titre })));
      ajouter(ligne('date', item.date));
      ajouter(ligne('categories', (item.categories || []).map(libelleCategorieDonnees).join(', ')));
      ajouter(ligne('types_cles', (item.types_cles || []).join(', ')));
    }
    ajouter(ligne('application', item.application));
    ajouter(ligne('compte', item.compte && REF.iaWeb ? L(REF.iaWeb.comptes[item.compte]) : null));
    ajouter(ligne('entrainement', item.entrainement ? L(item.entrainement) : null));
    ajouter(ligne('export', item.export ? L(item.export) : null));
    ajouter(ligne('outil', item.outil));
    if (item.fichier) ajouter(ligne('fichier', [code(item.fichier), ' ', boutonCopier(item.fichier)]));
    ajouter(ligne('serveur', item.serveur ? code(item.serveur) : null));
    ajouter(ligne('variables', (item.variables || []).length ? item.variables.map(function (v, i) { return h('span', null, [i ? ', ' : '', code(v)]); }) : null));
    ajouter(ligne('commande', item.commande ? code(item.commande) : null));
    ajouter(ligne('paquet', item.paquet ? code(item.paquet) : null));
    ajouter(ligne('proposition', item.proposition ? code(item.proposition) : null));
    ajouter(ligne('hote', item.hote ? code(item.hote) : null));
    ajouter(ligne('portee', item.portee ? (t('acces_fichiers')[item.portee] || item.portee) : null));
    ajouter(ligne('chemins', (item.chemins || []).length ? item.chemins.map(function (c, i) { return h('span', null, [i ? ', ' : '', code(c)]); }) : null));
    ajouter(ligne('variable', item.variable ? code(item.variable) : null));
    if (item.roles) ajouter(ligne('roles', h('ul', null, item.roles.map(function (rl) {
      return h('li', null, [code(rl.serveur), ' — ' + rl.categories.map(function (c) { return t('roles')[c] || c; }).join(', ')]);
    }))));
    if (item.ou && item.ou.length) ajouter(ligne('ou', item.ou.length === 1 && !item.ou[0].variable && !item.ou[0].type
      ? L(item.ou[0].ou)
      : h('ul', null, item.ou.map(function (o) { return h('li', null, [o.variable ? code(o.variable) : (o.type || ''), ' : ' + L(o.ou)]); }))));
    else if (item.ou && item.ou.fr) ajouter(ligne('ou', L(item.ou)));
    return dl;
  }

  function detailsConstat(c) {
    var ctl = REF.controles.controles.filter(function (x) { return x.id === c.id; })[0];
    var items = c.details || [];
    var corps = h('div', { classe: 'detail-corps' });
    if (items.length) {
      var liste = h('ol', { classe: 'detail-elements' });
      items.forEach(function (it) { liste.appendChild(h('li', null, [rendreElement(it)])); });
      corps.appendChild(liste);
    }
    corps.appendChild(h('p', { classe: 'detail-sous-titre', texte: t('etapes_titre') }));
    corps.appendChild(h('ol', { classe: 'etapes' }, L(ctl.etapes).map(function (e) { return h('li', { texte: e }); })));
    return h('details', { classe: 'detail-constat' }, [
      h('summary', { texte: items.length ? tf('details_titre', { n: items.length }) : t('etapes_titre') }),
      corps
    ]);
  }

  function tableSimple(entetes, lignes, classe) {
    var tbl = h('table', { classe: classe || '' }, [h('thead', null, [h('tr', null, entetes.map(function (e) { return h('th', { scope: 'col', texte: e }); }))])]);
    var tb = h('tbody');
    lignes.forEach(function (cells) {
      tb.appendChild(h('tr', null, cells.map(function (c, i) {
        var contenu = typeof c === 'string' ? [c] : c;
        return h(i === 0 ? 'th' : 'td', i === 0 ? { scope: 'row', 'data-col': entetes[0] } : { 'data-col': entetes[i] }, contenu);
      })));
    });
    tbl.appendChild(tb);
    return tbl;
  }

  function enteteEl(r) {
    var date = new Date();
    var d;
    try { d = date.toLocaleString(etat.langue === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' }); } catch (e) { d = date.toISOString().slice(0, 16).replace('T', ' '); }
    return h('div', { classe: 'entete-rapport' }, [
      h('p', null, [h('strong', { texte: r.automatique.nomPoste ? tf('entete_poste', { p: r.automatique.nomPoste }) : t('entete_sans_poste') })]),
      h('p', { classe: 'discret', texte: tf('entete_date', { d: d }) })
    ]);
  }

  function perimetreEl(r) {
    var pv = r.perimetre.verifie, vl = t('verifie_lignes');
    var verifie = [];
    if (r.automatique.poste) {
      verifie.push(vl.applications.replace('{n}', pv.applications));
      verifie.push(vl.commandes.replace('{n}', pv.commandes));
      verifie.push(vl.configurations.replace('{t}', pv.configurationsTrouvees).replace('{n}', pv.configurations));
      verifie.push(vl.reglages.replace('{t}', pv.reglagesTrouves).replace('{n}', pv.reglages));
      verifie.push(vl.cles);
    }
    if (pv.conversations !== null) verifie.push(vl.conversations.replace('{n}', pv.conversations));
    verifie.push(vl.reponses.replace('{n}', pv.reponses).replace('{t}', r.couverture.questions));
    return h('div', { classe: 'perimetre' }, [
      h('h3', { texte: t('perimetre_titre') }),
      h('p', { classe: 'detail-sous-titre', texte: t('verifie_titre') }),
      h('ul', null, verifie.map(function (x) { return h('li', { texte: x }); })),
      h('div', { classe: 'avertissement' }, [
        h('p', { classe: 'detail-sous-titre', texte: t('non_verifie_titre') }),
        h('ul', null, r.perimetre.nonVerifie.map(function (id) {
          return h('li', { texte: L(REF.perimetre.non_verifie.filter(function (x) { return x.id === id; })[0].texte) });
        }))
      ])
    ]);
  }

  function carteEl(r) {
    var bloc = h('div', { classe: 'carte-dangers' }, [h('h3', { texte: t('carte_titre') })]);
    var col = t('carte_colonnes');
    Object.keys(REF.carte.groupes).forEach(function (gid) {
      bloc.appendChild(h('p', { classe: 'detail-sous-titre', texte: L(REF.carte.groupes[gid]) }));
      bloc.appendChild(tableSimple([col.danger, col.etat, col.comment], r.carte.filter(function (c) { return c.groupe === gid; }).map(function (c) {
        var d = REF.carte.dangers.filter(function (x) { return x.id === c.id; })[0];
        var badge = c.etat === 'non-evalue' ? h('span', { classe: 'pastille na', texte: t('carte_etats')['non-evalue'] }) : pastille(c.etat);
        return [L(d.libelle), [badge], c.etat === 'non-evalue' ? L(d.pour_evaluer) : '—'];
      }), 'table-carte'));
    });
    return bloc;
  }

  function pilotageEl(r) {
    var bloc = h('div', { classe: 'pilotage' }, [h('h3', { texte: t('pilotage_titre') }), h('p', { classe: 'aide', texte: t('pilotage_intro') })]);
    var mols = r.automatique.molecules || [];
    var k = ['tache', 'donnees', 'outils', 'budget', 'trace'];
    if (mols.length) bloc.appendChild(tableSimple(['IA', t('colonne_decision')].concat(k.map(function (x) { return t('conditions')[x]; })).concat([t('colonne_raisons')]),
      mols.map(function (m) {
        return [m.outil, [h('strong', { texte: t('decision')[m.decision] })]]
          .concat(k.map(function (x) { return t('conditions_etats')[m.conditions[x]]; }))
          .concat([m.raisons.length ? m.raisons.map(function (x) { return t('raisons')[x]; }).join(' ; ') : (m.pret ? t('pret_oui') : t('pret_non'))]);
      }), 'table-acces'));
    bloc.appendChild(h('p', { classe: 'detail-sous-titre', texte: t('indicateurs_titre') }));
    bloc.appendChild(tableSimple([t('colonne_indicateur'), t('colonne_comment'), t('colonne_etat')], r.pilotage.indicateurs.map(function (x) {
      var d = REF.pilotage.indicateurs.filter(function (y) { return y.id === x.id; })[0];
      return [L(d.libelle), L(d.comment), t('indicateurs_etats')[x.etat]];
    }), 'table-carte'));
    bloc.appendChild(h('p', { classe: 'detail-sous-titre', texte: t('roles_titre') }));
    bloc.appendChild(tableSimple([t('colonne_role'), t('colonne_question'), t('colonne_etat')], r.pilotage.roles.map(function (x) {
      var d = REF.pilotage.roles.filter(function (y) { return y.id === x.id; })[0];
      return [L(d.libelle), L(d.question), t('roles_etats')[x.etat]];
    }), 'table-carte'));
    return bloc;
  }

  // Carte « qui peut atteindre quoi » : chaque IA à gauche (nom et décision écrits),
  // ce qu'elle peut atteindre à droite (en clair), liens colorés selon le danger.
  var RESSOURCES = ['disque', 'dossier-personnel', 'dossiers', 'dossier-de-travail', 'lecture-dossier', 'ce-que-vous-donnez', 'donnees', 'exterieur', 'envoi', 'commandes', 'aucun'];
  function carteMoleculairePoste(r) {
    var NS = 'http://www.w3.org/2000/svg';
    var s = function (tag, attrs, texte) {
      var el = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      if (texte) el.textContent = texte;
      return el;
    };
    var mols = r.automatique.molecules || [];
    if (!mols.length) return null;
    var acces = {};
    (r.automatique.acces || []).forEach(function (a) { acces[a.outil] = a; });
    // Liens IA -> ressource, avec leur niveau : rouge (dangereux), orange (à surveiller), gris (limité).
    var liens = [];
    mols.forEach(function (m) {
      var a = acces[m.outil] || {};
      var ajoute = function (res, niveau) { liens.push({ outil: m.outil, res: res, niveau: niveau }); };
      if (a.fichiers) ajoute(a.fichiers, a.fichiers === 'disque' || a.fichiers === 'dossier-personnel' ? 'rouge' : a.fichiers === 'ce-que-vous-donnez' ? 'orange' : 'gris');
      if ((a.donnees || []).length) ajoute('donnees', 'orange');
      if (a.exterieur) ajoute('exterieur', a.troisElements ? 'rouge' : 'orange');
      if (a.envoi) ajoute('envoi', a.troisElements ? 'rouge' : 'orange');
      if (a.commandes) ajoute('commandes', a.validation === 'jamais' ? 'rouge' : 'gris');
    });
    var presentes = RESSOURCES.filter(function (res) { return liens.some(function (l) { return l.res === res; }); });
    var lib = t('carte_ressources');
    var W = 760, ligne = 64, haut = 50;
    var H = haut + Math.max(mols.length, presentes.length) * ligne + 10;
    var yIA = function (i) { return haut + i * ligne + (Math.max(mols.length, presentes.length) - mols.length) * ligne / 2 + 20; };
    var yRes = function (i) { return haut + i * ligne + (Math.max(mols.length, presentes.length) - presentes.length) * ligne / 2 + 20; };
    var xIA = 170, xRes = 480;
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': 'cp-t cp-d', 'class': 'carte-svg carte-acces' });
    svg.appendChild(s('title', { id: 'cp-t' }, t('carte_poste_titre')));
    svg.appendChild(s('desc', { id: 'cp-d' }, liens.map(function (l) { return l.outil + ' → ' + lib[l.res]; }).join(' ; ')));
    svg.appendChild(s('text', { x: xIA, y: 24, 'text-anchor': 'middle', 'class': 'entete-colonne' }, t('carte_col_ia')));
    svg.appendChild(s('text', { x: xRes + 120, y: 24, 'text-anchor': 'middle', 'class': 'entete-colonne' }, t('carte_col_acces')));
    // liens d'abord (sous les nœuds)
    liens.forEach(function (l) {
      var y1 = yIA(mols.map(function (m) { return m.outil; }).indexOf(l.outil));
      var y2 = yRes(presentes.indexOf(l.res));
      var p = s('path', { d: 'M' + (xIA + 24) + ',' + y1 + ' C' + (xIA + 160) + ',' + y1 + ' ' + (xRes - 140) + ',' + y2 + ' ' + xRes + ',' + y2, 'class': 'lien-acces ' + l.niveau });
      p.appendChild(s('title', null, l.outil + ' → ' + lib[l.res]));
      svg.appendChild(p);
    });
    mols.forEach(function (m, i) {
      var y = yIA(i);
      var couleur = m.decision === 'arreter' ? 'rouge' : m.decision === 'reduire' ? 'orange' : 'vert';
      var a = acces[m.outil] || {};
      if (a.troisElements) svg.appendChild(s('circle', { cx: xIA, cy: y, r: 31, 'class': 'anneau' }));
      svg.appendChild(s('circle', { cx: xIA, cy: y, r: 22, 'class': 'atome ' + couleur }));
      svg.appendChild(s('text', { x: xIA - 34, y: y - 3, 'text-anchor': 'end', 'class': 'nom-ia' }, m.outil.length > 18 ? m.outil.slice(0, 17) + '…' : m.outil));
      svg.appendChild(s('text', { x: xIA - 34, y: y + 15, 'text-anchor': 'end', 'class': 'decision-ia ' + couleur }, t('decision_courte')[m.decision]));
    });
    presentes.forEach(function (res, i) {
      var y = yRes(i);
      var danger = liens.some(function (l) { return l.res === res && l.niveau === 'rouge'; });
      svg.appendChild(s('rect', { x: xRes, y: y - 18, width: 268, height: 36, rx: 8, 'class': 'boite-ressource' + (danger ? ' danger' : '') }));
      svg.appendChild(s('text', { x: xRes + 12, y: y + 5, 'class': 'texte-ressource' }, lib[res]));
    });
    // Une phrase par IA, sous la carte.
    var phrases = h('ul', { classe: 'phrases-ia' }, mols.map(function (m) {
      var a = acces[m.outil] || {};
      var atteint = liens.filter(function (l) { return l.outil === m.outil; }).map(function (l) { return lib[l.res].toLowerCase(); });
      var pourquoi = m.raisons.length ? m.raisons.map(function (x) { return t('raisons')[x]; }).join(' ; ') : t('rien_a_signaler');
      pourquoi = pourquoi.charAt(0).toUpperCase() + pourquoi.slice(1);
      var validation = a.validation && a.validation !== 'sans-objet' ? ' ' + tf('phrase_validation', { v: (t('acces_validation')[a.validation] || '').toLowerCase() }) : '';
      return h('li', null, [
        h('strong', { texte: m.outil }), ' — ',
        h('span', { classe: 'decision-texte ' + (m.decision === 'arreter' ? 'rouge' : m.decision === 'reduire' ? 'orange' : 'vert'), texte: t('decision')[m.decision] }),
        '. ' + tf('phrase_atteint', { liste: atteint.join(', ') || '—' }) + validation + ' ' + pourquoi + '.'
      ]);
    }));
    var legende = h('p', { classe: 'legende-capacites' }, [
      h('span', { classe: 'legende-cap' }, [h('span', { classe: 'trait rouge', 'aria-hidden': 'true' }), t('legende_rouge')]),
      h('span', { classe: 'legende-cap' }, [h('span', { classe: 'trait orange', 'aria-hidden': 'true' }), t('legende_orange')]),
      h('span', { classe: 'legende-cap' }, [h('span', { classe: 'trait gris', 'aria-hidden': 'true' }), t('legende_gris')])
    ]);
    return h('div', { classe: 'carte-poste' }, [h('h3', { texte: t('carte_poste_titre') }), h('p', { classe: 'aide', texte: t('carte_poste_aide') }), svg, legende, phrases]);
  }

  function libelleCourt(id) {
    var ctl = REF.controles.controles.filter(function (x) { return x.id === id; })[0];
    if (ctl) return L(ctl.texte);
    var mv = REF.mobile.verifications.filter(function (x) { return x.id === id; })[0];
    if (mv) return L(mv.texte);
    var q = REF.questions.filter(function (x) { return x.id === id; })[0];
    if (q) return L(q.texte);
    var base = id.split('@')[0];
    var rg = REF.usages.regles.filter(function (x) { return x.id === base; })[0];
    return rg ? L(rg.texte) + (id.indexOf('@') !== -1 ? ' (' + id.split('@')[1] + ')' : '') : id;
  }

  function evolutionEl(r) {
    var bloc = h('div', { classe: 'evolution' });
    if (etat.precedent) {
      var ev = Moteur.comparer(etat.precedent.resultat, r);
      var date = t('evolution_date_inconnue');
      if (etat.precedent.date) { try { date = new Date(etat.precedent.date).toLocaleDateString(etat.langue === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long' }); } catch (e) { date = String(etat.precedent.date).slice(0, 10); } }
      var signe = ev.ecart === null ? '' : ev.ecart > 0 ? '+' + ev.ecart : String(ev.ecart);
      bloc.appendChild(h('h3', { texte: t('evolution_titre').replace('{d}', date) }));
      bloc.appendChild(h('p', { classe: 'evolution-score ' + (ev.ecart > 0 ? 'mieux' : ev.ecart < 0 ? 'pire' : ''), texte: t('evolution_score').replace('{a}', ev.scoreAvant === null ? '—' : ev.scoreAvant).replace('{b}', ev.scoreApres === null ? '—' : ev.scoreApres).replace('{e}', signe) }));
      [['evolution_corriges', ev.corriges, 'vert'], ['evolution_nouveaux', ev.nouveaux, 'rouge'], ['evolution_persistants', ev.persistants, 'orange']].forEach(function (b) {
        if (!b[1].length) return;
        bloc.appendChild(h('p', { classe: 'detail-sous-titre', texte: t(b[0]) + ' (' + b[1].length + ')' }));
        bloc.appendChild(h('ul', { classe: 'constats' }, b[1].map(function (id) { return h('li', null, [h('span', { classe: 'pastille ' + b[2], texte: t('evolution_badges')[b[0]] }), ' ', libelleCourt(id)]); })));
      });
      var changes = ev.carte.filter(function (c) { return c.sens !== 'egal'; });
      if (changes.length) {
        bloc.appendChild(h('p', { classe: 'detail-sous-titre', texte: t('evolution_carte') }));
        bloc.appendChild(h('ul', null, changes.map(function (c) {
          var d = REF.carte.dangers.filter(function (x) { return x.id === c.id; })[0];
          return h('li', { texte: L(d.libelle) + ' : ' + t('carte_etats')[c.avant] + ' → ' + t('carte_etats')[c.apres] + ' (' + t('evolution_sens')[c.sens] + ')' });
        })));
      }
      if (ev.decisions.length) {
        bloc.appendChild(h('p', { classe: 'detail-sous-titre', texte: t('evolution_decisions') }));
        bloc.appendChild(h('ul', null, ev.decisions.map(function (x) {
          return h('li', { texte: x.outil + ' : ' + (x.avant ? t('decision')[x.avant] : t('evolution_absent')) + ' → ' + (x.apres ? t('decision')[x.apres] : t('evolution_absent')) });
        })));
      }
    }
    var fichier = h('input', { type: 'file', id: 'r-precedent', accept: 'application/json,.json', onchange: function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      lireJson(f, function (d) {
        if (!d || !d.resultat || !Array.isArray(d.resultat.constats)) { window.alert(t('comparer_erreur')); return; }
        etat.precedent = { resultat: d.resultat, date: d.date || null };
        aller(5);
      }, function (m) { window.alert(m); });
    } });
    bloc.appendChild(h('div', { classe: 'champ' }, [h('label', { 'for': 'r-precedent', texte: t('comparer') }), h('p', { classe: 'aide', texte: t('comparer_aide') }), fichier]));
    return bloc;
  }

  function tableauAccesEl(r) {
    var lignes = r.automatique.acces || [];
    var titre = r.automatique.nomPoste ? tf('acces_titre_poste', { p: r.automatique.nomPoste }) : t('acces_titre');
    var bloc = h('div', { classe: 'acces' }, [h('h3', { texte: titre })]);
    if (!lignes.length) { bloc.appendChild(h('p', { texte: t('acces_aucun') })); return bloc; }
    var col = t('acces_colonnes');
    var on = function (b) { return b ? t('oui_court') : t('non_court'); };
    var tbl = h('table', { classe: 'table-acces' }, [h('thead', null, [h('tr', null,
      ['outil', 'type', 'fichiers', 'donnees', 'commandes', 'exterieur', 'envoi', 'validation'].map(function (k) { return h('th', { scope: 'col', texte: col[k] }); }))])]);
    var tb = h('tbody');
    lignes.forEach(function (l) {
      var fichiers = t('acces_fichiers')[l.fichiers] || l.fichiers;
      tb.appendChild(h('tr', { classe: l.alerte ? 'ligne-alerte' : '' }, [
        h('th', { scope: 'row', 'data-col': col.outil }, [l.alerte ? pastille('rouge') : null, l.alerte ? ' ' : '', l.outil]),
        h('td', { 'data-col': col.type, texte: t('acces_types')[l.type] || l.type }),
        h('td', { 'data-col': col.fichiers }, [fichiers].concat(l.chemins.length ? [h('br'), h('span', { classe: 'discret', texte: l.chemins.join(', ') })] : [])),
        h('td', { 'data-col': col.donnees, texte: l.donnees.length ? l.donnees.join(', ') : '—' }),
        h('td', { 'data-col': col.commandes, texte: on(l.commandes) }),
        h('td', { 'data-col': col.exterieur, texte: on(l.exterieur) }),
        h('td', { 'data-col': col.envoi, texte: on(l.envoi) }),
        h('td', { 'data-col': col.validation, texte: t('acces_validation')[l.validation] || l.validation })
      ]));
    });
    tbl.appendChild(tb);
    bloc.appendChild(tbl);
    var inv = etat.saisie.inventaire;
    if (inv && inv.systeme === 'macos') bloc.appendChild(h('p', { classe: 'avertissement', texte: t('acces_macos') }));
    return bloc;
  }

  function preuve(controle, faits) {
    return L(controle.preuve).replace(/\{(\w+)\}/g, function (_, k) { return faits[k] === undefined ? '' : String(faits[k]); });
  }

  function libelleConstat(c, r) {
    r = r || etat.resultat;
    if (c.source === 'mobile') {
      var v = REF.mobile.verifications.filter(function (x) { return x.id === c.id; })[0];
      return { titre: L(v.texte), sous: t('trouve_smartphone') + ' : ' + L(v.pourquoi) };
    }
    if (c.source === 'auto') {
      var ctl = REF.controles.controles.filter(function (x) { return x.id === c.id; })[0];
      return { titre: L(ctl.texte), sous: t('trouve_par_revue') + ' : ' + preuve(ctl, r.automatique.faits) };
    }
    if (c.source === 'question') {
      var q = REF.questions.filter(function (x) { return x.id === c.id; })[0];
      return { titre: L(q.texte), sous: c.id };
    }
    var regle = REF.usages.regles.filter(function (x) { return x.id === c.regle; })[0];
    var m = r.molecules.filter(function (x) { return x.id === c.usage; })[0];
    return { titre: L(regle.texte), sous: (m ? m.nom : c.usage) + ' · ' + c.regle };
  }

  function vueResultat() {
    var r = etat.resultat;
    var section = h('section', { classe: 'carte resultat' }, [h('h2', { texte: t('resultat_titre') }), enteteEl(r)]);

    var niveau = REF.meta.score.niveaux.filter(function (n) { return n.id === r.niveau; })[0];
    section.appendChild(h('div', { classe: 'score-bloc niveau-' + (r.niveau || 'aucun') }, [
      h('p', { classe: 'score-valeur' }, [h('span', { classe: 'nombre', texte: r.score === null ? '—' : String(r.score) }), h('span', { classe: 'sur', texte: ' ' + t('sur_100') })]),
      h('p', { classe: 'score-niveau', texte: r.partiel ? L(REF.meta.score.couverture.libelle) : (niveau ? L(niveau.libelle) : t('non_evalue')) })
    ]));
    if (r.partiel) {
      var couv = REF.meta.score.couverture;
      section.appendChild(h('div', { classe: 'avertissement' }, [
        h('p', { texte: L(couv.explication).replace('{n}', r.couverture.famillesEvaluees.length).replace(/\{t\}/g, r.couverture.familles).replace('{min}', couv.familles_min) }),
        h('p', { classe: 'detail-sous-titre', texte: t('pour_completer') }),
        h('ul', null, r.couverture.famillesNonEvaluees.map(function (id) {
          var f = famille(id);
          return h('li', null, [h('strong', { texte: L(f.libelle) }), ' : ' + L(f.pour_evaluer)]);
        })),
        h('div', { classe: 'navigation actions' }, [
          h('button', { type: 'button', classe: 'secondaire', texte: t('revue_titre'), onclick: function () { aller(6); } }),
          h('button', { type: 'button', classe: 'secondaire', texte: t('cles_titre'), onclick: function () { aller(7); } })
        ])
      ]));
    }
    section.appendChild(h('p', { classe: 'sources' }, [
      h('span', { classe: 'pastille ' + (r.automatique.poste ? 'vert' : 'na'), texte: r.automatique.poste ? t('source_poste_oui') : t('source_poste_non') }), ' ',
      h('span', { classe: 'pastille ' + (r.automatique.export ? 'vert' : 'na'), texte: r.automatique.export ? t('source_export_oui') : t('source_export_non') }), ' ',
      h('span', { classe: 'pastille na', texte: tf('source_questions', { n: r.couverture.repondues }) })
    ]));
    section.appendChild(evolutionEl(r));
    section.appendChild(perimetreEl(r));
    section.appendChild(carteEl(r));
    if (r.automatique.poste) section.appendChild(tableauAccesEl(r));
    var carteP = carteMoleculairePoste(r);
    if (carteP) section.appendChild(carteP);
    section.appendChild(pilotageEl(r));
    if (r.plafondsAppliques.length && r.score < r.scoreBrut) {
      // Seul le plafond le plus bas s'applique réellement : c'est lui qu'on explique.
      var decisif = r.plafondsAppliques
        .map(function (id) { return REF.meta.score.plafonds.filter(function (x) { return x.id === id; })[0]; })
        .sort(function (a, b) { return a.plafond - b.plafond; })[0];
      section.appendChild(h('div', { classe: 'avertissement' }, [
        h('strong', { texte: t('plafond') }), h('p', { texte: L(decisif.explication) }),
        h('p', { classe: 'discret', texte: tf('score_brut', { s: r.scoreBrut }) })]));
    }

    // Actions prioritaires
    if (r.actionsPrioritaires.length) {
      section.appendChild(h('h3', { texte: t('prioritaires_titre') }));
      section.appendChild(h('ol', { classe: 'prioritaires' }, r.actionsPrioritaires.map(function (id) {
        var a = REF.actions[id];
        return h('li', null, [h('strong', { texte: L(a.titre) }), h('p', { texte: L(a.detail) })]);
      })));
    }

    // Familles
    section.appendChild(h('h3', { texte: t('familles_titre') }));
    var tab = h('div', { classe: 'familles' });
    REF.meta.familles.forEach(function (f) {
      var sf = r.familles[f.id];
      var barre = h('span', { classe: 'barre-rempli' });
      if (sf.score !== null) barre.style.width = sf.score + '%';
      tab.appendChild(h('div', { classe: 'famille' }, [
        h('span', { classe: 'famille-nom', texte: L(f.libelle) + (f.multiplicateur > 1 ? ' ×' + f.multiplicateur : '') }),
        h('span', { classe: 'barre', 'aria-hidden': 'true' }, [barre]),
        h('span', { classe: 'famille-score', texte: sf.score === null ? t('non_evalue') : sf.score + ' / 100' })
      ]));
    });
    section.appendChild(tab);

    // Carte et décisions
    if (r.molecules.length) {
      section.appendChild(h('h3', { texte: t('carte_titre') }));
      section.appendChild(h('p', { classe: 'aide', texte: t('carte_aide') }));
      section.appendChild(carteMoleculaire(r));
      section.appendChild(h('h3', { texte: t('molecules_titre') }));
      var tbl = h('table', null, [h('thead', null, [h('tr', null, [h('th', { scope: 'col', texte: t('usage_inconnu') }), h('th', { scope: 'col', texte: t('gravite_titre').rouge + ' / ' + t('gravite_titre').orange }), h('th', { scope: 'col', texte: t('colonne_decision') })])])]);
      var tb = h('tbody');
      r.molecules.forEach(function (m) {
        tb.appendChild(h('tr', null, [
          h('th', { scope: 'row', texte: m.nom }),
          h('td', null, [pastille(m.pire), m.regles.length ? h('ul', { classe: 'regles' }, m.regles.map(function (d) {
            var regle = REF.usages.regles.filter(function (x) { return x.id === d.regle; })[0];
            return h('li', { texte: L(regle.texte) });
          })) : null]),
          h('td', { texte: t('decision')[m.decision] })
        ]));
      });
      tbl.appendChild(tb);
      section.appendChild(tbl);
    }

    // Constats
    section.appendChild(h('h3', { texte: t('constats_titre') }));
    if (!r.constats.length) section.appendChild(h('p', { texte: t('aucun_constat') }));
    else section.appendChild(h('ul', { classe: 'constats' }, r.constats.map(function (c) {
      var lib = libelleConstat(c);
      return h('li', null, [pastille(c.gravite), ' ', h('span', { texte: lib.titre }), h('span', { classe: 'discret', texte: ' — ' + lib.sous + ' · ' + L(famille(c.famille).libelle) }),
        c.source === 'auto' ? detailsConstat(c) : null]);
    })));

    // Plan
    if (r.plan.length) {
      section.appendChild(h('h3', { texte: t('plan_titre') }));
      [1, 2, 3, 4].forEach(function (s) {
        var items = r.plan.filter(function (p) { return p.semaine === s; });
        if (!items.length) return;
        section.appendChild(h('h4', { texte: tf('semaine', { n: s }) }));
        section.appendChild(h('ul', null, items.map(function (p) {
          var a = REF.actions[p.action];
          return h('li', null, [h('strong', { texte: L(a.titre) }), h('span', { classe: 'discret', texte: ' (' + p.constats.length + ')' }), h('p', { texte: L(a.detail) })]);
        })));
      });
    }

    // Analyse RGPD / droit du territoire : obligations déclenchées par la revue, puis les autres.
    var packDef = REF.packs[r.pack.id];
    section.appendChild(h('h3', { texte: (packDef.libelle_analyse ? L(packDef.libelle_analyse) : t('obligations_resultat_titre')) + (r.profil.pays ? ' — ' + L(packDef.libelle) : '') }));
    if (!r.profil.pays) {
      section.appendChild(h('p', null, [t('pays_manquant') + ' ',
        h('button', { type: 'button', classe: 'lien', texte: t('cles_titre'), onclick: function () { aller(7); } })]));
    } else {
      section.appendChild(h('p', null, [
        tf('pays_affiche', { p: nomPays(r.profil.pays) }) + (r.profil.paysDeduit ? ' ' + t('pays_deduit') + ' ' : ' '),
        r.profil.paysDeduit ? h('button', { type: 'button', classe: 'lien', texte: t('modifier_pays'), onclick: function () { aller(7); } }) : null
      ]));
      section.appendChild(h('p', { classe: 'discret', texte: tf('maturite', { m: L(REF.packs.index.maturites[r.pack.maturite]) }) + '. ' + L(packDef.avertissement) }));
      if (r.pack.aVenir) section.appendChild(h('p', { classe: 'avertissement', texte: L(REF.packs.index.message_a_venir) }));
      var declenchees = r.pack.obligations.filter(function (o) { return o.declenchee || o.gravite === 'rouge' || o.gravite === 'orange'; });
      var autres = r.pack.obligations.filter(function (o) { return declenchees.indexOf(o) === -1 && o.gravite !== 'vert' && o.gravite !== 'na'; });
      var question = function (o) { return packDef.questions.filter(function (x) { return x.id === o.id; })[0]; };
      // Chaque obligation : le danger concret d'abord, puis l'article, la question à vérifier et l'action.
      var obligation = function (o, avecPourquoi) {
        var q = question(o);
        return h('li', { classe: 'obligation' }, [
          o.gravite ? pastille(o.gravite) : h('span', { classe: 'pastille orange', texte: t('a_verifier') }), ' ',
          h('strong', { texte: q.reference }),
          q.danger ? h('p', null, [h('strong', { texte: t('danger') + ' ' }), L(q.danger)]) : null,
          avecPourquoi && o.declenchee && q.motif ? h('p', null, [h('strong', { texte: t('pourquoi') + ' ' }), L(q.motif)]) : null,
          h('p', { classe: 'discret' }, [h('strong', { texte: t('a_verifier_question') + ' ' }), L(q.texte)]),
          o.gravite !== 'vert' ? h('p', null, [h('strong', { texte: t('a_faire') + ' ' }), L(q.action)]) : null
        ]);
      };
      if (declenchees.length) {
        section.appendChild(h('p', { classe: 'detail-sous-titre', texte: tf('obligations_declenchees', { n: declenchees.length }) }));
        section.appendChild(h('ul', { classe: 'constats' }, declenchees.map(function (o) { return obligation(o, true); })));
      }
      if (autres.length) section.appendChild(h('details', { classe: 'detail-constat' }, [
        h('summary', { texte: tf('obligations_a_verifier', { n: autres.length }) }),
        h('ul', { classe: 'constats' }, autres.map(function (o) { return obligation(o, false); }))
      ]));
      if (!r.pack.obligations.length) section.appendChild(h('p', { classe: 'avertissement', texte: L(packDef.avertissement) }));
    }
    section.appendChild(h('p', { classe: 'discret', texte: tf('couverture', { r: r.couverture.repondues, t: r.couverture.questions, u: r.couverture.usages }) }));
    section.appendChild(h('p', { classe: 'discret', texte: tf('referentiel', { v: r.referentiel, statut: L(REF.meta.statut) }) }));

    section.appendChild(h('div', { classe: 'navigation actions' }, [
      h('button', { type: 'button', classe: 'secondaire', texte: t('approfondir'), onclick: function () { aller(1); } }),
      h('button', { type: 'button', classe: 'secondaire', texte: t('imprimer'), onclick: function () { window.print(); } }),
      h('button', { type: 'button', classe: 'principal', texte: t('exporter'), onclick: exporter }),
      h('button', { type: 'button', classe: 'secondaire', texte: t('telecharger_rgpd'), onclick: telechargerRgpd }),
      h('button', { type: 'button', classe: 'secondaire', texte: t('synthese_direction'), onclick: function () { aller(8); } }),
      h('button', { type: 'button', classe: 'secondaire', texte: t('preuves_bouton'), onclick: function () { aller(10); } }),
      h('button', { type: 'button', classe: 'lien', texte: t('nouveau'), onclick: function () {
        etat.saisie = { profil: { pays: '', taille: '', secteur: '' }, reponses: {}, usages: [], packReponses: {} };
        aller(0);
      } })
    ]));
    return section;
  }

  // ---------- 6. revue automatique ----------
  var TAILLE_MAX_F = 200 * 1024 * 1024;

  function lireJson(fichier, quandPret, quandErreur) {
    if (fichier.size > TAILLE_MAX_F) { quandErreur(t('f_trop_gros')); return; }
    var lecteur = new FileReader();
    lecteur.onload = function () {
      var d;
      try { d = JSON.parse(String(lecteur.result)); } catch (e) { quandErreur(t('f_illisible')); return; }
      lecteur = null;
      quandPret(d);
    };
    lecteur.readAsText(fichier);
  }

  // Constats établis par la revue seule, calculés par le moteur, affichés au fil de l'eau.
  function constatsRevue(zone) {
    zone.textContent = '';
    var s = etat.saisie;
    if (!s.inventaire && !s.analyseExport && !s.mobile && !s.iaWeb) return;
    var r = Moteur.evaluer(REF, { profil: s.profil, inventaire: s.inventaire, analyseExport: s.analyseExport, mobile: s.mobile, iaWeb: s.iaWeb });
    var auto = r.constats.filter(function (c) { return c.source === 'auto' || c.source === 'mobile'; });
    zone.appendChild(h('h3', { texte: tf('revue_trouve', { n: auto.length }) }));
    if (s.inventaire || (s.iaWeb && s.iaWeb.length)) zone.appendChild(tableauAccesEl(r));
    if (!auto.length) { zone.appendChild(h('p', { texte: t('revue_rien') })); return; }
    zone.appendChild(h('ul', { classe: 'constats' }, auto.map(function (c) {
      var lib = libelleConstat(c, r);
      return h('li', null, [pastille(c.gravite), ' ', h('span', { texte: lib.titre }), h('p', { classe: 'discret', texte: lib.sous }), c.source === 'auto' ? detailsConstat(c) : null]);
    })));
  }

  function resumeInventaire(inv) {
    var serveurs = 0, distants = 0;
    (inv.configurations || []).forEach(function (c) { serveurs += (c.serveurs || []).length; distants += c.nb_distants || 0; });
    return tf('poste_resume', {
      apps: (inv.applications || []).length + (inv.commandes || []).length,
      confs: (inv.configurations || []).length, serveurs: serveurs, distants: distants,
      cles: (inv.variables_cles || []).length
    });
  }

  function vueRevue() {
    var DEF = window.DETECTEURS;
    var zoneConstats = h('div', { 'aria-live': 'polite' });

    // A. Ce poste
    var etatPoste = h('p', { classe: 'etat-chargement', 'aria-live': 'polite', texte: etat.saisie.inventaire ? resumeInventaire(etat.saisie.inventaire) : '' });
    var fichierPoste = h('input', { type: 'file', id: 'r-poste', accept: 'application/json,.json', onchange: function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      lireJson(f, function (d) {
        if (!d || d.format !== 'inventaire-poste/1') { etatPoste.textContent = t('poste_mauvais_fichier'); return; }
        etat.saisie.inventaire = d;
        etatPoste.textContent = resumeInventaire(d);
        constatsRevue(zoneConstats);
      }, function (m) { etatPoste.textContent = m; });
    } });

    // A bis. IA utilisées dans le navigateur : la revue ne les voit pas (elle ne lit jamais le
    // navigateur), l'utilisateur les déclare d'un clic.
    function blocIaWeb() {
      var bloc = h('div', { classe: 'bloc-revue' }, [h('h3', { texte: t('web_titre') }), h('p', { texte: t('web_intro') })]);
      var liste = etat.saisie.iaWeb;
      function maj() { constatsRevue(zoneConstats); }
      function trouver(id) { return (etat.saisie.iaWeb || []).filter(function (x) { return x.id === id; })[0]; }
      var aucune = h('input', { type: 'checkbox', id: 'web-aucune', checked: Array.isArray(liste) && !liste.length, onchange: function (e) {
        if (e.target.checked) {
          etat.saisie.iaWeb = [];
          Array.prototype.forEach.call(bloc.querySelectorAll('input[data-web]'), function (c) { c.checked = false; });
          Array.prototype.forEach.call(bloc.querySelectorAll('select[data-web]'), function (s) { s.disabled = true; });
        } else delete etat.saisie.iaWeb;
        maj();
      } });
      var ul = h('ul', { classe: 'choix-web' });
      REF.iaWeb.services.forEach(function (s) {
        var deja = trouver(s.id);
        var sel = h('select', { 'data-web': s.id, 'aria-label': tf('web_compte_pour', { ia: s.nom }), disabled: !deja, onchange: function (e) {
          var x = trouver(s.id); if (x) { x.compte = e.target.value; maj(); }
        } }, Object.keys(REF.iaWeb.comptes).map(function (k) { return h('option', { value: k, selected: deja && deja.compte === k, texte: L(REF.iaWeb.comptes[k]) }); }));
        var id = 'web-' + s.id;
        var cb = h('input', { type: 'checkbox', id: id, 'data-web': s.id, checked: !!deja, onchange: function (e) {
          if (!Array.isArray(etat.saisie.iaWeb)) etat.saisie.iaWeb = [];
          etat.saisie.iaWeb = etat.saisie.iaWeb.filter(function (x) { return x.id !== s.id; });
          if (e.target.checked) { etat.saisie.iaWeb.push({ id: s.id, compte: sel.value }); aucune.checked = false; }
          sel.disabled = !e.target.checked;
          maj();
        } });
        ul.appendChild(h('li', null, [cb, ' ', h('label', { 'for': id, texte: s.nom }), ' ', sel]));
      });
      bloc.appendChild(ul);
      bloc.appendChild(h('p', null, [aucune, ' ', h('label', { 'for': 'web-aucune', texte: t('web_aucune') })]));
      bloc.appendChild(h('p', { classe: 'aide', texte: t('web_garantie') }));
      return bloc;
    }

    // B. Les conversations
    var etatExport = h('p', { classe: 'etat-chargement', 'aria-live': 'polite' });
    var mots = h('textarea', { id: 'r-mots', rows: '2', autocomplete: 'off', spellcheck: 'false' });
    var fichierExport = h('input', { type: 'file', id: 'r-export', accept: 'application/json,.json', onchange: function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      etatExport.textContent = t('f_analyse_en_cours');
      lireJson(f, function (d) {
        var res;
        if (d && d.format === 'analyse-export/1') res = d; // analyse déjà faite par le script
        else {
          var listeMots = String(mots.value || '').split(/\r?\n/).map(function (m) { return m.trim(); }).filter(Boolean);
          res = Detecteurs.analyser(d, Detecteurs.compiler(DEF, listeMots));
        }
        d = null; // on ne garde rien du contenu
        etat.saisie.analyseExport = res;
        etatExport.textContent = '';
        afficherResultatF(etatExport, res, DEF);
        constatsRevue(zoneConstats);
      }, function (m) { etatExport.textContent = m; });
    } });

    var section = h('section', { classe: 'carte' }, [
      h('h2', { texte: t('revue_titre') }),
      h('p', { texte: t('revue_intro') }),

      h('div', { classe: 'bloc-revue' }, [
        h('h3', { texte: t('poste_titre') }),
        etat.inventaireIntegre ? h('p', { classe: 'encart', texte: t('poste_integre') }) : null,
        etat.inventaireIntegre ? null : h('p', { texte: t('poste_explication') }),
        etat.inventaireIntegre ? null : h('ol', null, t('poste_etapes').map(function (x) { return h('li', { texte: x }); })),
        h('p', { classe: 'aide', texte: t('poste_garanties') }),
        etat.inventaireIntegre ? null : h('div', { classe: 'champ' }, [h('label', { 'for': 'r-poste', texte: t('poste_fichier') }), fichierPoste]),
        etatPoste
      ]),
      blocIaWeb(),
      // Revue lancée par le lanceur : les dangers du poste s'affichent tout de suite, avant le reste.
      etat.inventaireIntegre ? zoneConstats : null,

      h('div', { classe: 'bloc-revue' }, [
        h('h3', { texte: t('f_titre') }),
        h('p', { texte: t('f_explication') }),
        h('ul', null, t('f_exporter').map(function (x) { return h('li', { texte: x }); })),
        h('div', { classe: 'champ' }, [h('label', { 'for': 'r-mots', texte: t('f_mots') }), h('p', { classe: 'aide', texte: t('f_mots_aide') }), mots]),
        h('div', { classe: 'champ' }, [h('label', { 'for': 'r-export', texte: t('f_fichier') }), fichierExport]),
        etatExport
      ]),

      h('div', { classe: 'bloc-revue' }, [
        h('h3', { texte: t('mobile_titre') }),
        h('p', { texte: t('mobile_intro') }),
        etat.saisie.mobile ? h('p', { classe: 'etat-chargement', texte: tf('mobile_fait', { n: Object.keys(etat.saisie.mobile.reponses || {}).length }) }) : null,
        h('button', { type: 'button', classe: 'secondaire', texte: t('mobile_lancer'), onclick: function () { aller(9); } })
      ]),

      etat.inventaireIntegre ? null : zoneConstats,
      h('div', { classe: 'navigation' }, [
        h('button', { type: 'button', classe: 'secondaire', texte: t('precedent'), onclick: function () { aller(0); } }),
        h('button', { type: 'button', classe: 'principal', texte: t('vers_questions_cles'), onclick: function () { aller(7); } })
      ])
    ]);
    constatsRevue(zoneConstats);
    return section;
  }

  // ---------- 7. questions clés ----------
  function vueQuestionsCles() {
    var p = etat.saisie.profil;
    // Pays proposé d'après le poste : l'utilisateur le confirme ou le change ici.
    var inv = etat.saisie.inventaire;
    if (!p.pays && inv && /^[A-Z]{2}$/.test(String(inv.region_systeme || ''))) p.pays = inv.region_systeme;
    var pays = PAYS.map(function (c) { return { v: c, l: nomPays(c) }; })
      .sort(function (a, b) { return a.l.localeCompare(b.l, etat.langue); });
    pays.push({ v: 'ZZ', l: etat.langue === 'fr' ? 'Autre pays' : 'Other country' });
    var section = h('section', { classe: 'carte' }, [
      h('h2', { texte: t('cles_titre') }),
      h('p', { texte: t('cles_intro') }),
      selecteur('pays', t('pays'), p.pays, pays, function (v) { p.pays = v; })
    ]);
    REF.questions.filter(function (q) { return q.cle; }).forEach(function (q) {
      section.appendChild(groupeQuestion(q, etat.saisie.reponses, function () {}));
    });
    section.appendChild(navigation(6, 5, t('voir_resultat')));
    return section;
  }

  function afficherResultatF(zone, res, DEF) {
    var libelles = {};
    DEF.categories.forEach(function (c) { libelles[c.id] = { lib: L(c.libelle), couleur: c.couleur }; });
    libelles['mots-fournis'] = { lib: t('f_mots_fournis'), couleur: 'rouge' };
    zone.appendChild(h('div', { classe: 'score-bloc ' + (res.conversations_avec_donnees ? 'niveau-expose' : 'niveau-solide') }, [
      h('p', { classe: 'score-valeur' }, [h('span', { classe: 'nombre', texte: String(res.conversations_avec_donnees) }), h('span', { classe: 'sur', texte: ' / ' + res.conversations })]),
      h('p', { classe: 'score-niveau', texte: t('f_conversations_avec') })
    ]));
    var cles = Object.keys(res.categories);
    if (cles.length) {
      var tbl = h('table', null, [h('thead', null, [h('tr', null, [
        h('th', { scope: 'col', texte: t('f_categorie') }), h('th', { scope: 'col', texte: t('f_nb_conversations') }), h('th', { scope: 'col', texte: t('f_nb_occurrences') })])])]);
      var tb = h('tbody');
      cles.forEach(function (k) {
        var c = libelles[k] || { lib: k, couleur: 'orange' };
        tb.appendChild(h('tr', null, [h('th', { scope: 'row' }, [h('span', { classe: 'pastille ' + c.couleur, texte: t('gravite_titre')[c.couleur] }), ' ' + c.lib]),
          h('td', { texte: String(res.categories[k].conversations) }), h('td', { texte: String(res.categories[k].occurrences) })]));
      });
      tbl.appendChild(tb);
      zone.appendChild(tbl);
    }
    zone.appendChild(h('p', { classe: 'discret', texte: t('f_note') }));
  }

  // ---------- 8. synthèse d'une page pour la direction ----------
  function dates() {
    var opt = { dateStyle: 'long' };
    var loc = etat.langue === 'fr' ? 'fr-FR' : 'en-GB';
    var maintenant = new Date();
    var plus30 = new Date(maintenant.getTime() + 30 * 24 * 3600 * 1000);
    try { return [maintenant.toLocaleDateString(loc, opt), plus30.toLocaleDateString(loc, opt)]; }
    catch (e) { return [maintenant.toISOString().slice(0, 10), plus30.toISOString().slice(0, 10)]; }
  }

  function vueDirection() {
    var dd = dates();
    var d = Livrables.donneesDirection(REF, etat.resultat, etat.saisie, etat.langue, dd[0], dd[1], TX[etat.langue]);
    var T = REF.livrables[etat.langue];
    var pas = function (e) { return e === 'non-evalue' ? h('span', { classe: 'pastille na', texte: t('carte_etats')['non-evalue'] }) : pastille(e); };
    var section = h('section', { classe: 'carte direction' }, [
      h('h2', { texte: d.titre }),
      h('p', null, [h('strong', { texte: d.sousTitre })]),
      h('p', { classe: 'discret', texte: d.confidentialite }),
      h('h3', { texte: T.d_etat }), h('p', { texte: d.etat }), h('p', { classe: 'discret', texte: d.perimetre }),
      h('h3', { texte: T.d_messages }),
      h('ul', { classe: 'constats' }, d.messages.map(function (m) { return h('li', null, [pas(m.etat), ' ', m.texte]); })),
      h('h3', { texte: T.d_carte }),
      h('ul', { classe: 'carte-direction' }, d.carte.map(function (c) { return h('li', null, [pas(c.etat), ' ', c.libelle]); }))
    ]);
    if (d.ia.length) {
      section.appendChild(h('h3', { texte: T.d_ia }));
      section.appendChild(h('ul', null, d.ia.map(function (x) { return h('li', null, [h('strong', { texte: x.outil }), ' : ' + x.decision]); })));
    }
    if (d.juridique) {
      section.appendChild(h('h3', { texte: T.d_juridique }));
      section.appendChild(h('p', { texte: d.juridique.texte }));
      if (d.juridique.sanction) section.appendChild(h('p', { texte: d.juridique.sanction }));
    }
    section.appendChild(h('h3', { texte: T.d_decisions }));
    section.appendChild(h('ol', null, d.decisions.map(function (x) { return h('li', { texte: x }); })));
    section.appendChild(h('p', null, [h('strong', { texte: d.prochaine })]));
    section.appendChild(h('div', { classe: 'navigation actions' }, [
      h('button', { type: 'button', classe: 'secondaire', texte: t('precedent'), onclick: function () { aller(5); } }),
      h('button', { type: 'button', classe: 'principal', texte: t('imprimer'), onclick: function () { window.print(); } }),
      h('button', { type: 'button', classe: 'secondaire', texte: t('telecharger_direction'), onclick: function () {
        telecharger(etat.langue === 'fr' ? 'synthese-direction.md' : 'executive-summary.md',
          Livrables.syntheseDirection(REF, etat.resultat, etat.saisie, etat.langue, dd[0], dd[1], TX[etat.langue]), 'text/markdown');
      } })
    ]));
    return section;
  }

  // ---------- 9. parcours guidé du smartphone ----------
  function vueMobile() {
    var m = etat.saisie.mobile || (etat.saisie.mobile = { plateforme: '', reponses: {} });
    var section = h('section', { classe: 'carte' }, [h('h2', { texte: t('mobile_titre') }), h('p', { texte: t('mobile_intro') })]);
    var choix = h('fieldset', { classe: 'oui-non' }, [h('legend', { texte: t('mobile_plateforme') })]);
    Object.keys(REF.mobile.plateformes).forEach(function (pf) {
      var id = nouvelId('pf');
      var input = h('input', { type: 'radio', name: 'plateforme', id: id, onchange: function () { m.plateforme = pf; aller(9); } });
      if (m.plateforme === pf) input.checked = true;
      choix.appendChild(h('span', { classe: 'option' }, [input, h('label', { 'for': id, texte: L(REF.mobile.plateformes[pf]) })]));
    });
    section.appendChild(choix);
    if (m.plateforme) {
      section.appendChild(h('p', { classe: 'aide', texte: t('mobile_variantes') }));
      REF.mobile.verifications.filter(function (v) { return !v.plateformes || v.plateformes.indexOf(m.plateforme) !== -1; }).forEach(function (v) {
        var q = { id: v.id, texte: v.texte, aide: null, reponses: v.reponses };
        var fs = groupeQuestion(q, m.reponses, function () {});
        fs.insertBefore(h('p', { classe: 'aide' }, [h('strong', { texte: t('mobile_ou') + ' ' }), L(v.ou[m.plateforme])]), fs.querySelector('.choix'));
        fs.insertBefore(h('p', { classe: 'aide' }, [h('strong', { texte: t('mobile_pourquoi') + ' ' }), L(v.pourquoi)]), fs.querySelector('.choix'));
        section.appendChild(fs);
      });
    }
    section.appendChild(h('div', { classe: 'navigation' }, [
      h('button', { type: 'button', classe: 'secondaire', texte: t('precedent'), onclick: function () { aller(6); } }),
      h('button', { type: 'button', classe: 'principal', texte: t('mobile_terminer'), onclick: function () {
        if (!m.plateforme || !Object.keys(m.reponses).length) delete etat.saisie.mobile;
        aller(6);
      } })
    ]));
    return section;
  }

  // ---------- 10. dossier de preuves ----------
  // SHA-256 : API du navigateur si disponible, sinon calcul en JavaScript (même résultat).
  function sha256Js(buffer) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var octets = new Uint8Array(buffer), n = octets.length;
    var taille = ((n + 9 + 63) >> 6) << 6;
    var m = new Uint8Array(taille);
    m.set(octets); m[n] = 0x80;
    var bits = n * 8;
    for (var i = 0; i < 8; i++) m[taille - 1 - i] = Math.floor(bits / Math.pow(2, 8 * i)) & 0xff;
    var w = new Array(64);
    var rot = function (x, k) { return (x >>> k) | (x << (32 - k)); };
    for (var b = 0; b < taille; b += 64) {
      for (var j = 0; j < 16; j++) w[j] = (m[b + 4 * j] << 24) | (m[b + 4 * j + 1] << 16) | (m[b + 4 * j + 2] << 8) | m[b + 4 * j + 3];
      for (j = 16; j < 64; j++) {
        var s0 = rot(w[j - 15], 7) ^ rot(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        var s1 = rot(w[j - 2], 17) ^ rot(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], hh = H[7];
      for (j = 0; j < 64; j++) {
        var t1 = (hh + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + w[j]) | 0;
        var t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + hh) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }
  function empreinte(fichier, fin) {
    var lecteur = new FileReader();
    lecteur.onload = function () {
      var buf = lecteur.result;
      if (window.crypto && window.crypto.subtle) {
        window.crypto.subtle.digest('SHA-256', buf).then(function (h2) {
          fin(Array.prototype.map.call(new Uint8Array(h2), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''));
        }, function () { fin(sha256Js(buf)); });
      } else fin(sha256Js(buf));
    };
    lecteur.readAsArrayBuffer(fichier);
  }
  window.__sha256Js = sha256Js; // pour les tests

  function vuePreuves() {
    var r = etat.resultat = Moteur.evaluer(REF, etat.saisie);
    var preuves = etat.saisie.preuves || (etat.saisie.preuves = {});
    var st = t('preuves_statuts');
    var pack = REF.packs[r.pack.id];
    var section = h('section', { classe: 'carte' }, [
      h('h2', { texte: t('preuves_titre') }), h('p', { texte: t('preuves_intro') }),
      h('p', { classe: 'avertissement', texte: t('preuves_niveau') }),
      h('p', null, [h('strong', { texte: tf('preuves_compte', { p: r.preuves.compte.prouvee, d: r.preuves.compte.declaree, n: r.preuves.compte['non-evaluee'], t: r.preuves.total }) })])
    ]);
    var ligneExigence = function (e) {
      var q = e.source === 'coeur' ? REF.questions.filter(function (x) { return x.id === e.id; })[0] : pack.questions.filter(function (x) { return x.id === e.id; })[0];
      var classe = e.statut === 'prouvee' ? 'vert' : e.statut === 'declaree' ? 'orange' : 'na';
      var id = nouvelId('pr');
      var etatCalcul = h('span', { classe: 'discret', 'aria-live': 'polite' });
      var input = h('input', { type: 'file', id: id, classe: 'cache', onchange: function (ev) {
        var f = ev.target.files && ev.target.files[0];
        if (!f) return;
        etatCalcul.textContent = t('preuves_calcul');
        empreinte(f, function (hex) {
          (preuves[e.id] = preuves[e.id] || []).push({ nom: String(f.name).slice(0, 120), taille: f.size, sha256: hex, date: new Date().toISOString().slice(0, 10) });
          aller(10);
        });
      } });
      return h('li', { classe: 'preuve' }, [
        h('span', { classe: 'pastille ' + classe, texte: st[e.statut] }), ' ',
        h('strong', { texte: e.id }), ' ', h('span', { texte: q ? L(q.texte) : '' }),
        (preuves[e.id] || []).length ? h('ul', { classe: 'liste-preuves' }, preuves[e.id].map(function (p, i) {
          return h('li', null, [h('span', { texte: p.nom + ' — ' + p.date + ' — ' }), h('code', { texte: p.sha256.slice(0, 16) + '…' }), ' ',
            h('button', { type: 'button', classe: 'lien petit', texte: t('preuves_retirer'), onclick: function () { preuves[e.id].splice(i, 1); aller(10); } })]);
        })) : null,
        h('div', null, [h('label', { 'for': id, classe: 'bouton secondaire petit', texte: t('preuves_joindre') }), input, ' ', etatCalcul])
      ]);
    };
    REF.meta.familles.forEach(function (f) {
      var liste = r.preuves.exigences.filter(function (e) { return e.source === 'coeur' && e.famille === f.id; });
      section.appendChild(h('h3', { texte: L(f.libelle) }));
      section.appendChild(h('ul', { classe: 'constats' }, liste.map(ligneExigence)));
    });
    var obl = r.preuves.exigences.filter(function (e) { return e.source !== 'coeur'; });
    if (obl.length) {
      section.appendChild(h('h3', { texte: t('preuves_obligations') + ' — ' + L(pack.libelle) }));
      section.appendChild(h('ul', { classe: 'constats' }, obl.map(ligneExigence)));
    }
    section.appendChild(h('div', { classe: 'navigation actions' }, [
      h('button', { type: 'button', classe: 'secondaire', texte: t('precedent'), onclick: function () { aller(5); } }),
      h('button', { type: 'button', classe: 'principal', texte: t('preuves_telecharger'), onclick: function () {
        var date;
        try { date = new Date().toLocaleDateString(etat.langue === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long' }); } catch (e2) { date = new Date().toISOString().slice(0, 10); }
        telecharger(etat.langue === 'fr' ? 'dossier-de-preuves.md' : 'evidence-file.md', Livrables.dossierPreuves(REF, etat.resultat, etat.saisie, etat.langue, date, TX[etat.langue]), 'text/markdown');
      } }),
      h('button', { type: 'button', classe: 'secondaire', texte: t('exporter'), onclick: exporter })
    ]));
    return section;
  }

  // ---------- 11. synthèse d'un parc (service informatique) ----------
  // Les fichiers sont lus dans le navigateur ; aucun n'est envoyé. Seuls les inventaires
  // au format inventaire-poste/1 sont retenus.
  var parcEtat = { inventaires: [], ignores: 0, organisation: null, precedent: null, synthese: null };
  function lireFichiers(liste, rappel) {
    var fichiers = Array.prototype.slice.call(liste || []);
    var restants = fichiers.length, sortie = [];
    if (!restants) { rappel(sortie); return; }
    fichiers.forEach(function (f) {
      var lecteur = new FileReader();
      lecteur.onload = function () { sortie.push({ nom: f.name, texte: String(lecteur.result) }); if (--restants === 0) rappel(sortie); };
      lecteur.onerror = function () { sortie.push({ nom: f.name, texte: '' }); if (--restants === 0) rappel(sortie); };
      lecteur.readAsText(f);
    });
  }
  function lireJson(texte) { try { return JSON.parse(texte); } catch (e) { return null; } }

  function vueParc() {
    var P = t('parc');
    var section = h('section', { classe: 'carte' });
    var etatTexte = h('p', { 'aria-live': 'polite' });
    var resultat = h('div');
    function majEtat() {
      etatTexte.textContent = parcEtat.inventaires.length || parcEtat.ignores
        ? P.charges.replace('{n}', parcEtat.inventaires.length).replace('{k}', parcEtat.ignores) : '';
    }
    function recevoirInventaires(ev) {
      lireFichiers(ev.target.files, function (lus) {
        parcEtat.inventaires = []; parcEtat.ignores = 0; parcEtat.synthese = null;
        lus.sort(function (a, b) { return a.nom < b.nom ? -1 : 1; }).forEach(function (x) {
          var inv = /\.json$/i.test(x.nom) ? lireJson(x.texte) : null;
          if (inv && inv.format === 'inventaire-poste/1') parcEtat.inventaires.push(inv); else parcEtat.ignores++;
        });
        majEtat();
        resultat.textContent = '';
      });
    }
    function recevoirUn(cle) {
      return function (ev) {
        lireFichiers(ev.target.files, function (lus) {
          var o = lus.length ? lireJson(lus[0].texte) : null;
          if (lus.length && !o) { annonce.textContent = P.fichier_illisible.replace('{f}', lus[0].nom); return; }
          parcEtat[cle] = o && o.format === 'diagnostic-ia/1' ? o.saisie : o;
        });
      };
    }
    function dateTexte() { return Parc.dateDuJour(etat.langue); }
    function calculer() {
      resultat.textContent = '';
      if (!parcEtat.inventaires.length) { resultat.appendChild(h('p', { classe: 'avertissement', texte: P.aucun_inventaire })); return; }
      var s = Parc.syntheseParc(Moteur, REF, parcEtat.inventaires, parcEtat.organisation || {});
      var evolution = parcEtat.precedent ? Parc.comparerParc(parcEtat.precedent, s) : null;
      parcEtat.synthese = s;
      var ctl = function (id) { return L(REF.controles.controles.filter(function (c) { return c.id === id; })[0].texte); };
      resultat.appendChild(h('p', { classe: 'encart', texte: P.chiffres.replace('{n}', s.postes).replace('{k}', s.postesSansRouge).replace('{m}', s.scoreMedian === null ? '—' : s.scoreMedian) }));
      resultat.appendChild(h('h3', { texte: P.dangers_titre }));
      if (!s.dangers.length) resultat.appendChild(h('p', { texte: P.aucun_danger }));
      else resultat.appendChild(h('table', null, [
        h('thead', null, [h('tr', null, [h('th', { texte: P.col_danger }), h('th', { texte: P.col_postes }), h('th', { texte: '%' })])]),
        h('tbody', null, s.dangers.map(function (d) {
          return h('tr', null, [h('td', null, [pastille(d.gravite), ' ' + ctl(d.id)]), h('td', { texte: String(d.postes) }), h('td', { texte: d.pourcentage + ' %' })]);
        }))
      ]));
      if (s.services && s.services.liste.length) {
        resultat.appendChild(h('h3', { texte: P.services_ecran }));
        resultat.appendChild(h('p', { classe: 'aide', texte: P.services_aide.replace('{s}', s.services.seuil) }));
        resultat.appendChild(h('table', null, [
          h('thead', null, [h('tr', null, [h('th', { texte: P.col_service }), h('th', { texte: P.col_postes }), h('th', { texte: P.col_sans_rouge }), h('th', { texte: P.col_dangers_principaux })])]),
          h('tbody', null, s.services.liste.map(function (x) {
            var dangers = x.trop_petit ? P.trop_petit : (x.dangers.slice(0, 2).map(function (d) { return ctl(d.id) + ' (' + d.postes + ')'; }).join(' ; ') || '—');
            return h('tr', null, [h('td', { texte: Parc.nomService(P, x) }), h('td', { texte: String(x.postes) }),
              h('td', { texte: x.trop_petit ? '—' : String(x.postesSansRouge) }), h('td', { texte: dangers })]);
          }))
        ]));
      }
      if (s.prioritaires.length) {
        resultat.appendChild(h('h3', { texte: P.prioritaires_ecran }));
        resultat.appendChild(h('ul', null, s.prioritaires.slice(0, 10).map(function (p) {
          return h('li', null, [code(p.id), ' — ' + (p.rouges.map(ctl).join(' ; ') || P.oranges.replace('{n}', p.oranges))]);
        })));
      }
      var resultatJson = JSON.stringify(Object.assign({ date: new Date().toISOString() }, s), null, 2);
      resultat.appendChild(h('div', { classe: 'navigation actions' }, [
        h('button', { type: 'button', classe: 'principal', texte: P.telecharger_rapport, onclick: function () {
          telecharger(etat.langue === 'fr' ? 'parc.md' : 'fleet.md', Parc.rapportParc(REF, TX, s, etat.langue, evolution, dateTexte()), 'text/markdown');
        } }),
        h('button', { type: 'button', classe: 'secondaire', texte: P.telecharger_direction, onclick: function () {
          telecharger(etat.langue === 'fr' ? 'direction-parc.md' : 'fleet-management.md', Parc.directionParc(REF, TX, s, etat.langue, dateTexte()), 'text/markdown');
        } }),
        h('button', { type: 'button', classe: 'secondaire', texte: P.telecharger_resultat, onclick: function () {
          telecharger('parc-resultat.json', resultatJson, 'application/json');
        } })
      ]));
      annonce.textContent = P.chiffres.replace('{n}', s.postes).replace('{k}', s.postesSansRouge).replace('{m}', s.scoreMedian === null ? '—' : s.scoreMedian);
    }
    var dossier = h('input', { type: 'file', id: 'parc-dossier', multiple: true, webkitdirectory: true, classe: 'cache', onchange: recevoirInventaires });
    var fichiers = h('input', { type: 'file', id: 'parc-fichiers', multiple: true, accept: 'application/json,.json', classe: 'cache', onchange: recevoirInventaires });
    section.appendChild(h('h2', { texte: P.page_titre }));
    section.appendChild(h('p', { texte: P.page_intro }));
    section.appendChild(h('div', { classe: 'navigation' }, [
      h('label', { 'for': 'parc-dossier', classe: 'bouton principal', texte: P.choisir_dossier }), dossier,
      h('label', { 'for': 'parc-fichiers', classe: 'bouton secondaire', texte: P.choisir_fichiers }), fichiers
    ]));
    section.appendChild(etatTexte);
    section.appendChild(h('p', null, [h('label', { 'for': 'parc-org', texte: P.organisation_fichier }), h('br'),
      h('input', { type: 'file', id: 'parc-org', accept: 'application/json,.json', onchange: recevoirUn('organisation') })]));
    section.appendChild(h('p', null, [h('label', { 'for': 'parc-prec', texte: P.precedent_fichier }), h('br'),
      h('input', { type: 'file', id: 'parc-prec', accept: 'application/json,.json', onchange: recevoirUn('precedent') })]));
    section.appendChild(h('div', { classe: 'navigation' }, [
      h('button', { type: 'button', classe: 'secondaire', texte: t('precedent'), onclick: function () { aller(0); } }),
      h('button', { type: 'button', classe: 'principal', texte: P.calculer, onclick: calculer })
    ]));
    section.appendChild(resultat);
    majEtat();
    return section;
  }

  function telecharger(nom, contenu, type) {
    var url = URL.createObjectURL(new Blob([contenu], { type: type }));
    var a = h('a', { href: url, download: nom });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function telechargerRgpd() {
    var date;
    try { date = new Date().toLocaleString(etat.langue === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeStyle: 'short' }); } catch (e) { date = new Date().toISOString().slice(0, 16); }
    telecharger(etat.langue === 'fr' ? 'dossier-rgpd.md' : 'gdpr-file.md',
      Livrables.dossierRgpd(REF, etat.resultat, etat.saisie, etat.langue, date, TX[etat.langue]), 'text/markdown');
  }

  function exporter() {
    var contenu = JSON.stringify({ format: 'diagnostic-ia/1', licence: t('mention_licence'), referentiel: REF.meta.version, date: new Date().toISOString(), saisie: etat.saisie, resultat: etat.resultat }, null, 2);
    var url = URL.createObjectURL(new Blob([contenu], { type: 'application/json' }));
    var a = h('a', { href: url, download: 'diagnostic-ia.json' });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // Page produite par un lanceur (app Mac, lanceurs Windows et Linux) : l'inventaire du poste y est
  // intégré comme simple donnée JSON (jamais exécutée). La revue s'affiche alors directement.
  // Les données intégrées sont placées en fin de fichier : on attend que la page soit entièrement lue.
  function demarrer() {
    var integre = document.getElementById('inventaire-integre');
    if (integre) {
      try {
        var inv = JSON.parse(integre.textContent);
        if (inv && inv.format === 'inventaire-poste/1') { etat.saisie.inventaire = inv; etat.inventaireIntegre = true; etat.etape = 6; }
      } catch (e) { /* page intacte : parcours habituel */ }
    }
    rendre();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();
