/**
 * En-tête commun du site iaaisafe.com : quatre onglets (iaai safe, Famille, MCP iaai, Offres) et le menu « Se connecter »
 * (appli web de la famille, espace client du MCP). Utilisé par les générateurs (page-famille.js, page-tarifs.js,
 * pages-legales.js) ; les pages écrites à la main (index.html, mcp*.html) en portent une copie en français : toute
 * évolution de cet en-tête se reporte aussi dans ces pages et dans les clés nav_* de site/mcp-espace.js.
 * Sans script : le menu « Se connecter » est un <details>, compatible avec la CSP des pages légales (aucun script).
 */
'use strict';

const LANGUES = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', nl: 'Nederlands' };
const APPLI_WEB = 'https://iaaisafe.com/app/';
// Contact direct dans l'en-tête, collé à gauche de « Se connecter » (demande du PO, 6 déc. 2026, comme wearekind.ai) :
// appel, et prise de rendez-vous par le formulaire site/rendez-vous/ (courriel à l'équipe via l'API).
const TELEPHONE = '+33 6 37 08 37 08';
const TEL_LIEN = 'tel:+33637083708';
const CONTACT = 'contact@iaaisafe.com';

const NAV = {
  fr: { appel_c: 'Appeler', rdv_c: 'Rendez-vous', appel: 'Nous appeler', rdv: 'Prendre rendez-vous', offres: 'Offres', produits: 'Produits', famille: 'Famille', connexion: 'Se connecter', app: 'iaai safe Famille', app_d: 'Appli web des parents et des enfants', espace: 'MCP iaai', espace_d: 'Espace client : licences, postes, factures', page: 'Dans cette page', langue: 'Langue' },
  en: { appel_c: 'Call', rdv_c: 'Meeting', appel: 'Call us', rdv: 'Book a meeting', offres: 'Offers', produits: 'Products', famille: 'Family', connexion: 'Sign in', app: 'iaai safe Famille', app_d: 'Web app for parents and children', espace: 'iaai MCP', espace_d: 'Customer area: licences, workstations, invoices', page: 'On this page', langue: 'Language' },
  de: { appel_c: 'Anrufen', rdv_c: 'Termin', appel: 'Anrufen', rdv: 'Termin vereinbaren', offres: 'Angebote', produits: 'Produkte', famille: 'Familie', connexion: 'Anmelden', app: 'iaai safe Famille', app_d: 'Web-App für Eltern und Kinder', espace: 'iaai MCP', espace_d: 'Kundenbereich: Lizenzen, Arbeitsplätze, Rechnungen', page: 'Auf dieser Seite', langue: 'Sprache' },
  es: { appel_c: 'Llamar', rdv_c: 'Cita', appel: 'Llamarnos', rdv: 'Pedir cita', offres: 'Ofertas', produits: 'Productos', famille: 'Familia', connexion: 'Iniciar sesión', app: 'iaai safe Famille', app_d: 'App web para padres e hijos', espace: 'MCP iaai', espace_d: 'Área de cliente: licencias, puestos, facturas', page: 'En esta página', langue: 'Idioma' },
  it: { appel_c: 'Chiamare', rdv_c: 'Appuntamento', appel: 'Chiamateci', rdv: 'Prendere appuntamento', offres: 'Offerte', produits: 'Prodotti', famille: 'Famiglia', connexion: 'Accedi', app: 'iaai safe Famille', app_d: 'App web per genitori e figli', espace: 'MCP iaai', espace_d: 'Area clienti: licenze, postazioni, fatture', page: 'In questa pagina', langue: 'Lingua' },
  nl: { appel_c: 'Bellen', rdv_c: 'Afspraak', appel: 'Bel ons', rdv: 'Afspraak maken', offres: 'Aanbod', produits: 'Producten', famille: 'Gezin', connexion: 'Inloggen', app: 'iaai safe Famille', app_d: 'Web-app voor ouders en kinderen', espace: 'iaai MCP', espace_d: 'Klantenomgeving: licenties, werkplekken, facturen', page: 'Op deze pagina', langue: 'Taal' },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * @param {string} l       langue de la page
 * @param {string} actif   'safe' | 'famille' | 'mcp' | 'offres' | '' (onglet mis en avant)
 * @param {string} racine  chemin relatif vers la racine du site ('', '../', '../../')
 * @param {string} [sous]  contenu de la seconde ligne (choix de langue, ancres de la page), déjà en HTML
 */
function entete(l, actif, racine, sous) {
  const t = NAV[l];
  const onglet = (cle, href, texte) => `<a href="${href}"${cle === actif ? ' aria-current="page"' : ''}>${texte}</a>`;
  return `<header class="haut">
  <div class="cadre barre">
    <a class="marque" href="${racine || './'}"><img src="${racine}logo.svg" alt="" width="40" height="40"><span>iaai&nbsp;safe</span></a>
    <nav class="onglets" aria-label="${esc(t.produits)}">${onglet('safe', racine || './', 'iaai&nbsp;safe')}${onglet('famille', `${racine}famille/${l}.html`, esc(t.famille))}${onglet('mcp', `${racine}mcp.html`, 'MCP&nbsp;iaai')}${onglet('offres', `${racine}offres/${l}.html`, esc(t.offres))}</nav>
    <div class="contact-rapide">
      <a class="appel" href="${TEL_LIEN}" title="${TELEPHONE}" aria-label="${esc(t.appel)} ${TELEPHONE}"><span class="long">${esc(t.appel)}</span><span class="numero" aria-hidden="true">${TELEPHONE.replace(/ /g, '&nbsp;')}</span><span class="court">${esc(t.appel_c)}</span></a>
      <a class="rdv" href="${racine}rendez-vous/${l}.html"><span class="long">${esc(t.rdv)}</span><span class="court">${esc(t.rdv_c)}</span></a>
    <details class="connexion">
      <summary>${esc(t.connexion)}</summary>
      <div class="menu">
        <a href="${APPLI_WEB}"><strong>${esc(t.app)}</strong><span>${esc(t.app_d)}</span></a>
        <a href="${racine}mcp-espace.html"><strong>${esc(t.espace)}</strong><span>${esc(t.espace_d)}</span></a>
      </div>
    </details>
    </div>
  </div>${sous ? `
  <div class="cadre sous-barre">${sous}</div>` : ''}
</header>`;
}

/** Seconde ligne : choix de langue. lien(x) donne l'adresse de la page dans la langue x. */
function choixLangue(l, lien) {
  const liens = Object.keys(LANGUES).map((x) => (x === l ? `<strong lang="${x}">${LANGUES[x]}</strong>`
    : `<a href="${lien(x)}" lang="${x}" hreflang="${x}">${LANGUES[x]}</a>`)).join(' · ');
  return `<nav aria-label="${esc(NAV[l].langue)}">${liens}</nav>`;
}

module.exports = { LANGUES, NAV, APPLI_WEB, TELEPHONE, TEL_LIEN, entete, choixLangue, esc };
