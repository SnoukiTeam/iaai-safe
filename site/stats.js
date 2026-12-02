// Mesure d'audience du site iaaisafe.com : Matomo hébergé par Snouki (stats.taomillesimes.com, site 3).
// Sans cookie (pas de bandeau nécessaire, exemption CNIL), adresses IP anonymisées côté serveur.
// Compte les pages vues et les téléchargements (.dmg, .zip). L'outil lui-même (diagnostic.html,
// collecteurs) n'envoie jamais rien : ce fichier ne concerne que le site de présentation.
var _paq = (window._paq = window._paq || []);
_paq.push(['disableCookies']);
_paq.push(['setDoNotTrack', true]);
_paq.push(['trackPageView']);
_paq.push(['setDownloadExtensions', 'zip|dmg|html|sha256']);
_paq.push(['enableLinkTracking']);

// Chaque bouton de téléchargement est compté deux fois dans Matomo, sous des noms lisibles :
// « Comportement › Téléchargements » (le fichier) et « Comportement › Événements »
// (catégorie « Téléchargement », action = Mac, Windows / Linux, Kit entreprise…).
function nomTelechargement(href) {
  if (/iaai-safe-mac\.(zip|dmg)$/.test(href)) return 'Mac';
  if (/revue-locale\.zip$/.test(href)) return 'Windows / Linux';
  if (/parc\.zip$/.test(href)) return 'Kit entreprise';
  if (/skill-iaai-safe\.zip$/.test(href)) return 'Skill agent IA';
  return null;
}
document.addEventListener('DOMContentLoaded', function () {
  var liens = document.querySelectorAll('a[href]');
  for (var i = 0; i < liens.length; i++) {
    var nom = nomTelechargement(liens[i].href);
    if (!nom) continue;
    liens[i].classList.add('matomo_download');
    liens[i].addEventListener('click', (function (n, a) {
      return function () {
        _paq.push(['trackEvent', 'Téléchargement', n, document.documentElement.lang === 'en' || a.closest('[lang=en]') ? 'en' : 'fr']);
      };
    })(nom, liens[i]));
  }
});
(function () {
  var u = 'https://stats.taomillesimes.com/';
  _paq.push(['setTrackerUrl', u + 'matomo.php']);
  _paq.push(['setSiteId', '3']);
  var g = document.createElement('script');
  g.async = true;
  g.src = u + 'matomo.js';
  document.head.appendChild(g);
})();
