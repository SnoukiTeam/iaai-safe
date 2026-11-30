# Architecture technique

*Version de travail du 30 novembre 2026. Projet iaai safe. Carte des dépendances : [documentation/WORLD-MODEL.md](documentation/WORLD-MODEL.md).*

> **État.** Phase 0 : référentiel du cœur et pack UE, moteur, banc d'essai, page web (mode A), contrôles. Phase 1 : collecteur du poste (`collecteurs/collecte_poste.py`, liste fermée `referentiel/chemins-poste.json`), mode F en Python et dans la page (`moteur/detecteurs.js`, motifs partagés `referentiel/detecteurs.json`, parité testée), rapport en ligne de commande (`moteur/rapport.js`), skill et prompts universels générés (`outils/construire-skill.js`). Refonte « revue d'abord » : 12 contrôles automatiques (`referentiel/coeur/controles.json`) calculés par le moteur à partir de l'inventaire et de l'analyse de l'export, sans question ; le collecteur classe chaque serveur d'outils (données privées, contenu extérieur, sortie) et vérifie l'épinglage des versions ; parcours court = revue puis 5 questions clés (`cle: true`).
> Écarts avec la cible ci-dessous : le référentiel est écrit directement en JSON (sans dépendance) plutôt qu'en YAML ; la validation est un script maison plutôt que des schémas JSON ; les fichiers sont en `.js` (CommonJS) plutôt qu'en `.mjs`. Pas encore construits : packs hors UE, serveur MCP, signature, évaluation multi-IA automatisée.

## 1. Les principes qui commandent tout

1. **Une seule source de vérité** : le référentiel. Toutes les interfaces (page web, skill, prompt, CLI, serveur MCP) en sont **générées**, jamais écrites à la main. Une correction dans le référentiel se propage partout.
2. **Un seul moteur de calcul**, déterministe : mêmes réponses, même score, partout, quelle que soit l'IA.
3. **L'IA ne calcule jamais** : elle dialogue, explique et rédige. Les scores, les dangers détectés et les priorités viennent du moteur.
4. **Rien ne sort** : aucun appel réseau dans le code livré, vérifié automatiquement à chaque version.
5. **Du texte lisible** : JavaScript et Python sans dépendance, sans obfuscation, sans binaire.

## 2. Vue d'ensemble

```
                 ┌──────────────────────────────────────────┐
                 │  RÉFÉRENTIEL (données, Licence Snouki)            │
                 │  cœur universel · packs pays · secteurs    │
                 │  langues · correspondances · détecteurs    │
                 └───────────────────┬──────────────────────┘
                                     │ compilé par
                                     ▼
                 ┌──────────────────────────────────────────┐
                 │  CHAÎNE DE FABRICATION (build, CI)         │
                 │  validation · tests · génération · signature│
                 └──┬──────────┬──────────┬──────────┬───────┘
                    ▼          ▼          ▼          ▼
               Page web     Skill     Prompt      CLI / MCP
               (1 fichier   SKILL.md  universel   (Node, plus
               HTML)        + scripts             tard)
                    │          │          │          │
                    └────┬─────┴────┬─────┴──────────┘
                         ▼          ▼
                 ┌──────────────┐ ┌──────────────────────┐
                 │ MOTEUR (JS)  │ │ COLLECTEURS (local)  │
                 │ score, dangers│ │ Python : poste       │
                 │ plan, rapport │ │ JS : export de       │
                 └──────────────┘ │ conversations (mode F)│
                                  └──────────────────────┘
                         │
                         ▼
          Fichiers d'échange JSON sur le poste de l'utilisateur
          profil · réponses · inventaire · preuves · résultat · rapport
```

## 3. Couche 1 : le référentiel (données)

Écrit en YAML (lisible par un juriste), compilé en JSON, validé par des schémas JSON.

```
referentiel/
  coeur/
    dangers.yaml          familles de dangers et poids (fuite et RGPD ×2)
    questions/*.yaml      une question par fichier, identifiant stable
    actions.yaml          action proposée pour chaque réponse
    trois-elements.yaml   règles de détection « données privées + contenu
                          non fiable + sortie vers l'extérieur »
    classement-donnees.yaml  vert / orange / rouge
  packs/
    ue/  us/  uk/  ch/  ca/  generique/
      pack.yaml           maturité (relu / communautaire / générique),
                          relecteur, date de relecture
      obligations/*.yaml
  secteurs/  sante/  droit-chiffre/  public/  education/
  correspondances/        RGPD, AI Act, ISO 42001, ISO 27701, NIST AI RMF,
                          OWASP LLM, CNIL, ANSSI, ICO…
  detecteurs/             motifs de données personnelles (courriel, IBAN,
                          numéro de sécurité sociale par pays, SIREN, SSN…)
                          décrits comme données, partagés par JS et Python
  chemins/                liste fermée des chemins lus en mode B, par
                          système (Windows, macOS, Linux) et par outil
  langues/  en/  fr/      tous les textes affichés
  schemas/                schémas JSON de validation
```

Exemple de question :

```yaml
id: MZ-FUITE-03
famille: fuite
poids: 3
profils: [pme, eti, grande-entreprise, public]
modes: [A, B]
preuve_locale: config_connecteurs     # ce que le mode B peut vérifier seul
reponses:
  - code: oui-toutes-donnees
    gravite: rouge
    action: MZ-ACT-CONNECTEUR-REDUIRE
  - code: oui-perimetre-limite
    gravite: orange
  - code: non
    gravite: vert
correspondances: [RGPD-5.1.c, ISO42001-A.7.4, OWASP-LLM06]
```

Versionnement : `MZ-2027.1`, `MZ-2027.2`… Chaque rapport indique la version utilisée.

## 4. Couche 2 : le moteur (JavaScript)

**Pourquoi JavaScript** : c'est le seul langage qui tourne dans **tous** les navigateurs, y compris sur smartphone et hors ligne. Le même module tourne aussi avec Node pour la CLI et le serveur MCP.

- Module ES unique, sans dépendance, environ 1 500 lignes visées.
- **Fonction pure** : `evaluer(referentiel, profil, reponses, inventaire, preuves) → resultat`. Aucune horloge, aucun hasard, aucun accès réseau ou fichier.
- Produit : score sur 100 (calculé sur le cœur seul, donc comparable entre pays), sous-scores par famille, constats triés (rouge fuite et RGPD toujours en tête), agents qui réunissent les trois éléments, décision garder / réduire / arrêter par usage, plan à 30 jours, statut de chaque exigence (non évaluée / déclarée / prouvée).
- **Banc d'essai** : 10 entreprises fictives dans 5 pays, chacune avec ses réponses et le résultat attendu. Toute modification du moteur ou du référentiel doit les repasser.

## 5. Couche 3 : les collecteurs (lecture locale)

| Collecteur | Langage | Rôle | Garde-fous |
|---|---|---|---|
| **Poste** (mode B) | Python 3.8+, bibliothèque standard | Applications IA installées, fichiers de configuration d'agents et de serveurs MCP, noms des variables d'environnement de clés | Liste fermée de chemins ; jamais les profils de navigateur ; valeurs des clés jamais lues ; masquage avant toute sortie |
| **Poste, sans Python** | Outils de lecture de l'agent | Existence des fichiers uniquement | Aucun contenu lu |
| **Export de conversations** (mode F) | JavaScript dans la page, Python dans le skill | Compter les données personnelles dans l'export ChatGPT, Claude ou Gemini | Le contenu n'est jamais montré au modèle ; seuls des comptes sortent |

Sortie : `inventaire.json`, structuré (aucun texte libre recopié), chaînes tronquées et échappées, pour qu'aucun contenu lu ne puisse se faire passer pour une consigne auprès de l'IA.

## 6. Couche 4 : les interfaces

### Page web : un seul fichier HTML

- Contient le moteur, le référentiel compilé, les langues, l'interface et le générateur de rapport.
- Fonctionne hors ligne, ouverte depuis le disque ou depuis le site.
- Modes A et F ; importe aussi les fichiers JSON produits par le skill pour calculer et afficher le rapport.
- Carte des accès en SVG, sans bibliothèque externe.
- Accessibilité WCAG 2.2 AA ; impression propre ; fonctionne sur smartphone.
- Politique de sécurité du contenu (CSP) qui interdit toute connexion sortante : même un code modifié ne pourrait rien envoyer.

### Skill (format SKILL.md)

```
<nom>/
  SKILL.md            parcours en 8 étapes, points de contrôle, règles
  references/         générées depuis le référentiel, chargées à la demande
  scripts/
    collecte_poste.py
    analyse_export.py
    moteur.mjs        le même moteur, si Node est présent
  assets/
    rapport.html      la page web, pour calculer et afficher le résultat
  SECURITE.md  LICENCE  EMPREINTES.txt
```

L'agent conduit le dialogue, lance les collecteurs avec l'accord de l'utilisateur, écrit `reponses.json`, puis calcule avec `moteur.mjs` ou ouvre `rapport.html`.

### Prompt universel

Généré depuis le référentiel. L'IA pose les questions, puis remet un bloc JSON de réponses que l'utilisateur colle dans la page web, qui calcule. Le score ne dépend donc toujours pas de l'IA.

### Plus tard : CLI et serveur MCP

Fines enveloppes Node autour du moteur. Le serveur MCP n'expose que des outils en lecture : lister les questions, évaluer, produire le rapport.

## 7. Les fichiers d'échange

Tous en JSON, tous validés par un schéma publié, tous enregistrés sur le poste :

| Fichier | Contenu |
|---|---|
| `profil.json` | Pays, langue, taille, secteur, périmètre, mode |
| `acces.json` | Accès accordés au point de contrôle 1 (trace) |
| `reponses.json` | Réponses par identifiant de question |
| `inventaire.json` | Sortie des collecteurs, après le point de contrôle 2 |
| `preuves.json` | Pour chaque exigence : type de preuve, empreinte SHA-256, date |
| `resultat.json` | Sortie du moteur, avec la version du référentiel |
| `rapport.html` | Rapport autonome, lisible hors ligne |

Ce format ouvert permet à d'autres outils (et aux auditeurs) de lire les résultats : c'est aussi ce qui fait une référence.

## 8. Couche 5 : la chaîne de fabrication

Dépôt unique sur GitHub. À chaque modification :

1. **Validation** du référentiel par les schémas.
2. **Tests** du moteur et du banc d'essai.
3. **Contrôles de sécurité** : interdiction automatique de toute fonction réseau, de `eval`, d'`exec`, d'obfuscation ; liste fermée des chemins comparée au code.
4. **Contrôle d'accessibilité** de la page (outil automatique, puis vérification manuelle avant chaque version).
5. **Génération** de toutes les interfaces depuis le référentiel.
6. **Évaluation multi-IA** (environnement de développement uniquement) : les entreprises fictives sont jouées avec 5 IA ; on mesure que les réponses recueillies, et donc les scores, concordent.

À chaque version publiée :

7. **Construction reproductible** : n'importe qui peut reconstruire l'archive et obtenir la même empreinte.
8. **Signature** (Sigstore) et publication des empreintes SHA-256.
9. **Analyse VirusTotal** de l'archive, lien publié.
10. Publication sur le site, en HTTPS, sans traceur, avec en-têtes de sécurité et `security.txt`.

## 9. Ce que l'architecture n'a pas

- Pas de serveur, pas de base de données, pas de compte utilisateur.
- Pas de collecte : l'auteur ne reçoit rien.
- Le baromètre (phase 3, en option) sera un composant séparé, désactivé par défaut, qui n'enverra que des scores anonymes, après affichage du contenu exact.

## 10. Ordre de construction (phase 0)

1. Schémas JSON et structure du référentiel.
2. Bloc fuite de données et RGPD du cœur, puis pack UE.
3. Moteur et banc d'essai.
4. Page web minimale (mode A) qui affiche score et rapport.
5. Skill et collecteur du poste.
