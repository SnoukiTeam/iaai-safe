// Mesure d'audience du site iaaisafe.com : Matomo hébergé par Snouki (stats.taomillesimes.com, site 3).
// Sans cookie (pas de bandeau nécessaire, exemption CNIL), adresses IP anonymisées côté serveur.
// Compte les pages vues et les téléchargements (.dmg, .zip). L'outil lui-même (diagnostic.html,
// collecteurs) n'envoie jamais rien : ce fichier ne concerne que le site de présentation.
var _paq = (window._paq = window._paq || []);
_paq.push(['disableCookies']);
_paq.push(['setDoNotTrack', true]);
_paq.push(['trackPageView']);
_paq.push(['enableLinkTracking']);
(function () {
  var u = 'https://stats.taomillesimes.com/';
  _paq.push(['setTrackerUrl', u + 'matomo.php']);
  _paq.push(['setSiteId', '3']);
  var g = document.createElement('script');
  g.async = true;
  g.src = u + 'matomo.js';
  document.head.appendChild(g);
})();
