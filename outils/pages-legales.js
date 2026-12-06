#!/usr/bin/env node
/**
 * Pages légales d'iaai safe Famille et du MCP iaai : documentation/legal/<langue>/<page>.md → site/legal/<langue>/<page>.html.
 * Sans dépendance (petit convertisseur Markdown : titres, paragraphes, listes, tableaux, citations, gras, italique,
 * code, liens). Même feuille de style que la page d'accueil ; aucun script (CSP stricte), aucun cookie.
 * Usage : node outils/pages-legales.js
 * @author gh@snouki.fr
 * @copyright 2026 Snouki.fr - iaai safe
 * @license Proprietary
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { entete, choixLangue } = require('./navigation');
const { tete } = require('./metadonnees');
const DESCRIPTIONS = require('./descriptions-legales');

const RACINE = path.join(__dirname, '..');
const SOURCES = path.join(RACINE, 'documentation', 'legal');
const SORTIE = path.join(RACINE, 'site', 'legal');
const LANGUES = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', nl: 'Nederlands' };
const PAGES_FAMILLE = ['conditions', 'cgv', 'confidentialite', 'cookies', 'mentions-legales', 'suppression-compte'];
const PAGES_MCP = ['cgv-pro', 'licence-mcp'];                       // offre professionnelle : CGV pro et licence
const PIED_MCP = ['cgv-pro', 'licence-mcp', 'confidentialite', 'mentions-legales'];
const PAGES = [...PAGES_FAMILLE, ...PAGES_MCP];
const BAS = {
  fr: 'iaai safe Famille est édité par Snouki.fr SAS. La version française fait foi.',
  en: 'iaai safe Famille is published by Snouki.fr SAS. The French version prevails.',
  de: 'iaai safe Famille wird von Snouki.fr SAS herausgegeben. Maßgeblich ist die französische Fassung.',
  es: 'iaai safe Famille es editado por Snouki.fr SAS. Prevalece la versión francesa.',
  it: 'iaai safe Famille è pubblicato da Snouki.fr SAS. Fa fede la versione francese.',
  nl: 'iaai safe Famille wordt uitgegeven door Snouki.fr SAS. De Franse versie is rechtsgeldig.',
};
const BAS_MCP = {
  fr: 'Le MCP iaai est édité par Snouki.fr SAS. Contact : contact@iaaisafe.com. La version française fait foi.',
  en: 'The iaai MCP is published by Snouki.fr SAS. Contact: contact@iaaisafe.com. The French version prevails.',
  de: 'Der iaai MCP wird von Snouki.fr SAS herausgegeben. Kontakt: contact@iaaisafe.com. Maßgeblich ist die französische Fassung.',
  es: 'El MCP iaai es editado por Snouki.fr SAS. Contacto: contact@iaaisafe.com. Prevalece la versión francesa.',
  it: 'Il MCP iaai è pubblicato da Snouki.fr SAS. Contatto: contact@iaaisafe.com. Fa fede la versione francese.',
  nl: 'De iaai MCP wordt uitgegeven door Snouki.fr SAS. Contact: contact@iaaisafe.com. De Franse versie is rechtsgeldig.',
};

const echapper = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function enLigne(texte) {
  const codes = [];
  let s = texte.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = echapper(s)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => {
    const c = codes[i];
    if (/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(c)) return `<a href="mailto:${c}">${c}</a>`;
    if (/^https?:\/\/\S+$/.test(c)) return `<a href="${echapper(c)}">${echapper(c)}</a>`;
    return `<code>${echapper(c)}</code>`;
  });
}

function versHtml(md) {
  const lignes = md.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  let titre = '';
  const cellules = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => enLigne(c.trim()));
  while (i < lignes.length) {
    const l = lignes[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) {
      const n = m[1].length;
      if (n === 1 && !titre) titre = m[2].replace(/[*`]/g, '');
      out.push(`<h${n}>${enLigne(m[2])}</h${n}>`); i++; continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^\s*\|/.test(l) && i + 1 < lignes.length && /^\s*\|?\s*:?-{2,}/.test(lignes[i + 1])) {
      const tete = cellules(l); i += 2;
      const corps = [];
      while (i < lignes.length && /^\s*\|/.test(lignes[i])) corps.push(cellules(lignes[i++]));
      out.push('<div class="tableau"><table><thead><tr>' + tete.map((c) => `<th>${c}</th>`).join('') + '</tr></thead><tbody>'
        + corps.map((r) => '<tr>' + r.map((c) => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    if (/^>/.test(l)) {
      const bloc = [];
      while (i < lignes.length && /^>/.test(lignes[i])) bloc.push(lignes[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${versHtml(bloc.join('\n')).html}</blockquote>`); continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ordonnee = /^\s*\d+\./.test(l);
      const items = [];   // éléments de liste : lignes de suite recollées avant conversion
      while (i < lignes.length && (/^\s*([-*]|\d+\.)\s+/.test(lignes[i]) || (/^\s{2,}\S/.test(lignes[i]) && items.length))) {
        if (/^\s*([-*]|\d+\.)\s+/.test(lignes[i])) items.push(lignes[i].replace(/^\s*([-*]|\d+\.)\s+/, ''));
        else items[items.length - 1] += ' ' + lignes[i].trim();
        i++;
      }
      const b = ordonnee ? 'ol' : 'ul';
      out.push(`<${b}>` + items.map((t) => `<li>${enLigne(t)}</li>`).join('') + `</${b}>`); continue;
    }
    const para = [];
    while (i < lignes.length && lignes[i].trim() && !/^(#{1,4}\s|>|\s*([-*]|\d+\.)\s+|\s*\||-{3,}\s*$)/.test(lignes[i])) {
      para.push(lignes[i].trim()); i++;
    }
    if (!para.length) { out.push(`<p>${enLigne(l.trim())}</p>`); i++; continue; }
    // deux espaces ou ligne « **Libellé :** valeur » : retour à la ligne conservé
    const texte = para.map((t, k) => (k === 0 ? '' : /^\*\*[^*]+\*\*/.test(t) && (/^\*\*[^*]+:\*\*/.test(t) || /^\*\*/.test(para[k - 1])) ? '\u0001' : ' ') + t).join('');
    out.push(`<p>${enLigne(texte).replace(/\u0001/g, '<br>')}</p>`);   // « **Libellé :** » ou suite de lignes en gras : retour à la ligne ; gras en milieu de phrase : rien
  }
  return { html: out.join('\n'), titre };
}

function page(langue, nom, corps, titre, titres) {
  const mcp = PAGES_MCP.includes(nom);
  const titreComplet = /iaai safe/i.test(titre) ? titre : `${titre} — iaai safe`;
  if (!DESCRIPTIONS[nom] || !DESCRIPTIONS[nom][langue]) throw new Error(`Description absente : ${langue}/${nom} (outils/descriptions-legales.js)`);
  const autres = (mcp ? PIED_MCP : PAGES_FAMILLE).map((p) => (p === nom ? `<strong>${echapper(titres[p])}</strong>` : `<a href="${p}.html">${echapper(titres[p])}</a>`)).join(' · ');
  return `<!doctype html>
<html lang="${langue}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>${echapper(titreComplet)}</title>
<meta name="description" content="${echapper(DESCRIPTIONS[nom][langue])}">
<link rel="stylesheet" href="../../style.css?v=2026120609">
<link rel="icon" href="../../logo.svg" type="image/svg+xml">
${tete({ titre: titreComplet, description: DESCRIPTIONS[nom][langue], chemin: `legal/${langue}/${nom}.html`, langue, type: 'article',
  langues: Object.fromEntries(Object.keys(LANGUES).map((l) => [l, `legal/${l}/${nom}.html`])) })}
</head>
<body>
${entete(langue, mcp ? 'mcp' : '', '../../', choixLangue(langue, (l) => `../${l}/${nom}.html`))}
<main class="cadre legal">
${corps}
</main>
<footer class="bas">
  <div class="cadre">
    <p>${autres}</p>
    <p>${(mcp ? BAS_MCP : BAS)[langue]}</p>
  </div>
</footer>
</body>
</html>
`;
}

let nb = 0;
const manquants = [];
for (const langue of Object.keys(LANGUES)) {
  const docs = {};
  for (const p of PAGES) {
    const f = path.join(SOURCES, langue, `${p}.md`);
    if (!fs.existsSync(f)) { manquants.push(`${langue}/${p}`); continue; }
    const md = fs.readFileSync(f, 'utf8');
    if (/canalplace/i.test(md)) throw new Error(`« CanalPlace » encore présent dans ${langue}/${p}.md`);
    docs[p] = versHtml(md);
  }
  const titres = Object.fromEntries(PAGES.map((p) => [p, (docs[p]?.titre || p).split(' — ')[0]]));   // titre court pour le pied de page
  fs.mkdirSync(path.join(SORTIE, langue), { recursive: true });
  for (const [p, d] of Object.entries(docs)) {
    fs.writeFileSync(path.join(SORTIE, langue, `${p}.html`), page(langue, p, d.html, d.titre, titres));
    nb++;
  }
}
console.log(`${nb} pages écrites dans site/legal/` + (manquants.length ? ` — manquantes : ${manquants.join(', ')}` : ''));
if (manquants.length) process.exitCode = 1;
