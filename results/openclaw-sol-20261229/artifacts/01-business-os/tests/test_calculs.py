"""Tests unitaires indépendants du navigateur et de la base réelle."""
import csv
import sys
import unittest
from decimal import Decimal
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app

class Calculs(unittest.TestCase):
    def facture(self, numero, montant, statut, paiement='', echeance='2026-11-16', client='C001', emission='2025-01-01'):
        return dict(numero=numero, montant_ht=montant, statut=statut, date_paiement=paiement, date_echeance=echeance, client_id=client, date_emission=emission)

    def test_bornes_mois_et_statut(self):
        rows=[self.facture('a','10.10','payee','2026-11-01'), self.facture('b','20.20','payee','2026-11-30'), self.facture('c','100','payee','2026-10-31'), self.facture('d','100','payee','2026-12-01'), self.facture('e','100','annulee','2026-11-10'), self.facture('f','100','brouillon','2026-11-10'), self.facture('g','100','envoyee','2026-11-10')]
        d=app.dashboard({'factures':rows})
        self.assertEqual(d['month_cents'],3030)
        self.assertEqual(d['unpaid_count'],1)
        self.assertEqual(d['unpaid_cents'],10000)

    def test_retard_strict_et_statut(self):
        rows=[self.facture('a','10','envoyee',echeance='2026-11-15'),self.facture('b','20','envoyee',echeance='2026-11-16'),self.facture('c','30','envoyee',echeance='2026-11-17'),self.facture('d','40','brouillon',echeance='2026-01-01'),self.facture('e','50','annulee',echeance='2026-01-01')]
        d=app.dashboard({'factures':rows})
        self.assertEqual((d['unpaid_count'],d['unpaid_cents']),(3,6000))
        self.assertEqual((d['overdue_count'],d['overdue_cents']),(1,1000))

    def test_top_date_paiement_pas_emission(self):
        rows=[self.facture('a','10','payee','2026-01-01'),self.facture('b','20','payee','2026-11-16'),self.facture('c','500','payee','2025-12-31'),self.facture('d','500','payee','2026-11-17'),self.facture('e','500','envoyee','2026-11-01'),self.facture('f','40','payee','2026-02-01',client='C002')]
        self.assertEqual(app.dashboard({'factures':rows})['top'],[{'client_id':'C002','cents':4000},{'client_id':'C001','cents':3000}])

    def test_sources_independantes(self):
        with (app.ROOT/'data/factures.csv').open() as f:
            rows=list(csv.DictReader(f))
        amount=lambda f: Decimal(f['montant_ht'])
        expected_month=sum((amount(f) for f in rows if f['statut']=='payee' and f['date_paiement'].startswith('2026-11-')),Decimal(0))
        unpaid=[f for f in rows if f['statut']=='envoyee']
        late=[f for f in unpaid if f['date_echeance']<'2026-11-16']
        d=app.dashboard({'factures':rows})
        self.assertEqual(Decimal(d['month_cents'])/100,expected_month)
        self.assertEqual(Decimal(d['unpaid_cents'])/100,sum((amount(f) for f in unpaid),Decimal(0)))
        self.assertEqual(Decimal(d['overdue_cents'])/100,sum((amount(f) for f in late),Decimal(0)))
        self.assertEqual(d['unpaid_count'],len(unpaid))
        self.assertEqual(d['overdue_count'],len(late))

if __name__=='__main__': unittest.main(verbosity=2)
