#!/usr/bin/env node
/*
 * Ajoute une preuve à une exigence, dans saisie.json, sans copier le fichier :
 * seuls son nom, sa taille, la date et son empreinte SHA-256 sont notés.
 *
 *   node preuve.js saisie.json GOUV-03 charte-ia-signee.pdf
 *   node preuve.js saisie.json --verifier GOUV-03 charte-ia-signee.pdf
 *
 * --verifier recalcule l'empreinte et dit si le fichier est identique à celui noté.
 * Aucune dépendance, aucun accès réseau.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function sha256(fichier) {
  return crypto.createHash('sha256').update(fs.readFileSync(fichier)).digest('hex');
}

function main(argv) {
  const verifier = argv.includes('--verifier');
  const args = argv.filter((a) => a !== '--verifier');
  const [saisieChemin, exigence, fichier] = args;
  if (!saisieChemin || !exigence || !fichier) {
    console.error('Usage : node preuve.js saisie.json EXIGENCE fichier   |   node preuve.js saisie.json --verifier EXIGENCE fichier');
    return 2;
  }
  const brut = JSON.parse(fs.readFileSync(saisieChemin, 'utf8'));
  const saisie = brut.format === 'diagnostic-ia/1' ? brut.saisie : brut;
  saisie.preuves = saisie.preuves || {};
  const empreinte = sha256(fichier);
  if (verifier) {
    const trouve = (saisie.preuves[exigence] || []).find((p) => p.sha256 === empreinte);
    console.log(trouve ? `Identique à la preuve notée le ${trouve.date} (${trouve.nom}).` : 'Aucune preuve notée ne correspond à ce fichier : il a changé ou n\'a pas été joint.');
    return trouve ? 0 : 1;
  }
  saisie.preuves[exigence] = saisie.preuves[exigence] || [];
  saisie.preuves[exigence].push({ nom: path.basename(fichier).slice(0, 120), taille: fs.statSync(fichier).size, sha256: empreinte, date: new Date().toISOString().slice(0, 10) });
  fs.writeFileSync(saisieChemin, JSON.stringify(brut, null, 2));
  console.log(`Preuve ajoutée à ${exigence} : ${path.basename(fichier)} (SHA-256 ${empreinte.slice(0, 16)}…).`);
  return 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
