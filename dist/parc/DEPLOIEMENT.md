# Revue de parc : guide de déploiement

*Pour le service informatique. English summary at the end.*

La revue de parc examine les postes de vos collaborateurs avec le même script en lecture seule que la revue individuelle. Chaque poste dépose un petit fichier (noms d'outils et de réglages, jamais de contenu) dans un dossier de l'entreprise ; une synthèse est ensuite calculée sur place. **Rien ne sort de l'entreprise**, et le script n'a aucune fonction réseau.

## 0. Avant toute campagne : le cadre juridique (France)

Examiner les postes des salariés est un moyen de contrôle, même sans lire leurs contenus.

1. **Consulter le CSE avant la campagne** (Code du travail, article L2312-38) : modèle dans `modeles/consultation-cse-parc.md`.
2. **Informer chaque collaborateur avant** (article L1222-4 et RGPD, articles 13 et 14) : modèle dans `modeles/note-information-salaries.md`.
3. **Inscrire la campagne au registre des traitements** et vérifier avec le DPO s'il faut une analyse d'impact.
4. **Limiter** : accès aux inventaires réservé à l'équipe sécurité, suppression après la campagne (par exemple 3 mois).

## 1. Prérequis

| Où | Quoi |
|---|---|
| Chaque poste | **Rien à installer.** Une version du script existe pour chaque système, avec l'outil déjà présent : macOS → `collecte_poste_macos.js` (JavaScript lancé par `osascript`, fourni avec macOS) ; Windows → `collecte_poste_windows.ps1` (Windows PowerShell 5.1, fourni avec Windows 10 et 11) ; Linux → `collecte_poste.py` (Python 3.8+, généralement présent). Les trois lisent la même liste et produisent le même inventaire, vérifié par des tests de parité. |
| Chaque poste | Le dossier `collecteur/` (le script du système et `chemins-poste.json`, qui doit rester à côté de lui), copié par exemple dans `/Library/Application Support/diagnostic-ia/` (macOS) ou `C:\Program Files\diagnostic-ia\` (Windows). |
| Un partage de l'entreprise | Un dossier où **les utilisateurs peuvent déposer mais pas lire** les fichiers des autres, et que l'équipe sécurité peut lire. |
| Le poste d'analyse | **Un navigateur** et ce dossier `parc/` (la page `diagnostic.html`). Node.js n'est utile que pour automatiser la synthèse en ligne de commande. |

Vérifiez l'intégrité des fichiers avec `EMPREINTES.txt` (`shasum -a 256 <fichier>`), et ajoutez si besoin leurs empreintes à la liste d'autorisation de votre EDR.

### Essayer d'abord sur votre propre poste

Le dossier `collecteur/` contient aussi des **lanceurs à double-cliquer** : `Lancer la revue - Mac.command`, `Lancer la revue - Windows.cmd`, `lancer-revue-linux.sh`. Chacun ouvre une invite dans le bon dossier, montre ce qui sera regardé, demande l'accord, puis écrit `inventaire.json` à côté. Utile pour l'équipe informatique avant la campagne, ou pour un collaborateur qui veut faire la revue lui-même.

Pour le parc entier, on ne double-clique pas : c'est votre outil de déploiement qui lance le script, sans fenêtre, comme décrit au point 3.

## 2. La clé de parc

Une clé secrète, propre à l'entreprise, sert à pseudonymiser les postes : chaque fichier s'appelle `inventaire-P-xxxxxxxxxxxx.json`, sans nom de machine ni de personne.

```bash
openssl rand -base64 32          # macOS, Linux
```

```powershell
$o = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($o); [Convert]::ToBase64String($o)   # Windows
```

Conservez-la dans le coffre de secrets de votre outil de déploiement ; transmettez-la au script par la variable d'environnement `DIAG_IA_CLE_PARC`. Avec elle, l'équipe sécurité retrouve l'identifiant d'un poste précis :

```bash
osascript -l JavaScript collecte_poste_macos.js --cle-parc "<clé>" --identifiant-pour <NOM-DE-LA-MACHINE> <identifiant-utilisateur>
```

(Sous Windows : `powershell -File collecte_poste_windows.ps1 --cle-parc "<clé>" --identifiant-pour …` ; sous Linux : `python3 collecte_poste.py …`. Les trois donnent le même identifiant.)

## 3. Lancer le script dans la session de chaque collaborateur

Les configurations d'IA sont rangées dans le dossier de chaque utilisateur : le script doit tourner **en tant qu'utilisateur connecté**, pas en administrateur parcourant tous les dossiers.

### L'étiquette de service (facultative, recommandée)

Pour obtenir les chiffres **par service** (Ventes, Comptabilité…), donnez à chaque poste l'étiquette du groupe de déploiement auquel il appartient : option `--service "<nom>"` ou variable d'environnement `DIAG_IA_SERVICE`. Prenez le nom de groupe que votre outil connaît déjà : groupe Intune, groupe intelligent Jamf, unité d'organisation de l'annuaire. L'étiquette fait 60 caractères au plus (lettres, chiffres, espaces et `. & ' ( ) / - _`) ; une étiquette refusée arrête le script avec le code 2, sans rien déposer.

- **Jamais un nom de personne** : l'étiquette est celle d'un groupe, la même pour tous ses postes.
- **Seuil de 5 postes** : la synthèse ne nomme un service que s'il compte au moins 5 postes ; les plus petits sont regroupés sous « autres services ». Ainsi, aucun chiffre ne permet de remonter à une personne.
- Sans étiquette, tout fonctionne comme avant : les chiffres restent globaux.

### macOS avec Jamf Pro

Politique avec un script (les scripts Jamf tournent en root : on bascule vers l'utilisateur connecté ; la clé est passée en paramètre 4, l'étiquette de service en paramètre 5 — une politique par groupe intelligent) :

```bash
#!/bin/bash
UTILISATEUR=$(stat -f%Su /dev/console)
[ "$UTILISATEUR" = "root" ] && exit 0
sudo -u "$UTILISATEUR" env DIAG_IA_CLE_PARC="$4" DIAG_IA_SERVICE="$5" /usr/bin/osascript -l JavaScript \
  "/Library/Application Support/diagnostic-ia/collecte_poste_macos.js" --parc "/Volumes/diagnostic-ia"
```

### macOS avec Intune

Script shell (Appareils › macOS › Scripts), réglage **« Exécuter le script en tant qu'utilisateur connecté : Oui »** :

```bash
#!/bin/bash
DIAG_IA_CLE_PARC="<clé>" /usr/bin/osascript -l JavaScript \
  "/Library/Application Support/diagnostic-ia/collecte_poste_macos.js" --parc "/Volumes/diagnostic-ia" --service "<groupe Intune>"
```

(Un script par groupe Intune, chacun avec son étiquette.)

### Windows avec Intune

Script PowerShell (Appareils › Windows › Scripts), réglage **« Exécuter ce script avec les informations d'identification de l'utilisateur connecté : Oui »** :

```powershell
$env:DIAG_IA_CLE_PARC = "<clé>"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\Program Files\diagnostic-ia\collecte_poste_windows.ps1" --parc "\\serveur\diagnostic-ia$" --service "<groupe Intune>"
```

`-ExecutionPolicy Bypass` ne vaut que pour ce lancement et ne change aucun réglage du poste. Si votre politique impose des scripts signés, signez `collecte_poste_windows.ps1` avec le certificat de code de l'entreprise (`Set-AuthenticodeSignature`) et retirez cette option.

### Windows avec une stratégie de groupe

Script d'ouverture de session : Configuration utilisateur › Stratégies › Paramètres Windows › Scripts (ouverture/fermeture de session) › onglet « Scripts PowerShell », avec le script `collecte_poste_windows.ps1` et les paramètres `--parc \\serveur\diagnostic-ia$` ; la clé est fournie par la variable d'environnement `DIAG_IA_CLE_PARC` (préférences de stratégie de groupe › Environnement). Pour l'étiquette, une stratégie par unité d'organisation, avec `--service "<nom de l'unité>"` dans les paramètres ou la variable `DIAG_IA_SERVICE`.

### Linux

Tâche lancée dans la session de chaque utilisateur (par exemple un service utilisateur systemd ou votre outil de gestion de configuration), avec la même commande `python3 … --parc <partage> --service "<groupe>"`.

## 4. La synthèse du parc

Sur le poste d'analyse, une fois les inventaires déposés, **ouvrez `diagnostic.html`** (dans ce dossier) et cliquez sur **« Service informatique : synthèse d'un parc »** :

1. **Choisir le dossier des inventaires** : le dossier du partage (ou une copie). Seuls les fichiers `inventaire-P-….json` sont retenus.
2. Facultatif : **les réponses de l'organisation** (`organisation.json` : pays et réponses aux 5 questions clés, valables pour toute l'organisation ; modèle dans `modeles/organisation.json`).
3. Facultatif, à partir de la deuxième campagne : **la synthèse précédente** (`parc-resultat.json`) pour voir l'évolution.
4. **Calculer la synthèse** : les chiffres clés, les dangers par nombre de postes, le tableau par service (si les postes portent une étiquette) et les postes à corriger s'affichent. Trois boutons enregistrent :
   - `parc.md` : rapport complet pour l'équipe sécurité (dangers, outils d'IA du parc, postes à corriger sous leur identifiant, plan d'action, obligations, ce qui n'a pas été vérifié) ;
   - `direction-parc.md` : une page pour la direction, sans aucun poste nommé ;
   - `parc-resultat.json` : à garder pour la campagne suivante.

**Projet IA accompagné par le MCP iaai** : le fichier `parc-resultat.json` peut être transmis tel quel à l'assistant, qui l'importe (outil `importer_revue_parc`) pour l'état des lieux du projet et la comparaison des revues. Seuls les noms d'outils, les contrôles et les nombres sont repris : jamais un identifiant de poste, et jamais un service de moins de 5 postes.

Tout est calculé dans le navigateur : la page n'a aucun accès réseau (sa politique de sécurité l'interdit) et ne fait que lire les fichiers choisis.

**Détail d'un poste à corriger** (chemins, serveurs, étapes) : dans la même page, « Lancer la revue », puis chargez son fichier `inventaire-P-….json`. Pour retrouver de quel poste il s'agit, l'équipe sécurité recalcule l'identifiant avec la clé (point 2).

**En ligne de commande** (automatisation, avec Node.js 18+) :

```bash
node parc.js /chemin/du/partage --organisation organisation.json --langue fr \
  --rapport parc.md --direction direction-parc.md --resultat parc-2026-11.json [--precedent parc-2026-10.json]
node rapport.js --inventaire /chemin/du/partage/inventaire-P-xxxxxxxxxxxx.json --rapport poste.md
```

## 5. Ce que la campagne ne couvre pas

- Les **conversations** avec les IA : exports personnels, ou outils de conformité des offres entreprise.
- Les **smartphones** : utilisez l'inventaire d'applications de votre outil de gestion de flotte.
- La liste macOS d'**accès complet au disque**, les extensions de navigateur, les IA intégrées aux logiciels en ligne, les configurations propres à chaque projet.

---

## English summary

1. Consult employee representatives and inform staff first (templates in `modeles/`).
2. Deploy `collecteur/` to each computer (nothing to install: macOS uses `osascript`, Windows uses built-in PowerShell 5.1, Linux uses Python); create a drop-only share.
3. Generate a company key; pass it as `DIAG_IA_CLE_PARC`.
4. Run the collector with `--parc <share>` **as the signed-in user** (Jamf: `sudo -u` the console user; Intune: "run as signed-in user"; GPO: logon script):
   add `--service "<deployment group>"` (or `DIAG_IA_SERVICE`) for per-department figures — a group name, never a person; departments under 5 computers are grouped;
   macOS `osascript -l JavaScript collecte_poste_macos.js`, Windows `powershell -NoProfile -ExecutionPolicy Bypass -File collecte_poste_windows.ps1`, Linux `python3 collecte_poste.py`.
5. On the analysis computer, open `diagnostic.html` › "IT team: summary of a fleet of computers", choose the share folder (plus `organisation.json` and the previous result if any) and save the three reports. Nothing to install; `node parc.js` remains available for automation.
