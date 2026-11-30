# Uses (molecules) · Usages

Each use is one molecule: one task, one tool, some data. Fields:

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
