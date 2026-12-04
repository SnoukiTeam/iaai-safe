// Page « MCP iaai » : recommandation d'offre et commande. Les données du formulaire partent seulement vers
// api.iaaisafe.com (commande), puis vers Stripe pour le paiement. Aucune donnée n'est gardée dans le navigateur.
(function () {
  'use strict';
  var API = 'https://api.iaaisafe.com/api/v1/pro';
  var $ = function (id) { return document.getElementById(id); };

  // Même règle que le serveur (app/pro/offres.py) : plus petite offre qui couvre la taille et le besoin.
  function recommander(effectif, entites, parametrage) {
    if (effectif <= 249 && entites <= 1 && !parametrage) return 'essentiel';
    if (effectif <= 5000 && entites <= 10) return 'pro';
    return 'groupe';
  }
  var NOMS = { essentiel: 'Essentiel', pro: 'Pro', groupe: 'Groupe' };

  function majConseil() {
    var o = recommander(+$('c-effectif').value || 1, +$('c-entites').value || 1, $('c-parametrage').checked);
    $('conseil').textContent = 'Offre conseillée : ' + NOMS[o] + '.';
    ['essentiel', 'pro', 'groupe'].forEach(function (id) {
      $('offre-' + id).classList.toggle('conseillee', id === o);
    });
    $('f-offre').value = o;
    $('f-effectif').value = $('c-effectif').value;
    $('f-entites').value = $('c-entites').value;
  }

  function fermer() {
    $('ferme').hidden = false;
    $('f-envoyer').disabled = true;
  }

  function etatDesVentes() {
    fetch(API + '/offres?langue=fr').then(function (r) {
      if (!r.ok) { fermer(); return null; }
      return r.json();
    }).then(function (d) {
      if (!d) return;
      if (d.disponible) {   // MCP publié : on passe de la réservation au paiement
        $('f-carte').textContent = 'Payer maintenant (carte ou prélèvement, paiement sécurisé par Stripe)';
        $('f-suite').textContent = 'Votre numéro de licence et le lien de téléchargement vous sont envoyés par courriel dès le paiement.';
        $('f-envoyer').textContent = 'Commander';
      }
      if (!d.places_lancement_restantes) {
        $('lancement').textContent = 'Tarifs ci-dessous hors offre de lancement.';
        document.querySelectorAll('.prix s').forEach(function (s) { s.classList.add('plein'); });
        document.querySelectorAll('.prix strong').forEach(function (s) { s.hidden = true; });
      }
    }).catch(fermer);
  }

  function envoyer(e) {
    e.preventDefault();
    var erreur = $('f-erreur');
    erreur.textContent = '';
    var mode = document.querySelector('input[name="mode"]:checked').value;
    var corps = {
      offre: $('f-offre').value, mode: mode, societe: $('f-societe').value.trim(), tva: $('f-tva').value.trim(),
      pays: $('f-pays').value, contact_nom: $('f-nom').value.trim(), contact_email: $('f-email').value.trim(),
      effectif: +$('f-effectif').value || 1, entites: +$('f-entites').value || 1,
      jours_accompagnement: +$('f-jours').value || 0, bon_de_commande: $('f-bdc').value.trim(),
      langue: 'fr', conditions_acceptees: $('f-conditions').checked
    };
    if (!corps.societe || !corps.contact_nom || !corps.contact_email) {
      erreur.textContent = 'Renseignez la société, le nom et l\'adresse électronique.'; return;
    }
    if (!corps.conditions_acceptees) {
      erreur.textContent = 'Acceptez les conditions générales de vente et le contrat de licence.'; return;
    }
    $('f-envoyer').disabled = true;
    fetch(API + '/commande', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (res) {
        if (res.ok && res.d.url) { window.location.assign(res.d.url); return; }
        if (res.ok && (res.d.statut === 'devis_recu' || res.d.statut === 'reservee')) {
          $('commande').innerHTML = '<p class="avis"></p>';
          $('commande').querySelector('.avis').textContent = res.d.detail;
          return;
        }
        erreur.textContent = (res.d && res.d.detail && typeof res.d.detail === 'string') ? res.d.detail
          : 'Vérifiez les informations saisies.';
        $('f-envoyer').disabled = false;
      })
      .catch(function () {
        erreur.textContent = 'Le service de commande ne répond pas. Réessayez dans quelques minutes.';
        $('f-envoyer').disabled = false;
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    ['c-effectif', 'c-entites', 'c-parametrage'].forEach(function (id) { $(id).addEventListener('input', majConseil); });
    $('commande').addEventListener('submit', envoyer);
    if (/abandon=1/.test(location.search)) $('f-erreur').textContent = 'Paiement interrompu : votre commande n\'est pas réglée.';
    majConseil();
    etatDesVentes();
  });
})();
