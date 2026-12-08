/*
 * Synthèse d'un parc : calcul et rapports, fonctions pures (aucun fichier, aucun réseau).
 * Utilisé par la page (window.Parc) et par la ligne de commande parc.js (require).
 */
(function (racine) {
  'use strict';
  // ---------- calcul ----------
  // Un service n'est détaillé qu'à partir de ce nombre de postes : en dessous, ses chiffres désigneraient presque une
  // personne. Les petits services sont regroupés (« autres services ») ; même seuil que les 5 répondants du MCP iaai.
  var SEUIL_SERVICE = 5;

  function statsGroupe(groupe) {
    var scores = groupe.map(function (p) { return p.r.score; }).filter(function (s) { return s !== null; }).sort(function (a, b) { return a - b; });
    var dangers = {}, outils = {};
    groupe.forEach(function (p) {
      p.r.constats.filter(function (c) { return c.source === 'auto'; }).forEach(function (c) {
        var d = dangers[c.id] || (dangers[c.id] = { id: c.id, gravite: c.gravite, postes: 0 });
        d.postes++;
      });
      var vus = {};
      (p.r.automatique.acces || []).forEach(function (a) {
        if (vus[a.outil]) return;
        vus[a.outil] = true;
        var o = outils[a.outil] || (outils[a.outil] = { outil: a.outil, postes: 0 });
        o.postes++;
      });
    });
    var ordre = function (a, b) { return a.gravite === b.gravite ? b.postes - a.postes : (a.gravite === 'rouge' ? -1 : 1); };
    return {
      postes: groupe.length,
      postesSansRouge: groupe.filter(function (p) { return !p.r.constats.some(function (c) { return c.gravite === 'rouge' && c.source === 'auto'; }); }).length,
      scoreMedian: scores.length ? scores[Math.floor((scores.length - 1) / 2)] : null,
      dangers: Object.keys(dangers).map(function (k) { return dangers[k]; }).sort(ordre),
      outils: Object.keys(outils).map(function (k) { return outils[k]; }).sort(function (a, b) { return b.postes - a.postes; })
    };
  }

  // Regroupement par étiquette de service (donnée par le déploiement, jamais un nom de personne).
  function syntheseServices(postes, seuil) {
    var parService = {}, sansEtiquette = [];
    postes.forEach(function (p) {
      if (p.service) (parService[p.service] || (parService[p.service] = [])).push(p);
      else sansEtiquette.push(p);
    });
    var noms = Object.keys(parService).sort(function (a, b) { return parService[b].length - parService[a].length || (a < b ? -1 : 1); });
    var detail = function (groupe, extra) {
      var st = statsGroupe(groupe);
      if (groupe.length < seuil) st = { postes: groupe.length, postesSansRouge: null, scoreMedian: null, dangers: [], outils: [], trop_petit: true };
      return Object.assign(extra, st);
    };
    var services = noms.filter(function (n) { return parService[n].length >= seuil; }).map(function (n) { return detail(parService[n], { service: n }); });
    var petits = noms.filter(function (n) { return parService[n].length < seuil; });
    if (petits.length) {
      var groupe = [];
      petits.forEach(function (n) { groupe = groupe.concat(parService[n]); });
      services.push(detail(groupe, { service: null, regroupe: true, services: petits.length }));
    }
    if (sansEtiquette.length && noms.length) services.push(detail(sansEtiquette, { service: null, sans_etiquette: true }));
    return { seuil: seuil, etiquetes: postes.length - sansEtiquette.length, liste: noms.length ? services : [] };
  }

  function syntheseParc(Moteur, REF, inventaires, organisation) {
    const org = organisation || {};
    const postes = inventaires.map((inv, i) => {
      const id = inv.id_poste || `poste-${i + 1}`;
      // Chaque poste est jugé sur ce qui a été trouvé sur lui ; les réponses de l'organisation sont traitées à part.
      const r = Moteur.evaluer(REF, { profil: org.profil || {}, inventaire: inv });
      return { id, systeme: inv.systeme || null, service: typeof inv.service === 'string' && inv.service.trim() ? inv.service.trim() : null, r };
    });
    const n = postes.length;
    const pct = (k) => (n ? Math.round((100 * k) / n) : 0);

    // Dangers automatiques : nombre de postes touchés.
    const dangers = REF.controles.controles.map((c) => {
      const touches = postes.filter((p) => p.r.constats.some((x) => x.id === c.id));
      const gravite = touches.length ? touches[0].r.constats.find((x) => x.id === c.id).gravite : null;
      return { id: c.id, gravite, postes: touches.length, pourcentage: pct(touches.length) };
    }).filter((d) => d.postes > 0).sort((a, b) => (a.gravite === b.gravite ? b.postes - a.postes : a.gravite === 'rouge' ? -1 : 1));

    // Outils d'IA du parc.
    const outils = {};
    postes.forEach((p) => (p.r.automatique.acces || []).forEach((a) => {
      const o = outils[a.outil] || (outils[a.outil] = { outil: a.outil, postes: 0, accesTotal: 0, sansValidation: 0, troisElements: 0 });
      o.postes++;
      if (a.fichiers === 'disque' || a.fichiers === 'dossier-personnel') o.accesTotal++;
      if (a.validation === 'jamais') o.sansValidation++;
      if (a.troisElements) o.troisElements++;
    }));

    // Carte des dangers du parc : le pire état observé, et le nombre de postes en danger.
    const rang = { rouge: 0, orange: 1, vert: 2, 'non-evalue': 3 };
    // Résultat de l'organisation (questions clés), calculé une seule fois.
    const rOrg = Moteur.evaluer(REF, { profil: org.profil || {}, reponses: org.reponses || {}, packReponses: org.packReponses || {} });
    const carte = REF.carte.dangers.map((d) => {
      const etats = postes.map((p) => p.r.carte.find((c) => c.id === d.id).etat);
      const etatOrg = rOrg.carte.find((c) => c.id === d.id).etat;
      const pire = etats.concat([etatOrg]).reduce((a, b) => (rang[b] < rang[a] ? b : a), 'non-evalue');
      return { id: d.id, groupe: d.groupe, etat: pire, etatOrganisation: etatOrg, postesRouge: etats.filter((e) => e === 'rouge').length, postesOrange: etats.filter((e) => e === 'orange').length };
    });

    // Postes à corriger en priorité.
    const prioritaires = postes.map((p) => ({
      id: p.id,
      service: p.service,
      score: p.r.score,
      rouges: p.r.constats.filter((c) => c.source === 'auto' && c.gravite === 'rouge').map((c) => c.id),
      oranges: p.r.constats.filter((c) => c.source === 'auto' && c.gravite === 'orange').length
    })).filter((p) => p.rouges.length || p.oranges).sort((a, b) => b.rouges.length - a.rouges.length || b.oranges - a.oranges || (a.score - b.score));

    // Plan d'action du parc : chaque action avec le nombre de postes concernés.
    const actions = {};
    postes.forEach((p) => p.r.plan.forEach((x) => {
      const a = actions[x.action] || (actions[x.action] = { action: x.action, semaine: x.semaine, postes: 0 });
      a.postes++;
      a.semaine = Math.min(a.semaine, x.semaine);
    }));

    const scores = postes.map((p) => p.r.score).filter((s) => s !== null).sort((a, b) => a - b);
    const mediane = scores.length ? scores[Math.floor((scores.length - 1) / 2)] : null;
    // Obligations déclenchées sur au moins un poste.
    const obligations = (rOrg.pack.obligations || []).map((o) => ({ id: o.id, reference: o.reference, gravite: o.gravite,
      postes: postes.filter((p) => (p.r.pack.obligations || []).some((x) => x.id === o.id && x.declenchee)).length }));

    return {
      format: 'parc/1',
      postes: n,
      systemes: postes.reduce((m, p) => { m[p.systeme || 'inconnu'] = (m[p.systeme || 'inconnu'] || 0) + 1; return m; }, {}),
      scoreMedian: mediane, scoreMin: scores.length ? scores[0] : null, scoreMax: scores.length ? scores[scores.length - 1] : null,
      postesSansRouge: postes.filter((p) => !p.r.constats.some((c) => c.gravite === 'rouge' && c.source === 'auto')).length,
      dangers, carte, prioritaires,
      outils: Object.values(outils).sort((a, b) => b.postes - a.postes),
      actions: Object.values(actions).sort((a, b) => a.semaine - b.semaine || b.postes - a.postes),
      organisation: { reponses: Object.keys(org.reponses || {}).length, pays: rOrg.profil.pays, pack: rOrg.pack.id, maturite: rOrg.pack.maturite,
        constats: rOrg.constats.filter((c) => c.source === 'question').map((c) => ({ id: c.id, gravite: c.gravite, action: c.action })) },
      obligations,
      services: syntheseServices(postes, org.seuilService > SEUIL_SERVICE ? org.seuilService : SEUIL_SERVICE),
      pilotage: rOrg.pilotage
    };
  }

  function comparerParc(avant, apres) {
    if (!avant || avant.format !== 'parc/1') return null;
    const parId = (l) => Object.fromEntries(l.map((d) => [d.id, d]));
    const a = parId(avant.dangers), b = parId(apres.dangers);
    const ids = Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).sort();
    return {
      postesAvant: avant.postes, postesApres: apres.postes,
      medianeAvant: avant.scoreMedian, medianeApres: apres.scoreMedian,
      sansRougeAvant: avant.postesSansRouge, sansRougeApres: apres.postesSansRouge,
      dangers: ids.map((id) => ({ id, avant: a[id] ? a[id].postes : 0, apres: b[id] ? b[id].postes : 0 })).filter((x) => x.avant !== x.apres)
    };
  }

  // ---------- rapports ----------
  function dateDuJour(langue) {
    try { return new Date().toLocaleDateString(langue === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long' }); } catch (e) { return new Date().toISOString().slice(0, 10); }
  }

  function rapportParc(REF, TX, s, langue, evolution, dateTexte) {
    const t = TX[langue];
    const P = t.parc;
    const L = (o) => (o ? o[langue] || o.fr : '');
    const ctl = (id) => L(REF.controles.controles.find((x) => x.id === id).texte);
    const l = [`# ${P.titre}`, '', `**${P.date.replace('{d}', dateTexte)}** — ${P.postes.replace('{n}', s.postes)}`, ''];
    l.push(`> ${P.confidentialite}`, '');
    if (evolution) {
      l.push(`## ${P.evolution}`, '');
      l.push(`- ${P.ev_postes.replace('{a}', evolution.postesAvant).replace('{b}', evolution.postesApres)}`);
      l.push(`- ${P.ev_mediane.replace('{a}', evolution.medianeAvant ?? '—').replace('{b}', evolution.medianeApres ?? '—')}`);
      l.push(`- ${P.ev_sans_rouge.replace('{a}', evolution.sansRougeAvant).replace('{b}', evolution.sansRougeApres)}`);
      evolution.dangers.forEach((d) => l.push(`- ${ctl(d.id)}${langue === 'fr' ? ' : ' : ': '}${d.avant} → ${d.apres} ${P.postes_court}`));
      l.push('');
    }
    l.push(`## ${P.etat}`, '');
    l.push(`- ${P.mediane.replace('{m}', s.scoreMedian ?? '—').replace('{min}', s.scoreMin ?? '—').replace('{max}', s.scoreMax ?? '—')}`);
    l.push(`- ${P.sans_rouge.replace('{k}', s.postesSansRouge).replace('{n}', s.postes)}`);
    l.push(`- ${P.systemes}${langue === 'fr' ? ' : ' : ': '}${Object.entries(s.systemes).map(([k, v]) => `${k} (${v})`).join(', ')}`);
    l.push(`- ${P.organisation.replace('{n}', s.organisation.reponses)}`, '');

    l.push(`## ${P.dangers_titre}`, '');
    if (!s.dangers.length) l.push(P.aucun_danger, '');
    else {
      l.push(`| ${P.col_danger} | ${P.col_postes} | % |`, '|---|---|---|');
      s.dangers.forEach((d) => l.push(`| ${d.gravite === 'rouge' ? '⛔' : '⚠'} ${ctl(d.id)} | ${d.postes} | ${d.pourcentage} % |`));
      l.push('');
    }

    l.push(`## ${t.carte_titre}`, '');
    l.push(`| ${t.carte_colonnes.danger} | ${t.carte_colonnes.etat} | ${P.col_postes_rouge} | ${P.col_organisation} |`, '|---|---|---|---|');
    s.carte.forEach((c) => {
      const d = REF.carte.dangers.find((x) => x.id === c.id);
      l.push(`| ${L(d.libelle)} | ${t.carte_etats[c.etat]} | ${c.postesRouge || '—'} | ${t.carte_etats[c.etatOrganisation]} |`);
    });
    l.push('');
    l.push(`## ${P.organisation_titre}`, '');
    if (!s.organisation.reponses) l.push(P.organisation_vide, '');
    else if (!s.organisation.constats.length) l.push(P.organisation_rien, '');
    else {
      s.organisation.constats.forEach((c) => l.push(`- ${c.gravite === 'rouge' ? '⛔' : '⚠'} ${L(REF.questions.find((q) => q.id === c.id).texte)}${c.action ? ' — ' + L(REF.actions[c.action].titre) : ''}`));
      l.push('');
    }

    l.push(`## ${P.outils_titre}`, '');
    if (!s.outils.length) l.push(t.acces_aucun, '');
    else {
      l.push(`| ${P.col_outil} | ${P.col_postes} | ${P.col_acces_total} | ${P.col_sans_validation} | ${P.col_trois} |`, '|---|---|---|---|---|');
      s.outils.forEach((o) => l.push(`| ${o.outil} | ${o.postes} | ${o.accesTotal || '—'} | ${o.sansValidation || '—'} | ${o.troisElements || '—'} |`));
      l.push('');
    }

    sectionServices(l, REF, P, s, L, ctl);

    l.push(`## ${P.prioritaires_titre}`, '', P.prioritaires_aide, '');
    const avecService = s.prioritaires.some((p) => p.service);
    if (!s.prioritaires.length) l.push(P.aucun_prioritaire, '');
    else {
      l.push(`| ${P.col_poste} |${avecService ? ` ${P.col_service} |` : ''} ${t.score} | ${P.col_dangers} |`, avecService ? '|---|---|---|---|' : '|---|---|---|');
      s.prioritaires.slice(0, 50).forEach((p) => l.push(`| ${p.id} |${avecService ? ` ${p.service || '—'} |` : ''} ${p.score ?? '—'} | ${p.rouges.map(ctl).join(' ; ') || P.oranges.replace('{n}', p.oranges)} |`));
      if (s.prioritaires.length > 50) l.push('', P.et_autres.replace('{n}', s.prioritaires.length - 50));
      l.push('');
    }

    l.push(`## ${P.plan_titre}`, '');
    [1, 2, 3, 4].forEach((sem) => {
      const items = s.actions.filter((a) => a.semaine === sem);
      if (!items.length) return;
      l.push(`### ${t.semaine.replace('{n}', sem)}`, '');
      items.forEach((a) => l.push(`- **${L(REF.actions[a.action].titre)}** — ${P.sur_postes.replace('{n}', a.postes)}. ${L(REF.actions[a.action].detail)}`));
      l.push('');
    });

    if (s.organisation.pays) {
      const pack = REF.packs[s.organisation.pack];
      l.push(`## ${(pack.libelle_analyse ? L(pack.libelle_analyse) : t.obligations_resultat_titre)} — ${L(pack.libelle)}`, '');
      const dec = s.obligations.filter((o) => o.postes > 0);
      if (dec.length) dec.forEach((o) => {
        const q = pack.questions.find((x) => x.id === o.id);
        l.push(`- **${o.reference}** — ${P.declenchee_sur.replace('{n}', o.postes)}`);
        if (q && q.danger) l.push(`  - **${t.danger}** ${L(q.danger)}`);
        if (q) l.push(`  - **${t.a_faire}** ${L(q.action)}`);
      });
      else l.push(P.aucune_obligation);
      l.push('');
    } else l.push(`## ${t.obligations_resultat_titre}`, '', P.pays_manquant, '');

    l.push(`## ${t.roles_titre}`, '');
    s.pilotage.roles.forEach((x) => { const d = REF.pilotage.roles.find((y) => y.id === x.id); l.push(`- ${L(d.libelle)} — ${t.roles_etats[x.etat]}`); });
    l.push('', `## ${P.non_verifie_titre}`, '');
    P.non_verifie.forEach((x) => l.push(`- ${x}`));
    l.push('', '---', '', t.mention_licence);
    return l.join('\n') + '\n';
  }

  function nomService(P, x) {
    if (x.service) return x.service;
    if (x.regroupe) return P.autres_services.replace('{k}', x.services);
    return P.sans_etiquette;
  }

  function sectionServices(l, REF, P, s, L, ctl) {
    const sv = s.services;
    if (!sv || !sv.liste.length) return;
    l.push(`## ${P.services_titre}`, '', P.services_aide.replace('{s}', sv.seuil), '');
    l.push(`| ${P.col_service} | ${P.col_postes} | ${P.col_sans_rouge} | ${P.col_score_median} | ${P.col_dangers_principaux} | ${P.col_outils} |`, '|---|---|---|---|---|---|');
    sv.liste.forEach((x) => {
      if (x.trop_petit) { l.push(`| ${nomService(P, x)} | ${x.postes} | ${P.trop_petit} | — | — | — |`); return; }
      const dangers = x.dangers.slice(0, 2).map((d) => `${d.gravite === 'rouge' ? '⛔' : '⚠'} ${ctl(d.id)} (${d.postes})`).join(' ; ') || '—';
      const outils = x.outils.slice(0, 3).map((o) => `${o.outil} (${o.postes})`).join(', ') || '—';
      l.push(`| ${nomService(P, x)} | ${x.postes} | ${x.postesSansRouge} | ${x.scoreMedian ?? '—'} | ${dangers} | ${outils} |`);
    });
    l.push('');
  }

  function directionParc(REF, TX, s, langue, dateTexte) {
    const t = TX[langue];
    const P = t.parc;
    const L = (o) => (o ? o[langue] || o.fr : '');
    const ctl = (id) => L(REF.controles.controles.find((x) => x.id === id).texte);
    const l = [`# ${P.direction_titre}`, '', `**${P.date.replace('{d}', dateTexte)}** — ${P.postes.replace('{n}', s.postes)}`, '', `*${P.direction_conf}*`, ''];
    l.push(`## ${P.etat}`, '', P.sans_rouge.replace('{k}', s.postesSansRouge).replace('{n}', s.postes) + ` ${P.mediane_courte.replace('{m}', s.scoreMedian ?? '—')}`, '');
    l.push(`## ${P.a_retenir}`, '');
    const top = s.dangers.slice(0, 3);
    if (!top.length) l.push(`- ${P.aucun_danger}`);
    top.forEach((d) => l.push(`- ${d.gravite === 'rouge' ? '⛔' : '⚠'} ${ctl(d.id)} — ${d.pourcentage} % ${P.des_postes}`));
    const parService = (s.services && s.services.liste || []).filter((x) => !x.trop_petit);
    if (parService.length) {
      l.push('', `## ${P.services_titre}`, '');
      parService.forEach((x) => l.push(`- ${nomService(P, x)} — ${P.direction_service.replace('{k}', x.postesSansRouge).replace('{n}', x.postes)}`));
    }
    l.push('', `## ${P.decisions_titre}`, '');
    const dec = [];
    if (s.dangers.some((d) => d.gravite === 'rouge')) dec.push(P.dec_corriger.replace('{n}', s.prioritaires.filter((p) => p.rouges.length).length));
    if (s.pilotage.roles.some((x) => x.etat === 'a-designer')) dec.push(P.dec_roles);
    dec.push(P.dec_charte, P.dec_formation, P.dec_nouvelle_campagne);
    dec.forEach((x, i) => l.push(`${i + 1}. ${x}`));
    l.push('', '---', '', t.mention_licence);
    return l.join('\n') + '\n';
  }

  var Parc = { SEUIL_SERVICE: SEUIL_SERVICE, nomService: nomService, syntheseParc: syntheseParc, comparerParc: comparerParc, rapportParc: rapportParc, directionParc: directionParc, dateDuJour: dateDuJour };
  if (typeof module !== 'undefined' && module.exports) module.exports = Parc;
  else racine.Parc = Parc;
})(typeof globalThis !== 'undefined' ? globalThis : this);
