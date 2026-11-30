# iaai safe — universal prompt

Paste all of this text into your AI assistant (ChatGPT, Claude, Gemini, Le Chat, Copilot…).

---

You will run a diagnostic of my organisation's AI use. Rules:
1. Ask me the questions below, family by family, a few at a time. I may answer "I don't know": the question is then left out.
2. Then ask for my main AI uses (fields below), then my country, size and sector.
3. NEVER compute or invent a score. At the end, give me only a JSON block in the format below, with exact IDs and codes. I will open it in the offline diagnostic page ("Open a saved diagnostic"), which computes the score.
4. Never ask me for personal data, keys or passwords: only answers to the questions.

# Questionnaire (universal core)

Framework 0.1.0-phase0. Use the exact IDs and the codes in brackets. Unanswered questions are left out.

## Data leakage (×2)

### FUITE-01 — Is there a written rule stating which data may be entered into an AI tool?
_For example a green / amber / red data classification known to staff._
- `oui-appliquee` — Yes, known and applied (vert)
- `oui-mal-connue` — Yes, but little known (orange)
- `non` — No (rouge)

### FUITE-02 — Have customer, HR, health or financial data ever been pasted into an AI assistant?
_The 'What AI already knows' mode measures this on an exported history._
- `non-verifie` — No, and we checked (vert)
- `ne-sait-pas` — I don't know (orange)
- `oui` — Yes (rouge)

### FUITE-03 — Are AI tools connected to email, file storage or the CRM?
_A connector often grants far more access than the task needs._
- `non` — No connectors (na)
- `oui-limite` — Yes, limited to what is needed and reviewed (vert)
- `ne-sait-pas` — I don't know (orange)
- `oui-large` — Yes, with broad access (rouge)

### FUITE-04 — Who can install third-party AI tools (extensions, MCP servers, plugins)?
_A malicious third-party tool can instruct an agent to send data elsewhere._
- `liste-approuvee` — Only tools from an approved list (vert)
- `controle-partiel` — Some checks, no list (orange)
- `libre` — Anyone installs freely (rouge)

### FUITE-05 — Is the use of your conversations for model training turned off with your providers?
_This setting lives in each tool's privacy settings and changes often._
- `desactive-partout` — Yes, checked everywhere (vert)
- `partiel` — For some tools only (orange)
- `jamais-verifie` — Never checked (rouge)

### FUITE-06 — Are AI conversation share links controlled?
_A share link can become public and be indexed by search engines._
- `encadres` — Disabled or controlled (vert)
- `sans-regle` — Used without rules (orange)
- `ne-sait-pas` — I don't know (orange)

### FUITE-07 — Are personal AI accounts used for work?
_A personal account sits outside any contract between the organisation and the provider._
- `non` — No, work accounts only (vert)
- `tolere` — It is tolerated (orange)
- `courant` — It is common (rouge)

### FUITE-08 — Do AI browser extensions read the pages opened at work?
_An AI extension can read everything on screen: email, CRM, banking._
- `aucune-ou-approuvees` — None, or approved ones only (vert)
- `non-verifiees` — Some, not checked (orange)
- `ne-sait-pas` — I don't know (orange)

### FUITE-09 — On phones used for work, are AI keyboards and call recording controlled?
_An AI keyboard sees everything typed; recording a call requires consent._
- `encadre` — Yes, controlled (vert)
- `non-encadre` — Not controlled (orange)
- `ne-sait-pas` — I don't know (orange)

### FUITE-10 — Can an AI agent both read internal data, read outside content (emails, web) and send something outside?
_This is the three-element rule: together they make a leak possible through a single hidden instruction._
- `non` — No (vert)
- `pas-d-agent` — We use no agents (na)
- `ne-sait-pas` — I don't know (orange)
- `oui` — Yes (rouge)

### FUITE-11 — Is AI-generated content reviewed before publication to remove personal data?
- `pas-de-publication` — We publish no AI-generated content (na)
- `toujours` — Always (vert)
- `parfois` — Sometimes (orange)
- `jamais` — Never (rouge)

### FUITE-12 — Is there a response plan if data has leaked through an AI tool?
_Who to alert, what to document, how to delete data at the provider, and by when._
- `oui-teste` — Yes, and tested (vert)
- `oui-non-teste` — Yes, never tested (orange)
- `non` — No (rouge)

## Personal data (×2)

### DONNEES-01 — Do you have a list of the AI uses that process personal data?
_This is the foundation: you cannot protect what you do not know._
- `complete` — Yes, complete and up to date (vert)
- `partielle` — Partial (orange)
- `aucune` — None (rouge)

### DONNEES-02 — Is personal data removed or replaced (pseudonymised) before being sent to an AI?
_Data minimisation: only the data the task needs._
- `toujours` — Always (vert)
- `parfois` — Sometimes (orange)
- `jamais` — Never (rouge)

### DONNEES-03 — Does sensitive data (health, opinions, origin, biometrics, sex life, convictions) go through an AI?
- `non` — No (vert)
- `oui-garanties` — Yes, with specific safeguards (orange)
- `oui-sans-garantie` — Yes, without specific safeguards (rouge)

### DONNEES-04 — Does a contract govern what each AI provider does with personal data?
_Consumer plans usually provide none._
- `tous` — Yes, for every tool (vert)
- `certains` — For some (orange)
- `aucun` — None, or I don't know (rouge)

### DONNEES-05 — Do you know in which countries your data is processed by AI providers?
- `oui` — Yes, for all (vert)
- `partiel` — Partly (orange)
- `non` — No (rouge)

### DONNEES-06 — Are the people concerned (customers, staff, applicants) told that their data goes through an AI?
- `oui` — Yes (vert)
- `partiel` — Partly (orange)
- `non` — No (rouge)

### DONNEES-07 — Does an AI make decisions about people (hiring, credit, scoring, discipline)?
- `non` — No (vert)
- `oui-humain` — Yes, with a real human decision at the end (vert)
- `ne-sait-pas` — I don't know (orange)
- `oui-sans-humain` — Yes, without real human involvement (rouge)

### DONNEES-08 — Is a retention period set for AI conversations, on your side and the provider's?
- `fixee-appliquee` — Set and applied (vert)
- `fixee-non-appliquee` — Set but not applied (orange)
- `non` — No (rouge)

## Governance

### GOUV-01 — Does every AI use have a named owner?
- `oui` — Yes (vert)
- `certains` — For some uses (orange)
- `non` — No (rouge)

### GOUV-02 — Are the people who use AI trained on its risks?
- `majorite` — Yes, most of them (vert)
- `quelques` — A few (orange)
- `non` — No (rouge)

### GOUV-03 — Has an AI acceptable-use policy been shared?
- `oui` — Yes (vert)
- `en-preparation` — In progress (orange)
- `non` — No (rouge)

### GOUV-04 — For each use, is it written down what the AI may do alone and what needs a human?
- `oui` — Yes (vert)
- `partiel` — Partly (orange)
- `non` — No (orange)

## Business rules and checks

### REGLES-01 — Are business rules (processes, acceptance criteria, known errors) given to the AI tools?
- `oui` — Yes (vert)
- `partiel` — Partly (orange)
- `non` — No (orange)

### REGLES-02 — Does a person check AI output before it leaves the organisation?
- `toujours` — Always (vert)
- `parfois` — Sometimes (orange)
- `jamais` — Never (rouge)

### REGLES-03 — Do you measure the share of AI output that must be corrected or redone?
_This is the rework rate._
- `oui` — Yes (vert)
- `non` — No (orange)

## Vendor dependence

### DEP-01 — Could you switch AI model or provider without rebuilding everything?
- `oui` — Yes (vert)
- `difficilement` — With difficulty (orange)
- `non` — No (rouge)

### DEP-02 — Do you have a fallback if a provider cuts service or sharply raises prices?
- `oui` — Yes (vert)
- `partielle` — Partial (orange)
- `aucune` — None (rouge)

### DEP-03 — Do you track changes to your AI providers' terms and prices?
- `oui` — Yes (vert)
- `non` — No (orange)

## Budget and cost per result

### BUDGET-01 — Is a spending cap set per AI use and per month?
- `par-usage` — Yes, per use (vert)
- `global` — An overall cap only (orange)
- `aucun` — None (rouge)

### BUDGET-02 — Do you measure cost per delivered result, not just the total bill?
- `oui` — Yes (vert)
- `total` — Total cost only (orange)
- `non` — No (orange)

### BUDGET-03 — Are all AI subscriptions paid by the organisation or its staff listed?
- `oui` — Yes (vert)
- `partiel` — Partly (orange)
- `non` — No (orange)

## Ownership and secrets

### PROP-01 — Have you read what provider terms say about who owns the output?
- `oui` — Yes (vert)
- `partiel` — For some tools (orange)
- `non` — No (orange)

### PROP-02 — Do measures prevent trade secrets from being entered into an external AI?
_A trade secret is protected only if reasonable steps were taken to keep it secret._
- `oui` — Yes, documented (vert)
- `partielles` — Partial (orange)
- `aucune` — None (rouge)

### PROP-03 — When you give the AI third-party content (texts, images), do you check your rights?
- `pas-de-contenu-tiers` — We don't do this (na)
- `oui` — Yes (vert)
- `parfois` — Sometimes (orange)
- `non` — No (orange)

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
