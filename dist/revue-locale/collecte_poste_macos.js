// Collecteur du poste pour macOS — JavaScript for Automation (osascript), présent sur tous les Mac.
// Même liste fermée (chemins-poste.json), même inventaire que collecte_poste.py. Rien à installer.
// Lecture seule ; aucun accès réseau ; seuls des noms et des nombres sortent.
//
// Usage :
//   osascript -l JavaScript collecte_poste_macos.js --plan
//   osascript -l JavaScript collecte_poste_macos.js --sortie inventaire.json
//   osascript -l JavaScript collecte_poste_macos.js --parc /Volumes/diagnostic-ia --cle-parc <clé>
//   osascript -l JavaScript collecte_poste_macos.js --parc /Volumes/diagnostic-ia --service "Comptabilité"
//   osascript -l JavaScript collecte_poste_macos.js --identifiant-pour <MACHINE> <utilisateur> --cle-parc <clé>
ObjC.import('Foundation');

var LONGUEUR_MAX = 60;
var FM = $.NSFileManager.defaultManager;
var ENV = ObjC.deepUnwrap($.NSProcessInfo.processInfo.environment) || {};

// ---------- fichiers ----------
function lire(chemin) {
  var s = $.NSString.stringWithContentsOfFileEncodingError($(chemin), $.NSUTF8StringEncoding, $());
  if (!s || s.isNil()) throw new Error('illisible');
  return s.js;
}
function existe(chemin) { return FM.fileExistsAtPath($(chemin)); }
function estFichier(chemin) {
  var dossier = Ref();
  return FM.fileExistsAtPathIsDirectory($(chemin), dossier) && !dossier[0];
}
function ecrire(chemin, texte) {
  if (!$(texte).writeToFileAtomicallyEncodingError($(chemin), true, $.NSUTF8StringEncoding, $())) throw new Error('écriture impossible : ' + chemin);
}
function dossierDuScript() {
  var args = ObjC.deepUnwrap($.NSProcessInfo.processInfo.arguments) || [];
  for (var i = 0; i < args.length; i++) if (/collecte_poste_macos\.js$/.test(args[i])) return absolu(args[i]).replace(/\/[^\/]*$/, '');
  return FM.currentDirectoryPath.js;
}
function absolu(p) {
  if (p.charAt(0) === '/') return normaliser(p);
  return normaliser(FM.currentDirectoryPath.js + '/' + p);
}
function normaliser(p) {
  var parties = [];
  p.split('/').forEach(function (x) {
    if (x === '' || x === '.') return;
    if (x === '..') parties.pop(); else parties.push(x);
  });
  return '/' + parties.join('/');
}
function quiCommande(nom) {
  var chemins = String(ENV.PATH || '').split(':');
  for (var i = 0; i < chemins.length; i++) if (chemins[i] && FM.isExecutableFileAtPath($(chemins[i] + '/' + nom))) return true;
  return false;
}

// ---------- masquage (identique à la version Python) ----------
function utilisateurCourant() {
  return ENV.LOGNAME || ENV.USER || ENV.LNAME || ENV.USERNAME || $.NSUserName().js || '';
}
function Masque(home) {
  var utilisateur = utilisateurCourant();
  var courriel = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  var f = function (texte) {
    var t = String(texte);
    if (home) t = t.split(home).join('~');
    if (utilisateur && utilisateur.length > 2) t = t.replace(new RegExp(utilisateur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '[utilisateur]');
    t = t.replace(courriel, '[courriel]');
    t = Array.from(t).filter(function (c) { return c === ' ' || !/[\p{C}\p{Z}]/u.test(c); }).join('');
    return Array.from(t).slice(0, LONGUEUR_MAX).join('');
  };
  f.home = home;
  f.chemin = function (texte) {
    var t = String(texte);
    if (home && t.indexOf(home) === 0) t = '~' + t.slice(home.length);
    return t.replace(/\\/g, '/');
  };
  return f;
}

// ---------- lecteur TOML minimal (identique à la version Python) ----------
function valeurToml(v) {
  v = v.trim();
  if (v.length >= 2 && v.charAt(0) === '"' && v.charAt(v.length - 1) === '"') return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  if (v.length >= 2 && v.charAt(0) === "'" && v.charAt(v.length - 1) === "'") return v.slice(1, -1);
  if (v === 'true' || v === 'false') return v === 'true';
  if (v.charAt(0) === '[' && v.charAt(v.length - 1) === ']') return (v.slice(1, -1).match(/"(?:[^"\\]|\\.)*"|'[^']*'|[^,\s\][]+/g) || []).map(valeurToml);
  if (v.charAt(0) === '{' && v.charAt(v.length - 1) === '}') {
    var d = {}, re = /([A-Za-z0-9_\-".]+)\s*=\s*("(?:[^"\\]|\\.)*"|'[^']*'|[^,}]+)/g, m;
    while ((m = re.exec(v.slice(1, -1))) !== null) d[m[1].replace(/^"|"$/g, '')] = valeurToml(m[2]);
    return d;
  }
  return v;
}
function lireToml(texte) {
  var racine = {}, courant = racine, tampon = null;
  var compte = function (s, c) { return s.split(c).length - 1; };
  texte.split(/\r\n|\r|\n/).forEach(function (brute) {
    var ligne = brute.trim(), m, k, v;
    if (tampon !== null) {
      tampon += ' ' + ligne;
      if (compte(tampon, '[') <= compte(tampon, ']')) {
        k = tampon.slice(0, tampon.indexOf('=')); v = tampon.slice(tampon.indexOf('=') + 1);
        courant[k.trim().replace(/^"|"$/g, '')] = valeurToml(v);
        tampon = null;
      }
      return;
    }
    if (!ligne || ligne.charAt(0) === '#') return;
    m = ligne.match(/^\[([^\[\]]+)\]$/);
    if (m) {
      courant = racine;
      (m[1].match(/"[^"]*"|[^.]+/g) || []).forEach(function (p) {
        var cle = p.trim().replace(/^"|"$/g, '');
        if (!courant[cle] || typeof courant[cle] !== 'object') courant[cle] = {};
        courant = courant[cle];
      });
      return;
    }
    if (ligne.indexOf('=') !== -1) {
      k = ligne.slice(0, ligne.indexOf('=')); v = ligne.slice(ligne.indexOf('=') + 1).trim();
      var q = v.match(/^("(?:[^"\\]|\\.)*"|'[^']*')/);
      v = q ? q[1] : v.split('#')[0].trim();
      if (v.charAt(0) === '[' && compte(v, '[') > compte(v, ']')) { tampon = ligne; return; }
      courant[k.trim().replace(/^"|"$/g, '')] = valeurToml(v);
    }
  });
  return racine;
}

// ---------- analyse des serveurs (identique à la version Python) ----------
var DRAPEAUX_SANS_VALEUR = ['-y', '--yes', '-q', '--quiet', '--rm', '-i', '-t', '-it', '--init', 'run', 'dlx', 'exec', 'x', '--from'];
var MOTIF_PAQUET = /^[@A-Za-z0-9][A-Za-z0-9._\-\/@:=+]{0,80}$/;
var MOTIF_SECRET = /(sk-|ghp_|github_pat_|AKIA|AIza|xox[bpa]-|eyJ)|[A-Za-z0-9_\-]{32,}/;

function jetons() {
  var out = {};
  Array.prototype.slice.call(arguments).forEach(function (t) {
    if (Array.isArray(t)) t = t.map(String).join(' ');
    String(t === undefined || t === null ? '' : t).toLowerCase().split(/[^a-z0-9]+/).forEach(function (x) { if (x) out[x] = true; });
  });
  return out;
}
function nomCommande(valeur, masque) {
  if (!valeur) return null;
  if (Array.isArray(valeur)) valeur = valeur.length ? valeur[0] : '';
  var base = String(valeur).trim().split(' ')[0].split('/').pop();
  return masque(base) || null;
}
function paquetLance(args) {
  var sauter = false;
  if (!Array.isArray(args)) return null;
  for (var i = 0; i < args.length; i++) {
    var a = String(args[i]);
    if (sauter) { sauter = false; continue; }
    if (DRAPEAUX_SANS_VALEUR.indexOf(a) !== -1) continue;
    if (a.charAt(0) === '-') { sauter = a.indexOf('=') === -1; continue; }
    if (MOTIF_PAQUET.test(a) && !MOTIF_SECRET.test(a)) return a;
    return null;
  }
  return null;
}
function versionEpinglee(commande, args) {
  var paquet = paquetLance(args);
  if (!paquet) return false;
  if (commande === 'docker' || commande === 'podman') {
    if (paquet.indexOf('@sha256:') !== -1) return true;
    var etiquette = paquet.split('/').pop();
    return etiquette.indexOf(':') !== -1 && !/:latest$/.test(etiquette);
  }
  var nom = paquet.charAt(0) === '@' ? paquet.slice(1) : paquet;
  return /(?:@|==)v?(\d[\w.\-]*)$/.test(nom);
}
function porteeFichiers(args, home, masque) {
  var chemins = (Array.isArray(args) ? args : []).map(String).filter(function (a) { return a.charAt(0) === '/' || a.charAt(0) === '~' || /^[A-Za-z]:[\\\/]/.test(a); });
  if (!chemins.length) return [null, []];
  var portee = 'dossiers';
  for (var i = 0; i < chemins.length; i++) {
    var net = chemins[i].replace(/[\/\\]+$/, '') || '/';
    if (['/', '~', '/Users', '/home', 'C:\\Users'].indexOf(net) !== -1 || /^[A-Za-z]:$/.test(net)) {
      portee = (net === '/' || /^[A-Za-z]:$/.test(net)) ? 'disque' : 'dossier-personnel';
      if (portee === 'disque') break;
    } else if (home && normaliser(net) === normaliser(home)) portee = 'dossier-personnel';
  }
  return [portee, chemins.map(function (c) { return c.charAt(0) === '~' ? c : masque.chemin(c); }).slice(0, 10)];
}
function resumerServeurs(table, masque, liste) {
  var serveurs = [];
  if (!table || typeof table !== 'object' || Array.isArray(table)) return serveurs;
  var catsDef = {};
  Object.keys(liste.categories_serveurs || {}).forEach(function (k) { if (k.charAt(0) !== '_') catsDef[k] = liste.categories_serveurs[k]; });
  var lanceurs = liste.lanceurs || [];
  var motsFichiers = liste.serveurs_fichiers || [];
  Object.keys(table).sort().forEach(function (nom) {
    var conf = table[nom] && typeof table[nom] === 'object' ? table[nom] : {};
    var env = conf.env || conf.environment || {};
    var entetes = conf.headers || {};
    var distant = !!(conf.url || conf.serverUrl || conf.httpUrl) || ['http', 'sse', 'streamable-http'].indexOf(conf.type) !== -1;
    var commande = distant ? null : nomCommande(conf.command, masque);
    var args = conf.args || [];
    var mots = jetons(nom, conf.command, args, conf.url);
    var categories = Object.keys(catsDef).filter(function (c) { return catsDef[c].some(function (m) { return mots[m]; }); }).sort();
    if (distant) ['contenu-externe', 'sortie'].forEach(function (c) { if (categories.indexOf(c) === -1) categories.push(c); });
    categories.sort();
    var lanceur = lanceurs.indexOf((commande || '').toLowerCase()) !== -1;
    var pf = [null, []];
    if (motsFichiers.some(function (m) { return mots[m]; })) pf = porteeFichiers(args, masque.home, masque);
    var url = String(conf.url || conf.serverUrl || conf.httpUrl || '');
    var hote = url.match(/^[a-z][a-z0-9+.\-]*:\/\/([^\/:?#@]+)/i);
    var paquet = lanceur ? paquetLance(args) : null;
    serveurs.push({
      nom: masque(nom),
      type: distant ? 'distant' : 'local',
      commande: commande,
      categories: categories,
      lanceur: lanceur,
      version_epinglee: lanceur ? versionEpinglee((commande || '').toLowerCase(), args) : null,
      paquet: paquet ? masque(paquet) : null,
      hote: hote ? hote[1].toLowerCase() : null,
      portee_fichiers: pf[0],
      chemins_autorises: pf[1],
      variables: env && typeof env === 'object' && !Array.isArray(env) ? Object.keys(env).map(masque).sort() : [],
      entetes: entetes && typeof entetes === 'object' && !Array.isArray(entetes) ? Object.keys(entetes).map(masque).sort() : []
    });
  });
  return serveurs;
}

var VALEURS_CLAUDE = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'dontAsk'];
var VALEURS_CODEX_APPROBATION = ['untrusted', 'on-failure', 'on-request', 'never'];
var VALEURS_CODEX_BAC = ['read-only', 'workspace-write', 'danger-full-access'];
function lireReglages(entree, chemin) {
  var texte = lire(chemin);
  if (entree.id === 'claude-code-reglages') {
    var perms = JSON.parse(texte).permissions || {};
    var mode = perms.defaultMode;
    var allow = (perms.allow || []).map(String);
    return { mode: VALEURS_CLAUDE.indexOf(mode) !== -1 ? mode : (mode ? 'autre' : null),
      commandes_sans_validation: allow.some(function (a) { return ['Bash', 'Bash(*)', 'Bash(*:*)'].indexOf(a) !== -1; }) };
  }
  if (entree.id === 'codex-reglages') {
    var d = lireToml(texte), ap = d.approval_policy, sb = d.sandbox_mode;
    return { approbation: VALEURS_CODEX_APPROBATION.indexOf(ap) !== -1 ? ap : (ap ? 'autre' : null),
      bac_a_sable: VALEURS_CODEX_BAC.indexOf(sb) !== -1 ? sb : (sb ? 'autre' : null) };
  }
  return {};
}

function regionDepuis(texte) {
  var m = String(texte || '').match(/^[a-z]{2,3}[_-]([A-Z]{2})\b/);
  return m ? m[1] : null;
}

// ---------- collecte ----------
function developper(modele, rempl) {
  Object.keys(rempl).forEach(function (k) { modele = modele.split(k).join(rempl[k]); });
  return normaliser(modele);
}
function cheminsPour(entree, sys) { return (entree.tous || []).concat(entree[sys] || []); }

function collecter(home, sys, liste) {
  var masque = Masque(home);
  var rempl = { '{HOME}': home, '{APPDATA}': ENV.APPDATA || home + '/AppData/Roaming', '{LOCALAPPDATA}': ENV.LOCALAPPDATA || home + '/AppData/Local' };
  var r = { format: 'inventaire-poste/1', systeme: sys, applications: [], commandes: [], configurations: [], variables_cles: [], elements_regardes: [], erreurs: [] };
  liste.applications.forEach(function (app) {
    var modeles = app[sys] || [];
    for (var i = 0; i < modeles.length; i++) {
      r.elements_regardes.push('application:' + app.id);
      if (existe(developper(modeles[i], rempl))) {
        r.applications.push({ id: app.id, nom: app.nom, grand_public: !!app.grand_public, modele_local: !!app.modele_local });
        break;
      }
    }
  });
  liste.commandes.forEach(function (cmd) {
    r.elements_regardes.push('commande:' + cmd.id);
    if (quiCommande(cmd.commande)) r.commandes.push({ id: cmd.id, nom: cmd.nom, modele_local: !!cmd.modele_local });
  });
  liste.configurations.forEach(function (conf) {
    cheminsPour(conf, sys).forEach(function (modele) {
      var chemin = developper(modele, rempl);
      r.elements_regardes.push('configuration:' + conf.id);
      if (!estFichier(chemin)) return;
      try {
        var texte = lire(chemin), table;
        if (conf.format === 'toml') table = lireToml(texte).mcp_servers || {};
        else {
          var donnees = JSON.parse(texte);
          table = {};
          Object.keys(donnees[conf.cle] || {}).forEach(function (k) { table[k] = donnees[conf.cle][k]; });
          if (conf.aussi_dans_projets) Object.keys(donnees.projects || {}).forEach(function (p) {
            var projet = donnees.projects[p];
            if (projet && typeof projet === 'object') Object.keys(projet[conf.cle] || {}).forEach(function (k) { if (!(k in table)) table[k] = projet[conf.cle][k]; });
          });
        }
        var serveurs = resumerServeurs(table, masque, liste);
        var toutes = {};
        serveurs.forEach(function (s) { s.categories.forEach(function (c) { toutes[c] = true; }); });
        r.configurations.push({ id: conf.id, outil: conf.outil, application: conf.application || null, fichier: masque.chemin(chemin),
          serveurs: serveurs, nb_serveurs: serveurs.length, nb_distants: serveurs.filter(function (s) { return s.type === 'distant'; }).length,
          trois_elements: !!(toutes['donnees-privees'] && toutes['contenu-externe'] && toutes.sortie) });
      } catch (e) { r.erreurs.push({ configuration: conf.id, erreur: 'illisible' }); }
    });
  });
  r.reglages_agents = [];
  (liste.reglages_agents || []).forEach(function (entree) {
    cheminsPour(entree, sys).forEach(function (modele) {
      var chemin = developper(modele, rempl);
      r.elements_regardes.push('reglages:' + entree.id);
      if (!estFichier(chemin)) return;
      try {
        var x = lireReglages(entree, chemin);
        x.id = entree.id; x.outil = entree.outil; x.fichier = masque.chemin(chemin);
        r.reglages_agents.push(x);
      } catch (e) { r.erreurs.push({ reglages: entree.id, erreur: 'illisible' }); }
    });
  });
  r.nom_poste = masque.chemin(($.NSProcessInfo.processInfo.hostName.js || '').split('.')[0]) || null;
  var region = null, source = null, reg = liste.region || {};
  (reg.variables || []).some(function (v) { region = regionDepuis(ENV[v]); if (region) { source = v; return true; } return false; });
  if (!region) (reg[sys] || []).some(function (modele) {
    var chemin = developper(modele, rempl);
    if (!estFichier(chemin)) return false;
    var dict = $.NSDictionary.dictionaryWithContentsOfFile($(chemin));
    var loc = dict && !dict.isNil() ? ObjC.unwrap(dict.objectForKey('AppleLocale')) : null;
    region = regionDepuis(loc);
    if (region) { source = 'AppleLocale'; return true; }
    return false;
  });
  r.region_systeme = region; r.region_source = source;
  r.elements_regardes.push('region:' + (source || 'aucune'));
  liste.variables_cles.forEach(function (nom) { if (ENV[nom]) r.variables_cles.push(nom); });
  r.elements_regardes = Object.keys(r.elements_regardes.reduce(function (o, x) { o[x] = true; return o; }, {})).sort();
  return r;
}

function plan(home, sys, liste) {
  var rempl = { '{HOME}': home, '{APPDATA}': home + '/AppData/Roaming', '{LOCALAPPDATA}': home + '/AppData/Local' };
  var l = ['Le collecteur regardera uniquement :', '', 'Applications (présence seulement) :'];
  liste.applications.forEach(function (a) { (a[sys] || []).forEach(function (m) { l.push('  - ' + developper(m, rempl).split(home).join('~')); }); });
  l.push('', 'Commandes (présence dans le PATH) : ' + liste.commandes.map(function (c) { return c.commande; }).join(', '), '');
  l.push('Fichiers de configuration (noms des serveurs MCP et des variables, jamais les valeurs) :');
  liste.configurations.forEach(function (c) { cheminsPour(c, sys).forEach(function (m) { l.push('  - ' + developper(m, rempl).split(home).join('~')); }); });
  l.push('', "Variables d'environnement (présence du nom seulement) : " + liste.variables_cles.join(', '), '');
  l.push("Réglages d'agents (seulement ce qu'ils peuvent faire sans demander) :");
  (liste.reglages_agents || []).forEach(function (e) { cheminsPour(e, sys).forEach(function (m) { l.push('  - ' + developper(m, rempl).split(home).join('~') + ' : ' + (e._extrait || '')); }); });
  l.push('', "Nom de l'ordinateur (pour l'en-tête du rapport local).", '');
  l.push('Jamais lus : profils de navigateur, historiques, mots de passe, valeurs des clés, autres dossiers.');
  return l.join('\n');
}

// ---------- identifiant pseudonymisé : HMAC-SHA256 (identique à la version Python) ----------
function utf8(s) { var b = unescape(encodeURIComponent(s)), out = []; for (var i = 0; i < b.length; i++) out.push(b.charCodeAt(i)); return out; }
function sha256(octets) {
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var n = octets.length, taille = ((n + 9 + 63) >> 6) << 6, m = new Array(taille).fill(0);
  for (var i = 0; i < n; i++) m[i] = octets[i];
  m[n] = 0x80;
  var bits = n * 8;
  for (i = 0; i < 8; i++) m[taille - 1 - i] = Math.floor(bits / Math.pow(2, 8 * i)) & 0xff;
  var rot = function (x, k) { return (x >>> k) | (x << (32 - k)); }, w = new Array(64);
  for (var b = 0; b < taille; b += 64) {
    for (var j = 0; j < 16; j++) w[j] = (m[b + 4 * j] << 24) | (m[b + 4 * j + 1] << 16) | (m[b + 4 * j + 2] << 8) | m[b + 4 * j + 3];
    for (j = 16; j < 64; j++) w[j] = (w[j - 16] + (rot(w[j - 15], 7) ^ rot(w[j - 15], 18) ^ (w[j - 15] >>> 3)) + w[j - 7] + (rot(w[j - 2], 17) ^ rot(w[j - 2], 19) ^ (w[j - 2] >>> 10))) | 0;
    var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (j = 0; j < 64; j++) {
      var t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + w[j]) | 0;
      var t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    H = [H[0] + a, H[1] + bb, H[2] + c, H[3] + d, H[4] + e, H[5] + f, H[6] + g, H[7] + h].map(function (x) { return x | 0; });
  }
  var out = [];
  H.forEach(function (x) { for (var k = 3; k >= 0; k--) out.push((x >>> (8 * k)) & 0xff); });
  return out;
}
function hmacHex(cle, message) {
  var k = utf8(cle);
  if (k.length > 64) k = sha256(k);
  while (k.length < 64) k.push(0);
  var interne = sha256(k.map(function (x) { return x ^ 0x36; }).concat(utf8(message)));
  var externe = sha256(k.map(function (x) { return x ^ 0x5c; }).concat(interne));
  return externe.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
}
// Étiquette de service (groupe de déploiement) : même règle que etiquette_service() de collecte_poste.py.
var SERVICE_AUTORISE = /^[\p{L}\p{N}\p{M}_ .&'()\/-]{1,60}$/u;
function etiquetteService(texte) {
  if (texte === undefined || texte === null) return null;
  var e = String(texte).split(/\s+/).filter(function (x) { return x; }).join(' ');
  if (!e) return null;
  if (!SERVICE_AUTORISE.test(e) || e.indexOf('@') >= 0) throw new Error("Étiquette de service refusée : 60 caractères au plus, lettres, chiffres, espaces et . & ' ( ) / - _ seulement.");
  return e;
}
function identifiantPoste(cle, machine, utilisateur) {
  var court = String(machine || '').split('.')[0];
  return 'P-' + hmacHex(cle, (court + '\n' + String(utilisateur || '')).toLowerCase()).slice(0, 12);
}

// ---------- point d'entrée ----------
function run(argv) {
  var a = { plan: false };
  for (var i = 0; i < argv.length; i++) {
    var x = argv[i];
    if (x === '--plan') a.plan = true;
    else if (x === '--sortie') a.sortie = argv[++i];
    else if (x === '--parc') a.parc = argv[++i];
    else if (x === '--cle-parc') a.cle = argv[++i];
    else if (x === '--service') a.service = argv[++i];
    else if (x === '--home') a.home = argv[++i];
    else if (x === '--systeme') a.systeme = argv[++i];
    else if (x === '--identifiant-pour') { a.idMachine = argv[++i]; a.idUtilisateur = argv[++i]; }
  }
  var cle = a.cle || ENV.DIAG_IA_CLE_PARC;
  if (a.idMachine !== undefined) {
    if (!cle) return 'Clé de parc requise (--cle-parc ou DIAG_IA_CLE_PARC).';
    return identifiantPoste(cle, a.idMachine, a.idUtilisateur);
  }
  var service = etiquetteService(a.service !== undefined ? a.service : ENV.DIAG_IA_SERVICE);
  var home = a.home ? absolu(a.home) : ENV.HOME;
  var sys = a.systeme || 'macos';
  var liste = JSON.parse(lire(dossierDuScript() + '/chemins-poste.json'));
  if (a.plan) return plan(home, sys, liste);
  var inv = collecter(home, sys, liste);
  if (service) inv.service = service;
  var sortie = a.sortie;
  if (a.parc) {
    if (!cle || cle.length < 16) throw new Error("Mode parc : une clé d'au moins 16 caractères est requise (--cle-parc ou DIAG_IA_CLE_PARC).");
    inv.id_poste = identifiantPoste(cle, $.NSProcessInfo.processInfo.hostName.js, utilisateurCourant());
    inv.nom_poste = null;
    inv.mode = 'parc';
    sortie = absolu(a.parc) + '/inventaire-' + inv.id_poste + '.json';
  }
  var texte = JSON.stringify(inv, null, 2);
  if (sortie) { ecrire(absolu(sortie), texte + '\n'); return 'Inventaire écrit : ' + sortie; }
  return texte;
}
