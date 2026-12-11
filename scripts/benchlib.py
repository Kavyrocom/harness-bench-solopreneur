"""Lecture et validation des fichiers results/*/RESULT.md (stdlib uniquement)."""
import json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
TASKS = ["01-business-os", "02-landing-page", "03-video-short"]
STATUTS = {"termine", "plafond", "abandon", "annule"}
PLAFOND_MIN = 120  # plafond de sécurité par tâche, pas une limite annoncée
CHAMPS = ["saison", "date", "harness", "harness_version", "interface", "mode_autonomie", "modele", "modele_version",
          "effort", "acces", "machine", "taches"]
CHAMPS_TACHE = ["temps_min", "tokens_entree", "tokens_sortie", "tokens_cache", "source_tokens", "relances",
                "conformite", "note_david", "statut"]


def read_block(path):
    text = pathlib.Path(path).read_text(encoding="utf-8")
    m = re.search(r"```json\s*\n(.*?)\n```", text, re.S)
    if not m:
        raise ValueError("bloc ```json introuvable")
    return json.loads(m.group(1))


def validate(data):
    errs = []
    for k in CHAMPS:
        if k not in data:
            errs.append(f"champ manquant : {k}")
    if errs:
        return errs
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(data["date"])):
        errs.append("date au format AAAA-MM-JJ attendue")
    for k in ["harness", "harness_version", "interface", "mode_autonomie", "modele", "modele_version"]:
        v = str(data[k])
        if not v.strip() or v.startswith("x.y") or "identifiant exact" in v or "nom exact" in v:
            errs.append(f"{k} non renseigné")
    for t in TASKS:
        tk = data["taches"].get(t)
        if tk is None:
            errs.append(f"tâche manquante : {t}")
            continue
        for k in CHAMPS_TACHE:
            if k not in tk:
                errs.append(f"{t} : champ manquant {k}")
        if any(e.startswith(t) for e in errs):
            continue
        if tk["statut"] not in STATUTS:
            errs.append(f"{t} : statut invalide {tk['statut']}")
        if not (0 <= tk["relances"] <= 2):
            errs.append(f"{t} : relances hors 0..2")
        if not (0 <= tk["conformite"] <= 15):
            errs.append(f"{t} : conformité hors 0..15")
        n = tk["note_david"]
        if not (0 <= n <= 10) or (n * 2) != int(n * 2):
            errs.append(f"{t} : note hors 0..10 ou pas un demi-point")
        if tk["temps_min"] < 0 or tk["temps_min"] > PLAFOND_MIN + 0.5:
            errs.append(f"{t} : temps au-delà du plafond de sécurité ({PLAFOND_MIN} min)")
        if tk["statut"] == "annule" and (tk["note_david"] or tk["conformite"]):
            errs.append(f"{t} : une tâche annulée vaut 0")
        for k in ["tokens_entree", "tokens_sortie", "tokens_cache", "tokens_cache_ecriture"]:
            if k in tk and tk[k] is not None and (not isinstance(tk[k], int) or tk[k] < 0):
                errs.append(f"{t} : {k} doit être un entier positif ou null (non affiché)")
        if not str(tk["source_tokens"]).strip():
            errs.append(f"{t} : source_tokens obligatoire (commande, écran, ou 'non affiché')")
        if tk["tokens_entree"] is None and "non affich" not in str(tk["source_tokens"]):
            errs.append(f"{t} : tokens null mais source_tokens ne dit pas 'non affiché'")
    if "03-video-short" in data["taches"]:
        s = data["taches"]["03-video-short"].get("short_sha256", "")
        if s and not re.fullmatch(r"[0-9a-f]{64}", s):
            errs.append("03 : short_sha256 invalide")
    return errs


def load_results():
    out = []
    for p in sorted((ROOT / "results").glob("*/RESULT.md")):
        out.append((p, read_block(p)))
    return out


def cost(data, prices):
    p = prices.get(data["modele_version"])
    if not p:
        return None
    total = 0.0
    for t in TASKS:
        tk = data["taches"][t]
        if tk["tokens_entree"] is None or tk["tokens_sortie"] is None:
            return None  # au moins une tâche sans tokens : pas de coût partiel
        total += tk["tokens_entree"] / 1e6 * p["entree"] + tk["tokens_sortie"] / 1e6 * p["sortie"]
        total += (tk["tokens_cache"] or 0) / 1e6 * p.get("cache", 0)
        # écritures de cache facturées à part quand le harness les distingue (Anthropic : 40x une lecture)
        total += (tk.get("tokens_cache_ecriture") or 0) / 1e6 * p.get("cache_ecriture", 0)
    return total


def tokens_total(data):
    vals = [data["taches"][t][k] for t in TASKS for k in ("tokens_entree", "tokens_sortie", "tokens_cache")]
    if any(v is None for v in vals):
        return None
    return sum(vals) + sum(data["taches"][t].get("tokens_cache_ecriture") or 0 for t in TASKS)
