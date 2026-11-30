**Êtes-vous en sécurité avec l'IA ?** Revue locale et gratuite des risques de l'IA sur votre ordinateur. Rien n'est envoyé.

| Fichier | Pour qui |
|---|---|
| **iaai-safe-mac.zip** (ou .dmg) | Mac : double-cliquez dessus, puis sur l'app « Lancer la revue iaai safe ». App signée par Snouki et notarisée par Apple ; les résultats s'ouvrent tout seuls (ajoutée à la version après sa publication, voir `outils/signer-mac.sh`). |
| **revue-locale.zip** | Chacun : décompressez, puis double-cliquez sur « Lancer la revue - Mac » ou « Lancer la revue - Windows » (Linux : `lancer-revue-linux.sh`). Rien à installer. |
| **parc.zip** | Service informatique : revue de tous les postes (Intune, Jamf, stratégie de groupe) et synthèse dans la page. Voir `DEPLOIEMENT.md`. |
| skill-iaai-safe.zip | Pour un agent IA sur le poste (Claude Code et autres outils à skills). |
| diagnostic.html | La page seule (questionnaire, chargement d'un inventaire ou d'un export de conversations). |

Vérifiez les fichiers avec `EMPREINTES-SHA256.txt` (`shasum -a 256 <fichier>` sur Mac, `Get-FileHash <fichier>` sous Windows).

Au premier lancement, votre système peut demander une confirmation, car les fichiers ne sont pas encore signés : sur Mac, clic droit › Ouvrir ; sur Windows, « Informations complémentaires › Exécuter quand même ».

Version de travail : référentiel non relu par un juriste ; ni avis juridique ni certification. iaai safe — © SnoukiTeam — Licence Snouki 1.0.
