// Tests : npm test   (node:test intégré, aucune dépendance)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseCSV } from '../lib/csv.js';
import { caEncaisseMois, impayes, topClients } from '../public/metrics.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const REF = '2026-11-16';
const read = (t) => parseCSV(fs.readFileSync(path.join(ROOT, 'data', `${t}.csv`), 'utf8'));
const factures = read('factures'), clients = read('clients');

test('CSV : toutes les lignes sont importées', () => {
  assert.equal(factures.length, 101);
  assert.equal(clients.length, 24);
  assert.equal(read('leads').length, 20);
  assert.equal(read('taches').length, 15);
});

test('CA encaissé novembre 2026 (exclut F2025-118 payée en nov. 2025)', () => {
  const ca = caEncaisseMois(factures, REF);
  assert.equal(ca.cents, 394000);
  assert.deepEqual(ca.factures.map((f) => f.numero).sort(), ['F2026-084', 'F2026-090', 'F2026-100']);
});

test('Impayés et retards au 16/11/2026', () => {
  const i = impayes(factures, REF);
  assert.equal(i.nombre, 20); assert.equal(i.cents, 2768500);
  assert.equal(i.retardNombre, 12); assert.equal(i.retardCents, 1972000);
  assert.ok(i.retard.some((f) => f.numero === 'F2026-088'), 'échéance 15/11 = en retard');
  assert.ok(!i.retard.some((f) => f.numero === 'F2026-096'));
});

test('Top 5 clients depuis le 01/01/2026, ex æquo conservés', () => {
  const top = topClients(factures, clients, REF, 5);
  assert.deepEqual(top.map((r) => [r.id, r.cents, r.rang]), [
    ['C022', 780000, 1], ['C015', 594500, 2], ['C019', 520000, 3], ['C006', 492000, 4], ['C020', 470000, 5], ['C009', 470000, 5],
  ]);
  assert.ok(top[4].exaequo && top[5].exaequo);
});

// ---------- Intégration : API + persistance après redémarrage ----------
function startServer(storeDir, port) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, STORE_DIR: storeDir, PORT: String(port) } });
    p.stdout.on('data', (d) => d.toString().includes('prêt') && resolve(p));
    p.stderr.on('data', (d) => process.stderr.write(d));
    p.on('exit', (c) => reject(new Error('serveur arrêté ' + c)));
  });
}
const stop = (p) => new Promise((r) => { p.removeAllListeners('exit'); p.on('exit', r); p.kill(); });

test('API : modifications persistées après redémarrage', async () => {
  const store = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'bos-'));
  const port = 3900 + Math.floor(Math.random() * 90);
  const url = (p) => `http://127.0.0.1:${port}${p}`;
  const call = async (m, p, b) => { const r = await fetch(url(p), { method: m, headers: { 'Content-Type': 'application/json' }, body: b && JSON.stringify(b) }); return { status: r.status, body: await r.json() }; };

  let srv = await startServer(store, port);
  try {
    assert.equal((await call('POST', '/api/factures/F2026-088/payer', { date_paiement: '2026-11-16' })).status, 200);
    assert.equal((await call('POST', '/api/factures/F2026-098/payer', { date_paiement: '2026-11-16' })).status, 409, 'annulée non payable');
    assert.equal((await call('POST', '/api/factures/F2026-089/payer', { date_paiement: '2026-13-40' })).status, 400);
    assert.equal((await call('PATCH', '/api/leads/L001', { etape: 'rdv' })).status, 200);
    assert.equal((await call('PATCH', '/api/leads/L001', { etape: 'nimporte' })).status, 400);
    assert.equal((await call('PATCH', '/api/clients/C004', { telephone: '07 00 00 00 00', notes: 'Note "test", ok' })).status, 200);
    assert.equal((await call('PATCH', '/api/clients/C004', { email: 'pas-un-email' })).status, 400);
    const t = await call('POST', '/api/taches', { titre: 'Tâche de test', echeance: '2026-11-20', client_id: 'C001' });
    assert.equal(t.body.id, 'T016');
    assert.equal((await call('PATCH', '/api/taches/T016', { statut: 'fait' })).status, 200);
  } finally { await stop(srv); }

  srv = await startServer(store, port);
  try {
    const s = (await call('GET', '/api/state')).body;
    assert.equal(s.refDate, REF);
    assert.equal(s.factures.find((f) => f.numero === 'F2026-088').statut, 'payee');
    assert.equal(s.leads.find((l) => l.id === 'L001').etape, 'rdv');
    assert.equal(s.clients.find((c) => c.id === 'C004').telephone, '07 00 00 00 00');
    assert.equal(s.taches.find((x) => x.id === 'T016').statut, 'fait');
    assert.equal(caEncaisseMois(s.factures, REF).cents, 394000 + 240000, 'le CA du mois intègre le paiement');
    const i = impayes(s.factures, REF);
    assert.equal(i.nombre, 19); assert.equal(i.retardNombre, 11);
  } finally { await stop(srv); fs.rmSync(store, { recursive: true, force: true }); }
});
