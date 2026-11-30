# Diagnostic des usages de l'IA · AI use diagnostic

*Nom définitif à venir. Version de travail (phase 0). Une initiative Snouki.*
*Final name to come. Working version (phase 0). A Snouki initiative.*

---

## Français

Un diagnostic gratuit et ouvert des usages de l'IA dans une organisation. Il **révèle les dangers** (fuite de données et données personnelles en priorité, puis gouvernance, contrôle, dépendance aux fournisseurs, budget, propriété) et aide à **piloter chaque usage** : garder, réduire ou arrêter, avec un plan d'action sur 30 jours.

Chaque usage de l'IA est traité comme une **molécule** : une tâche, un outil, des données. Le diagnostic signale en particulier les usages qui réunissent les **trois éléments d'une fuite** : données internes, contenu venu de l'extérieur et possibilité d'envoyer vers l'extérieur.

### Utiliser : trois portes d'entrée

**1. La page web, partout.** Ouvrez [`dist/diagnostic.html`](dist/diagnostic.html) dans n'importe quel navigateur, sur ordinateur ou smartphone. Un seul fichier, hors ligne.

- **Rien ne quitte la page** : aucun envoi, aucun compte, aucun traceur. Une politique de sécurité (CSP) intégrée interdit toute connexion sortante.
- **« Ce que l'IA sait déjà »** : chargez l'export de vos conversations ChatGPT, Claude ou Gemini ; la page compte les données personnelles et sensibles qu'il contient, sans jamais afficher les valeurs.
- Le diagnostic peut être enregistré dans un fichier sur votre poste, puis rouvert.

**2. Le skill, pour un agent IA sur votre poste.** Le dossier [`dist/skill/diagnostic-usages-ia/`](dist/skill/diagnostic-usages-ia/) suit le format ouvert SKILL.md. Copiez-le dans le dossier de skills de votre outil (pour Claude Code : `~/.claude/skills/`), puis demandez « fais le diagnostic de mes usages de l'IA ». L'agent :

1. dit ce qu'il fait et ne fait pas ;
2. propose les modes possibles : questionnaire, analyse du poste, analyse de l'export des conversations ;
3. **affiche la liste exacte de ce qu'il regardera, sans rien lire**, et attend votre accord ;
4. lance les scripts locaux, qui ne lisent que la [liste fermée publiée](referentiel/chemins-poste.json) et ne renvoient que des noms et des comptes, jamais de valeurs ;
5. vous montre l'inventaire avant de s'en servir ;
6. pose les questions, en proposant des réponses tirées des preuves ;
7. fait calculer le score par le moteur, jamais par l'IA ;
8. remet le rapport.

Python 3.8+ pour l'analyse du poste et de l'export, Node.js pour le rapport en ligne de commande (sinon, la page fait le calcul).

**3. Le prompt universel, pour tout assistant en ligne.** Collez [`dist/prompt-universel-fr.md`](dist/prompt-universel-fr.md) (ou [`-en`](dist/prompt-universel-en.md)) dans ChatGPT, Claude, Gemini, Le Chat ou Copilot. L'assistant pose les questions et vous remet un bloc de réponses à ouvrir dans la page, qui calcule le score.

Le diagnostic ne certifie pas la conformité et ne remplace pas un juriste.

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

Node.js 18 ou plus et Python 3.8 ou plus, aucune dépendance à installer.

```bash
npm run valider     # cohérence du référentiel
npm test            # moteur (10 entreprises fictives, 5 pays) + collecteurs sur un poste fictif + parité JS/Python
npm run construire  # fabrique la page, le skill et les prompts universels
npm run securite    # aucun appel réseau, aucun code dynamique, liste fermée, CSP stricte
npm run tout        # les quatre à la suite
```

### État

- **Phase 0** : référentiel du cœur (36 questions, 7 règles d'usage, 38 actions), pack UE, moteur, banc d'essai, page web hors ligne en français et en anglais.
- **Phase 1 (en cours)** : skill, collecteur du poste, analyse locale de l'export des conversations (script et page), rapport en ligne de commande, prompts universels.

À venir : packs États-Unis, Royaume-Uni, Suisse et Canada ; essais du skill avec plusieurs agents et systèmes ; relecture juridique ; audit d'accessibilité ; signature des versions et analyse VirusTotal.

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
