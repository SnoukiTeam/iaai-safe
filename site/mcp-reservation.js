// Page « Confirmer ma réservation » : lien reçu par courriel à la publication du MCP iaai.
// Le jeton est lu puis retiré de la barre d'adresse ; il part seulement vers api.iaaisafe.com, qui ouvre Stripe.
(function () {
  'use strict';
  var API = 'https://api.iaaisafe.com/api/v1/pro';
  var jeton = new URLSearchParams(location.search).get('jeton') || '';
  if (jeton) history.replaceState(null, '', location.pathname);

  function payer() {
    var bouton = document.getElementById('payer');
    var erreur = document.getElementById('erreur');
    erreur.textContent = '';
    if (!jeton) { erreur.textContent = 'Lien incomplet : ouvrez le lien reçu par courriel.'; return; }
    bouton.disabled = true;
    fetch(API + '/reservation/paiement', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jeton: jeton, langue: 'fr' }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.url) { window.location.assign(d.url); return; }
        erreur.textContent = (d && typeof d.detail === 'string') ? d.detail : 'Ce lien ne peut pas être utilisé.';
        bouton.disabled = false;
      })
      .catch(function () {
        erreur.textContent = 'Le service ne répond pas. Réessayez dans quelques minutes.';
        bouton.disabled = false;
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('payer').addEventListener('click', payer);
  });
})();
