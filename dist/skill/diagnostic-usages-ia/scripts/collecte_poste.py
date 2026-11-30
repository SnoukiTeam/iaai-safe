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


def resumer_serveurs(table, masque):
    serveurs = []
    if not isinstance(table, dict):
        return serveurs
    for nom in sorted(table.keys()):
        conf = table[nom] if isinstance(table[nom], dict) else {}
        env = conf.get("env") or conf.get("environment") or {}
        entetes = conf.get("headers") or {}
        distant = bool(conf.get("url") or conf.get("serverUrl") or conf.get("httpUrl")) or conf.get("type") in ("http", "sse", "streamable-http")
        serveurs.append({
            "nom": masque(nom),
            "type": "distant" if distant else "local",
            "commande": None if distant else nom_commande(conf.get("command"), masque),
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
                resultat["applications"].append({"id": app["id"], "nom": app["nom"]})
                break

    for cmd in liste["commandes"]:
        resultat["elements_regardes"].append("commande:" + cmd["id"])
        if shutil.which(cmd["commande"]):
            resultat["commandes"].append({"id": cmd["id"], "nom": cmd["nom"]})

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
                serveurs = resumer_serveurs(table, masque)
                resultat["configurations"].append({
                    "id": conf["id"], "outil": conf["outil"],
                    "serveurs": serveurs,
                    "nb_serveurs": len(serveurs),
                    "nb_distants": sum(1 for s in serveurs if s["type"] == "distant"),
                    "nb_avec_secrets": sum(1 for s in serveurs if s["variables"] or s["entetes"]),
                })
            except Exception as e:  # fichier illisible : on le signale sans le recopier
                resultat["erreurs"].append({"configuration": conf["id"], "erreur": type(e).__name__})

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
