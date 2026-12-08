// Espace client du MCP iaai : connexion par lien reçu par courriel + appli d'authentification, puis licences, postes,
// code d'activation hors ligne, réservations, factures (portail Stripe) et journal. Sur la page de connexion : les
// partenaires de formation réglés dans le back-office.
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
      cx_titre: "Connexion sécurisée", cx_e1: "Un lien à usage unique, valable 15 minutes, arrive dans votre boîte de réception.", cx_e2: "Votre appli d'authentification confirme que c'est bien vous : aucun mot de passe à retenir.", cx_e3: "La session dure 2 heures ; « Se déconnecter » la ferme sur tous vos appareils.", ap_titre: "Dans votre espace", ap_1: "Vos licences et leur échéance", ap_2: "Les postes où le MCP iaai est installé, à libérer en un clic", ap_3: "Activer un nouveau poste, avec ou sans accès à Internet", ap_4: "Vos factures et votre moyen de paiement", ap_5: "Le journal de vos licences", ap_pas_client: "Pas encore client ?", ap_offres: "Découvrir le MCP iaai et ses offres", fo_titre: "Se former avec nos partenaires", fo_intro: "Des partenaires indépendants pour former et accompagner vos équipes dans l'adoption de l'IA et du MCP iaai.", fo_lien: "Découvrir", fo_note: "Partenaires indépendants : vous contractez directement avec eux, Snouki n'est pas partie à leurs prestations. Sites externes, ouverts dans un nouvel onglet.",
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
      hl_e1: "Installez le MCP sur le poste : avec Claude Desktop, ouvrez le fichier .mcpb reçu, cliquez sur « Installer » et choisissez votre capsule iaai.iaaicap.", hl_e2: "Dans une nouvelle conversation, écrivez « Active ma licence MCP iaai » avec votre numéro de licence (courriel de livraison) : le MCP affiche un défi.", hl_e3: "Copiez le défi en entier, collez-le ci-dessous dans les 10 minutes, puis cliquez sur « Obtenir le code ».", hl_e4: "Copiez le code obtenu et collez-le dans la conversation : le poste est activé pour 30 jours et se renouvelle seul s'il a accès à Internet.",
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
      titre: 'MCP iaai customer area', sortir: 'Sign out', email: 'Licence holder email address',
      nav_appel: 'Call us', nav_rdv: 'Book a meeting', nav_appel_c: 'Call', nav_rdv_c: 'Meeting', nav_famille: 'Family', nav_offres: 'Offers', nav_connexion: 'Sign in', nav_app_d: 'Web app for parents and children', nav_espace: 'MCP iaai', nav_espace_d: 'Customer area: licences, workstations, invoices',
      lien_intro: 'Enter the address used for your order: you will receive a sign-in link valid for 15 minutes.',
      lien_bouton: 'Send me a sign-in link',
      cx_titre: "Secure sign-in", cx_e1: "A single-use link, valid for 15 minutes, arrives in your inbox.", cx_e2: "Your authenticator app confirms it is really you: no password to remember.", cx_e3: "The session lasts 2 hours; “Sign out” closes it on all your devices.", ap_titre: "In your customer area", ap_1: "Your licences and their expiry dates", ap_2: "The workstations where the MCP iaai is installed, released in one click", ap_3: "Activate a new workstation, with or without Internet access", ap_4: "Your invoices and payment method", ap_5: "Your licence log", ap_pas_client: "Not a customer yet?", ap_offres: "Discover the MCP iaai and its offers", fo_titre: "Training with our partners", fo_intro: "Independent partners to train and support your teams as they adopt AI and the MCP iaai.", fo_lien: "Learn more", fo_note: "Independent partners: you contract with them directly; Snouki is not a party to their services. External websites, opened in a new tab.",
      enrol_intro: 'First sign-in: scan this QR code with your authenticator app (Google Authenticator, Microsoft Authenticator, 1Password…), then enter the 6-digit code it shows.', qr: 'Authenticator app enrolment QR code',
      enrol_lien: 'Open in the app (on a phone)', enrol_secret: 'Or type this key manually:',
      code: 'App 6-digit code, or backup code', code_bouton: 'Confirm',
      secours_intro: 'Here are your 10 backup codes. Each works once, if you lose your phone. Write them down now: they will not be shown again.',
      secours_ok: 'I have saved my codes',
      licence: 'Licence', numero: 'Number ending in', fin: 'Valid until', postes: 'Workstations where the MCP is installed',
      telecharger: 'Download the MCP iaai', aucun_poste: 'No workstation activated yet.',
      poste: 'Workstation', premiere: 'Activated on', derniere: 'Last code on', liberer: 'Release this workstation',
      liberer_confirmer: 'Release this workstation? The MCP will stop working there when its current code ends (30 days at most).',
      liberations: 'Releases still possible over 30 days:',
      hl_titre: 'Activate a workstation',
      hl_e1: "Install the MCP on the workstation: with Claude Desktop, open the .mcpb file you received, click “Install” and pick your iaai.iaaicap capsule.", hl_e2: "In a new conversation, write “Activate my MCP iaai licence” with your licence number (delivery email): the MCP shows a challenge.", hl_e3: "Copy the whole challenge, paste it below within 10 minutes, then click “Get the code”.", hl_e4: "Copy the code you get and paste it into the conversation: the workstation is activated for 30 days and renews itself if it has Internet access.",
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
      evenements: { activation: 'activation', hors_ligne: 'offline code', cle_changee: 'refused: workstation reinstalled too often',
        liberation: 'workstation released', annulation: 'reservation cancelled', connexion: 'sign-in' },
      panne: 'The service is not responding. Please try again in a few minutes.'
    },
    de: {
      titre: 'Kundenbereich des MCP iaai', sortir: 'Abmelden', email: 'E-Mail-Adresse des Lizenzinhabers',
      nav_appel: 'Anrufen', nav_rdv: 'Termin vereinbaren', nav_appel_c: 'Anrufen', nav_rdv_c: 'Termin', nav_famille: 'Familie', nav_offres: 'Angebote', nav_connexion: 'Anmelden', nav_app_d: 'Web-App für Eltern und Kinder', nav_espace: 'MCP iaai', nav_espace_d: 'Kundenbereich: Lizenzen, Rechner, Rechnungen',
      lien_intro: 'Geben Sie die bei der Bestellung verwendete Adresse ein: Sie erhalten einen Anmeldelink, der 15 Minuten gültig ist.',
      lien_bouton: 'Anmeldelink erhalten',
      cx_titre: "Sichere Anmeldung", cx_e1: "Ein Einmal-Link, 15 Minuten gültig, kommt in Ihr Postfach.", cx_e2: "Ihre Authentifizierungs-App bestätigt, dass Sie es sind: kein Passwort, das Sie sich merken müssen.", cx_e3: "Die Sitzung dauert 2 Stunden; „Abmelden“ beendet sie auf allen Ihren Geräten.", ap_titre: "In Ihrem Kundenbereich", ap_1: "Ihre Lizenzen und deren Laufzeit", ap_2: "Die Rechner, auf denen der MCP iaai installiert ist, mit einem Klick freigeben", ap_3: "Einen neuen Rechner aktivieren, mit oder ohne Internetzugang", ap_4: "Ihre Rechnungen und Ihre Zahlungsart", ap_5: "Das Protokoll Ihrer Lizenzen", ap_pas_client: "Noch kein Kunde?", ap_offres: "Den MCP iaai und seine Angebote entdecken", fo_titre: "Weiterbildung mit unseren Partnern", fo_intro: "Unabhängige Partner, die Ihre Teams bei der Einführung von KI und des MCP iaai schulen und begleiten.", fo_lien: "Mehr erfahren", fo_note: "Unabhängige Partner: Sie schließen Ihren Vertrag direkt mit ihnen; Snouki ist nicht Partei ihrer Leistungen. Externe Websites, in einem neuen Tab geöffnet.",
      enrol_intro: 'Erste Anmeldung: Scannen Sie diesen QR-Code mit Ihrer Authentifizierungs-App (Google Authenticator, Microsoft Authenticator, 1Password…) und geben Sie den angezeigten 6-stelligen Code ein.', qr: 'QR-Code zur Einrichtung der Authentifizierungs-App',
      enrol_lien: 'In der App öffnen (auf dem Telefon)', enrol_secret: 'Oder geben Sie diesen Schlüssel von Hand ein:',
      code: '6-stelliger Code der App oder Notfallcode', code_bouton: 'Bestätigen',
      secours_intro: 'Hier sind Ihre 10 Notfallcodes. Jeder gilt einmal, falls Sie Ihr Telefon verlieren. Notieren Sie sie jetzt: Sie werden nicht mehr angezeigt.',
      secours_ok: 'Ich habe meine Codes notiert',
      licence: 'Lizenz', numero: 'Nummer endet auf', fin: 'Gültig bis', postes: 'Rechner, auf denen der MCP installiert ist',
      telecharger: 'MCP iaai herunterladen', aucun_poste: 'Noch kein Rechner aktiviert.',
      poste: 'Rechner', premiere: 'Aktiviert am', derniere: 'Letzter Code am', liberer: 'Rechner freigeben',
      liberer_confirmer: 'Diesen Rechner freigeben? Der MCP funktioniert dort nach Ablauf seines aktuellen Codes nicht mehr (höchstens 30 Tage).',
      liberations: 'Noch mögliche Freigaben in 30 Tagen:',
      hl_titre: 'Rechner aktivieren',
      hl_e1: "Installieren Sie den MCP auf dem Rechner: Öffnen Sie mit Claude Desktop die erhaltene .mcpb-Datei, klicken Sie auf „Installieren“ und wählen Sie Ihre Kapsel iaai.iaaicap.", hl_e2: "Schreiben Sie in einer neuen Unterhaltung „Aktiviere meine MCP-iaai-Lizenz“ mit Ihrer Lizenznummer (Liefer-E-Mail): Der MCP zeigt einen Prüfcode.", hl_e3: "Kopieren Sie den gesamten Prüfcode, fügen Sie ihn innerhalb von 10 Minuten unten ein und klicken Sie auf „Code erhalten“.", hl_e4: "Kopieren Sie den erhaltenen Code in die Unterhaltung: Der Rechner ist 30 Tage aktiviert und verlängert sich selbst, wenn er Internetzugang hat.",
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
      nav_appel: 'Llamarnos', nav_rdv: 'Pedir cita', nav_appel_c: 'Llamar', nav_rdv_c: 'Cita', nav_famille: 'Familia', nav_offres: 'Ofertas', nav_connexion: 'Iniciar sesión', nav_app_d: 'App web para padres e hijos', nav_espace: 'MCP iaai', nav_espace_d: 'Espacio de cliente: licencias, equipos, facturas',
      lien_intro: 'Introduzca la dirección utilizada en su pedido: recibirá un enlace de conexión válido durante 15 minutos.',
      lien_bouton: 'Recibir un enlace de conexión',
      cx_titre: "Acceso seguro", cx_e1: "Un enlace de un solo uso, válido 15 minutos, llega a su bandeja de entrada.", cx_e2: "Su aplicación de autenticación confirma que es usted: ninguna contraseña que recordar.", cx_e3: "La sesión dura 2 horas; «Cerrar sesión» la cierra en todos sus dispositivos.", ap_titre: "En su espacio de cliente", ap_1: "Sus licencias y su vencimiento", ap_2: "Los equipos donde está instalado el MCP iaai, que puede liberar con un clic", ap_3: "Activar un nuevo equipo, con o sin acceso a Internet", ap_4: "Sus facturas y su medio de pago", ap_5: "El registro de sus licencias", ap_pas_client: "¿Aún no es cliente?", ap_offres: "Descubrir el MCP iaai y sus ofertas", fo_titre: "Formarse con nuestros socios", fo_intro: "Socios independientes para formar y acompañar a sus equipos en la adopción de la IA y del MCP iaai.", fo_lien: "Descubrir", fo_note: "Socios independientes: usted contrata directamente con ellos; Snouki no es parte en sus servicios. Sitios externos, abiertos en una nueva pestaña.",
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
      hl_e1: "Instale el MCP en el equipo: con Claude Desktop, abra el archivo .mcpb recibido, haga clic en «Instalar» y elija su cápsula iaai.iaaicap.", hl_e2: "En una conversación nueva, escriba «Activa mi licencia del MCP iaai» con su número de licencia (correo de entrega): el MCP muestra un desafío.", hl_e3: "Copie el desafío entero, péguelo abajo en menos de 10 minutos y haga clic en «Obtener el código».", hl_e4: "Copie el código obtenido y péguelo en la conversación: el equipo queda activado 30 días y se renueva solo si tiene acceso a Internet.",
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
      nav_appel: 'Ci chiami', nav_rdv: 'Prendere appuntamento', nav_appel_c: 'Chiamare', nav_rdv_c: 'Appuntamento', nav_famille: 'Famiglia', nav_offres: 'Offerte', nav_connexion: 'Accedi', nav_app_d: 'App web per genitori e figli', nav_espace: 'MCP iaai', nav_espace_d: 'Spazio clienti: licenze, postazioni, fatture',
      lien_intro: "Inserisca l'indirizzo usato per l'ordine: riceverà un link di accesso valido 15 minuti.",
      lien_bouton: 'Ricevere un link di accesso',
      cx_titre: "Accesso sicuro", cx_e1: "Un link monouso, valido 15 minuti, arriva nella Sua casella di posta.", cx_e2: "La Sua app di autenticazione conferma che è proprio Lei: nessuna password da ricordare.", cx_e3: "La sessione dura 2 ore; «Esci» la chiude su tutti i Suoi dispositivi.", ap_titre: "Nel Suo spazio clienti", ap_1: "Le Sue licenze e la loro scadenza", ap_2: "Le postazioni su cui è installato l'MCP iaai, da liberare con un clic", ap_3: "Attivare una nuova postazione, con o senza accesso a Internet", ap_4: "Le Sue fatture e il Suo metodo di pagamento", ap_5: "Il registro delle Sue licenze", ap_pas_client: "Non è ancora cliente?", ap_offres: "Scopra l'MCP iaai e le sue offerte", fo_titre: "Formarsi con i nostri partner", fo_intro: "Partner indipendenti per formare e accompagnare i Suoi team nell'adozione dell'IA e del MCP iaai.", fo_lien: "Scopri", fo_note: "Partner indipendenti: Lei stipula il contratto direttamente con loro; Snouki non è parte delle loro prestazioni. Siti esterni, aperti in una nuova scheda.",
      enrol_intro: "Primo accesso: inquadri questo codice QR con la Sua app di autenticazione (Google Authenticator, Microsoft Authenticator, 1Password…), poi inserisca il codice a 6 cifre che mostra.", qr: "Codice QR di registrazione dell'app di autenticazione",
      enrol_lien: "Aprire nell'app (sul telefono)", enrol_secret: 'Oppure inserisca questa chiave a mano:',
      code: "Codice a 6 cifre dell'app o codice di riserva", code_bouton: 'Confermare',
      secours_intro: 'Ecco i Suoi 10 codici di riserva. Ognuno vale una sola volta, se perde il telefono. Li annoti ora: non saranno più mostrati.',
      secours_ok: 'Ho annotato i codici',
      licence: 'Licenza', numero: 'Numero che termina con', fin: 'Valida fino al', postes: "Postazioni dove è installato l'MCP",
      telecharger: "Scaricare l'MCP iaai", aucun_poste: 'Nessuna postazione ancora attivata.',
      poste: 'Postazione', premiere: 'Attivata il', derniere: 'Ultimo codice il', liberer: 'Liberare questa postazione',
      liberer_confirmer: "Liberare questa postazione? L'MCP smetterà di funzionarvi alla fine del codice in corso (30 giorni al massimo).",
      liberations: 'Liberazioni ancora possibili in 30 giorni:',
      hl_titre: 'Attivare una postazione',
      hl_e1: "Installi l'MCP sulla postazione: con Claude Desktop apra il file .mcpb ricevuto, clicchi su «Installa» e scelga la capsula iaai.iaaicap.", hl_e2: "In una nuova conversazione scriva «Attiva la mia licenza MCP iaai» con il numero di licenza (e-mail di consegna): l'MCP mostra un codice di verifica.", hl_e3: "Copi per intero il codice di verifica, lo incolli qui sotto entro 10 minuti e clicchi su «Ottenere il codice».", hl_e4: "Copi il codice ottenuto e lo incolli nella conversazione: la postazione è attiva per 30 giorni e si rinnova da sola se ha accesso a Internet.",
      hl_intro: "Per attivare una nuova postazione, con o senza accesso a Internet: copi il codice di verifica mostrato dall'MCP, lo incolli qui entro 10 minuti, poi ricopi nell'MCP il codice ottenuto.",
      hl_defi: "Codice di verifica mostrato dall'MCP", hl_bouton: 'Ottenere il codice', hl_resultat: "Codice da inserire nell'MCP (uso singolo):",
      copier: 'Copiare', copie: 'Copiato',
      commandes: 'Prenotazioni e richieste in corso', annuler: 'Annullare la prenotazione',
      annuler_confirmer: 'Annullare questa prenotazione? Il prezzo prenotato non sarà più garantito.',
      factures: 'Fatture e pagamento', ouvrir_factures: 'Vedere le fatture',
      journal: 'Registro delle Sue licenze', aucun: 'Ancora niente.',
      aide: 'Una domanda, un telefono perso?', lancement: 'prezzo di lancio',
      statuts: { active: 'attiva', resiliee: 'disdetta', suspendue: 'sospesa', expiree: 'scaduta', reservee: 'prenotata',
        devis_recu: 'preventivo richiesto', annulee: 'annullata', en_attente: 'pagamento in attesa' },
      evenements: { activation: 'attivazione', hors_ligne: 'codice offline', cle_changee: 'rifiuto: postazione reinstallata troppe volte',
        liberation: 'postazione liberata', annulation: 'prenotazione annullata', connexion: 'accesso' },
      panne: 'Il servizio non risponde. Riprovi tra qualche minuto.'
    },
    nl: {
      titre: 'Klantenomgeving van de MCP iaai', sortir: 'Afmelden', email: 'E-mailadres van de licentiehouder',
      nav_appel: 'Bel ons', nav_rdv: 'Afspraak maken', nav_appel_c: 'Bellen', nav_rdv_c: 'Afspraak', nav_famille: 'Gezin', nav_offres: 'Aanbod', nav_connexion: 'Inloggen', nav_app_d: 'Web-app voor ouders en kinderen', nav_espace: 'MCP iaai', nav_espace_d: 'Klantenomgeving: licenties, werkplekken, facturen',
      lien_intro: 'Voer het adres in dat u bij uw bestelling gebruikte: u ontvangt een aanmeldlink die 15 minuten geldig is.',
      lien_bouton: 'Aanmeldlink ontvangen',
      cx_titre: "Veilig aanmelden", cx_e1: "Een eenmalige link, 15 minuten geldig, komt in uw inbox.", cx_e2: "Uw authenticatie-app bevestigt dat u het echt bent: geen wachtwoord om te onthouden.", cx_e3: "De sessie duurt 2 uur; ‘Afmelden’ sluit hem op al uw apparaten.", ap_titre: "In uw klantenomgeving", ap_1: "Uw licenties en hun vervaldatum", ap_2: "De werkplekken waarop de MCP iaai is geïnstalleerd, met één klik vrij te geven", ap_3: "Een nieuwe werkplek activeren, met of zonder internettoegang", ap_4: "Uw facturen en uw betaalmethode", ap_5: "Het logboek van uw licenties", ap_pas_client: "Nog geen klant?", ap_offres: "Ontdek de MCP iaai en het aanbod", fo_titre: "Opleiding bij onze partners", fo_intro: "Onafhankelijke partners die uw teams opleiden en begeleiden bij het invoeren van AI en de MCP iaai.", fo_lien: "Meer weten", fo_note: "Onafhankelijke partners: u sluit rechtstreeks een contract met hen; Snouki is geen partij bij hun diensten. Externe websites, geopend in een nieuw tabblad.",
      enrol_intro: 'Eerste aanmelding: scan deze QR-code met uw authenticatie-app (Google Authenticator, Microsoft Authenticator, 1Password…) en voer de 6-cijferige code in die ze toont.', qr: 'QR-code om de authenticatie-app in te stellen',
      enrol_lien: 'Openen in de app (op de telefoon)', enrol_secret: 'Of typ deze sleutel met de hand:',
      code: '6-cijferige code van de app, of reservecode', code_bouton: 'Bevestigen',
      secours_intro: 'Dit zijn uw 10 reservecodes. Elke code werkt één keer, als u uw telefoon verliest. Noteer ze nu: ze worden niet meer getoond.',
      secours_ok: 'Ik heb mijn codes genoteerd',
      licence: 'Licentie', numero: 'Nummer eindigend op', fin: 'Geldig tot', postes: 'Werkplekken waarop de MCP is geïnstalleerd',
      telecharger: 'De MCP iaai downloaden', aucun_poste: 'Nog geen werkplek geactiveerd.',
      poste: 'Werkplek', premiere: 'Geactiveerd op', derniere: 'Laatste code op', liberer: 'Deze werkplek vrijgeven',
      liberer_confirmer: 'Deze werkplek vrijgeven? De MCP stopt daar wanneer de huidige code afloopt (hoogstens 30 dagen).',
      liberations: 'Nog mogelijke vrijgaven in 30 dagen:',
      hl_titre: 'Een werkplek activeren',
      hl_e1: "Installeer de MCP op de werkplek: open met Claude Desktop het ontvangen .mcpb-bestand, klik op „Installeren” en kies uw capsule iaai.iaaicap.", hl_e2: "Schrijf in een nieuw gesprek „Activeer mijn MCP iaai-licentie” met uw licentienummer (leverings-e-mail): de MCP toont een controlecode.", hl_e3: "Kopieer de volledige controlecode, plak hem binnen 10 minuten hieronder en klik op „Code ophalen”.", hl_e4: "Kopieer de verkregen code en plak hem in het gesprek: de werkplek is 30 dagen geactiveerd en verlengt zichzelf als hij internettoegang heeft.",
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
      evenements: { activation: 'activering', hors_ligne: 'offline code', cle_changee: 'geweigerd: werkplek te vaak opnieuw geïnstalleerd',
        liberation: 'werkplek vrijgegeven', annulation: 'reservering geannuleerd', connexion: 'aanmelding' },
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
    if (id === 'v-lien') partenaires();
  }

  // ------------------------------------------------------------ partenaires de formation (page de connexion)
  // Réglés par le root dans le back-office ; le serveur a déjà vérifié lien (https) et logo (PNG/JPEG/WebP). La page
  // revérifie avant d'afficher et n'écrit que du texte (textContent), jamais du HTML.
  var RE_LOGO = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/;
  function partenaires() {
    fetch(API + '/partenaires?langue=' + langue).then(function (r) { return r.ok ? r.json() : { partenaires: [] }; })
      .catch(function () { return { partenaires: [] }; })
      .then(function (d) {
        var liste = $('partenaires'), utiles = (d.partenaires || []).filter(function (p) { return /^https:\/\//.test(p.url || ''); });
        liste.textContent = '';
        utiles.forEach(function (p) {
          var li = el('li', null, 'partenaire');
          var a = el('a');
          a.href = p.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          if (p.logo && RE_LOGO.test(p.logo)) {
            var img = el('img');
            img.src = p.logo;
            img.alt = '';
            img.className = 'logo';
            a.appendChild(img);
          } else {
            a.appendChild(el('span', (p.nom || '?').charAt(0).toUpperCase(), 'monogramme'));
          }
          a.appendChild(el('strong', p.nom));
          if (p.texte) a.appendChild(el('span', p.texte, 'texte'));
          a.appendChild(el('span', t('fo_lien') + ' \u2197', 'suite'));
          li.appendChild(a);
          liste.appendChild(li);
        });
        $('formations').hidden = !utiles.length;
      });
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
      if (!$('v-lien').hidden) partenaires();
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
