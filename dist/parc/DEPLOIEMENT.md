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
| Chaque poste | **Python 3.8 ou plus.** macOS : fourni avec les outils de ligne de commande Xcode, ou à déployer par votre MDM. Windows : à déployer (par exemple `winget install Python.Python.3.12` depuis Intune ou votre catalogue logiciel). Linux : généralement présent. |
| Chaque poste | Le dossier `collecteur/` (deux fichiers : `collecte_poste.py`, `chemins-poste.json`), copié par exemple dans `/Library/Application Support/diagnostic-ia/` (macOS) ou `C:\Program Files\diagnostic-ia\` (Windows). |
| Un partage de l'entreprise | Un dossier où **les utilisateurs peuvent déposer mais pas lire** les fichiers des autres, et que l'équipe sécurité peut lire. |
| Le poste d'analyse | **Node.js 18 ou plus**, et ce dossier `parc/`. |

Vérifiez l'intégrité des fichiers avec `EMPREINTES.txt` (`shasum -a 256 <fichier>`), et ajoutez si besoin leurs empreintes à la liste d'autorisation de votre EDR.

## 2. La clé de parc

Une clé secrète, propre à l'entreprise, sert à pseudonymiser les postes : chaque fichier s'appelle `inventaire-P-xxxxxxxxxxxx.json`, sans nom de machine ni de personne.

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

Conservez-la dans le coffre de secrets de votre outil de déploiement ; transmettez-la au script par la variable d'environnement `DIAG_IA_CLE_PARC`. Avec elle, l'équipe sécurité retrouve l'identifiant d'un poste précis :

```bash
python3 collecte_poste.py --cle-parc "<clé>" --identifiant-pour <NOM-DE-LA-MACHINE> <identifiant-utilisateur>
```

## 3. Lancer le script dans la session de chaque collaborateur

Les configurations d'IA sont rangées dans le dossier de chaque utilisateur : le script doit tourner **en tant qu'utilisateur connecté**, pas en administrateur parcourant tous les dossiers.

### macOS avec Jamf Pro

Politique avec un script (les scripts Jamf tournent en root : on bascule vers l'utilisateur connecté ; la clé est passée en paramètre 4) :

```bash
#!/bin/bash
UTILISATEUR=$(stat -f%Su /dev/console)
[ "$UTILISATEUR" = "root" ] && exit 0
sudo -u "$UTILISATEUR" env DIAG_IA_CLE_PARC="$4" /usr/bin/python3 \
  "/Library/Application Support/diagnostic-ia/collecte_poste.py" --parc "/Volumes/diagnostic-ia"
```

### macOS avec Intune

Script shell (Appareils › macOS › Scripts), réglage **« Exécuter le script en tant qu'utilisateur connecté : Oui »** :

```bash
#!/bin/bash
DIAG_IA_CLE_PARC="<clé>" /usr/bin/python3 \
  "/Library/Application Support/diagnostic-ia/collecte_poste.py" --parc "/Volumes/diagnostic-ia"
```

### Windows avec Intune

Script PowerShell (Appareils › Windows › Scripts), réglage **« Exécuter ce script avec les informations d'identification de l'utilisateur connecté : Oui »** :

```powershell
$env:DIAG_IA_CLE_PARC = "<clé>"
py -3 "C:\Program Files\diagnostic-ia\collecte_poste.py" --parc "\\serveur\diagnostic-ia$"
```

### Windows avec une stratégie de groupe

Script d'ouverture de session : Configuration utilisateur › Stratégies › Paramètres Windows › Scripts (ouverture/fermeture de session), avec la même commande.

### Linux

Tâche lancée dans la session de chaque utilisateur (par exemple un service utilisateur systemd ou votre outil de gestion de configuration), avec la même commande `python3 … --parc <partage>`.

## 4. La synthèse du parc

Sur le poste d'analyse, une fois les inventaires déposés :

```bash
node parc.js /chemin/du/partage --organisation organisation.json --langue fr \
  --rapport parc.md --direction direction-parc.md --resultat parc-2026-11.json
```

- `organisation.json` contient le pays et les réponses aux 5 questions clés, valables pour toute l'organisation (modèle : `modeles/organisation.json`).
- `parc.md` : rapport complet pour l'équipe sécurité (dangers par nombre de postes, outils d'IA du parc, postes à corriger en priorité sous leur identifiant, plan d'action, obligations, ce qui n'a pas été vérifié).
- `direction-parc.md` : une page pour la direction, sans aucun poste nommé.
- Campagne suivante : ajoutez `--precedent parc-2026-11.json` pour voir l'évolution.

Détail d'un poste à corriger (chemins, serveurs, étapes) :

```bash
node rapport.js --inventaire /chemin/du/partage/inventaire-P-xxxxxxxxxxxx.json --rapport poste.md
```

## 5. Ce que la campagne ne couvre pas

- Les **conversations** avec les IA : exports personnels, ou outils de conformité des offres entreprise.
- Les **smartphones** : utilisez l'inventaire d'applications de votre outil de gestion de flotte.
- La liste macOS d'**accès complet au disque**, les extensions de navigateur, les IA intégrées aux logiciels en ligne, les configurations propres à chaque projet.

---

## English summary

1. Consult employee representatives and inform staff first (templates in `modeles/`).
2. Deploy `collecteur/` and Python 3.8+ to each computer; create a drop-only share.
3. Generate a company key; pass it as `DIAG_IA_CLE_PARC`.
4. Run `collecte_poste.py --parc <share>` **as the signed-in user** (Jamf: `sudo -u` the console user; Intune: "run as signed-in user"; GPO: logon script).
5. On the analysis computer: `node parc.js <share> --organisation organisation.json --rapport parc.md --direction direction-parc.md --resultat parc.json` (add `--precedent` next time).
