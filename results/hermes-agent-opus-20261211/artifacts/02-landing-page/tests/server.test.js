'use strict';
// Tests de bout en bout du serveur (node --test). Utilise un fichier de données temporaire.
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lp-test-'));
process.env.DATA_FILE = path.join(tmp, 'demandes.jsonl');
const server = require('../server');
let base;

before(() => new Promise((r) => server.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${server.address().port}`; r(); })));
after(() => { server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

const post = (body, type = 'application/json') => fetch(base + '/api/contact', {
  method: 'POST', headers: { 'Content-Type': type, Accept: type === 'application/json' ? 'application/json' : 'text/html' },
  body: type === 'application/json' ? JSON.stringify(body) : new URLSearchParams(body).toString()
});
const ok = { nom: 'Test Dupont', email: 'test@exemple.fr', entreprise: 'Menuiserie Test', message: 'Bonjour', consentement: true };

test('la page contient les éléments SEO de base', async () => {
  const html = await (await fetch(base + '/')).text();
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.match(html, /<meta name="description"/);
  assert.strictEqual((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /property="og:image" content="http:\/\/localhost:\d+\/img\/og-image\.jpg"/);
  assert.ok(!html.includes('{{SITE_URL}}'));
  assert.match(html, /Site de démonstration, entreprise fictive\./);
  for (const img of html.match(/<img [^>]+>/g)) assert.match(img, /alt="[^"]+"/);
});

test('refuse un email invalide', async () => {
  const r = await post({ ...ok, email: 'pas-un-email' });
  assert.strictEqual(r.status, 422);
  assert.ok((await r.json()).errors.email);
});

test('refuse sans consentement', async () => {
  const r = await post({ ...ok, consentement: false });
  assert.strictEqual(r.status, 422);
  assert.ok((await r.json()).errors.consentement);
});

test('refuse des champs vides', async () => {
  const r = await post({ consentement: true });
  const j = await r.json();
  assert.deepStrictEqual(Object.keys(j.errors).sort(), ['email', 'entreprise', 'message', 'nom']);
});

test('enregistre une demande valide (JSON) puis la liste', async () => {
  const r = await post(ok);
  assert.strictEqual(r.status, 201);
  const rows = JSON.parse(fs.readFileSync(process.env.DATA_FILE, 'utf8').trim().split('\n').pop());
  assert.strictEqual(rows.email, 'test@exemple.fr');
  const admin = await (await fetch(base + '/demandes')).text();
  assert.match(admin, /Menuiserie Test/);
});

test('fonctionne aussi sans JavaScript (formulaire classique)', async () => {
  const r = await post({ nom: 'Sans JS', email: 'sansjs@exemple.fr', entreprise: 'Gîte', message: 'Salut', consentement: 'oui' }, 'application/x-www-form-urlencoded');
  assert.strictEqual(r.status, 201);
  assert.match(await r.text(), /ta demande est bien envoyée/);
});

test('échappe le HTML dans la page des demandes', async () => {
  await post({ ...ok, nom: '<script>alert(1)</script>' });
  const admin = await (await fetch(base + '/demandes')).text();
  assert.ok(!admin.includes('<script>alert(1)</script>'));
});

test('pot de miel : pas d\'enregistrement', async () => {
  const before = fs.readFileSync(process.env.DATA_FILE, 'utf8').split('\n').length;
  await post({ ...ok, site: 'spam' });
  assert.strictEqual(fs.readFileSync(process.env.DATA_FILE, 'utf8').split('\n').length, before);
});

test('pas de traversée de répertoire', async () => {
  const r = await fetch(base + '/..%2fserver.js');
  assert.notStrictEqual(r.status, 200);
});
