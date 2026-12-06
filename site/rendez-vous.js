// Formulaire « Prendre rendez-vous » : envoi en JavaScript à api.iaaisafe.com, qui transmet la demande par courriel
// à l'équipe. Rien n'est gardé dans le navigateur. ?sujet=mcp (ou famille, accompagnement) présélectionne le sujet.
// @author gh@snouki.fr — @copyright 2026 Snouki.fr - iaai safe — @license Proprietary
(function () {
  'use strict';
  var API = 'https://api.iaaisafe.com/api/v1/contact/rendez-vous';
  var f = document.getElementById('rendez-vous');
  if (!f) return;
  var $ = function (id) { return document.getElementById(id); };
  var retour = $('r-retour');
  var bouton = $('r-envoyer');
  var sujet = new URLSearchParams(location.search).get('sujet');
  if (sujet && $('r-sujet').querySelector('option[value="' + sujet.replace(/[^a-z]/g, '') + '"]')) $('r-sujet').value = sujet;

  function dire(cle, ok) {
    retour.textContent = f.dataset[cle] || '';
    retour.className = 'rdv-retour' + (ok ? ' ok' : ok === false ? ' erreur' : '');
    retour.hidden = false;
  }

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var nom = $('r-nom').value.trim();
    var email = $('r-email').value.trim();
    if (nom.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { dire('mChamps', false); return; }
    var corps = {
      nom: nom, email: email, telephone: $('r-telephone').value.trim(), societe: $('r-societe').value.trim(),
      sujet: $('r-sujet').value, disponibilites: $('r-disponibilites').value.trim(), message: $('r-message').value.trim(),
      langue: f.dataset.langue || 'fr', site_web: $('r-site-web').value
    };
    bouton.disabled = true;
    dire('mEnvoi');
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
      .then(function (r) {
        if (r.ok) { f.querySelectorAll('fieldset, .petit, #r-envoyer').forEach(function (el) { el.hidden = true; }); dire('mOk', true); return; }
        bouton.disabled = false;
        dire(r.status === 429 ? 'mLimite' : r.status === 422 ? 'mChamps' : 'mErreur', false);
      })
      .catch(function () { bouton.disabled = false; dire('mErreur', false); });
  });
})();
