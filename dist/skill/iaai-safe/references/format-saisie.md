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
