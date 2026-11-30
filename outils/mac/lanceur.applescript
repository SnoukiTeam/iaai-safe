-- iaai safe — app Mac « Lancer la revue » (signée et notarisée par outils/signer-mac.sh).
-- Elle lance le collecteur en lecture seule posé dans l'app (collecte_poste_macos.js),
-- montre d'abord ce qui sera regardé, demande l'accord, puis écrit l'inventaire dans
-- Documents/iaai safe/ et ouvre la page de résultats. Aucun accès réseau, aucun droit administrateur.

on run
	set collecteur to POSIX path of (path to resource "collecte_poste_macos.js")
	set page to POSIX path of (path to resource "diagnostic.html")
	set integrer to POSIX path of (path to resource "integrer.sh")
	set plan to do shell script "/usr/bin/osascript -l JavaScript " & quoted form of collecteur & " --plan"
	display dialog "REVUE LOCALE DES RISQUES DE L'IA — rien n'est envoyé, rien n'est modifié." & return & return & plan buttons {"Annuler", "Lancer la revue"} default button "Lancer la revue" cancel button "Annuler" with title "iaai safe" with icon note
	set dossier to (POSIX path of (path to documents folder)) & "iaai safe/"
	do shell script "/bin/mkdir -p " & quoted form of dossier
	set sortie to dossier & "inventaire.json"
	do shell script "/usr/bin/osascript -l JavaScript " & quoted form of collecteur & " --sortie " & quoted form of sortie
	set revue to dossier & "revue.html"
	do shell script "/bin/sh " & quoted form of integrer & " " & quoted form of page & " " & quoted form of sortie & " " & quoted form of revue
	do shell script "/usr/bin/open " & quoted form of revue
end run
