/*
 * Mode F — détection locale de données sensibles dans un export de conversations.
 * Même logique que collecteurs/analyse_export.py (parité vérifiée par les tests).
 * Seuls des comptes sortent : aucune valeur trouvée n'est conservée.
 * Aucune dépendance, aucun accès réseau. Navigateur (window.Detecteurs) et Node.
 */
(function (racine) {
  'use strict';

  function chiffres(s) { return s.replace(/[^0-9]/g, ''); }

  function luhn(s) {
    var d = chiffres(s);
    if (d.length < 13 || d.length > 19) return false;
    var total = 0, double = false;
    for (var i = d.length - 1; i >= 0; i--) {
      var n = +d[i];
      if (double) { n *= 2; if (n > 9) n -= 9; }
      total += n;
      double = !double;
    }
    return total % 10 === 0;
  }

  // Reste de la division par 97 d'un grand nombre écrit en chiffres, sans BigInt.
  function mod97(num) {
    var r = 0;
    for (var i = 0; i < num.length; i++) r = (r * 10 + (+num[i])) % 97;
    return r;
  }

  function iban(s) {
    var t = s.replace(/\s/g, '').toUpperCase();
    if (t.length < 15 || t.length > 34) return false;
    var r = t.slice(4) + t.slice(0, 4);
    var num = '';
    for (var i = 0; i < r.length; i++) num += parseInt(r[i], 36).toString();
    return mod97(num) === 1;
  }

  function nir(s) {
    var t = s.replace(/\s/g, '').toUpperCase();
    if (t.length !== 15) return false;
    var corps = t.slice(0, 13).replace(/2A/g, '19').replace(/2B/g, '18');
    if (!/^[0-9]+$/.test(corps)) return false;
    return 97 - mod97(corps) === parseInt(t.slice(13), 10);
  }

  var VALIDATIONS = { luhn: luhn, iban: iban, nir: nir };

  function echapper(m) { return m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function compiler(def, motsFournis) {
    var cats = def.categories.map(function (c) {
      return {
        id: c.id,
        groupe: c.groupe || null,
        motifs: c.motifs.map(function (m) { return new RegExp(m, c.mots ? 'gi' : 'g'); }),
        validation: VALIDATIONS[c.validation] || null,
        types: c.types || null
      };
    });
    var mots = (motsFournis || []).filter(function (m) { return m.length >= 3; }).map(echapper);
    if (mots.length) cats.push({ id: 'mots-fournis', groupe: 'clients', motifs: [new RegExp('\\b(?:' + mots.join('|') + ')\\b', 'gi')], validation: null, types: null });
    return cats;
  }

  function analyserTexte(texte, cats) {
    var res = {};
    cats.forEach(function (c) {
      var n = 0;
      c.motifs.forEach(function (m) {
        m.lastIndex = 0;
        var t;
        while ((t = m.exec(texte)) !== null) {
          if (t[0] === '') { m.lastIndex++; continue; }
          if (!c.validation || c.validation(t[0])) n++;
        }
      });
      if (n) res[c.id] = n;
    });
    return res;
  }

  function typesCles(texte, cats) {
    var out = {};
    cats.forEach(function (c) {
      if (!c.types) return;
      c.motifs.forEach(function (m, i) {
        m.lastIndex = 0;
        if (i < c.types.length && m.test(texte)) out[c.types[i]] = true;
        m.lastIndex = 0;
      });
    });
    return out;
  }

  function masquer(texte, cats) {
    var t = String(texte);
    cats.forEach(function (c) { c.motifs.forEach(function (m) { m.lastIndex = 0; t = t.replace(m, '[masqué]'); }); });
    return t.slice(0, 80);
  }

  var ID_VALIDE = /^[A-Za-z0-9-]{8,64}$/;

  function metaChatgpt(conv) {
    var ts = conv.create_time;
    var date = typeof ts === 'number' ? new Date(ts * 1000).toISOString().slice(0, 10) : null;
    return { id: conv.id || conv.conversation_id, titre: conv.title, date: date };
  }

  function metaClaude(conv) {
    var d = conv.created_at;
    return { id: conv.uuid, titre: conv.name, date: typeof d === 'string' && /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : null };
  }

  function textesChatgpt(conv) {
    var out = [];
    var mapping = conv.mapping || {};
    Object.keys(mapping).forEach(function (k) {
      var msg = (mapping[k] || {}).message || {};
      if (((msg.author || {}).role) !== 'user') return;
      ((msg.content || {}).parts || []).forEach(function (p) {
        if (typeof p === 'string') out.push(p);
        else if (p && typeof p.text === 'string') out.push(p.text);
      });
    });
    return out;
  }

  function textesClaude(conv) {
    var out = [];
    (conv.chat_messages || []).forEach(function (msg) {
      if (msg.sender !== 'human') return;
      if (typeof msg.text === 'string') out.push(msg.text);
      (msg.content || []).forEach(function (b) {
        if (b && typeof b.text === 'string' && b.text !== msg.text) out.push(b.text);
      });
      (msg.attachments || []).forEach(function (pj) {
        if (pj && typeof pj.extracted_content === 'string') out.push(pj.extracted_content);
      });
    });
    return out;
  }

  function textesGeneriques(obj, out) {
    out = out || [];
    if (typeof obj === 'string') out.push(obj);
    else if (Array.isArray(obj)) obj.forEach(function (x) { textesGeneriques(x, out); });
    else if (obj && typeof obj === 'object') Object.keys(obj).forEach(function (k) { textesGeneriques(obj[k], out); });
    return out;
  }

  function estObjet(x) { return x && typeof x === 'object' && !Array.isArray(x); }

  function unites(donnees) {
    if (Array.isArray(donnees) && donnees.length && donnees.every(estObjet)) {
      if (donnees.every(function (x) { return 'mapping' in x; })) return { source: 'chatgpt', convs: donnees.map(textesChatgpt), metas: donnees.map(metaChatgpt) };
      if (donnees.every(function (x) { return 'chat_messages' in x; })) return { source: 'claude', convs: donnees.map(textesClaude), metas: donnees.map(metaClaude) };
      return { source: 'generique', convs: donnees.map(function (x) { return textesGeneriques(x); }), metas: donnees.map(function () { return {}; }) };
    }
    return { source: 'generique', convs: [textesGeneriques(donnees)], metas: [{}] };
  }

  var ORDRE_GRAVITE = ['secret', 'sensible', 'clients', 'personnel'];
  var DETAILS_MAX = 200;

  function trierDetails(details, ordre) {
    function rang(d) {
      var r = d.groupes.map(function (g) { return ordre.indexOf(g); }).filter(function (i) { return i !== -1; });
      return r.length ? Math.min.apply(null, r) : ordre.length;
    }
    var parDate = details.slice().sort(function (a, b) {
      var x = a.date || '', y = b.date || '';
      return x < y ? 1 : x > y ? -1 : 0;
    });
    return parDate.sort(function (a, b) { return rang(a) - rang(b); });
  }

  function analyser(donnees, cats, ordre, detailsMax) {
    ordre = ordre || ORDRE_GRAVITE;
    detailsMax = detailsMax || DETAILS_MAX;
    var u = unites(donnees);
    var parCat = {};
    var groupes = {};
    var details = [];
    var catCle = cats.filter(function (c) { return c.id === 'cle-api'; });
    var groupeDe = {};
    cats.forEach(function (c) { groupeDe[c.id] = c.groupe; });
    var avec = 0;
    u.convs.forEach(function (textes, index) {
      var trouve = {};
      var types = {};
      textes.forEach(function (t) {
        var r = analyserTexte(t, cats);
        Object.keys(r).forEach(function (k) { trouve[k] = (trouve[k] || 0) + r[k]; });
        if (analyserTexte(t, catCle)['cle-api']) Object.assign(types, typesCles(t, cats));
      });
      var cles = Object.keys(trouve);
      if (cles.length) avec++;
      var vus = {};
      cles.forEach(function (k) { if (groupeDe[k]) vus[groupeDe[k]] = true; });
      if (cles.length) {
        var m = u.metas[index] || {};
        details.push({
          id: typeof m.id === 'string' && ID_VALIDE.test(m.id) ? m.id : null,
          titre: typeof m.titre === 'string' && m.titre ? masquer(m.titre, cats) : null,
          date: m.date || null,
          categories: cles.slice().sort(),
          groupes: Object.keys(vus).sort(),
          types_cles: Object.keys(types).sort()
        });
      }
      Object.keys(vus).forEach(function (g) { groupes[g] = (groupes[g] || 0) + 1; });
      cles.forEach(function (k) {
        var e = parCat[k] || (parCat[k] = { conversations: 0, occurrences: 0 });
        e.conversations++;
        e.occurrences += trouve[k];
      });
    });
    var categories = {};
    Object.keys(parCat).sort().forEach(function (k) { categories[k] = parCat[k]; });
    return {
      format: 'analyse-export/1',
      source: u.source,
      conversations: u.convs.length,
      conversations_avec_donnees: avec,
      mots_recherches: cats.some(function (c) { return c.id === 'mots-fournis'; }),
      categories: categories,
      groupes: (function () { var o = {}; Object.keys(groupes).sort().forEach(function (k) { o[k] = groupes[k]; }); return o; })(),
      details: trierDetails(details, ordre).slice(0, detailsMax),
      details_non_affiches: Math.max(0, details.length - detailsMax),
      suggestion: { 'FUITE-02': avec ? 'oui' : 'non-verifie' },
      note: 'Comptes uniquement. Aucune valeur trouvée n’est conservée.'
    };
  }

  var Detecteurs = { compiler: compiler, analyser: analyser, analyserTexte: analyserTexte, luhn: luhn, iban: iban, nir: nir };
  if (typeof module !== 'undefined' && module.exports) module.exports = Detecteurs;
  else racine.Detecteurs = Detecteurs;
})(typeof globalThis !== 'undefined' ? globalThis : this);
