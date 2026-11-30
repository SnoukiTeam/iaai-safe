#!/usr/bin/env python3
"""Mode F — « Ce que l'IA sait déjà » : analyse locale d'un export de conversations.

Compte, dans ce que VOUS avez écrit ou déposé dans un assistant IA, les données
personnelles et sensibles. Le fichier est lu sur votre poste ; seuls des COMPTES
sortent. Aucune valeur trouvée n'est affichée ni enregistrée. Aucune fonction réseau.

Formats reconnus : export ChatGPT (conversations.json ou l'archive .zip),
export Claude (conversations.json), et tout autre JSON (analyse générique).

Usage :
  python3 analyse_export.py export.zip
  python3 analyse_export.py conversations.json --mots clients.txt --sortie analyse.json

Bibliothèque standard uniquement. Python 3.8 ou plus.
"""
import argparse
import datetime
import json
import os
import re
import sys
import zipfile

ICI = os.path.dirname(os.path.abspath(__file__))
TAILLE_MAX = 512 * 1024 * 1024  # on refuse les fichiers de plus de 512 Mo


# ---------- validations (identiques à page/detecteurs.js) ----------
def chiffres(s):
    return "".join(c for c in s if c.isdigit())


def luhn(s):
    d = chiffres(s)
    if len(d) < 13 or len(d) > 19:
        return False
    total, double = 0, False
    for c in reversed(d):
        n = int(c)
        if double:
            n *= 2
            if n > 9:
                n -= 9
        total += n
        double = not double
    return total % 10 == 0


def iban(s):
    t = re.sub(r"\s", "", s).upper()
    if len(t) < 15 or len(t) > 34:
        return False
    r = t[4:] + t[:4]
    num = "".join(str(int(c, 36)) for c in r)
    return int(num) % 97 == 1


def nir(s):
    t = re.sub(r"\s", "", s).upper()
    if len(t) != 15:
        return False
    corps = t[:13].replace("2A", "19").replace("2B", "18")
    if not corps.isdigit():
        return False
    return 97 - (int(corps) % 97) == int(t[13:])


VALIDATIONS = {"luhn": luhn, "iban": iban, "nir": nir}


def charger_detecteurs(mots_fournis=None):
    with open(os.path.join(ICI, "detecteurs.json"), encoding="utf-8") as f:
        d = json.load(f)
    cats = []
    for c in d["categories"]:
        drapeaux = re.IGNORECASE if c.get("mots") else 0
        cats.append({
            "id": c["id"],
            "groupe": c.get("groupe"),
            "motifs": [re.compile(m, drapeaux) for m in c["motifs"]],
            "validation": VALIDATIONS.get(c.get("validation")),
            "types": c.get("types"),
        })
    if mots_fournis:
        echappes = [re.escape(m) for m in mots_fournis if len(m) >= 3]
        if echappes:
            cats.append({"id": "mots-fournis", "groupe": "clients", "motifs": [re.compile(r"\b(?:" + "|".join(echappes) + r")\b", re.IGNORECASE)], "validation": None, "types": None})
    return cats


def analyser_texte(texte, cats):
    """Renvoie {categorie: nombre d'occurrences} pour un texte."""
    res = {}
    for c in cats:
        n = 0
        for m in c["motifs"]:
            for trouve in m.finditer(texte):
                if c["validation"] is None or c["validation"](trouve.group(0)):
                    n += 1
        if n:
            res[c["id"]] = n
    return res


def types_cles(texte, cats):
    """Nature des clés trouvées (OpenAI, GitHub…), pour savoir où les renouveler."""
    out = set()
    for c in cats:
        if not c.get("types"):
            continue
        for i, m in enumerate(c["motifs"]):
            if i < len(c["types"]) and m.search(texte):
                out.add(c["types"][i])
    return out


def masquer(texte, cats):
    """Remplace dans un titre tout ce qui ressemble à une donnée détectée."""
    t = str(texte)
    for c in cats:
        for m in c["motifs"]:
            t = m.sub("[masqué]", t)
    return t[:80]


ID_VALIDE = re.compile(r"^[A-Za-z0-9-]{8,64}$")


def meta_chatgpt(conv):
    ts = conv.get("create_time")
    date = None
    if isinstance(ts, (int, float)) and not isinstance(ts, bool):
        date = datetime.datetime.fromtimestamp(ts, datetime.timezone.utc).strftime("%Y-%m-%d")
    return conv.get("id") or conv.get("conversation_id"), conv.get("title"), date


def meta_claude(conv):
    d = conv.get("created_at")
    date = d[:10] if isinstance(d, str) and re.match(r"^\d{4}-\d{2}-\d{2}", d) else None
    return conv.get("uuid"), conv.get("name"), date


# ---------- extraction des textes écrits par l'utilisateur ----------
def textes_chatgpt(conv):
    out = []
    for noeud in (conv.get("mapping") or {}).values():
        msg = (noeud or {}).get("message") or {}
        if ((msg.get("author") or {}).get("role")) != "user":
            continue
        for part in ((msg.get("content") or {}).get("parts") or []):
            if isinstance(part, str):
                out.append(part)
            elif isinstance(part, dict) and isinstance(part.get("text"), str):
                out.append(part["text"])
    return out


def textes_claude(conv):
    out = []
    for msg in conv.get("chat_messages") or []:
        if msg.get("sender") != "human":
            continue
        if isinstance(msg.get("text"), str):
            out.append(msg["text"])
        for bloc in msg.get("content") or []:
            if isinstance(bloc, dict) and isinstance(bloc.get("text"), str) and bloc.get("text") != msg.get("text"):
                out.append(bloc["text"])
        for pj in msg.get("attachments") or []:
            if isinstance(pj, dict) and isinstance(pj.get("extracted_content"), str):
                out.append(pj["extracted_content"])
    return out


def textes_generiques(obj, out=None):
    if out is None:
        out = []
    if isinstance(obj, str):
        out.append(obj)
    elif isinstance(obj, list):
        for x in obj:
            textes_generiques(x, out)
    elif isinstance(obj, dict):
        for v in obj.values():
            textes_generiques(v, out)
    return out


def unites(donnees):
    """Découpe l'export en conversations.
    Renvoie (source, [textes par conversation], [(id, titre, date) par conversation])."""
    if isinstance(donnees, list) and donnees and all(isinstance(x, dict) for x in donnees):
        if all("mapping" in x for x in donnees):
            return "chatgpt", [textes_chatgpt(x) for x in donnees], [meta_chatgpt(x) for x in donnees]
        if all("chat_messages" in x for x in donnees):
            return "claude", [textes_claude(x) for x in donnees], [meta_claude(x) for x in donnees]
        return "generique", [textes_generiques(x) for x in donnees], [(None, None, None) for _ in donnees]
    return "generique", [textes_generiques(donnees)], [(None, None, None)]


def lire_export(chemin):
    if os.path.getsize(chemin) > TAILLE_MAX:
        raise ValueError("fichier trop volumineux")
    if zipfile.is_zipfile(chemin):
        with zipfile.ZipFile(chemin) as z:
            noms = [n for n in z.namelist() if os.path.basename(n) == "conversations.json"]
            if not noms:
                raise ValueError("aucun conversations.json dans l'archive")
            info = z.getinfo(noms[0])
            if info.file_size > TAILLE_MAX:
                raise ValueError("fichier trop volumineux")
            return json.loads(z.read(noms[0]).decode("utf-8"))
    with open(chemin, encoding="utf-8") as f:
        return json.load(f)


ORDRE_GRAVITE = ["secret", "sensible", "clients", "personnel"]
DETAILS_MAX = 200


def analyser(donnees, cats, ordre=None, details_max=None):
    ordre = ordre or ORDRE_GRAVITE
    details_max = details_max or DETAILS_MAX
    source, convs, metas = unites(donnees)
    par_cat = {}
    groupes = {}
    details = []
    groupe_de = {c["id"]: c.get("groupe") for c in cats}
    avec = 0
    for textes, (ident, titre, date) in zip(convs, metas):
        trouve = {}
        types = set()
        for t in textes:
            for k, n in analyser_texte(t, cats).items():
                trouve[k] = trouve.get(k, 0) + n
            if "cle-api" in analyser_texte(t, [c for c in cats if c["id"] == "cle-api"]):
                types |= types_cles(t, cats)
        if trouve:
            avec += 1
            grs = sorted(set(groupe_de.get(k) for k in trouve if groupe_de.get(k)))
            details.append({
                "id": ident if isinstance(ident, str) and ID_VALIDE.match(ident) else None,
                "titre": masquer(titre, cats) if isinstance(titre, str) and titre else None,
                "date": date,
                "categories": sorted(trouve),
                "groupes": grs,
                "types_cles": sorted(types),
            })
        for gr in set(groupe_de.get(k) for k in trouve if groupe_de.get(k)):
            groupes[gr] = groupes.get(gr, 0) + 1
        for k, n in trouve.items():
            e = par_cat.setdefault(k, {"conversations": 0, "occurrences": 0})
            e["conversations"] += 1
            e["occurrences"] += n
    return {
        "format": "analyse-export/1",
        "source": source,
        "conversations": len(convs),
        "conversations_avec_donnees": avec,
        "mots_recherches": any(c["id"] == "mots-fournis" for c in cats),
        "categories": {k: par_cat[k] for k in sorted(par_cat)},
        "groupes": {k: groupes[k] for k in sorted(groupes)},
        "details": trier_details(details, ordre)[:details_max],
        "details_non_affiches": max(0, len(details) - details_max),
        "suggestion": {"FUITE-02": "oui" if avec else "non-verifie"},
        "note": "Comptes uniquement. Aucune valeur trouvée n'est conservée.",
    }


def trier_details(details, ordre):
    """Les plus graves d'abord, puis les plus récentes."""
    rang = lambda d: min([ordre.index(g) for g in d["groupes"] if g in ordre] or [len(ordre)])
    par_date = sorted(details, key=lambda d: d["date"] or "", reverse=True)
    return sorted(par_date, key=rang)


def main(argv=None):
    p = argparse.ArgumentParser(description="Analyse locale d'un export de conversations IA.")
    p.add_argument("export", help="conversations.json ou archive .zip de l'export")
    p.add_argument("--mots", help="fichier texte : un nom de client ou de projet par ligne (jamais affichés)")
    p.add_argument("--sortie", help="fichier JSON de sortie (sinon : affichage)")
    a = p.parse_args(argv)
    mots = None
    if a.mots:
        with open(a.mots, encoding="utf-8") as f:
            mots = [l.strip() for l in f if l.strip()]
    try:
        donnees = lire_export(a.export)
    except Exception as e:
        print("Export illisible : " + type(e).__name__ + (" — " + str(e) if isinstance(e, ValueError) else ""), file=sys.stderr)
        return 2
    res = analyser(donnees, charger_detecteurs(mots))
    texte = json.dumps(res, ensure_ascii=False, indent=2)
    if a.sortie:
        with open(a.sortie, "w", encoding="utf-8") as f:
            f.write(texte + "\n")
        print("Analyse écrite : " + a.sortie)
    else:
        print(texte)
    return 0


if __name__ == "__main__":
    sys.exit(main())
