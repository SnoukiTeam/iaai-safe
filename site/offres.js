// Page « Offres » : licence conseillée selon la taille de l'organisation. Calcul local, rien n'est envoyé ni gardé.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  // Même règle que le serveur (app/pro/offres.py) et que mcp.js : plus petite offre qui couvre la taille et le besoin.
  function recommander(effectif, entites, parametrage) {
    if (effectif <= 249 && entites <= 1 && !parametrage) return 'essentiel';
    if (effectif <= 5000 && entites <= 10) return 'pro';
    return 'groupe';
  }

  function maj() {
    var conseil = $('conseil');
    if (!conseil) return;
    var noms = {};
    try { noms = JSON.parse(conseil.getAttribute('data-noms') || '{}'); } catch (e) { noms = {}; }
    var o = recommander(+$('c-effectif').value || 1, +$('c-entites').value || 1, $('c-parametrage').checked);
    conseil.textContent = (conseil.getAttribute('data-prefixe') || '') + ' ' + (noms[o] || o);
    ['essentiel', 'pro', 'groupe'].forEach(function (id) {
      var carte = $('offre-' + id);
      if (carte) carte.classList.toggle('conseillee', id === o);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    ['c-effectif', 'c-entites', 'c-parametrage'].forEach(function (id) {
      var e = $(id);
      if (e) { e.addEventListener('input', maj); e.addEventListener('change', maj); }
    });
    maj();
  });
})();
