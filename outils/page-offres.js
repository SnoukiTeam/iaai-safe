#!/usr/bin/env node
/**
 * Page publique « Offres » (entreprises et groupes), en 6 langues : site/offres/<langue>.html, et site/offres/index.html
 * (copie de la page française, pour l'adresse courte iaaisafe.com/offres/).
 * Sources : grille des licences du MCP iaai (décision du 4 décembre 2026, identique à site/mcp.html et app/pro/offres.py),
 * accompagnement et formation assurés par des partenaires (décision du 5 décembre 2026) : prix « sur devis » tant que
 * les partenaires ne sont pas signés. Toute évolution de la grille se fait d'abord dans les conditions de vente
 * professionnelles, puis ici, puis : node outils/page-offres.js
 * Page statique ; scripts : stats.js (mesure d'audience sans cookie) et offres.js (licence conseillée, calcul local).
 * @author gh@snouki.fr
 * @copyright 2026 Snouki.fr - iaai safe
 * @license Proprietary
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { entete, choixLangue, esc } = require('./navigation');
const { tete, MCP } = require('./metadonnees');

const SORTIE = path.join(__dirname, '..', 'site', 'offres');
const NOMS = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', nl: 'Nederlands' };
const CONTACT = 'contact@iaaisafe.com';

// Prix HT par an : normal, puis lancement (−50 % la première année, 10 premiers clients). Clés = identifiants du serveur.
const LICENCES = [
  { id: 'essentiel', normal: 2900, lancement: 1450, postes: 2 },
  { id: 'pro', normal: 9900, lancement: 4950, postes: 5, recommande: true },
  { id: 'groupe', normal: 24900, lancement: 12450, postes: 15 },
];

const T = {
  fr: {
    euros: (n) => `${n.toLocaleString('fr-FR').replace(/ /g, ' ')} €`,
    titre: 'Offres — iaai safe pour les entreprises et les groupes',
    description: "Offres d'iaai safe pour les entreprises : revue des postes gratuite, licences du MCP iaai de 2 900 à 24 900 € HT par an (−50 % la première année pour les 10 premiers clients), accompagnement et formation par des partenaires.",
    onglet: 'Offres',
    surtitre: 'Offres · entreprises et groupes',
    h1: "Mettez l'IA en place, pas à pas, sans que vos données sortent",
    chapeau: 'Une revue gratuite de vos postes, une licence pour piloter le projet, et des partenaires pour vous accompagner et former vos équipes.',
    voir: 'Voir les licences', depart_b: 'Réserver 30 minutes offertes',
    tuiles: [['Revue iaai safe', 'Gratuit', 'Postes illimités'], ['Pro · recommandé', null, 'HT par an, lancement'], ['Point de départ', '30 min', 'Offert, sans suite obligée'], ['Formation', 'Partenaire', 'Organisme certifié Qualiopi']],
    lic_sur: 'Licences MCP iaai · prix HT par an',
    lic_t: 'Une licence selon la taille de votre groupe',
    lic_note: "Offre de lancement : −50 % la première année pour les 10 premiers clients, en échange de vos retours. Le nombre de postes audités par iaai safe n'est jamais limité ; le nombre indiqué est celui des ordinateurs où le MCP est installé.",
    recommande: 'Recommandé',
    decouverte: ['Découverte', 'Pour tout le monde', 'Gratuit', ['Démonstration sur un groupe fictif', 'Le parcours complet à découvrir', '1 poste'], 'Découvrir le MCP'],
    noms: { essentiel: 'Essentiel', pro: 'Pro', groupe: 'Groupe' },
    cibles: { essentiel: 'Moins de 250 salariés · 1 entité', pro: "250 à 5 000 salariés · jusqu'à 10 entités", groupe: 'Plus de 5 000 salariés ou de 10 entités' },
    contenus: {
      essentiel: ['Parcours complet en 13 étapes', "Besoins et profils d'IA", 'Consommation et scénarios chiffrés', 'Documents Word et Markdown'],
      pro: ['Tout Essentiel', 'Paramétrage généré et vérifié', 'Projets et plan de charge', 'Graphes pour le comité'],
      groupe: ['Tout Pro', 'Filiales cloisonnées', 'Entités illimitées', 'Support prioritaire'],
    },
    postes: (n) => `${n} postes`,
    barre: 'Prix normal, appliqué dès la deuxième année et après les 10 premiers clients',
    commander: 'Commander',
    choix_t: 'Quelle licence pour vous ?',
    effectif: 'Nombre de salariés', entites: "Nombre d'entités (sociétés, filiales)", parametrage: "Nous voulons les réglages de nos outils d'IA prêts à installer",
    conseil: 'Licence conseillée :',
    acc_sur: 'Accompagnement · avec nos partenaires',
    acc_t: "Pas d'abonnement en plus. Vous choisissez la mission.",
    acc_p: 'Snouki vend la licence et coordonne. Les ateliers, relectures et formations sont assurés par des partenaires indépendants, nommés sur chaque devis. Sur devis, sans engagement.',
    forfaits: [
      ['Atelier de cadrage du comité', 'Une journée pour fixer le périmètre, les priorités et le scénario.', 'Consultant partenaire · sur devis'],
      ['Relecture des paramétrages', 'Contrôle des fichiers générés avant que votre administrateur les installe.', 'Consultant partenaire · sur devis'],
      ['Relecture registre, AIPD, note CSE', 'Les projets de documents produits par le MCP, validés par un professionnel.', 'DPO ou juriste partenaire · sur devis'],
      ['Sensibilisation et parcours métier', "Maîtrise de l'IA (article 4 de l'AI Act), puis formation par métier.", 'Organisme Qualiopi partenaire · sur devis'],
      ['Suivi trimestriel', "Nouvelle revue du parc et bilan de l'étape 13 : audits, formation, prévention.", 'Snouki et partenaire · sur devis'],
    ],
    partout_sur: 'Compris partout',
    partout_t: "Ce qui ne change jamais, quelle que soit l'offre",
    partout: [
      ['Vos données restent chez vous', "Le MCP tourne sur l'ordinateur du pilote. Seule l'activation échange un numéro de licence."],
      ['Un calcul vérifiable', "Scores, coûts et niveaux d'autonomie viennent de règles écrites. L'IA rédige, elle ne décide pas."],
      ['Générer, jamais appliquer', 'Les paramétrages sont produits et vérifiés ; votre administrateur les installe.'],
      ["Les personnes d'abord", "On décrit l'évolution des métiers. On ne note, ne classe et ne sélectionne jamais une personne."],
    ],
    faq_t: 'Avant de choisir',
    faq: [
      ['Par où commencer, sans engagement ?', 'Lancez la revue iaai safe gratuite sur vos postes, puis demandez le point de départ de 30 minutes : nous lisons le résultat avec vous et en tirons trois priorités.'],
      ["Qui assure l'accompagnement et la formation ?", "Des partenaires indépendants : un organisme de formation certifié Qualiopi, des DPO ou juristes, des consultants de mise en place. Le financement par votre OPCO dépend de l'organisme et de votre dossier."],
      ['Le MCP donne-t-il un conseil juridique ?', 'Non. Il applique des règles publiées et produit des projets de documents à faire valider par votre DPO ou un juriste.'],
      ['Combien de postes puis-je auditer ?', "Autant que vous voulez avec iaai safe. La licence fixe seulement le nombre d'ordinateurs où le MCP est installé."],
    ],
    dep_sur: 'Point de départ · offert',
    dep_t: '30 minutes pour savoir où vous en êtes',
    dep_p: 'Le résultat de votre revue iaai safe, trois priorités et la licence qui vous convient. Aucune obligation de suite.',
    dep_b: 'Demander mon créneau par courriel',
    dep_sujet: 'Point de départ de 30 minutes',
    dep_note: 'Indiquez votre organisation, le nombre de salariés et deux ou trois créneaux qui vous conviennent.',
    commande_fr: '',
    legal: 'Conditions de vente professionnelles', mentions: 'Mentions légales', accueil: 'Accueil',
    legal_note: 'Seules les conditions de vente professionnelles font foi. iaai safe — Snouki.fr SAS.',
  },
  en: {
    euros: (n) => `€${n.toLocaleString('en-GB')}`,
    titre: 'Offers — iaai safe for companies and groups',
    description: 'iaai safe offers for companies: free workstation review, iaai MCP licences from €2,900 to €24,900 excl. VAT a year (50% off the first year for the first 10 customers), support and training by partners.',
    onglet: 'Offers',
    surtitre: 'Offers · companies and groups',
    h1: 'Roll out AI step by step, without your data leaving',
    chapeau: 'A free review of your workstations, a licence to steer the project, and partners to support you and train your teams.',
    voir: 'See the licences', depart_b: 'Book 30 free minutes',
    tuiles: [['iaai safe review', 'Free', 'Unlimited workstations'], ['Pro · recommended', null, 'excl. VAT a year, launch'], ['Starting point', '30 min', 'Free, no obligation'], ['Training', 'Partner', 'Qualiopi-certified provider']],
    lic_sur: 'iaai MCP licences · price excl. VAT per year',
    lic_t: 'A licence matched to the size of your group',
    lic_note: 'Launch offer: 50% off the first year for the first 10 customers, in exchange for your feedback. The number of workstations reviewed by iaai safe is never limited; the number shown is the number of computers where the MCP is installed.',
    recommande: 'Recommended',
    decouverte: ['Discovery', 'For everyone', 'Free', ['Demo on a fictitious group', 'The full journey to explore', '1 workstation'], 'Discover the MCP'],
    noms: { essentiel: 'Essentiel', pro: 'Pro', groupe: 'Groupe' },
    cibles: { essentiel: 'Fewer than 250 employees · 1 entity', pro: '250 to 5,000 employees · up to 10 entities', groupe: 'Over 5,000 employees or 10 entities' },
    contenus: {
      essentiel: ['Full 13-step journey', 'Needs and AI profiles', 'Usage and costed scenarios', 'Word and Markdown documents'],
      pro: ['Everything in Essentiel', 'Generated and checked settings', 'Projects and workload plan', 'Charts for the committee'],
      groupe: ['Everything in Pro', 'Ring-fenced subsidiaries', 'Unlimited entities', 'Priority support'],
    },
    postes: (n) => `${n} workstations`,
    barre: 'Standard price, applied from the second year and after the first 10 customers',
    commander: 'Order (page in French)',
    choix_t: 'Which licence for you?',
    effectif: 'Number of employees', entites: 'Number of entities (companies, subsidiaries)', parametrage: 'We want the settings of our AI tools ready to install',
    conseil: 'Recommended licence:',
    acc_sur: 'Support · with our partners',
    acc_t: 'No extra subscription. You choose the assignment.',
    acc_p: 'Snouki sells the licence and coordinates. Workshops, reviews and training are delivered by independent partners, named on every quote. On quote, no commitment.',
    forfaits: [
      ['Committee scoping workshop', 'One day to set the scope, the priorities and the scenario.', 'Partner consultant · on quote'],
      ['Review of the settings', 'A check of the generated files before your administrator installs them.', 'Partner consultant · on quote'],
      ['Review of records, DPIA, works council note', 'The draft documents produced by the MCP, validated by a professional.', 'Partner DPO or lawyer · on quote'],
      ['Awareness and job-based training', 'AI literacy (Article 4 of the AI Act), then training by job.', 'Qualiopi-certified partner · on quote'],
      ['Quarterly follow-up', 'A new review of the workstations and the step 13 report: audits, training, prevention.', 'Snouki and partner · on quote'],
    ],
    partout_sur: 'Included everywhere',
    partout_t: 'What never changes, whatever the offer',
    partout: [
      ['Your data stays with you', "The MCP runs on the project lead's computer. Only activation exchanges a licence number."],
      ['A calculation you can check', 'Scores, costs and autonomy levels come from written rules. The AI drafts; it does not decide.'],
      ['Generate, never apply', 'Settings are produced and checked; your administrator installs them.'],
      ['People first', 'We describe how jobs change. We never rate, rank or select a person.'],
    ],
    faq_t: 'Before you choose',
    faq: [
      ['Where do I start, with no commitment?', 'Run the free iaai safe review on your workstations, then ask for the 30-minute starting point: we read the result with you and draw three priorities from it.'],
      ['Who provides the support and training?', 'Independent partners: a Qualiopi-certified training provider, DPOs or lawyers, rollout consultants. Funding by a French skills operator (OPCO) depends on the provider and your case.'],
      ['Does the MCP give legal advice?', 'No. It applies published rules and produces draft documents to be validated by your DPO or a lawyer.'],
      ['How many workstations can I review?', 'As many as you like with iaai safe. The licence only sets the number of computers where the MCP is installed.'],
    ],
    dep_sur: 'Starting point · free',
    dep_t: '30 minutes to know where you stand',
    dep_p: 'The result of your iaai safe review, three priorities and the licence that suits you. No obligation.',
    dep_b: 'Ask for a slot by email',
    dep_sujet: '30-minute starting point',
    dep_note: 'Give your organisation, the number of employees and two or three slots that suit you.',
    commande_fr: 'Orders are placed on the MCP page, in French for now.',
    legal: 'Professional terms of sale', mentions: 'Legal notice', accueil: 'Home',
    legal_note: 'Only the professional terms of sale are binding. iaai safe — Snouki.fr SAS.',
  },
  de: {
    euros: (n) => `${n.toLocaleString('de-DE')} €`,
    titre: 'Angebote — iaai safe für Unternehmen und Konzerne',
    description: 'Angebote von iaai safe für Unternehmen: kostenlose Prüfung der Arbeitsplätze, Lizenzen des iaai MCP von 2.900 bis 24.900 € netto pro Jahr (50 % Rabatt im ersten Jahr für die ersten 10 Kunden), Begleitung und Schulung durch Partner.',
    onglet: 'Angebote',
    surtitre: 'Angebote · Unternehmen und Konzerne',
    h1: 'KI Schritt für Schritt einführen, ohne dass Ihre Daten das Haus verlassen',
    chapeau: 'Eine kostenlose Prüfung Ihrer Arbeitsplätze, eine Lizenz zur Steuerung des Projekts und Partner, die Sie begleiten und Ihre Teams schulen.',
    voir: 'Lizenzen ansehen', depart_b: '30 Minuten kostenlos buchen',
    tuiles: [['Prüfung iaai safe', 'Kostenlos', 'Unbegrenzt viele Arbeitsplätze'], ['Pro · empfohlen', null, 'netto pro Jahr, Einführung'], ['Erstgespräch', '30 Min.', 'Kostenlos, unverbindlich'], ['Schulung', 'Partner', 'Qualiopi-zertifizierter Anbieter']],
    lic_sur: 'Lizenzen iaai MCP · Preis netto pro Jahr',
    lic_t: 'Eine Lizenz passend zur Größe Ihres Konzerns',
    lic_note: 'Einführungsangebot: 50 % Rabatt im ersten Jahr für die ersten 10 Kunden, gegen Ihre Rückmeldungen. Die Zahl der von iaai safe geprüften Arbeitsplätze ist nie begrenzt; angegeben ist die Zahl der Computer, auf denen der MCP installiert ist.',
    recommande: 'Empfohlen',
    decouverte: ['Kennenlernen', 'Für alle', 'Kostenlos', ['Demo mit einem fiktiven Konzern', 'Der gesamte Ablauf zum Entdecken', '1 Arbeitsplatz'], 'Den MCP kennenlernen'],
    noms: { essentiel: 'Essentiel', pro: 'Pro', groupe: 'Groupe' },
    cibles: { essentiel: 'Unter 250 Beschäftigte · 1 Gesellschaft', pro: '250 bis 5.000 Beschäftigte · bis zu 10 Gesellschaften', groupe: 'Über 5.000 Beschäftigte oder 10 Gesellschaften' },
    contenus: {
      essentiel: ['Gesamter Ablauf in 13 Schritten', 'Bedarf und KI-Profile', 'Verbrauch und bezifferte Szenarien', 'Dokumente in Word und Markdown'],
      pro: ['Alles aus Essentiel', 'Erzeugte und geprüfte Einstellungen', 'Projekte und Auslastungsplan', 'Grafiken für das Gremium'],
      groupe: ['Alles aus Pro', 'Abgeschottete Tochtergesellschaften', 'Unbegrenzt viele Gesellschaften', 'Vorrangiger Support'],
    },
    postes: (n) => `${n} Arbeitsplätze`,
    barre: 'Normalpreis, ab dem zweiten Jahr und nach den ersten 10 Kunden',
    commander: 'Bestellen (Seite auf Französisch)',
    choix_t: 'Welche Lizenz passt zu Ihnen?',
    effectif: 'Zahl der Beschäftigten', entites: 'Zahl der Gesellschaften (Firmen, Töchter)', parametrage: 'Wir möchten die Einstellungen unserer KI-Werkzeuge installationsbereit',
    conseil: 'Empfohlene Lizenz:',
    acc_sur: 'Begleitung · mit unseren Partnern',
    acc_t: 'Kein zusätzliches Abonnement. Sie wählen den Auftrag.',
    acc_p: 'Snouki verkauft die Lizenz und koordiniert. Workshops, Prüfungen und Schulungen übernehmen unabhängige Partner, die in jedem Angebot genannt werden. Auf Anfrage, unverbindlich.',
    forfaits: [
      ['Workshop zur Projektabgrenzung', 'Ein Tag, um Umfang, Prioritäten und Szenario festzulegen.', 'Partner-Berater · auf Anfrage'],
      ['Prüfung der Einstellungen', 'Kontrolle der erzeugten Dateien, bevor Ihr Administrator sie installiert.', 'Partner-Berater · auf Anfrage'],
      ['Prüfung von Verzeichnis, DSFA, Betriebsratsinformation', 'Die vom MCP erstellten Dokumententwürfe, von einer Fachperson geprüft.', 'Partner: Datenschutzbeauftragter oder Jurist · auf Anfrage'],
      ['Sensibilisierung und Schulung nach Beruf', 'KI-Kompetenz (Artikel 4 der KI-Verordnung), dann Schulung je Beruf.', 'Qualiopi-zertifizierter Partner · auf Anfrage'],
      ['Vierteljährliche Begleitung', 'Erneute Prüfung der Arbeitsplätze und Bilanz von Schritt 13: Audits, Schulung, Prävention.', 'Snouki und Partner · auf Anfrage'],
    ],
    partout_sur: 'Überall enthalten',
    partout_t: 'Was sich nie ändert, unabhängig vom Angebot',
    partout: [
      ['Ihre Daten bleiben bei Ihnen', 'Der MCP läuft auf dem Computer der Projektleitung. Nur die Aktivierung tauscht eine Lizenznummer aus.'],
      ['Eine nachprüfbare Berechnung', 'Werte, Kosten und Autonomiestufen stammen aus festgeschriebenen Regeln. Die KI formuliert, sie entscheidet nicht.'],
      ['Erzeugen, nie anwenden', 'Einstellungen werden erstellt und geprüft; Ihr Administrator installiert sie.'],
      ['Die Menschen zuerst', 'Wir beschreiben, wie sich Berufe verändern. Wir bewerten, ordnen oder wählen nie eine Person aus.'],
    ],
    faq_t: 'Bevor Sie wählen',
    faq: [
      ['Wie fange ich unverbindlich an?', 'Starten Sie die kostenlose Prüfung iaai safe auf Ihren Arbeitsplätzen und fragen Sie dann das 30-minütige Erstgespräch an: Wir lesen das Ergebnis mit Ihnen und leiten drei Prioritäten ab.'],
      ['Wer übernimmt Begleitung und Schulung?', 'Unabhängige Partner: ein Qualiopi-zertifizierter Schulungsanbieter, Datenschutzbeauftragte oder Juristen, Einführungsberater. Eine Förderung hängt vom Anbieter und Ihrem Fall ab.'],
      ['Gibt der MCP Rechtsberatung?', 'Nein. Er wendet veröffentlichte Regeln an und erstellt Dokumententwürfe, die Ihr Datenschutzbeauftragter oder ein Jurist prüft.'],
      ['Wie viele Arbeitsplätze kann ich prüfen?', 'Mit iaai safe so viele Sie wollen. Die Lizenz legt nur die Zahl der Computer fest, auf denen der MCP installiert ist.'],
    ],
    dep_sur: 'Erstgespräch · kostenlos',
    dep_t: '30 Minuten, um zu wissen, wo Sie stehen',
    dep_p: 'Das Ergebnis Ihrer Prüfung iaai safe, drei Prioritäten und die passende Lizenz. Unverbindlich.',
    dep_b: 'Termin per E-Mail anfragen',
    dep_sujet: 'Erstgespräch 30 Minuten',
    dep_note: 'Nennen Sie Ihre Organisation, die Zahl der Beschäftigten und zwei oder drei passende Termine.',
    commande_fr: 'Bestellungen laufen über die MCP-Seite, vorerst auf Französisch.',
    legal: 'Verkaufsbedingungen für Unternehmen', mentions: 'Impressum', accueil: 'Startseite',
    legal_note: 'Maßgeblich sind allein die Verkaufsbedingungen für Unternehmen. iaai safe — Snouki.fr SAS.',
  },
  es: {
    euros: (n) => `${n.toLocaleString('es-ES', { useGrouping: 'always' })} €`,
    titre: 'Ofertas — iaai safe para empresas y grupos',
    description: 'Ofertas de iaai safe para empresas: revisión gratuita de los puestos, licencias del MCP iaai de 2.900 a 24.900 € sin IVA al año (50 % de descuento el primer año para los 10 primeros clientes), acompañamiento y formación por socios.',
    onglet: 'Ofertas',
    surtitre: 'Ofertas · empresas y grupos',
    h1: 'Implante la IA paso a paso, sin que sus datos salgan',
    chapeau: 'Una revisión gratuita de sus puestos, una licencia para pilotar el proyecto y socios que le acompañan y forman a sus equipos.',
    voir: 'Ver las licencias', depart_b: 'Reservar 30 minutos gratis',
    tuiles: [['Revisión iaai safe', 'Gratis', 'Puestos ilimitados'], ['Pro · recomendada', null, 'sin IVA al año, lanzamiento'], ['Punto de partida', '30 min', 'Gratis, sin compromiso'], ['Formación', 'Socio', 'Organismo certificado Qualiopi']],
    lic_sur: 'Licencias MCP iaai · precio sin IVA al año',
    lic_t: 'Una licencia según el tamaño de su grupo',
    lic_note: 'Oferta de lanzamiento: 50 % de descuento el primer año para los 10 primeros clientes, a cambio de sus comentarios. El número de puestos revisados por iaai safe nunca está limitado; el número indicado es el de ordenadores donde se instala el MCP.',
    recommande: 'Recomendada',
    decouverte: ['Descubrimiento', 'Para todos', 'Gratis', ['Demostración con un grupo ficticio', 'El recorrido completo para descubrir', '1 puesto'], 'Descubrir el MCP'],
    noms: { essentiel: 'Essentiel', pro: 'Pro', groupe: 'Groupe' },
    cibles: { essentiel: 'Menos de 250 empleados · 1 entidad', pro: '250 a 5.000 empleados · hasta 10 entidades', groupe: 'Más de 5.000 empleados o de 10 entidades' },
    contenus: {
      essentiel: ['Recorrido completo en 13 etapas', 'Necesidades y perfiles de IA', 'Consumo y escenarios cifrados', 'Documentos Word y Markdown'],
      pro: ['Todo Essentiel', 'Configuración generada y verificada', 'Proyectos y plan de carga', 'Gráficos para el comité'],
      groupe: ['Todo Pro', 'Filiales separadas', 'Entidades ilimitadas', 'Soporte prioritario'],
    },
    postes: (n) => `${n} puestos`,
    barre: 'Precio normal, aplicado desde el segundo año y tras los 10 primeros clientes',
    commander: 'Pedir (página en francés)',
    choix_t: '¿Qué licencia le conviene?',
    effectif: 'Número de empleados', entites: 'Número de entidades (sociedades, filiales)', parametrage: 'Queremos la configuración de nuestras herramientas de IA lista para instalar',
    conseil: 'Licencia recomendada:',
    acc_sur: 'Acompañamiento · con nuestros socios',
    acc_t: 'Sin suscripción adicional. Usted elige la misión.',
    acc_p: 'Snouki vende la licencia y coordina. Los talleres, revisiones y formaciones los realizan socios independientes, nombrados en cada presupuesto. Bajo presupuesto, sin compromiso.',
    forfaits: [
      ['Taller de definición del comité', 'Un día para fijar el alcance, las prioridades y el escenario.', 'Consultor socio · bajo presupuesto'],
      ['Revisión de la configuración', 'Control de los archivos generados antes de que su administrador los instale.', 'Consultor socio · bajo presupuesto'],
      ['Revisión del registro, la EIPD y la nota a los representantes', 'Los borradores de documentos del MCP, validados por un profesional.', 'DPD o jurista socio · bajo presupuesto'],
      ['Sensibilización y formación por oficio', 'Alfabetización en IA (artículo 4 del Reglamento de IA) y formación por oficio.', 'Organismo Qualiopi socio · bajo presupuesto'],
      ['Seguimiento trimestral', 'Nueva revisión de los puestos y balance de la etapa 13: auditorías, formación, prevención.', 'Snouki y socio · bajo presupuesto'],
    ],
    partout_sur: 'Incluido siempre',
    partout_t: 'Lo que nunca cambia, sea cual sea la oferta',
    partout: [
      ['Sus datos se quedan con usted', 'El MCP funciona en el ordenador de quien pilota el proyecto. Solo la activación intercambia un número de licencia.'],
      ['Un cálculo verificable', 'Puntuaciones, costes y niveles de autonomía salen de reglas escritas. La IA redacta, no decide.'],
      ['Generar, nunca aplicar', 'La configuración se genera y se verifica; su administrador la instala.'],
      ['Las personas primero', 'Describimos cómo cambian los oficios. Nunca puntuamos, clasificamos ni seleccionamos a una persona.'],
    ],
    faq_t: 'Antes de elegir',
    faq: [
      ['¿Por dónde empezar, sin compromiso?', 'Lance la revisión gratuita iaai safe en sus puestos y pida el punto de partida de 30 minutos: leemos el resultado con usted y sacamos tres prioridades.'],
      ['¿Quién se encarga del acompañamiento y la formación?', 'Socios independientes: un organismo de formación certificado Qualiopi, DPD o juristas, consultores de implantación. La financiación depende del organismo y de su caso.'],
      ['¿El MCP da asesoramiento jurídico?', 'No. Aplica reglas publicadas y produce borradores de documentos que debe validar su DPD o un jurista.'],
      ['¿Cuántos puestos puedo revisar?', 'Tantos como quiera con iaai safe. La licencia solo fija el número de ordenadores donde se instala el MCP.'],
    ],
    dep_sur: 'Punto de partida · gratis',
    dep_t: '30 minutos para saber dónde está',
    dep_p: 'El resultado de su revisión iaai safe, tres prioridades y la licencia que le conviene. Sin compromiso.',
    dep_b: 'Pedir una cita por correo',
    dep_sujet: 'Punto de partida de 30 minutos',
    dep_note: 'Indique su organización, el número de empleados y dos o tres franjas que le vengan bien.',
    commande_fr: 'Los pedidos se hacen en la página del MCP, por ahora en francés.',
    legal: 'Condiciones de venta profesionales', mentions: 'Aviso legal', accueil: 'Inicio',
    legal_note: 'Solo las condiciones de venta profesionales son vinculantes. iaai safe — Snouki.fr SAS.',
  },
  it: {
    euros: (n) => `${n.toLocaleString('it-IT', { useGrouping: 'always' })} €`,
    titre: 'Offerte — iaai safe per aziende e gruppi',
    description: "Offerte di iaai safe per le aziende: revisione gratuita delle postazioni, licenze dell'MCP iaai da 2.900 a 24.900 € IVA esclusa all'anno (50 % di sconto il primo anno per i primi 10 clienti), accompagnamento e formazione tramite partner.",
    onglet: 'Offerte',
    surtitre: 'Offerte · aziende e gruppi',
    h1: "Introducete l'IA passo dopo passo, senza che i vostri dati escano",
    chapeau: 'Una revisione gratuita delle vostre postazioni, una licenza per guidare il progetto e partner che vi accompagnano e formano i vostri team.',
    voir: 'Vedere le licenze', depart_b: 'Prenotare 30 minuti gratuiti',
    tuiles: [['Revisione iaai safe', 'Gratis', 'Postazioni illimitate'], ['Pro · consigliata', null, "IVA esclusa all'anno, lancio"], ['Punto di partenza', '30 min', 'Gratuito, senza impegno'], ['Formazione', 'Partner', 'Ente certificato Qualiopi']],
    lic_sur: "Licenze MCP iaai · prezzo IVA esclusa all'anno",
    lic_t: 'Una licenza secondo la dimensione del vostro gruppo',
    lic_note: "Offerta di lancio: 50 % di sconto il primo anno per i primi 10 clienti, in cambio dei vostri riscontri. Il numero di postazioni revisionate da iaai safe non è mai limitato; il numero indicato è quello dei computer su cui è installato l'MCP.",
    recommande: 'Consigliata',
    decouverte: ['Scoperta', 'Per tutti', 'Gratis', ['Dimostrazione su un gruppo fittizio', 'Il percorso completo da scoprire', '1 postazione'], "Scoprire l'MCP"],
    noms: { essentiel: 'Essentiel', pro: 'Pro', groupe: 'Groupe' },
    cibles: { essentiel: 'Meno di 250 dipendenti · 1 entità', pro: 'Da 250 a 5.000 dipendenti · fino a 10 entità', groupe: 'Oltre 5.000 dipendenti o 10 entità' },
    contenus: {
      essentiel: ['Percorso completo in 13 tappe', 'Bisogni e profili di IA', 'Consumi e scenari quantificati', 'Documenti Word e Markdown'],
      pro: ['Tutto Essentiel', 'Configurazioni generate e verificate', 'Progetti e piano di carico', 'Grafici per il comitato'],
      groupe: ['Tutto Pro', 'Controllate separate', 'Entità illimitate', 'Assistenza prioritaria'],
    },
    postes: (n) => `${n} postazioni`,
    barre: 'Prezzo normale, applicato dal secondo anno e dopo i primi 10 clienti',
    commander: 'Ordinare (pagina in francese)',
    choix_t: 'Quale licenza fa per voi?',
    effectif: 'Numero di dipendenti', entites: 'Numero di entità (società, controllate)', parametrage: 'Vogliamo le configurazioni dei nostri strumenti di IA pronte da installare',
    conseil: 'Licenza consigliata:',
    acc_sur: 'Accompagnamento · con i nostri partner',
    acc_t: 'Nessun abbonamento in più. Scegliete voi la missione.',
    acc_p: 'Snouki vende la licenza e coordina. Workshop, revisioni e formazioni sono svolti da partner indipendenti, indicati in ogni preventivo. Su preventivo, senza impegno.',
    forfaits: [
      ['Workshop di inquadramento del comitato', 'Una giornata per fissare perimetro, priorità e scenario.', 'Consulente partner · su preventivo'],
      ['Revisione delle configurazioni', "Controllo dei file generati prima che il vostro amministratore li installi.", 'Consulente partner · su preventivo'],
      ['Revisione di registro, DPIA, nota alle rappresentanze', "Le bozze di documenti prodotte dall'MCP, validate da un professionista.", 'DPO o giurista partner · su preventivo'],
      ['Sensibilizzazione e percorsi per mestiere', "Alfabetizzazione in materia di IA (articolo 4 dell'AI Act), poi formazione per mestiere.", 'Ente Qualiopi partner · su preventivo'],
      ['Monitoraggio trimestrale', 'Nuova revisione delle postazioni e bilancio della tappa 13: audit, formazione, prevenzione.', 'Snouki e partner · su preventivo'],
    ],
    partout_sur: 'Sempre incluso',
    partout_t: "Ciò che non cambia mai, qualunque sia l'offerta",
    partout: [
      ['I vostri dati restano da voi', "L'MCP funziona sul computer di chi guida il progetto. Solo l'attivazione scambia un numero di licenza."],
      ['Un calcolo verificabile', "Punteggi, costi e livelli di autonomia derivano da regole scritte. L'IA redige, non decide."],
      ['Generare, mai applicare', 'Le configurazioni sono prodotte e verificate; il vostro amministratore le installa.'],
      ['Prima le persone', 'Descriviamo come cambiano i mestieri. Non valutiamo, classifichiamo né selezioniamo mai una persona.'],
    ],
    faq_t: 'Prima di scegliere',
    faq: [
      ['Da dove iniziare, senza impegno?', 'Avviate la revisione gratuita iaai safe sulle vostre postazioni, poi chiedete il punto di partenza di 30 minuti: leggiamo il risultato con voi e ne ricaviamo tre priorità.'],
      ["Chi si occupa dell'accompagnamento e della formazione?", "Partner indipendenti: un ente di formazione certificato Qualiopi, DPO o giuristi, consulenti di implementazione. Il finanziamento dipende dall'ente e dal vostro caso."],
      ["L'MCP fornisce consulenza legale?", 'No. Applica regole pubblicate e produce bozze di documenti da far validare al vostro DPO o a un giurista.'],
      ['Quante postazioni posso revisionare?', "Quante volete con iaai safe. La licenza fissa solo il numero di computer su cui è installato l'MCP."],
    ],
    dep_sur: 'Punto di partenza · gratuito',
    dep_t: '30 minuti per sapere a che punto siete',
    dep_p: 'Il risultato della vostra revisione iaai safe, tre priorità e la licenza adatta. Senza impegno.',
    dep_b: 'Chiedere un appuntamento per e-mail',
    dep_sujet: 'Punto di partenza di 30 minuti',
    dep_note: "Indicate la vostra organizzazione, il numero di dipendenti e due o tre fasce orarie che vi vanno bene.",
    commande_fr: "Gli ordini si fanno sulla pagina dell'MCP, per ora in francese.",
    legal: 'Condizioni di vendita professionali', mentions: 'Note legali', accueil: 'Home',
    legal_note: 'Fanno fede solo le condizioni di vendita professionali. iaai safe — Snouki.fr SAS.',
  },
  nl: {
    euros: (n) => `€ ${n.toLocaleString('nl-NL')}`,
    titre: 'Aanbod — iaai safe voor bedrijven en groepen',
    description: 'Aanbod van iaai safe voor bedrijven: gratis controle van de werkplekken, licenties voor de iaai MCP van € 2.900 tot € 24.900 excl. btw per jaar (50% korting het eerste jaar voor de eerste 10 klanten), begeleiding en opleiding door partners.',
    onglet: 'Aanbod',
    surtitre: 'Aanbod · bedrijven en groepen',
    h1: 'Voer AI stap voor stap in, zonder dat uw gegevens naar buiten gaan',
    chapeau: 'Een gratis controle van uw werkplekken, een licentie om het project te sturen en partners die u begeleiden en uw teams opleiden.',
    voir: 'De licenties bekijken', depart_b: '30 gratis minuten boeken',
    tuiles: [['Controle iaai safe', 'Gratis', 'Onbeperkt aantal werkplekken'], ['Pro · aanbevolen', null, 'excl. btw per jaar, introductie'], ['Startgesprek', '30 min', 'Gratis, vrijblijvend'], ['Opleiding', 'Partner', 'Qualiopi-gecertificeerde aanbieder']],
    lic_sur: 'Licenties iaai MCP · prijs excl. btw per jaar',
    lic_t: 'Een licentie naar de omvang van uw groep',
    lic_note: 'Introductieaanbod: 50% korting het eerste jaar voor de eerste 10 klanten, in ruil voor uw feedback. Het aantal werkplekken dat iaai safe controleert is nooit beperkt; het vermelde aantal is het aantal computers waarop de MCP is geïnstalleerd.',
    recommande: 'Aanbevolen',
    decouverte: ['Kennismaking', 'Voor iedereen', 'Gratis', ['Demo met een fictieve groep', 'Het volledige traject om te ontdekken', '1 werkplek'], 'De MCP ontdekken'],
    noms: { essentiel: 'Essentiel', pro: 'Pro', groupe: 'Groupe' },
    cibles: { essentiel: 'Minder dan 250 medewerkers · 1 entiteit', pro: '250 tot 5.000 medewerkers · tot 10 entiteiten', groupe: 'Meer dan 5.000 medewerkers of 10 entiteiten' },
    contenus: {
      essentiel: ['Volledig traject in 13 stappen', 'Behoeften en AI-profielen', 'Verbruik en doorgerekende scenario’s', 'Documenten in Word en Markdown'],
      pro: ['Alles van Essentiel', 'Gegenereerde en gecontroleerde instellingen', 'Projecten en capaciteitsplan', 'Grafieken voor het comité'],
      groupe: ['Alles van Pro', 'Afgeschermde dochterondernemingen', 'Onbeperkt aantal entiteiten', 'Ondersteuning met voorrang'],
    },
    postes: (n) => `${n} werkplekken`,
    barre: 'Normale prijs, vanaf het tweede jaar en na de eerste 10 klanten',
    commander: 'Bestellen (pagina in het Frans)',
    choix_t: 'Welke licentie past bij u?',
    effectif: 'Aantal medewerkers', entites: 'Aantal entiteiten (bedrijven, dochters)', parametrage: 'Wij willen de instellingen van onze AI-tools klaar om te installeren',
    conseil: 'Aanbevolen licentie:',
    acc_sur: 'Begeleiding · met onze partners',
    acc_t: 'Geen extra abonnement. U kiest de opdracht.',
    acc_p: 'Snouki verkoopt de licentie en coördineert. Workshops, controles en opleidingen worden verzorgd door onafhankelijke partners, die in elke offerte worden genoemd. Op offerte, vrijblijvend.',
    forfaits: [
      ['Afbakeningsworkshop voor het comité', 'Een dag om reikwijdte, prioriteiten en scenario vast te leggen.', 'Partner-consultant · op offerte'],
      ['Controle van de instellingen', 'Controle van de gegenereerde bestanden voordat uw beheerder ze installeert.', 'Partner-consultant · op offerte'],
      ['Controle van register, DPIA, notitie voor de OR', 'De ontwerpdocumenten van de MCP, gevalideerd door een professional.', 'Partner-FG of jurist · op offerte'],
      ['Bewustwording en opleiding per beroep', 'AI-geletterdheid (artikel 4 van de AI-verordening), daarna opleiding per beroep.', 'Qualiopi-gecertificeerde partner · op offerte'],
      ['Kwartaalopvolging', 'Nieuwe controle van de werkplekken en evaluatie van stap 13: audits, opleiding, preventie.', 'Snouki en partner · op offerte'],
    ],
    partout_sur: 'Altijd inbegrepen',
    partout_t: 'Wat nooit verandert, welk aanbod ook',
    partout: [
      ['Uw gegevens blijven bij u', 'De MCP draait op de computer van de projectleider. Alleen de activering wisselt een licentienummer uit.'],
      ['Een controleerbare berekening', 'Scores, kosten en autonomieniveaus komen uit vastgelegde regels. De AI schrijft, ze beslist niet.'],
      ['Genereren, nooit toepassen', 'Instellingen worden gemaakt en gecontroleerd; uw beheerder installeert ze.'],
      ['Mensen eerst', 'We beschrijven hoe beroepen veranderen. We beoordelen, rangschikken of selecteren nooit een persoon.'],
    ],
    faq_t: 'Voordat u kiest',
    faq: [
      ['Waar begin ik, vrijblijvend?', 'Start de gratis controle iaai safe op uw werkplekken en vraag dan het startgesprek van 30 minuten aan: we lezen het resultaat samen en halen er drie prioriteiten uit.'],
      ['Wie verzorgt de begeleiding en opleiding?', 'Onafhankelijke partners: een Qualiopi-gecertificeerde opleider, FG’s of juristen, implementatieconsultants. Financiering hangt af van de aanbieder en uw situatie.'],
      ['Geeft de MCP juridisch advies?', 'Nee. Hij past gepubliceerde regels toe en maakt ontwerpdocumenten die uw FG of een jurist moet valideren.'],
      ['Hoeveel werkplekken kan ik controleren?', 'Zoveel als u wilt met iaai safe. De licentie bepaalt alleen het aantal computers waarop de MCP is geïnstalleerd.'],
    ],
    dep_sur: 'Startgesprek · gratis',
    dep_t: '30 minuten om te weten waar u staat',
    dep_p: 'Het resultaat van uw controle iaai safe, drie prioriteiten en de licentie die bij u past. Vrijblijvend.',
    dep_b: 'Een afspraak aanvragen per e-mail',
    dep_sujet: 'Startgesprek van 30 minuten',
    dep_note: 'Vermeld uw organisatie, het aantal medewerkers en twee of drie momenten die u schikken.',
    commande_fr: 'Bestellen gaat via de MCP-pagina, voorlopig in het Frans.',
    legal: 'Verkoopvoorwaarden voor bedrijven', mentions: 'Juridische informatie', accueil: 'Home',
    legal_note: 'Alleen de verkoopvoorwaarden voor bedrijven zijn bindend. iaai safe — Snouki.fr SAS.',
  },
};

const liste = (xs) => `<ul class="liste oui">${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

function carteLicence(t, o, num) {
  return `      <article id="offre-${o.id}" class="licence${o.recommande ? ' recommande' : ''}">
        ${o.recommande ? `<p class="pastille">${esc(t.recommande)}</p>` : ''}<p class="numero">0${num}</p>
        <h3>${esc(t.noms[o.id])}</h3>
        <p class="cible">${esc(t.cibles[o.id])}</p>
        <p class="prix"><s title="${esc(t.barre)}">${esc(t.euros(o.normal))}</s> ${esc(t.euros(o.lancement))}</p>
        ${liste([...t.contenus[o.id], t.postes(o.postes)])}
        <a class="bouton${o.recommande ? ' principal' : ''}" href="../mcp.html#commander">${esc(t.commander)}</a>
      </article>`;
}

function page(l) {
  const t = T[l];
  const pro = LICENCES.find((o) => o.recommande);
  const tuiles = t.tuiles.map(([e, v, p], i) => `<div class="tuile${i === 1 ? ' forte' : ''}"><span>${esc(e)}</span><strong>${esc(v || t.euros(pro.lancement))}</strong><small>${esc(p)}</small></div>`).join('');
  const d = t.decouverte;
  const mail = `mailto:${CONTACT}?subject=${encodeURIComponent(t.dep_sujet)}`;
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' https://stats.taomillesimes.com; script-src 'self' https://stats.taomillesimes.com; connect-src https://stats.taomillesimes.com; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${esc(t.titre)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="stylesheet" href="../style.css?v=2026120506">
<link rel="stylesheet" href="../mcp.css?v=2026120506">
<link rel="stylesheet" href="../offres.css?v=2026120505">
<script src="../stats.js" defer></script>
<script src="../offres.js?v=2026120505" defer></script>
<link rel="icon" href="../logo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
${tete({ titre: t.titre, description: t.description, chemin: `offres/${l}.html`, langue: l, sujet: `https://iaaisafe.com/mcp.html#mcp`, noeuds: [MCP],
  langues: Object.fromEntries(Object.keys(NOMS).map((x) => [x, `offres/${x}.html`])) })}
</head>
<body>
${entete(l, 'offres', '../', choixLangue(l, (x) => `${x}.html`))}
<main class="offres-page">
  <section class="cadre accroche avec-image">
    <div>
      <p class="surtitre">${esc(t.surtitre)}</p>
      <h1>${esc(t.h1)}</h1>
      <p class="chapeau">${esc(t.chapeau)}</p>
      <div class="boutons"><a class="bouton principal" href="#licences">${esc(t.voir)}</a><a class="bouton" href="#depart">${esc(t.depart_b)}</a></div>
    </div>
    <div class="tuiles">${tuiles}</div>
  </section>

  <section class="cadre" id="licences">
    <p class="surtitre">${esc(t.lic_sur)}</p>
    <h2>${esc(t.lic_t)}</h2>
    <p class="petit">${esc(t.lic_note)}</p>
    <div class="grille licences">
      <article class="licence">
        <p class="numero">01</p>
        <h3>${esc(d[0])}</h3>
        <p class="cible">${esc(d[1])}</p>
        <p class="prix">${esc(d[2])}</p>
        ${liste(d[3])}
        <a class="bouton" href="../mcp.html">${esc(d[4])}</a>
      </article>
${LICENCES.map((o, i) => carteLicence(t, o, i + 2)).join('\n')}
    </div>
    ${t.commande_fr ? `<p class="petit">${esc(t.commande_fr)}</p>` : ''}
  </section>

  <section class="cadre" id="choisir">
    <h2>${esc(t.choix_t)}</h2>
    <div class="formulaire">
      <label>${esc(t.effectif)}<input id="c-effectif" type="number" min="1" value="500" inputmode="numeric"></label>
      <label>${esc(t.entites)}<input id="c-entites" type="number" min="1" value="1" inputmode="numeric"></label>
      <label class="case"><input id="c-parametrage" type="checkbox"> ${esc(t.parametrage)}</label>
      <p class="conseil" id="conseil" role="status" data-prefixe="${esc(t.conseil)}" data-noms="${esc(JSON.stringify(t.noms))}">${esc(t.conseil)} ${esc(t.noms.pro)}</p>
    </div>
  </section>

  <section class="cadre">
    <div class="bloc-partenaires">
      <div>
        <p class="surtitre">${esc(t.acc_sur)}</p>
        <h2>${esc(t.acc_t)}</h2>
        <p class="petit">${esc(t.acc_p)}</p>
      </div>
      <div class="forfaits">
${t.forfaits.map(([h, p, qui]) => `        <article><h3>${esc(h)}</h3><p>${esc(p)}</p><p class="qui">${esc(qui)}</p></article>`).join('\n')}
      </div>
    </div>
  </section>

  <section class="cadre">
    <p class="surtitre">${esc(t.partout_sur)}</p>
    <h2>${esc(t.partout_t)}</h2>
    <div class="grille quatre partout">
${t.partout.map(([h, p]) => `      <div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('\n')}
    </div>
  </section>

  <section class="cadre questions">
    <h2>${esc(t.faq_t)}</h2>
${t.faq.map(([q, r]) => `    <details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join('\n')}
  </section>

  <section class="cadre" id="depart">
    <div class="bloc-depart">
      <p class="surtitre">${esc(t.dep_sur)}</p>
      <h2>${esc(t.dep_t)}</h2>
      <p>${esc(t.dep_p)}</p>
      <div class="boutons"><a class="bouton principal" href="${esc(mail)}">${esc(t.dep_b)}</a></div>
      <p class="petit">${esc(t.dep_note)} <a href="mailto:${CONTACT}">${CONTACT}</a></p>
    </div>
  </section>
</main>
<footer class="bas">
  <div class="cadre">
    <p><a href="../">${esc(t.accueil)}</a> · <a href="../legal/${l}/cgv-pro.html">${esc(t.legal)}</a> · <a href="../legal/${l}/mentions-legales.html">${esc(t.mentions)}</a></p>
    <p>${esc(t.legal_note)}</p>
  </div>
</footer>
</body>
</html>
`;
}

fs.mkdirSync(SORTIE, { recursive: true });
for (const l of Object.keys(NOMS)) fs.writeFileSync(path.join(SORTIE, `${l}.html`), page(l));
fs.writeFileSync(path.join(SORTIE, 'index.html'), page('fr'));
console.log(`${Object.keys(NOMS).length + 1} pages écrites dans site/offres/`);
