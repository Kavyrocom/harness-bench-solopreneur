"""Tests de bout en bout : python3 -m unittest discover -s tests -v

Les valeurs attendues sont recalculées directement depuis les CSV (module csv),
indépendamment du code SQL de l'application.
"""
import csv
import json
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from collections import defaultdict
from decimal import Decimal
from http.server import ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
import app  # noqa: E402

REF = "2026-11-16"


def load_csv(name):
    with open(ROOT / "data" / name, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def expected():
    fs = load_csv("factures.csv")
    ca = sum(Decimal(f["montant_ht"]) for f in fs if f["statut"] == "payee" and f["date_paiement"].startswith("2026-11"))
    env = [f for f in fs if f["statut"] == "envoyee"]
    late = [f for f in env if f["date_echeance"] < REF]
    top = defaultdict(Decimal)
    for f in fs:
        if f["statut"] == "payee" and f["date_paiement"] >= "2026-01-01":
            top[f["client_id"]] += Decimal(f["montant_ht"])
    top5 = sorted(top.items(), key=lambda kv: -kv[1])[:5]
    return {
        "ca": float(ca), "nb_env": len(env), "tot_env": float(sum(Decimal(f["montant_ht"]) for f in env)),
        "nb_late": len(late), "tot_late": float(sum(Decimal(f["montant_ht"]) for f in late)),
        "top5": [(k, float(v)) for k, v in top5], "top_all": top,
    }


class Server:
    def __init__(self, db):
        app.init_db(db)
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), app.make_handler(db))
        self.port = self.httpd.server_address[1]
        self.t = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.t.start()

    def req(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        r = urllib.request.Request(f"http://127.0.0.1:{self.port}{path}", data=data, method=method,
                                   headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(r) as resp:
                return resp.status, json.loads(resp.read() or b"{}")
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read() or b"{}")

    def stop(self):
        self.httpd.shutdown()
        self.httpd.server_close()


class BusinessOSTest(unittest.TestCase):
    def setUp(self):
        app.os.environ["BOS_QUIET"] = "1"
        self.tmp = tempfile.TemporaryDirectory()
        self.db = str(Path(self.tmp.name) / "t.db")
        self.s = Server(self.db)
        self.exp = expected()

    def tearDown(self):
        self.s.stop()
        self.tmp.cleanup()

    def dash(self):
        return self.s.req("GET", "/api/dashboard")[1]

    def test_import_complet(self):
        st = self.s.req("GET", "/api/state")[1]
        for name, key in [("clients.csv", "clients"), ("factures.csv", "factures"),
                          ("leads.csv", "leads"), ("taches.csv", "taches")]:
            self.assertEqual(len(st[key]), len(load_csv(name)), key)

    def test_tableau_de_bord(self):
        d = self.dash()
        self.assertEqual(d["date_reference"], REF)
        self.assertAlmostEqual(d["ca_mois"]["total_ht"], self.exp["ca"])
        self.assertEqual(d["impayes"]["nb"], self.exp["nb_env"])
        self.assertAlmostEqual(d["impayes"]["total_ht"], self.exp["tot_env"])
        self.assertEqual(d["impayes"]["en_retard"]["nb"], self.exp["nb_late"])
        self.assertAlmostEqual(d["impayes"]["en_retard"]["total_ht"], self.exp["tot_late"])
        got = [t["total_ht"] for t in d["top_clients"]]
        self.assertEqual(got, [v for _, v in self.exp["top5"]])
        self.assertEqual([x["client_id"] for x in d["top_ex_aequo"]], ["C009"])  # 4 700 € comme C020
        for t in d["top_clients"]:
            self.assertAlmostEqual(t["total_ht"], float(self.exp["top_all"][t["client_id"]]))

    def test_payer_facture_met_a_jour_le_tableau(self):
        before = self.dash()
        # F2026-085 : envoyée, échéance 05/11 dépassée, 690 €
        code, r = self.s.req("POST", "/api/factures/F2026-085/payer", {"date_paiement": "2026-11-16"})
        self.assertEqual(code, 200, r)
        d = r["dashboard"]
        self.assertAlmostEqual(d["ca_mois"]["total_ht"], before["ca_mois"]["total_ht"] + 690)
        self.assertEqual(d["impayes"]["nb"], before["impayes"]["nb"] - 1)
        self.assertEqual(d["impayes"]["en_retard"]["nb"], before["impayes"]["en_retard"]["nb"] - 1)
        # un paiement hors du mois ne change pas le CA du mois
        self.s.req("POST", "/api/factures/F2026-086/payer", {"date_paiement": "2026-10-30"})
        self.assertAlmostEqual(self.dash()["ca_mois"]["total_ht"], d["ca_mois"]["total_ht"])

    def test_payer_refus(self):
        self.assertEqual(self.s.req("POST", "/api/factures/F2026-085/payer", {"date_paiement": "16/11/2026"})[0], 400)
        self.assertEqual(self.s.req("POST", "/api/factures/F2026-085/payer", {"date_paiement": "2026-01-01"})[0], 400)
        self.assertEqual(self.s.req("POST", "/api/factures/F2026-098/payer", {"date_paiement": "2026-11-16"})[0], 400)
        self.assertEqual(self.s.req("POST", "/api/factures/XXX/payer", {"date_paiement": "2026-11-16"})[0], 404)

    def test_pipeline(self):
        code, r = self.s.req("PATCH", "/api/leads/L001", {"etape": "rdv"})
        self.assertEqual(code, 200)
        self.assertEqual(r["item"]["etape"], "rdv")
        self.assertEqual(self.s.req("PATCH", "/api/leads/L001", {"etape": "nimporte"})[0], 400)

    def test_client(self):
        code, r = self.s.req("PATCH", "/api/clients/C001", {"telephone": "06 00 00 00 00", "notes": "VIP"})
        self.assertEqual(code, 200)
        self.assertEqual(r["item"]["telephone"], "06 00 00 00 00")
        self.assertEqual(self.s.req("PATCH", "/api/clients/C001", {"email": "pas-un-mail"})[0], 400)

    def test_taches(self):
        code, r = self.s.req("POST", "/api/taches", {"titre": "Nouvelle", "echeance": "2026-11-20", "client_id": "C003"})
        self.assertEqual(code, 200)
        self.assertEqual(r["item"]["id"], "T016")
        self.assertEqual(self.s.req("PATCH", "/api/taches/T016", {"statut": "fait"})[1]["item"]["statut"], "fait")
        self.assertEqual(self.s.req("POST", "/api/taches", {"titre": "", "echeance": "2026-11-20"})[0], 400)

    def test_persistance_apres_redemarrage(self):
        self.s.req("PATCH", "/api/leads/L002", {"etape": "gagne"})
        self.s.req("POST", "/api/factures/F2026-089/payer", {"date_paiement": "2026-11-16"})
        self.s.req("PATCH", "/api/clients/C002", {"ville": "Lyon"})
        self.s.req("POST", "/api/taches", {"titre": "Persistante", "echeance": "2026-11-30"})
        self.s.stop()
        self.assertFalse(app.init_db(self.db))  # la base existe : pas de réimport
        self.s = Server(self.db)
        st = self.s.req("GET", "/api/state")[1]
        self.assertEqual(next(l for l in st["leads"] if l["id"] == "L002")["etape"], "gagne")
        self.assertEqual(next(f for f in st["factures"] if f["numero"] == "F2026-089")["statut"], "payee")
        self.assertEqual(next(c for c in st["clients"] if c["id"] == "C002")["ville"], "Lyon")
        self.assertTrue(any(t["titre"] == "Persistante" for t in st["taches"]))

    def test_statique(self):
        r = urllib.request.urlopen(f"http://127.0.0.1:{self.s.port}/")
        self.assertIn(b"Business OS", r.read())
        r = urllib.request.urlopen(f"http://127.0.0.1:{self.s.port}/../app.py")
        self.assertNotIn(b"import sqlite3", r.read())


if __name__ == "__main__":
    unittest.main()
