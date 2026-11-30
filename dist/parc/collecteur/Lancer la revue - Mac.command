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
echo
echo "Étape suivante : dans la page qui s'ouvre, cliquez sur « Lancer la revue » puis chargez inventaire.json (sélectionné dans le Finder)."
[ -f diagnostic.html ] && /usr/bin/open diagnostic.html
/usr/bin/open -R inventaire.json
