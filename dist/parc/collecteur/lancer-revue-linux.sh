#!/bin/sh
# Lance la revue de ce poste Linux depuis ce dossier. Lecture seule, aucun accès réseau.
cd "$(dirname "$0")" || exit 1
echo "REVUE LOCALE DES RISQUES DE L'IA — rien n'est envoyé, rien n'est modifié."
echo
python3 collecte_poste.py --plan
echo
printf "Lancer la revue de ce poste ? (O/N) "
read -r REPONSE
case "$REPONSE" in
  [oOyY]*) ;;
  *) echo "Revue annulée. Rien n'a été lu."; exit 0 ;;
esac
python3 collecte_poste.py --sortie inventaire.json || exit 1
echo
echo "Étape suivante : ouvrez diagnostic.html, cliquez sur « Lancer la revue » puis chargez inventaire.json."
[ -f diagnostic.html ] && command -v xdg-open >/dev/null && xdg-open diagnostic.html >/dev/null 2>&1 &
