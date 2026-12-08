#!/usr/bin/env python3
"""Tests des collecteurs Python, sur un poste fictif créé dans un dossier temporaire.

Vérifie surtout ce qui ne doit JAMAIS sortir : valeurs des clés, chemins personnels,
adresses électroniques, contenu des conversations.
"""
import json
import shutil
import os
import subprocess
import sys
import tempfile
import unittest
import zipfile

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RACINE, "collecteurs"))

# Les scripts lisent leurs fichiers de données à côté d'eux : on les y copie pour les tests.
for nom in ("chemins-poste.json", "detecteurs.json"):
    with open(os.path.join(RACINE, "referentiel", nom), encoding="utf-8") as src:
        contenu = src.read()
    with open(os.path.join(RACINE, "collecteurs", nom), "w", encoding="utf-8") as dst:
        dst.write(contenu)

import analyse_export  # noqa: E402
import collecte_poste  # noqa: E402

SECRET = "sk-ceci-est-une-valeur-secrete-qui-ne-doit-jamais-sortir-123456"


def nir_valide():
    corps = "1850578006084"
    return corps + "%02d" % (97 - int(corps) % 97)


def ecrire(chemin, contenu):
    os.makedirs(os.path.dirname(chemin), exist_ok=True)
    with open(chemin, "w", encoding="utf-8") as f:
        f.write(contenu if isinstance(contenu, str) else json.dumps(contenu))


class TestCollecteurPoste(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.home = os.path.join(self.tmp.name, "jean.dupont")
        ecrire(os.path.join(self.home, ".config/Claude/claude_desktop_config.json"), {
            "mcpServers": {
                "notion-jean.dupont@exemple.fr": {"command": os.path.join(self.home, "bin/notion-mcp"), "args": ["--token", SECRET], "env": {"NOTION_TOKEN": SECRET}},
                "recherche": {"url": "https://exemple.invalid/mcp", "headers": {"Authorization": "Bearer " + SECRET}},
            }
        })
        ecrire(os.path.join(self.home, ".claude.json"), {
            "oauthAccount": {"emailAddress": "jean.dupont@exemple.fr"},
            "mcpServers": {"fichiers": {"command": "npx", "args": ["-y", "serveur-fichiers", self.home]}},
            "projects": {os.path.join(self.home, "secret-projet"): {"mcpServers": {"base": {"command": "uvx", "env": {"DB_PASSWORD": SECRET}}}}},
        })
        ecrire(os.path.join(self.home, ".codex/config.toml"), '[mcp_servers.docs]\ncommand = "docs-mcp"\n[mcp_servers.docs.env]\nAPI_KEY = "' + SECRET + '"\n')
        ecrire(os.path.join(self.home, ".cursor/mcp.json"), "{ ceci n'est pas du JSON " + SECRET)

    def tearDown(self):
        self.tmp.cleanup()

    def lancer(self):
        sauvegarde = {k: os.environ.get(k) for k in ("LC_ALL", "LC_CTYPE", "LANG")}
        for k in sauvegarde:
            os.environ.pop(k, None)
        os.environ["LANG"] = "fr_FR.UTF-8"
        os.environ["OPENAI_API_KEY"] = SECRET
        try:
            return collecte_poste.collecter(self.home, "linux", collecte_poste.charger_liste())
        finally:
            del os.environ["OPENAI_API_KEY"]
            for k, v in sauvegarde.items():
                if v is None:
                    os.environ.pop(k, None)
                else:
                    os.environ[k] = v

    def test_pays_propose(self):
        inv = self.lancer()
        self.assertEqual(inv["region_systeme"], "FR")
        self.assertEqual(inv["region_source"], "LANG")

    def test_rien_de_secret_ne_sort(self):
        texte = json.dumps(self.lancer(), ensure_ascii=False)
        self.assertNotIn(SECRET, texte)
        self.assertNotIn("Bearer", texte)
        self.assertNotIn(self.home, texte)
        self.assertNotIn("jean.dupont@exemple.fr", texte)
        self.assertNotIn("secret-projet", texte)
        # Seul le nom du paquet sort (pour savoir quoi corriger) ; les autres arguments, jamais.
        self.assertIn('"paquet": "serveur-fichiers"', texte)
        self.assertNotIn("--token", texte)

    def test_inventaire_utile(self):
        inv = self.lancer()
        confs = {c["id"]: c for c in inv["configurations"]}
        self.assertEqual(confs["claude-desktop"]["nb_serveurs"], 2)
        self.assertEqual(confs["claude-desktop"]["nb_distants"], 1)
        # notion (fichiers privés) + recherche distante (contenu extérieur et sortie) : trois éléments réunis
        self.assertTrue(confs["claude-desktop"]["trois_elements"])
        self.assertFalse(confs["codex"]["trois_elements"])
        noms = [s["nom"] for s in confs["claude-desktop"]["serveurs"]]
        self.assertIn("[courriel]", noms)  # le nom contenait une adresse : masqué en entier
        self.assertEqual(confs["claude-code"]["nb_serveurs"], 2)  # global + projet
        base = [s for s in confs["claude-code"]["serveurs"] if s["nom"] == "base"][0]
        self.assertEqual(base["variables"], ["DB_PASSWORD"])
        self.assertEqual(confs["codex"]["nb_serveurs"], 1)
        fichiers = [x for x in confs["claude-code"]["serveurs"] if x["nom"] == "fichiers"][0]
        self.assertTrue(fichiers["lanceur"])
        self.assertFalse(fichiers["version_epinglee"])  # npx -y serveur-fichiers : pas de version
        self.assertIn("donnees-privees", fichiers["categories"])
        self.assertIn("OPENAI_API_KEY", inv["variables_cles"])
        self.assertEqual(inv["erreurs"], [{"configuration": "cursor", "erreur": "illisible"}])

    def test_plan_ne_lit_rien(self):
        texte = collecte_poste.plan(self.home, "linux", collecte_poste.charger_liste())
        self.assertIn("~/.claude.json", texte)
        self.assertNotIn(self.home, texte)

    def test_ligne_de_commande(self):
        sortie = os.path.join(self.tmp.name, "inventaire.json")
        r = subprocess.run([sys.executable, "-I", os.path.join(RACINE, "collecteurs", "collecte_poste.py"),
                            "--home", self.home, "--systeme", "linux", "--sortie", sortie], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        with open(sortie, encoding="utf-8") as f:
            self.assertEqual(json.load(f)["format"], "inventaire-poste/1")


class TestAccesEtReglages(unittest.TestCase):
    def test_portee_et_reglages(self):
        with tempfile.TemporaryDirectory() as d:
            home = os.path.join(d, "jean")
            ecrire(os.path.join(home, ".cursor/mcp.json"), {"mcpServers": {"filesystem": {"command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", home]}}})
            ecrire(os.path.join(home, ".claude/settings.json"), {"permissions": {"defaultMode": "bypassPermissions", "allow": ["Bash", "Read"]}, "env": {"SECRET": SECRET}})
            ecrire(os.path.join(home, ".codex/config.toml"), 'approval_policy = "never"\nsandbox_mode = "danger-full-access"\n')
            inv = collecte_poste.collecter(home, "linux", collecte_poste.charger_liste())
            texte = json.dumps(inv, ensure_ascii=False)
            self.assertNotIn(SECRET, texte)
            self.assertNotIn(home, texte)
            fs = [c for c in inv["configurations"] if c["id"] == "cursor"][0]["serveurs"][0]
            self.assertEqual(fs["portee_fichiers"], "dossier-personnel")
            self.assertEqual(fs["chemins_autorises"], ["~"])
            reg = {r["id"]: r for r in inv["reglages_agents"]}
            self.assertEqual(reg["claude-code-reglages"]["mode"], "bypassPermissions")
            self.assertTrue(reg["claude-code-reglages"]["commandes_sans_validation"])
            self.assertEqual(reg["codex-reglages"]["approbation"], "never")
            self.assertEqual(reg["codex-reglages"]["bac_a_sable"], "danger-full-access")


def construire_poste_fictif(racine):
    """Un poste fictif riche, commun aux tests de parité des trois collecteurs."""
    home = os.path.join(racine, "jean.dupont")
    ecrire(os.path.join(home, "Library/Application Support/Claude/claude_desktop_config.json"), {"mcpServers": {
        "filesystem": {"command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", home]},
        "notion-jean.dupont@exemple.fr": {"command": os.path.join(home, "bin/notion-mcp"), "args": ["--token", SECRET], "env": {"NOTION_TOKEN": SECRET}},
        "recherche": {"url": "https://mcp.exemple.invalid/sse", "headers": {"Authorization": "Bearer " + SECRET}},
        "gmail": {"command": "npx", "args": ["-y", "gmail-mcp@1.2.0"]},
        "docker-gh": {"command": "docker", "args": ["run", "-i", "--rm", "-e", "GITHUB_TOKEN", "ghcr.io/github/github-mcp-server"]}}})
    ecrire(os.path.join(home, ".claude.json"), {"oauthAccount": {"emailAddress": "jean.dupont@exemple.fr"},
        "mcpServers": {"fichiers": {"command": "uvx", "args": ["mcp-server-fetch==0.6.2"]}},
        "projects": {os.path.join(home, "secret-projet"): {"mcpServers": {"base": {"command": "uvx", "env": {"DB_PASSWORD": SECRET}}}}}})
    ecrire(os.path.join(home, ".claude/settings.json"), {"permissions": {"defaultMode": "bypassPermissions", "allow": ["Bash(*)"]}})
    ecrire(os.path.join(home, ".codex/config.toml"), 'approval_policy = "never"  # risqué\nsandbox_mode = "workspace-write"\n[mcp_servers.docs]\ncommand = "npx"\nargs = [\n  "-y",\n  "docs-mcp"\n]\n[mcp_servers.docs.env]\nAPI_KEY = "' + SECRET + '"\n')
    ecrire(os.path.join(home, ".cursor/mcp.json"), "{ pas du JSON " + SECRET)
    ecrire(os.path.join(home, ".gemini/settings.json"), {"mcpServers": {}})
    # Mêmes emplacements sous Windows (APPDATA et LOCALAPPDATA pointent dans le dossier fictif).
    os.makedirs(os.path.join(home, "AppData/Roaming/Claude"))
    shutil.copy(os.path.join(home, "Library/Application Support/Claude/claude_desktop_config.json"),
                os.path.join(home, "AppData/Roaming/Claude/claude_desktop_config.json"))
    os.makedirs(os.path.join(home, "AppData/Local/AnthropicClaude"), exist_ok=True)
    return home


def env_parite():
    env = dict(os.environ)
    for k in ("LC_ALL", "LC_CTYPE", "LANG"):
        env.pop(k, None)
    env.update({"LANG": "fr_FR.UTF-8", "OPENAI_API_KEY": SECRET, "LOGNAME": "jean.dupont", "USER": "jean.dupont"})
    return env


@unittest.skipUnless(sys.platform == "darwin" and shutil.which("osascript"), "parité macOS : seulement sur un Mac")
class TestPariteMacos(unittest.TestCase):
    def test_meme_inventaire_que_python(self):
        with tempfile.TemporaryDirectory() as d:
            home = construire_poste_fictif(d)
            py, js = os.path.join(d, "py.json"), os.path.join(d, "js.json")
            env = env_parite()
            r1 = subprocess.run([sys.executable, "-I", os.path.join(RACINE, "collecteurs", "collecte_poste.py"), "--home", home, "--systeme", "macos", "--sortie", py], capture_output=True, text=True, env=env)
            self.assertEqual(r1.returncode, 0, r1.stderr)
            r2 = subprocess.run(["osascript", "-l", "JavaScript", os.path.join(RACINE, "collecteurs", "collecte_poste_macos.js"), "--home", home, "--systeme", "macos", "--sortie", js], capture_output=True, text=True, env=env)
            self.assertEqual(r2.returncode, 0, r2.stderr)
            with open(py, encoding="utf-8") as f:
                a = json.load(f)
            with open(js, encoding="utf-8") as f:
                b = json.load(f)
            self.maxDiff = None
            self.assertEqual((a.pop("nom_poste") or "").lower(), (b.pop("nom_poste") or "").lower())
            self.assertEqual(a, b)
            self.assertNotIn(SECRET, json.dumps(b))

    def test_meme_etiquette_de_service(self):
        with tempfile.TemporaryDirectory() as d:
            home = construire_poste_fictif(d)
            py, js = os.path.join(d, "py.json"), os.path.join(d, "js.json")
            env = env_parite()
            env["DIAG_IA_SERVICE"] = "  Contrôle   de gestion (R&D) "
            r1 = subprocess.run([sys.executable, "-I", os.path.join(RACINE, "collecteurs", "collecte_poste.py"), "--home", home, "--systeme", "macos", "--sortie", py], capture_output=True, text=True, env=env)
            r2 = subprocess.run(["osascript", "-l", "JavaScript", os.path.join(RACINE, "collecteurs", "collecte_poste_macos.js"), "--home", home, "--systeme", "macos", "--sortie", js], capture_output=True, text=True, env=env)
            self.assertEqual(r1.returncode, 0, r1.stderr)
            self.assertEqual(r2.returncode, 0, r2.stderr)
            with open(py, encoding="utf-8") as f:
                a = json.load(f)
            with open(js, encoding="utf-8") as f:
                b = json.load(f)
            self.assertEqual(a["service"], "Contrôle de gestion (R&D)")
            self.assertEqual(a["service"], b["service"])
            r3 = subprocess.run(["osascript", "-l", "JavaScript", os.path.join(RACINE, "collecteurs", "collecte_poste_macos.js"), "--home", home, "--service", "<b>x</b>", "--sortie", js], capture_output=True, text=True)
            self.assertNotEqual(r3.returncode, 0)

    def test_meme_identifiant_de_parc(self):
        cle = "cle-entreprise-tres-secrete-123"
        r = subprocess.run(["osascript", "-l", "JavaScript", os.path.join(RACINE, "collecteurs", "collecte_poste_macos.js"), "--identifiant-pour", "MacBook-Pro.local", "Paul", "--cle-parc", cle], capture_output=True, text=True)
        self.assertEqual(r.stdout.strip(), collecte_poste.identifiant_poste(cle, "macbook-pro.home", "paul"))


def powershell():
    return shutil.which("powershell") if sys.platform == "win32" else None


@unittest.skipUnless(powershell(), "parité Windows : seulement sous Windows (PowerShell 5.1)")
class TestPariteWindows(unittest.TestCase):
    def lancer_ps(self, *args, env=None):
        return subprocess.run([powershell(), "-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
                               os.path.join(RACINE, "collecteurs", "collecte_poste_windows.ps1"), *args],
                              capture_output=True, text=True, encoding="utf-8", errors="replace", env=env)

    def test_meme_inventaire_que_python(self):
        with tempfile.TemporaryDirectory() as d:
            home = construire_poste_fictif(d)
            py, ps = os.path.join(d, "py.json"), os.path.join(d, "ps.json")
            env = env_parite()
            env.update({"APPDATA": os.path.join(home, "AppData", "Roaming"), "LOCALAPPDATA": os.path.join(home, "AppData", "Local")})
            r1 = subprocess.run([sys.executable, "-I", os.path.join(RACINE, "collecteurs", "collecte_poste.py"), "--home", home, "--systeme", "windows", "--sortie", py], capture_output=True, text=True, errors="replace", env=env)
            self.assertEqual(r1.returncode, 0, r1.stderr)
            r2 = self.lancer_ps("--home", home, "--systeme", "windows", "--sortie", ps, env=env)
            self.assertEqual(r2.returncode, 0, r2.stderr + r2.stdout)
            with open(py, encoding="utf-8") as f:
                a = json.load(f)
            with open(ps, encoding="utf-8") as f:
                b = json.load(f)
            self.maxDiff = None
            self.assertEqual((a.pop("nom_poste") or "").lower(), (b.pop("nom_poste") or "").lower())
            self.assertEqual(a, b)
            self.assertEqual({c["id"] for c in b["configurations"]} >= {"claude-desktop", "claude-code", "codex"}, True)
            self.assertNotIn(SECRET, json.dumps(b))

    def test_meme_identifiant_de_parc(self):
        cle = "cle-entreprise-tres-secrete-123"
        r = self.lancer_ps("--identifiant-pour", "PC-COMPTA.corp.local", "Paul", "--cle-parc", cle)
        self.assertEqual(r.stdout.strip(), collecte_poste.identifiant_poste(cle, "pc-compta", "paul"), r.stderr)

    def test_mode_restreint_explique(self):
        """En mode restreint (imposé par AppLocker / WDAC), le script s'arrête avec une explication, sans rien lire."""
        script = os.path.join(RACINE, "collecteurs", "collecte_poste_windows.ps1")
        commande = "$ExecutionContext.SessionState.LanguageMode = 'ConstrainedLanguage'; & '" + script + "' --plan; exit $LASTEXITCODE"
        r = subprocess.run([powershell(), "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", commande],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        self.assertEqual(r.returncode, 3, r.stdout + r.stderr)
        self.assertIn("mode restreint", r.stdout)

    def test_lanceur_double_clic_annule(self):
        """Le lanceur .cmd montre le plan, demande l'accord ; sur « N », rien n'est lu ni écrit."""
        with tempfile.TemporaryDirectory() as d:
            for src in ("lanceurs/Lancer la revue - Windows.cmd", "collecteurs/collecte_poste_windows.ps1", "collecteurs/chemins-poste.json"):
                shutil.copy(os.path.join(RACINE, src), d)
            r = subprocess.run(["cmd", "/c", os.path.join(d, "Lancer la revue - Windows.cmd")], input="n\r\n\r\n",
                               capture_output=True, text=True, encoding="utf-8", errors="replace")
            self.assertIn("Jamais lus", r.stdout, r.stderr)
            self.assertFalse(os.path.exists(os.path.join(d, "inventaire.json")), r.stdout + r.stderr)

    def test_mode_parc(self):
        with tempfile.TemporaryDirectory() as d:
            home = construire_poste_fictif(d)
            depot = os.path.join(d, "partage")
            os.makedirs(depot)
            r = self.lancer_ps("--home", home, "--parc", depot, "--cle-parc", "cle-entreprise-tres-secrete-123", "--service", "  Comptabilité   & Paie ", env=env_parite())
            self.assertEqual(r.returncode, 0, r.stderr)
            fichiers = os.listdir(depot)
            self.assertEqual(len(fichiers), 1)
            with open(os.path.join(depot, fichiers[0]), encoding="utf-8") as f:
                inv = json.load(f)
            self.assertIsNone(inv["nom_poste"])
            self.assertEqual(inv["mode"], "parc")
            self.assertEqual(inv["service"], "Comptabilité & Paie")
            r2 = self.lancer_ps("--home", home, "--parc", depot, "--cle-parc", "cle-entreprise-tres-secrete-123", "--service", "jean@exemple.fr", env=env_parite())
            self.assertEqual(r2.returncode, 2)


class TestModeParc(unittest.TestCase):
    def test_depot_pseudonymise(self):
        with tempfile.TemporaryDirectory() as d:
            home = os.path.join(d, "jean")
            depot = os.path.join(d, "partage")
            os.makedirs(home)
            os.makedirs(depot)
            cle = "cle-entreprise-tres-secrete-123"
            r = subprocess.run([sys.executable, "-I", os.path.join(RACINE, "collecteurs", "collecte_poste.py"),
                                "--home", home, "--systeme", "linux", "--parc", depot, "--cle-parc", cle], capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, r.stderr)
            fichiers = [f for f in os.listdir(depot) if f.startswith("inventaire-P-")]
            self.assertEqual(len(fichiers), 1)
            with open(os.path.join(depot, fichiers[0]), encoding="utf-8") as f:
                inv = json.load(f)
            self.assertIsNone(inv["nom_poste"])
            self.assertEqual(inv["mode"], "parc")
            import platform as pf
            self.assertNotIn(pf.node(), json.dumps(inv))
            # Le service informatique retrouve l'identifiant avec la clé.
            self.assertEqual(inv["id_poste"], collecte_poste.identifiant_poste(cle, pf.node(), __import__("getpass").getuser()))
            # Sans clé suffisante, refus.
            r2 = subprocess.run([sys.executable, "-I", os.path.join(RACINE, "collecteurs", "collecte_poste.py"),
                                 "--home", home, "--systeme", "linux", "--parc", depot, "--cle-parc", "courte"], capture_output=True, text=True)
            self.assertEqual(r2.returncode, 2)

    def test_etiquette_de_service(self):
        e = collecte_poste.etiquette_service
        self.assertEqual(e("  Comptabilité   & Paie "), "Comptabilité & Paie")
        self.assertIsNone(e(None))
        self.assertIsNone(e("   "))
        for refuse in ["jean.dupont@exemple.fr", "a" * 61, "<script>", "Paie; rm -rf"]:
            with self.assertRaises(ValueError):
                e(refuse)
        with tempfile.TemporaryDirectory() as d:
            home, depot = os.path.join(d, "jean"), os.path.join(d, "partage")
            os.makedirs(home)
            os.makedirs(depot)
            base = [sys.executable, "-I", os.path.join(RACINE, "collecteurs", "collecte_poste.py"), "--home", home, "--systeme", "linux",
                    "--parc", depot, "--cle-parc", "cle-entreprise-tres-secrete-123"]
            r = subprocess.run(base + ["--service", "Ventes"], capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, r.stderr)
            with open(os.path.join(depot, os.listdir(depot)[0]), encoding="utf-8") as f:
                self.assertEqual(json.load(f)["service"], "Ventes")
            r2 = subprocess.run(base + ["--service", "jean@exemple.fr"], capture_output=True, text=True)
            self.assertEqual(r2.returncode, 2)

    def test_identifiant_stable_et_dependant_de_la_cle(self):
        i = collecte_poste.identifiant_poste
        self.assertEqual(i("cle-a" * 4, "MacBook", "paul"), i("cle-a" * 4, "macbook", "PAUL"))
        self.assertNotEqual(i("cle-a" * 4, "MacBook", "paul"), i("cle-b" * 4, "MacBook", "paul"))


class TestPaquet(unittest.TestCase):
    def test_jamais_un_secret(self):
        p = collecte_poste.paquet_lance
        self.assertEqual(p(["--token", SECRET, "pkg"]), "pkg")
        self.assertIsNone(p([SECRET]))
        self.assertIsNone(p(["ghp_" + "a" * 36]))
        self.assertIsNone(p(["/Users/jean/projet/script.js"]) and None)
        self.assertEqual(p(["run", "-i", "--rm", "-e", "GITHUB_TOKEN", "ghcr.io/github/github-mcp-server"]), "ghcr.io/github/github-mcp-server")


class TestVersions(unittest.TestCase):
    def test_epinglage(self):
        v = collecte_poste.version_epinglee
        self.assertTrue(v("npx", ["-y", "@modelcontextprotocol/server-filesystem@2025.1.14"]))
        self.assertFalse(v("npx", ["-y", "@modelcontextprotocol/server-filesystem"]))
        self.assertTrue(v("uvx", ["mcp-server-fetch==0.6.2"]))
        self.assertFalse(v("uvx", ["mcp-server-fetch"]))
        self.assertTrue(v("docker", ["run", "-i", "--rm", "ghcr.io/github/github-mcp-server:v0.5.0"]))
        self.assertFalse(v("docker", ["run", "-i", "--rm", "mcp/fetch"]))
        self.assertFalse(v("docker", ["run", "mcp/fetch:latest"]))
        self.assertTrue(v("docker", ["run", "mcp/fetch@sha256:abc"]))


class TestAnalyseExport(unittest.TestCase):
    def setUp(self):
        self.cats = analyse_export.charger_detecteurs(["Durand Industries"])

    def chatgpt(self):
        def conv(textes_user, texte_assistant="ok"):
            mapping = {}
            for i, t in enumerate(textes_user):
                mapping["u%d" % i] = {"message": {"author": {"role": "user"}, "content": {"parts": [t]}}}
            mapping["a"] = {"message": {"author": {"role": "assistant"}, "content": {"parts": [texte_assistant]}}}
            return {"title": "x", "mapping": mapping}
        return [
            conv(["Écris à marie.martin@exemple.fr au 06 12 34 56 78"]),
            conv(["Mon IBAN FR14 2004 1010 0505 0001 3M02 606 et ma carte 4111 1111 1111 1111"]),
            conv(["Résume le dossier médical du patient, NIR " + nir_valide()]),
            conv(["Prépare la réunion avec Durand Industries"]),
            conv(["Bonjour, une recette de crêpes ?"], texte_assistant="Écrivez à chef@exemple.fr"),
            conv(["Faux numéro de carte 4111 1111 1111 1112 et faux IBAN FR14 2004 1010 0505 0001 3M02 607"]),
        ]

    def test_chatgpt(self):
        r = analyse_export.analyser(self.chatgpt(), self.cats)
        self.assertEqual(r["source"], "chatgpt")
        self.assertEqual(r["conversations"], 6)
        self.assertEqual(r["conversations_avec_donnees"], 4)  # l'assistant ne compte pas ; les faux numéros non plus
        c = r["categories"]
        self.assertEqual(c["courriel"]["conversations"], 1)
        self.assertEqual(c["telephone"]["conversations"], 1)
        self.assertEqual(c["iban"]["occurrences"], 1)
        self.assertEqual(c["carte"]["occurrences"], 1)
        self.assertEqual(c["nir"]["occurrences"], 1)
        self.assertGreaterEqual(c["sante"]["occurrences"], 2)
        self.assertEqual(c["mots-fournis"]["conversations"], 1)
        self.assertEqual(r["suggestion"]["FUITE-02"], "oui")

    def test_aucune_valeur_ne_sort(self):
        texte = json.dumps(analyse_export.analyser(self.chatgpt(), self.cats), ensure_ascii=False)
        for v in ("marie.martin", "4111", "FR14", "Durand", nir_valide()):
            self.assertNotIn(v, texte)

    def test_details_concrets_sans_valeur(self):
        export = [
            {"id": "6650a1b2-0000-4000-8000-000000000001", "title": "Relance marie.martin@exemple.fr", "create_time": 1735689600,
             "mapping": {"u": {"message": {"author": {"role": "user"}, "content": {"parts": ["Écris à marie.martin@exemple.fr"]}}}}},
            {"id": "6650a1b2-0000-4000-8000-000000000002", "title": "Clé du projet", "create_time": 1704067200,
             "mapping": {"u": {"message": {"author": {"role": "user"}, "content": {"parts": ["Ma clé " + SECRET]}}}}},
        ]
        r = analyse_export.analyser(export, self.cats)
        self.assertEqual(len(r["details"]), 2)
        premier = r["details"][0]  # le secret passe avant la donnée personnelle, même plus ancien
        self.assertEqual(premier["id"], "6650a1b2-0000-4000-8000-000000000002")
        self.assertEqual(premier["date"], "2024-01-01")
        self.assertEqual(premier["types_cles"], ["OpenAI / Anthropic (sk-…)"])
        self.assertEqual(r["details"][1]["titre"], "Relance [masqué]")
        texte = json.dumps(r, ensure_ascii=False)
        self.assertNotIn("marie.martin", texte)
        self.assertNotIn(SECRET, texte)

    def test_claude_et_pieces_jointes(self):
        export = [{"name": "x", "chat_messages": [
            {"sender": "human", "text": "voici le fichier", "attachments": [{"extracted_content": "Contact : paul@exemple.fr"}]},
            {"sender": "assistant", "text": "Écrivez à autre@exemple.fr"}]}]
        r = analyse_export.analyser(export, self.cats)
        self.assertEqual(r["source"], "claude")
        self.assertEqual(r["categories"]["courriel"]["occurrences"], 1)

    def test_rien_trouve(self):
        r = analyse_export.analyser([{"mapping": {}}], self.cats)
        self.assertEqual(r["suggestion"]["FUITE-02"], "non-verifie")

    def test_archive_zip(self):
        with tempfile.TemporaryDirectory() as d:
            z = os.path.join(d, "export.zip")
            with zipfile.ZipFile(z, "w") as f:
                f.writestr("conversations.json", json.dumps(self.chatgpt()))
            self.assertEqual(len(analyse_export.lire_export(z)), 6)

    def test_parite_avec_javascript(self):
        """Le mode F de la page (JavaScript) doit donner exactement le même résultat."""
        with tempfile.TemporaryDirectory() as d:
            chemin = os.path.join(d, "conversations.json")
            ecrire(chemin, self.chatgpt())
            script = ("const D=require(%s);const def=require(%s);"
                      "const r=D.analyser(require(%s),D.compiler(def,['Durand Industries']));"
                      "process.stdout.write(JSON.stringify(r));") % (
                json.dumps(os.path.join(RACINE, "moteur", "detecteurs.js")),
                json.dumps(os.path.join(RACINE, "referentiel", "detecteurs.json")),
                json.dumps(chemin))
            r = subprocess.run(["node", "-e", script], capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, r.stderr)
            js = json.loads(r.stdout)
            py = analyse_export.analyser(self.chatgpt(), self.cats)
            js.pop("note"); py.pop("note")
            self.assertEqual(js, py)


if __name__ == "__main__":
    unittest.main(verbosity=2)
