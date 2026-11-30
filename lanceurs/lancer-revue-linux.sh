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
# Page de résultats prête : diagnostic.html avec l'inventaire intégré (donnée JSON, jamais exécutée).
{ cat diagnostic.html; printf '<script type="application/json" id="inventaire-integre">'; sed 's#</#<\\/#g' inventaire.json; printf '</script>\n'; } > revue.html
echo
echo "Revue terminée : ouvrez revue.html dans votre navigateur pour voir vos résultats."
command -v xdg-open >/dev/null && xdg-open revue.html >/dev/null 2>&1 &
