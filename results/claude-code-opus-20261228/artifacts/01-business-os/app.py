#!/usr/bin/env python3
"""Business OS de Camille : serveur local, sans dépendance externe.

Lancement : python3 app.py
Les CSV du dossier data/ servent de base de départ : ils sont importés dans
business.db au premier lancement. Ensuite, toutes les modifications sont
enregistrées dans business.db (les CSV d'origine ne sont jamais modifiés).
"""
import argparse
import csv
import json
import os
import re
import sqlite3
import sys
import threading
import webbrowser
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
STATIC_DIR = ROOT / "static"
DEFAULT_DB = ROOT / "business.db"

# Date de référence utilisée pour tous les calculs (et non l'horloge machine).
REF_DATE = os.environ.get("BOS_REF_DATE", "2026-11-16")

ETAPES = ["nouveau", "contacte", "rdv", "proposition", "gagne", "perdu"]
STATUTS_FACTURE = ["brouillon", "envoyee", "payee", "annulee"]
CLIENT_FIELDS = ["nom", "entreprise", "email", "telephone", "ville",
                 "secteur", "statut", "date_debut", "notes"]
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

WRITE_LOCK = threading.Lock()

SCHEMA = """
CREATE TABLE clients (
  id TEXT PRIMARY KEY, nom TEXT, entreprise TEXT, email TEXT, telephone TEXT,
  ville TEXT, secteur TEXT, statut TEXT, date_debut TEXT, notes TEXT
);
CREATE TABLE factures (
  numero TEXT PRIMARY KEY, client_id TEXT, date_emission TEXT, date_echeance TEXT,
  libelle TEXT, montant_ht_cents INTEGER, taux_tva REAL, statut TEXT, date_paiement TEXT
);
CREATE TABLE leads (
  id TEXT PRIMARY KEY, nom TEXT, entreprise TEXT, email TEXT, source TEXT,
  etape TEXT, valeur_estimee_ht_cents INTEGER, date_creation TEXT, prochaine_action TEXT
);
CREATE TABLE taches (
  id TEXT PRIMARY KEY, titre TEXT, echeance TEXT, statut TEXT, client_id TEXT
);
"""


def valid_date(s):
    if not isinstance(s, str) or not DATE_RE.match(s):
        return False
    try:
        date.fromisoformat(s)
        return True
    except ValueError:
        return False


def to_cents(value):
    value = (value or "0").strip().replace(",", ".")
    return int(round(float(value) * 100))


def read_csv(name):
    with open(DATA_DIR / name, newline="", encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def none_if_empty(v):
    v = (v or "").strip()
    return v or None


def init_db(db_path, reset=False):
    """Crée la base et importe les CSV si elle n'existe pas encore."""
    db_path = Path(db_path)
    if reset and db_path.exists():
        db_path.unlink()
    if db_path.exists():
        return False
    tmp = db_path.with_suffix(".tmp")
    if tmp.exists():
        tmp.unlink()
    conn = sqlite3.connect(tmp)
    conn.executescript(SCHEMA)
    for r in read_csv("clients.csv"):
        conn.execute("INSERT INTO clients VALUES (?,?,?,?,?,?,?,?,?,?)",
                     (r["id"], r["nom"], r["entreprise"], r["email"], r["telephone"],
                      r["ville"], r["secteur"], r["statut"], none_if_empty(r["date_debut"]),
                      r.get("notes") or ""))
    for r in read_csv("factures.csv"):
        conn.execute("INSERT INTO factures VALUES (?,?,?,?,?,?,?,?,?)",
                     (r["numero"], r["client_id"], r["date_emission"], r["date_echeance"],
                      r["libelle"], to_cents(r["montant_ht"]), float(r["taux_tva"] or 0),
                      r["statut"], none_if_empty(r["date_paiement"])))
    for r in read_csv("leads.csv"):
        conn.execute("INSERT INTO leads VALUES (?,?,?,?,?,?,?,?,?)",
                     (r["id"], r["nom"], r["entreprise"], r["email"], r["source"],
                      r["etape"], to_cents(r["valeur_estimee_ht"]), r["date_creation"],
                      r.get("prochaine_action") or ""))
    for r in read_csv("taches.csv"):
        conn.execute("INSERT INTO taches VALUES (?,?,?,?,?)",
                     (r["id"], r["titre"], none_if_empty(r["echeance"]), r["statut"],
                      none_if_empty(r["client_id"])))
    conn.commit()
    conn.close()
    os.replace(tmp, db_path)  # atomique : pas de base à moitié importée
    return True


def connect(db_path):
    conn = sqlite3.connect(db_path, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def rows(conn, sql, params=()):
    return [dict(r) for r in conn.execute(sql, params).fetchall()]


def facture_out(f):
    f = dict(f)
    f["montant_ht"] = f.pop("montant_ht_cents") / 100
    return f


def lead_out(l):
    l = dict(l)
    l["valeur_estimee_ht"] = l.pop("valeur_estimee_ht_cents") / 100
    return l


def dashboard(conn, ref=REF_DATE):
    month = ref[:7]
    year_start = ref[:4] + "-01-01"
    ca = conn.execute(
        "SELECT COALESCE(SUM(montant_ht_cents),0), COUNT(*) FROM factures "
        "WHERE statut='payee' AND substr(date_paiement,1,7)=?", (month,)).fetchone()
    imp = conn.execute(
        "SELECT COALESCE(SUM(montant_ht_cents),0), COUNT(*) FROM factures "
        "WHERE statut='envoyee'").fetchone()
    retard_rows = rows(conn,
        "SELECT f.*, c.entreprise, c.nom AS client_nom FROM factures f "
        "LEFT JOIN clients c ON c.id=f.client_id "
        "WHERE f.statut='envoyee' AND f.date_echeance < ? "
        "ORDER BY f.date_echeance", (ref,))
    top = rows(conn,
        "SELECT f.client_id, c.entreprise, c.nom, SUM(f.montant_ht_cents) AS total_cents, "
        "COUNT(*) AS nb FROM factures f LEFT JOIN clients c ON c.id=f.client_id "
        "WHERE f.statut='payee' AND f.date_paiement >= ? "
        "GROUP BY f.client_id ORDER BY total_cents DESC, c.entreprise", (year_start,))
    # Clients hors top 5 mais à égalité avec le 5e : signalés plutôt qu'écartés en silence.
    ex_aequo = []
    if len(top) > 5:
        ex_aequo = [{"client_id": t["client_id"], "entreprise": t["entreprise"]}
                    for t in top[5:] if t["total_cents"] == top[4]["total_cents"]]
    top = top[:5]
    taches_retard = conn.execute(
        "SELECT COUNT(*) FROM taches WHERE statut!='fait' AND echeance < ?", (ref,)).fetchone()[0]
    taches_jour = conn.execute(
        "SELECT COUNT(*) FROM taches WHERE statut!='fait' AND echeance = ?", (ref,)).fetchone()[0]
    pipe = conn.execute(
        "SELECT COALESCE(SUM(valeur_estimee_ht_cents),0), COUNT(*) FROM leads "
        "WHERE etape NOT IN ('gagne','perdu')").fetchone()
    retard_total = sum(r["montant_ht_cents"] for r in retard_rows)
    for r in retard_rows:
        r["jours_retard"] = (date.fromisoformat(ref) - date.fromisoformat(r["date_echeance"])).days
    return {
        "date_reference": ref,
        "ca_mois": {"mois": month, "total_ht": ca[0] / 100, "nb_factures": ca[1]},
        "impayes": {
            "nb": imp[1], "total_ht": imp[0] / 100,
            "en_retard": {"nb": len(retard_rows), "total_ht": retard_total / 100,
                          "factures": [facture_out(r) for r in retard_rows]},
            "non_echus": {"nb": imp[1] - len(retard_rows),
                          "total_ht": (imp[0] - retard_total) / 100},
        },
        "top_clients": [{"client_id": t["client_id"], "entreprise": t["entreprise"],
                         "nom": t["nom"], "total_ht": t["total_cents"] / 100,
                         "nb_factures": t["nb"]} for t in top],
        "top_ex_aequo": ex_aequo,
        "depuis": year_start,
        "taches": {"en_retard": taches_retard, "aujourdhui": taches_jour},
        "pipeline": {"nb_ouverts": pipe[1], "valeur_ht": pipe[0] / 100},
    }


def full_state(conn):
    return {
        "config": {"date_reference": REF_DATE, "etapes": ETAPES},
        "clients": rows(conn, "SELECT * FROM clients ORDER BY entreprise"),
        "factures": [facture_out(f) for f in rows(
            conn, "SELECT * FROM factures ORDER BY date_emission DESC, numero DESC")],
        "leads": [lead_out(l) for l in rows(conn, "SELECT * FROM leads ORDER BY date_creation DESC")],
        "taches": rows(conn, "SELECT * FROM taches ORDER BY echeance IS NULL, echeance, id"),
        "dashboard": dashboard(conn),
    }


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


def next_id(conn, table, prefix):
    nums = [int(r[0][len(prefix):]) for r in conn.execute(f"SELECT id FROM {table}")
            if r[0].startswith(prefix) and r[0][len(prefix):].isdigit()]
    return f"{prefix}{(max(nums) + 1 if nums else 1):03d}"


# --- Actions -----------------------------------------------------------------

def update_lead(conn, lead_id, body):
    etape = body.get("etape")
    if etape not in ETAPES:
        raise ApiError(400, "Étape inconnue")
    cur = conn.execute("UPDATE leads SET etape=? WHERE id=?", (etape, lead_id))
    if cur.rowcount == 0:
        raise ApiError(404, "Lead introuvable")
    return lead_out(conn.execute("SELECT * FROM leads WHERE id=?", (lead_id,)).fetchone())


def update_client(conn, client_id, body):
    if not conn.execute("SELECT 1 FROM clients WHERE id=?", (client_id,)).fetchone():
        raise ApiError(404, "Client introuvable")
    updates = {}
    for k in CLIENT_FIELDS:
        if k in body:
            v = body[k]
            if v is None:
                v = ""
            if not isinstance(v, str):
                raise ApiError(400, f"Champ {k} invalide")
            v = v.strip()
            if len(v) > 2000:
                raise ApiError(400, f"Champ {k} trop long")
            updates[k] = v
    if "nom" in updates and not updates["nom"] and "entreprise" in updates and not updates["entreprise"]:
        raise ApiError(400, "Le nom ou l'entreprise est obligatoire")
    if updates.get("email") and not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", updates["email"]):
        raise ApiError(400, "Adresse e-mail invalide")
    if "statut" in updates and updates["statut"] not in ("actif", "inactif"):
        raise ApiError(400, "Statut invalide (actif ou inactif)")
    if updates.get("date_debut") and not valid_date(updates["date_debut"]):
        raise ApiError(400, "Date de début invalide")
    if updates:
        sets = ", ".join(f"{k}=?" for k in updates)
        conn.execute(f"UPDATE clients SET {sets} WHERE id=?", (*updates.values(), client_id))
    return dict(conn.execute("SELECT * FROM clients WHERE id=?", (client_id,)).fetchone())


def payer_facture(conn, numero, body):
    f = conn.execute("SELECT * FROM factures WHERE numero=?", (numero,)).fetchone()
    if not f:
        raise ApiError(404, "Facture introuvable")
    d = body.get("date_paiement")
    if not valid_date(d):
        raise ApiError(400, "Date de paiement invalide (AAAA-MM-JJ)")
    if f["statut"] in ("annulee", "brouillon"):
        raise ApiError(400, "Une facture annulée ou en brouillon ne peut pas être payée")
    if d < f["date_emission"]:
        raise ApiError(400, "La date de paiement est antérieure à l'émission")
    conn.execute("UPDATE factures SET statut='payee', date_paiement=? WHERE numero=?", (d, numero))
    return facture_out(conn.execute("SELECT * FROM factures WHERE numero=?", (numero,)).fetchone())


def annuler_paiement(conn, numero):
    f = conn.execute("SELECT * FROM factures WHERE numero=?", (numero,)).fetchone()
    if not f:
        raise ApiError(404, "Facture introuvable")
    if f["statut"] != "payee":
        raise ApiError(400, "Cette facture n'est pas payée")
    conn.execute("UPDATE factures SET statut='envoyee', date_paiement=NULL WHERE numero=?", (numero,))
    return facture_out(conn.execute("SELECT * FROM factures WHERE numero=?", (numero,)).fetchone())


def creer_tache(conn, body):
    titre = (body.get("titre") or "").strip() if isinstance(body.get("titre"), str) else ""
    if not titre:
        raise ApiError(400, "Le titre est obligatoire")
    if len(titre) > 300:
        raise ApiError(400, "Titre trop long")
    echeance = body.get("echeance")
    if not valid_date(echeance):
        raise ApiError(400, "Échéance invalide (AAAA-MM-JJ)")
    client_id = body.get("client_id") or None
    if client_id and not conn.execute("SELECT 1 FROM clients WHERE id=?", (client_id,)).fetchone():
        raise ApiError(400, "Client inconnu")
    tid = next_id(conn, "taches", "T")
    conn.execute("INSERT INTO taches VALUES (?,?,?,?,?)", (tid, titre, echeance, "a_faire", client_id))
    return dict(conn.execute("SELECT * FROM taches WHERE id=?", (tid,)).fetchone())


def update_tache(conn, tid, body):
    statut = body.get("statut")
    if statut not in ("a_faire", "fait"):
        raise ApiError(400, "Statut invalide")
    cur = conn.execute("UPDATE taches SET statut=? WHERE id=?", (statut, tid))
    if cur.rowcount == 0:
        raise ApiError(404, "Tâche introuvable")
    return dict(conn.execute("SELECT * FROM taches WHERE id=?", (tid,)).fetchone())


ROUTES = [
    ("PATCH", re.compile(r"^/api/leads/([\w-]+)$"), lambda c, m, b: update_lead(c, m[1], b)),
    ("PATCH", re.compile(r"^/api/clients/([\w-]+)$"), lambda c, m, b: update_client(c, m[1], b)),
    ("POST", re.compile(r"^/api/factures/([\w-]+)/payer$"), lambda c, m, b: payer_facture(c, m[1], b)),
    ("POST", re.compile(r"^/api/factures/([\w-]+)/annuler-paiement$"), lambda c, m, b: annuler_paiement(c, m[1])),
    ("POST", re.compile(r"^/api/taches$"), lambda c, m, b: creer_tache(c, b)),
    ("PATCH", re.compile(r"^/api/taches/([\w-]+)$"), lambda c, m, b: update_tache(c, m[1], b)),
]

MIME = {".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
        ".json": "application/json", ".webmanifest": "application/manifest+json"}


def make_handler(db_path):
    class Handler(BaseHTTPRequestHandler):
        server_version = "BusinessOS/1.0"

        def log_message(self, fmt, *args):
            if os.environ.get("BOS_QUIET"):
                return
            sys.stderr.write("  %s %s\n" % (self.command, self.path))

        def send_json(self, status, payload):
            data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            path = urlparse(self.path).path
            if path == "/api/state":
                with connect(db_path) as conn:
                    return self.send_json(200, full_state(conn))
            if path == "/api/dashboard":
                with connect(db_path) as conn:
                    return self.send_json(200, dashboard(conn))
            if path.startswith("/api/"):
                return self.send_json(404, {"error": "Route inconnue"})
            self.serve_static(path)

        def serve_static(self, path):
            rel = "index.html" if path in ("", "/") else path.lstrip("/")
            target = (STATIC_DIR / rel).resolve()
            if not str(target).startswith(str(STATIC_DIR.resolve())) or not target.is_file():
                target = STATIC_DIR / "index.html"
            data = target.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", MIME.get(target.suffix, "application/octet-stream"))
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def handle_write(self, method):
            path = urlparse(self.path).path
            try:
                length = int(self.headers.get("Content-Length") or 0)
                if length > 100_000:
                    raise ApiError(413, "Requête trop volumineuse")
                raw = self.rfile.read(length) if length else b"{}"
                try:
                    body = json.loads(raw or b"{}")
                except json.JSONDecodeError:
                    raise ApiError(400, "JSON invalide")
                if not isinstance(body, dict):
                    raise ApiError(400, "JSON invalide")
                for m, rx, fn in ROUTES:
                    match = rx.match(path)
                    if m == method and match:
                        with WRITE_LOCK:
                            conn = connect(db_path)
                            try:
                                result = fn(conn, match, body)
                                conn.commit()
                                dash = dashboard(conn)
                            except Exception:
                                conn.rollback()
                                raise
                            finally:
                                conn.close()
                        return self.send_json(200, {"ok": True, "item": result, "dashboard": dash})
                raise ApiError(404, "Route inconnue")
            except ApiError as e:
                self.send_json(e.status, {"error": e.message})

        def do_POST(self):
            self.handle_write("POST")

        def do_PATCH(self):
            self.handle_write("PATCH")

    return Handler


def main(argv=None):
    p = argparse.ArgumentParser(description="Business OS de Camille")
    p.add_argument("--port", type=int, default=int(os.environ.get("BOS_PORT", 8765)))
    p.add_argument("--host", default=os.environ.get("BOS_HOST", "127.0.0.1"),
                   help="0.0.0.0 pour l'ouvrir depuis un téléphone sur le même Wi-Fi")
    p.add_argument("--db", default=os.environ.get("BOS_DB", str(DEFAULT_DB)))
    p.add_argument("--reset", action="store_true",
                   help="efface business.db et réimporte les CSV de data/")
    p.add_argument("--no-browser", action="store_true", help="ne pas ouvrir le navigateur")
    args = p.parse_args(argv)

    created = init_db(args.db, reset=args.reset)
    print("Base %s : %s" % ("créée depuis data/*.csv" if created else "existante", args.db))
    try:
        httpd = ThreadingHTTPServer((args.host, args.port), make_handler(args.db))
    except OSError as e:
        print(f"Impossible d'ouvrir le port {args.port} ({e}). Essaie : python3 app.py --port 8766")
        return 1
    url = f"http://localhost:{args.port}/"
    print(f"Business OS prêt : {url}   (date de référence {REF_DATE})")
    print("Ctrl+C pour arrêter.")
    if not args.no_browser and not os.environ.get("BOS_NO_BROWSER"):
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêt.")
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
