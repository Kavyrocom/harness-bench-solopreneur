#!/usr/bin/env python3
import csv, json, os, sqlite3, threading, webbrowser, uuid
from datetime import date
from decimal import Decimal
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get('BUSINESS_OS_DB', str(ROOT / 'business.sqlite3')))
REFERENCE = '2026-11-16'
STEPS = ['nouveau','contacte','rdv','proposition','gagne','perdu']
KEYS = {'clients':'id','factures':'numero','leads':'id','taches':'id'}
def connect():
    db = sqlite3.connect(DB, timeout=15)
    db.row_factory = sqlite3.Row
    return db
def initialize():
    with connect() as db:
        db.execute('CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT)')
        if db.execute("SELECT 1 FROM metadata WHERE key='import_done'").fetchone(): return
        for table,key in KEYS.items():
            with (ROOT/'data'/(table+'.csv')).open(encoding='utf-8-sig',newline='') as f:
                reader=csv.DictReader(f); fields=reader.fieldnames
                columns=','.join(x+' TEXT'+(' PRIMARY KEY' if x==key else '') for x in fields)
                db.execute(f'CREATE TABLE IF NOT EXISTS {table} ({columns})')
                placeholders=','.join('?' for _ in fields)
                for row in reader:
                    db.execute(f'INSERT INTO {table} VALUES ({placeholders})',[row[x] for x in fields])
        db.execute("INSERT INTO metadata VALUES ('import_done', ?)",(REFERENCE,))
def cents(value): return int(Decimal(value)*100)
def dashboard(data):
    paid=[f for f in data['factures'] if f['statut']=='payee']
    month=[f for f in paid if '2026-11-01'<=f['date_paiement']<='2026-11-30']
    unpaid=[f for f in data['factures'] if f['statut']=='envoyee']
    overdue=[f for f in unpaid if f['date_echeance']<REFERENCE]
    totals={}
    for f in paid:
        if '2026-01-01'<=f['date_paiement']<=REFERENCE:
            totals[f['client_id']]=totals.get(f['client_id'],0)+cents(f['montant_ht'])
    return dict(month_cents=sum(cents(f['montant_ht']) for f in month),unpaid_count=len(unpaid),unpaid_cents=sum(cents(f['montant_ht']) for f in unpaid),overdue_count=len(overdue),overdue_cents=sum(cents(f['montant_ht']) for f in overdue),top=[dict(client_id=k,cents=v) for k,v in sorted(totals.items(),key=lambda x:(-x[1],x[0]))[:5]])
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT/'static'),**kwargs)
    def send_json(self,value,status=200):
        body=json.dumps(value,ensure_ascii=False).encode()
        self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(body)
    def do_GET(self):
        if urlparse(self.path).path=='/api/state':
            with connect() as db: data={t:[dict(r) for r in db.execute(f'SELECT * FROM {t}')] for t in KEYS}
            data.update(reference=REFERENCE,dashboard=dashboard(data));self.send_json(data)
        else: super().do_GET()
    def do_POST(self):
        origin=self.headers.get('Origin')
        if origin and origin!='http://'+self.headers.get('Host',''): return self.send_json({'error':'Origine non autorisée'},403)
        if self.headers.get('Content-Type','').split(';')[0]!='application/json': return self.send_json({'error':'JSON requis'},415)
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=100000: raise ValueError('Requête invalide')
            body=json.loads(self.rfile.read(size));parts=urlparse(self.path).path.strip('/').split('/')
            if len(parts)!=3 or parts[0]!='api' or parts[1] not in KEYS: return self.send_json({'error':'Route inconnue'},404)
            table,key=parts[1],parts[2]
            with connect() as db:
                if table=='taches' and key=='new':
                    title=str(body.get('titre','')).strip();due=str(body.get('echeance',''));date.fromisoformat(due)
                    if not title or len(title)>500: raise ValueError('Titre requis (500 caractères maximum)')
                    client=str(body.get('client_id',''))
                    if client and not db.execute('SELECT 1 FROM clients WHERE id=?',(client,)).fetchone(): raise ValueError('Client inconnu')
                    db.execute('INSERT INTO taches VALUES (?,?,?,?,?)',('T-'+uuid.uuid4().hex[:12],title,due,'a_faire',client))
                else:
                    row=db.execute(f'SELECT * FROM {table} WHERE {KEYS[table]}=?',(key,)).fetchone()
                    if not row: return self.send_json({'error':'Élément introuvable'},404)
                    if table=='clients':
                        allowed=['nom','entreprise','email','telephone','ville','secteur','statut','notes']
                        changes={k:str(v).strip() for k,v in body.items() if k in allowed}
                        if any(len(v)>5000 for v in changes.values()): raise ValueError('Texte trop long')
                        if any(k in changes and not changes[k] for k in ['nom','entreprise']): raise ValueError('Nom et entreprise requis')
                        if 'statut' in changes and changes['statut'] not in ['actif','inactif']: raise ValueError('Statut invalide')
                    elif table=='leads':
                        if body.get('etape') not in STEPS: raise ValueError('Étape invalide')
                        changes={'etape':body['etape']}
                    elif table=='factures':
                        if row['statut'] not in ['envoyee','payee']: raise ValueError('Seule une facture envoyée peut être encaissée')
                        paid_date=str(body.get('date_paiement',''));date.fromisoformat(paid_date)
                        if paid_date>REFERENCE or paid_date<row['date_emission']: raise ValueError('Date attendue entre émission et 16/11/2026')
                        changes={'statut':'payee','date_paiement':paid_date}
                    else:
                        if body.get('statut') not in ['fait','a_faire']: raise ValueError('Statut invalide')
                        changes={'statut':body['statut']}
                    if not changes: raise ValueError('Aucune modification')
                    db.execute(f'UPDATE {table} SET '+','.join(k+'=?' for k in changes)+f' WHERE {KEYS[table]}=?', [*changes.values(),key])
            self.send_json({'ok':True})
        except (ValueError,TypeError) as e: self.send_json({'error':str(e)},400)
        except Exception as e:
            self.log_error(str(e));self.send_json({'error':'Impossible de sauvegarder'},500)
if __name__=='__main__':
    initialize();port=int(os.environ.get('PORT','8765'));server=ThreadingHTTPServer((os.environ.get('HOST','127.0.0.1'),port),Handler)
    print(f'Business OS : http://127.0.0.1:{port} — référence {REFERENCE}',flush=True)
    if os.environ.get('NO_BROWSER')!='1': threading.Timer(.5,lambda:webbrowser.open(f'http://127.0.0.1:{port}')).start()
    try: server.serve_forever()
    except KeyboardInterrupt: server.server_close()
