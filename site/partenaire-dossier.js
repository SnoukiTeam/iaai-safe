// Dossier d'un partenaire du MCP iaai, rempli par lui-même : identité et fiche publique, pièces justificatives (lues
// automatiquement en tâche de fond, puis vérifiées par iaai safe), soumission.
// Le lien personnel arrive dans le fragment (#<jeton>), jamais envoyé au serveur du site ; il est retiré de la barre
// d'adresse aussitôt et ne vit qu'en mémoire (rien dans sessionStorage) : il voyage dans l'en-tête X-Dossier.
// Tout le texte est posé par textContent, jamais par innerHTML.
(function () {
  'use strict';
  var API = 'https://api.iaaisafe.com/api/v1/pro/partenaire-dossier';
  var $ = function (id) { return document.getElementById(id); };

  var LANGUES = ['fr', 'en', 'de', 'es', 'it', 'nl'];
  var NOMS = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', nl: 'Nederlands' };
  var TYPES = ['kbis', 'rc_pro', 'nda', 'qualiopi', 'certificat_formateur', 'annexe_c', 'contrat'];
  var AVEC_FIN = { rc_pro: true, qualiopi: true, certificat_formateur: true };
  var PIECE_MAX = 8 * 1024 * 1024, LOGO_MAX = 150 * 1024, TEXTE_MAX = 280;
  var RE_LOGO = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/;
  var SONDAGE = 3000, SONDAGE_MAX = 120000;

  var T = {
    fr: {
      titre: 'Dossier partenaire — MCP iaai',
      nav_appel: 'Nous appeler', nav_rdv: 'Prendre rendez-vous', nav_appel_c: 'Appeler', nav_rdv_c: 'Rendez-vous', nav_famille: 'Famille', nav_offres: 'Offres', nav_connexion: 'Se connecter', nav_app_d: 'Appli web des parents et des enfants', nav_espace: 'MCP iaai', nav_espace_d: 'Espace client : licences, postes, factures',
      chargement: 'Chargement de votre dossier…',
      inv_titre: 'Lien invalide ou expiré',
      inv_texte: "Ce lien de dossier n'est pas valable ou a expiré. Demandez-en un nouveau à votre contact iaai safe :",
      intro: "Votre dossier de partenaire se constitue en trois étapes. iaai safe examine chaque pièce ; votre fiche est publiée sur la page des partenaires une fois le contrat-cadre signé et toutes les pièces acceptées.",
      e1: 'Votre organisme et votre fiche sur la page des partenaires.',
      e2: 'Vos pièces justificatives, lues automatiquement puis vérifiées par iaai safe.',
      e3: 'La soumission du dossier complet.',
      expire: "Lien personnel valable jusqu'au {d}. Ne le transférez pas : il donne accès à votre dossier.",
      s1: '1. Votre organisme', org: 'Votre organisme',
      nom: 'Raison sociale', siren: 'SIREN (9 chiffres)', domaines: "Domaines d'intervention",
      d_accompagnement: 'Accompagnement', d_formation: 'Formation', d_relecture: 'Relecture DPO / juridique',
      nda: "N° de déclaration d'activité (11 chiffres)", qualiopi: 'N° de certificat Qualiopi (facultatif)',
      qualiopi_note: "S'il est renseigné, le certificat Qualiopi devient une pièce requise.",
      contact_nom: 'Nom du contact', contact_email: 'Adresse électronique du contact',
      contact_email_note: 'Pour la changer, écrivez à support@iaaisafe.com.', langue_com: 'Langue de nos échanges',
      fiche: 'Votre fiche sur la page des partenaires', url: 'Adresse de votre site (https://…)',
      textes: 'Une phrase de présentation par langue', textes_note: '280 caractères au plus. Le français est obligatoire, les autres langues sont facultatives.',
      obligatoire: 'obligatoire',
      langues: 'Langues où la fiche apparaît', langues_note: 'Aucune case cochée : la fiche apparaît dans toutes les langues.',
      logo: 'Logo (PNG, JPEG ou WebP, 150 Ko au plus)', logo_retirer: 'Retirer le logo',
      apercu: 'Aperçu de votre fiche', apercu_note: 'Telle que la verront les clients du MCP iaai.', fo_lien: 'Découvrir', apercu_nom: 'Votre organisme',
      enregistrer: 'Enregistrer', enregistre: 'Enregistré.',
      signee: "Le contrat est signé : ces informations ne se modifient plus ici. Pour un changement, écrivez à support@iaaisafe.com. Les pièces, elles, se renouvellent ci-dessous.",
      s2: '2. Pièces justificatives',
      s2_intro: 'Formats acceptés : PDF, PNG ou JPEG, 8 Mo au plus. Chaque pièce est lue automatiquement, puis vérifiée par iaai safe.',
      types: {
        kbis: ['Extrait Kbis', 'Extrait Kbis ou avis de situation SIRENE de moins de 3 mois'],
        rc_pro: ['Assurance RC professionnelle', "Attestation d'assurance responsabilité civile professionnelle en cours de validité"],
        nda: ["Déclaration d'activité", "Récépissé de déclaration d'activité (organisme de formation)"],
        qualiopi: ['Certificat Qualiopi', 'Certificat Qualiopi (actions de formation)'],
        certificat_formateur: ['Certificats de formateur', 'Certificat ou titre de formateur (un par formateur)'],
        annexe_c: ["Déclaration d'indépendance", "Déclaration d'indépendance signée (annexe C du contrat-cadre)"],
        contrat: ['Contrat-cadre', 'Contrat-cadre de partenariat signé']
      },
      requise: 'requise', facultative: 'facultative',
      date_fin: 'Date de fin de validité (facultative)', formateur: 'Nom et prénom du formateur',
      ajouter_formateur: 'Ajouter un certificat de formateur',
      choisir: 'Choisir un fichier ou le déposer ici', formats: 'PDF, PNG ou JPEG · 8 Mo au plus',
      envoi: 'Envoi de « {f} »…', depose: '« {f} » déposé. Lecture en cours.',
      lecture: 'Lecture en cours…', conforme: 'conforme', a_verifier: 'à vérifier par iaai safe', refusee_auto: 'anomalie détectée',
      acceptee: 'acceptée', refusee: 'refusée', en_attente: 'en attente de validation',
      valable: "Valable jusqu'au", depose_le: 'déposée le', ko: 'Ko', mo: 'Mo',
      retirer: 'Retirer', retirer_confirmer: 'Retirer cette pièce ?',
      attendu: 'attendu', lu: 'lu', non_trouve: 'non trouvé', g_erreur: 'Anomalie :', g_alerte: 'À vérifier :', g_info: 'Information :',
      lecture_longue: 'La lecture prend plus de temps que prévu : rechargez la page dans quelques minutes pour voir le résultat.',
      regles: {
        texte: "Aucun texte n'a pu être lu : un scan net ou le PDF d'origine aide.",
        siren: 'SIREN déclaré non retrouvé sur la pièce',
        nom: "Nom de l'organisme non retrouvé sur la pièce",
        nature: 'Le document ne ressemble pas à la pièce attendue',
        moins_de_3_mois: "Pièce de plus de 3 mois, ou date d'édition introuvable",
        date_fin: 'Date de fin saisie différente de celle lue sur la pièce',
        validite: 'Pièce expirée, ou date de fin de validité introuvable',
        validite_proche: 'Validité qui se termine bientôt',
        nda: "N° de déclaration d'activité non retrouvé sur la pièce",
        actions_formation: 'Catégorie « actions de formation » non trouvée',
        formateur: 'Nom du formateur non retrouvé sur le certificat',
        signature: 'Signature vérifiée par une personne de iaai safe',
        lisibilite: 'Lecture incertaine : un scan plus net aide'
      },
      s3: '3. Soumettre le dossier', manque: 'Encore à déposer :', complet: 'Toutes les pièces requises sont déposées.',
      soumettre: 'Soumettre le dossier', soumis: 'Dossier soumis le {d}.',
      soumis_suite: 'iaai safe examine votre dossier ; vous recevrez un courriel pour toute pièce à refaire.',
      aide: 'Une question sur votre dossier ?',
      err: {
        fiche_signee: 'Le contrat est signé : ces informations ne se modifient plus ici. Écrivez à support@iaaisafe.com.',
        nom: 'Indiquez la raison sociale (2 caractères au moins).',
        siren: 'SIREN invalide : 9 chiffres, vérifiez la saisie.',
        nda: "N° de déclaration d'activité invalide : 11 chiffres.",
        url: "L'adresse du site doit commencer par https://.",
        texte: 'Chaque phrase fait 280 caractères au plus.',
        texte_fr: 'La phrase en français est obligatoire.',
        logo_format: 'Logo refusé : PNG, JPEG ou WebP uniquement.',
        logo_taille: 'Logo trop lourd : 150 Ko au plus.',
        type: 'Type de pièce inconnu.',
        formateur: 'Indiquez le nom du formateur (3 caractères au moins).',
        fichier_format: 'Format refusé : PDF, PNG ou JPEG uniquement.',
        fichier_taille: 'Fichier vide ou trop lourd : 8 Mo au plus.',
        doublon: 'Ce fichier est déjà déposé pour cette pièce.',
        depot_ferme: 'Les dépôts sont momentanément fermés. Réessayez plus tard.',
        pieces_manquantes: 'Des pièces requises restent à déposer.',
        piece_acceptee: 'Une pièce acceptée ne se retire pas.',
        piece_introuvable: 'Pièce introuvable : la liste a été mise à jour.',
        trop_de_tentatives: 'Trop de tentatives. Réessayez dans quelques minutes.',
        attente: 'Trop de tentatives. Réessayez dans {n} min.',
        module_ferme: 'Le service est momentanément fermé. Réessayez plus tard.',
        champs: 'Certains champs sont invalides : vérifiez la saisie.'
      },
      panne: 'Le service ne répond pas. Réessayez dans quelques minutes.'
    },
    en: {
      titre: 'Partner file — MCP iaai',
      nav_appel: 'Call us', nav_rdv: 'Book a meeting', nav_appel_c: 'Call', nav_rdv_c: 'Meeting', nav_famille: 'Family', nav_offres: 'Offers', nav_connexion: 'Sign in', nav_app_d: 'Web app for parents and children', nav_espace: 'MCP iaai', nav_espace_d: 'Customer area: licences, workstations, invoices',
      chargement: 'Loading your file…',
      inv_titre: 'Invalid or expired link',
      inv_texte: 'This file link is not valid or has expired. Ask your iaai safe contact for a new one:',
      intro: 'Your partner file is built in three steps. iaai safe reviews each document; your listing is published on the partners page once the framework contract is signed and all documents are accepted.',
      e1: 'Your organisation and your listing on the partners page.',
      e2: 'Your supporting documents, read automatically and then checked by iaai safe.',
      e3: 'Submitting the complete file.',
      expire: 'Personal link valid until {d}. Do not forward it: it gives access to your file.',
      s1: '1. Your organisation', org: 'Your organisation',
      nom: 'Company name', siren: 'SIREN number (9 digits)', domaines: 'Areas of work',
      d_accompagnement: 'Support', d_formation: 'Training', d_relecture: 'DPO / legal review',
      nda: 'Training provider registration number (11 digits)', qualiopi: 'Qualiopi certificate number (optional)',
      qualiopi_note: 'If filled in, the Qualiopi certificate becomes a required document.',
      contact_nom: 'Contact name', contact_email: 'Contact email address',
      contact_email_note: 'To change it, write to support@iaaisafe.com.', langue_com: 'Language for our exchanges',
      fiche: 'Your listing on the partners page', url: 'Your website address (https://…)',
      textes: 'One introductory sentence per language', textes_note: '280 characters at most. French is required, other languages are optional.',
      obligatoire: 'required',
      langues: 'Languages where the listing appears', langues_note: 'No box ticked: the listing appears in all languages.',
      logo: 'Logo (PNG, JPEG or WebP, 150 KB at most)', logo_retirer: 'Remove the logo',
      apercu: 'Preview of your listing', apercu_note: 'As MCP iaai customers will see it.', fo_lien: 'Learn more', apercu_nom: 'Your organisation',
      enregistrer: 'Save', enregistre: 'Saved.',
      signee: 'The contract is signed: this information can no longer be changed here. For any change, write to support@iaaisafe.com. Documents can still be renewed below.',
      s2: '2. Supporting documents',
      s2_intro: 'Accepted formats: PDF, PNG or JPEG, 8 MB at most. Each document is read automatically, then checked by iaai safe.',
      types: {
        kbis: ['Kbis extract', 'Kbis extract or SIRENE status notice less than 3 months old'],
        rc_pro: ['Professional liability insurance', 'Current professional liability insurance certificate'],
        nda: ['Training provider registration', 'Training provider registration receipt (déclaration d’activité)'],
        qualiopi: ['Qualiopi certificate', 'Qualiopi certificate (training actions)'],
        certificat_formateur: ['Trainer certificates', 'Trainer certificate or qualification (one per trainer)'],
        annexe_c: ['Independence declaration', 'Signed independence declaration (appendix C of the framework contract)'],
        contrat: ['Framework contract', 'Signed partnership framework contract']
      },
      requise: 'required', facultative: 'optional',
      date_fin: 'Validity end date (optional)', formateur: "Trainer's full name",
      ajouter_formateur: 'Add a trainer certificate',
      choisir: 'Choose a file or drop it here', formats: 'PDF, PNG or JPEG · 8 MB at most',
      envoi: 'Uploading “{f}”…', depose: '“{f}” uploaded. Reading in progress.',
      lecture: 'Reading in progress…', conforme: 'compliant', a_verifier: 'to be checked by iaai safe', refusee_auto: 'issue detected',
      acceptee: 'accepted', refusee: 'rejected', en_attente: 'awaiting validation',
      valable: 'Valid until', depose_le: 'uploaded on', ko: 'KB', mo: 'MB',
      retirer: 'Remove', retirer_confirmer: 'Remove this document?',
      attendu: 'expected', lu: 'read', non_trouve: 'not found', g_erreur: 'Issue:', g_alerte: 'To check:', g_info: 'Information:',
      lecture_longue: 'Reading is taking longer than expected: reload the page in a few minutes to see the result.',
      regles: {
        texte: 'No text could be read: a clear scan or the original PDF helps.',
        siren: 'Declared SIREN number not found on the document',
        nom: 'Organisation name not found on the document',
        nature: 'The document does not look like the expected one',
        moins_de_3_mois: 'Document older than 3 months, or issue date not found',
        date_fin: 'The end date entered differs from the one read on the document',
        validite: 'Document expired, or validity end date not found',
        validite_proche: 'Validity ends soon',
        nda: 'Training provider registration number not found on the document',
        actions_formation: '“Training actions” category not found',
        formateur: "Trainer's name not found on the certificate",
        signature: 'Signature checked by a person at iaai safe',
        lisibilite: 'Uncertain reading: a clearer scan helps'
      },
      s3: '3. Submit the file', manque: 'Still to upload:', complet: 'All required documents have been uploaded.',
      soumettre: 'Submit the file', soumis: 'File submitted on {d}.',
      soumis_suite: 'iaai safe will review your file; you will receive an email for any document to redo.',
      aide: 'A question about your file?',
      err: {
        fiche_signee: 'The contract is signed: this information can no longer be changed here. Write to support@iaaisafe.com.',
        nom: 'Enter the company name (at least 2 characters).',
        siren: 'Invalid SIREN number: 9 digits, please check.',
        nda: 'Invalid training provider registration number: 11 digits.',
        url: 'The website address must start with https://.',
        texte: 'Each sentence is 280 characters at most.',
        texte_fr: 'The French sentence is required.',
        logo_format: 'Logo rejected: PNG, JPEG or WebP only.',
        logo_taille: 'Logo too large: 150 KB at most.',
        type: 'Unknown document type.',
        formateur: "Enter the trainer's name (at least 3 characters).",
        fichier_format: 'Format rejected: PDF, PNG or JPEG only.',
        fichier_taille: 'File empty or too large: 8 MB at most.',
        doublon: 'This file has already been uploaded for this document.',
        depot_ferme: 'Uploads are temporarily closed. Please try again later.',
        pieces_manquantes: 'Some required documents are still to be uploaded.',
        piece_acceptee: 'An accepted document cannot be removed.',
        piece_introuvable: 'Document not found: the list has been updated.',
        trop_de_tentatives: 'Too many attempts. Please try again in a few minutes.',
        attente: 'Too many attempts. Please try again in {n} min.',
        module_ferme: 'The service is temporarily closed. Please try again later.',
        champs: 'Some fields are invalid: please check your entries.'
      },
      panne: 'The service is not responding. Please try again in a few minutes.'
    },
    de: {
      titre: 'Partnerdossier — MCP iaai',
      nav_appel: 'Anrufen', nav_rdv: 'Termin vereinbaren', nav_appel_c: 'Anrufen', nav_rdv_c: 'Termin', nav_famille: 'Familie', nav_offres: 'Angebote', nav_connexion: 'Anmelden', nav_app_d: 'Web-App für Eltern und Kinder', nav_espace: 'MCP iaai', nav_espace_d: 'Kundenbereich: Lizenzen, Arbeitsplätze, Rechnungen',
      chargement: 'Ihr Dossier wird geladen…',
      inv_titre: 'Ungültiger oder abgelaufener Link',
      inv_texte: 'Dieser Dossier-Link ist ungültig oder abgelaufen. Bitten Sie Ihren Ansprechpartner bei iaai safe um einen neuen:',
      intro: 'Ihr Partnerdossier entsteht in drei Schritten. iaai safe prüft jedes Dokument; Ihr Eintrag wird auf der Partnerseite veröffentlicht, sobald der Rahmenvertrag unterzeichnet und alle Dokumente angenommen sind.',
      e1: 'Ihre Organisation und Ihr Eintrag auf der Partnerseite.',
      e2: 'Ihre Nachweise, automatisch gelesen und anschließend von iaai safe geprüft.',
      e3: 'Die Einreichung des vollständigen Dossiers.',
      expire: 'Persönlicher Link gültig bis {d}. Geben Sie ihn nicht weiter: Er öffnet den Zugang zu Ihrem Dossier.',
      s1: '1. Ihre Organisation', org: 'Ihre Organisation',
      nom: 'Firmenname', siren: 'SIREN-Nummer (9 Ziffern)', domaines: 'Tätigkeitsbereiche',
      d_accompagnement: 'Begleitung', d_formation: 'Schulung', d_relecture: 'Prüfung durch DSB / Recht',
      nda: 'Registriernummer als Bildungsträger (11 Ziffern)', qualiopi: 'Qualiopi-Zertifikatsnummer (optional)',
      qualiopi_note: 'Wenn angegeben, wird das Qualiopi-Zertifikat zu einem Pflichtdokument.',
      contact_nom: 'Name des Ansprechpartners', contact_email: 'E-Mail-Adresse des Ansprechpartners',
      contact_email_note: 'Zum Ändern schreiben Sie an support@iaaisafe.com.', langue_com: 'Sprache für unseren Austausch',
      fiche: 'Ihr Eintrag auf der Partnerseite', url: 'Adresse Ihrer Website (https://…)',
      textes: 'Ein Vorstellungssatz pro Sprache', textes_note: 'Höchstens 280 Zeichen. Französisch ist Pflicht, die anderen Sprachen sind optional.',
      obligatoire: 'Pflicht',
      langues: 'Sprachen, in denen der Eintrag erscheint', langues_note: 'Kein Kästchen angekreuzt: Der Eintrag erscheint in allen Sprachen.',
      logo: 'Logo (PNG, JPEG oder WebP, höchstens 150 KB)', logo_retirer: 'Logo entfernen',
      apercu: 'Vorschau Ihres Eintrags', apercu_note: 'So sehen ihn die Kunden des MCP iaai.', fo_lien: 'Mehr erfahren', apercu_nom: 'Ihre Organisation',
      enregistrer: 'Speichern', enregistre: 'Gespeichert.',
      signee: 'Der Vertrag ist unterzeichnet: Diese Angaben lassen sich hier nicht mehr ändern. Für Änderungen schreiben Sie an support@iaaisafe.com. Die Dokumente können Sie unten weiterhin erneuern.',
      s2: '2. Nachweise',
      s2_intro: 'Akzeptierte Formate: PDF, PNG oder JPEG, höchstens 8 MB. Jedes Dokument wird automatisch gelesen und anschließend von iaai safe geprüft.',
      types: {
        kbis: ['Kbis-Auszug', 'Kbis-Auszug oder SIRENE-Statusbescheinigung, nicht älter als 3 Monate'],
        rc_pro: ['Berufshaftpflichtversicherung', 'Gültige Bescheinigung der Berufshaftpflichtversicherung'],
        nda: ['Registrierung als Bildungsträger', 'Empfangsbestätigung der Tätigkeitserklärung (Bildungsträger)'],
        qualiopi: ['Qualiopi-Zertifikat', 'Qualiopi-Zertifikat (Bildungsmaßnahmen)'],
        certificat_formateur: ['Trainerzertifikate', 'Trainerzertifikat oder -titel (eines pro Trainer)'],
        annexe_c: ['Unabhängigkeitserklärung', 'Unterzeichnete Unabhängigkeitserklärung (Anhang C des Rahmenvertrags)'],
        contrat: ['Rahmenvertrag', 'Unterzeichneter Partnerschafts-Rahmenvertrag']
      },
      requise: 'Pflicht', facultative: 'optional',
      date_fin: 'Ende der Gültigkeit (optional)', formateur: 'Vor- und Nachname des Trainers',
      ajouter_formateur: 'Trainerzertifikat hinzufügen',
      choisir: 'Datei auswählen oder hier ablegen', formats: 'PDF, PNG oder JPEG · höchstens 8 MB',
      envoi: '„{f}“ wird hochgeladen…', depose: '„{f}“ hochgeladen. Wird gelesen.',
      lecture: 'Wird gelesen…', conforme: 'konform', a_verifier: 'von iaai safe zu prüfen', refusee_auto: 'Auffälligkeit erkannt',
      acceptee: 'angenommen', refusee: 'abgelehnt', en_attente: 'wartet auf Freigabe',
      valable: 'Gültig bis', depose_le: 'hochgeladen am', ko: 'KB', mo: 'MB',
      retirer: 'Entfernen', retirer_confirmer: 'Dieses Dokument entfernen?',
      attendu: 'erwartet', lu: 'gelesen', non_trouve: 'nicht gefunden', g_erreur: 'Auffälligkeit:', g_alerte: 'Zu prüfen:', g_info: 'Hinweis:',
      lecture_longue: 'Das Lesen dauert länger als erwartet: Laden Sie die Seite in einigen Minuten neu, um das Ergebnis zu sehen.',
      regles: {
        texte: 'Es konnte kein Text gelesen werden: Ein klarer Scan oder das Original-PDF hilft.',
        siren: 'Angegebene SIREN-Nummer auf dem Dokument nicht gefunden',
        nom: 'Name der Organisation auf dem Dokument nicht gefunden',
        nature: 'Das Dokument sieht nicht wie das erwartete aus',
        moins_de_3_mois: 'Dokument älter als 3 Monate oder Ausstellungsdatum nicht gefunden',
        date_fin: 'Das eingegebene Enddatum weicht vom gelesenen ab',
        validite: 'Dokument abgelaufen oder Ende der Gültigkeit nicht gefunden',
        validite_proche: 'Gültigkeit endet bald',
        nda: 'Registriernummer als Bildungsträger auf dem Dokument nicht gefunden',
        actions_formation: 'Kategorie „Bildungsmaßnahmen“ nicht gefunden',
        formateur: 'Name des Trainers auf dem Zertifikat nicht gefunden',
        signature: 'Unterschrift wird von einer Person bei iaai safe geprüft',
        lisibilite: 'Unsichere Lesung: Ein klarerer Scan hilft'
      },
      s3: '3. Dossier einreichen', manque: 'Noch hochzuladen:', complet: 'Alle Pflichtdokumente sind hochgeladen.',
      soumettre: 'Dossier einreichen', soumis: 'Dossier eingereicht am {d}.',
      soumis_suite: 'iaai safe prüft Ihr Dossier; für jedes neu einzureichende Dokument erhalten Sie eine E-Mail.',
      aide: 'Eine Frage zu Ihrem Dossier?',
      err: {
        fiche_signee: 'Der Vertrag ist unterzeichnet: Diese Angaben lassen sich hier nicht mehr ändern. Schreiben Sie an support@iaaisafe.com.',
        nom: 'Geben Sie den Firmennamen ein (mindestens 2 Zeichen).',
        siren: 'Ungültige SIREN-Nummer: 9 Ziffern, bitte prüfen.',
        nda: 'Ungültige Registriernummer als Bildungsträger: 11 Ziffern.',
        url: 'Die Adresse der Website muss mit https:// beginnen.',
        texte: 'Jeder Satz hat höchstens 280 Zeichen.',
        texte_fr: 'Der französische Satz ist Pflicht.',
        logo_format: 'Logo abgelehnt: nur PNG, JPEG oder WebP.',
        logo_taille: 'Logo zu groß: höchstens 150 KB.',
        type: 'Unbekannte Dokumentart.',
        formateur: 'Geben Sie den Namen des Trainers ein (mindestens 3 Zeichen).',
        fichier_format: 'Format abgelehnt: nur PDF, PNG oder JPEG.',
        fichier_taille: 'Datei leer oder zu groß: höchstens 8 MB.',
        doublon: 'Diese Datei wurde für dieses Dokument bereits hochgeladen.',
        depot_ferme: 'Das Hochladen ist vorübergehend geschlossen. Bitte versuchen Sie es später erneut.',
        pieces_manquantes: 'Es fehlen noch Pflichtdokumente.',
        piece_acceptee: 'Ein angenommenes Dokument kann nicht entfernt werden.',
        piece_introuvable: 'Dokument nicht gefunden: Die Liste wurde aktualisiert.',
        trop_de_tentatives: 'Zu viele Versuche. Bitte versuchen Sie es in einigen Minuten erneut.',
        attente: 'Zu viele Versuche. Bitte versuchen Sie es in {n} Min. erneut.',
        module_ferme: 'Der Dienst ist vorübergehend geschlossen. Bitte versuchen Sie es später erneut.',
        champs: 'Einige Felder sind ungültig: Bitte prüfen Sie Ihre Eingaben.'
      },
      panne: 'Der Dienst antwortet nicht. Bitte versuchen Sie es in einigen Minuten erneut.'
    },
    es: {
      titre: 'Expediente de socio — MCP iaai',
      nav_appel: 'Llamarnos', nav_rdv: 'Pedir cita', nav_appel_c: 'Llamar', nav_rdv_c: 'Cita', nav_famille: 'Familia', nav_offres: 'Ofertas', nav_connexion: 'Iniciar sesión', nav_app_d: 'App web para padres e hijos', nav_espace: 'MCP iaai', nav_espace_d: 'Espacio de cliente: licencias, puestos de trabajo, facturas',
      chargement: 'Cargando su expediente…',
      inv_titre: 'Enlace no válido o caducado',
      inv_texte: 'Este enlace de expediente no es válido o ha caducado. Pida uno nuevo a su contacto de iaai safe:',
      intro: 'Su expediente de socio se completa en tres pasos. iaai safe examina cada documento; su ficha se publica en la página de socios una vez firmado el contrato marco y aceptados todos los documentos.',
      e1: 'Su organización y su ficha en la página de socios.',
      e2: 'Sus documentos justificativos, leídos automáticamente y luego verificados por iaai safe.',
      e3: 'El envío del expediente completo.',
      expire: 'Enlace personal válido hasta el {d}. No lo reenvíe: da acceso a su expediente.',
      s1: '1. Su organización', org: 'Su organización',
      nom: 'Razón social', siren: 'Número SIREN (9 cifras)', domaines: 'Ámbitos de intervención',
      d_accompagnement: 'Acompañamiento', d_formation: 'Formación', d_relecture: 'Revisión DPD / jurídica',
      nda: 'N.º de declaración de actividad de formación (11 cifras)', qualiopi: 'N.º de certificado Qualiopi (opcional)',
      qualiopi_note: 'Si lo indica, el certificado Qualiopi pasa a ser un documento obligatorio.',
      contact_nom: 'Nombre del contacto', contact_email: 'Correo electrónico del contacto',
      contact_email_note: 'Para cambiarlo, escriba a support@iaaisafe.com.', langue_com: 'Idioma de nuestros intercambios',
      fiche: 'Su ficha en la página de socios', url: 'Dirección de su sitio web (https://…)',
      textes: 'Una frase de presentación por idioma', textes_note: '280 caracteres como máximo. El francés es obligatorio; los demás idiomas son opcionales.',
      obligatoire: 'obligatorio',
      langues: 'Idiomas en los que aparece la ficha', langues_note: 'Ninguna casilla marcada: la ficha aparece en todos los idiomas.',
      logo: 'Logotipo (PNG, JPEG o WebP, 150 KB como máximo)', logo_retirer: 'Quitar el logotipo',
      apercu: 'Vista previa de su ficha', apercu_note: 'Tal como la verán los clientes del MCP iaai.', fo_lien: 'Descubrir', apercu_nom: 'Su organización',
      enregistrer: 'Guardar', enregistre: 'Guardado.',
      signee: 'El contrato está firmado: estos datos ya no se modifican aquí. Para cualquier cambio, escriba a support@iaaisafe.com. Los documentos, en cambio, se pueden renovar más abajo.',
      s2: '2. Documentos justificativos',
      s2_intro: 'Formatos aceptados: PDF, PNG o JPEG, 8 MB como máximo. Cada documento se lee automáticamente y después lo verifica iaai safe.',
      types: {
        kbis: ['Extracto Kbis', 'Extracto Kbis o certificado de situación SIRENE de menos de 3 meses'],
        rc_pro: ['Seguro de RC profesional', 'Certificado de seguro de responsabilidad civil profesional vigente'],
        nda: ['Declaración de actividad', 'Acuse de recibo de la declaración de actividad (organismo de formación)'],
        qualiopi: ['Certificado Qualiopi', 'Certificado Qualiopi (acciones de formación)'],
        certificat_formateur: ['Certificados de formador', 'Certificado o título de formador (uno por formador)'],
        annexe_c: ['Declaración de independencia', 'Declaración de independencia firmada (anexo C del contrato marco)'],
        contrat: ['Contrato marco', 'Contrato marco de colaboración firmado']
      },
      requise: 'obligatorio', facultative: 'opcional',
      date_fin: 'Fecha de fin de validez (opcional)', formateur: 'Nombre y apellidos del formador',
      ajouter_formateur: 'Añadir un certificado de formador',
      choisir: 'Elegir un archivo o soltarlo aquí', formats: 'PDF, PNG o JPEG · 8 MB como máximo',
      envoi: 'Enviando «{f}»…', depose: '«{f}» enviado. Lectura en curso.',
      lecture: 'Lectura en curso…', conforme: 'conforme', a_verifier: 'a verificar por iaai safe', refusee_auto: 'anomalía detectada',
      acceptee: 'aceptado', refusee: 'rechazado', en_attente: 'pendiente de validación',
      valable: 'Válido hasta el', depose_le: 'enviado el', ko: 'KB', mo: 'MB',
      retirer: 'Retirar', retirer_confirmer: '¿Retirar este documento?',
      attendu: 'esperado', lu: 'leído', non_trouve: 'no encontrado', g_erreur: 'Anomalía:', g_alerte: 'A verificar:', g_info: 'Información:',
      lecture_longue: 'La lectura tarda más de lo previsto: recargue la página dentro de unos minutos para ver el resultado.',
      regles: {
        texte: 'No se ha podido leer ningún texto: ayuda un escaneo nítido o el PDF original.',
        siren: 'El SIREN declarado no aparece en el documento',
        nom: 'El nombre de la organización no aparece en el documento',
        nature: 'El documento no parece el esperado',
        moins_de_3_mois: 'Documento de más de 3 meses, o fecha de emisión no encontrada',
        date_fin: 'La fecha de fin indicada difiere de la leída en el documento',
        validite: 'Documento caducado, o fecha de fin de validez no encontrada',
        validite_proche: 'La validez termina pronto',
        nda: 'El n.º de declaración de actividad no aparece en el documento',
        actions_formation: 'No se encuentra la categoría «acciones de formación»',
        formateur: 'El nombre del formador no aparece en el certificado',
        signature: 'Firma verificada por una persona de iaai safe',
        lisibilite: 'Lectura dudosa: ayuda un escaneo más nítido'
      },
      s3: '3. Enviar el expediente', manque: 'Falta por enviar:', complet: 'Todos los documentos obligatorios están enviados.',
      soumettre: 'Enviar el expediente', soumis: 'Expediente enviado el {d}.',
      soumis_suite: 'iaai safe examinará su expediente; recibirá un correo por cada documento que deba rehacer.',
      aide: '¿Una pregunta sobre su expediente?',
      err: {
        fiche_signee: 'El contrato está firmado: estos datos ya no se modifican aquí. Escriba a support@iaaisafe.com.',
        nom: 'Indique la razón social (2 caracteres como mínimo).',
        siren: 'SIREN no válido: 9 cifras, compruebe lo introducido.',
        nda: 'N.º de declaración de actividad no válido: 11 cifras.',
        url: 'La dirección del sitio debe empezar por https://.',
        texte: 'Cada frase tiene 280 caracteres como máximo.',
        texte_fr: 'La frase en francés es obligatoria.',
        logo_format: 'Logotipo rechazado: solo PNG, JPEG o WebP.',
        logo_taille: 'Logotipo demasiado pesado: 150 KB como máximo.',
        type: 'Tipo de documento desconocido.',
        formateur: 'Indique el nombre del formador (3 caracteres como mínimo).',
        fichier_format: 'Formato rechazado: solo PDF, PNG o JPEG.',
        fichier_taille: 'Archivo vacío o demasiado pesado: 8 MB como máximo.',
        doublon: 'Este archivo ya se ha enviado para este documento.',
        depot_ferme: 'Los envíos están cerrados temporalmente. Inténtelo de nuevo más tarde.',
        pieces_manquantes: 'Aún faltan documentos obligatorios.',
        piece_acceptee: 'Un documento aceptado no se puede retirar.',
        piece_introuvable: 'Documento no encontrado: la lista se ha actualizado.',
        trop_de_tentatives: 'Demasiados intentos. Inténtelo de nuevo en unos minutos.',
        attente: 'Demasiados intentos. Inténtelo de nuevo en {n} min.',
        module_ferme: 'El servicio está cerrado temporalmente. Inténtelo de nuevo más tarde.',
        champs: 'Algunos campos no son válidos: compruebe lo introducido.'
      },
      panne: 'El servicio no responde. Inténtelo de nuevo en unos minutos.'
    },
    it: {
      titre: 'Fascicolo partner — MCP iaai',
      nav_appel: 'Ci chiami', nav_rdv: 'Prendere appuntamento', nav_appel_c: 'Chiamare', nav_rdv_c: 'Appuntamento', nav_famille: 'Famiglia', nav_offres: 'Offerte', nav_connexion: 'Accedi', nav_app_d: 'App web per genitori e figli', nav_espace: 'MCP iaai', nav_espace_d: 'Spazio clienti: licenze, postazioni, fatture',
      chargement: 'Caricamento del Suo fascicolo…',
      inv_titre: 'Link non valido o scaduto',
      inv_texte: 'Questo link al fascicolo non è valido o è scaduto. Ne chieda uno nuovo al Suo referente iaai safe:',
      intro: 'Il Suo fascicolo di partner si compone in tre passaggi. iaai safe esamina ogni documento; la Sua scheda viene pubblicata nella pagina dei partner una volta firmato il contratto quadro e accettati tutti i documenti.',
      e1: 'La Sua organizzazione e la Sua scheda nella pagina dei partner.',
      e2: 'I Suoi documenti giustificativi, letti automaticamente e poi verificati da iaai safe.',
      e3: "L'invio del fascicolo completo.",
      expire: 'Link personale valido fino al {d}. Non lo inoltri: dà accesso al Suo fascicolo.',
      s1: '1. La Sua organizzazione', org: 'La Sua organizzazione',
      nom: 'Ragione sociale', siren: 'Numero SIREN (9 cifre)', domaines: 'Ambiti di intervento',
      d_accompagnement: 'Accompagnamento', d_formation: 'Formazione', d_relecture: 'Revisione DPO / legale',
      nda: 'N. di dichiarazione di attività formativa (11 cifre)', qualiopi: 'N. di certificato Qualiopi (facoltativo)',
      qualiopi_note: 'Se lo indica, il certificato Qualiopi diventa un documento obbligatorio.',
      contact_nom: 'Nome del referente', contact_email: 'Indirizzo e-mail del referente',
      contact_email_note: 'Per modificarlo, scriva a support@iaaisafe.com.', langue_com: 'Lingua dei nostri scambi',
      fiche: 'La Sua scheda nella pagina dei partner', url: 'Indirizzo del Suo sito (https://…)',
      textes: 'Una frase di presentazione per lingua', textes_note: 'Al massimo 280 caratteri. Il francese è obbligatorio, le altre lingue sono facoltative.',
      obligatoire: 'obbligatorio',
      langues: 'Lingue in cui compare la scheda', langues_note: 'Nessuna casella spuntata: la scheda compare in tutte le lingue.',
      logo: 'Logo (PNG, JPEG o WebP, al massimo 150 KB)', logo_retirer: 'Rimuovere il logo',
      apercu: 'Anteprima della Sua scheda', apercu_note: "Così la vedranno i clienti dell'MCP iaai.", fo_lien: 'Scopri', apercu_nom: 'La Sua organizzazione',
      enregistrer: 'Salvare', enregistre: 'Salvato.',
      signee: 'Il contratto è firmato: queste informazioni non si modificano più qui. Per qualsiasi modifica, scriva a support@iaaisafe.com. I documenti, invece, si rinnovano qui sotto.',
      s2: '2. Documenti giustificativi',
      s2_intro: 'Formati accettati: PDF, PNG o JPEG, al massimo 8 MB. Ogni documento viene letto automaticamente, poi verificato da iaai safe.',
      types: {
        kbis: ['Visura Kbis', 'Visura Kbis o certificato di situazione SIRENE di meno di 3 mesi'],
        rc_pro: ['Assicurazione RC professionale', 'Attestato di assicurazione di responsabilità civile professionale in corso di validità'],
        nda: ['Dichiarazione di attività', 'Ricevuta della dichiarazione di attività (ente di formazione)'],
        qualiopi: ['Certificato Qualiopi', 'Certificato Qualiopi (azioni formative)'],
        certificat_formateur: ['Certificati di formatore', 'Certificato o titolo di formatore (uno per formatore)'],
        annexe_c: ['Dichiarazione di indipendenza', 'Dichiarazione di indipendenza firmata (allegato C del contratto quadro)'],
        contrat: ['Contratto quadro', 'Contratto quadro di partenariato firmato']
      },
      requise: 'obbligatorio', facultative: 'facoltativo',
      date_fin: 'Data di fine validità (facoltativa)', formateur: 'Nome e cognome del formatore',
      ajouter_formateur: 'Aggiungere un certificato di formatore',
      choisir: 'Scelga un file o lo trascini qui', formats: 'PDF, PNG o JPEG · al massimo 8 MB',
      envoi: 'Invio di «{f}»…', depose: '«{f}» caricato. Lettura in corso.',
      lecture: 'Lettura in corso…', conforme: 'conforme', a_verifier: 'da verificare da iaai safe', refusee_auto: 'anomalia rilevata',
      acceptee: 'accettato', refusee: 'rifiutato', en_attente: 'in attesa di convalida',
      valable: 'Valido fino al', depose_le: 'caricato il', ko: 'KB', mo: 'MB',
      retirer: 'Rimuovere', retirer_confirmer: 'Rimuovere questo documento?',
      attendu: 'atteso', lu: 'letto', non_trouve: 'non trovato', g_erreur: 'Anomalia:', g_alerte: 'Da verificare:', g_info: 'Informazione:',
      lecture_longue: 'La lettura richiede più tempo del previsto: ricarichi la pagina tra qualche minuto per vedere il risultato.',
      regles: {
        texte: "Non è stato possibile leggere alcun testo: aiuta una scansione nitida o il PDF originale.",
        siren: 'SIREN dichiarato non trovato nel documento',
        nom: "Nome dell'organizzazione non trovato nel documento",
        nature: 'Il documento non sembra quello atteso',
        moins_de_3_mois: 'Documento di più di 3 mesi, o data di emissione non trovata',
        date_fin: 'La data di fine inserita differisce da quella letta nel documento',
        validite: 'Documento scaduto, o data di fine validità non trovata',
        validite_proche: 'Validità in scadenza a breve',
        nda: 'N. di dichiarazione di attività non trovato nel documento',
        actions_formation: 'Categoria «azioni formative» non trovata',
        formateur: 'Nome del formatore non trovato nel certificato',
        signature: 'Firma verificata da una persona di iaai safe',
        lisibilite: 'Lettura incerta: aiuta una scansione più nitida'
      },
      s3: '3. Inviare il fascicolo', manque: 'Ancora da caricare:', complet: 'Tutti i documenti obbligatori sono caricati.',
      soumettre: 'Inviare il fascicolo', soumis: 'Fascicolo inviato il {d}.',
      soumis_suite: 'iaai safe esaminerà il Suo fascicolo; riceverà un’e-mail per ogni documento da rifare.',
      aide: 'Una domanda sul Suo fascicolo?',
      err: {
        fiche_signee: 'Il contratto è firmato: queste informazioni non si modificano più qui. Scriva a support@iaaisafe.com.',
        nom: 'Indichi la ragione sociale (almeno 2 caratteri).',
        siren: 'SIREN non valido: 9 cifre, verifichi quanto inserito.',
        nda: 'N. di dichiarazione di attività non valido: 11 cifre.',
        url: "L'indirizzo del sito deve iniziare con https://.",
        texte: 'Ogni frase ha al massimo 280 caratteri.',
        texte_fr: 'La frase in francese è obbligatoria.',
        logo_format: 'Logo rifiutato: solo PNG, JPEG o WebP.',
        logo_taille: 'Logo troppo pesante: al massimo 150 KB.',
        type: 'Tipo di documento sconosciuto.',
        formateur: 'Indichi il nome del formatore (almeno 3 caratteri).',
        fichier_format: 'Formato rifiutato: solo PDF, PNG o JPEG.',
        fichier_taille: 'File vuoto o troppo pesante: al massimo 8 MB.',
        doublon: 'Questo file è già stato caricato per questo documento.',
        depot_ferme: 'I caricamenti sono momentaneamente chiusi. Riprovi più tardi.',
        pieces_manquantes: 'Restano da caricare documenti obbligatori.',
        piece_acceptee: 'Un documento accettato non si può rimuovere.',
        piece_introuvable: "Documento non trovato: l'elenco è stato aggiornato.",
        trop_de_tentatives: 'Troppi tentativi. Riprovi tra qualche minuto.',
        attente: 'Troppi tentativi. Riprovi tra {n} min.',
        module_ferme: 'Il servizio è momentaneamente chiuso. Riprovi più tardi.',
        champs: 'Alcuni campi non sono validi: verifichi quanto inserito.'
      },
      panne: 'Il servizio non risponde. Riprovi tra qualche minuto.'
    },
    nl: {
      titre: 'Partnerdossier — MCP iaai',
      nav_appel: 'Bel ons', nav_rdv: 'Afspraak maken', nav_appel_c: 'Bellen', nav_rdv_c: 'Afspraak', nav_famille: 'Gezin', nav_offres: 'Aanbod', nav_connexion: 'Inloggen', nav_app_d: 'Web-app voor ouders en kinderen', nav_espace: 'MCP iaai', nav_espace_d: 'Klantenomgeving: licenties, werkplekken, facturen',
      chargement: 'Uw dossier wordt geladen…',
      inv_titre: 'Ongeldige of verlopen link',
      inv_texte: 'Deze dossierlink is niet geldig of verlopen. Vraag uw contactpersoon bij iaai safe om een nieuwe:',
      intro: 'Uw partnerdossier bestaat uit drie stappen. iaai safe beoordeelt elk document; uw vermelding wordt op de partnerpagina gepubliceerd zodra de raamovereenkomst is ondertekend en alle documenten zijn aanvaard.',
      e1: 'Uw organisatie en uw vermelding op de partnerpagina.',
      e2: 'Uw bewijsstukken, automatisch gelezen en daarna gecontroleerd door iaai safe.',
      e3: 'Het indienen van het volledige dossier.',
      expire: 'Persoonlijke link geldig tot {d}. Stuur hem niet door: hij geeft toegang tot uw dossier.',
      s1: '1. Uw organisatie', org: 'Uw organisatie',
      nom: 'Bedrijfsnaam', siren: 'SIREN-nummer (9 cijfers)', domaines: 'Werkterreinen',
      d_accompagnement: 'Begeleiding', d_formation: 'Opleiding', d_relecture: 'Nalezing door FG / jurist',
      nda: 'Registratienummer als opleidingsaanbieder (11 cijfers)', qualiopi: 'Qualiopi-certificaatnummer (optioneel)',
      qualiopi_note: 'Als u het invult, wordt het Qualiopi-certificaat een verplicht document.',
      contact_nom: 'Naam van de contactpersoon', contact_email: 'E-mailadres van de contactpersoon',
      contact_email_note: 'Om het te wijzigen, schrijf naar support@iaaisafe.com.', langue_com: 'Taal van onze contacten',
      fiche: 'Uw vermelding op de partnerpagina', url: 'Adres van uw website (https://…)',
      textes: 'Eén voorstellingszin per taal', textes_note: 'Hoogstens 280 tekens. Frans is verplicht, de andere talen zijn optioneel.',
      obligatoire: 'verplicht',
      langues: 'Talen waarin de vermelding verschijnt', langues_note: 'Geen vakje aangevinkt: de vermelding verschijnt in alle talen.',
      logo: 'Logo (PNG, JPEG of WebP, hoogstens 150 KB)', logo_retirer: 'Logo verwijderen',
      apercu: 'Voorbeeld van uw vermelding', apercu_note: 'Zoals klanten van de MCP iaai hem zullen zien.', fo_lien: 'Meer weten', apercu_nom: 'Uw organisatie',
      enregistrer: 'Opslaan', enregistre: 'Opgeslagen.',
      signee: 'De overeenkomst is ondertekend: deze gegevens wijzigt u hier niet meer. Voor een wijziging schrijft u naar support@iaaisafe.com. De documenten kunt u hieronder wel blijven vernieuwen.',
      s2: '2. Bewijsstukken',
      s2_intro: 'Aanvaarde formaten: PDF, PNG of JPEG, hoogstens 8 MB. Elk document wordt automatisch gelezen en daarna gecontroleerd door iaai safe.',
      types: {
        kbis: ['Kbis-uittreksel', 'Kbis-uittreksel of SIRENE-situatieattest van minder dan 3 maanden oud'],
        rc_pro: ['Beroepsaansprakelijkheidsverzekering', 'Geldig attest van beroepsaansprakelijkheidsverzekering'],
        nda: ['Registratie als opleidingsaanbieder', 'Ontvangstbewijs van de activiteitsverklaring (opleidingsaanbieder)'],
        qualiopi: ['Qualiopi-certificaat', 'Qualiopi-certificaat (opleidingsacties)'],
        certificat_formateur: ['Trainerscertificaten', 'Certificaat of titel van trainer (één per trainer)'],
        annexe_c: ['Onafhankelijkheidsverklaring', 'Ondertekende onafhankelijkheidsverklaring (bijlage C van de raamovereenkomst)'],
        contrat: ['Raamovereenkomst', 'Ondertekende raamovereenkomst voor het partnerschap']
      },
      requise: 'verplicht', facultative: 'optioneel',
      date_fin: 'Einddatum van de geldigheid (optioneel)', formateur: 'Voor- en achternaam van de trainer',
      ajouter_formateur: 'Een trainerscertificaat toevoegen',
      choisir: 'Kies een bestand of sleep het hierheen', formats: 'PDF, PNG of JPEG · hoogstens 8 MB',
      envoi: '‘{f}’ wordt verzonden…', depose: '‘{f}’ verzonden. Wordt gelezen.',
      lecture: 'Wordt gelezen…', conforme: 'in orde', a_verifier: 'te controleren door iaai safe', refusee_auto: 'afwijking gevonden',
      acceptee: 'aanvaard', refusee: 'geweigerd', en_attente: 'wacht op goedkeuring',
      valable: 'Geldig tot', depose_le: 'verzonden op', ko: 'KB', mo: 'MB',
      retirer: 'Verwijderen', retirer_confirmer: 'Dit document verwijderen?',
      attendu: 'verwacht', lu: 'gelezen', non_trouve: 'niet gevonden', g_erreur: 'Afwijking:', g_alerte: 'Te controleren:', g_info: 'Informatie:',
      lecture_longue: 'Het lezen duurt langer dan verwacht: laad de pagina over enkele minuten opnieuw om het resultaat te zien.',
      regles: {
        texte: 'Er kon geen tekst worden gelezen: een scherpe scan of de oorspronkelijke PDF helpt.',
        siren: 'Opgegeven SIREN-nummer niet gevonden op het document',
        nom: 'Naam van de organisatie niet gevonden op het document',
        nature: 'Het document lijkt niet op het verwachte stuk',
        moins_de_3_mois: 'Document ouder dan 3 maanden, of uitgiftedatum niet gevonden',
        date_fin: 'De ingevoerde einddatum verschilt van de gelezen datum',
        validite: 'Document verlopen, of einddatum van de geldigheid niet gevonden',
        validite_proche: 'Geldigheid loopt binnenkort af',
        nda: 'Registratienummer als opleidingsaanbieder niet gevonden op het document',
        actions_formation: 'Categorie ‘opleidingsacties’ niet gevonden',
        formateur: 'Naam van de trainer niet gevonden op het certificaat',
        signature: 'Handtekening gecontroleerd door een medewerker van iaai safe',
        lisibilite: 'Onzekere lezing: een scherpere scan helpt'
      },
      s3: '3. Dossier indienen', manque: 'Nog te verzenden:', complet: 'Alle verplichte documenten zijn verzonden.',
      soumettre: 'Dossier indienen', soumis: 'Dossier ingediend op {d}.',
      soumis_suite: 'iaai safe beoordeelt uw dossier; u ontvangt een e-mail voor elk document dat opnieuw moet.',
      aide: 'Een vraag over uw dossier?',
      err: {
        fiche_signee: 'De overeenkomst is ondertekend: deze gegevens wijzigt u hier niet meer. Schrijf naar support@iaaisafe.com.',
        nom: 'Vul de bedrijfsnaam in (minstens 2 tekens).',
        siren: 'Ongeldig SIREN-nummer: 9 cijfers, controleer uw invoer.',
        nda: 'Ongeldig registratienummer als opleidingsaanbieder: 11 cijfers.',
        url: 'Het adres van de website moet beginnen met https://.',
        texte: 'Elke zin telt hoogstens 280 tekens.',
        texte_fr: 'De Franse zin is verplicht.',
        logo_format: 'Logo geweigerd: alleen PNG, JPEG of WebP.',
        logo_taille: 'Logo te groot: hoogstens 150 KB.',
        type: 'Onbekend documenttype.',
        formateur: 'Vul de naam van de trainer in (minstens 3 tekens).',
        fichier_format: 'Formaat geweigerd: alleen PDF, PNG of JPEG.',
        fichier_taille: 'Bestand leeg of te groot: hoogstens 8 MB.',
        doublon: 'Dit bestand is al verzonden voor dit document.',
        depot_ferme: 'Verzenden is tijdelijk gesloten. Probeer het later opnieuw.',
        pieces_manquantes: 'Er moeten nog verplichte documenten worden verzonden.',
        piece_acceptee: 'Een aanvaard document kan niet worden verwijderd.',
        piece_introuvable: 'Document niet gevonden: de lijst is bijgewerkt.',
        trop_de_tentatives: 'Te veel pogingen. Probeer het over enkele minuten opnieuw.',
        attente: 'Te veel pogingen. Probeer het over {n} min. opnieuw.',
        module_ferme: 'De dienst is tijdelijk gesloten. Probeer het later opnieuw.',
        champs: 'Sommige velden zijn ongeldig: controleer uw invoer.'
      },
      panne: 'De dienst antwoordt niet. Probeer het over enkele minuten opnieuw.'
    }
  };

  // ------------------------------------------------------------ état
  function lireStockage(cle) { try { return sessionStorage.getItem(cle); } catch (e) { return null; } }
  function ecrireStockage(cle, v) { try { sessionStorage.setItem(cle, v); } catch (e) { /* navigation privée */ } }
  var langueChoisie = lireStockage('mcp-langue');
  var langue = (function () {
    var l = langueChoisie || (navigator.language || 'fr').slice(0, 2);
    return T[l] ? l : 'fr';
  })();
  var t = function (cle) { return T[langue][cle]; };

  var jeton = '';          // lien personnel : en mémoire seulement
  var dossier = null;      // dernière réponse de l'API
  var logo = '';           // data URI du logo (ou « »)
  var cartes = {};         // type de pièce → éléments de sa carte (gardés d'un rafraîchissement à l'autre)
  var minuteur = null, debutLecture = 0;

  function el(balise, texte, classe) {
    var e = document.createElement(balise);
    if (texte !== undefined && texte !== null) e.textContent = texte;
    if (classe) e.className = classe;
    return e;
  }
  function erreur(texte) { $('erreur').textContent = texte || ''; }
  function remplacer(modele, cle, valeur) { return modele.split('{' + cle + '}').join(valeur); }

  // « AAAA-MM-JJ » est une date du calendrier (lue en heure locale) ; le reste est un instant ISO.
  function date(iso) {
    if (!iso) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    var d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(iso);
    return isNaN(d) ? iso : d.toLocaleDateString(langue, { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function taille(n) {
    return n >= 1024 * 1024 ? (n / 1024 / 1024).toLocaleString(langue, { maximumFractionDigits: 1 }) + ' ' + t('mo')
      : Math.max(1, Math.round(n / 1024)) + ' ' + t('ko');
  }
  function libelle(type) { return (t('types')[type] || [type])[0]; }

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
    ['v-charge', 'v-invalide', 'v-dossier'].forEach(function (v) { $(v).hidden = v !== id; });
  }

  function invalide() {
    clearTimeout(minuteur);
    jeton = '';
    erreur('');
    vue('v-invalide');
  }

  // ------------------------------------------------------------ appels
  function message(code, r) {
    var e = T[langue].err;
    if (code === 'trop_de_tentatives') {
      var s = parseInt(r.headers.get('Retry-After') || '', 10);
      return s > 0 ? remplacer(e.attente, 'n', String(Math.max(1, Math.ceil(s / 60)))) : e.trop_de_tentatives;
    }
    return e[code] || t('panne');
  }

  function appel(chemin, methode, corps) {
    var options = { method: methode || 'GET', headers: { 'X-Dossier': jeton }, cache: 'no-store', referrerPolicy: 'no-referrer' };
    if (corps) { options.headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(corps); }
    return fetch(API + chemin, options).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status === 401) { invalide(); var x = new Error(''); x.code = 'lien_invalide'; throw x; }
        if (!r.ok) {
          var detail = d && d.detail, code = '';
          if (Array.isArray(detail)) code = 'champs';                       // validation des champs (FastAPI)
          else if (detail && typeof detail === 'object') code = detail.code || '';
          var e = new Error(message(code, r));
          e.code = code;
          throw e;
        }
        return d;
      });
    }, function () { throw new Error(t('panne')); });
  }

  function charger() {
    return appel('').then(afficher, function (e) {
      if (e.code === 'lien_invalide') return;
      vue('v-dossier');
      erreur(e.message);
    });
  }

  // ------------------------------------------------------------ affichage d'ensemble
  function afficher(d) {
    if (!langueChoisie && d.partenaire && T[d.partenaire.langue] && d.partenaire.langue !== langue) {
      langue = d.partenaire.langue;
      traduire();
      cartes = {};
      $('pieces').textContent = '';
    }
    dossier = d;
    vue('v-dossier');
    $('expire').textContent = d.invitation_expire ? remplacer(t('expire'), 'd', date(d.invitation_expire)) : '';
    remplirFiche(d.partenaire || {}, d.modifiable !== false);
    majPieces(d);
  }

  function majPieces(d) {
    dossier = d;
    afficherPieces();
    afficherSoumission();
    suivreLecture();
  }

  // ------------------------------------------------------------ 1. identité et fiche
  function construireChamps() {
    var zt = $('textes'), zl = $('langues');
    LANGUES.forEach(function (lg) {
      var lab = el('label');
      var tete = el('span', null, 'tete');
      tete.appendChild(el('span', NOMS[lg]));
      if (lg === 'fr') { tete.appendChild(document.createTextNode(' — ')); var o = el('span'); o.dataset.t = 'obligatoire'; tete.appendChild(o); }
      var compteur = el('span', '0 / ' + TEXTE_MAX, 'compteur');
      compteur.id = 'c-texte-' + lg;
      compteur.setAttribute('aria-hidden', 'true');
      tete.appendChild(compteur);
      var inp = el('input');
      inp.id = 'texte-' + lg;
      inp.lang = lg;
      inp.maxLength = TEXTE_MAX;
      inp.autocomplete = 'off';
      if (lg === 'fr') inp.required = true;
      inp.addEventListener('input', function () { majCompteurs(); majApercu(); });
      lab.appendChild(tete);
      lab.appendChild(inp);
      zt.appendChild(lab);

      var c = el('label', null, 'case');
      var cb = el('input');
      cb.type = 'checkbox';
      cb.name = 'langue-fiche';
      cb.value = lg;
      c.appendChild(cb);
      c.appendChild(document.createTextNode(' '));
      c.appendChild(el('span', NOMS[lg]));
      zl.appendChild(c);
    });
  }

  function cochees(nom) {
    return Array.prototype.filter.call(document.querySelectorAll('input[name="' + nom + '"]'), function (c) { return c.checked; })
      .map(function (c) { return c.value; });
  }
  function cocher(nom, valeurs) {
    Array.prototype.forEach.call(document.querySelectorAll('input[name="' + nom + '"]'), function (c) {
      c.checked = (valeurs || []).indexOf(c.value) >= 0;
    });
  }

  function remplirFiche(p, modifiable) {
    $('nom').value = p.nom || '';
    $('siren').value = p.siren || '';
    $('nda').value = p.nda || '';
    $('qualiopi').value = p.qualiopi || '';
    $('contact_nom').value = p.contact_nom || '';
    $('contact_email').value = p.contact_email || '';
    $('url').value = p.url || '';
    $('langue-com').value = T[p.langue] ? p.langue : 'fr';
    cocher('domaine', p.domaines);
    cocher('langue-fiche', p.langues);
    LANGUES.forEach(function (lg) { $('texte-' + lg).value = (p.textes && p.textes[lg]) || ''; });
    logo = p.logo && RE_LOGO.test(p.logo) ? p.logo : '';
    $('logo').value = '';
    $('fs-org').disabled = !modifiable;
    $('fs-fiche').disabled = !modifiable;
    $('enregistrer').hidden = !modifiable;
    $('signee').hidden = modifiable;
    majNda();
    majCompteurs();
    majLogo();
    majApercu();
  }

  function majNda() { $('l-nda').hidden = cochees('domaine').indexOf('formation') < 0; }

  function majCompteurs() {
    LANGUES.forEach(function (lg) { $('c-texte-' + lg).textContent = $('texte-' + lg).value.length + ' / ' + TEXTE_MAX; });
  }

  function majLogo() {
    var img = $('logo-img');
    img.hidden = !logo;
    if (logo) img.src = logo; else img.removeAttribute('src');
    $('logo-retirer').hidden = !logo || $('fs-fiche').disabled;
  }

  // Aperçu de la carte, avec les classes de la page des partenaires (mcp-espace.html).
  function majApercu() {
    var li = $('apercu');
    li.textContent = '';
    var url = $('url').value.trim();
    var a = el('a');
    if (/^https:\/\/[^\s]+\.[^\s]+$/.test(url)) { a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    var nom = $('nom').value.trim() || t('apercu_nom');
    if (logo) {
      var img = el('img');
      img.src = logo;
      img.alt = '';
      img.className = 'logo';
      a.appendChild(img);
    } else {
      a.appendChild(el('span', nom.charAt(0).toUpperCase(), 'monogramme'));
    }
    a.appendChild(el('strong', nom));
    var texte = ($('texte-' + langue).value || $('texte-fr').value).trim();
    if (texte) a.appendChild(el('span', texte, 'texte'));
    a.appendChild(el('span', t('fo_lien') + ' ↗', 'suite'));
    li.appendChild(a);
  }

  function choisirLogo() {
    var f = this.files && this.files[0];
    erreur('');
    if (!f) return;
    if (['image/png', 'image/jpeg', 'image/webp'].indexOf(f.type) < 0) { erreur(T[langue].err.logo_format); this.value = ''; return; }
    if (f.size > LOGO_MAX) { erreur(T[langue].err.logo_taille); this.value = ''; return; }
    var lecteur = new FileReader();
    lecteur.onload = function () {
      if (!RE_LOGO.test(lecteur.result)) { erreur(T[langue].err.logo_format); return; }
      logo = lecteur.result;
      majLogo();
      majApercu();
    };
    lecteur.readAsDataURL(f);
  }

  function luhn(n) {
    var total = 0;
    for (var i = 0; i < n.length; i += 1) {
      var c = +n.charAt(n.length - 1 - i) * (i % 2 ? 2 : 1);
      total += c > 9 ? c - 9 : c;
    }
    return total % 10 === 0;
  }

  function enregistrer(ev) {
    ev.preventDefault();
    erreur('');
    $('enregistre').textContent = '';
    var e = T[langue].err;
    var nom = $('nom').value.trim(), siren = $('siren').value.replace(/\s/g, ''), nda = $('nda').value.replace(/\s/g, '');
    var url = $('url').value.trim(), domaines = cochees('domaine');
    var refus = function (cle, champ) { erreur(e[cle]); $(champ).focus(); };
    if (nom.length < 2) return refus('nom', 'nom');
    if (!/^\d{9}$/.test(siren) || !luhn(siren)) return refus('siren', 'siren');
    if (domaines.indexOf('formation') >= 0 && nda && !/^\d{11}$/.test(nda)) return refus('nda', 'nda');
    if (!/^https:\/\/[^\s]+\.[^\s]+$/.test(url)) return refus('url', 'url');
    if (!$('texte-fr').value.trim()) return refus('texte_fr', 'texte-fr');
    var textes = {};
    LANGUES.forEach(function (lg) { textes[lg] = $('texte-' + lg).value.trim(); });
    var corps = {
      nom: nom, siren: siren, nda: nda, qualiopi: $('qualiopi').value.trim(), domaines: domaines,
      contact_nom: $('contact_nom').value.trim(), url: url, textes: textes, langues: cochees('langue-fiche'),
      logo: logo, langue: $('langue-com').value
    };
    var bouton = $('enregistrer');
    bouton.disabled = true;
    appel('', 'PUT', corps).then(function (d) {
      afficher(d);
      $('enregistre').textContent = t('enregistre');
    }, function (x) {
      if (x.code === 'lien_invalide') return;
      erreur(x.message);
      if (x.code === 'fiche_signee') charger();
    }).then(function () { bouton.disabled = false; });
  }

  // ------------------------------------------------------------ 2. pièces
  function creerCarte(type) {
    var c = { type: type };
    var art = el('article', null, 'piece');
    art.setAttribute('aria-labelledby', 'h-piece-' + type);
    var tete = el('div', null, 'entete');
    var h = el('h3', libelle(type));
    h.id = 'h-piece-' + type;
    c.etiquette = el('span', '', 'etiquette neutre');
    tete.appendChild(h);
    tete.appendChild(c.etiquette);
    art.appendChild(tete);
    var aide = el('p', t('types')[type][1], 'petit aide');
    aide.id = 'aide-' + type;
    art.appendChild(aide);
    c.liste = el('ul', null, 'deposees');
    art.appendChild(c.liste);

    var envoi = el('div', null, 'formulaire envoi');
    if (type === 'certificat_formateur') {
      envoi.appendChild(el('p', t('ajouter_formateur'), 'sous-titre'));
      var lf = el('label');
      lf.appendChild(el('span', t('formateur')));
      c.formateur = el('input');
      c.formateur.maxLength = 120;
      c.formateur.autocomplete = 'off';
      lf.appendChild(c.formateur);
      envoi.appendChild(lf);
    }
    if (AVEC_FIN[type]) {
      var ld = el('label');
      ld.appendChild(el('span', t('date_fin')));
      c.fin = el('input');
      c.fin.type = 'date';
      ld.appendChild(c.fin);
      envoi.appendChild(ld);
    }
    var depot = el('label', null, 'depot');
    depot.appendChild(el('span', t('choisir'), 'appel-depot'));
    depot.appendChild(el('span', t('formats'), 'petit'));
    c.fichier = el('input');
    c.fichier.type = 'file';
    c.fichier.accept = '.pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg';
    c.fichier.setAttribute('aria-describedby', 'aide-' + type);
    depot.appendChild(c.fichier);
    envoi.appendChild(depot);
    c.etat = el('p', '', 'petit etat');
    c.etat.setAttribute('role', 'status');
    c.etat.setAttribute('aria-live', 'polite');
    envoi.appendChild(c.etat);
    art.appendChild(envoi);

    c.fichier.addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      envoyer(c, f);
    });
    depot.addEventListener('dragover', function (ev) { ev.preventDefault(); depot.classList.add('survol'); });
    depot.addEventListener('dragleave', function () { depot.classList.remove('survol'); });
    depot.addEventListener('drop', function (ev) {
      ev.preventDefault();
      depot.classList.remove('survol');
      envoyer(c, ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]);
    });
    c.racine = art;
    return c;
  }

  function etatCarte(c, texte, grave) {
    c.etat.textContent = texte || '';
    c.etat.classList.toggle('grave', !!grave);
  }

  function envoyer(c, f) {
    if (!f) return;
    var e = T[langue].err;
    erreur('');
    var bonFormat = ['application/pdf', 'image/png', 'image/jpeg'].indexOf(f.type) >= 0 ||
      (!f.type && /\.(pdf|png|jpe?g)$/i.test(f.name));
    if (!bonFormat) return etatCarte(c, e.fichier_format, true);
    if (!f.size || f.size > PIECE_MAX) return etatCarte(c, e.fichier_taille, true);
    var formateur = c.formateur ? c.formateur.value.trim() : '';
    if (c.type === 'certificat_formateur' && formateur.length < 3) { c.formateur.focus(); return etatCarte(c, e.formateur, true); }
    etatCarte(c, remplacer(t('envoi'), 'f', f.name));
    var lecteur = new FileReader();
    lecteur.onerror = function () { etatCarte(c, e.fichier_format, true); };
    lecteur.onload = function () {
      var corps = { type: c.type, contenu: String(lecteur.result).split(',').pop(), nom_fichier: f.name, formateur: formateur };
      if (c.fin && c.fin.value) corps.date_fin = c.fin.value;
      appel('/pieces', 'POST', corps).then(function (d) {
        etatCarte(c, remplacer(t('depose'), 'f', f.name));
        if (c.formateur) c.formateur.value = '';
        if (c.fin) c.fin.value = '';
        debutLecture = 0;
        majPieces(d);
      }, function (x) { if (x.code !== 'lien_invalide') etatCarte(c, x.message, true); });
    };
    lecteur.readAsDataURL(f);
  }

  function afficherPieces() {
    var d = dossier, zone = $('pieces');
    var types = TYPES.filter(function (ty) {
      return d.requises.indexOf(ty) >= 0 || ty === 'qualiopi' || d.pieces.some(function (p) { return p.type === ty; });
    });
    Object.keys(cartes).forEach(function (ty) {
      if (types.indexOf(ty) < 0) { zone.removeChild(cartes[ty].racine); delete cartes[ty]; }
    });
    types.forEach(function (ty) {
      var c = cartes[ty] || (cartes[ty] = creerCarte(ty));
      zone.appendChild(c.racine);       // déplace sans recréer : les champs en cours de saisie sont gardés
      var requise = d.requises.indexOf(ty) >= 0;
      c.etiquette.textContent = requise ? t('requise') : t('facultative');
      c.liste.textContent = '';
      d.pieces.filter(function (p) { return p.type === ty; }).forEach(function (p) { c.liste.appendChild(lignePiece(p)); });
    });
  }

  function etiquette(texte, ton) { return el('span', texte, 'etiquette ' + ton); }

  function lignePiece(p) {
    var li = el('li', null, 'deposee');
    li.appendChild(el('p', (p.formateur ? p.formateur + ' — ' : '') + (p.nom_fichier || '—'), 'fichier'));
    li.appendChild(el('p', taille(p.taille || 0) + ' · ' + t('depose_le') + ' ' + date(p.depose_le), 'petit meta'));

    var statuts = el('div', null, 'statuts');
    if (p.lecture === 'en_cours') {
      statuts.appendChild(etiquette(t('lecture'), 'neutre attente'));
    } else if (p.decision !== 'acceptee' && p.controle) {
      var tons = { conforme: 'vert', a_verifier: 'ambre', refusee_auto: 'rouge' };
      statuts.appendChild(etiquette(t(p.controle) || p.controle, tons[p.controle] || 'neutre'));
    }
    if (p.decision === 'acceptee') statuts.appendChild(etiquette(t('acceptee'), 'vert plein'));
    else if (p.decision === 'refusee') statuts.appendChild(etiquette(t('refusee') + (p.motif ? ' : ' + p.motif : ''), 'rouge plein'));
    else statuts.appendChild(etiquette(t('en_attente'), 'neutre'));
    li.appendChild(statuts);

    if (p.date_fin) li.appendChild(el('p', t('valable') + ' ' + date(p.date_fin), 'petit'));

    if (p.lecture !== 'en_cours' && p.decision !== 'acceptee') {
      var points = (p.controles || []).filter(function (x) { return x.gravite === 'alerte' || x.gravite === 'erreur'; });
      if (points.length) {
        var ul = el('ul', null, 'controles');
        points.forEach(function (x) { ul.appendChild(ligneControle(x)); });
        li.appendChild(ul);
      }
    }

    if (p.decision !== 'acceptee') {
      var b = el('button', t('retirer'), 'bouton');
      b.type = 'button';
      b.setAttribute('aria-label', t('retirer') + ' : ' + (p.nom_fichier || libelle(p.type)));
      b.addEventListener('click', function () {
        if (!window.confirm(t('retirer_confirmer'))) return;
        erreur('');
        b.disabled = true;
        appel('/pieces/' + encodeURIComponent(p.id), 'DELETE').then(majPieces, function (x) {
          if (x.code === 'lien_invalide') return;
          erreur(x.message);
          b.disabled = false;
          if (x.code === 'piece_introuvable' || x.code === 'piece_acceptee') charger();
        });
      });
      li.appendChild(b);
    }
    return li;
  }

  // Une règle non satisfaite : signe, libellé, et ce qui était attendu face à ce qui a été lu.
  function valeur(v) { v = String(v); return /^\d{4}-\d{2}-\d{2}$/.test(v) ? date(v) : v; }
  var SANS_VALEURS = { texte: true, nature: true, signature: true, lisibilite: true, actions_formation: true };
  function ligneControle(x) {
    var ton = x.regle === 'signature' ? 'info' : x.gravite;
    var li = el('li', null, 'grave-' + ton);
    li.appendChild(el('span', ton === 'erreur' ? '✕' : (ton === 'info' ? 'i' : '!'), 'signe')).setAttribute('aria-hidden', 'true');
    var corps = el('span');
    corps.appendChild(el('span', t(ton === 'erreur' ? 'g_erreur' : (ton === 'info' ? 'g_info' : 'g_alerte')) + ' ', 'masque'));
    corps.appendChild(document.createTextNode(t('regles')[x.regle] || x.regle));
    li.appendChild(corps);
    if (!SANS_VALEURS[x.regle] && (x.attendu || x.lu)) {
      var morceaux = [];
      if (x.attendu) morceaux.push(t('attendu') + ' : ' + valeur(x.attendu));
      morceaux.push(t('lu') + ' : ' + (x.lu !== null && x.lu !== undefined && x.lu !== '' ? valeur(x.lu) : t('non_trouve')));
      li.appendChild(el('span', morceaux.join(' · '), 'valeurs'));
    }
    return li;
  }

  // Lecture en tâche de fond : on relit le dossier toutes les 3 s tant qu'une pièce est « en_cours », 2 min au plus.
  function suivreLecture() {
    clearTimeout(minuteur);
    var enCours = dossier.pieces.some(function (p) { return p.lecture === 'en_cours'; });
    if (!enCours) { debutLecture = 0; $('lecture-longue').hidden = true; return; }
    if (!debutLecture) debutLecture = Date.now();
    if (Date.now() - debutLecture > SONDAGE_MAX) { $('lecture-longue').hidden = false; return; }
    minuteur = setTimeout(function () {
      appel('').then(majPieces, function (e) { if (e.code !== 'lien_invalide') erreur(e.message); });
    }, SONDAGE);
  }

  // ------------------------------------------------------------ 3. soumission
  function afficherSoumission() {
    var d = dossier, liste = $('manque');
    liste.textContent = '';
    d.a_deposer.forEach(function (ty) { liste.appendChild(el('li', libelle(ty))); });
    liste.hidden = !d.a_deposer.length;
    $('manque-titre').textContent = d.a_deposer.length ? t('manque') : t('complet');
    $('soumettre').disabled = d.a_deposer.length > 0;
    var s = $('soumis');
    s.hidden = !d.soumis_le;
    s.textContent = d.soumis_le ? remplacer(t('soumis'), 'd', date(d.soumis_le)) + ' ' + t('soumis_suite') : '';
  }

  function soumettre() {
    erreur('');
    var b = $('soumettre');
    b.disabled = true;
    appel('/soumettre', 'POST').then(majPieces, function (x) {
      if (x.code === 'lien_invalide') return;
      erreur(x.message);
      afficherSoumission();
    });
  }

  // ------------------------------------------------------------ démarrage
  document.addEventListener('DOMContentLoaded', function () {
    construireChamps();
    traduire();
    $('langue').addEventListener('change', function () {
      langue = this.value;
      langueChoisie = langue;
      ecrireStockage('mcp-langue', langue);
      traduire();
      $('enregistre').textContent = '';
      if (dossier) {
        cartes = {};
        $('pieces').textContent = '';
        $('expire').textContent = dossier.invitation_expire ? remplacer(t('expire'), 'd', date(dossier.invitation_expire)) : '';
        afficherPieces();
        afficherSoumission();
        majApercu();
      }
    });
    $('f-fiche').addEventListener('submit', enregistrer);
    Array.prototype.forEach.call(document.querySelectorAll('input[name="domaine"]'), function (c) { c.addEventListener('change', majNda); });
    ['nom', 'url'].forEach(function (id) { $(id).addEventListener('input', majApercu); });
    $('logo').addEventListener('change', choisirLogo);
    $('logo-retirer').addEventListener('click', function () { logo = ''; $('logo').value = ''; majLogo(); majApercu(); });
    $('soumettre').addEventListener('click', soumettre);

    ouvrir();
    window.addEventListener('hashchange', function () { if (location.hash.length > 1) ouvrir(); });   // nouveau lien collé
  });

  function ouvrir() {
    clearTimeout(minuteur);
    jeton = location.hash.slice(1);
    if (location.hash) history.replaceState(null, '', location.pathname);
    if (!/^[A-Za-z0-9_\-]{16,100}$/.test(jeton)) { invalide(); return; }
    vue('v-charge');
    charger();
  }
})();
