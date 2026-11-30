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
