#!/usr/bin/env node
/**
 * Page publique « Prendre rendez-vous », en 6 langues : site/rendez-vous/<langue>.html (+ index.html = français).
 * Ouverte par le bouton « Prendre rendez-vous » de l'en-tête (outils/navigation.js). Le formulaire est envoyé en
 * JavaScript (site/rendez-vous.js, la CSP interdit l'envoi classique) à https://api.iaaisafe.com/api/v1/contact/rendez-vous,
 * qui transmet la demande par courriel à l'équipe (rien n'est enregistré). Puis : node outils/page-rendez-vous.js
 * @author gh@snouki.fr
 * @copyright 2026 Snouki.fr - iaai safe
 * @license Proprietary
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { entete, choixLangue, esc, TELEPHONE, TEL_LIEN } = require('./navigation');
const { tete } = require('./metadonnees');

const SORTIE = path.join(__dirname, '..', 'site', 'rendez-vous');
const NOMS = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', nl: 'Nederlands' };
const CONTACT = 'contact@iaaisafe.com';
const V = '2026120608';

const T = {
  fr: {
    titre: 'Prendre rendez-vous — iaai safe', description: "Demandez un rendez-vous avec l'équipe iaai safe : famille, MCP iaai pour les entreprises, accompagnement.",
    h1: 'Prendre rendez-vous', chapeau: 'Laissez-nous vos coordonnées et vos disponibilités : nous vous recontactons pour fixer le rendez-vous.',
    appel: 'Vous préférez appeler ?', vous: 'Vous', demande: 'Votre demande',
    nom: 'Nom', email: 'Adresse e-mail', tel: 'Téléphone (facultatif)', societe: 'Société ou organisation (facultatif)',
    sujet: 'Sujet', sujets: { famille: 'iaai safe Famille', mcp: 'MCP iaai (entreprise ou groupe)', accompagnement: 'Accompagnement, formation ou suivi', autre: 'Autre question' },
    dispo: 'Vos disponibilités (facultatif)', dispo_ex: 'Par exemple : mardi matin, ou après 18 h', message: 'Message (facultatif)',
    piege: 'Ne pas remplir ce champ', envoyer: 'Envoyer la demande',
    confid: "Vos informations servent uniquement à vous répondre. Elles nous parviennent par e-mail et ne sont pas enregistrées sur le site.", confid_lien: 'Politique de confidentialité',
    m_envoi: 'Envoi en cours…', m_ok: 'Merci, votre demande est envoyée. Nous vous recontactons pour fixer le rendez-vous.',
    m_champs: 'Indiquez votre nom et une adresse e-mail valide.', m_limite: 'Trop de demandes depuis votre connexion. Réessayez plus tard, ou appelez-nous.',
    m_erreur: "L'envoi n'a pas abouti. Écrivez à {contact} ou appelez le {tel}.",
    accueil: 'Accueil', mentions: 'Mentions légales',
  },
  en: {
    titre: 'Book a meeting — iaai safe', description: 'Ask for a meeting with the iaai safe team: family, iaai MCP for companies, support.',
    h1: 'Book a meeting', chapeau: 'Leave your details and when you are available: we will get back to you to set the meeting.',
    appel: 'Would you rather call?', vous: 'About you', demande: 'Your request',
    nom: 'Name', email: 'Email address', tel: 'Phone (optional)', societe: 'Company or organisation (optional)',
    sujet: 'Subject', sujets: { famille: 'iaai safe Famille', mcp: 'iaai MCP (company or group)', accompagnement: 'Onboarding support, training or follow-up', autre: 'Other question' },
    dispo: 'When are you available? (optional)', dispo_ex: 'For example: Tuesday morning, or after 6 pm', message: 'Message (optional)',
    piege: 'Do not fill in this field', envoyer: 'Send the request',
    confid: 'Your details are only used to reply to you. They reach us by email and are not stored on the website.', confid_lien: 'Privacy policy',
    m_envoi: 'Sending…', m_ok: 'Thank you, your request has been sent. We will get back to you to set the meeting.',
    m_champs: 'Please give your name and a valid email address.', m_limite: 'Too many requests from your connection. Please try again later, or call us.',
    m_erreur: 'The request could not be sent. Write to {contact} or call {tel}.',
    accueil: 'Home', mentions: 'Legal notice',
  },
  de: {
    titre: 'Termin vereinbaren — iaai safe', description: 'Vereinbaren Sie einen Termin mit dem iaai safe Team: Familie, iaai MCP für Unternehmen, Begleitung.',
    h1: 'Termin vereinbaren', chapeau: 'Hinterlassen Sie Ihre Kontaktdaten und wann Sie Zeit haben: Wir melden uns, um den Termin festzulegen.',
    appel: 'Lieber anrufen?', vous: 'Ihre Angaben', demande: 'Ihr Anliegen',
    nom: 'Name', email: 'E-Mail-Adresse', tel: 'Telefon (optional)', societe: 'Unternehmen oder Organisation (optional)',
    sujet: 'Thema', sujets: { famille: 'iaai safe Famille', mcp: 'iaai MCP (Unternehmen oder Gruppe)', accompagnement: 'Begleitung, Schulung oder Nachbetreuung', autre: 'Andere Frage' },
    dispo: 'Wann haben Sie Zeit? (optional)', dispo_ex: 'Zum Beispiel: Dienstagvormittag oder nach 18 Uhr', message: 'Nachricht (optional)',
    piege: 'Dieses Feld nicht ausfüllen', envoyer: 'Anfrage senden',
    confid: 'Ihre Angaben dienen nur dazu, Ihnen zu antworten. Sie erreichen uns per E-Mail und werden nicht auf der Website gespeichert.', confid_lien: 'Datenschutzerklärung',
    m_envoi: 'Wird gesendet…', m_ok: 'Danke, Ihre Anfrage wurde gesendet. Wir melden uns, um den Termin festzulegen.',
    m_champs: 'Bitte geben Sie Ihren Namen und eine gültige E-Mail-Adresse an.', m_limite: 'Zu viele Anfragen von Ihrer Verbindung. Bitte versuchen Sie es später erneut oder rufen Sie uns an.',
    m_erreur: 'Die Anfrage konnte nicht gesendet werden. Schreiben Sie an {contact} oder rufen Sie {tel} an.',
    accueil: 'Startseite', mentions: 'Impressum',
  },
  es: {
    titre: 'Pedir cita — iaai safe', description: 'Pida una cita con el equipo de iaai safe: familia, MCP iaai para empresas, acompañamiento.',
    h1: 'Pedir cita', chapeau: 'Déjenos sus datos y su disponibilidad: le contactaremos para fijar la cita.',
    appel: '¿Prefiere llamar?', vous: 'Sus datos', demande: 'Su solicitud',
    nom: 'Nombre', email: 'Correo electrónico', tel: 'Teléfono (opcional)', societe: 'Empresa u organización (opcional)',
    sujet: 'Asunto', sujets: { famille: 'iaai safe Famille', mcp: 'MCP iaai (empresa o grupo)', accompagnement: 'Acompañamiento, formación o seguimiento', autre: 'Otra pregunta' },
    dispo: 'Su disponibilidad (opcional)', dispo_ex: 'Por ejemplo: martes por la mañana, o después de las 18 h', message: 'Mensaje (opcional)',
    piege: 'No rellene este campo', envoyer: 'Enviar la solicitud',
    confid: 'Sus datos solo sirven para responderle. Nos llegan por correo electrónico y no se guardan en el sitio web.', confid_lien: 'Política de privacidad',
    m_envoi: 'Enviando…', m_ok: 'Gracias, su solicitud se ha enviado. Le contactaremos para fijar la cita.',
    m_champs: 'Indique su nombre y un correo electrónico válido.', m_limite: 'Demasiadas solicitudes desde su conexión. Inténtelo más tarde o llámenos.',
    m_erreur: 'No se ha podido enviar. Escriba a {contact} o llame al {tel}.',
    accueil: 'Inicio', mentions: 'Aviso legal',
  },
  it: {
    titre: 'Prendere appuntamento — iaai safe', description: "Chiedete un appuntamento al team di iaai safe: famiglia, MCP iaai per le aziende, accompagnamento.",
    h1: 'Prendere appuntamento', chapeau: 'Lasciateci i vostri recapiti e le vostre disponibilità: vi ricontatteremo per fissare l\'appuntamento.',
    appel: 'Preferite telefonare?', vous: 'I vostri dati', demande: 'La vostra richiesta',
    nom: 'Nome', email: 'Indirizzo e-mail', tel: 'Telefono (facoltativo)', societe: 'Azienda o organizzazione (facoltativo)',
    sujet: 'Argomento', sujets: { famille: 'iaai safe Famille', mcp: 'MCP iaai (azienda o gruppo)', accompagnement: 'Accompagnamento, formazione o follow-up', autre: 'Altra domanda' },
    dispo: 'Le vostre disponibilità (facoltativo)', dispo_ex: 'Per esempio: martedì mattina, o dopo le 18', message: 'Messaggio (facoltativo)',
    piege: 'Non compilare questo campo', envoyer: 'Inviare la richiesta',
    confid: 'I vostri dati servono solo a rispondervi. Ci arrivano per e-mail e non sono registrati sul sito.', confid_lien: 'Informativa sulla privacy',
    m_envoi: 'Invio in corso…', m_ok: "Grazie, la vostra richiesta è stata inviata. Vi ricontatteremo per fissare l'appuntamento.",
    m_champs: 'Indicate il vostro nome e un indirizzo e-mail valido.', m_limite: 'Troppe richieste dalla vostra connessione. Riprovate più tardi o chiamateci.',
    m_erreur: "L'invio non è riuscito. Scrivete a {contact} o chiamate il {tel}.",
    accueil: 'Home', mentions: 'Note legali',
  },
  nl: {
    titre: 'Afspraak maken — iaai safe', description: 'Vraag een afspraak aan met het team van iaai safe: gezin, iaai MCP voor bedrijven, begeleiding.',
    h1: 'Afspraak maken', chapeau: 'Laat je gegevens en je beschikbaarheid achter: we nemen contact op om de afspraak vast te leggen.',
    appel: 'Liever bellen?', vous: 'Jouw gegevens', demande: 'Je vraag',
    nom: 'Naam', email: 'E-mailadres', tel: 'Telefoon (optioneel)', societe: 'Bedrijf of organisatie (optioneel)',
    sujet: 'Onderwerp', sujets: { famille: 'iaai safe Famille', mcp: 'iaai MCP (bedrijf of groep)', accompagnement: 'Begeleiding, opleiding of opvolging', autre: 'Andere vraag' },
    dispo: 'Wanneer kun je? (optioneel)', dispo_ex: 'Bijvoorbeeld: dinsdagochtend, of na 18 uur', message: 'Bericht (optioneel)',
    piege: 'Dit veld niet invullen', envoyer: 'Aanvraag versturen',
    confid: 'Je gegevens dienen alleen om je te antwoorden. Ze komen per e-mail bij ons binnen en worden niet op de website bewaard.', confid_lien: 'Privacybeleid',
    m_envoi: 'Bezig met versturen…', m_ok: 'Bedankt, je aanvraag is verstuurd. We nemen contact op om de afspraak vast te leggen.',
    m_champs: 'Vul je naam en een geldig e-mailadres in.', m_limite: 'Te veel aanvragen vanaf je verbinding. Probeer het later opnieuw of bel ons.',
    m_erreur: 'Versturen is niet gelukt. Schrijf naar {contact} of bel {tel}.',
    accueil: 'Home', mentions: 'Juridische informatie',
  },
};

function page(l) {
  const t = T[l];
  const messages = ['m_envoi', 'm_ok', 'm_champs', 'm_limite', 'm_erreur']
    .map((k) => ` data-${k.replace('_', '-')}="${esc(t[k].replace('{contact}', CONTACT).replace('{tel}', TELEPHONE))}"`).join('');
  const options = Object.entries(t.sujets).map(([v, n]) => `<option value="${v}">${esc(n)}</option>`).join('');
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' https://stats.taomillesimes.com; script-src 'self' https://stats.taomillesimes.com; connect-src https://api.iaaisafe.com https://stats.taomillesimes.com; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${esc(t.titre)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="stylesheet" href="../style.css?v=2026120609">
<link rel="stylesheet" href="../rendez-vous.css?v=${V}">
<script src="../stats.js" defer></script>
<script src="../rendez-vous.js?v=${V}" defer></script>
<link rel="icon" href="../logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
${tete({ titre: t.titre, description: t.description, chemin: `rendez-vous/${l}.html`, langue: l, noeuds: [],
  langues: Object.fromEntries(Object.keys(NOMS).map((x) => [x, `rendez-vous/${x}.html`])) })}
</head>
<body>
${entete(l, '', '../', choixLangue(l, (x) => `${x}.html`))}
<main class="cadre rendez-vous">
  <div class="rdv-intro">
    <h1>${esc(t.h1)}</h1>
    <p>${esc(t.chapeau)}</p>
    <p class="rdv-appel">${esc(t.appel)} <a href="${TEL_LIEN}">${TELEPHONE.replace(/ /g, '&nbsp;')}</a></p>
  </div>
  <form id="rendez-vous" class="rdv-formulaire" novalidate data-langue="${l}"${messages}>
    <fieldset>
      <legend>${esc(t.vous)}</legend>
      <label>${esc(t.nom)} <input id="r-nom" name="nom" autocomplete="name" required maxlength="120"></label>
      <label>${esc(t.email)} <input type="email" id="r-email" name="email" autocomplete="email" required maxlength="200"></label>
      <label>${esc(t.tel)} <input type="tel" id="r-telephone" name="telephone" autocomplete="tel" maxlength="40"></label>
      <label>${esc(t.societe)} <input id="r-societe" name="societe" autocomplete="organization" maxlength="160"></label>
    </fieldset>
    <fieldset>
      <legend>${esc(t.demande)}</legend>
      <label>${esc(t.sujet)} <select id="r-sujet" name="sujet">${options}</select></label>
      <label>${esc(t.dispo)} <input id="r-disponibilites" name="disponibilites" maxlength="300" placeholder="${esc(t.dispo_ex)}"></label>
      <label>${esc(t.message)} <textarea id="r-message" name="message" rows="5" maxlength="2000"></textarea></label>
      <label class="piege" aria-hidden="true">${esc(t.piege)} <input id="r-site-web" name="site_web" tabindex="-1" autocomplete="off"></label>
    </fieldset>
    <p class="petit">${esc(t.confid)} <a href="../legal/${l}/confidentialite.html">${esc(t.confid_lien)}</a></p>
    <button class="bouton principal" type="submit" id="r-envoyer">${esc(t.envoyer)}</button>
    <p id="r-retour" class="rdv-retour" role="status" aria-live="polite" hidden></p>
  </form>
</main>
<footer class="bas">
  <div class="cadre">
    <p><a href="../">${esc(t.accueil)}</a> · <a href="../legal/${l}/mentions-legales.html">${esc(t.mentions)}</a> · <a href="mailto:${CONTACT}">${CONTACT}</a></p>
  </div>
</footer>
</body>
</html>
`;
}

fs.mkdirSync(SORTIE, { recursive: true });
for (const l of Object.keys(NOMS)) fs.writeFileSync(path.join(SORTIE, `${l}.html`), page(l));
fs.writeFileSync(path.join(SORTIE, 'index.html'), page('fr'));
console.log(`${Object.keys(NOMS).length + 1} pages écrites dans site/rendez-vous/`);
