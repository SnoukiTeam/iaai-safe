# iaai safe — World model

*État au 30 novembre 2026 (version publiée v0.3.0). À lire en premier avant toute modification.*

Ce document décrit **ce qui dépend de quoi** : les composants, les formats de données qui circulent entre eux, les invariants à ne jamais casser, et pour chaque modification courante, **ce qu'il faut mettre à jour et quel test le vérifie**. Il complète [`ARCHITECTURE.md`](../ARCHITECTURE.md) (la cible et les principes) et [`SECURITE.md`](../SECURITE.md) (les garanties données aux utilisateurs).

---

## 1. En une phrase

Des **collecteurs en lecture seule** (un par système) produisent un inventaire du poste ; un **moteur déterministe** le confronte au **référentiel** et calcule score, dangers, plan et obligations ; une **page HTML hors ligne** (ou le skill, ou la ligne de commande) affiche le résultat. Rien ne sort du poste ; l'IA ne calcule jamais le score.

## 2. Composants

| Composant | Fichiers | Rôle | Sorties |
|---|---|---|---|
| Référentiel (source unique de vérité) | `referentiel/` : `meta.json`, `ia-web.json` (IA du navigateur, réglages d'entraînement, export), `coeur/*.json` (fuite, donnees, autres, usages, controles, actions, carte, pilotage), `packs/*.json` (ue, us, uk, ch, ca, generique, index), `chemins-poste.json`, `detecteurs.json`, `perimetre.json`, `renouvellement.json`, `fournisseurs.json`, `livrables.json`, `mobile.json`, `correspondances.json` | Questions, 14 contrôles automatiques, actions, packs juridiques, liste fermée des emplacements, motifs de détection | compilé par `outils/compiler.js` |
| Collecteur macOS | `collecteurs/collecte_poste_macos.js` (JavaScript pour `osascript`) | Inventaire du poste, sans rien installer | `inventaire-poste/1` |
| Collecteur Windows | `collecteurs/collecte_poste_windows.ps1` (PowerShell 5.1, UTF-8 avec BOM) | Idem ; mode guidé `--guide` ; arrêt expliqué (code 3) en mode restreint | `inventaire-poste/1` |
| Collecteur Linux / référence | `collecteurs/collecte_poste.py` (Python 3.8+) | Idem ; **implémentation de référence** pour la parité | `inventaire-poste/1` |
| Analyse des conversations | `collecteurs/analyse_export.py` et `moteur/detecteurs.js` (parité testée) | Données personnelles, sensibles, secrets dans un export ChatGPT / Claude / Gemini | `analyse-export/1` |
| Moteur | `moteur/moteur.js` (UMD : navigateur et Node) — `evaluer`, `comparer`, `choisirPack`, `evaluerCondition`, `tableauAcces` | Score, constats, carte des dangers, plan 30 jours, obligations, pilotage, preuves | résultat (objet) |
| Livrables | `moteur/livrables.js` — `dossierRgpd`, `donneesDirection`, `syntheseDirection`, `dossierPreuves` | Documents Markdown générés à partir du résultat | `.md` |
| Synthèse de parc | `moteur/parc-synthese.js` (UMD, pur) — `syntheseParc`, `comparerParc`, `rapportParc`, `directionParc` ; `moteur/parc.js` (ligne de commande Node) | Agrégation de N inventaires pseudonymisés | `parc/1`, `parc.md`, `direction-parc.md` |
| Rapport en ligne de commande | `moteur/rapport.js` | Utilisé par le skill et l'équipe informatique | `revue.md`, résumé chiffré |
| Preuves | `moteur/preuve.js` | Empreinte SHA-256 d'un document joint (jamais son contenu) | dossier de preuves |
| Page | `page/app.js`, `page/textes.json` (FR/EN), `page/style.css`, `page/modele.html` | Interface hors ligne ; 12 écrans (accueil, revue, questions, résultat, direction, mobile, preuves, **synthèse de parc**…) | `dist/diagnostic.html` (un seul fichier, CSP par empreintes) |
| App Mac signée | `outils/mac/lanceur.applescript`, `outils/signer-mac.sh`, `outils/mac/SIGNATURE.md` | App « Lancer la revue iaai safe » : plan, accord, revue, page ; signée Developer ID **snouki (AV96FHDKV5)**, notarisée par Apple | `dist/mac/iaai-safe-mac.dmg` (hors dépôt, publié dans les versions) |
| Page de résultats prête | `outils/mac/integrer.sh`, lanceurs `.command` / `.sh`, mode `--guide` du `.ps1` | Après la collecte, copie `diagnostic.html` en `revue.html` avec l'inventaire intégré (`<script type="application/json" id="inventaire-integre">`, jamais exécuté) ; la page démarre directement sur la revue | `revue.html` |
| Lanceurs | `lanceurs/Lancer la revue - Mac.command`, `Lancer la revue - Windows.cmd`, `lancer-revue-linux.sh` | Double-clic : plan, accord, revue, ouverture de la page | `inventaire.json` à côté |
| Skill | `skill/SKILL.md`, `skill/format-saisie.md` | Conduite par un agent IA (Claude Code et autres) | `dist/skill/iaai-safe/` |
| Kit entreprise | `parc/DEPLOIEMENT.md`, `parc/modeles/` (note salariés, consultation CSE, organisation.json) | Déploiement Jamf / Intune / GPO | `dist/parc/` |
| Site | `site/` (index.html, style.css, logo.svg, llms.txt, llms-full.txt) | iaaisafe.com | GitHub Pages |
| Fabrication et contrôles | `outils/` : `valider.js`, `compiler.js`, `construire.js`, `construire-skill.js`, `controle-securite.js`, `tester.js`, `tester_collecteurs.py`, `sources-packs.py` | `npm run tout` | `dist/` |
| Intégration continue | `.github/workflows/tests.yml`, `version.yml`, `site.yml` | Tests Linux / macOS / Windows ; publication des versions sur étiquette `v*` ; publication du site | Releases, Pages |

## 3. Formats de données (contrats entre composants)

| Format | Produit par | Lu par | Points sensibles |
|---|---|---|---|
| `inventaire-poste/1` | les 3 collecteurs | moteur, page, `rapport.js`, `parc-synthese.js` | **Identique** entre les 3 collecteurs (tests de parité). Ne contient que des noms et des nombres. `nom_poste` = nom court ; `null` en mode parc. Champs : `applications`, `commandes`, `configurations[].serveurs[]` (catégories, lanceur, version_epinglee, paquet, hote, portee_fichiers, chemins_autorises, variables, entetes), `reglages_agents`, `variables_cles`, `elements_regardes`, `erreurs` (`"illisible"`), `region_systeme`, `id_poste`, `mode`. |
| `analyse-export/1` | `analyse_export.py`, `detecteurs.js` | moteur, page | Comptes par catégorie ; détails = titre masqué, date, identifiant, jamais la valeur. |
| saisie (`diagnostic-ia/1` à l'export) | page, skill | moteur | `profil` (pays, taille, secteur), `reponses`, `usages`, `packReponses`, `iaWeb` (IA du navigateur déclarées : `id` de `referentiel/ia-web.json`, `compte` perso-gratuit / perso-payant / pro ; absent = non renseigné, `[]` = aucune). |
| `parc/1` | `parc-synthese.js` | page (évolution), `parc.js --precedent` | Aucun nom de poste ; identifiants `P-xxxxxxxxxxxx`. |
| Identifiant de parc | les 3 collecteurs | équipe sécurité (avec la clé) | `"P-" + HMAC-SHA256(clé, (nomCourt + "\n" + utilisateur).lower())[:12]` ; nom court = avant le premier `.` ; utilisateur = LOGNAME, USER, LNAME, USERNAME. |

## 4. Invariants (à ne jamais casser)

1. **Rien ne sort** : aucun appel réseau dans le code livré. Vérifié par `outils/controle-securite.js` (interdits par langage : Python, JavaScript du moteur, JXA avec liste blanche de classes Foundation, PowerShell, lanceurs).
2. **Liste fermée** : les collecteurs ne lisent que `chemins-poste.json` ; aucun parcours de dossier.
3. **Jamais une valeur** : ni clé, ni mot de passe, ni contenu ; `paquet_lance` saute la valeur des options inconnues (`--token XXX`).
4. **L'IA ne calcule jamais le score** : seul le moteur.
5. **Une seule écriture de fichier** par collecteur (le fichier de sortie choisi).
6. **CSP stricte** de la page : `default-src 'none'`, script et style par empreinte SHA-256.
7. **Mention de licence** au pied de chaque écran et rapport : « iaai safe — © SnoukiTeam — Licence Snouki 1.0 » (l'ancienne mention « Diagnostic des usages de l'IA » reste valable).
8. **Parité des collecteurs** : même inventaire et même identifiant de parc sur les 3 systèmes.
9. **Le site mesure, l'outil jamais** : la mesure d'audience Matomo ne concerne que `site/` ; `controle-securite.js` continue d'interdire tout réseau dans l'outil.
10. **Données privées hors dépôt** : `CADRAGE.md` et `communication/` sont ignorés par git ; aucune donnée personnelle dans le dépôt public.

## 5. Carte d'impact : « si je modifie X, je dois aussi… »

| Je modifie… | Je dois aussi… | Vérifié par |
|---|---|---|
| un emplacement dans `chemins-poste.json` | rien dans les collecteurs (ils lisent la liste) ; vérifier le `--plan` | `tester_collecteurs.py` (Mac en local, Windows en CI) |
| la logique d'un collecteur (masquage, TOML, serveurs, portée, réglages) | **porter la même modification dans les 3 collecteurs** | `TestPariteMacos`, `TestPariteWindows` (GitHub Actions) |
| le collecteur PowerShell | garder l'encodage UTF-8 **avec BOM** ; renvoyer les tableaux avec `,` (pas de déroulement) ; pas de `GetFullPath` (noms courts) ; pas de cmdlet interdite | `controle-securite.js`, CI Windows |
| un champ de `inventaire-poste/1` | moteur (`faits`), page (affichage), `rapport.js`, `parc-synthese.js`, format dans `skill/format-saisie.md` | `tester.js` (35 tests), parité |
| un contrôle (`coeur/controles.json`) | textes FR/EN, action liée (`coeur/actions.json`), carte (`coeur/carte.json`) si danger nouveau | `valider.js`, `tester.js` |
| un pack juridique (`packs/*.json`) | `packs/index.json` ; garder `danger`, `sanction`, `reference` ; mention « non relu par un juriste » | `valider.js`, `sources-packs.py` |
| un texte d'interface | `page/textes.json` **en FR et en EN** | `valider.js` |
| le moteur | rien d'autre si les formats ne changent pas ; sinon la carte ci-dessus | `tester.js` (10 entreprises fictives) |
| la synthèse de parc | `parc-synthese.js` seulement (la page et `parc.js` l'importent) | `tester.js` (test parc) |
| une nouvelle version publiée (étiquette `v*`) | relancer VirusTotal sur les zips, puis remplacer le lien et le score dans `site/index.html`, `README.md`, `site/llms.txt`, `communication/post-linkedin.md` | contrôle manuel |
| un fichier livré (nouveau script, nouveau dossier) | listes de copie dans `outils/construire-skill.js` (skill, revue-locale, parc) ; règles de `controle-securite.js` | `npm run tout` |
| le nom ou la mention | `LICENCE.md`, `page/textes.json` (`mention_licence`, `titre`), `skill/SKILL.md`, README, site, notes de version | recherche de l'ancien nom |
| le site | `site/` ; publication automatique | workflow `site` |

## 6. Fabrication, publication, mise en ligne

- **Local** : `npm run tout` = valider → tests moteur + collecteurs → fabriquer page, skill, prompts, `dist/revue-locale`, `dist/parc` → contrôle de sécurité.
- **CI à chaque poussée** (`tests.yml`) : Linux (`npm run tout`), macOS (parité osascript), Windows (parité PowerShell 5.1, lanceur, mode restreint).
- **Version** : `git tag -a vX.Y.Z && git push origin vX.Y.Z` → `version.yml` publie (puis, sur le Mac qui détient le certificat : `bash outils/signer-mac.sh` et `gh release upload vX.Y.Z dist/mac/iaai-safe-mac.dmg dist/mac/iaai-safe-mac.dmg.sha256`) `revue-locale.zip`, `parc.zip`, `skill-iaai-safe.zip`, `diagnostic.html`, `EMPREINTES-SHA256.txt`. Le bouton « Télécharger » pointe sur `releases/latest/download/…`.
- **Site** : toute poussée dans `site/` → `site.yml` → GitHub Pages → **https://iaaisafe.com** (HTTPS forcé).
- **DNS (OVH)** : `iaaisafe.com` → 4 A + 4 AAAA GitHub Pages, `www` CNAME `snoukiteam.github.io.`, MX et SPF OVH conservés (courriel Zimbra). `iaaisafe.net` et `www.iaaisafe.net` → redirection vers `https://iaaisafe.com` (activation côté OVH en attente au 30/11).
- **Dépôt** : `github.com/SnoukiTeam/iaai-safe` (public ; l'ancienne adresse `diagnostic-usages-ia` redirige).

## 7. Dépendances extérieures

| Dépendance | Usage | Risque |
|---|---|---|
| GitHub (dépôt, Actions, Releases, Pages) | code, tests, téléchargements, site | indisponibilité ; renommer le dépôt casse la redirection si un dépôt reprend l'ancien nom |
| OVH | domaines iaaisafe.com / .net, DNS, courriel | renouvellement novembre 2027 |
| Google Search Console (compte Google de l'éditeur) | propriété de domaine iaaisafe.com, validée par l'entrée DNS TXT `google-site-verification` chez OVH ; `site/sitemap.xml`, `site/robots.txt` | ne pas supprimer l'entrée TXT (sinon la propriété est perdue) |
| Matomo (stats.taomillesimes.com, site **3**, sur le NAS via tunnel Cloudflare) | audience du **site** iaaisafe.com uniquement (`site/stats.js`) : sans cookie, IP tronquées (2 octets), « Ne pas me suivre » respecté, téléchargements .dmg/.zip comptés | ne jamais l'ajouter à `diagnostic.html` ni aux collecteurs (invariant « rien ne sort ») ; CSP du site à garder alignée |
| VirusTotal | analyse des fichiers publiés (v0.3.0 : revue-locale.zip 0/65, iaai-safe-mac.zip et parc.zip sans alerte) ; le lien figure sur le site, le README et `llms.txt` | **à refaire à chaque nouvelle version, puis mettre à jour le lien partout** (les empreintes changent) |
| Aucune bibliothèque | — | le code n'a aucune dépendance npm ni pip |

## 8. Ce qui reste ouvert

- Signature Mac : **faite** pour v0.2.0. Certificat Developer ID Application « snouki » (AV96FHDKV5, expire le 30/12/2027) dans le trousseau ; notarisation par clé d'API App Store Connect (profil `iaai-safe-notarisation`, clé QDSSUNF32U, fichier rangé dans `/Volumes/docker/secrets/iaai-safe/`). `iaai-safe-mac.zip` servi par **iaaisafe.com/telecharger/** (et `.dmg` dans les versions) (Chrome bloque comme « non confirmé » un .dmg venu du serveur de stockage de GitHub) et publié dans la version v0.2.0 et sur le NAS (`/Volumes/docker/iaaisafe/versions/`). À chaque version : `npm run construire && bash outils/signer-mac.sh`, puis `gh release upload`. Reste à sauvegarder la clé privée du certificat (export .p12 depuis Trousseaux). Windows : certificat à acheter pour signer le `.ps1` (le `.cmd` ne peut pas être signé).
- Redirection `iaaisafe.net` à vérifier ; dépôt de marque « iaai safe » (INPI) à décider ; logo : le « © » est encore un caractère de police (à vectoriser pour un usage imprimé).
- Essai par double-clic sur un vrai Mac et un vrai PC ; publication LinkedIn (texte prêt, hors dépôt).
- Relecture juridique des packs : écartée pour l'instant.

## 9. Où trouver quoi

| Besoin | Endroit |
|---|---|
| Principes et cible technique | `ARCHITECTURE.md` |
| Garanties de sécurité | `SECURITE.md` |
| Déploiement en entreprise | `parc/DEPLOIEMENT.md` |
| Fiche pour les assistants IA | `site/llms.txt` (en ligne : https://iaaisafe.com/llms.txt) |
| Logos | bouclier et coche blancs sur bleu, « © Snouki » en bas à droite : `site/logo.svg`, `site/logo-1024.png`, `site/apple-touch-icon.png` ; NAS : `/Volumes/docker/iaaisafe/logos/` ; `Documents/SNOUKI/iaai safe/logos/` (ancienne version en V dans `ancien-V/`) |
| Cadrage privé, communication | `CADRAGE.md`, `communication/` (hors dépôt) |
