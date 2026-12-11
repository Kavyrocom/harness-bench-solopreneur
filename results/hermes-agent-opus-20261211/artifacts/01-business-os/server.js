// Business OS de Camille — serveur local sans dépendance (Node >= 18).
// Lancement : npm start   (ou : node server.js)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCSV, toCSV } from './lib/csv.js';
import { ETAPES } from './public/metrics.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(ROOT, 'data');
const STORE_DIR = process.env.STORE_DIR || path.join(ROOT, 'storage');
const DB_FILE = path.join(STORE_DIR, 'db.json');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const REF_DATE = process.env.REF_DATE || '2026-11-16'; // date de référence imposée (pas l'horloge machine)

const HEADERS = {
  clients: ['id', 'nom', 'entreprise', 'email', 'telephone', 'ville', 'secteur', 'statut', 'date_debut', 'notes'],
  factures: ['numero', 'client_id', 'date_emission', 'date_echeance', 'libelle', 'montant_ht', 'taux_tva', 'statut', 'date_paiement'],
  leads: ['id', 'nom', 'entreprise', 'email', 'source', 'etape', 'valeur_estimee_ht', 'date_creation', 'prochaine_action'],
  taches: ['id', 'titre', 'echeance', 'statut', 'client_id'],
};

// ---------- Persistance ----------
function importFromCSV() {
  const db = { meta: { importe_le: new Date().toISOString(), source: 'data/*.csv' } };
  for (const t of Object.keys(HEADERS)) db[t] = parseCSV(fs.readFileSync(path.join(DATA_DIR, `${t}.csv`), 'utf8'));
  return db;
}
function save(db) {
  fs.mkdirSync(STORE_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE); // écriture atomique : pas de fichier à moitié écrit en cas de coupure
}
function load() {
  if (process.argv.includes('--reset') && fs.existsSync(DB_FILE)) {
    const backup = DB_FILE.replace(/\.json$/, `.backup-${Date.now()}.json`);
    fs.copyFileSync(DB_FILE, backup);
    fs.unlinkSync(DB_FILE);
    console.log(`Données réinitialisées depuis data/*.csv (ancienne base sauvegardée : ${path.relative(ROOT, backup)})`);
  }
  if (fs.existsSync(DB_FILE)) return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  const db = importFromCSV();
  save(db);
  console.log('Première ouverture : données importées depuis data/*.csv');
  return db;
}
const db = load();

// ---------- Validation ----------
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'))
  && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const clean = (v, max = 500) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

// ---------- Routes API ----------
const routes = [
  ['GET', /^\/api\/state$/, () => ({ refDate: REF_DATE, etapes: ETAPES, ...db })],

  ['PATCH', /^\/api\/clients\/([\w-]+)$/, ([id], body) => {
    const c = db.clients.find((x) => x.id === id);
    if (!c) throw new HttpError(404, 'Client introuvable');
    const editable = ['nom', 'entreprise', 'email', 'telephone', 'ville', 'secteur', 'statut', 'notes'];
    const next = { ...c };
    for (const k of editable) if (k in body) next[k] = clean(body[k], k === 'notes' ? 2000 : 200);
    if (!next.entreprise && !next.nom) throw new HttpError(400, 'Le nom ou l’entreprise est obligatoire');
    if (next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) throw new HttpError(400, 'Adresse e-mail invalide');
    if (!['actif', 'inactif'].includes(next.statut)) throw new HttpError(400, 'Statut invalide');
    Object.assign(c, next);
    save(db);
    return c;
  }],

  ['PATCH', /^\/api\/leads\/([\w-]+)$/, ([id], body) => {
    const l = db.leads.find((x) => x.id === id);
    if (!l) throw new HttpError(404, 'Lead introuvable');
    if (!ETAPES.includes(body.etape)) throw new HttpError(400, 'Étape inconnue');
    l.etape = body.etape;
    save(db);
    return l;
  }],

  ['POST', /^\/api\/factures\/([\w-]+)\/payer$/, ([num], body) => {
    const f = db.factures.find((x) => x.numero === num);
    if (!f) throw new HttpError(404, 'Facture introuvable');
    if (!['envoyee', 'brouillon'].includes(f.statut)) throw new HttpError(409, `Impossible : facture au statut « ${f.statut} »`);
    if (!isDate(body.date_paiement)) throw new HttpError(400, 'Date de paiement invalide (AAAA-MM-JJ)');
    f.statut = 'payee';
    f.date_paiement = body.date_paiement;
    save(db);
    return f;
  }],

  ['POST', /^\/api\/factures\/([\w-]+)\/annuler-paiement$/, ([num]) => {
    const f = db.factures.find((x) => x.numero === num);
    if (!f) throw new HttpError(404, 'Facture introuvable');
    if (f.statut !== 'payee') throw new HttpError(409, 'Cette facture n’est pas payée');
    f.statut = 'envoyee';
    f.date_paiement = '';
    save(db);
    return f;
  }],

  ['POST', /^\/api\/taches$/, (_, body) => {
    const titre = clean(body.titre, 200);
    if (!titre) throw new HttpError(400, 'Le titre est obligatoire');
    if (!isDate(body.echeance)) throw new HttpError(400, 'Échéance invalide (AAAA-MM-JJ)');
    const client_id = clean(body.client_id, 20);
    if (client_id && !db.clients.some((c) => c.id === client_id)) throw new HttpError(400, 'Client inconnu');
    const max = db.taches.reduce((m, t) => Math.max(m, parseInt(t.id.replace(/\D/g, ''), 10) || 0), 0);
    const t = { id: 'T' + String(max + 1).padStart(3, '0'), titre, echeance: body.echeance, statut: 'a_faire', client_id };
    db.taches.push(t);
    save(db);
    return t;
  }],

  ['PATCH', /^\/api\/taches\/([\w-]+)$/, ([id], body) => {
    const t = db.taches.find((x) => x.id === id);
    if (!t) throw new HttpError(404, 'Tâche introuvable');
    if (!['a_faire', 'fait'].includes(body.statut)) throw new HttpError(400, 'Statut invalide');
    t.statut = body.statut;
    save(db);
    return t;
  }],

  ['GET', /^\/api\/export\/(clients|factures|leads|taches)\.csv$/, ([t]) => ({ __csv: toCSV(db[t], HEADERS[t]), name: t })],
];

// ---------- Serveur HTTP ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 1e6) { reject(new HttpError(413, 'Requête trop volumineuse')); req.destroy(); } });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new HttpError(400, 'JSON invalide')); } });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname.startsWith('/api/')) {
      const route = routes.find(([m, re]) => m === req.method && re.test(url.pathname));
      if (!route) throw new HttpError(404, 'Route inconnue');
      const body = ['POST', 'PATCH'].includes(req.method) ? await readBody(req) : {};
      const out = route[2](url.pathname.match(route[1]).slice(1), body || {});
      if (out && out.__csv) {
        res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${out.name}.csv"` });
        return res.end('\uFEFF' + out.__csv);
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify(out));
    }
    let file = path.normalize(path.join(PUBLIC_DIR, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname)));
    if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(PUBLIC_DIR, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    const status = e.status || 500;
    if (status === 500) console.error(e);
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: e.message || 'Erreur serveur' }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Business OS prêt : http://localhost:${PORT}  (date de référence : ${REF_DATE})`);
  console.log(`Données : ${path.relative(ROOT, DB_FILE)}  —  Ctrl+C pour arrêter`);
});
