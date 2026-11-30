<img src="site/logo.svg" alt="iaai safe" width="96" align="right">

# iaai safe

*Êtes-vous en sécurité avec l'IA ? Une initiative Snouki. · Are you safe with AI? A Snouki initiative.*

---

## Êtes-vous en sécurité avec l'IA ?

ChatGPT, Claude, Copilot, Cursor… Savez-vous **quelle IA peut lire tous les fichiers de votre ordinateur**, **où traînent des clés d'accès écrites en clair**, **quel agent agit sans vous demander**, et **quelles données personnelles sont déjà parties** dans vos conversations ?

Cet outil gratuit vous le dit en quelques minutes, **sans que rien ne quitte votre ordinateur**. Site : **[iaaisafe.com](https://iaaisafe.com)**.

### ⬇️ [Télécharger pour Mac](https://iaaisafe.com/telecharger/iaai-safe-mac.zip) · [Télécharger pour Windows / Linux](https://github.com/SnoukiTeam/iaai-safe/releases/latest/download/revue-locale.zip)

1. **Mac** : double-cliquez sur le fichier téléchargé, puis sur l'app **« Lancer la revue iaai safe »** (app signée par Snouki et notarisée par Apple).
2. **Windows / Linux** : décompressez le dossier et double-cliquez sur **« Lancer la revue - Windows »** (Linux : `lancer-revue-linux.sh`).
3. Le lanceur montre ce qu'il va regarder et vous demande votre accord. **Vos résultats s'ouvrent ensuite tout seuls** dans le navigateur : les dangers trouvés, le fichier ou l'outil en cause, comment corriger, et ce que disent le RGPD et l'AI Act.

**Rien à installer. Rien n'est envoyé.** [Vérifié par VirusTotal : 0 antivirus sur 65 ne signale de problème](https://www.virustotal.com/gui/file/7b1282a2d2825927810a318a5a479f1a28ae6f3868d59cdee79939fca2877d16). Sur Windows, au premier lancement, l'ordinateur peut demander une confirmation, parce que le fichier vient d'Internet : « Informations complémentaires › Exécuter quand même ».

### 🏢 [Télécharger le kit entreprise (tout le parc)](https://github.com/SnoukiTeam/iaai-safe/releases/latest/download/parc.zip)

Pour le service informatique : la revue de tous les postes en une fois avec Intune, Jamf ou une stratégie de groupe, sous identifiants pseudonymisés, puis la synthèse dans la page (rien à installer non plus). Guide : [`parc/DEPLOIEMENT.md`](parc/DEPLOIEMENT.md).

Gratuit pour tous, y compris les groupes de sociétés ; seule contrepartie : la mention de la [licence](LICENCE.md). Ni avis juridique ni certification : un premier état des lieux, concret.

*In English: [download the review of my computer](https://github.com/SnoukiTeam/iaai-safe/releases/latest/download/revue-locale.zip), unzip, double-click the launcher for your system. Nothing to install, nothing is sent. [Company kit](https://github.com/SnoukiTeam/iaai-safe/releases/latest/download/parc.zip).*

---

## Français : en détail

Une **revue locale et automatique des risques de l'IA**, gratuite et ouverte. Sans questionnaire préalable, elle examine **votre poste** et **l'historique de vos conversations IA**, révèle les dangers, puis ne pose que **5 questions** sur ce qu'aucune analyse ne peut voir. Elle remet un score, les dangers trouvés avec leurs preuves et un plan d'action sur 30 jours. **Rien ne sort de votre machine.**

### Ce que la revue trouve seule

| Sur le poste | Dans l'export des conversations |
|---|---|
| Secrets (clés, jetons, mots de passe) écrits en clair dans la configuration des agents IA | Données personnelles déjà confiées à l'IA |
| Agents qui réunissent les **trois éléments d'une fuite** : données privées, contenu extérieur, sortie vers l'extérieur | Données sensibles : santé, RH, bancaires, numéros d'identification |
| Outils d'agents lancés sans version figée (risque de mise à jour piégée) | Clés et secrets collés dans un chat |
| Serveurs d'outils distants, chez des tiers | Noms de clients ou de projets que vous indiquez (jamais affichés) |
| IA ayant accès à **tout le disque** ou **tout le dossier personnel**, agents réglés pour **agir sans validation** | |
| Clés d'IA dans l'environnement, applications grand public (nommées), dispersion des outils, absence de modèle local | |

**Chaque constat est actionnable** : il indique le fichier exact, le serveur et la variable concernés, ou la conversation précise (titre, date, lien), l'endroit où renouveler chaque clé, et les étapes de correction. Ces détails restent sur le poste : ils s'affichent dans la page ou dans le rapport local `revue.md`, jamais dans ce que lit l'agent IA, qui ne reçoit qu'un résumé chiffré.

Les **IA utilisées dans le navigateur** (ChatGPT, Claude, Gemini, Copilot, Le Chat, Perplexity, DeepSeek) ne laissent rien sur le poste et la revue ne lit jamais le navigateur : l'utilisateur les coche dans la revue, avec le type de compte, et elles entrent dans le tableau des accès (alerte si compte personnel, réglage d'entraînement à désactiver, marche à suivre pour exporter les conversations). Les « apps web » installées depuis Chrome, Edge, Brave ou Safari sont, elles, détectées.

La revue dresse aussi un **tableau des accès de chaque IA** présente sur le poste : fichiers accessibles, commandes, contenu extérieur, envoi vers l'extérieur, validation humaine.

**Analyse juridique par territoire** : Union européenne (RGPD, AI Act, et en France le CSE), États-Unis, Royaume-Uni, Suisse, Canada et Québec. Chaque obligation indique le **danger concret et la sanction**, l'article, ce qu'il faut vérifier et l'action ; celles que la revue déclenche par ses preuves passent en premier. Packs en version projet, non relus par un juriste.

**Carte des accès** : quelle IA peut atteindre quoi (tout le disque, dossier personnel, données connectées, contenu extérieur, envoi, commandes), avec la décision proposée pour chaque outil (garder, réduire, arrêter) et des liens rouges pour les accès dangereux.

**Avant / après** : en comparant avec une revue enregistrée, le rapport montre l'évolution du score, les dangers corrigés, nouveaux et persistants, les risques en progrès ou dégradés, et les décisions qui ont changé.

**Ce smartphone** : parcours guidé pour iPhone et Android (claviers IA, accessibilité, assistants qui voient l'écran, enregistrement d'appels, photos de documents, IA des messageries, autorisations, entraînement) ; on vous dit où regarder, vos réponses entrent dans la carte des dangers.

**Dossier de preuves** (vers la certification) : pour chaque exigence, joignez un document ; seuls son nom, sa taille, sa date et son empreinte SHA-256 sont notés, jamais son contenu. Le dossier s'exporte pour un auditeur, avec les références officielles. `scripts/preuve.js` fait de même en ligne de commande et vérifie qu'un fichier n'a pas changé.

**Synthèse d'une page pour la direction**, sans aucune donnée sensible (ni fichier, ni conversation, ni nom de poste) : état, points à retenir, carte des risques, décision par outil, exposition juridique et sanction maximale, décisions demandées, date de la prochaine revue. Imprimable et téléchargeable.

**Dossier RGPD pré-rempli**, généré localement à partir de la revue : fiches du registre (art. 30), analyses d'impact à mener (art. 35), contrats de sous-traitance à obtenir (art. 28), modèle de charte d'usage de l'IA, note pour le CSE (France), plan de réaction en cas de fuite (art. 33-34), questions au DPO. Les cases que la revue ne peut pas connaître sont marquées « à compléter ».

Les 14 contrôles sont décrits dans [`referentiel/coeur/controles.json`](referentiel/coeur/controles.json). Le collecteur ne lit qu'une [liste fermée et publiée](referentiel/chemins-poste.json) d'emplacements et ne restitue que des **noms et des nombres**, jamais une valeur.

### Utiliser

**Avec un agent IA sur votre poste (le plus simple).** Copiez le dossier [`dist/skill/iaai-safe/`](dist/skill/iaai-safe/) dans le dossier de skills de votre outil (pour Claude Code : `~/.claude/skills/`), puis demandez « fais la revue des risques IA de mon poste ». L'agent affiche ce qu'il va regarder **sans rien lire**, attend votre accord, lance la revue, vous montre les dangers trouvés, pose 5 questions et fait calculer le rapport par le moteur, jamais par l'IA.

**Sans agent.** Téléchargez le dossier [`dist/revue-locale/`](dist/revue-locale/) et double-cliquez sur le lanceur de votre système, ou ouvrez `diagnostic.html` et cliquez sur « Lancer la revue » :
- pour le poste, rien à installer : `osascript -l JavaScript collecte_poste_macos.js --sortie inventaire.json` (macOS), `powershell -NoProfile -ExecutionPolicy Bypass -File collecte_poste_windows.ps1 --sortie inventaire.json` (Windows) ou `python3 collecte_poste.py --sortie inventaire.json` (Linux) ; ajoutez `--plan` pour voir d'abord ce qui sera regardé ; chargez ensuite le fichier dans la page ;
- pour les conversations : chargez l'export ChatGPT, Claude ou Gemini directement dans la page, y compris sur smartphone.

**Depuis un assistant en ligne.** Les prompts universels ([FR](dist/prompt-universel-fr.md), [EN](dist/prompt-universel-en.md)) font passer le questionnaire dans n'importe quel assistant ; la page calcule ensuite le score. C'est la porte la moins complète : un assistant en ligne ne peut pas examiner votre poste.

**Pour toute une entreprise : la revue de parc.** Le dossier [`dist/parc/`](dist/parc/) permet au service informatique de lancer la revue sur tous les postes en une fois, avec ses outils habituels (Intune, Jamf, stratégie de groupe), dans la session de chaque collaborateur. Chaque poste dépose un inventaire sous un **identifiant pseudonymisé** ; la page `diagnostic.html` (lien « Service informatique : synthèse d'un parc ») ou `parc.js` calcule ensuite, sur place : dangers par nombre de postes, outils d'IA du parc, postes à corriger en priorité, plan d'action, obligations, synthèse pour la direction et évolution d'une campagne à l'autre. Guide : [`parc/DEPLOIEMENT.md`](parc/DEPLOIEMENT.md) ; modèles d'information des salariés et de consultation du CSE fournis.

**Approfondir.** Le questionnaire complet (36 questions), les usages décrits un par un et les obligations de l'Union européenne restent disponibles, facultatifs, pour un DPO ou un consultant.

La revue ne certifie pas la conformité et ne remplace pas un juriste.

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
npm test            # moteur (10 entreprises fictives, revue automatique) + collecteurs sur un poste fictif + parité JS/Python et parité des trois collecteurs (macOS sur un Mac, Windows dans l'intégration continue)
npm run construire  # fabrique la page, le skill et les prompts universels
npm run securite    # aucun appel réseau, aucun code dynamique, liste fermée, CSP stricte
npm run tout        # les quatre à la suite
```

### État

- **Phase 0** : référentiel du cœur (36 questions, 7 règles d'usage, 38 actions), pack UE, moteur, banc d'essai, page web hors ligne en français et en anglais.
- **Phase 1 (en cours)** : revue automatique d'abord (12 contrôles sur le poste et l'historique des conversations), puis 5 questions clés ; skill, collecteur du poste, analyse locale de l'export (script et page), rapport en ligne de commande, dossier « revue-locale », prompts universels.

À venir : packs États-Unis, Royaume-Uni, Suisse et Canada ; essais du skill avec plusieurs agents et systèmes ; relecture juridique ; audit d'accessibilité ; signature des versions (analyse VirusTotal faite pour chaque version publiée : v0.3.0, 0/65).

### Licence

**[Licence Snouki 1.0](LICENCE.md)** — licence propriétaire de SnoukiTeam.

- **Gratuit pour tous**, particuliers, entreprises et **groupes de sociétés** (toutes leurs entités), y compris à des fins commerciales : utiliser, installer, adapter, redistribuer.
- **Seule contrepartie : la mention** « iaai safe — © SnoukiTeam — Licence Snouki 1.0 », à conserver dans les copies et au pied des rapports, et à citer dans les documents qui s'appuient sur l'outil. Pour un groupe, une mention dans sa documentation interne de déploiement suffit pour toutes ses entités.
- SnoukiTeam reste propriétaire de l'outil et du référentiel ; le nom et les marques ne sont pas concédés.

Les versions publiées avant cette licence restent sous Apache 2.0 (code) et Creative Commons BY 4.0 (référentiel).

Le référentiel est une version de travail non relue par un juriste. Il ne constitue pas un conseil juridique.

---

## English

A free, open, **automatic local review of AI risks**. With no upfront questionnaire, it examines **your computer** (plain-text secrets in AI agent configurations, agents combining private data + outside content + outbound channel, unpinned agent tools, remote tool servers, AI keys) and **your AI conversation export** (personal, sensitive and secret data already given away), then asks only **5 questions** about what no scan can see. **Nothing leaves your machine.**

License: [Snouki License 1.0](LICENCE.md) — free for everyone, including groups of companies; the only condition is the attribution mention.

Use the skill in [`dist/skill/iaai-safe/`](dist/skill/iaai-safe/) with an AI agent on your computer, or the [`dist/revue-locale/`](dist/revue-locale/) folder without one (open `diagnostic.html`, run the collector for your system: `osascript -l JavaScript collecte_poste_macos.js`, `powershell -File collecte_poste_windows.ps1` or `python3 collecte_poste.py`, with `--sortie inventaire.json`; nothing to install; load the file). The page's Content Security Policy blocks every outbound connection. Not legal advice, not a certification.

The score comes from a deterministic engine: same answers, same score, everywhere. An AI may run the conversation but **never computes the score**. A universal core (OECD, ISO, NIST, OWASP) is complemented by territory packs that state their maturity level.

Run `npm run tout` to validate the framework, run the test bench, build the page and run the security check. License: [Snouki License 1.0](LICENCE.md) — free for everyone, including groups of companies; the only condition is keeping and citing the mention.
