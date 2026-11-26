"""Vérifie un ou plusieurs RESULT.md. Code de sortie 1 au moindre défaut.

Usage : python3 -I scripts/validate_result.py results/<run>/RESULT.md [...]
        python3 -I scripts/validate_result.py --all
"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import benchlib

paths = [p for p, _ in benchlib.load_results()] if sys.argv[1:] == ["--all"] else [pathlib.Path(a) for a in sys.argv[1:]]
if not paths:
    sys.exit("aucun fichier")
bad = 0
for p in paths:
    try:
        errs = benchlib.validate(benchlib.read_block(p))
    except Exception as e:  # bloc illisible
        errs = [f"lecture impossible : {e}"]
    print(("OK   " if not errs else "FAIL ") + str(p))
    for e in errs:
        print("     - " + e)
    bad += bool(errs)
sys.exit(1 if bad else 0)
