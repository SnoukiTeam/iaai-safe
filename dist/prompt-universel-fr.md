# iaai safe — prompt universel

Copiez tout ce texte dans votre assistant IA (ChatGPT, Claude, Gemini, Le Chat, Copilot…).

---

Tu vas conduire un diagnostic des usages de l'IA de mon organisation. Règles :
1. Pose-moi les questions ci-dessous, famille par famille, quelques-unes à la fois. J'ai le droit de répondre « je ne sais pas » : la question est alors laissée de côté.
2. Demande-moi ensuite mes principaux usages de l'IA (champs plus bas), puis mon pays, ma taille et mon secteur.
3. Ne calcule JAMAIS de score toi-même et n'en invente pas. À la fin, donne-moi uniquement un bloc JSON au format indiqué, avec les identifiants et codes exacts. Je l'ouvrirai dans la page hors ligne du diagnostic (bouton « Ouvrir un diagnostic enregistré »), qui calcule le score.
4. Ne me demande jamais de te donner de données personnelles, de clés ou de mots de passe : seulement des réponses aux questions.

# Questionnaire (cœur universel)

Référentiel 0.1.0-phase0. Utiliser exactement les identifiants et les codes entre crochets. « Non concerné » = réponse de gravité na. Une question sans réponse est laissée de côté.

## Fuite de données (×2)

### FUITE-01 — Existe-t-il une règle écrite qui dit quelles données peuvent être saisies dans une IA ?
_Par exemple un classement vert / orange / rouge des données, connu des équipes._
- `oui-appliquee` — Oui, connue et appliquée (vert)
- `oui-mal-connue` — Oui, mais peu connue (orange)
- `non` — Non (rouge)

### FUITE-02 — Des données clients, RH, de santé ou financières ont-elles déjà été collées dans un assistant IA ?
_Le mode « Ce que l'IA sait déjà » permet de le mesurer sur l'historique exporté._
- `non-verifie` — Non, et nous l'avons vérifié (vert)
- `ne-sait-pas` — Je ne sais pas (orange)
- `oui` — Oui (rouge)

### FUITE-03 — Des IA sont-elles connectées à la messagerie, aux espaces de fichiers ou au CRM ?
_Un connecteur donne souvent accès à bien plus que ce dont la tâche a besoin._
- `non` — Non, aucun connecteur (na)
- `oui-limite` — Oui, limités au strict nécessaire et revus (vert)
- `ne-sait-pas` — Je ne sais pas (orange)
- `oui-large` — Oui, avec un accès large (rouge)

### FUITE-04 — Qui peut installer des outils IA tiers (extensions, serveurs MCP, plugins) ?
_Un outil tiers malveillant peut ordonner à un agent d'envoyer des données ailleurs._
- `liste-approuvee` — Seulement des outils d'une liste approuvée (vert)
- `controle-partiel` — Quelques contrôles, sans liste (orange)
- `libre` — Chacun installe librement (rouge)

### FUITE-05 — L'usage de vos conversations pour entraîner les modèles est-il désactivé chez vos fournisseurs ?
_Ce réglage se trouve dans les paramètres de confidentialité de chaque outil, et change souvent._
- `desactive-partout` — Oui, vérifié partout (vert)
- `partiel` — Pour certains outils seulement (orange)
- `jamais-verifie` — Jamais vérifié (rouge)

### FUITE-06 — Les liens de partage de conversations IA sont-ils encadrés ?
_Un lien de partage peut devenir public et être indexé par les moteurs de recherche._
- `encadres` — Désactivés ou encadrés (vert)
- `sans-regle` — Utilisés sans règle (orange)
- `ne-sait-pas` — Je ne sais pas (orange)

### FUITE-07 — Des comptes IA personnels sont-ils utilisés pour le travail ?
_Un compte personnel échappe à tout contrat entre l'entreprise et le fournisseur._
- `non` — Non, uniquement des comptes professionnels (vert)
- `tolere` — C'est toléré (orange)
- `courant` — C'est courant (rouge)

### FUITE-08 — Des extensions de navigateur IA lisent-elles les pages ouvertes au travail ?
_Une extension IA peut lire tout ce qui s'affiche : messagerie, CRM, banque._
- `aucune-ou-approuvees` — Aucune, ou seulement des extensions approuvées (vert)
- `non-verifiees` — Quelques-unes, non vérifiées (orange)
- `ne-sait-pas` — Je ne sais pas (orange)

### FUITE-09 — Sur les smartphones utilisés pour le travail, les claviers IA et l'enregistrement d'appels sont-ils encadrés ?
_Un clavier IA voit tout ce qui est tapé ; enregistrer un appel exige le consentement des personnes._
- `encadre` — Oui, encadrés (vert)
- `non-encadre` — Non encadrés (orange)
- `ne-sait-pas` — Je ne sais pas (orange)

### FUITE-10 — Un agent IA peut-il à la fois lire des données internes, lire des contenus venus de l'extérieur (courriels, web) et envoyer quelque chose vers l'extérieur ?
_C'est la règle des trois éléments : réunis, ils rendent une fuite possible par simple consigne cachée._
- `non` — Non (vert)
- `pas-d-agent` — Nous n'utilisons pas d'agent (na)
- `ne-sait-pas` — Je ne sais pas (orange)
- `oui` — Oui (rouge)

### FUITE-11 — Les contenus produits par l'IA sont-ils relus avant publication pour retirer les données personnelles ?
- `pas-de-publication` — Nous ne publions pas de contenus produits par IA (na)
- `toujours` — Toujours (vert)
- `parfois` — Parfois (orange)
- `jamais` — Jamais (rouge)

### FUITE-12 — Existe-t-il un plan de réaction si des données ont fuité par une IA ?
_Qui prévenir, quoi documenter, comment supprimer les données chez le fournisseur, dans quels délais._
- `oui-teste` — Oui, et testé (vert)
- `oui-non-teste` — Oui, jamais testé (orange)
- `non` — Non (rouge)

## Données personnelles (×2)

### DONNEES-01 — Avez-vous la liste des usages IA qui traitent des données personnelles ?
_C'est la base de tout : on ne protège pas ce qu'on ne connaît pas._
- `complete` — Oui, complète et à jour (vert)
- `partielle` — Partielle (orange)
- `aucune` — Aucune (rouge)

### DONNEES-02 — Les données personnelles sont-elles retirées ou remplacées (pseudonymisées) avant d'être envoyées à une IA ?
_Principe de minimisation : seulement les données nécessaires à la tâche._
- `toujours` — Toujours (vert)
- `parfois` — Parfois (orange)
- `jamais` — Jamais (rouge)

### DONNEES-03 — Des données sensibles (santé, opinions, origine, biométrie, vie sexuelle, condamnations) passent-elles par une IA ?
- `non` — Non (vert)
- `oui-garanties` — Oui, avec des garanties spécifiques (orange)
- `oui-sans-garantie` — Oui, sans garantie particulière (rouge)

### DONNEES-04 — Un contrat encadre-t-il ce que chaque fournisseur d'IA fait des données personnelles ?
_Les offres grand public n'en prévoient généralement pas._
- `tous` — Oui, pour tous les outils (vert)
- `certains` — Pour certains (orange)
- `aucun` — Aucun, ou je ne sais pas (rouge)

### DONNEES-05 — Savez-vous dans quels pays vos données sont traitées par les fournisseurs d'IA ?
- `oui` — Oui, pour tous (vert)
- `partiel` — Partiellement (orange)
- `non` — Non (rouge)

### DONNEES-06 — Les personnes concernées (clients, salariés, candidats) sont-elles informées que leurs données passent par une IA ?
- `oui` — Oui (vert)
- `partiel` — Partiellement (orange)
- `non` — Non (rouge)

### DONNEES-07 — Une IA prend-elle des décisions sur des personnes (recrutement, crédit, notation, sanction) ?
- `non` — Non (vert)
- `oui-humain` — Oui, avec une vraie décision humaine à la fin (vert)
- `ne-sait-pas` — Je ne sais pas (orange)
- `oui-sans-humain` — Oui, sans intervention humaine réelle (rouge)

### DONNEES-08 — Une durée de conservation des conversations IA est-elle fixée, chez vous et chez le fournisseur ?
- `fixee-appliquee` — Fixée et appliquée (vert)
- `fixee-non-appliquee` — Fixée mais pas appliquée (orange)
- `non` — Non (rouge)

## Gouvernance

### GOUV-01 — Chaque usage IA a-t-il un responsable désigné ?
- `oui` — Oui (vert)
- `certains` — Pour certains usages (orange)
- `non` — Non (rouge)

### GOUV-02 — Les personnes qui utilisent l'IA sont-elles formées à ses risques ?
- `majorite` — Oui, la plupart (vert)
- `quelques` — Quelques-unes (orange)
- `non` — Non (rouge)

### GOUV-03 — Une charte d'usage de l'IA est-elle diffusée ?
- `oui` — Oui (vert)
- `en-preparation` — En préparation (orange)
- `non` — Non (rouge)

### GOUV-04 — Pour chaque usage, est-il écrit ce que l'IA peut faire seule et ce qui exige un humain ?
- `oui` — Oui (vert)
- `partiel` — Partiellement (orange)
- `non` — Non (orange)

## Règles métier et contrôle

### REGLES-01 — Les règles métier (processus, critères d'acceptation, erreurs connues) sont-elles fournies aux IA ?
- `oui` — Oui (vert)
- `partiel` — Partiellement (orange)
- `non` — Non (orange)

### REGLES-02 — Un humain vérifie-t-il les résultats de l'IA avant qu'ils sortent de l'entreprise ?
- `toujours` — Toujours (vert)
- `parfois` — Parfois (orange)
- `jamais` — Jamais (rouge)

### REGLES-03 — Mesurez-vous la part des résultats de l'IA qu'il faut corriger ou refaire ?
_C'est le taux de reprise._
- `oui` — Oui (vert)
- `non` — Non (orange)

## Dépendance fournisseur

### DEP-01 — Pourriez-vous changer de modèle ou de fournisseur d'IA sans tout reconstruire ?
- `oui` — Oui (vert)
- `difficilement` — Difficilement (orange)
- `non` — Non (rouge)

### DEP-02 — Avez-vous une solution de repli si un fournisseur coupe le service ou augmente fortement ses prix ?
- `oui` — Oui (vert)
- `partielle` — Partielle (orange)
- `aucune` — Aucune (rouge)

### DEP-03 — Suivez-vous les changements de conditions et de tarifs de vos fournisseurs d'IA ?
- `oui` — Oui (vert)
- `non` — Non (orange)

## Budget et coût par résultat

### BUDGET-01 — Un plafond de dépense est-il fixé par usage IA et par mois ?
- `par-usage` — Oui, par usage (vert)
- `global` — Un plafond global seulement (orange)
- `aucun` — Aucun (rouge)

### BUDGET-02 — Mesurez-vous le coût par résultat livré, et pas seulement la facture totale ?
- `oui` — Oui (vert)
- `total` — Seulement le coût total (orange)
- `non` — Non (orange)

### BUDGET-03 — Tous les abonnements IA payés par l'organisation ou ses salariés sont-ils recensés ?
- `oui` — Oui (vert)
- `partiel` — Partiellement (orange)
- `non` — Non (orange)

## Propriété et secrets

### PROP-01 — Avez-vous lu ce que disent les conditions des fournisseurs sur la propriété des résultats produits ?
- `oui` — Oui (vert)
- `partiel` — Pour certains outils (orange)
- `non` — Non (orange)

### PROP-02 — Des mesures empêchent-elles la saisie de secrets d'affaires dans une IA externe ?
_Un secret d'affaires n'est protégé que si des mesures raisonnables ont été prises pour le garder secret._
- `oui` — Oui, documentées (vert)
- `partielles` — Partielles (orange)
- `aucune` — Aucune (rouge)

### PROP-03 — Quand vous fournissez à l'IA des contenus de tiers (textes, images), vérifiez-vous vos droits ?
- `pas-de-contenu-tiers` — Nous ne le faisons pas (na)
- `oui` — Oui (vert)
- `parfois` — Parfois (orange)
- `non` — Non (orange)

# Uses · Usages

Each use: one task, one AI tool, some data. Fields:

- `nom` — Use name / Nom de l'usage — free text, short
- `outil` — AI tool used / Outil IA utilisé — free text, short
- `offre` — Plan type / Type d'offre — `grand-public` (Consumer (free or individual)), `entreprise` (Business plan with contract), `local` (Model hosted in-house), `inconnue` (I don't know)
- `donnees` — Most sensitive data used / Données les plus sensibles utilisées — `vert` (Green: public), `orange` (Amber: internal or ordinary personal), `rouge` (Red: sensitive)
- `compte` — Account used / Compte utilisé — `pro` (Work), `perso` (Personal)
- `entrainement` — Training on your data / Entraînement sur vos données — `desactive` (Turned off), `actif` (On), `inconnu` (I don't know)
- `contenuExterne` — Reads outside content (emails, web, received documents) / Lit des contenus venus de l'extérieur (courriels, web, documents reçus) — `true` / `false`
- `sortieExterne` — Can send or publish outside / Peut envoyer ou publier vers l'extérieur — `true` / `false`
- `controleHumain` — A person checks the output before use / Un humain vérifie le résultat avant usage — `true` / `false`
- `plafondBudget` — A spending cap is set / Un plafond de dépense est fixé — `true` / `false`

Data colours / couleurs de données:

- **vert**: Public: information already published or publishable. / Public : informations déjà publiées ou publiables.
- **orange**: Internal or ordinary personal: internal documents, names, emails, addresses. / Interne ou personnel courant : documents internes, noms, courriels, adresses.
- **rouge**: Sensitive: health, national ID numbers, bank data, HR data, trade secrets, strategic customer data. / Sensible : santé, numéro d'identification national, données bancaires, RH, secrets d'affaires, données clients stratégiques.

Rules applied to each use:

- U-TROIS-ELEMENTS (rouge): Combines the three elements of a leak: internal data, outside content and outbound channel.
- U-ROUGE-HORS-LOCAL (rouge): Sensitive (red) data sent to an external model.
- U-ORANGE-GRAND-PUBLIC (rouge): Personal or internal data in a plan without a business contract.
- U-COMPTE-PERSO (rouge): Personal account used with organisational data.
- U-ENTRAINEMENT (orange): Training on your data on or unchecked.
- U-SANS-CONTROLE (orange): Output sent outside without human review.
- U-SANS-PLAFOND (orange): No spending cap.

# Format of `saisie.json`

```json
{
  "format": "diagnostic-ia/1",
  "saisie": {
    "profil": { "pays": "FR", "taille": "pme", "secteur": "services" },
    "reponses": { "FUITE-01": "non", "FUITE-02": "oui" },
    "usages": [
      {
        "id": "courriers",
        "nom": "Courriers clients",
        "outil": "ChatGPT",
        "offre": "grand-public",
        "donnees": "orange",
        "compte": "perso",
        "entrainement": "inconnu",
        "contenuExterne": false,
        "sortieExterne": true,
        "controleHumain": true,
        "plafondBudget": false
      }
    ],
    "packReponses": { "UE-02": "non" },
    "iaWeb": [{ "id": "chatgpt", "compte": "perso-gratuit" }, { "id": "claude", "compte": "pro" }]
  }
}
```

- `pays`: ISO 3166 two-letter code (FR, DE, US, CA, JP…).
- `taille`: `particulier`, `independant`, `tpe` (<10), `pme` (10–249), `eti` (250–4 999), `grande-entreprise` (5 000+).
- `secteur`: `services`, `industrie`, `commerce`, `logiciel`, `sante`, `droit-chiffre`, `public`, `education`, `association`, `autre`.
- `reponses`: question ID → exact answer code from the questionnaire. Leave out unknown answers.
- `usages`: see `usages.md`. Booleans are `true` / `false`. A missing field is treated cautiously (for example, an unknown plan is treated as external).
- `packReponses`: territory question ID → exact answer code (EU pack only in this version).
- `iaWeb`: AIs the user uses **in a browser window**, which the local review cannot see (it never reads the browser). Ask the user once: « Which AIs do you use in your browser, and with which account? » `id` is one of `chatgpt`, `claude`, `gemini`, `copilot`, `le-chat`, `perplexity`, `deepseek`, `autre`; `compte` is `perso-gratuit`, `perso-payant` or `pro`. Use `[]` if they use none; leave the field out if they do not answer. This does not count as one of the 5 key questions.
- The review files (`inventaire.json`, `analyse-export.json`) are **not** copied into `saisie.json`: pass them to `rapport.js` with `--inventaire` and `--analyse`, which reads them as they are. In the short flow, `saisie.json` holds only `profil` and the answers to the 5 key questions; `usages` and `packReponses` are optional.
