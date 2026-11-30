#!/usr/bin/env python3
"""Collecteur du poste — lecture seule, liste fermée, rien ne sort.

Ce script regarde UNIQUEMENT les emplacements listés dans chemins-poste.json
(publié avec lui). Il ne parcourt aucun dossier, n'ouvre aucun profil de
navigateur, ne lit jamais la valeur d'une clé ou d'un mot de passe, et
n'utilise aucune fonction réseau.

Usage :
  python3 collecte_poste.py --plan              # affiche ce qui serait regardé, sans rien lire
  python3 collecte_poste.py --sortie inventaire.json
  python3 collecte_poste.py --home /chemin/test  # pour les tests uniquement

Bibliothèque standard uniquement. Python 3.8 ou plus.
"""
import argparse
import getpass
import json
import os
import platform
import plistlib
import re
import shutil
import sys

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


def resumer_serveurs(table, masque, liste):
    serveurs = []
    if not isinstance(table, dict):
        return serveurs
    cats_def = {k: set(v) for k, v in liste.get("categories_serveurs", {}).items() if not k.startswith("_")}
    lanceurs = set(liste.get("lanceurs", []))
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
            # Uniquement les NOMS des variables et en-têtes : jamais leurs valeurs.
            "variables": sorted(masque(k) for k in env.keys()) if isinstance(env, dict) else [],
            "entetes": sorted(masque(k) for k in entetes.keys()) if isinstance(entetes, dict) else [],
        })
    return serveurs


def lire_toml_serveurs(texte):
    """Extrait les tables [mcp_servers.nom] d'un fichier TOML, sans dépendance."""
    try:
        import tomllib  # Python 3.11+
        return tomllib.loads(texte).get("mcp_servers", {})
    except ImportError:
        noms = re.findall(r"^\s*\[mcp_servers\.([^\]\.]+)\]\s*$", texte, flags=re.MULTILINE)
        return {n.strip('"'): {} for n in noms}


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
                    "fichier": masque.chemin(chemin),
                    "serveurs": serveurs,
                    "nb_serveurs": len(serveurs),
                    "nb_distants": sum(1 for s in serveurs if s["type"] == "distant"),
                    # Un même agent qui réunit les trois capacités : fuite possible.
                    "trois_elements": {"donnees-privees", "contenu-externe", "sortie"} <= toutes,
                })
            except Exception as e:  # fichier illisible : on le signale sans le recopier
                resultat["erreurs"].append({"configuration": conf["id"], "erreur": type(e).__name__})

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
    reg = liste.get("region") or {}
    lignes.append("")
    lignes.append("Pays proposé (à confirmer) : variables " + ", ".join(reg.get("variables", []))
                  + "".join(", et la seule clé AppleLocale de " + developper(m, rempl).replace(home, "~") for m in reg.get(sys_id, [])))
    lignes.append("")
    lignes.append("Jamais lus : profils de navigateur, historiques, mots de passe, valeurs des clés, autres dossiers.")
    return "\n".join(lignes)


def main(argv=None):
    p = argparse.ArgumentParser(description="Collecteur du poste, en lecture seule.")
    p.add_argument("--plan", action="store_true", help="afficher ce qui serait regardé, sans rien lire")
    p.add_argument("--sortie", help="fichier JSON de sortie (sinon : affichage)")
    p.add_argument("--home", help="dossier personnel à utiliser (tests)")
    p.add_argument("--systeme", choices=["macos", "windows", "linux"], help="forcer le système (tests)")
    a = p.parse_args(argv)
    home = os.path.abspath(a.home) if a.home else os.path.expanduser("~")
    sys_id = a.systeme or systeme()
    liste = charger_liste()
    if a.plan:
        print(plan(home, sys_id, liste))
        return 0
    inv = collecter(home, sys_id, liste)
    texte = json.dumps(inv, ensure_ascii=False, indent=2)
    if a.sortie:
        with open(a.sortie, "w", encoding="utf-8") as f:
            f.write(texte + "\n")
        print("Inventaire écrit : " + a.sortie)
    else:
        print(texte)
    return 0


if __name__ == "__main__":
    sys.exit(main())
