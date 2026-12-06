#!/usr/bin/env node
/**
 * Page publique « Famille » : présentation de l'application iaai safe Famille, en 6 langues :
 * site/famille/<langue>.html, et site/famille/index.html (copie de la page française, pour iaaisafe.com/famille/).
 * Source des engagements : CGU v1.0 (articles 4 à 6) et CGV (essai, prix). Une évolution se fait d'abord dans ces
 * documents (6 langues), puis ici, puis : node outils/page-famille.js
 *
 * Jour de la publication des applications : renseigner APP_STORE (adresse apps.apple.com/app/id…) et passer
 * GOOGLE_PLAY_PUBLIE à true, puis relancer le script. Tant que ce n'est pas fait, le badge est affiché sans lien,
 * avec la mention « Bientôt disponible » : il ne mène jamais à une fiche introuvable.
 * Badges : fichiers officiels d'Apple (toolbox.marketingtools.apple.com) et de Google (play.google.com/…/badges),
 * copiés tels quels dans site/badges/.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { LANGUES, APPLI_WEB, entete, choixLangue, esc } = require('./navigation');
const { tete, famille } = require('./metadonnees');

const APP_STORE = null;                 // ex. 'https://apps.apple.com/app/id1234567890'
const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=fr.snouki.iaaisafe.famille';
const GOOGLE_PLAY_PUBLIE = false;
const INSCRIPTION = 'https://iaaisafe.com/app/inscription';
const SORTIE = path.join(__dirname, '..', 'site', 'famille');

// Images d'ambiance (5 décembre 2026) : scènes de famille générées, sans personne réelle, dans site/images/famille/.
// Grande image sous l'accroche, puis une image par carte (enfant, parents, danger). Textes et descriptions en 6 langues.
const PHOTOS = {
  fr: { t: "Dépendance, isolement, bascule : protégez vos enfants face à l'IA", p: "Une IA répond à tout, à toute heure, sans jamais se lasser. Pour un enfant, elle peut devenir le confident qui remplace les amis et les parents : il s'y attache, se replie sur lui-même, et peut basculer sans que personne ne le voie. L'interdire ne suffit pas : vos enfants grandiront avec elle. Mais vous pouvez les accompagner. iaai safe Famille limite la durée des séances, rappelle à l'enfant qu'il parle à une machine, le pousse à réfléchir par lui-même et vous prévient dès qu'un signal mérite votre attention. Et vous n'êtes pas seuls : chaque signal arrive avec des conseils pour en parler avec lui.", n: "Nous sommes parents, nous aussi. Nous l'avons conçu pour accompagner nos enfants, pas pour les surveiller.",
    alt: 'Une mère et un père assis sur un canapé, tout près de leur fille qui utilise une tablette',
    cartes: ['Un garçon sourit en lisant sur une tablette à la table de la cuisine', 'Une mère sourit en regardant son téléphone pendant que ses enfants rient en arrière-plan', 'Un père serre sa fille dans ses bras pour la rassurer'] },
  en: { t: "Dependence, isolation, drifting: protect your children from AI", p: "An AI answers everything, at any hour, and never gets tired. For a child, it can become the confidant that replaces friends and parents: they get attached, withdraw into themselves, and can drift without anyone noticing. Banning it is not enough: your children will grow up with it. But you can guide them. iaai safe Famille limits session time, reminds your child that they are talking to a machine, encourages them to think for themselves and tells you as soon as a signal deserves your attention. And you are not alone: each signal comes with advice on how to talk about it with your child.", n: "We are parents too. We built it to guide our children, not to spy on them.",
    alt: 'A mother and a father sitting on a sofa, close to their daughter who is using a tablet',
    cartes: ['A boy smiles as he reads on a tablet at the kitchen table', 'A mother smiles at her phone while her children laugh in the background', 'A father hugs his daughter to reassure her'] },
  de: { t: "Abhängigkeit, Isolation, Abdriften: Schützen Sie Ihre Kinder vor den Risiken der KI", p: "Eine KI beantwortet alles, zu jeder Stunde, ohne je müde zu werden. Für ein Kind kann sie zur Vertrauten werden, die Freunde und Eltern ersetzt: Es bindet sich an sie, zieht sich zurück und kann abdriften, ohne dass es jemand bemerkt. Ein Verbot reicht nicht: Ihre Kinder werden mit ihr aufwachsen. Aber Sie können sie begleiten. iaai safe Famille begrenzt die Dauer der Sitzungen, erinnert das Kind daran, dass es mit einer Maschine spricht, regt es zum eigenen Nachdenken an und informiert Sie, sobald ein Signal Ihre Aufmerksamkeit verdient. Und Sie sind nicht allein: Zu jedem Signal erhalten Sie Hinweise, wie Sie mit Ihrem Kind darüber sprechen können.", n: "Wir sind selbst Eltern. Wir haben es entwickelt, um unsere Kinder zu begleiten, nicht um sie zu überwachen.",
    alt: 'Eine Mutter und ein Vater sitzen auf einem Sofa, ganz nah bei ihrer Tochter, die ein Tablet benutzt',
    cartes: ['Ein Junge lächelt, während er am Küchentisch auf einem Tablet liest', 'Eine Mutter lächelt beim Blick auf ihr Telefon, während ihre Kinder im Hintergrund lachen', 'Ein Vater nimmt seine Tochter tröstend in die Arme'] },
  es: { t: "Dependencia, aislamiento, deriva: proteja a sus hijos frente a la IA", p: "Una IA responde a todo, a cualquier hora, sin cansarse nunca. Para un niño, puede convertirse en el confidente que sustituye a los amigos y a los padres: se apega a ella, se encierra en sí mismo y puede ir a la deriva sin que nadie lo vea. Prohibirla no basta: sus hijos crecerán con ella. Pero usted puede acompañarlos. iaai safe Famille limita la duración de las sesiones, recuerda al niño que habla con una máquina, le anima a pensar por sí mismo y le avisa en cuanto una señal merece su atención. Y no está solo: cada señal llega con consejos para hablarlo con su hijo.", n: "Nosotros también somos padres. Lo hemos creado para acompañar a nuestros hijos, no para vigilarlos.",
    alt: 'Una madre y un padre sentados en un sofá, muy cerca de su hija, que usa una tableta',
    cartes: ['Un niño sonríe mientras lee en una tableta en la mesa de la cocina', 'Una madre sonríe al mirar su teléfono mientras sus hijos ríen al fondo', 'Un padre abraza a su hija para tranquilizarla'] },
  it: { t: "Dipendenza, isolamento, deriva: proteggete i vostri figli di fronte all'IA", p: "Un'IA risponde a tutto, a qualsiasi ora, senza mai stancarsi. Per un bambino può diventare il confidente che sostituisce amici e genitori: ci si affeziona, si chiude in se stesso e può scivolare alla deriva senza che nessuno se ne accorga. Vietarla non basta: i vostri figli cresceranno con lei. Ma potete accompagnarli. iaai safe Famille limita la durata delle sessioni, ricorda al bambino che sta parlando con una macchina, lo spinge a ragionare da solo e vi avvisa appena un segnale merita la vostra attenzione. E non siete soli: ogni segnale arriva con consigli per parlarne con vostro figlio.", n: "Anche noi siamo genitori. L'abbiamo creato per accompagnare i nostri figli, non per sorvegliarli.",
    alt: 'Una madre e un padre seduti sul divano, vicinissimi alla figlia che usa un tablet',
    cartes: ['Un ragazzo sorride mentre legge su un tablet al tavolo della cucina', 'Una madre sorride guardando il telefono mentre i figli ridono sullo sfondo', 'Un padre abbraccia la figlia per rassicurarla'] },
  nl: { t: "Afhankelijkheid, isolement, ontsporing: bescherm je kinderen tegen de risico's van AI", p: "Een AI beantwoordt alles, op elk uur, zonder ooit moe te worden. Voor een kind kan ze de vertrouweling worden die vrienden en ouders vervangt: het hecht zich eraan, sluit zich af en kan ontsporen zonder dat iemand het ziet. Verbieden is niet genoeg: je kinderen groeien ermee op. Maar je kunt ze begeleiden. iaai safe Famille beperkt de duur van de sessies, herinnert het kind eraan dat het met een machine praat, zet het aan om zelf na te denken en waarschuwt je zodra een signaal je aandacht verdient. En je staat er niet alleen voor: bij elk signaal krijg je tips om erover te praten met je kind.", n: "Wij zijn zelf ook ouders. We hebben het gemaakt om onze kinderen te begeleiden, niet om ze te bespioneren.",
    alt: 'Een moeder en een vader zitten op een bank, vlak bij hun dochter die een tablet gebruikt',
    cartes: ['Een jongen glimlacht terwijl hij aan de keukentafel op een tablet leest', 'Een moeder glimlacht naar haar telefoon terwijl haar kinderen op de achtergrond lachen', 'Een vader omhelst zijn dochter om haar gerust te stellen'] },
};
const IMAGES_CARTES = ['enfant', 'parents', 'aide'];

const T = {
  fr: {
    m_aria: "Exemple de séance dans l'application, et carte reçue par le parent",
    m_statut: 'Séance · 18 min',
    m_q1: 'Pourquoi la Lune change de forme ?',
    m_r1: 'Bonne question ! Je suis une IA, donc une machine. Avant de répondre : que voyez-vous quand la Lune est pleine ?',
    m_q2: 'Elle est toute ronde',
    m_r2: "Exactement. Et d'où vient sa lumière, d'après vous ?",
    m_reste: 'Il reste 12 minutes dans la séance',
    m_fin: 'Séance terminée',
    m_fin_d: "Léa · 25 minutes · aucun point d'attention",
    m_ex: 'Exemple',
    titre: 'iaai safe Famille — une IA pour les 8-16 ans, dans un cadre protégé',
    description: "iaai safe Famille : une IA conversationnelle pour les enfants de 8 à 16 ans. Les parents règlent les séances et reçoivent les signaux importants, sans lire les conversations. iPhone, Android et web.",
    h1: 'iaai safe Famille',
    chapeau: "Une IA conversationnelle pour les enfants de 8 à 16 ans, dans un cadre protégé. Les parents règlent les séances et reçoivent les signaux importants, <strong>sans jamais lire les conversations</strong>.",
    as: "Télécharger dans l'App Store", gp: 'Disponible sur Google Play', bientot: 'Bientôt disponible',
    attente: "Les applications iPhone, iPad et Android arrivent très bientôt. En attendant, tout fonctionne déjà dans l'appli web, sur téléphone, tablette et ordinateur.",
    essai: "Commencer l'essai gratuit", web: "Ouvrir l'appli web", tarifs: 'Voir les tarifs',
    offre: "14 jours d'essai gratuit, sans carte bancaire · puis 9,99 € par mois · sans engagement",
    etapes_t: 'Trois étapes',
    etapes: [
      "<strong>Le parent crée son compte</strong>, dans l'appli web ou l'application, avec son adresse e-mail ou par Google, Apple ou LinkedIn. L'enfant n'a pas de compte.",
      "<strong>Il relie l'appareil de l'enfant</strong> (téléphone, tablette ou ordinateur) avec un code de 8 caractères, puis approuve depuis son espace. À partir de 15 ans, l'adolescent donne aussi son propre accord.",
      "<strong>L'enfant converse avec l'IA</strong> ; le parent règle la durée des séances et les heures calmes, et reçoit les alertes.",
    ],
    cartes: [
      ["Pour l'enfant", "Une IA qui rappelle qu'elle est une machine, le vouvoie et le laisse chercher d'abord par lui-même."],
      ['Pour les parents', "Des alertes et des conseils à partir des signaux repérés, sans accès aux conversations. Seule exception : en cas de danger grave, la phrase qui a déclenché l'alerte."],
      ['En cas de danger', "L'application oriente l'enfant vers les numéros d'aide de son pays, par exemple le 112, le 119 ou le 3114 en France."],
    ],
    oui_t: 'Ce que fait iaai safe Famille',
    oui: ["Il encadre chaque réponse par des règles de ton.", "Il s'appuie, dans les situations sensibles, sur des fiches de réponse validées par des professionnels.", "Il fonctionne sur 3 appareils par enfant : téléphone, tablette, ordinateur.", "Il héberge ses données en France (Scaleway, Paris)."],
    non_t: 'Ce qu\'il ne fait jamais',
    non: ["Conserver les conversations : l'historique est effacé de l'appareil à la fin de chaque séance.", "Montrer les conversations aux parents.", "Transmettre à l'IA le nom ou l'adresse e-mail de l'enfant ou du parent.", "Servir à entraîner des modèles d'IA."],
    bas_note: "iaai safe Famille — Snouki.fr SAS. Les règles de protection sont en cours de validation avec les pouvoirs publics.",
    liens: ['Tarifs', "Conditions d'utilisation", 'Conditions de vente', 'Confidentialité', 'Mentions légales'],
  },
  en: {
    m_aria: 'Example of a session in the app, and the card the parent receives',
    m_statut: 'Session · 18 min',
    m_q1: 'Why does the Moon change shape?',
    m_r1: 'Good question! I am an AI, so a machine. Before I answer: what do you see when the Moon is full?',
    m_q2: "It's completely round",
    m_r2: 'Exactly. And where does its light come from, do you think?',
    m_reste: '12 minutes left in this session',
    m_fin: 'Session ended',
    m_fin_d: 'Léa · 25 minutes · no point of attention',
    m_ex: 'Example',
    titre: 'iaai safe Famille — an AI for 8 to 16 year olds, in a protected setting',
    description: 'iaai safe Famille: a conversational AI for children aged 8 to 16. Parents set the sessions and receive the important signals, without reading the conversations. iPhone, Android and web.',
    h1: 'iaai safe Famille',
    chapeau: 'A conversational AI for children aged 8 to 16, in a protected setting. Parents set the sessions and receive the important signals, <strong>without ever reading the conversations</strong>.',
    as: 'Download on the App Store', gp: 'Get it on Google Play', bientot: 'Coming soon',
    attente: 'The iPhone, iPad and Android apps are coming very soon. In the meantime, everything already works in the web app, on phone, tablet and computer.',
    essai: 'Start the free trial', web: 'Open the web app', tarifs: 'See pricing',
    offre: '14-day free trial, no bank card · then €9.99 a month · no commitment',
    etapes_t: 'Three steps',
    etapes: [
      '<strong>The parent creates an account</strong>, in the web app or the app, with an email address or with Google, Apple or LinkedIn. The child has no account.',
      "<strong>The parent links the child's device</strong> (phone, tablet or computer) with an 8-character code, then approves it from the parent area. From age 15, the teenager also gives their own consent.",
      '<strong>The child talks with the AI</strong>; the parent sets the session length and quiet hours, and receives the alerts.',
    ],
    cartes: [
      ['For the child', 'An AI that reminds them it is a machine, speaks to them politely and lets them look for the answer by themselves first.'],
      ['For parents', 'Alerts and advice based on the signals detected, with no access to the conversations. Only exception: in case of serious danger, the sentence that triggered the alert.'],
      ['In case of danger', "The app directs the child to the helplines of their country, for example 112, 119 or 3114 in France."],
    ],
    oui_t: 'What iaai safe Famille does',
    oui: ['It frames every answer with rules of tone.', 'In sensitive situations, it relies on response sheets validated by professionals.', 'It works on 3 devices per child: phone, tablet, computer.', 'It hosts its data in France (Scaleway, Paris).'],
    non_t: 'What it never does',
    non: ['Keep the conversations: the history is erased from the device at the end of each session.', 'Show the conversations to parents.', "Send the child's or parent's name or email address to the AI.", 'Be used to train AI models.'],
    bas_note: 'iaai safe Famille — Snouki.fr SAS. The protection rules are being validated with the public authorities.',
    liens: ['Pricing', 'Terms of use', 'Terms of sale', 'Privacy', 'Legal notice'],
  },
  de: {
    m_aria: 'Beispiel einer Sitzung in der App und der Karte, die die Eltern erhalten',
    m_statut: 'Sitzung · 18 Min.',
    m_q1: 'Warum ändert der Mond seine Form?',
    m_r1: 'Gute Frage! Ich bin eine KI, also eine Maschine. Bevor ich antworte: Was sehen Sie, wenn Vollmond ist?',
    m_q2: 'Er ist ganz rund',
    m_r2: 'Genau. Und woher kommt sein Licht, was meinen Sie?',
    m_reste: 'Noch 12 Minuten in dieser Sitzung',
    m_fin: 'Sitzung beendet',
    m_fin_d: 'Léa · 25 Minuten · kein Hinweis',
    m_ex: 'Beispiel',
    titre: 'iaai safe Famille — eine KI für 8- bis 16-Jährige, in einem geschützten Rahmen',
    description: 'iaai safe Famille: eine Gesprächs-KI für Kinder von 8 bis 16 Jahren. Eltern legen die Nutzungszeiten fest und erhalten die wichtigen Signale, ohne die Gespräche zu lesen. iPhone, Android und Web.',
    h1: 'iaai safe Famille',
    chapeau: 'Eine Gesprächs-KI für Kinder von 8 bis 16 Jahren in einem geschützten Rahmen. Eltern legen die Nutzungszeiten fest und erhalten die wichtigen Signale, <strong>ohne jemals die Gespräche zu lesen</strong>.',
    as: 'Laden im App Store', gp: 'Jetzt bei Google Play', bientot: 'Demnächst verfügbar',
    attente: 'Die Apps für iPhone, iPad und Android kommen in Kürze. Bis dahin funktioniert alles bereits in der Web-App, auf Telefon, Tablet und Computer.',
    essai: 'Kostenlos testen', web: 'Web-App öffnen', tarifs: 'Preise ansehen',
    offre: '14 Tage kostenlos testen, ohne Bankkarte · danach 9,99 € im Monat · ohne Bindung',
    etapes_t: 'Drei Schritte',
    etapes: [
      '<strong>Ein Elternteil legt ein Konto an</strong>, in der Web-App oder der App, mit E-Mail-Adresse oder über Google, Apple oder LinkedIn. Das Kind hat kein Konto.',
      '<strong>Es verbindet das Gerät des Kindes</strong> (Telefon, Tablet oder Computer) mit einem 8-stelligen Code und bestätigt es im Elternbereich. Ab 15 Jahren gibt der oder die Jugendliche auch selbst die Zustimmung.',
      '<strong>Das Kind spricht mit der KI</strong>; die Eltern legen Sitzungsdauer und Ruhezeiten fest und erhalten die Hinweise.',
    ],
    cartes: [
      ['Für das Kind', 'Eine KI, die daran erinnert, dass sie eine Maschine ist, das Kind höflich anspricht und es zuerst selbst nach der Antwort suchen lässt.'],
      ['Für die Eltern', 'Hinweise und Ratschläge auf Grundlage der erkannten Signale, ohne Zugang zu den Gesprächen. Einzige Ausnahme: bei ernster Gefahr der Satz, der den Hinweis ausgelöst hat.'],
      ['Bei Gefahr', 'Die App verweist das Kind an die Hilfenummern seines Landes, zum Beispiel 112, 119 oder 3114 in Frankreich.'],
    ],
    oui_t: 'Was iaai safe Famille tut',
    oui: ['Jede Antwort folgt festen Regeln für den Ton.', 'In heiklen Situationen stützt es sich auf Antwortbögen, die von Fachleuten geprüft wurden.', 'Es funktioniert auf 3 Geräten pro Kind: Telefon, Tablet, Computer.', 'Die Daten liegen in Frankreich (Scaleway, Paris).'],
    non_t: 'Was es niemals tut',
    non: ['Gespräche speichern: Der Verlauf wird am Ende jeder Sitzung vom Gerät gelöscht.', 'Den Eltern die Gespräche zeigen.', 'Den Namen oder die E-Mail-Adresse des Kindes oder der Eltern an die KI übermitteln.', 'Zum Training von KI-Modellen dienen.'],
    bas_note: 'iaai safe Famille — Snouki.fr SAS. Die Schutzregeln werden derzeit mit den Behörden abgestimmt.',
    liens: ['Preise', 'Nutzungsbedingungen', 'Verkaufsbedingungen', 'Datenschutz', 'Impressum'],
  },
  es: {
    m_aria: 'Ejemplo de sesión en la aplicación y tarjeta que reciben los padres',
    m_statut: 'Sesión · 18 min',
    m_q1: '¿Por qué la Luna cambia de forma?',
    m_r1: '¡Buena pregunta! Soy una IA, es decir, una máquina. Antes de responder: ¿qué ve usted cuando hay luna llena?',
    m_q2: 'Está toda redonda',
    m_r2: 'Exacto. ¿Y de dónde cree usted que viene su luz?',
    m_reste: 'Quedan 12 minutos de sesión',
    m_fin: 'Sesión terminada',
    m_fin_d: 'Léa · 25 minutos · ningún punto de atención',
    m_ex: 'Ejemplo',
    titre: 'iaai safe Famille — una IA para niños de 8 a 16 años, en un entorno protegido',
    description: 'iaai safe Famille: una IA conversacional para niños de 8 a 16 años. Los padres ajustan las sesiones y reciben las señales importantes, sin leer las conversaciones. iPhone, Android y web.',
    h1: 'iaai safe Famille',
    chapeau: 'Una IA conversacional para niños de 8 a 16 años, en un entorno protegido. Los padres ajustan las sesiones y reciben las señales importantes, <strong>sin leer nunca las conversaciones</strong>.',
    as: 'Descargar en el App Store', gp: 'Disponible en Google Play', bientot: 'Próximamente',
    attente: 'Las aplicaciones para iPhone, iPad y Android llegan muy pronto. Mientras tanto, todo funciona ya en la app web, en teléfono, tableta y ordenador.',
    essai: 'Empezar la prueba gratis', web: 'Abrir la app web', tarifs: 'Ver los precios',
    offre: '14 días de prueba gratis, sin tarjeta bancaria · luego 9,99 € al mes · sin permanencia',
    etapes_t: 'Tres pasos',
    etapes: [
      '<strong>El padre o la madre crea su cuenta</strong>, en la app web o en la aplicación, con su correo electrónico o con Google, Apple o LinkedIn. El niño no tiene cuenta.',
      '<strong>Vincula el dispositivo del niño</strong> (teléfono, tableta u ordenador) con un código de 8 caracteres y lo aprueba desde su espacio. A partir de los 15 años, el adolescente también da su propio consentimiento.',
      '<strong>El niño conversa con la IA</strong>; los padres ajustan la duración de las sesiones y las horas de calma, y reciben las alertas.',
    ],
    cartes: [
      ['Para el niño', 'Una IA que le recuerda que es una máquina, le habla de usted y le deja buscar primero por sí mismo.'],
      ['Para los padres', 'Alertas y consejos a partir de las señales detectadas, sin acceso a las conversaciones. Única excepción: en caso de peligro grave, la frase que activó la alerta.'],
      ['En caso de peligro', 'La aplicación orienta al niño hacia los números de ayuda de su país, por ejemplo el 112, el 119 o el 3114 en Francia.'],
    ],
    oui_t: 'Lo que hace iaai safe Famille',
    oui: ['Enmarca cada respuesta con reglas de tono.', 'En situaciones delicadas, se apoya en fichas de respuesta validadas por profesionales.', 'Funciona en 3 dispositivos por niño: teléfono, tableta, ordenador.', 'Aloja sus datos en Francia (Scaleway, París).'],
    non_t: 'Lo que nunca hace',
    non: ['Conservar las conversaciones: el historial se borra del dispositivo al final de cada sesión.', 'Mostrar las conversaciones a los padres.', 'Transmitir a la IA el nombre o el correo electrónico del niño o de los padres.', 'Servir para entrenar modelos de IA.'],
    bas_note: 'iaai safe Famille — Snouki.fr SAS. Las reglas de protección están en proceso de validación con las autoridades públicas.',
    liens: ['Precios', 'Condiciones de uso', 'Condiciones de venta', 'Privacidad', 'Aviso legal'],
  },
  it: {
    m_aria: "Esempio di sessione nell'app e scheda ricevuta dal genitore",
    m_statut: 'Sessione · 18 min',
    m_q1: 'Perché la Luna cambia forma?',
    m_r1: "Bella domanda! Sono un'IA, quindi una macchina. Prima di rispondere: che cosa vede quando c'è la luna piena?",
    m_q2: 'È tutta rotonda',
    m_r2: 'Esatto. E da dove viene la sua luce, secondo Lei?',
    m_reste: 'Restano 12 minuti di sessione',
    m_fin: 'Sessione terminata',
    m_fin_d: 'Léa · 25 minuti · nessun punto di attenzione',
    m_ex: 'Esempio',
    titre: 'iaai safe Famille — una IA per ragazzi dagli 8 ai 16 anni, in un ambiente protetto',
    description: "iaai safe Famille: una IA conversazionale per ragazzi dagli 8 ai 16 anni. I genitori regolano le sessioni e ricevono i segnali importanti, senza leggere le conversazioni. iPhone, Android e web.",
    h1: 'iaai safe Famille',
    chapeau: "Una IA conversazionale per ragazzi dagli 8 ai 16 anni, in un ambiente protetto. I genitori regolano le sessioni e ricevono i segnali importanti, <strong>senza mai leggere le conversazioni</strong>.",
    as: "Scarica su App Store", gp: 'Disponibile su Google Play', bientot: 'Prossimamente',
    attente: "Le app per iPhone, iPad e Android arrivano a breve. Nel frattempo, tutto funziona già nell'app web, su telefono, tablet e computer.",
    essai: 'Inizia la prova gratuita', web: "Apri l'app web", tarifs: 'Vedi i prezzi',
    offre: '14 giorni di prova gratuita, senza carta · poi 9,99 € al mese · senza vincoli',
    etapes_t: 'Tre passaggi',
    etapes: [
      "<strong>Il genitore crea il proprio account</strong>, nell'app web o nell'app, con l'indirizzo e-mail oppure con Google, Apple o LinkedIn. Il figlio non ha un account.",
      "<strong>Collega il dispositivo del figlio</strong> (telefono, tablet o computer) con un codice di 8 caratteri, poi lo approva dalla propria area. Dai 15 anni, anche l'adolescente dà il proprio consenso.",
      "<strong>Il figlio conversa con l'IA</strong>; il genitore regola la durata delle sessioni e le ore di pausa, e riceve gli avvisi.",
    ],
    cartes: [
      ['Per il figlio', "Una IA che ricorda di essere una macchina, gli dà del Lei e lo lascia cercare prima da solo."],
      ['Per i genitori', "Avvisi e consigli basati sui segnali rilevati, senza accesso alle conversazioni. Unica eccezione: in caso di pericolo grave, la frase che ha fatto scattare l'avviso."],
      ['In caso di pericolo', "L'app indirizza il figlio verso i numeri di aiuto del suo paese, per esempio il 112, il 119 o il 3114 in Francia."],
    ],
    oui_t: 'Cosa fa iaai safe Famille',
    oui: ['Inquadra ogni risposta con regole di tono.', 'Nelle situazioni delicate, si basa su schede di risposta validate da professionisti.', 'Funziona su 3 dispositivi per figlio: telefono, tablet, computer.', 'Conserva i dati in Francia (Scaleway, Parigi).'],
    non_t: 'Cosa non fa mai',
    non: ["Conservare le conversazioni: la cronologia viene cancellata dal dispositivo alla fine di ogni sessione.", 'Mostrare le conversazioni ai genitori.', "Trasmettere all'IA il nome o l'indirizzo e-mail del figlio o del genitore.", 'Servire ad addestrare modelli di IA.'],
    bas_note: 'iaai safe Famille — Snouki.fr SAS. Le regole di protezione sono in corso di validazione con le autorità pubbliche.',
    liens: ['Prezzi', "Condizioni d'uso", 'Condizioni di vendita', 'Privacy', 'Note legali'],
  },
  nl: {
    m_aria: 'Voorbeeld van een sessie in de app en de kaart die de ouder krijgt',
    m_statut: 'Sessie · 18 min',
    m_q1: 'Waarom verandert de maan van vorm?',
    m_r1: 'Goede vraag! Ik ben een AI, dus een machine. Voordat ik antwoord: wat ziet u als het volle maan is?',
    m_q2: 'Hij is helemaal rond',
    m_r2: 'Precies. En waar komt zijn licht vandaan, denkt u?',
    m_reste: 'Nog 12 minuten in deze sessie',
    m_fin: 'Sessie afgelopen',
    m_fin_d: 'Léa · 25 minuten · geen aandachtspunt',
    m_ex: 'Voorbeeld',
    titre: 'iaai safe Famille — een AI voor kinderen van 8 tot 16 jaar, in een beschermde omgeving',
    description: 'iaai safe Famille: een conversationele AI voor kinderen van 8 tot 16 jaar. Ouders stellen de sessies in en krijgen de belangrijke signalen, zonder de gesprekken te lezen. iPhone, Android en web.',
    h1: 'iaai safe Famille',
    chapeau: 'Een conversationele AI voor kinderen van 8 tot 16 jaar, in een beschermde omgeving. Ouders stellen de sessies in en krijgen de belangrijke signalen, <strong>zonder ooit de gesprekken te lezen</strong>.',
    as: 'Download in de App Store', gp: 'Ontdek het op Google Play', bientot: 'Binnenkort beschikbaar',
    attente: 'De apps voor iPhone, iPad en Android komen zeer binnenkort. Tot dan werkt alles al in de web-app, op telefoon, tablet en computer.',
    essai: 'Gratis proefperiode starten', web: 'Web-app openen', tarifs: 'Prijzen bekijken',
    offre: '14 dagen gratis proberen, zonder bankkaart · daarna € 9,99 per maand · zonder verplichting',
    etapes_t: 'Drie stappen',
    etapes: [
      '<strong>De ouder maakt een account aan</strong>, in de web-app of de app, met een e-mailadres of via Google, Apple of LinkedIn. Het kind heeft geen account.',
      '<strong>De ouder koppelt het apparaat van het kind</strong> (telefoon, tablet of computer) met een code van 8 tekens en keurt het goed in de ouderomgeving. Vanaf 15 jaar geeft de jongere ook zelf toestemming.',
      '<strong>Het kind praat met de AI</strong>; de ouder stelt de sessieduur en de rusttijden in en krijgt de meldingen.',
    ],
    cartes: [
      ['Voor het kind', 'Een AI die eraan herinnert dat ze een machine is, het kind beleefd aanspreekt en het eerst zelf laat zoeken.'],
      ['Voor ouders', 'Meldingen en adviezen op basis van de opgemerkte signalen, zonder toegang tot de gesprekken. Enige uitzondering: bij ernstig gevaar de zin die de melding veroorzaakte.'],
      ['Bij gevaar', 'De app verwijst het kind naar de hulpnummers van zijn land, bijvoorbeeld 112, 119 of 3114 in Frankrijk.'],
    ],
    oui_t: 'Wat iaai safe Famille doet',
    oui: ['Elk antwoord volgt vaste regels voor de toon.', 'In gevoelige situaties steunt het op antwoordfiches die door professionals zijn goedgekeurd.', 'Het werkt op 3 apparaten per kind: telefoon, tablet, computer.', 'De gegevens staan in Frankrijk (Scaleway, Parijs).'],
    non_t: 'Wat het nooit doet',
    non: ['Gesprekken bewaren: de geschiedenis wordt aan het einde van elke sessie van het apparaat gewist.', 'Gesprekken aan ouders tonen.', 'De naam of het e-mailadres van het kind of de ouder aan de AI doorgeven.', 'Dienen om AI-modellen te trainen.'],
    bas_note: 'iaai safe Famille — Snouki.fr SAS. De beschermingsregels worden momenteel met de overheid gevalideerd.',
    liens: ['Prijzen', 'Gebruiksvoorwaarden', 'Verkoopvoorwaarden', 'Privacy', 'Juridische informatie'],
  },
};

function badge(href, img, texte, bientot) {
  const image = `<img src="../badges/${img}" alt="${esc(texte)}" height="48">`;
  return href ? `<a class="badge" href="${href}">${image}</a>`
    : `<span class="badge bientot">${image}<small>${esc(bientot)}</small></span>`;
}

function page(l) {
  const t = T[l];
  const ph = PHOTOS[l];
  const publie = APP_STORE && GOOGLE_PLAY_PUBLIE;
  const pages = ['conditions', 'cgv', 'confidentialite', 'mentions-legales'];
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' https://stats.taomillesimes.com; script-src 'self' https://stats.taomillesimes.com; connect-src https://stats.taomillesimes.com; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${esc(t.titre)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="stylesheet" href="../style.css?v=2026120609">
<script src="../stats.js" defer></script>
<link rel="icon" href="../logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
${tete({ titre: t.titre, description: t.description, chemin: `famille/${l}.html`, langue: l, sujet: 'https://iaaisafe.com/famille/#appli', noeuds: [famille(l)],
  langues: Object.fromEntries(Object.keys(LANGUES).map((x) => [x, `famille/${x}.html`])) })}
</head>
<body>
${entete(l, 'famille', '../', choixLangue(l, (x) => `${x}.html`))}
<main class="famille">
  <section class="cadre accroche avec-image">
    <div>
      <h1>${esc(t.h1)}</h1>
      <p class="chapeau">${t.chapeau}</p>
      <div class="badges">
        ${badge(APP_STORE, `app-store-${l}.svg`, t.as, t.bientot)}
        ${badge(GOOGLE_PLAY_PUBLIE ? GOOGLE_PLAY : null, `google-play-${l}.png`, t.gp, t.bientot)}
      </div>${publie ? '' : `
      <p class="petit">${esc(t.attente)}</p>`}
      <div class="boutons">
        <a class="bouton principal" href="${INSCRIPTION}">${esc(t.essai)}</a>
        <a class="bouton" href="${APPLI_WEB}">${esc(t.web)}</a>
        <a class="bouton" href="../tarifs/${l}.html">${esc(t.tarifs)}</a>
      </div>
      <p class="petit">${esc(t.offre)}</p>
    </div>
    <figure class="scene" aria-label="${esc(t.m_aria)}">
      <div class="telephone"><div class="ecran">
        <div class="statut"><span>14:32</span><span>${esc(t.m_statut)}</span></div>
        <div class="titre-e">iaai safe</div>
        <div class="bulle enfant">${esc(t.m_q1)}</div>
        <div class="bulle ia">${esc(t.m_r1)}</div>
        <div class="bulle enfant">${esc(t.m_q2)}</div>
        <div class="bulle ia">${esc(t.m_r2)}</div>
        <div class="reste">${esc(t.m_reste)}</div>
      </div></div>
      <div class="carte-parent"><b>${esc(t.m_fin)}</b><span>${esc(t.m_fin_d)}</span></div>
    </figure>
  </section>

  <section class="cadre photo-famille">
    <img src="../images/famille/famille-1600.webp" srcset="../images/famille/famille-900.webp 900w, ../images/famille/famille-1600.webp 1600w" sizes="(max-width: 900px) 100vw, 60vw" width="1600" height="900" alt="${esc(ph.alt)}" loading="lazy" decoding="async">
    <div>
      <h2>${esc(ph.t)}</h2>
      <p>${esc(ph.p)}</p>
      <p class="parents-aussi">${esc(ph.n)}</p>
    </div>
  </section>

  <section class="cadre">
    <div class="grille trois cartes-photo">
${t.cartes.map(([h, p], i) => `      <article><img src="../images/famille/${IMAGES_CARTES[i]}-800.webp" srcset="../images/famille/${IMAGES_CARTES[i]}-480.webp 480w, ../images/famille/${IMAGES_CARTES[i]}-800.webp 800w" sizes="(max-width: 820px) 100vw, 33vw" width="800" height="600" alt="${esc(ph.cartes[i])}" loading="lazy" decoding="async"><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('\n')}
    </div>
  </section>

  <section class="cadre">
    <h2>${esc(t.etapes_t)}</h2>
    <ol class="etapes">${t.etapes.map((x) => `<li>${x}</li>`).join('')}</ol>
  </section>

  <section class="cadre deux">
    <div>
      <h2>${esc(t.oui_t)}</h2>
      <ul class="liste oui">${t.oui.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>
    <div>
      <h2>${esc(t.non_t)}</h2>
      <ul class="liste non">${t.non.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>
  </section>
</main>
<footer class="bas">
  <div class="cadre">
    <p><a href="../tarifs/${l}.html">${esc(t.liens[0])}</a> · ${pages.map((p, i) => `<a href="../legal/${l}/${p}.html">${esc(t.liens[i + 1])}</a>`).join(' · ')}</p>
    <p>${esc(t.bas_note)}</p>
  </div>
</footer>
</body>
</html>
`;
}

fs.mkdirSync(SORTIE, { recursive: true });
for (const l of Object.keys(LANGUES)) fs.writeFileSync(path.join(SORTIE, `${l}.html`), page(l));
fs.writeFileSync(path.join(SORTIE, 'index.html'), page('fr'));
console.log(`${Object.keys(LANGUES).length + 1} pages écrites dans site/famille/`);
