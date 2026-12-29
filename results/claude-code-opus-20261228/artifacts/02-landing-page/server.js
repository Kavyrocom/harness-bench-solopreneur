#!/usr/bin/env node
// Landing page « Diagnostic Automatisation » (Atelier Lumen)
// Serveur local sans dépendance : node server.js
// Lire les demandes reçues : node server.js --list   (ou la page /demandes)
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const DATA_FILE = path.join(DATA_DIR, 'demandes.jsonl');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.svg', '.txt', '.xml']);

// ---------- Stockage des demandes ----------
function lireDemandes() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return fs.readFileSync(DATA_FILE, 'utf8')
    .split('\n').filter(Boolean)
    .map((l) => { try { return JSON.parse(l); } catch { return null; } })
    .filter(Boolean);
}
function enregistrer(demande) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.appendFileSync(DATA_FILE, JSON.stringify(demande) + '\n', 'utf8');
}

// ---------- Validation (identique côté navigateur) ----------
const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function valider(b) {
  const s = (v) => (typeof v === 'string' ? v.trim() : '');
  const d = {
    nom: s(b.nom), email: s(b.email), entreprise: s(b.entreprise), message: s(b.message),
    consentement: b.consentement === true || b.consentement === 'oui' || b.consentement === 'on' || b.consentement === 'true',
  };
  const e = {};
  if (d.nom.length < 2) e.nom = 'Indique ton nom (2 caractères minimum).';
  else if (d.nom.length > 100) e.nom = 'Nom trop long (100 caractères maximum).';
  if (!d.email) e.email = 'Indique ton email.';
  else if (!RE_EMAIL.test(d.email) || d.email.length > 200) e.email = 'Cet email ne semble pas valide (ex. : prenom@entreprise.fr).';
  if (!d.entreprise) e.entreprise = "Indique le nom de ton entreprise.";
  else if (d.entreprise.length > 150) e.entreprise = 'Nom trop long (150 caractères maximum).';
  if (d.message.length < 10) e.message = 'Écris quelques mots sur ta situation (10 caractères minimum).';
  else if (d.message.length > 3000) e.message = 'Message trop long (3000 caractères maximum).';
  if (!d.consentement) e.consentement = 'Coche cette case pour que je puisse te répondre.';
  return { donnees: d, erreurs: e };
}

// ---------- Utilitaires HTTP ----------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SECURITE = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
};

function envoyer(req, res, status, type, corps, extra = {}) {
  let buf = Buffer.isBuffer(corps) ? corps : Buffer.from(corps);
  const headers = { 'Content-Type': type, ...SECURITE, ...extra };
  const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || '') && /text|json|svg|xml|javascript/.test(type) && buf.length > 1024;
  if (gz) { buf = zlib.gzipSync(buf); headers['Content-Encoding'] = 'gzip'; headers['Vary'] = 'Accept-Encoding'; }
  headers['Content-Length'] = buf.length;
  res.writeHead(status, headers);
  res.end(req.method === 'HEAD' ? undefined : buf);
}

function pageSimple(titre, contenu) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(titre)} | Atelier Lumen</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;margin:0;background:#E5E5E5;color:#1d2433;line-height:1.55}main{width:min(1000px,100% - 2rem);margin:2rem auto;background:#fff;border-radius:14px;padding:clamp(1.2rem,4vw,2.2rem)}h1{color:#14213D;margin-top:0}a{color:#14213D;font-weight:700}.btn{display:inline-block;background:#FCA311;color:#14213D;padding:.8rem 1.3rem;border-radius:999px;text-decoration:none}article{border:1px solid #d6d6d6;border-left:5px solid #FCA311;border-radius:10px;padding:1rem 1.2rem;margin:1rem 0}article h2{font-size:1.1rem;margin:0 0 .3rem;color:#14213D}.meta{color:#4a5266;font-size:.92rem;margin:0 0 .6rem}.msg{white-space:pre-wrap;margin:0}ul.e{color:#b42318}footer{text-align:center;font-size:.9rem;color:#4a5266;padding-bottom:2rem}</style></head><body><main>${contenu}</main><footer>Site de démonstration, entreprise fictive.</footer></body></html>`;
}

function lireCorps(req, limite = 64 * 1024) {
  return new Promise((ok, ko) => {
    let taille = 0; const morceaux = [];
    req.on('data', (c) => {
      taille += c.length;
      if (taille > limite) { ko(Object.assign(new Error('trop gros'), { status: 413 })); req.destroy(); return; }
      morceaux.push(c);
    });
    req.on('end', () => ok(Buffer.concat(morceaux).toString('utf8')));
    req.on('error', ko);
  });
}

const estLocal = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

// ---------- Routes ----------
async function apiContact(req, res) {
  const ct = req.headers['content-type'] || '';
  const veutJson = ct.includes('application/json') || (req.headers.accept || '').includes('application/json');
  let corps;
  try {
    const brut = await lireCorps(req);
    corps = ct.includes('application/json') ? JSON.parse(brut || '{}') : Object.fromEntries(new URLSearchParams(brut));
  } catch (err) {
    const status = err.status || 400;
    return veutJson
      ? envoyer(req, res, status, 'application/json; charset=utf-8', JSON.stringify({ message: 'Requête invalide.' }))
      : envoyer(req, res, status, 'text/html; charset=utf-8', pageSimple('Erreur', '<h1>Requête invalide</h1><p><a href="/#contact">Revenir au formulaire</a></p>'));
  }

  // Pot de miel anti-robots : on fait semblant d'accepter sans enregistrer.
  if (corps.site) {
    return veutJson
      ? envoyer(req, res, 200, 'application/json; charset=utf-8', JSON.stringify({ ok: true }))
      : envoyer(req, res, 200, 'text/html; charset=utf-8', pageSimple('Merci', '<h1>Merci, ta demande est bien envoyée.</h1>'));
  }

  const { donnees, erreurs } = valider(corps);
  if (Object.keys(erreurs).length) {
    if (veutJson) return envoyer(req, res, 422, 'application/json; charset=utf-8', JSON.stringify({ message: 'Certains champs sont à corriger.', erreurs }));
    const liste = Object.values(erreurs).map((m) => `<li>${esc(m)}</li>`).join('');
    return envoyer(req, res, 422, 'text/html; charset=utf-8', pageSimple('Champs à corriger', `<h1>Certains champs sont à corriger</h1><ul class="e">${liste}</ul><p><a href="/#contact">Revenir au formulaire</a></p>`));
  }

  const demande = { id: crypto.randomUUID(), recueLe: new Date().toISOString(), ...donnees };
  try { enregistrer(demande); } catch (err) {
    console.error('Erreur d\'enregistrement :', err);
    return veutJson
      ? envoyer(req, res, 500, 'application/json; charset=utf-8', JSON.stringify({ message: "La demande n'a pas pu être enregistrée. Réessaie." }))
      : envoyer(req, res, 500, 'text/html; charset=utf-8', pageSimple('Erreur', "<h1>La demande n'a pas pu être enregistrée</h1>"));
  }
  console.log(`Nouvelle demande : ${demande.nom} <${demande.email}> (${demande.entreprise})`);
  if (veutJson) return envoyer(req, res, 201, 'application/json; charset=utf-8', JSON.stringify({ ok: true, id: demande.id }));
  return envoyer(req, res, 201, 'text/html; charset=utf-8', pageSimple('Demande envoyée',
    `<h1>Merci, ta demande est bien envoyée.</h1><p>Camille te recontacte à l'adresse indiquée pour caler ton diagnostic.</p><p><a class="btn" href="/">Revenir à la page</a></p>`));
}

function pageDemandes(req, res) {
  if (!estLocal(req)) return envoyer(req, res, 403, 'text/plain; charset=utf-8', 'Accès réservé à la machine locale.');
  const d = lireDemandes().reverse();
  const items = d.map((x) => `<article><h2>${esc(x.nom)} · ${esc(x.entreprise)}</h2><p class="meta">${esc(new Date(x.recueLe).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }))} · <a href="mailto:${esc(x.email)}">${esc(x.email)}</a> · consentement : ${x.consentement ? 'oui' : 'non'}</p><p class="msg">${esc(x.message)}</p></article>`).join('');
  envoyer(req, res, 200, 'text/html; charset=utf-8', pageSimple('Demandes reçues',
    `<h1>Demandes reçues (${d.length})</h1><p class="meta">Fichier : data/demandes.jsonl · <a href="/demandes.json">export JSON</a> · <a href="/">voir la page</a></p>${items || '<p>Aucune demande pour le moment.</p>'}`),
    { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
}

let indexCache = null;
function fichierStatique(req, res, urlPath) {
  let rel = decodeURIComponent(urlPath);
  if (rel === '/' || rel === '/index.html') {
    if (!indexCache || process.env.NODE_ENV !== 'production') {
      indexCache = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8').replaceAll('{{SITE_URL}}', SITE_URL);
    }
    return envoyer(req, res, 200, TYPES['.html'], indexCache, { 'Cache-Control': 'no-cache' });
  }
  const abs = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!abs.startsWith(PUBLIC_DIR + path.sep)) return envoyer(req, res, 403, 'text/plain; charset=utf-8', 'Interdit');
  fs.readFile(abs, (err, buf) => {
    if (err) return envoyer(req, res, 404, 'text/html; charset=utf-8', pageSimple('Page introuvable', '<h1>Page introuvable</h1><p><a href="/">Revenir à l\'accueil</a></p>'));
    const ext = path.extname(abs).toLowerCase();
    let corps = buf;
    if (ext === '.txt' || ext === '.xml') corps = buf.toString('utf8').replaceAll('{{SITE_URL}}', SITE_URL);
    const cache = /\/img\/|favicon/.test(rel) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600';
    envoyer(req, res, 200, TYPES[ext] || 'application/octet-stream', corps, { 'Cache-Control': cache });
  });
}

const serveur = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/api/contact') {
      if (req.method !== 'POST') return envoyer(req, res, 405, 'text/plain; charset=utf-8', 'Méthode non autorisée', { Allow: 'POST' });
      return await apiContact(req, res);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return envoyer(req, res, 405, 'text/plain; charset=utf-8', 'Méthode non autorisée');
    if (url.pathname === '/demandes') return pageDemandes(req, res);
    if (url.pathname === '/demandes.json') {
      if (!estLocal(req)) return envoyer(req, res, 403, 'text/plain; charset=utf-8', 'Accès réservé à la machine locale.');
      return envoyer(req, res, 200, 'application/json; charset=utf-8', JSON.stringify(lireDemandes(), null, 2), { 'Cache-Control': 'no-store' });
    }
    return fichierStatique(req, res, url.pathname);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) envoyer(req, res, 500, 'text/plain; charset=utf-8', 'Erreur serveur');
  }
});

// ---------- Ligne de commande ----------
if (process.argv.includes('--list')) {
  const d = lireDemandes();
  if (!d.length) { console.log('Aucune demande reçue pour le moment (data/demandes.jsonl).'); process.exit(0); }
  console.log(`${d.length} demande(s) reçue(s) :\n`);
  d.forEach((x, i) => {
    console.log(`#${i + 1}  ${new Date(x.recueLe).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`);
    console.log(`    Nom        : ${x.nom}`);
    console.log(`    Email      : ${x.email}`);
    console.log(`    Entreprise : ${x.entreprise}`);
    console.log(`    Consentement : ${x.consentement ? 'oui' : 'non'}`);
    console.log(`    Message    : ${x.message.replace(/\n/g, '\n                 ')}\n`);
  });
  process.exit(0);
}

serveur.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`Le port ${PORT} est déjà utilisé. Lance avec un autre port : PORT=3001 npm start`);
  else console.error(err);
  process.exit(1);
});
serveur.listen(PORT, HOST, () => {
  console.log(`\nLanding page prête : http://localhost:${PORT}`);
  console.log(`Demandes reçues   : http://localhost:${PORT}/demandes  (ou : npm run demandes)\n`);
});
