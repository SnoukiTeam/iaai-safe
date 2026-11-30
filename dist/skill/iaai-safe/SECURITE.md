# Sécurité · Security

## Ce que fait le code livré

- `dist/diagnostic.html` contient tout : moteur, référentiel, textes, interface, style. Il ne charge **aucune** ressource extérieure.
- Une politique de sécurité du contenu (CSP) déclarée dans la page n'autorise que le script et le style intégrés, identifiés par leur empreinte SHA-256, et **interdit toute connexion sortante** (`default-src 'none'`). Même un script modifié ne pourrait rien envoyer.
- Les textes saisis ou importés sont insérés comme texte, jamais comme HTML.
- Aucun stockage dans le navigateur : rien ne reste sur l'appareil, sauf le fichier que vous choisissez d'enregistrer.

## Ce qu'il ne fait jamais

Aucun appel réseau, aucun `eval`, aucune fonction créée dynamiquement, aucun code obfusqué, aucun binaire. Ces interdits sont vérifiés automatiquement par `npm run securite` à chaque fabrication.

## Vérifier votre copie

Comparez l'empreinte de votre fichier avec celle de `dist/EMPREINTES.txt` :

```bash
shasum -a 256 dist/diagnostic.html
```

Sous Windows : `certutil -hashfile dist\diagnostic.html SHA256`.

La fabrication est reproductible : `npm run construire` à partir des mêmes sources donne la même empreinte.

## Signaler une faille

Ouvrez un signalement privé via l'onglet *Security* du dépôt GitHub (« Report a vulnerability »). Merci de ne pas publier la faille avant sa correction.

## À venir

Signature des versions, analyse VirusTotal publiée pour chaque version, audit de sécurité indépendant.

---

**English.** The delivered page is a single self-contained file. Its Content Security Policy blocks all outbound connections and allows only the embedded script and style by hash. No network calls, no `eval`, no dynamic code, no browser storage; these rules are checked automatically by `npm run securite`. Verify your copy against `dist/EMPREINTES.txt`. Report vulnerabilities privately through GitHub's *Security* tab.
