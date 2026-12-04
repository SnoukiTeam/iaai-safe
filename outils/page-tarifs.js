#!/usr/bin/env node
/**
 * Page publique « Tarifs » d'iaai safe Famille, en 6 langues : site/tarifs/<langue>.html, et site/tarifs/index.html
 * (copie de la page française, pour l'adresse courte iaaisafe.com/tarifs/).
 * Source des prix et des règles : CGV v1.2 (articles 4, 5, 7, 8 et 9). Toute évolution de la grille se fait d'abord
 * dans les CGV (6 langues), puis ici, puis : node outils/page-tarifs.js
 * Page statique ; seule la mesure d'audience du site (stats.js, Matomo sans cookie) est chargée, comme sur l'accueil.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SORTIE = path.join(__dirname, '..', 'site', 'tarifs');
const INSCRIPTION = 'https://iaaisafe.com/app/inscription';
const NOMS = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', nl: 'Nederlands' };

const T = {
  fr: {
    prix: (p) => `${p.replace('.', ',')} €`,
    titre: 'Tarifs — iaai safe Famille',
    description: "Tarifs d'iaai safe Famille : 14 jours d'essai gratuit sans carte, puis 9,99 € par mois pour 1 parent et 1 enfant. Options à 2,99 € par mois. Sans engagement.",
    h1: 'Tarifs iaai safe Famille',
    chapeau: "Une IA conversationnelle pour les enfants de 8 à 16 ans, dans un cadre protégé. Les parents règlent les séances et reçoivent les signaux importants, sans jamais lire les conversations.",
    essai_t: '14 jours d\'essai gratuit',
    essai: ["Aucune carte bancaire demandée.", "L'essai ne se transforme jamais en abonnement payant tout seul : à la fin, l'accès de l'enfant à l'assistant s'arrête tant que vous ne vous êtes pas abonné.", "Vous êtes prévenu par e-mail 3 jours avant la fin, puis le jour même.", "Un seul essai par adresse e-mail."],
    bouton: "Commencer l'essai gratuit",
    grille_t: 'Abonnement et options',
    grille_note: 'Prix TTC, par mois, sans engagement. Le même prix dans tous les pays de l\'Union européenne.',
    cols: ['Formule', 'Contenu', 'Prix'],
    lignes: [
      ['Abonnement de base', "1 parent et 1 enfant ; jusqu'à 3 appareils pour l'enfant (téléphone, tablette, ordinateur) ; 120 messages par jour pour l'enfant", '9.99', ' par mois'],
      ['Enfant ou parent en plus', "1 enfant de plus (jusqu'à 3 appareils) ou un second parent ; jusqu'à 6 en plus, soit 8 personnes par famille", '2.99', ' par mois chacun'],
      ['200 messages par jour', "200 messages par jour au lieu de 120, pour un enfant (tous ses appareils)", '2.99', ' par mois et par enfant'],
    ],
    exemple: (a, b) => `Exemple : 1 parent et 2 enfants = ${a} par mois. Avec l'option 200 messages pour l'aîné = ${b} par mois.`,
    ou_t: "Où s'abonner",
    ou: [
      ['Sur le web', "Depuis l'espace parent de l'application web, par carte bancaire (paiement sécurisé par Stripe). La facture est disponible dans l'espace parent."],
      ['Sur iPhone et iPad', "Dans l'application, par achat intégré Apple. Le prix est celui affiché par l'App Store pour votre pays ; il peut différer légèrement du prix web (arrondi d'Apple, autre devise). Gestion et remboursement passent par votre compte Apple."],
      ['Sur Android', "L'application Android ne vend rien : abonnez-vous sur le web, l'abonnement est utilisable aussitôt dans l'application."],
    ],
    ou_note: "Un seul abonnement par famille, valable sur le web et dans les applications, quel que soit le canal choisi.",
    regles_t: 'Sans engagement',
    regles: ["Abonnement mensuel, résiliable à tout moment depuis l'espace parent, sans frais.", "Droit de rétractation de 14 jours : pour un abonnement pris sur le web, remboursement intégral.", "La TVA comprise est celle de votre pays de l'Union européenne ; elle figure sur la facture."],
    legal: 'Conditions générales de vente', legal_note: 'Seules les conditions générales de vente font foi.',
    accueil: 'Accueil',
  },
  en: {
    prix: (p) => `€${p}`,
    titre: 'Pricing — iaai safe Famille',
    description: 'iaai safe Famille pricing: 14-day free trial with no card, then €9.99 a month for 1 parent and 1 child. Options at €2.99 a month. No commitment.',
    h1: 'iaai safe Famille pricing',
    chapeau: 'A conversational AI for children aged 8 to 16, in a protected setting. Parents set the sessions and receive the important signals, without ever reading the conversations.',
    essai_t: '14-day free trial',
    essai: ['No bank card required.', "The trial never turns into a paid subscription on its own: when it ends, the child's access to the assistant stops until you subscribe.", 'You are notified by email 3 days before it ends, then on the day itself.', 'One trial per email address.'],
    bouton: 'Start the free trial',
    grille_t: 'Subscription and options',
    grille_note: 'Prices include VAT, per month, no commitment. The same price in every country of the European Union.',
    cols: ['Plan', 'Content', 'Price'],
    lignes: [
      ['Basic subscription', '1 parent and 1 child; up to 3 devices for the child (phone, tablet, computer); 120 messages a day for the child', '9.99', ' a month'],
      ['Extra child or parent', '1 more child (up to 3 devices) or a second parent; up to 6 extra, i.e. 8 people per family', '2.99', ' a month each'],
      ['200 messages a day', '200 messages a day instead of 120, for one child (all their devices)', '2.99', ' a month per child'],
    ],
    exemple: (a, b) => `Example: 1 parent and 2 children = ${a} a month. With the 200-message option for the eldest = ${b} a month.`,
    ou_t: 'Where to subscribe',
    ou: [
      ['On the web', 'From the parent area of the web application, by bank card (secure payment by Stripe). The invoice is available in the parent area.'],
      ['On iPhone and iPad', 'In the app, through Apple in-app purchase. The price is the one shown by the App Store for your country; it may differ slightly from the web price (Apple rounding, other currency). Management and refunds go through your Apple account.'],
      ['On Android', 'The Android app sells nothing: subscribe on the web, and the subscription can be used in the app straight away.'],
    ],
    ou_note: 'One subscription per family, valid on the web and in the apps, whichever channel you choose.',
    regles_t: 'No commitment',
    regles: ['Monthly subscription, which you can cancel at any time from the parent area, free of charge.', '14-day right of withdrawal: for a subscription taken on the web, full refund.', 'The VAT included is that of your European Union country; it appears on the invoice.'],
    legal: 'General Terms of Sale', legal_note: 'Only the General Terms of Sale are binding.',
    accueil: 'Home',
  },
  de: {
    prix: (p) => `${p.replace('.', ',')} €`,
    titre: 'Preise — iaai safe Famille',
    description: 'Preise von iaai safe Famille: 14 Tage kostenlos testen ohne Karte, danach 9,99 € im Monat für 1 Elternteil und 1 Kind. Optionen zu 2,99 € im Monat. Ohne Bindung.',
    h1: 'Preise von iaai safe Famille',
    chapeau: 'Eine Gesprächs-KI für Kinder von 8 bis 16 Jahren in einem geschützten Rahmen. Eltern legen die Nutzungszeiten fest und erhalten die wichtigen Signale, ohne jemals die Gespräche zu lesen.',
    essai_t: '14 Tage kostenlos testen',
    essai: ['Keine Bankkarte nötig.', 'Der Test wird nie von selbst zu einem kostenpflichtigen Abonnement: Danach endet der Zugang des Kindes zum Assistenten, bis Sie ein Abonnement abschließen.', 'Sie werden 3 Tage vor dem Ende per E-Mail benachrichtigt, dann am letzten Tag.', 'Ein Test pro E-Mail-Adresse.'],
    bouton: 'Kostenlos testen',
    grille_t: 'Abonnement und Optionen',
    grille_note: 'Preise inklusive MwSt., pro Monat, ohne Bindung. Derselbe Preis in allen Ländern der Europäischen Union.',
    cols: ['Angebot', 'Inhalt', 'Preis'],
    lignes: [
      ['Basisabonnement', '1 Elternteil und 1 Kind; bis zu 3 Geräte für das Kind (Telefon, Tablet, Computer); 120 Nachrichten pro Tag für das Kind', '9.99', ' im Monat'],
      ['Weiteres Kind oder Elternteil', '1 weiteres Kind (bis zu 3 Geräte) oder ein zweites Elternteil; bis zu 6 zusätzlich, also 8 Personen pro Familie', '2.99', ' im Monat je Person'],
      ['200 Nachrichten pro Tag', '200 statt 120 Nachrichten pro Tag für ein Kind (alle seine Geräte)', '2.99', ' im Monat pro Kind'],
    ],
    exemple: (a, b) => `Beispiel: 1 Elternteil und 2 Kinder = ${a} im Monat. Mit der Option 200 Nachrichten für das ältere Kind = ${b} im Monat.`,
    ou_t: 'Wo Sie abonnieren',
    ou: [
      ['Im Web', 'Im Elternbereich der Web-App, per Bankkarte (sichere Zahlung über Stripe). Die Rechnung steht im Elternbereich bereit.'],
      ['Auf iPhone und iPad', 'In der App, per In-App-Kauf bei Apple. Es gilt der Preis, den der App Store für Ihr Land anzeigt; er kann leicht vom Webpreis abweichen (Rundung durch Apple, andere Währung). Verwaltung und Erstattung laufen über Ihr Apple-Konto.'],
      ['Auf Android', 'Die Android-App verkauft nichts: Schließen Sie das Abonnement im Web ab, es ist sofort in der App nutzbar.'],
    ],
    ou_note: 'Ein Abonnement pro Familie, gültig im Web und in den Apps, egal über welchen Weg es abgeschlossen wurde.',
    regles_t: 'Ohne Bindung',
    regles: ['Monatsabonnement, jederzeit kostenlos im Elternbereich kündbar.', '14 Tage Widerrufsrecht: Bei einem im Web abgeschlossenen Abonnement volle Erstattung.', 'Die enthaltene MwSt. ist die Ihres Landes in der Europäischen Union; sie steht auf der Rechnung.'],
    legal: 'Allgemeine Verkaufsbedingungen', legal_note: 'Maßgeblich sind allein die Allgemeinen Verkaufsbedingungen.',
    accueil: 'Startseite',
  },
  es: {
    prix: (p) => `${p.replace('.', ',')} €`,
    titre: 'Precios — iaai safe Famille',
    description: 'Precios de iaai safe Famille: 14 días de prueba gratis sin tarjeta, luego 9,99 € al mes para 1 padre o madre y 1 hijo. Opciones a 2,99 € al mes. Sin permanencia.',
    h1: 'Precios de iaai safe Famille',
    chapeau: 'Una IA conversacional para niños de 8 a 16 años, en un entorno protegido. Los padres ajustan las sesiones y reciben las señales importantes, sin leer nunca las conversaciones.',
    essai_t: '14 días de prueba gratis',
    essai: ['No se pide tarjeta bancaria.', 'La prueba nunca se convierte sola en una suscripción de pago: al terminar, el acceso del niño al asistente se detiene hasta que usted se suscriba.', 'Se le avisa por correo electrónico 3 días antes del final y el mismo día.', 'Una sola prueba por dirección de correo electrónico.'],
    bouton: 'Empezar la prueba gratis',
    grille_t: 'Suscripción y opciones',
    grille_note: 'Precios con IVA incluido, al mes, sin permanencia. El mismo precio en todos los países de la Unión Europea.',
    cols: ['Fórmula', 'Contenido', 'Precio'],
    lignes: [
      ['Suscripción básica', '1 padre o madre y 1 hijo; hasta 3 dispositivos para el hijo (teléfono, tableta, ordenador); 120 mensajes al día para el hijo', '9.99', ' al mes'],
      ['Hijo o padre adicional', '1 hijo más (hasta 3 dispositivos) o un segundo padre o madre; hasta 6 adicionales, es decir 8 personas por familia', '2.99', ' al mes cada uno'],
      ['200 mensajes al día', '200 mensajes al día en lugar de 120, para un hijo (todos sus dispositivos)', '2.99', ' al mes por hijo'],
    ],
    exemple: (a, b) => `Ejemplo: 1 padre o madre y 2 hijos = ${a} al mes. Con la opción de 200 mensajes para el mayor = ${b} al mes.`,
    ou_t: 'Dónde suscribirse',
    ou: [
      ['En la web', 'Desde el espacio de padres de la aplicación web, con tarjeta bancaria (pago seguro con Stripe). La factura está disponible en el espacio de padres.'],
      ['En iPhone y iPad', 'En la aplicación, mediante compra integrada de Apple. El precio es el que muestra el App Store para su país; puede diferir ligeramente del precio web (redondeo de Apple, otra moneda). La gestión y los reembolsos se hacen desde su cuenta de Apple.'],
      ['En Android', 'La aplicación Android no vende nada: suscríbase en la web y la suscripción se podrá usar enseguida en la aplicación.'],
    ],
    ou_note: 'Una sola suscripción por familia, válida en la web y en las aplicaciones, sea cual sea el canal elegido.',
    regles_t: 'Sin permanencia',
    regles: ['Suscripción mensual, que puede cancelar en cualquier momento desde el espacio de padres, sin coste.', 'Derecho de desistimiento de 14 días: para una suscripción contratada en la web, reembolso íntegro.', 'El IVA incluido es el de su país de la Unión Europea; figura en la factura.'],
    legal: 'Condiciones generales de venta', legal_note: 'Solo las condiciones generales de venta son vinculantes.',
    accueil: 'Inicio',
  },
  it: {
    prix: (p) => `${p.replace('.', ',')} €`,
    titre: 'Prezzi — iaai safe Famille',
    description: 'Prezzi di iaai safe Famille: 14 giorni di prova gratuita senza carta, poi 9,99 € al mese per 1 genitore e 1 figlio. Opzioni a 2,99 € al mese. Senza vincoli.',
    h1: 'Prezzi di iaai safe Famille',
    chapeau: "Un'IA conversazionale per i ragazzi dagli 8 ai 16 anni, in un ambiente protetto. I genitori regolano le sessioni e ricevono i segnali importanti, senza mai leggere le conversazioni.",
    essai_t: '14 giorni di prova gratuita',
    essai: ['Nessuna carta di pagamento richiesta.', "La prova non diventa mai da sola un abbonamento a pagamento: alla fine, l'accesso del figlio all'assistente si interrompe finché non vi abbonate.", "Ricevete un'e-mail 3 giorni prima della fine e il giorno stesso.", 'Una sola prova per indirizzo e-mail.'],
    bouton: 'Inizia la prova gratuita',
    grille_t: 'Abbonamento e opzioni',
    grille_note: "Prezzi IVA inclusa, al mese, senza vincoli. Lo stesso prezzo in tutti i paesi dell'Unione europea.",
    cols: ['Formula', 'Contenuto', 'Prezzo'],
    lignes: [
      ['Abbonamento base', '1 genitore e 1 figlio; fino a 3 dispositivi per il figlio (telefono, tablet, computer); 120 messaggi al giorno per il figlio', '9.99', ' al mese'],
      ['Figlio o genitore in più', '1 figlio in più (fino a 3 dispositivi) o un secondo genitore; fino a 6 in più, cioè 8 persone per famiglia', '2.99', ' al mese ciascuno'],
      ['200 messaggi al giorno', '200 messaggi al giorno invece di 120, per un figlio (tutti i suoi dispositivi)', '2.99', ' al mese per figlio'],
    ],
    exemple: (a, b) => `Esempio: 1 genitore e 2 figli = ${a} al mese. Con l'opzione 200 messaggi per il maggiore = ${b} al mese.`,
    ou_t: 'Dove abbonarsi',
    ou: [
      ['Sul web', "Dall'area genitori dell'applicazione web, con carta di pagamento (pagamento sicuro tramite Stripe). La fattura è disponibile nell'area genitori."],
      ['Su iPhone e iPad', "Nell'app, con acquisto in-app di Apple. Il prezzo è quello mostrato dall'App Store per il vostro paese; può differire leggermente dal prezzo web (arrotondamento di Apple, altra valuta). Gestione e rimborsi passano dal vostro account Apple."],
      ['Su Android', "L'app Android non vende nulla: abbonatevi sul web, l'abbonamento è subito utilizzabile nell'app."],
    ],
    ou_note: 'Un solo abbonamento per famiglia, valido sul web e nelle app, qualunque sia il canale scelto.',
    regles_t: 'Senza vincoli',
    regles: ["Abbonamento mensile, disdicibile in qualsiasi momento dall'area genitori, senza costi.", 'Diritto di recesso di 14 giorni: per un abbonamento sottoscritto sul web, rimborso integrale.', "L'IVA inclusa è quella del vostro paese dell'Unione europea; figura in fattura."],
    legal: 'Condizioni generali di vendita', legal_note: 'Fanno fede solo le condizioni generali di vendita.',
    accueil: 'Home',
  },
  nl: {
    prix: (p) => `€ ${p.replace('.', ',')}`,
    titre: 'Prijzen — iaai safe Famille',
    description: 'Prijzen van iaai safe Famille: 14 dagen gratis proberen zonder kaart, daarna € 9,99 per maand voor 1 ouder en 1 kind. Opties voor € 2,99 per maand. Zonder verplichting.',
    h1: 'Prijzen van iaai safe Famille',
    chapeau: 'Een conversationele AI voor kinderen van 8 tot 16 jaar, in een beschermde omgeving. Ouders stellen de sessies in en krijgen de belangrijke signalen, zonder ooit de gesprekken te lezen.',
    essai_t: '14 dagen gratis proberen',
    essai: ['Geen bankkaart nodig.', 'De proefperiode wordt nooit vanzelf een betaald abonnement: daarna stopt de toegang van het kind tot de assistent tot u een abonnement neemt.', 'U krijgt 3 dagen voor het einde een e-mail, en op de laatste dag.', 'Eén proefperiode per e-mailadres.'],
    bouton: 'Gratis proberen',
    grille_t: 'Abonnement en opties',
    grille_note: 'Prijzen inclusief btw, per maand, zonder verplichting. Dezelfde prijs in alle landen van de Europese Unie.',
    cols: ['Formule', 'Inhoud', 'Prijs'],
    lignes: [
      ['Basisabonnement', '1 ouder en 1 kind; tot 3 apparaten voor het kind (telefoon, tablet, computer); 120 berichten per dag voor het kind', '9.99', ' per maand'],
      ['Extra kind of ouder', '1 kind extra (tot 3 apparaten) of een tweede ouder; tot 6 extra, dus 8 personen per gezin', '2.99', ' per maand per persoon'],
      ['200 berichten per dag', '200 berichten per dag in plaats van 120, voor één kind (al zijn apparaten)', '2.99', ' per maand per kind'],
    ],
    exemple: (a, b) => `Voorbeeld: 1 ouder en 2 kinderen = ${a} per maand. Met de optie 200 berichten voor het oudste kind = ${b} per maand.`,
    ou_t: 'Waar u een abonnement neemt',
    ou: [
      ['Op het web', 'In de ouderomgeving van de webapp, met een bankkaart (veilige betaling via Stripe). De factuur staat in de ouderomgeving.'],
      ['Op iPhone en iPad', 'In de app, via een in-app-aankoop bij Apple. De prijs is die de App Store voor uw land toont; die kan iets afwijken van de webprijs (afronding door Apple, andere valuta). Beheer en terugbetaling verlopen via uw Apple-account.'],
      ['Op Android', 'De Android-app verkoopt niets: neem een abonnement op het web, het is meteen te gebruiken in de app.'],
    ],
    ou_note: 'Eén abonnement per gezin, geldig op het web en in de apps, via welk kanaal ook afgesloten.',
    regles_t: 'Zonder verplichting',
    regles: ['Maandabonnement, op elk moment kosteloos op te zeggen in de ouderomgeving.', 'Herroepingsrecht van 14 dagen: voor een abonnement dat op het web is afgesloten, volledige terugbetaling.', 'De inbegrepen btw is die van uw land in de Europese Unie; die staat op de factuur.'],
    legal: 'Algemene verkoopvoorwaarden', legal_note: 'Alleen de algemene verkoopvoorwaarden zijn bindend.',
    accueil: 'Home',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function page(l, fichier) {
  const t = T[l];
  const autres = Object.keys(NOMS).map((x) => (x === l ? `<strong lang="${x}">${NOMS[x]}</strong>`
    : `<a href="${x}.html" lang="${x}" hreflang="${x}">${NOMS[x]}</a>`)).join(' · ');
  const lignes = t.lignes.map(([nom, contenu, p, suffixe]) =>
    `<tr><td><strong>${esc(nom)}</strong></td><td>${esc(contenu)}</td><td class="montant">${esc(t.prix(p))}<span>${esc(suffixe)}</span></td></tr>`).join('\n');
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' https://stats.taomillesimes.com; script-src 'self' https://stats.taomillesimes.com; connect-src https://stats.taomillesimes.com; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${esc(t.titre)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="stylesheet" href="../style.css">
<script src="../stats.js" defer></script>
<link rel="icon" href="../logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="canonical" href="https://iaaisafe.com/tarifs/${l}.html">
${Object.keys(NOMS).map((x) => `<link rel="alternate" hreflang="${x}" href="https://iaaisafe.com/tarifs/${x}.html">`).join('\n')}
</head>
<body>
<header class="haut">
  <div class="cadre barre">
    <a class="marque" href="../"><img src="../logo.svg" alt="" width="40" height="40"><span>iaai&nbsp;safe</span></a>
    <nav aria-label="Langue">${autres}</nav>
  </div>
</header>
<main class="tarifs">
  <section class="cadre accroche">
    <h1>${esc(t.h1)}</h1>
    <p class="chapeau">${esc(t.chapeau)}</p>
  </section>

  <section class="cadre">
    <div class="encart-essai">
      <h2>${esc(t.essai_t)}</h2>
      <ul class="liste oui">${t.essai.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <div class="boutons"><a class="bouton principal" href="${INSCRIPTION}">${esc(t.bouton)}</a></div>
    </div>
  </section>

  <section class="cadre">
    <h2>${esc(t.grille_t)}</h2>
    <p class="petit">${esc(t.grille_note)}</p>
    <div class="tableau"><table>
<thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
<tbody>
${lignes}
</tbody></table></div>
    <p class="petit">${esc(t.exemple(t.prix('12.98'), t.prix('15.97')))}</p>
  </section>

  <section class="cadre">
    <h2>${esc(t.ou_t)}</h2>
    <div class="grille trois">
${t.ou.map(([h, p]) => `      <article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('\n')}
    </div>
    <p class="petit">${esc(t.ou_note)}</p>
  </section>

  <section class="cadre">
    <h2>${esc(t.regles_t)}</h2>
    <ul class="liste oui">${t.regles.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  </section>
</main>
<footer class="bas">
  <div class="cadre">
    <p><a href="../">${esc(t.accueil)}</a> · <a href="../legal/${l}/cgv.html">${esc(t.legal)}</a></p>
    <p>${esc(t.legal_note)} iaai safe Famille — Snouki.fr SAS.</p>
  </div>
</footer>
</body>
</html>
`;
}

fs.mkdirSync(SORTIE, { recursive: true });
for (const l of Object.keys(NOMS)) fs.writeFileSync(path.join(SORTIE, `${l}.html`), page(l));
fs.writeFileSync(path.join(SORTIE, 'index.html'), page('fr'));
console.log(`${Object.keys(NOMS).length + 1} pages écrites dans site/tarifs/`);
