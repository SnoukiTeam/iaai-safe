#!/usr/bin/env node
/**
 * Métadonnées du site iaaisafe.com, pour les moteurs de recherche et les assistants IA : balises de partage
 * (Open Graph, Twitter), adresse canonique, langues, et données structurées schema.org (JSON-LD) décrivant l'éditeur et
 * les trois produits. Utilisé par les générateurs (page-famille.js, page-tarifs.js) ; lancé seul
 * (node outils/metadonnees.js), il réécrit le bloc situé entre <!-- meta:debut --> et <!-- meta:fin --> des pages
 * écrites à la main (index.html, mcp.html).
 * Le JSON-LD est un bloc de données (type application/ld+json) : le navigateur ne l'exécute pas, la CSP reste stricte.
 * Prix et engagements : les mêmes que les pages (CGV famille, page MCP) ; une évolution se reporte ici.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SITE = 'https://iaaisafe.com';
const IMAGE = `${SITE}/apercu-iaai-safe-bouclier.png`;
const LOCALES = { fr: 'fr_FR', en: 'en_GB', de: 'de_DE', es: 'es_ES', it: 'it_IT', nl: 'nl_NL' };
const VERSION = require('../package.json').version;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const EDITEUR = {
  '@type': 'Organization', '@id': `${SITE}/#editeur`, name: 'Snouki.fr SAS', alternateName: ['Snouki', 'SnoukiTeam'],
  url: 'https://www.snouki.fr', logo: `${SITE}/logo-1024.png`, email: 'contact@iaaisafe.com', vatID: 'FR63882650062',
  address: { '@type': 'PostalAddress', streetAddress: '110, avenue Jean-Baptiste Clément', postalCode: '92100',
    addressLocality: 'Boulogne-Billancourt', addressCountry: 'FR' },
  sameAs: ['https://github.com/SnoukiTeam/iaai-safe', 'https://www.snouki.fr'],
};
const SITE_WEB = { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: 'iaai safe', publisher: { '@id': `${SITE}/#editeur` },
  inLanguage: Object.keys(LOCALES) };

const REVUE = {
  '@type': 'SoftwareApplication', '@id': `${SITE}/#revue`, name: 'iaai safe', alternateName: 'Revue locale iaai safe',
  description: "Revue locale et gratuite des risques de l'IA sur un ordinateur : quelle IA peut lire tous les fichiers, où des clés d'accès sont écrites en clair, quel agent agit sans validation, quelles données ont déjà été confiées à l'IA. Rien ne quitte l'ordinateur. Kit entreprise pour tout un parc (Intune, Jamf, stratégie de groupe).",
  applicationCategory: 'SecurityApplication', operatingSystem: 'macOS, Windows, Linux', softwareVersion: VERSION,
  url: `${SITE}/`, downloadUrl: `${SITE}/telecharger/iaai-safe-mac.zip`, isAccessibleForFree: true,
  license: 'https://github.com/SnoukiTeam/iaai-safe/blob/main/LICENCE.md', inLanguage: ['fr', 'en'],
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: { '@id': `${SITE}/#editeur` },
};

const FAMILLE_DESC = {
  fr: "IA conversationnelle pour les enfants de 8 à 16 ans, dans un cadre protégé. Les parents règlent les séances et reçoivent les signaux importants, sans lire les conversations. Appli web, iPhone, iPad et Android. 14 jours d'essai gratuit sans carte.",
  en: 'Conversational AI for children aged 8 to 16, in a protected setting. Parents set the sessions and receive the important signals, without reading the conversations. Web app, iPhone, iPad and Android. 14-day free trial, no card.',
  de: 'Gesprächs-KI für Kinder von 8 bis 16 Jahren in einem geschützten Rahmen. Eltern legen die Nutzungszeiten fest und erhalten die wichtigen Signale, ohne die Gespräche zu lesen. Web-App, iPhone, iPad und Android. 14 Tage kostenlos testen, ohne Karte.',
  es: 'IA conversacional para niños de 8 a 16 años, en un entorno protegido. Los padres ajustan las sesiones y reciben las señales importantes, sin leer las conversaciones. App web, iPhone, iPad y Android. 14 días de prueba gratis sin tarjeta.',
  it: 'IA conversazionale per ragazzi dagli 8 ai 16 anni, in un ambiente protetto. I genitori regolano le sessioni e ricevono i segnali importanti, senza leggere le conversazioni. App web, iPhone, iPad e Android. 14 giorni di prova gratuita senza carta.',
  nl: 'Conversationele AI voor kinderen van 8 tot 16 jaar, in een beschermde omgeving. Ouders stellen de sessies in en krijgen de belangrijke signalen, zonder de gesprekken te lezen. Web-app, iPhone, iPad en Android. 14 dagen gratis proberen, zonder kaart.',
};
const mensuel = (nom, prix) => ({ '@type': 'Offer', name: nom, price: prix, priceCurrency: 'EUR',
  priceSpecification: { '@type': 'UnitPriceSpecification', price: prix, priceCurrency: 'EUR', unitCode: 'MON', valueAddedTaxIncluded: true },
  url: `${SITE}/tarifs/fr.html`, eligibleRegion: 'EU' });
function famille(l) {
  return {
    '@type': 'SoftwareApplication', '@id': `${SITE}/famille/#appli`, name: 'iaai safe Famille', description: FAMILLE_DESC[l],
    applicationCategory: 'EducationalApplication', operatingSystem: 'iOS, iPadOS, Android, Web',
    url: `${SITE}/famille/${l}.html`, installUrl: `${SITE}/app/`, inLanguage: Object.keys(LOCALES),
    audience: { '@type': 'PeopleAudience', suggestedMinAge: 8, suggestedMaxAge: 16 },
    offers: [mensuel('Abonnement de base (1 parent, 1 enfant)', '9.99'), mensuel('Enfant ou parent en plus', '2.99'), mensuel('200 messages par jour', '2.99')],
    publisher: { '@id': `${SITE}/#editeur` },
  };
}

const HT = (nom, prix) => ({ '@type': 'Offer', name: nom, price: prix, priceCurrency: 'EUR', availability: 'https://schema.org/PreOrder',
  priceSpecification: { '@type': 'UnitPriceSpecification', price: prix, priceCurrency: 'EUR', unitCode: 'ANN', valueAddedTaxIncluded: false },
  url: `${SITE}/mcp.html#offres` });
const MCP = {
  '@type': 'SoftwareApplication', '@id': `${SITE}/mcp.html#mcp`, name: 'MCP iaai',
  description: "Assistant installé sur le poste de la personne qui pilote le projet IA d'un groupe : audit des postes et des besoins, profils d'IA par personne, consommation et scénarios chiffrés, choix de l'IA, réglages préparés et vérifiés, documents RGPD, AI Act et CSE. Les données du groupe restent sur le poste où le MCP est installé.",
  applicationCategory: 'BusinessApplication', operatingSystem: 'macOS, Windows', url: `${SITE}/mcp.html`, inLanguage: 'fr',
  offers: [HT('Essentiel (moins de 250 salariés, 1 entité, 2 postes) — offre de lancement, 1re année', '1450'),
    HT('Pro (250 à 5 000 salariés, jusqu\'à 10 entités, 5 postes) — offre de lancement, 1re année', '4950'),
    HT('Groupe (plus de 5 000 salariés ou plus de 10 entités, 15 postes) — offre de lancement, 1re année', '12450')],
  publisher: { '@id': `${SITE}/#editeur` },
};

/** Balises de tête communes. o : { titre, description, chemin, langue, langues (chemins par langue), type, noeuds } */
function tete(o) {
  const url = `${SITE}/${o.chemin}`;
  const autres = o.langues ? Object.entries(o.langues).filter(([l]) => l !== o.langue) : [];
  const ld = { '@context': 'https://schema.org', '@graph': [EDITEUR, SITE_WEB,
    { '@type': 'WebPage', '@id': `${url}#page`, url, name: o.titre, description: o.description, inLanguage: o.langue,
      isPartOf: { '@id': `${SITE}/#site` }, ...(o.sujet ? { about: { '@id': o.sujet } } : {}) },
    ...(o.noeuds || [])] };
  return [
    '<!-- meta:debut -->',
    `<link rel="canonical" href="${url}">`,
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
    '<meta name="author" content="Snouki.fr SAS">',
    '<meta name="theme-color" content="#0b5cad">',
    `<link rel="alternate" type="text/plain" href="${SITE}/llms.txt" title="Fiche pour les assistants IA">`,
    `<meta property="og:type" content="${o.type || 'website'}">`,
    '<meta property="og:site_name" content="iaai safe">',
    `<meta property="og:title" content="${esc(o.titre)}">`,
    `<meta property="og:description" content="${esc(o.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${LOCALES[o.langue]}">`,
    ...autres.map(([l]) => `<meta property="og:locale:alternate" content="${LOCALES[l]}">`),
    `<meta property="og:image" content="${IMAGE}">`,
    '<meta property="og:image:width" content="1280">',
    '<meta property="og:image:height" content="640">',
    '<meta property="og:image:alt" content="iaai safe">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(o.titre)}">`,
    `<meta name="twitter:description" content="${esc(o.description)}">`,
    `<meta name="twitter:image" content="${IMAGE}">`,
    ...(o.langues ? Object.entries(o.langues).map(([l, c]) => `<link rel="alternate" hreflang="${l}" href="${SITE}/${c}">`) : []),
    ...(o.langues && o.langues.fr ? [`<link rel="alternate" hreflang="x-default" href="${SITE}/${o.langues.fr}">`] : []),
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
    '<!-- meta:fin -->',
  ].join('\n');
}

module.exports = { tete, famille, REVUE, MCP, SITE };

// Pages écrites à la main : leur bloc de métadonnées est réécrit entre les deux marqueurs.
if (require.main === module) {
  const PAGES = {
    'index.html': { titre: "iaai safe — Êtes-vous en sécurité avec l'IA ?", chemin: '', langue: 'fr', sujet: `${SITE}/#revue`, noeuds: [REVUE],
      description: "Revue gratuite des risques de l'IA sur votre ordinateur : quelle IA lit vos fichiers, où traînent vos clés, quel agent agit sans demander. Rien n'est envoyé." },
    'mcp.html': { titre: "MCP iaai — mettre l'IA en place dans un groupe", chemin: 'mcp.html', langue: 'fr', sujet: `${SITE}/mcp.html#mcp`, noeuds: [MCP],
      description: "Le MCP iaai guide pas à pas la mise en place de l'IA dans un groupe : audit des postes et des besoins, scénarios chiffrés, choix de l'IA, réglages préparés. Vos données restent chez vous." },
  };
  for (const [f, o] of Object.entries(PAGES)) {
    const p = path.join(__dirname, '..', 'site', f);
    const s = fs.readFileSync(p, 'utf8');
    const a = s.indexOf('<!-- meta:debut -->'), b = s.indexOf('<!-- meta:fin -->');
    if (a < 0 || b < 0) throw new Error(`Marqueurs meta absents de ${f}`);
    fs.writeFileSync(p, s.slice(0, a) + tete(o) + s.slice(b + '<!-- meta:fin -->'.length));
  }
  console.log(`Métadonnées réécrites dans ${Object.keys(PAGES).join(', ')}`);
}
