# Signer et notariser l'app Mac

Avec une app signée par SnoukiTeam et vérifiée par Apple (notarisation), le Mac ouvre « Lancer la revue iaai safe » sans l'avertissement « développeur non identifié ». À faire une fois, puis `bash outils/signer-mac.sh` à chaque version.

## 1. Créer le certificat « Developer ID Application » (une fois)

Le trousseau ne contient aujourd'hui qu'un certificat « Apple Development », qui ne sert qu'aux essais. Pour distribuer hors App Store, il faut un **Developer ID Application** (inclus dans l'abonnement Apple Developer ; seul le titulaire du compte peut le créer) :

Xcode › Réglages › Comptes › votre compte › **Gérer les certificats…** › **+** › **Developer ID Application**.

Vérification :

```bash
security find-identity -v -p codesigning
```

Une ligne « Developer ID Application: … » doit apparaître.

## 2. Enregistrer les identifiants de notarisation (une fois)

Créez un **mot de passe pour app** sur https://account.apple.com (Connexion et sécurité › Mots de passe pour app), puis, dans le Terminal :

```bash
xcrun notarytool store-credentials iaai-safe-notarisation --apple-id <votre identifiant Apple> --team-id <identifiant d'équipe à 10 caractères>
```

La commande demande le mot de passe pour app et le range dans le trousseau. Il n'est écrit nulle part ailleurs.

## 3. Signer, notariser, publier (à chaque version)

```bash
npm run construire
bash outils/signer-mac.sh
gh release upload v0.2.0 dist/mac/iaai-safe-mac.dmg dist/mac/iaai-safe-mac.dmg.sha256 -R SnoukiTeam/iaai-safe
```

Puis relancer VirusTotal sur le `.dmg` et mettre à jour le lien et le score dans `site/index.html`, `README.md` et `site/llms.txt`.

## Ce que fait l'app

Elle contient le collecteur `collecte_poste_macos.js`, la liste `chemins-poste.json` et la page `diagnostic.html`. Au lancement : elle montre la liste de ce qui sera regardé, demande l'accord, écrit `Documents/iaai safe/inventaire.json`, ouvre la page et sélectionne le fichier dans le Finder. Aucun accès réseau, aucun droit administrateur, aucune autorisation d'automatisation demandée.

## Windows

Le compte Google ne permet pas de signer pour Windows. Il faut un certificat de signature de code (autorité de certification, ou Azure Trusted Signing) pour signer `collecte_poste_windows.ps1` ; le lanceur `.cmd` ne peut pas être signé.
