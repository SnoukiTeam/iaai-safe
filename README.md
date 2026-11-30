# Diagnostic des usages de l'IA · AI use diagnostic

*Nom définitif à venir. Version de travail (phase 0). Une initiative Snouki.*
*Final name to come. Working version (phase 0). A Snouki initiative.*

---

## Français

Un diagnostic gratuit et ouvert des usages de l'IA dans une organisation. Il **révèle les dangers** (fuite de données et données personnelles en priorité, puis gouvernance, contrôle, dépendance aux fournisseurs, budget, propriété) et aide à **piloter chaque usage** : garder, réduire ou arrêter, avec un plan d'action sur 30 jours.

Chaque usage de l'IA est traité comme une **molécule** : une tâche, un outil, des données. Le diagnostic signale en particulier les usages qui réunissent les **trois éléments d'une fuite** : données internes, contenu venu de l'extérieur et possibilité d'envoyer vers l'extérieur.

### Utiliser

Ouvrez [`dist/diagnostic.html`](dist/diagnostic.html) dans n'importe quel navigateur, sur ordinateur ou smartphone. C'est un seul fichier, qui fonctionne hors ligne.

- **Rien ne quitte la page** : aucun envoi, aucun compte, aucun traceur. Une politique de sécurité (CSP) intégrée interdit toute connexion sortante.
- Le diagnostic peut être enregistré dans un fichier sur votre poste, puis rouvert.
- Il ne certifie pas la conformité et ne remplace pas un juriste.

### Principes

1. **Une seule source de vérité** : le référentiel (`referentiel/`). Toutes les interfaces en sont fabriquées.
2. **Un moteur déterministe** (`moteur/moteur.js`) : mêmes réponses, même score, partout. Une IA peut conduire le dialogue, mais **ne calcule jamais le score**.
3. **Un cœur universel** fondé sur des principes internationaux (OCDE, ISO, NIST, OWASP), et des **packs par territoire** qui affichent leur niveau de maturité. Phase 0 : pack Union européenne (projet, non relu) et pack générique pour les autres pays.
4. **Du texte lisible**, sans dépendance ni binaire.

### Score

Chaque réponse vaut 1 (maîtrisé), 0,5 (à surveiller) ou 0 (danger), pondérée. La fuite de données et les données personnelles comptent double. Plafonds :

- un danger rouge en fuite ou données personnelles → score plafonné à 49 ;
- un danger rouge ailleurs → plafonné à 69 ;
- trois points à surveiller ou plus en fuite ou données personnelles → plafonné à 79.

Les packs par territoire n'entrent pas dans le score, qui reste comparable d'un pays à l'autre.

### Développer

Node.js 18 ou plus, aucune dépendance à installer.

```bash
npm run valider     # cohérence du référentiel
npm test            # banc d'essai : 10 entreprises fictives dans 5 pays, et propriétés du moteur
npm run construire  # fabrique dist/diagnostic.html et son empreinte SHA-256
npm run securite    # aucun appel réseau, aucun code dynamique, CSP stricte
npm run tout        # les quatre à la suite
```

### État

Phase 0 : référentiel du cœur (36 questions, 7 règles d'usage, 38 actions), pack UE, moteur, banc d'essai, page web hors ligne en français et en anglais.

À venir : skill pour agents IA et collecteur local du poste, analyse locale de l'export des conversations IA, packs États-Unis, Royaume-Uni, Suisse et Canada, relecture juridique, audit d'accessibilité, signature des versions.

### Licences

- Code (moteur, page, outils) : [Apache 2.0](LICENSE).
- Référentiel (`referentiel/`) : [Creative Commons BY 4.0](LICENCE-REFERENTIEL.md).

Le référentiel est une version de travail **non relue par un juriste**. Il ne constitue pas un conseil juridique.

---

## English

A free, open diagnostic of AI use in an organisation. It **reveals the dangers** (data leakage and personal data first, then governance, checks, vendor dependence, budget, ownership) and helps **steer each use**: keep, reduce or stop, with a 30-day action plan.

Open [`dist/diagnostic.html`](dist/diagnostic.html) in any browser, on a computer or a phone. One file, works offline, **nothing leaves the page** (a built-in Content Security Policy blocks every outbound connection). It does not certify compliance and is not legal advice.

The score comes from a deterministic engine: same answers, same score, everywhere. An AI may run the conversation but **never computes the score**. A universal core (OECD, ISO, NIST, OWASP) is complemented by territory packs that state their maturity level.

Run `npm run tout` to validate the framework, run the test bench, build the page and run the security check. Code: Apache 2.0. Framework: CC BY 4.0.
