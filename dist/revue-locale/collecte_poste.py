#!/usr/bin/env python3
"""Collecteur du poste — lecture seule, liste fermée, rien ne sort.

Ce script regarde UNIQUEMENT les emplacements listés dans chemins-poste.json
(publié avec lui). Il ne parcourt aucun dossier, n'ouvre aucun profil de
navigateur, ne lit jamais la valeur d'une clé ou d'un mot de passe, et
n'utilise aucune fonction réseau.

Usage :
  python3 collecte_poste.py --plan              # affiche ce qui serait regardé, sans rien lire
  python3 collecte_poste.py --sortie inventaire.json
  python3 collecte_poste.py --parc /partage/diagnostic-ia --cle-parc <clé de l'entreprise>   # mode parc
  python3 collecte_poste.py --parc /partage/diagnostic-ia --service "Comptabilité"          # avec l'étiquette du service
  python3 collecte_poste.py --home /chemin/test  # pour les tests uniquement

Bibliothèque standard uniquement. Python 3.8 ou plus.
"""
import argparse
import getpass
import hashlib
import hmac
import json
import os
import platform
import plistlib
import re
import shutil
import sys
import unicodedata

ICI = os.path.dirname(os.path.abspath(__file__))
LONGUEUR_MAX = 60


def systeme():
    s = platform.system()
    if s == "Darwin":
        return "macos"
    if s == "Windows":
        return "windows"
    return "linux"


def charger_liste():
    with open(os.path.join(ICI, "chemins-poste.json"), encoding="utf-8") as f:
        return json.load(f)


def dossiers(home):
    return {
        "{HOME}": home,
        "{APPDATA}": os.environ.get("APPDATA", os.path.join(home, "AppData", "Roaming")),
        "{LOCALAPPDATA}": os.environ.get("LOCALAPPDATA", os.path.join(home, "AppData", "Local")),
    }


def developper(modele, remplacements):
    for k, v in remplacements.items():
        modele = modele.replace(k, v)
    return os.path.normpath(modele)


def chemins_pour(entree, sys_id):
    return list(entree.get("tous", [])) + list(entree.get(sys_id, []))


class Masque:
    """Retire de toute chaîne sortante ce qui pourrait identifier la personne."""

    def __init__(self, home):
        self.home = home
        try:
            self.utilisateur = getpass.getuser()
        except Exception:
            self.utilisateur = ""
        self.courriel = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")

    def chemin(self, texte):
        """Chemin affichable : le dossier personnel devient ~ (pas de troncature)."""
        t = str(texte)
        if self.home and t.startswith(self.home):
            t = "~" + t[len(self.home):]
        return t.replace("\\", "/")

    def __call__(self, texte):
        t = str(texte)
        if self.home:
            t = t.replace(self.home, "~")
        if self.utilisateur and len(self.utilisateur) > 2:
            t = re.sub(re.escape(self.utilisateur), "[utilisateur]", t, flags=re.IGNORECASE)
        t = self.courriel.sub("[courriel]", t)
        t = "".join(c for c in t if c.isprintable())
        return t[:LONGUEUR_MAX]


def nom_commande(valeur, masque):
    """Ne garde que le nom du programme lancé, jamais ses arguments."""
    if not valeur:
        return None
    if isinstance(valeur, list):
        valeur = valeur[0] if valeur else ""
    base = os.path.basename(str(valeur).strip().split(" ")[0])
    return masque(base) or None


def jetons(*textes):
    """Découpe des textes en mots minuscules (pour reconnaître le type d'un serveur)."""
    out = set()
    for t in textes:
        if isinstance(t, list):
            t = " ".join(str(x) for x in t)
        out.update(x for x in re.split(r"[^a-z0-9]+", str(t or "").lower()) if x)
    return out


DRAPEAUX_SANS_VALEUR = {"-y", "--yes", "-q", "--quiet", "--rm", "-i", "-t", "-it", "--init", "run", "dlx", "exec", "x", "--from"}


MOTIF_PAQUET = re.compile(r"^[@A-Za-z0-9][A-Za-z0-9._\-/@:=+]{0,80}$")
MOTIF_SECRET = re.compile(r"(sk-|ghp_|github_pat_|AKIA|AIza|xox[bpa]-|eyJ)|[A-Za-z0-9_\-]{32,}")


def paquet_lance(args):
    """Premier argument qui désigne le paquet ou l'image lancés.
    Saute la valeur d'une option inconnue (--token XXX) ; renvoie None si ce n'est
    pas clairement un nom de paquet, pour ne jamais restituer un secret."""
    sauter = False
    for a in args if isinstance(args, list) else []:
        a = str(a)
        if sauter:
            sauter = False
            continue
        if a in DRAPEAUX_SANS_VALEUR:
            continue
        if a.startswith("-"):
            sauter = "=" not in a
            continue
        if MOTIF_PAQUET.match(a) and not MOTIF_SECRET.search(a):
            return a
        return None
    return None


def version_epinglee(commande, args):
    """Vrai si le paquet lancé par npx/uvx/docker… porte une version précise."""
    paquet = paquet_lance(args)
    if not paquet:
        return False
    if commande in ("docker", "podman"):
        if "@sha256:" in paquet:
            return True
        etiquette = paquet.rsplit("/", 1)[-1]
        return ":" in etiquette and not etiquette.endswith(":latest")
    nom = paquet[1:] if paquet.startswith("@") else paquet
    m = re.search(r"(?:@|==)v?(\d[\w.\-]*)$", nom)
    return bool(m)


def portee_fichiers(args, home, masque):
    """Dossiers donnés à un serveur d'accès aux fichiers, et portée de l'accès :
    « disque » (racine), « dossier-personnel » (tout ~), « dossiers » (dossiers précis)."""
    chemins = []
    for a in args if isinstance(args, list) else []:
        a = str(a)
        if a.startswith("/") or a.startswith("~") or re.match(r"^[A-Za-z]:[\\/]", a):
            chemins.append(a)
    if not chemins:
        return None, []
    portee = "dossiers"
    for c in chemins:
        net = c.rstrip("/\\") or "/"
        if net in ("/", "~") or re.match(r"^[A-Za-z]:$", net) or net in ("/Users", "/home", "C:\\Users"):
            portee = "disque" if net in ("/",) or re.match(r"^[A-Za-z]:$", net) else "dossier-personnel"
            if portee == "disque":
                break
        elif home and os.path.normpath(net) == os.path.normpath(home):
            portee = "dossier-personnel"
    return portee, [c if c.startswith("~") else masque.chemin(c) for c in chemins][:10]


def resumer_serveurs(table, masque, liste):
    serveurs = []
    if not isinstance(table, dict):
        return serveurs
    cats_def = {k: set(v) for k, v in liste.get("categories_serveurs", {}).items() if not k.startswith("_")}
    lanceurs = set(liste.get("lanceurs", []))
    mots_fichiers = set(liste.get("serveurs_fichiers", []))
    for nom in sorted(table.keys()):
        conf = table[nom] if isinstance(table[nom], dict) else {}
        env = conf.get("env") or conf.get("environment") or {}
        entetes = conf.get("headers") or {}
        distant = bool(conf.get("url") or conf.get("serverUrl") or conf.get("httpUrl")) or conf.get("type") in ("http", "sse", "streamable-http")
        commande = None if distant else nom_commande(conf.get("command"), masque)
        args = conf.get("args") or []
        mots = jetons(nom, conf.get("command"), args, conf.get("url"))
        categories = sorted(c for c, cles in cats_def.items() if mots & cles)
        if distant:  # un serveur distant reçoit des données et renvoie du contenu extérieur
            categories = sorted(set(categories) | {"contenu-externe", "sortie"})
        lanceur = (commande or "").lower() in lanceurs
        portee, chemins_autorises = (None, [])
        if mots & mots_fichiers:
            portee, chemins_autorises = portee_fichiers(args, masque.home, masque)
        url = str(conf.get("url") or conf.get("serverUrl") or conf.get("httpUrl") or "")
        hote = re.match(r"^[a-z][a-z0-9+.\-]*://([^/:?#@]+)", url, flags=re.IGNORECASE)
        serveurs.append({
            "nom": masque(nom),
            "type": "distant" if distant else "local",
            "commande": commande,
            "categories": categories,
            "lanceur": lanceur,
            "version_epinglee": version_epinglee((commande or "").lower(), args) if lanceur else None,
            "paquet": masque(paquet_lance(args)) if lanceur and paquet_lance(args) else None,
            "hote": hote.group(1).lower() if hote else None,
            "portee_fichiers": portee,
            "chemins_autorises": chemins_autorises,
            # Uniquement les NOMS des variables et en-têtes : jamais leurs valeurs.
            "variables": sorted(masque(k) for k in env.keys()) if isinstance(env, dict) else [],
            "entetes": sorted(masque(k) for k in entetes.keys()) if isinstance(entetes, dict) else [],
        })
    return serveurs


def _valeur_toml(v):
    v = v.strip()
    if v.startswith('"') and v.endswith('"') and len(v) >= 2:
        return v[1:-1].replace('\\"', '"').replace("\\\\", "\\")
    if v.startswith("'") and v.endswith("'") and len(v) >= 2:
        return v[1:-1]
    if v in ("true", "false"):
        return v == "true"
    if v.startswith("[") and v.endswith("]"):
        return [_valeur_toml(x) for x in re.findall(r'"(?:[^"\\]|\\.)*"|\'[^\']*\'|[^,\s\]\[]+', v[1:-1])]
    if v.startswith("{") and v.endswith("}"):
        d = {}
        for k, x in re.findall(r'([A-Za-z0-9_\-"\.]+)\s*=\s*("(?:[^"\\]|\\.)*"|\'[^\']*\'|[^,}]+)', v[1:-1]):
            d[k.strip('"')] = _valeur_toml(x)
        return d
    return v


def lire_toml(texte):
    """Lecteur TOML minimal (tables, chaînes, booléens, tableaux et tables en ligne),
    identique dans les trois collecteurs (Python, JavaScript, PowerShell)."""
    racine, courant, tampon = {}, None, None
    courant = racine
    for brute in texte.splitlines():
        ligne = brute.strip()
        if tampon is not None:
            tampon += " " + ligne
            if tampon.count("[") <= tampon.count("]"):
                k, v = tampon.split("=", 1)
                courant[k.strip().strip('"')] = _valeur_toml(v)
                tampon = None
            continue
        if not ligne or ligne.startswith("#"):
            continue
        m = re.match(r'^\[([^\[\]]+)\]$', ligne)
        if m:
            courant = racine
            for partie in re.findall(r'"[^"]*"|[^.]+', m.group(1)):
                courant = courant.setdefault(partie.strip().strip('"'), {})
            continue
        if "=" in ligne:
            k, v = ligne.split("=", 1)
            v = v.strip()
            m = re.match(r'^("(?:[^"\\]|\\.)*"|\'[^\']*\')', v)
            v = m.group(1) if m else v.split("#", 1)[0].strip()
            if v.startswith("[") and v.count("[") > v.count("]"):
                tampon = ligne
                continue
            courant[k.strip().strip('"')] = _valeur_toml(v)
    return racine


def lire_toml_serveurs(texte):
    """Tables [mcp_servers.nom] d'un fichier TOML."""
    return lire_toml(texte).get("mcp_servers", {}) or {}


def region_depuis(texte):
    """« fr_FR.UTF-8 » ou « fr-FR » -> « FR » ; sinon None."""
    m = re.match(r"^[a-z]{2,3}[_-]([A-Z]{2})\b", str(texte or ""))
    return m.group(1) if m else None


def detecter_region(home, sys_id, liste, rempl):
    """Pays proposé d'après les réglages du système. Renvoie (code, source)."""
    reg = liste.get("region") or {}
    for v in reg.get("variables", []):
        r = region_depuis(os.environ.get(v))
        if r:
            return r, v
    for modele in reg.get(sys_id, []):
        chemin = developper(modele, rempl)
        if os.path.isfile(chemin):
            try:
                with open(chemin, "rb") as f:
                    r = region_depuis(plistlib.load(f).get("AppleLocale"))
                if r:
                    return r, "AppleLocale"
            except Exception:
                pass
    return None, None


VALEURS_CLAUDE = {"default", "acceptEdits", "plan", "bypassPermissions", "dontAsk"}
VALEURS_CODEX_APPROBATION = {"untrusted", "on-failure", "on-request", "never"}
VALEURS_CODEX_BAC = {"read-only", "workspace-write", "danger-full-access"}


def lire_reglages(entree, chemin):
    """N'extrait que les quelques réglages qui disent ce qu'un agent peut faire sans demander."""
    with open(chemin, encoding="utf-8") as f:
        texte = f.read()
    if entree["id"] == "claude-code-reglages":
        perms = (json.loads(texte).get("permissions") or {})
        mode = perms.get("defaultMode")
        allow = [str(x) for x in (perms.get("allow") or [])]
        return {
            "mode": mode if mode in VALEURS_CLAUDE else ("autre" if mode else None),
            "commandes_sans_validation": any(a in ("Bash", "Bash(*)", "Bash(*:*)") for a in allow),
        }
    if entree["id"] == "codex-reglages":
        d = lire_toml(texte)
        ap, sb = d.get("approval_policy"), d.get("sandbox_mode")
        return {
            "approbation": ap if ap in VALEURS_CODEX_APPROBATION else ("autre" if ap else None),
            "bac_a_sable": sb if sb in VALEURS_CODEX_BAC else ("autre" if sb else None),
        }
    return {}


def collecter(home, sys_id, liste):
    masque = Masque(home)
    rempl = dossiers(home)
    resultat = {
        "format": "inventaire-poste/1",
        "systeme": sys_id,
        "applications": [],
        "commandes": [],
        "configurations": [],
        "variables_cles": [],
        "elements_regardes": [],
        "erreurs": [],
    }

    for app in liste["applications"]:
        for modele in app.get(sys_id, []):
            resultat["elements_regardes"].append("application:" + app["id"])
            if os.path.exists(developper(modele, rempl)):
                resultat["applications"].append({"id": app["id"], "nom": app["nom"],
                                                 "grand_public": bool(app.get("grand_public")),
                                                 "modele_local": bool(app.get("modele_local"))})
                break

    for cmd in liste["commandes"]:
        resultat["elements_regardes"].append("commande:" + cmd["id"])
        if shutil.which(cmd["commande"]):
            resultat["commandes"].append({"id": cmd["id"], "nom": cmd["nom"],
                                          "modele_local": bool(cmd.get("modele_local"))})

    for conf in liste["configurations"]:
        for modele in chemins_pour(conf, sys_id):
            chemin = developper(modele, rempl)
            resultat["elements_regardes"].append("configuration:" + conf["id"])
            if not os.path.isfile(chemin):
                continue
            try:
                with open(chemin, encoding="utf-8") as f:
                    texte = f.read()
                if conf["format"] == "toml":
                    table = lire_toml_serveurs(texte)
                else:
                    donnees = json.loads(texte)
                    table = dict(donnees.get(conf["cle"], {}) or {})
                    if conf.get("aussi_dans_projets"):
                        for projet in (donnees.get("projects") or {}).values():
                            if isinstance(projet, dict):
                                for k, v in (projet.get(conf["cle"]) or {}).items():
                                    table.setdefault(k, v)
                serveurs = resumer_serveurs(table, masque, liste)
                toutes = set(c for s in serveurs for c in s["categories"])
                resultat["configurations"].append({
                    "id": conf["id"], "outil": conf["outil"],
                    "application": conf.get("application"),
                    "fichier": masque.chemin(chemin),
                    "serveurs": serveurs,
                    "nb_serveurs": len(serveurs),
                    "nb_distants": sum(1 for s in serveurs if s["type"] == "distant"),
                    # Un même agent qui réunit les trois capacités : fuite possible.
                    "trois_elements": {"donnees-privees", "contenu-externe", "sortie"} <= toutes,
                })
            except Exception as e:  # fichier illisible : on le signale sans le recopier
                resultat["erreurs"].append({"configuration": conf["id"], "erreur": "illisible"})

    resultat["reglages_agents"] = []
    for entree in liste.get("reglages_agents", []):
        for modele in chemins_pour(entree, sys_id):
            chemin = developper(modele, rempl)
            resultat["elements_regardes"].append("reglages:" + entree["id"])
            if not os.path.isfile(chemin):
                continue
            try:
                r = lire_reglages(entree, chemin)
                r.update({"id": entree["id"], "outil": entree["outil"], "fichier": masque.chemin(chemin)})
                resultat["reglages_agents"].append(r)
            except Exception as e:
                resultat["erreurs"].append({"reglages": entree["id"], "erreur": "illisible"})

    resultat["nom_poste"] = masque.chemin((platform.node() or "").split(".")[0]) or None

    region, source = detecter_region(home, sys_id, liste, rempl)
    resultat["region_systeme"] = region
    resultat["region_source"] = source
    resultat["elements_regardes"].append("region:" + (source or "aucune"))

    for nom in liste["variables_cles"]:
        if os.environ.get(nom):
            resultat["variables_cles"].append(nom)

    resultat["elements_regardes"] = sorted(set(resultat["elements_regardes"]))
    return resultat


def plan(home, sys_id, liste):
    rempl = dossiers(home)
    lignes = ["Le collecteur regardera uniquement :", "", "Applications (présence seulement) :"]
    for app in liste["applications"]:
        for m in app.get(sys_id, []):
            lignes.append("  - " + developper(m, rempl).replace(home, "~"))
    lignes.append("")
    lignes.append("Commandes (présence dans le PATH) : " + ", ".join(c["commande"] for c in liste["commandes"]))
    lignes.append("")
    lignes.append("Fichiers de configuration (noms des serveurs MCP et des variables, jamais les valeurs) :")
    for conf in liste["configurations"]:
        for m in chemins_pour(conf, sys_id):
            lignes.append("  - " + developper(m, rempl).replace(home, "~"))
    lignes.append("")
    lignes.append("Variables d'environnement (présence du nom seulement) : " + ", ".join(liste["variables_cles"]))
    lignes.append("")
    lignes.append("Réglages d'agents (seulement ce qu'ils peuvent faire sans demander) :")
    for entree in liste.get("reglages_agents", []):
        for m in chemins_pour(entree, sys_id):
            lignes.append("  - " + developper(m, rempl).replace(home, "~") + " : " + entree.get("_extrait", ""))
    lignes.append("")
    lignes.append("Nom de l'ordinateur (pour l'en-tête du rapport local).")
    reg = liste.get("region") or {}
    lignes.append("")
    lignes.append("Pays proposé (à confirmer) : variables " + ", ".join(reg.get("variables", []))
                  + "".join(", et la seule clé AppleLocale de " + developper(m, rempl).replace(home, "~") for m in reg.get(sys_id, [])))
    lignes.append("")
    lignes.append("Jamais lus : profils de navigateur, historiques, mots de passe, valeurs des clés, autres dossiers.")
    return "\n".join(lignes)


SERVICE_PONCTUATION = "_ .&'()/-"


def _caractere_service(c):
    # Lettres, chiffres et marques (accents décomposés) de toute écriture : comme [\p{L}\p{N}\p{M}] en JavaScript et .NET.
    return c.isalnum() or c in SERVICE_PONCTUATION or unicodedata.category(c).startswith("M")


def etiquette_service(texte):
    """Étiquette de service donnée par le déploiement (groupe Intune, Jamf, unité d'organisation) :
    espaces resserrés, 60 caractères au plus, lettres, chiffres et . & ' ( ) / - _ seulement.
    Renvoie None si elle est absente, lève ValueError si elle est refusée.
    C'est le nom d'un service, jamais celui d'une personne."""
    if texte is None:
        return None
    e = " ".join(str(texte).split())
    if not e:
        return None
    if len(e) > 60 or not all(_caractere_service(c) for c in e):
        raise ValueError(e)
    return e


def identifiant_poste(cle, machine, utilisateur):
    """Identifiant pseudonymisé et stable d'une session (machine + utilisateur).
    Sans la clé de l'entreprise, impossible de retrouver la machine ou la personne ;
    avec la clé, le service informatique peut recalculer l'identifiant d'un poste."""
    # Nom court de la machine (sans suffixe réseau .local, .home…) : stable, et identique
    # quelle que soit la version du collecteur.
    court = str(machine or "").split(".")[0]
    message = (court + "\n" + str(utilisateur or "")).lower().encode("utf-8")
    return "P-" + hmac.new(cle.encode("utf-8"), message, hashlib.sha256).hexdigest()[:12]


def main(argv=None):
    p = argparse.ArgumentParser(description="Collecteur du poste, en lecture seule.")
    p.add_argument("--plan", action="store_true", help="afficher ce qui serait regardé, sans rien lire")
    p.add_argument("--sortie", help="fichier JSON de sortie (sinon : affichage)")
    p.add_argument("--parc", metavar="DOSSIER", help="mode parc : dépose inventaire-<identifiant>.json dans ce dossier (partage de l'entreprise)")
    p.add_argument("--cle-parc", help="clé de pseudonymisation de l'entreprise (sinon : variable d'environnement DIAG_IA_CLE_PARC)")
    p.add_argument("--service", help="étiquette du service (groupe de déploiement), sinon variable DIAG_IA_SERVICE ; jamais un nom de personne")
    p.add_argument("--identifiant-pour", nargs=2, metavar=("MACHINE", "UTILISATEUR"), help="calculer l'identifiant pseudonymisé d'un poste (service informatique)")
    p.add_argument("--home", help="dossier personnel à utiliser (tests)")
    p.add_argument("--systeme", choices=["macos", "windows", "linux"], help="forcer le système (tests)")
    a = p.parse_args(argv)
    cle = a.cle_parc or os.environ.get("DIAG_IA_CLE_PARC")
    if a.identifiant_pour:
        if not cle:
            print("Clé de parc requise (--cle-parc ou DIAG_IA_CLE_PARC).", file=sys.stderr)
            return 2
        print(identifiant_poste(cle, a.identifiant_pour[0], a.identifiant_pour[1]))
        return 0
    try:
        service = etiquette_service(a.service if a.service is not None else os.environ.get("DIAG_IA_SERVICE"))
    except ValueError:
        print("Étiquette de service refusée : 60 caractères au plus, lettres, chiffres, espaces et . & ' ( ) / - _ seulement.", file=sys.stderr)
        return 2
    home = os.path.abspath(a.home) if a.home else os.path.expanduser("~")
    sys_id = a.systeme or systeme()
    liste = charger_liste()
    if a.plan:
        print(plan(home, sys_id, liste))
        return 0
    inv = collecter(home, sys_id, liste)
    if service:
        inv["service"] = service
    sortie = a.sortie
    if a.parc:
        if not cle or len(cle) < 16:
            print("Mode parc : une clé d'au moins 16 caractères est requise (--cle-parc ou DIAG_IA_CLE_PARC).", file=sys.stderr)
            return 2
        try:
            utilisateur = getpass.getuser()
        except Exception:
            utilisateur = ""
        inv["id_poste"] = identifiant_poste(cle, platform.node(), utilisateur)
        inv["nom_poste"] = None  # pseudonymisé : le nom de la machine ne sort pas du poste
        inv["mode"] = "parc"
        sortie = os.path.join(a.parc, "inventaire-" + inv["id_poste"] + ".json")
    texte = json.dumps(inv, ensure_ascii=False, indent=2)
    if sortie:
        with open(sortie, "w", encoding="utf-8") as f:
            f.write(texte + "\n")
        print("Inventaire écrit : " + sortie)
    else:
        print(texte)
    return 0


if __name__ == "__main__":
    sys.exit(main())
