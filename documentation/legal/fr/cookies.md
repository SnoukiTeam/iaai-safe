# Politique Cookies — iaai safe Famille

**Version :** 1.0
**En vigueur :** à la date de mise en service

> Conforme à la directive 2002/58/CE (« ePrivacy »), au Règlement (UE) 2016/679
> (RGPD), à l'article 82 de la loi n° 78-17 du 6 janvier 1978 modifiée
> (« Informatique et Libertés ») et aux lignes directrices et recommandation de la
> CNIL du 17 septembre 2020 relatives aux cookies et autres traceurs.

---

## 1. Qu'est-ce qu'un cookie ou un traceur ?

Un **cookie** est un petit fichier texte déposé par un site internet sur
l'appareil de l'utilisateur (ordinateur, téléphone, tablette) lors de la
navigation. Plus largement, la loi vise tous les **traceurs** : toute
information lue ou écrite sur votre appareil, qu'il s'agisse d'un cookie, d'un
élément du **stockage local** du navigateur (`localStorage`), du **stockage de
session** (`sessionStorage`) ou d'un identifiant gardé par une application
mobile.

Ces traceurs peuvent être déposés par l'éditeur du service (**traceurs
internes**) ou par des services tiers (**traceurs tiers**).

**En résumé, pour iaai safe Famille :**
- **aucun cookie publicitaire, aucun cookie de mesure d'audience** dans
  l'application ;
- seuls quelques éléments **strictement nécessaires** au fonctionnement sont
  gardés dans le stockage local de votre appareil (article 3.1) ;
- le site de présentation `https://iaaisafe.com` mesure sa fréquentation
  **sans aucun cookie** (article 3.3) ;
- **aucun bandeau de consentement** n'est donc nécessaire.

---

## 2. Qui est responsable ?

Les traceurs décrits ici sont gérés par la société **Snouki.fr SAS**,
110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France, RCS Nanterre 882 650 062 (ci-après « **iaai safe** »), éditeur du site
`https://iaaisafe.com`, de l'application web `https://iaaisafe.com/app`
et des applications mobiles iaai safe Famille, publiées sous le
compte développeur Snouki.

Contact : `dpo@iaaisafe.com`

---

## 3. Quels traceurs utilisons-nous ?

### 3.1 Application iaai safe Famille — éléments strictement nécessaires (exemptés de consentement)

L'application ne dépose pas de cookie de suivi. Elle garde uniquement, dans le
stockage de votre navigateur (ou dans le stockage local de l'application sur un
téléphone), les éléments suivants, indispensables au service demandé. Ils ne
servent ni à la publicité, ni à la mesure d'audience, ni au profilage.

| Élément | Où | Finalité | Durée |
|---------|----|----------|-------|
| Jeton de session du parent | Stockage local (`localStorage`) | Garder le parent connecté à son espace après authentification | 7 jours |
| Langue choisie | Stockage local (`localStorage`) | Afficher l'application dans la langue choisie (fr, en, de, es, it, nl) | Jusqu'à ce que vous changiez de langue ou effaciez les données du navigateur ou de l'application |
| Jeton d'appareil de l'enfant | Stockage local (`localStorage`), téléphone de l'enfant | Reconnaître le téléphone jumelé de l'enfant ; le serveur n'en garde qu'une empreinte (hachage), jamais le jeton lui-même | Tant que le téléphone reste jumelé au compte familial, ou jusqu'à l'effacement des données de l'application |
| État de jumelage en cours | Stockage local (`localStorage`), téléphone de l'enfant | Poursuivre le jumelage pendant que le parent approuve le code (8 caractères, valable 10 minutes) | Le temps du jumelage ; il n'a plus d'utilité une fois le jumelage terminé ou le code expiré |
| Jeton de contrôle de connexion Google / Apple / LinkedIn | Stockage de session (`sessionStorage`) | Vérifier que le retour de Google, Apple ou LinkedIn correspond bien à la connexion demandée par le parent (protection contre la falsification de requête) | Le temps de la connexion ; effacé au plus tard à la fermeture de l'onglet |

**Historique de la séance :** l'historique d'une séance de l'enfant reste dans
la mémoire de l'application, sur le téléphone de l'enfant, et il est effacé à la
fin de la séance (fermeture de l'application ou fin du temps de séance). Il n'est pas
conservé par iaai safe sur ses serveurs et les parents n'y ont pas accès (voir
la Politique de confidentialité).

**Base légale :** ces éléments sont strictement nécessaires à la fourniture du
service expressément demandé par l'utilisateur ; ils sont exemptés de
consentement préalable (article 82, 2° de la loi Informatique et Libertés).

### 3.2 Traceurs que nous n'utilisons pas

iaai safe ne dépose et ne lit, ni dans l'application ni sur le site :
- **aucun cookie ou traceur publicitaire** (régie, réseau social, reciblage) ;
- **aucun outil de mesure d'audience** dans l'application ;
- **aucun outil d'enregistrement de session** ou de carte de chaleur ;
- dans les applications mobiles, **aucun identifiant publicitaire** (IDFA
  d'Apple, identifiant publicitaire Android de Google), aucun identifiant
  matériel persistant (adresse MAC, IMEI, numéro de série) et aucune empreinte
  d'appareil (« fingerprinting ») ; aucun kit de développement (SDK) à finalité
  publicitaire ou de profilage n'est intégré.

Les utilisateurs de l'application sont en partie des **enfants de 10 à 16 ans** :
aucune donnée n'est utilisée à des fins de publicité, de profilage commercial ou
de revente.

**Notifications :** lorsque le parent active les notifications, son navigateur
ou son téléphone fournit une adresse d'abonnement émise par le service de
notification de l'appareil (Apple, Google ou Mozilla). iaai safe la conserve
uniquement pour envoyer les alertes au parent, jusqu'à la suppression du compte
ou jusqu'à ce que le service de notification la déclare expirée ; elle n'est
utilisée à aucune autre fin. Le parent peut désactiver les notifications à tout
moment dans les réglages de son navigateur ou de son téléphone.

### 3.3 Site de présentation iaaisafe.com — mesure d'audience sans cookie

Le site `https://iaaisafe.com` utilise **Matomo, hébergé par Snouki.fr SAS**,
configuré **sans aucun cookie** :
- adresses IP **anonymisées** ;
- respect du réglage « **Do Not Track** » de votre navigateur ;
- statistiques utilisées uniquement pour connaître la fréquentation du site,
  sans croisement avec d'autres traitements et sans transmission à des tiers.

**Base légale :** exemption de consentement prévue par la CNIL pour la mesure
d'audience strictement limitée à ces finalités ; aucun bandeau n'est affiché.

### 3.4 Connexion avec Google, Apple ou LinkedIn

Le parent peut créer son compte ou se connecter avec Google, Apple ou LinkedIn. En
cliquant sur ce bouton, il est **redirigé vers le site de ce fournisseur**, qui
applique **ses propres cookies et sa propre politique** de confidentialité,
sous sa seule responsabilité. iaai safe ne dépose aucun cookie de ces
fournisseurs sur ses propres pages. Au retour, iaai safe reçoit uniquement
l'identifiant du parent chez ce fournisseur, son adresse e-mail et son prénom.

Pour en savoir plus, reportez-vous aux politiques de cookies et de
confidentialité de Google, d'Apple et de LinkedIn.

---

## 4. Comment gérer ces traceurs ?

### 4.1 Pas de bandeau de consentement

Les seuls éléments utilisés étant strictement nécessaires (article 3.1) ou
exemptés (article 3.3), aucun bandeau de consentement n'est affiché. Si
iaai safe venait à utiliser un traceur soumis à consentement, il ne serait
déposé qu'après votre accord explicite, recueilli par un bandeau permettant de
**refuser aussi simplement que d'accepter**, et la présente Politique serait
mise à jour au préalable.

### 4.2 Effacer les données de votre navigateur ou de l'application

Vous pouvez à tout moment effacer le stockage local et les cookies depuis les
paramètres de votre navigateur :

- **Chrome** : Paramètres → Confidentialité et sécurité → Cookies et autres données des sites
- **Firefox** : Paramètres → Vie privée et sécurité → Cookies et données de sites
- **Safari** : Réglages → Confidentialité → Gérer les données de sites web
- **Edge** : Paramètres → Cookies et autorisations de site

Sur un téléphone, vous pouvez effacer les données de l'application depuis les
réglages du système, ou désinstaller l'application.

**Attention :** ces éléments étant nécessaires au service, leur effacement
**déconnecte le parent** de son espace et, sur le téléphone de l'enfant,
**supprime le jumelage** : le téléphone devra être jumelé à nouveau avec un
nouveau code approuvé par le parent.

### 4.3 Retirer un téléphone de la famille

Le parent peut retirer à tout moment un téléphone jumelé depuis son espace ;
l'empreinte du jeton d'appareil correspondant cesse alors d'être reconnue par
le serveur.

---

## 5. Transferts de données hors Union européenne

Les éléments décrits à l'article 3.1 restent sur votre appareil et sur les
serveurs hébergés chez Scaleway SAS en France (Paris). La
mesure d'audience du site (article 3.3) est hébergée par Snouki.fr SAS.

Lorsque vous utilisez la connexion Google, Apple ou LinkedIn, vos échanges avec ces
fournisseurs relèvent de leurs propres politiques, qui peuvent prévoir des
transferts hors de l'Union européenne.

Les autres traitements du service (notamment l'envoi des messages au modèle
d'IA) ne reposent pas sur des traceurs et sont décrits dans la Politique de
confidentialité.

---

## 6. Vos droits RGPD

Conformément au RGPD et à la loi Informatique et Libertés, vous disposez des
droits suivants sur les données liées aux traceurs :

- **Droit d'accès** : savoir quelles données nous avons sur vous ;
- **Droit de rectification** : corriger des données inexactes ;
- **Droit à l'effacement** : demander la suppression ;
- **Droit d'opposition** : vous opposer au traitement ;
- **Droit à la limitation** : restreindre le traitement ;
- **Droit à la portabilité** : recevoir vos données dans un format structuré ;
- **Droit de définir des directives** relatives au sort de vos données après
  votre décès.

Le parent, titulaire de l'autorité parentale, exerce ces droits pour son enfant ;
à partir de 15 ans, l'adolescent peut aussi les exercer lui-même, notamment
demander l'effacement des données le concernant.

Pour exercer ces droits : `dpo@iaaisafe.com`.

En cas de réclamation non résolue, vous pouvez saisir la **CNIL** :
`www.cnil.fr` ou par courrier : 3 Place de Fontenoy, TSA 80715, 75334 Paris
Cedex 07.

---

## 7. Liens utiles

- **CNIL — Cookies et autres traceurs** : `https://www.cnil.fr/fr/cookies-et-autres-traceurs`
- **CNIL — Vos droits** : `https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles`
- **Règlement général sur la protection des données (RGPD)** :
  `https://eur-lex.europa.eu/eli/reg/2016/679/oj`
- **Politique de confidentialité d'iaai safe** : `https://iaaisafe.com/legal/fr/confidentialite.html`

---

## 8. Modifications de la présente Politique

iaai safe peut modifier la présente Politique Cookies pour refléter des
évolutions techniques, réglementaires ou d'usage. Toute modification
significative est signalée dans l'application et sur le site avant son entrée
en vigueur, avec mise à jour de la version et de la date.

---

## 9. Langue

La présente Politique est disponible en français, anglais, allemand, espagnol,
italien et néerlandais. **En cas de divergence, la version française fait foi.**

---

## Annexe — Historique des versions

| Version | Date | Modifications principales |
|---------|------|----|
| v1.0 | à la date de mise en service | Version initiale |

---

*Pour toute question : `dpo@iaaisafe.com`.*
