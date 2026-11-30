#!/usr/bin/env python3
"""Source des packs hors Union européenne (États-Unis, Royaume-Uni, Suisse, Canada).

Écrits ici en Python pour éviter la répétition, puis générés en JSON dans
referentiel/packs/. Statut : projet de travail, NON relu par un juriste du
territoire. Lancer : python3 outils/sources-packs.py
"""
import json
import os

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rep(code, gravite, fr, en):
    return {"code": code, "gravite": gravite, "texte": {"fr": fr, "en": en}}


OUI = rep("oui", "vert", "Oui", "Yes")
PARTIEL = rep("partiel", "orange", "En partie", "Partly")
NON_R = rep("non", "rouge", "Non, ou je ne sais pas", "No, or I don't know")
NON_O = rep("non", "orange", "Non", "No")
TROIS = [OUI, PARTIEL, NON_R]


def q(id_, reference, texte, reponses, action, danger, declenche_si=None, motif=None, pays=None):
    out = {"id": id_, "reference": reference, "texte": texte, "reponses": reponses,
           "action": action, "danger": danger}
    if declenche_si:
        out["declenche_si"] = declenche_si
        out["motif"] = motif
    if pays:
        out["pays"] = pays
    return out


def fr_en(fr, en):
    return {"fr": fr, "en": en}


# Conditions communes, calculées par le moteur à partir de la revue locale.
PERSO = {"un_de": [{"champ": "export_conv_personnelles", "min": 1}, {"champ": "export_conv_sensibles", "min": 1}]}
PRESTATAIRE = {"un_de": [{"champ": "export_conv_personnelles", "min": 1}, {"champ": "export_conv_sensibles", "min": 1}, {"champ": "nb_serveurs_distants", "min": 1}]}
SENSIBLE = {"champ": "export_conv_sensibles", "min": 1}
EXPOSITION = {"un_de": [{"champ": "export_conv_sensibles", "min": 1}, {"champ": "nb_serveurs_secrets", "min": 1}]}
SECRETS = {"un_de": [{"champ": "export_conv_clients", "min": 1}, {"champ": "export_conv_secrets", "min": 1}]}
OUTILS = {"champ": "nb_outils_ia", "min": 1}

M_PERSO = fr_en("La revue a trouvé des données personnelles confiées à un service d'IA.", "The review found personal data given to an AI service.")
M_PRESTA = fr_en("Des données personnelles ou des outils distants passent par un prestataire d'IA.", "Personal data or remote tools go through an AI provider.")
M_SENSIBLE = fr_en("Des données sensibles (santé, RH, bancaires, identifiants) ont été confiées à l'IA.", "Sensitive data (health, HR, banking, IDs) was given to AI.")
M_EXPO = fr_en("Des données sensibles ou des accès ont pu être exposés.", "Sensitive data or access may have been exposed.")
M_SECRETS = fr_en("Des noms de clients ou des secrets ont été confiés à l'IA.", "Client names or secrets were given to AI.")
M_OUTILS = fr_en("Des outils d'IA sont utilisés sur ce poste.", "AI tools are used on this computer.")

AVERT = fr_en(
    "Projet de travail, non relu par un juriste du territoire. Ces questions repèrent des obligations probables ; elles ne remplacent pas un conseil juridique et n'entrent pas dans le score.",
    "Working draft, not reviewed by a local lawyer. These questions flag likely obligations; they are not legal advice and do not count towards the score.")

PACKS = {}

# ---------------------------------------------------------------- États-Unis
PACKS["us"] = {
    "id": "us", "libelle": fr_en("États-Unis", "United States"),
    "libelle_analyse": fr_en("Analyse vie privée et IA (droit fédéral et des États)", "Privacy and AI analysis (federal and state law)"),
    "avertissement": AVERT,
    "questions": [
        q("US-01", "FTC Act, section 5",
          fr_en("Ce que vous dites publiquement de votre usage de l'IA et des données (politique de confidentialité, site, contrats) correspond-il à la réalité ?",
                "Does what you say publicly about your use of AI and data (privacy policy, website, contracts) match reality?"),
          TROIS,
          fr_en("Comparer la politique de confidentialité avec les usages IA réels et la corriger.", "Compare the privacy policy with actual AI uses and correct it."),
          fr_en("Une promesse non tenue sur les données ou l'IA est une pratique trompeuse : la FTC peut imposer des mesures correctives, parfois jusqu'à la suppression des données et des modèles entraînés avec elles.",
                "A broken promise about data or AI is a deceptive practice: the FTC can impose remedies, sometimes including deletion of the data and of models trained on it."),
          PERSO, M_PERSO),
        q("US-02", "California CCPA/CPRA et lois des États sur la vie privée",
          fr_en("Si vous traitez des données de résidents de Californie ou d'autres États dotés d'une loi sur la vie privée, vos fournisseurs d'IA sont-ils liés par un contrat de prestataire (service provider) ?",
                "If you process data of residents of California or other states with a privacy law, are your AI providers bound by a service provider contract?"),
          [rep("pas-concerne", "na", "Pas concerné", "Not applicable"), OUI, PARTIEL, NON_R],
          fr_en("Signer avec chaque fournisseur un contrat qui limite l'usage des données à votre service.", "Sign with each provider a contract limiting data use to your service."),
          fr_en("Sans contrat, transmettre des données à un fournisseur d'IA peut être traité comme une vente ou un partage, avec obligation d'opposition ; amendes administratives d'environ 2 500 $ par violation, 7 500 $ si intentionnelle, montants révisés périodiquement (Californie).",
                "Without a contract, sending data to an AI provider may be treated as a sale or share, triggering opt-out duties; administrative fines of about $2,500 per violation, $7,500 if intentional, amounts adjusted periodically (California)."),
          PRESTATAIRE, M_PRESTA),
        q("US-03", "Lois sur les décisions automatisées en emploi (ex. New York City Local Law 144)",
          fr_en("Utilisez-vous l'IA pour trier des candidats ou évaluer des salariés ?", "Do you use AI to screen applicants or evaluate employees?"),
          [rep("non", "na", "Non", "No"), rep("oui-audite", "vert", "Oui, avec audit et information", "Yes, with audit and notice"), rep("oui", "rouge", "Oui, sans audit ni information", "Yes, without audit or notice")],
          fr_en("Faire réaliser un audit de biais si la loi locale l'exige, et informer les candidats.", "Have a bias audit performed where local law requires it, and inform applicants."),
          fr_en("Plusieurs villes et États encadrent ces outils : audit de biais, information préalable, droit à une alternative ; à New York, amendes par jour de non-conformité. Risque de discrimination au sens du droit fédéral (Title VII).",
                "Several cities and states regulate these tools: bias audit, prior notice, right to an alternative; in New York City, fines per day of non-compliance. Discrimination risk under federal law (Title VII).")),
        q("US-04", "HIPAA (Privacy et Security Rules)",
          fr_en("Si vous traitez des données de santé en tant que professionnel de santé ou prestataire, chaque fournisseur d'IA a-t-il signé un Business Associate Agreement ?",
                "If you handle health data as a covered entity or business associate, has every AI provider signed a Business Associate Agreement?"),
          [rep("pas-concerne", "na", "Pas concerné", "Not applicable"), OUI, NON_R],
          fr_en("Obtenir un BAA ou cesser d'utiliser ce fournisseur pour des données de santé.", "Obtain a BAA or stop using that provider for health data."),
          fr_en("Des données de santé envoyées à une IA sans BAA constituent une divulgation non autorisée : sanctions civiles de l'OCR par violation, et notification de violation possible.",
                "Health data sent to an AI without a BAA is an unauthorised disclosure: OCR civil penalties per violation, and breach notification may be required."),
          SENSIBLE, M_SENSIBLE),
        q("US-05", "Lois des 50 États sur la notification des violations",
          fr_en("Savez-vous quoi faire si des données personnelles ont fuité par une IA (qui notifier, dans quels délais, selon les États) ?",
                "Do you know what to do if personal data leaked through AI (who to notify, by when, depending on the state)?"),
          [rep("procedure", "vert", "Oui, procédure écrite", "Yes, written procedure"), rep("connu", "orange", "Oui, sans procédure", "Yes, no procedure"), NON_R],
          fr_en("Intégrer les fuites par IA à la procédure de réponse aux incidents, avec les délais des États concernés.", "Add AI leaks to the incident response procedure, with the deadlines of the states concerned."),
          fr_en("Chaque État impose ses propres délais et destinataires ; une notification tardive ou absente ajoute des sanctions et des actions en justice.",
                "Each state sets its own deadlines and recipients; late or missing notice adds penalties and lawsuits."),
          EXPOSITION, M_EXPO),
        q("US-06", "GLBA, Safeguards Rule (16 CFR 314)",
          fr_en("Si vous êtes un établissement financier au sens du GLBA, vos fournisseurs d'IA sont-ils sélectionnés et surveillés dans votre programme de sécurité ?",
                "If you are a financial institution under GLBA, are your AI providers selected and overseen within your security program?"),
          [rep("pas-concerne", "na", "Pas concerné", "Not applicable"), OUI, NON_R],
          fr_en("Ajouter les fournisseurs d'IA à la supervision des prestataires du programme de sécurité.", "Add AI providers to the service provider oversight of the security program."),
          fr_en("La règle impose de superviser les prestataires qui accèdent aux données clients ; la FTC peut agir en cas de manquement.",
                "The rule requires overseeing service providers that access customer data; the FTC can act on failures.")),
        q("US-07", "Defend Trade Secrets Act (18 U.S.C. § 1836)",
          fr_en("Les mesures pour garder vos secrets d'affaires hors des IA externes sont-elles documentées ?", "Are the measures keeping your trade secrets out of external AI documented?"),
          [OUI, NON_O],
          fr_en("Documenter les mesures raisonnables de protection.", "Document the reasonable protection measures."),
          fr_en("Un secret n'est protégé que si des « mesures raisonnables » ont été prises : sans elles, impossible d'agir contre son utilisation par d'autres.",
                "A secret is protected only if 'reasonable measures' were taken: without them you cannot act against its use by others."),
          SECRETS, M_SECRETS),
    ]
}

# ---------------------------------------------------------------- Royaume-Uni
PACKS["uk"] = {
    "id": "uk", "libelle": fr_en("Royaume-Uni", "United Kingdom"),
    "libelle_analyse": fr_en("Analyse UK GDPR et Data Protection Act", "UK GDPR and Data Protection Act analysis"),
    "avertissement": AVERT,
    "questions": [
        q("UK-01", "UK GDPR, article 30",
          fr_en("Les usages IA qui traitent des données personnelles figurent-ils dans votre registre des traitements ?", "Are AI uses processing personal data in your record of processing?"),
          TROIS, fr_en("Ajouter une entrée de registre par usage IA.", "Add a record entry per AI use."),
          fr_en("Sans registre, impossible de démontrer la conformité à l'ICO ; amende jusqu'à 8,7 M£ ou 2 % du chiffre d'affaires mondial.", "Without a record you cannot demonstrate compliance to the ICO; fine up to £8.7m or 2% of worldwide turnover."),
          PERSO, M_PERSO),
        q("UK-02", "UK GDPR, article 28",
          fr_en("Chaque fournisseur d'IA qui traite des données personnelles pour vous est-il lié par un contrat de sous-traitance ?", "Is every AI provider processing personal data for you bound by a processor contract?"),
          TROIS, fr_en("Obtenir le contrat de sous-traitance de chaque fournisseur.", "Obtain each provider's processor contract."),
          fr_en("Sans contrat, le fournisseur n'est tenu à rien et vous restez responsable ; amende jusqu'à 8,7 M£ ou 2 %.", "Without a contract the provider owes you nothing and you remain liable; fine up to £8.7m or 2%."),
          PRESTATAIRE, M_PRESTA),
        q("UK-03", "UK GDPR, chapitre V (transferts internationaux)",
          fr_en("Les transferts de données vers des fournisseurs d'IA hors du Royaume-Uni reposent-ils sur un mécanisme valable (régulations d'adéquation, IDTA ou addendum) ?", "Do transfers to AI providers outside the UK rely on a valid mechanism (adequacy regulations, IDTA or addendum)?"),
          [rep("pas-de-transfert", "na", "Aucun transfert", "No transfer"), OUI, rep("ne-sait-pas", "orange", "Je ne sais pas", "I don't know"), rep("non", "rouge", "Non", "No")],
          fr_en("Identifier et documenter le mécanisme de transfert de chaque fournisseur.", "Identify and document each provider's transfer mechanism."),
          fr_en("Un transfert sans mécanisme valable est illicite ; amende jusqu'à 17,5 M£ ou 4 % du chiffre d'affaires mondial.", "A transfer without a valid mechanism is unlawful; fine up to £17.5m or 4% of worldwide turnover."),
          PRESTATAIRE, M_PRESTA),
        q("UK-04", "UK GDPR, article 35",
          fr_en("Les usages IA à risque élevé ont-ils fait l'objet d'une analyse d'impact (DPIA) ?", "Have high-risk AI uses had a DPIA?"),
          [rep("pas-concerne", "na", "Aucun usage de ce type", "No such use"), OUI, NON_R],
          fr_en("Réaliser la DPIA avant de poursuivre ; l'ICO recommande une DPIA pour la plupart des usages d'IA sur des données personnelles.", "Carry out the DPIA before continuing; the ICO expects one for most AI uses of personal data."),
          fr_en("Un traitement à risque élevé sans DPIA est un manquement en soi ; amende jusqu'à 8,7 M£ ou 2 %.", "High-risk processing without a DPIA is a breach in itself; fine up to £8.7m or 2%."),
          SENSIBLE, M_SENSIBLE),
        q("UK-05", "UK GDPR, articles 13 et 14",
          fr_en("Vos mentions d'information indiquent-elles l'usage d'IA sur les données personnelles ?", "Do your privacy notices mention AI use on personal data?"),
          [OUI, NON_O], fr_en("Compléter les mentions d'information.", "Update privacy notices."),
          fr_en("Manquement à la transparence ; amende jusqu'à 17,5 M£ ou 4 %.", "Transparency breach; fine up to £17.5m or 4%."),
          PERSO, M_PERSO),
        q("UK-06", "UK GDPR, articles 22A à 22D (Data (Use and Access) Act 2025)",
          fr_en("Pour les décisions importantes prises seulement par l'IA, les personnes sont-elles informées et peuvent-elles obtenir une intervention humaine et contester ?", "For significant decisions taken solely by AI, are people informed and able to obtain human intervention and contest?"),
          [rep("pas-de-decision", "na", "Aucune décision de ce type", "No such decisions"), OUI, NON_R],
          fr_en("Mettre en place information, intervention humaine et voie de contestation.", "Put in place notice, human intervention and a way to contest."),
          fr_en("Ces garanties sont obligatoires ; à défaut, la décision est contestable et sanctionnable (jusqu'à 17,5 M£ ou 4 %).", "These safeguards are mandatory; without them the decision can be challenged and sanctioned (up to £17.5m or 4%).")),
        q("UK-07", "UK GDPR, articles 33 et 34",
          fr_en("Savez-vous qu'une fuite de données personnelles par une IA peut devoir être notifiée à l'ICO sous 72 heures ?", "Do you know a personal data leak through AI may have to be reported to the ICO within 72 hours?"),
          [rep("procedure", "vert", "Oui, procédure écrite", "Yes, written procedure"), rep("connu", "orange", "Oui, sans procédure", "Yes, no procedure"), NON_R],
          fr_en("Intégrer les fuites par IA à la procédure de gestion des violations.", "Add AI leaks to the breach procedure."),
          fr_en("Une violation non notifiée aggrave la sanction ; amende jusqu'à 8,7 M£ ou 2 %.", "An unreported breach aggravates the sanction; fine up to £8.7m or 2%."),
          EXPOSITION, M_EXPO),
        q("UK-08", "Trade Secrets (Enforcement, etc.) Regulations 2018",
          fr_en("Les mesures pour garder vos secrets d'affaires hors des IA externes sont-elles documentées ?", "Are the measures keeping your trade secrets out of external AI documented?"),
          [OUI, NON_O], fr_en("Documenter les mesures raisonnables de protection.", "Document the reasonable protection measures."),
          fr_en("Sans mesures raisonnables, l'information perd sa qualité de secret d'affaires et sa protection.", "Without reasonable steps, the information loses its trade secret status and protection."),
          SECRETS, M_SECRETS),
    ]
}

# ---------------------------------------------------------------- Suisse
PACKS["ch"] = {
    "id": "ch", "libelle": fr_en("Suisse", "Switzerland"),
    "libelle_analyse": fr_en("Analyse LPD (loi fédérale sur la protection des données)", "FADP analysis (Federal Act on Data Protection)"),
    "avertissement": AVERT,
    "questions": [
        q("CH-01", "LPD, article 12",
          fr_en("Les usages IA qui traitent des données personnelles figurent-ils dans votre registre des activités de traitement (obligatoire dès 250 collaborateurs, ou en cas de risque élevé) ?", "Are AI uses processing personal data in your record of processing activities (mandatory from 250 staff, or where risk is high)?"),
          [rep("pas-concerne", "na", "Pas concerné", "Not applicable"), OUI, PARTIEL, NON_R],
          fr_en("Ajouter une entrée de registre par usage IA.", "Add a record entry per AI use."),
          fr_en("Sans registre, vous ne pouvez pas montrer au Préposé fédéral (PFPDT) ce qui est fait des données.", "Without a record you cannot show the Federal Commissioner (FDPIC) what is done with the data."),
          PERSO, M_PERSO),
        q("CH-02", "LPD, article 9",
          fr_en("Chaque fournisseur d'IA qui traite des données pour vous est-il lié par un contrat de sous-traitance ?", "Is every AI provider processing data for you bound by a processing contract?"),
          TROIS, fr_en("Conclure un contrat de sous-traitance avec chaque fournisseur.", "Conclude a processing contract with each provider."),
          fr_en("Vous restez responsable de ce que fait le fournisseur ; violer intentionnellement les règles sur la sous-traitance est passible d'une amende jusqu'à 250 000 CHF, infligée à la personne responsable (art. 61).", "You remain responsible for what the provider does; intentionally breaching the processing rules is punishable by a fine of up to CHF 250,000, imposed on the responsible individual (Art. 61)."),
          PRESTATAIRE, M_PRESTA),
        q("CH-03", "LPD, articles 16 et 17",
          fr_en("Les données envoyées à des fournisseurs d'IA à l'étranger vont-elles vers un pays reconnu par le Conseil fédéral, ou sont-elles couvertes par des garanties (clauses contractuelles) ?", "Does data sent to AI providers abroad go to a country recognised by the Federal Council, or is it covered by safeguards (contractual clauses)?"),
          [rep("pas-de-transfert", "na", "Aucun transfert", "No transfer"), OUI, rep("ne-sait-pas", "orange", "Je ne sais pas", "I don't know"), rep("non", "rouge", "Non", "No")],
          fr_en("Vérifier le pays de traitement et, si besoin, conclure des clauses contractuelles.", "Check the processing country and, if needed, sign contractual clauses."),
          fr_en("Une communication à l'étranger sans garanties est illicite ; amende jusqu'à 250 000 CHF pour la personne responsable (art. 61).", "A disclosure abroad without safeguards is unlawful; fine up to CHF 250,000 for the responsible individual (Art. 61)."),
          PRESTATAIRE, M_PRESTA),
        q("CH-04", "LPD, article 22",
          fr_en("Les usages IA susceptibles d'entraîner un risque élevé ont-ils fait l'objet d'une analyse d'impact ?", "Have AI uses likely to involve a high risk had an impact assessment?"),
          [rep("pas-concerne", "na", "Aucun usage de ce type", "No such use"), OUI, NON_R],
          fr_en("Réaliser l'analyse d'impact et, si le risque reste élevé, consulter le PFPDT.", "Carry out the assessment and, if the risk remains high, consult the FDPIC."),
          fr_en("Un traitement à risque élevé sans analyse d'impact viole la loi et expose à des mesures du PFPDT.", "High-risk processing without an assessment breaches the law and exposes you to FDPIC measures."),
          SENSIBLE, M_SENSIBLE),
        q("CH-05", "LPD, articles 19 et 21",
          fr_en("Les personnes sont-elles informées de l'usage d'IA et, pour une décision prise uniquement par l'IA, peuvent-elles faire valoir leur point de vue et demander un réexamen humain ?", "Are people informed of AI use and, for a decision taken solely by AI, can they state their view and request human review?"),
          TROIS, fr_en("Compléter l'information et prévoir la possibilité d'un réexamen humain.", "Update notices and provide for human review."),
          fr_en("Manquer intentionnellement au devoir d'informer est passible d'une amende jusqu'à 250 000 CHF pour la personne responsable (art. 60).", "Intentionally failing the duty to inform is punishable by a fine of up to CHF 250,000 for the responsible individual (Art. 60)."),
          PERSO, M_PERSO),
        q("CH-06", "LPD, article 24",
          fr_en("Savez-vous qu'une violation de la sécurité des données entraînant vraisemblablement un risque élevé doit être annoncée au PFPDT dans les meilleurs délais ?", "Do you know a data security breach likely to lead to a high risk must be reported to the FDPIC as soon as possible?"),
          [rep("procedure", "vert", "Oui, procédure écrite", "Yes, written procedure"), rep("connu", "orange", "Oui, sans procédure", "Yes, no procedure"), NON_R],
          fr_en("Intégrer les fuites par IA à la procédure d'annonce des violations.", "Add AI leaks to the breach reporting procedure."),
          fr_en("Une violation non annoncée prive les personnes de la possibilité de se protéger et engage votre responsabilité.", "An unreported breach deprives people of the chance to protect themselves and engages your liability."),
          EXPOSITION, M_EXPO),
        q("CH-07", "Code pénal, article 162, et LCD, article 6",
          fr_en("Les mesures pour garder vos secrets de fabrication et d'affaires hors des IA externes sont-elles documentées ?", "Are the measures keeping your manufacturing and business secrets out of external AI documented?"),
          [OUI, NON_O], fr_en("Documenter les mesures de protection.", "Document the protection measures."),
          fr_en("Sans volonté de garder le secret démontrable, l'information perd sa protection pénale et civile.", "Without a demonstrable intent to keep it secret, the information loses its criminal and civil protection."),
          SECRETS, M_SECRETS),
    ]
}

# ---------------------------------------------------------------- Canada et Québec
PACKS["ca"] = {
    "id": "ca", "libelle": fr_en("Canada", "Canada"),
    "libelle_analyse": fr_en("Analyse LPRPDE et Loi 25 (Québec)", "PIPEDA and Quebec Law 25 analysis"),
    "avertissement": AVERT,
    "questions": [
        q("CA-01", "LPRPDE (PIPEDA), annexe 1, principe 4.1.3",
          fr_en("Vos fournisseurs d'IA sont-ils tenus par contrat à un niveau de protection comparable au vôtre ?", "Are your AI providers contractually bound to a comparable level of protection?"),
          TROIS, fr_en("Prévoir par contrat la protection, l'usage limité et la suppression des données.", "Provide by contract for protection, limited use and deletion of data."),
          fr_en("Vous restez responsable des renseignements confiés à un tiers ; plainte au Commissariat à la protection de la vie privée et recours possibles.", "You remain accountable for information given to a third party; complaints to the Privacy Commissioner and court action are possible."),
          PRESTATAIRE, M_PRESTA),
        q("CA-02", "LPRPDE (PIPEDA), principes 4.2 et 4.3",
          fr_en("Les personnes savent-elles que leurs renseignements passent par une IA, et y ont-elles consenti de façon valable ?", "Do people know their information goes through AI, and have they validly consented?"),
          TROIS, fr_en("Mettre à jour les fins déclarées et recueillir le consentement si nécessaire.", "Update stated purposes and obtain consent where needed."),
          fr_en("Un usage non déclaré ou sans consentement valable est contraire à la loi ; enquête du Commissariat possible.", "An undeclared use or one without valid consent breaches the Act; a Commissioner investigation is possible."),
          PERSO, M_PERSO),
        q("CA-03", "LPRPDE (PIPEDA), article 10.1",
          fr_en("Savez-vous qu'une atteinte aux mesures de sécurité présentant un risque réel de préjudice grave doit être déclarée au Commissariat et aux personnes, et consignée ?", "Do you know a breach of security safeguards posing a real risk of significant harm must be reported to the Commissioner and to individuals, and recorded?"),
          [rep("procedure", "vert", "Oui, procédure écrite", "Yes, written procedure"), rep("connu", "orange", "Oui, sans procédure", "Yes, no procedure"), NON_R],
          fr_en("Intégrer les fuites par IA à la procédure de déclaration et tenir le registre des atteintes.", "Add AI leaks to the reporting procedure and keep the breach record."),
          fr_en("Omettre sciemment de déclarer ou de consigner une atteinte est une infraction passible d'une amende jusqu'à 100 000 $ (art. 28).", "Knowingly failing to report or record a breach is an offence punishable by a fine of up to $100,000 (s. 28)."),
          EXPOSITION, M_EXPO),
        q("CA-QC-01", "Loi 25 (Québec), article 3.3",
          fr_en("Au Québec : une évaluation des facteurs relatifs à la vie privée (EFVP) a-t-elle été faite pour les systèmes d'IA qui traitent des renseignements personnels ?", "In Quebec: has a privacy impact assessment (PIA) been carried out for AI systems processing personal information?"),
          [rep("pas-quebec", "na", "Pas au Québec", "Not in Quebec"), OUI, NON_R],
          fr_en("Réaliser l'EFVP avant de déployer ou de modifier le système.", "Carry out the PIA before deploying or changing the system."),
          fr_en("Obligatoire pour tout projet de système d'information traitant des renseignements personnels ; sanctions administratives pécuniaires jusqu'à 10 M$ ou 2 % du chiffre d'affaires mondial.", "Mandatory for any information system project processing personal information; administrative monetary penalties up to $10m or 2% of worldwide turnover."),
          PERSO, M_PERSO),
        q("CA-QC-02", "Loi 25 (Québec), article 17",
          fr_en("Au Québec : avant de communiquer des renseignements à un fournisseur d'IA hors Québec, avez-vous évalué que la protection y sera adéquate ?", "In Quebec: before disclosing information to an AI provider outside Quebec, did you assess that protection there will be adequate?"),
          [rep("pas-quebec", "na", "Pas au Québec", "Not in Quebec"), OUI, NON_R],
          fr_en("Réaliser l'évaluation et l'encadrer par une entente écrite.", "Carry out the assessment and cover it with a written agreement."),
          fr_en("Une communication hors Québec sans évaluation est contraire à la loi ; sanctions jusqu'à 10 M$ ou 2 %.", "A disclosure outside Quebec without assessment breaches the law; penalties up to $10m or 2%."),
          PRESTATAIRE, M_PRESTA),
        q("CA-QC-03", "Loi 25 (Québec), article 12.1",
          fr_en("Au Québec : les personnes visées par une décision fondée exclusivement sur un traitement automatisé en sont-elles informées, avec la possibilité de faire réviser la décision ?", "In Quebec: are people subject to a decision based exclusively on automated processing informed, with the option of having it reviewed?"),
          [rep("pas-de-decision", "na", "Aucune décision de ce type", "No such decisions"), OUI, NON_R],
          fr_en("Informer au plus tard au moment de la décision et prévoir une révision par une personne.", "Inform at the latest when the decision is made and provide review by a person."),
          fr_en("Obligation expresse ; sanctions administratives jusqu'à 10 M$ ou 2 %.", "Express obligation; administrative penalties up to $10m or 2%.")),
        q("CA-QC-04", "Loi 25 (Québec), articles 3.5 et 3.8",
          fr_en("Au Québec : un incident de confidentialité présentant un risque de préjudice sérieux serait-il déclaré à la Commission d'accès à l'information et aux personnes, et inscrit au registre ?", "In Quebec: would a confidentiality incident posing a risk of serious injury be reported to the Commission d'accès à l'information and to individuals, and logged?"),
          [rep("pas-quebec", "na", "Pas au Québec", "Not in Quebec"), rep("procedure", "vert", "Oui, procédure écrite", "Yes, written procedure"), NON_R],
          fr_en("Intégrer les fuites par IA à la procédure d'incident et tenir le registre.", "Add AI leaks to the incident procedure and keep the register."),
          fr_en("Un incident non déclaré expose aux sanctions administratives et pénales de la loi (jusqu'à 25 M$ ou 4 % pour les infractions pénales).", "An unreported incident exposes you to the Act's administrative and penal sanctions (up to $25m or 4% for penal offences)."),
          EXPOSITION, M_EXPO),
    ]
}


def main():
    for id_, pack in PACKS.items():
        chemin = os.path.join(RACINE, "referentiel", "packs", id_ + ".json")
        with open(chemin, "w", encoding="utf-8") as f:
            f.write(json.dumps(pack, ensure_ascii=False, indent=2) + "\n")
        print("Pack écrit : referentiel/packs/%s.json (%d obligations)" % (id_, len(pack["questions"])))


if __name__ == "__main__":
    main()
