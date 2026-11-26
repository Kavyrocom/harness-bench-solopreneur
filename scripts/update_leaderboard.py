"""Regénère le classement entre les marqueurs du README. Ne jamais éditer le classement à la main.

Usage : python3 -I scripts/update_leaderboard.py [--check]
--check : code de sortie 1 si le README n'est pas à jour (pour la CI).
"""
import sys, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import benchlib

BEGIN, END = "<!-- LEADERBOARD:BEGIN -->", "<!-- LEADERBOARD:END -->"
readme = benchlib.ROOT / "README.md"
prices = json.loads((benchlib.ROOT / "pricing.json").read_text(encoding="utf-8")).get("prix", {})

rows = []
for p, d in benchlib.load_results():
    errs = benchlib.validate(d)
    if errs:
        sys.exit(f"{p} invalide, lancer validate_result.py : {errs[0]}")
    t = d["taches"]
    notes = [t[k]["note_david"] for k in benchlib.TASKS]
    conf = [t[k]["conformite"] for k in benchlib.TASKS]
    rows.append(dict(
        run=p.parent.name, harness=d["harness"], version=d["harness_version"], modele=d["modele"],
        moyenne=sum(notes) / 3, notes=notes, conf=sum(conf) / 3,
        temps=sum(t[k]["temps_min"] for k in benchlib.TASKS),
        tokens=sum(t[k]["tokens_entree"] + t[k]["tokens_sortie"] + t[k]["tokens_cache"] for k in benchlib.TASKS),
        relances=sum(t[k]["relances"] for k in benchlib.TASKS), cout=benchlib.cost(d, prices), date=d["date"]))
rows.sort(key=lambda r: (-r["moyenne"], -r["conf"], r["temps"]))

fmt = lambda x: f"{x:.1f}".replace(".", ",")
lines = ["| Rang | Harness | Modèle | Note /10 | 01 | 02 | 03 | Conformité /15 | Temps (min) | Tokens | Coût équiv. API | Relances | Date |",
         "|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
for i, r in enumerate(rows, 1):
    cout = "n/d" if r["cout"] is None else f"{r['cout']:.2f} $".replace(".", ",")
    lines.append(f"| {i} | [{r['harness']} {r['version']}](results/{r['run']}/RESULT.md) | {r['modele']} | **{fmt(r['moyenne'])}** | "
                 + " | ".join(fmt(n) for n in r["notes"])
                 + f" | {fmt(r['conf'])} | {fmt(r['temps'])} | {r['tokens']:,} | {cout} | {r['relances']} | {r['date']} |".replace(f"{r['tokens']:,}", f"{r['tokens']:,}".replace(",", " ")))
if not rows:
    lines.append("| | Aucun résultat publié pour l'instant | | | | | | | | | | | |")
block = BEGIN + "\n" + "\n".join(lines) + "\n" + END

text = readme.read_text(encoding="utf-8")
if BEGIN not in text or END not in text:
    sys.exit("marqueurs LEADERBOARD absents du README")
new = text[:text.index(BEGIN)] + block + text[text.index(END) + len(END):]
if "--check" in sys.argv:
    sys.exit(0 if new == text else "README pas à jour : lancer scripts/update_leaderboard.py")
readme.write_text(new, encoding="utf-8")
print(f"classement regénéré : {len(rows)} résultat(s)")
