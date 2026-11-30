#!/bin/sh
# Produit la page de résultats prête à lire : copie de diagnostic.html avec l'inventaire du poste
# intégré comme simple donnée JSON (type application/json : jamais exécutée par le navigateur).
#   integrer.sh <diagnostic.html> <inventaire.json> <revue.html>
{ cat "$1"; printf '<script type="application/json" id="inventaire-integre">'; sed 's#</#<\\/#g' "$2"; printf '</script>\n'; } > "$3"
