// Espace client du MCP iaai : connexion par lien reçu par courriel + appli d'authentification, puis licences, postes,
// code d'activation hors ligne, réservations, factures (portail Stripe) et journal.
// Le lien de connexion arrive dans le fragment (#lien=…), jamais envoyé au serveur du site ; il est retiré de la barre
// d'adresse aussitôt. La session (2 h) reste dans sessionStorage, effacée à la fermeture de l'onglet.
(function () {
  'use strict';
  var API = 'https://api.iaaisafe.com/api/v1/pro';
  var $ = function (id) { return document.getElementById(id); };

  var T = {
    fr: {
      titre: 'Espace client du MCP iaai', sortir: 'Se déconnecter', email: 'Adresse électronique du titulaire',
      nav_appel: 'Nous appeler', nav_rdv: 'Prendre rendez-vous', nav_appel_c: 'Appeler', nav_rdv_c: 'Rendez-vous', nav_famille: 'Famille', nav_offres: 'Offres', nav_connexion: 'Se connecter', nav_app_d: 'Appli web des parents et des enfants', nav_espace: 'MCP iaai', nav_espace_d: 'Espace client : licences, postes, factures',
      lien_intro: "Saisissez l'adresse utilisée pour votre commande : vous recevrez un lien de connexion valable 15 minutes.",
      lien_bouton: 'Recevoir un lien de connexion',
      enrol_intro: "Première connexion : scannez ce QR code avec votre application d'authentification (Google Authenticator, Microsoft Authenticator, 1Password…), puis saisissez le code à 6 chiffres qu'elle affiche.", qr: "QR code d'enrôlement de l'application d'authentification",
      enrol_lien: "Ouvrir dans l'application (sur téléphone)", enrol_secret: 'Ou saisissez cette clé à la main :',
      code: "Code à 6 chiffres de l'application, ou code de secours", code_bouton: 'Valider',
      secours_intro: "Voici vos 10 codes de secours. Chacun sert une seule fois, si vous perdez votre téléphone. Notez-les maintenant : ils ne seront plus affichés.",
      secours_ok: "J'ai noté mes codes",
      licence: 'Licence', numero: 'Numéro se terminant par', fin: "Valable jusqu'au", postes: 'Postes où le MCP est installé',
      telecharger: 'Télécharger le MCP iaai', aucun_poste: 'Aucun poste activé pour le moment.',
      poste: 'Poste', premiere: 'Activé le', derniere: 'Dernier code le', liberer: 'Libérer ce poste',
      liberer_confirmer: 'Libérer ce poste ? Le MCP y cessera de fonctionner à la fin de son code en cours (30 jours au plus).',
      liberations: 'Libérations encore possibles sur 30 jours :',
      hl_titre: 'Activer un poste',
      hl_intro: "Pour activer un nouveau poste, avec ou sans accès à Internet : copiez le défi affiché par le MCP, collez-le ici dans les 10 minutes, puis recopiez le code obtenu dans le MCP.",
      hl_defi: 'Défi affiché par le MCP', hl_bouton: 'Obtenir le code', hl_resultat: 'Code à saisir dans le MCP (usage unique) :',
      copier: 'Copier', copie: 'Copié',
      commandes: 'Réservations et demandes en cours', annuler: 'Annuler la réservation',
      annuler_confirmer: 'Annuler cette réservation ? Le prix réservé ne sera plus garanti.',
      factures: 'Factures et paiement', ouvrir_factures: 'Voir les factures',
      journal: 'Journal de vos licences', aucun: 'Rien pour le moment.',
      aide: 'Une question, un téléphone perdu ?', lancement: 'prix de lancement',
      statuts: { active: 'active', resiliee: 'résiliée', suspendue: 'suspendue', expiree: 'expirée', reservee: 'réservée',
        devis_recu: 'devis demandé', annulee: 'annulée', en_attente: 'paiement en attente' },
      evenements: { activation: 'activation', hors_ligne: 'code hors ligne', cle_changee: 'refus : poste réinstallé trop souvent',
        liberation: 'poste libéré', annulation: 'réservation annulée', connexion: 'connexion' },
      panne: 'Le service ne répond pas. Réessayez dans quelques minutes.'
    },
    en: {
      titre: 'iaai MCP customer area', sortir: 'Sign out', email: 'Licence holder email address',
      nav_appel: 'Call us', nav_rdv: 'Book a meeting', nav_appel_c: 'Call', nav_rdv_c: 'Meeting', nav_famille: 'Family', nav_offres: 'Offers', nav_connexion: 'Sign in', nav_app_d: 'Web app for parents and children', nav_espace: 'iaai MCP', nav_espace_d: 'Customer area: licences, workstations, invoices',
      lien_intro: 'Enter the address used for your order: you will receive a sign-in link valid for 15 minutes.',
      lien_bouton: 'Send me a sign-in link',
      enrol_intro: 'First sign-in: scan this QR code with your authenticator app (Google Authenticator, Microsoft Authenticator, 1Password…), then enter the 6-digit code it shows.', qr: 'Authenticator app enrolment QR code',
      enrol_lien: 'Open in the app (on a phone)', enrol_secret: 'Or type this key manually:',
      code: 'App 6-digit code, or backup code', code_bouton: 'Confirm',
      secours_intro: 'Here are your 10 backup codes. Each works once, if you lose your phone. Write them down now: they will not be shown again.',
      secours_ok: 'I have saved my codes',
      licence: 'Licence', numero: 'Number ending in', fin: 'Valid until', postes: 'Computers where the MCP is installed',
      telecharger: 'Download the iaai MCP', aucun_poste: 'No computer activated yet.',
      poste: 'Computer', premiere: 'Activated on', derniere: 'Last code on', liberer: 'Free this computer',
      liberer_confirmer: 'Free this computer? The MCP will stop working there when its current code ends (30 days at most).',
      liberations: 'Releases still possible over 30 days:',
      hl_titre: 'Activate a workstation',
      hl_intro: 'To activate a new workstation, with or without Internet access: copy the challenge shown by the MCP, paste it here within 10 minutes, then copy the resulting code into the MCP.',
      hl_defi: 'Challenge shown by the MCP', hl_bouton: 'Get the code', hl_resultat: 'Code to enter in the MCP (single use):',
      copier: 'Copy', copie: 'Copied',
      commandes: 'Pending reservations and requests', annuler: 'Cancel the reservation',
      annuler_confirmer: 'Cancel this reservation? The reserved price will no longer be guaranteed.',
      factures: 'Invoices and payment', ouvrir_factures: 'View invoices',
      journal: 'Licence log', aucun: 'Nothing yet.',
      aide: 'A question, a lost phone?', lancement: 'launch price',
      statuts: { active: 'active', resiliee: 'cancelled', suspendue: 'suspended', expiree: 'expired', reservee: 'reserved',
        devis_recu: 'quote requested', annulee: 'cancelled', en_attente: 'payment pending' },
      evenements: { activation: 'activation', hors_ligne: 'offline code', cle_changee: 'refused: computer reinstalled too often',
        liberation: 'computer freed', annulation: 'reservation cancelled', connexion: 'sign-in' },
      panne: 'The service is not responding. Please try again in a few minutes.'
    },
    de: {
      titre: 'Kundenbereich des iaai MCP', sortir: 'Abmelden', email: 'E-Mail-Adresse des Lizenzinhabers',
      nav_appel: 'Anrufen', nav_rdv: 'Termin vereinbaren', nav_appel_c: 'Anrufen', nav_rdv_c: 'Termin', nav_famille: 'Familie', nav_offres: 'Angebote', nav_connexion: 'Anmelden', nav_app_d: 'Web-App für Eltern und Kinder', nav_espace: 'iaai MCP', nav_espace_d: 'Kundenbereich: Lizenzen, Arbeitsplätze, Rechnungen',
      lien_intro: 'Geben Sie die bei der Bestellung verwendete Adresse ein: Sie erhalten einen Anmeldelink, der 15 Minuten gültig ist.',
      lien_bouton: 'Anmeldelink erhalten',
      enrol_intro: 'Erste Anmeldung: Scannen Sie diesen QR-Code mit Ihrer Authentifizierungs-App (Google Authenticator, Microsoft Authenticator, 1Password…) und geben Sie den angezeigten 6-stelligen Code ein.', qr: 'QR-Code zur Einrichtung der Authentifizierungs-App',
      enrol_lien: 'In der App öffnen (auf dem Telefon)', enrol_secret: 'Oder geben Sie diesen Schlüssel von Hand ein:',
      code: '6-stelliger Code der App oder Notfallcode', code_bouton: 'Bestätigen',
      secours_intro: 'Hier sind Ihre 10 Notfallcodes. Jeder gilt einmal, falls Sie Ihr Telefon verlieren. Notieren Sie sie jetzt: Sie werden nicht mehr angezeigt.',
      secours_ok: 'Ich habe meine Codes notiert',
      licence: 'Lizenz', numero: 'Nummer endet auf', fin: 'Gültig bis', postes: 'Rechner, auf denen der MCP installiert ist',
      telecharger: 'iaai MCP herunterladen', aucun_poste: 'Noch kein Rechner aktiviert.',
      poste: 'Rechner', premiere: 'Aktiviert am', derniere: 'Letzter Code am', liberer: 'Rechner freigeben',
      liberer_confirmer: 'Diesen Rechner freigeben? Der MCP funktioniert dort nach Ablauf seines aktuellen Codes nicht mehr (höchstens 30 Tage).',
      liberations: 'Noch mögliche Freigaben in 30 Tagen:',
      hl_titre: 'Rechner aktivieren',
      hl_intro: 'Um einen neuen Rechner zu aktivieren, mit oder ohne Internetzugang: Kopieren Sie den vom MCP angezeigten Prüfcode, fügen Sie ihn hier innerhalb von 10 Minuten ein und übertragen Sie den erhaltenen Code in den MCP.',
      hl_defi: 'Vom MCP angezeigter Prüfcode', hl_bouton: 'Code erhalten', hl_resultat: 'Im MCP einzugebender Code (einmalig):',
      copier: 'Kopieren', copie: 'Kopiert',
      commandes: 'Laufende Reservierungen und Anfragen', annuler: 'Reservierung stornieren',
      annuler_confirmer: 'Diese Reservierung stornieren? Der reservierte Preis ist dann nicht mehr garantiert.',
      factures: 'Rechnungen und Zahlung', ouvrir_factures: 'Rechnungen ansehen',
      journal: 'Protokoll Ihrer Lizenzen', aucun: 'Noch nichts.',
      aide: 'Eine Frage, Telefon verloren?', lancement: 'Einführungspreis',
      statuts: { active: 'aktiv', resiliee: 'gekündigt', suspendue: 'gesperrt', expiree: 'abgelaufen', reservee: 'reserviert',
        devis_recu: 'Angebot angefragt', annulee: 'storniert', en_attente: 'Zahlung ausstehend' },
      evenements: { activation: 'Aktivierung', hors_ligne: 'Offline-Code', cle_changee: 'abgelehnt: Rechner zu oft neu installiert',
        liberation: 'Rechner freigegeben', annulation: 'Reservierung storniert', connexion: 'Anmeldung' },
      panne: 'Der Dienst antwortet nicht. Bitte versuchen Sie es in einigen Minuten erneut.'
    },
    es: {
      titre: 'Espacio de cliente del MCP iaai', sortir: 'Cerrar sesión', email: 'Dirección de correo del titular',
      nav_appel: 'Llamarnos', nav_rdv: 'Pedir cita', nav_appel_c: 'Llamar', nav_rdv_c: 'Cita', nav_famille: 'Familia', nav_offres: 'Ofertas', nav_connexion: 'Iniciar sesión', nav_app_d: 'App web para padres e hijos', nav_espace: 'MCP iaai', nav_espace_d: 'Área de cliente: licencias, puestos, facturas',
      lien_intro: 'Introduzca la dirección utilizada en su pedido: recibirá un enlace de conexión válido durante 15 minutos.',
      lien_bouton: 'Recibir un enlace de conexión',
      enrol_intro: 'Primera conexión: escanee este código QR con su aplicación de autenticación (Google Authenticator, Microsoft Authenticator, 1Password…) e introduzca el código de 6 cifras que muestra.', qr: 'Código QR de registro de la aplicación de autenticación',
      enrol_lien: 'Abrir en la aplicación (en el teléfono)', enrol_secret: 'O introduzca esta clave a mano:',
      code: 'Código de 6 cifras de la aplicación o código de respaldo', code_bouton: 'Validar',
      secours_intro: 'Estos son sus 10 códigos de respaldo. Cada uno sirve una sola vez, si pierde su teléfono. Anótelos ahora: no se volverán a mostrar.',
      secours_ok: 'He anotado mis códigos',
      licence: 'Licencia', numero: 'Número que termina en', fin: 'Válida hasta', postes: 'Equipos donde está instalado el MCP',
      telecharger: 'Descargar el MCP iaai', aucun_poste: 'Todavía no hay ningún equipo activado.',
      poste: 'Equipo', premiere: 'Activado el', derniere: 'Último código el', liberer: 'Liberar este equipo',
      liberer_confirmer: '¿Liberar este equipo? El MCP dejará de funcionar en él al terminar su código actual (30 días como máximo).',
      liberations: 'Liberaciones aún posibles en 30 días:',
      hl_titre: 'Activar un equipo',
      hl_intro: 'Para activar un equipo nuevo, con o sin acceso a Internet: copie el desafío que muestra el MCP, péguelo aquí en menos de 10 minutos y copie el código obtenido en el MCP.',
      hl_defi: 'Desafío que muestra el MCP', hl_bouton: 'Obtener el código', hl_resultat: 'Código que debe introducir en el MCP (un solo uso):',
      copier: 'Copiar', copie: 'Copiado',
      commandes: 'Reservas y solicitudes en curso', annuler: 'Anular la reserva',
      annuler_confirmer: '¿Anular esta reserva? El precio reservado dejará de estar garantizado.',
      factures: 'Facturas y pago', ouvrir_factures: 'Ver las facturas',
      journal: 'Registro de sus licencias', aucun: 'Nada por ahora.',
      aide: '¿Una pregunta, un teléfono perdido?', lancement: 'precio de lanzamiento',
      statuts: { active: 'activa', resiliee: 'rescindida', suspendue: 'suspendida', expiree: 'caducada', reservee: 'reservada',
        devis_recu: 'presupuesto solicitado', annulee: 'anulada', en_attente: 'pago pendiente' },
      evenements: { activation: 'activación', hors_ligne: 'código sin conexión', cle_changee: 'rechazo: equipo reinstalado demasiadas veces',
        liberation: 'equipo liberado', annulation: 'reserva anulada', connexion: 'conexión' },
      panne: 'El servicio no responde. Inténtelo de nuevo en unos minutos.'
    },
    it: {
      titre: "Spazio clienti dell'MCP iaai", sortir: 'Esci', email: 'Indirizzo e-mail del titolare',
      nav_appel: 'Chiamateci', nav_rdv: 'Prendere appuntamento', nav_appel_c: 'Chiamare', nav_rdv_c: 'Appuntamento', nav_famille: 'Famiglia', nav_offres: 'Offerte', nav_connexion: 'Accedi', nav_app_d: 'App web per genitori e figli', nav_espace: 'MCP iaai', nav_espace_d: 'Area clienti: licenze, postazioni, fatture',
      lien_intro: "Inserite l'indirizzo usato per l'ordine: riceverete un link di accesso valido 15 minuti.",
      lien_bouton: 'Ricevere un link di accesso',
      enrol_intro: "Primo accesso: inquadrate questo codice QR con l'app di autenticazione (Google Authenticator, Microsoft Authenticator, 1Password…), poi inserite il codice a 6 cifre che mostra.", qr: "Codice QR di registrazione dell'app di autenticazione",
      enrol_lien: "Aprire nell'app (sul telefono)", enrol_secret: 'Oppure inserite questa chiave a mano:',
      code: "Codice a 6 cifre dell'app o codice di riserva", code_bouton: 'Confermare',
      secours_intro: 'Ecco i vostri 10 codici di riserva. Ognuno vale una sola volta, se perdete il telefono. Annotateli ora: non saranno più mostrati.',
      secours_ok: 'Ho annotato i codici',
      licence: 'Licenza', numero: 'Numero che termina con', fin: 'Valida fino al', postes: "Postazioni dove è installato l'MCP",
      telecharger: "Scaricare l'MCP iaai", aucun_poste: 'Nessuna postazione ancora attivata.',
      poste: 'Postazione', premiere: 'Attivata il', derniere: 'Ultimo codice il', liberer: 'Liberare questa postazione',
      liberer_confirmer: "Liberare questa postazione? L'MCP smetterà di funzionarvi alla fine del codice in corso (30 giorni al massimo).",
      liberations: 'Liberazioni ancora possibili in 30 giorni:',
      hl_titre: 'Attivare una postazione',
      hl_intro: "Per attivare una nuova postazione, con o senza accesso a Internet: copiate il codice di verifica mostrato dall'MCP, incollatelo qui entro 10 minuti, poi ricopiate nell'MCP il codice ottenuto.",
      hl_defi: "Codice di verifica mostrato dall'MCP", hl_bouton: 'Ottenere il codice', hl_resultat: "Codice da inserire nell'MCP (uso singolo):",
      copier: 'Copiare', copie: 'Copiato',
      commandes: 'Prenotazioni e richieste in corso', annuler: 'Annullare la prenotazione',
      annuler_confirmer: 'Annullare questa prenotazione? Il prezzo prenotato non sarà più garantito.',
      factures: 'Fatture e pagamento', ouvrir_factures: 'Vedere le fatture',
      journal: 'Registro delle vostre licenze', aucun: 'Ancora niente.',
      aide: 'Una domanda, un telefono perso?', lancement: 'prezzo di lancio',
      statuts: { active: 'attiva', resiliee: 'disdetta', suspendue: 'sospesa', expiree: 'scaduta', reservee: 'prenotata',
        devis_recu: 'preventivo richiesto', annulee: 'annullata', en_attente: 'pagamento in attesa' },
      evenements: { activation: 'attivazione', hors_ligne: 'codice offline', cle_changee: 'rifiuto: postazione reinstallata troppe volte',
        liberation: 'postazione liberata', annulation: 'prenotazione annullata', connexion: 'accesso' },
      panne: 'Il servizio non risponde. Riprovate tra qualche minuto.'
    },
    nl: {
      titre: 'Klantenomgeving van de iaai MCP', sortir: 'Afmelden', email: 'E-mailadres van de licentiehouder',
      nav_appel: 'Bel ons', nav_rdv: 'Afspraak maken', nav_appel_c: 'Bellen', nav_rdv_c: 'Afspraak', nav_famille: 'Gezin', nav_offres: 'Aanbod', nav_connexion: 'Inloggen', nav_app_d: 'Web-app voor ouders en kinderen', nav_espace: 'iaai MCP', nav_espace_d: 'Klantenomgeving: licenties, werkplekken, facturen',
      lien_intro: 'Voer het adres in dat u bij uw bestelling gebruikte: u ontvangt een aanmeldlink die 15 minuten geldig is.',
      lien_bouton: 'Aanmeldlink ontvangen',
      enrol_intro: 'Eerste aanmelding: scan deze QR-code met uw authenticatie-app (Google Authenticator, Microsoft Authenticator, 1Password…) en voer de 6-cijferige code in die ze toont.', qr: 'QR-code om de authenticatie-app in te stellen',
      enrol_lien: 'Openen in de app (op de telefoon)', enrol_secret: 'Of typ deze sleutel met de hand:',
      code: '6-cijferige code van de app, of reservecode', code_bouton: 'Bevestigen',
      secours_intro: 'Dit zijn uw 10 reservecodes. Elke code werkt één keer, als u uw telefoon verliest. Noteer ze nu: ze worden niet meer getoond.',
      secours_ok: 'Ik heb mijn codes genoteerd',
      licence: 'Licentie', numero: 'Nummer eindigend op', fin: 'Geldig tot', postes: 'Computers waarop de MCP is geïnstalleerd',
      telecharger: 'De iaai MCP downloaden', aucun_poste: 'Nog geen computer geactiveerd.',
      poste: 'Computer', premiere: 'Geactiveerd op', derniere: 'Laatste code op', liberer: 'Deze computer vrijgeven',
      liberer_confirmer: 'Deze computer vrijgeven? De MCP stopt daar wanneer de huidige code afloopt (hoogstens 30 dagen).',
      liberations: 'Nog mogelijke vrijgaven in 30 dagen:',
      hl_titre: 'Een werkplek activeren',
      hl_intro: 'Om een nieuwe werkplek te activeren, met of zonder internettoegang: kopieer de controlecode die de MCP toont, plak ze hier binnen 10 minuten en neem de verkregen code over in de MCP.',
      hl_defi: 'Controlecode getoond door de MCP', hl_bouton: 'Code ophalen', hl_resultat: 'In de MCP in te voeren code (eenmalig):',
      copier: 'Kopiëren', copie: 'Gekopieerd',
      commandes: 'Lopende reserveringen en aanvragen', annuler: 'Reservering annuleren',
      annuler_confirmer: 'Deze reservering annuleren? De gereserveerde prijs is dan niet meer gegarandeerd.',
      factures: 'Facturen en betaling', ouvrir_factures: 'Facturen bekijken',
      journal: 'Logboek van uw licenties', aucun: 'Nog niets.',
      aide: 'Een vraag, telefoon kwijt?', lancement: 'introductieprijs',
      statuts: { active: 'actief', resiliee: 'opgezegd', suspendue: 'geschorst', expiree: 'verlopen', reservee: 'gereserveerd',
        devis_recu: 'offerte aangevraagd', annulee: 'geannuleerd', en_attente: 'betaling in behandeling' },
      evenements: { activation: 'activering', hors_ligne: 'offline code', cle_changee: 'geweigerd: computer te vaak opnieuw geïnstalleerd',
        liberation: 'computer vrijgegeven', annulation: 'reservering geannuleerd', connexion: 'aanmelding' },
      panne: 'De dienst antwoordt niet. Probeer het over enkele minuten opnieuw.'
    }
  };

  // ------------------------------------------------------------ état
  function lireStockage(cle) { try { return sessionStorage.getItem(cle); } catch (e) { return null; } }
  function ecrireStockage(cle, v) {
    try { if (v === null) sessionStorage.removeItem(cle); else sessionStorage.setItem(cle, v); } catch (e) { /* navigation privée */ }
  }
  var langue = (function () {
    var l = lireStockage('mcp-langue') || (navigator.language || 'fr').slice(0, 2);
    return T[l] ? l : 'fr';
  })();
  var session = lireStockage('mcp-session');
  var etape = null;   // jeton entre le lien et le code
  var t = function (cle) { return T[langue][cle]; };

  function traduire() {
    document.documentElement.lang = langue;
    $('langue').value = langue;
    document.title = t('titre');
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (e) { e.textContent = t(e.dataset.t); });
    var famille = document.querySelector('#nav-produits [data-t="nav_famille"]');
    if (famille) famille.href = 'famille/' + langue + '.html';
    var offres = document.querySelector('#nav-produits [data-t="nav_offres"]');
    if (offres) offres.href = 'offres/' + langue + '.html';
    var rdv = document.getElementById('nav-rdv');
    if (rdv) rdv.href = 'rendez-vous/' + langue + '.html';
  }

  function vue(id) {
    ['v-lien', 'v-code', 'v-secours', 'v-espace'].forEach(function (v) { $(v).hidden = v !== id; });
    $('sortir').hidden = id !== 'v-espace';
  }

  function erreur(texte) { $('erreur').textContent = texte || ''; }

  function el(balise, texte, classe) {
    var e = document.createElement(balise);
    if (texte !== undefined && texte !== null) e.textContent = texte;
    if (classe) e.className = classe;
    return e;
  }

  function date(iso) { return iso ? new Date(iso).toLocaleDateString(langue) : ''; }

  // ------------------------------------------------------------ appels
  function appel(chemin, corps, methode) {
    var entetes = { 'Content-Type': 'application/json' };
    if (session) entetes.Authorization = 'Bearer ' + session;
    var options = { method: methode || 'POST', headers: entetes };
    if (corps) { corps.langue = langue; options.body = JSON.stringify(corps); }
    return fetch(API + chemin, options).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status === 401 && session) { deconnecter(); }
        if (!r.ok) { throw new Error(typeof d.detail === 'string' ? d.detail : t('panne')); }
        return d;
      });
    }, function () { throw new Error(t('panne')); });
  }

  function deconnecter() {
    session = null;
    ecrireStockage('mcp-session', null);
    vue('v-lien');
  }

  // QR code de l'adresse otpauth:// (bibliothèque qrcode-generator) dessiné en SVG, sans innerHTML. Fond blanc et
  // marge de 4 modules, exigés par les lecteurs, même en thème sombre. Sans la bibliothèque : lien et clé seulement.
  function dessinerQr(zone, texte) {
    zone.textContent = '';
    if (typeof window.qrcode !== 'function') return;
    var qr = window.qrcode(0, 'M');
    qr.addData(texte, 'Byte');
    qr.make();
    var n = qr.getModuleCount(), m = 4, ns = 'http://www.w3.org/2000/svg', d = '';
    for (var r = 0; r < n; r += 1) {
      for (var c = 0; c < n; c += 1) {
        if (qr.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
      }
    }
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + (n + 2 * m) + ' ' + (n + 2 * m));
    svg.setAttribute('shape-rendering', 'crispEdges');
    var fond = document.createElementNS(ns, 'rect');
    fond.setAttribute('width', '100%');
    fond.setAttribute('height', '100%');
    fond.setAttribute('fill', '#ffffff');
    var points = document.createElementNS(ns, 'path');
    points.setAttribute('d', d);
    points.setAttribute('fill', '#000000');
    svg.appendChild(fond);
    svg.appendChild(points);
    zone.appendChild(svg);
    zone.setAttribute('aria-label', t('qr'));
  }

  // ------------------------------------------------------------ connexion
  function demanderLien(ev) {
    ev.preventDefault();
    erreur('');
    appel('/espace/lien', { email: $('email').value.trim() }).then(function (d) {
      $('lien-envoye').textContent = d.detail;
      $('lien-envoye').hidden = false;
    }, function (e) { erreur(e.message); });
  }

  function ouvrirLien(jeton) {
    appel('/espace/connexion', { lien: jeton }).then(function (d) {
      etape = d.jeton;
      $('enrolement').hidden = d.etape !== 'enrolement';
      if (d.etape === 'enrolement') {
        dessinerQr($('qr'), d.uri);
        $('otpauth').href = d.uri;
        $('secret').textContent = d.secret.replace(/(.{4})/g, '$1 ').trim();
      }
      vue('v-code');
      $('code').focus();
    }, function (e) { vue('v-lien'); erreur(e.message); });
  }

  function envoyerCode(ev) {
    ev.preventDefault();
    erreur('');
    appel('/espace/code', { jeton: etape, code: $('code').value.trim() }).then(function (d) {
      erreur('');
      session = d.session;
      ecrireStockage('mcp-session', session);
      $('code').value = '';
      if (d.secours) {
        var liste = $('secours');
        liste.textContent = '';
        d.secours.forEach(function (c) { liste.appendChild(el('li', c)); });
        vue('v-secours');
      } else {
        charger();
      }
    }, function (e) { erreur(e.message); });
  }

  // ------------------------------------------------------------ espace
  function charger() {
    erreur('');
    appel('/espace?langue=' + langue, null, 'GET').then(afficher, function (e) { erreur(e.message); });
  }

  function afficher(d) {
    vue('v-espace');
    $('qui').textContent = d.email;
    var zone = $('licences');
    zone.textContent = '';
    d.licences.forEach(function (l) {
      var carte = el('article', null, 'encart licence');
      carte.appendChild(el('h2', t('licence') + ' ' + l.offre + ' — ' + l.societe));
      carte.appendChild(el('p', t('numero') + ' ' + l.numero_fin + ' · ' + (T[langue].statuts[l.statut] || l.statut) +
        ' · ' + t('fin') + ' ' + date(l.fin)));
      if (l.telechargement) {
        var a = el('a', t('telecharger'), 'bouton');
        a.href = l.telechargement;
        carte.appendChild(a);
      }
      carte.appendChild(el('h3', t('postes') + ' : ' + l.postes_actifs.length + ' / ' + l.postes));
      if (!l.postes_actifs.length) carte.appendChild(el('p', t('aucun_poste'), 'petit'));
      l.postes_actifs.forEach(function (p) {
        var ligne = el('p', t('poste') + ' ' + p.rang + ' (' + p.poste + '…) · ' + t('premiere') + ' ' + date(p.premiere) +
          ' · ' + t('derniere') + ' ' + date(p.derniere) + ' ');
        if (l.liberations_restantes > 0) {
          var b = el('button', t('liberer'), 'bouton');
          b.type = 'button';
          b.addEventListener('click', function () {
            if (!window.confirm(t('liberer_confirmer'))) return;
            appel('/espace/liberer', { activation_id: p.id }).then(charger, function (e) { erreur(e.message); });
          });
          ligne.appendChild(b);
        }
        carte.appendChild(ligne);
      });
      carte.appendChild(el('p', t('liberations') + ' ' + l.liberations_restantes, 'petit'));
      zone.appendChild(carte);
    });

    var cmd = $('commandes');
    cmd.textContent = '';
    if (d.commandes.length) {
      cmd.appendChild(el('h2', t('commandes')));
      d.commandes.forEach(function (c) {
        var ligne = el('p', c.offre + ' — ' + c.societe + ' · ' + (T[langue].statuts[c.statut] || c.statut) + ' · ' +
          date(c.cree_le) + (c.lancement && c.statut === 'reservee' ? ' · ' + t('lancement') : '') + ' ');
        if (c.statut === 'reservee') {
          var b = el('button', t('annuler'), 'bouton');
          b.type = 'button';
          b.addEventListener('click', function () {
            if (!window.confirm(t('annuler_confirmer'))) return;
            appel('/espace/annuler', { commande_id: c.id }).then(charger, function (e) { erreur(e.message); });
          });
          ligne.appendChild(b);
        }
        cmd.appendChild(ligne);
      });
    }

    var fac = $('factures');
    fac.textContent = '';
    var payantes = d.organisations.filter(function (o) { return o.factures; });
    if (payantes.length) {
      fac.appendChild(el('h2', t('factures')));
      payantes.forEach(function (o) {
        var b = el('button', t('ouvrir_factures') + ' — ' + o.societe, 'bouton');
        b.type = 'button';
        b.addEventListener('click', function () {
          appel('/espace/factures', { organisation_id: o.id }).then(function (r) { window.location.assign(r.url); },
            function (e) { erreur(e.message); });
        });
        fac.appendChild(b);
      });
    }

    var j = $('journal');
    j.textContent = '';
    if (!d.journal.length) { j.appendChild(el('caption', t('aucun'))); }
    d.journal.forEach(function (x) {
      var tr = el('tr');
      tr.appendChild(el('td', new Date(x.le).toLocaleString(langue)));
      tr.appendChild(el('td', T[langue].evenements[x.evenement] || x.evenement));
      tr.appendChild(el('td', x.detail));
      j.appendChild(tr);
    });
  }

  function codeHorsLigne(ev) {
    ev.preventDefault();
    erreur('');
    $('hl-resultat').hidden = true;
    appel('/espace/hors-ligne', { defi: $('defi').value }).then(function (d) {
      $('hl-code').value = d.code;
      $('hl-resultat').hidden = false;
      $('defi').value = '';
      charger();
    }, function (e) { erreur(e.message); });
  }

  function copier() {
    var b = $('hl-copier');
    if (navigator.clipboard) {
      navigator.clipboard.writeText($('hl-code').value).then(function () { b.textContent = t('copie'); });
    } else {
      $('hl-code').select();
    }
  }

  // ------------------------------------------------------------ démarrage
  document.addEventListener('DOMContentLoaded', function () {
    traduire();
    $('langue').addEventListener('change', function () {
      langue = this.value;
      ecrireStockage('mcp-langue', langue);
      traduire();
      if (session && !$('v-espace').hidden) charger();
    });
    $('f-lien').addEventListener('submit', demanderLien);
    $('f-code').addEventListener('submit', envoyerCode);
    $('f-hl').addEventListener('submit', codeHorsLigne);
    $('hl-copier').addEventListener('click', copier);
    $('secours-ok').addEventListener('click', charger);
    // « Se déconnecter » coupe la session côté serveur (toutes les sessions du titulaire), puis localement.
    $('sortir').addEventListener('click', function () {
      if (!session) { deconnecter(); return; }
      appel('/espace/sortir', {}).catch(function () { /* session déjà expirée : rien à couper */ }).then(deconnecter);
    });

    var lien = new URLSearchParams(location.hash.slice(1)).get('lien');
    if (lien) {
      history.replaceState(null, '', location.pathname);
      ouvrirLien(lien);
    } else if (session) {
      charger();
    } else {
      vue('v-lien');
    }
  });
})();
