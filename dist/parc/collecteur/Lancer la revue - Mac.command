#!/bin/bash
# Double-cliquez sur ce fichier : il ouvre le Terminal dans ce dossier et lance la revue de ce Mac.
# Lecture seule, aucun accès réseau. Il lance uniquement collecte_poste_macos.js (à côté de lui).
cd "$(dirname "$0")" || exit 1
clear
echo "REVUE LOCALE DES RISQUES DE L'IA — rien n'est envoyé, rien n'est modifié."
echo
/usr/bin/osascript -l JavaScript collecte_poste_macos.js --plan
echo
read -r -p "Lancer la revue de ce Mac ? (O/N) " REPONSE
case "$REPONSE" in
  [oOyY]*) ;;
  *) echo "Revue annulée. Rien n'a été lu."; exit 0 ;;
esac
/usr/bin/osascript -l JavaScript collecte_poste_macos.js --sortie inventaire.json || { echo "La revue n'a pas pu se terminer."; exit 1; }
# Page de résultats prête : diagnostic.html avec l'inventaire intégré (donnée JSON, jamais exécutée).
{ cat diagnostic.html; printf '<script type="application/json" id="inventaire-integre">'; sed 's#</#<\\/#g' inventaire.json; printf '</script>\n'; } > revue.html
echo
echo "Revue terminée : vos résultats s'ouvrent dans le navigateur (revue.html)."
/usr/bin/open revue.html
