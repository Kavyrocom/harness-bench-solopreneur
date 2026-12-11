#!/usr/bin/env node
'use strict';
// Serveur de la landing page « Diagnostic Automatisation » — Node.js seul, aucune dépendance.
//   PORT (8080), HOST (127.0.0.1), SITE_URL (http://localhost:PORT), ADMIN_PASSWORD (optionnel)
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { validate, save, readAll, toCSV, DATA_FILE } = require('./lib/store');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '127.0.0.1';
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_BODY = 20 * 1024;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.json': 'application/json; charset=utf-8'
};
const COMPRESSIBLE = /^(text\/|image\/svg|application\/(json|xml))/;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'"
};

const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Fichiers statiques (mis en cache en mémoire, compressés une fois) ----------
const cache = new Map();
function loadStatic(rel) {
  if (cache.has(rel)) return cache.get(rel);
  const file = path.join(PUBLIC_DIR, rel);
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return null;
  let stat;
  try { stat = fs.statSync(file); } catch { return null; }
  if (!stat.isFile()) return null;
  let body = fs.readFileSync(file);
  const ext = path.extname(file).toLowerCase();
  const type = TYPES[ext] || 'application/octet-stream';
  if (ext === '.html' || rel === 'robots.txt' || rel === 'sitemap.xml') {
    body = Buffer.from(body.toString('utf8').replace(/\{\{SITE_URL\}\}/g, SITE_URL));
  }
  const entry = {
    body, type,
    gzip: COMPRESSIBLE.test(type) ? zlib.gzipSync(body, { level: 9 }) : null,
    br: COMPRESSIBLE.test(type) ? zlib.brotliCompressSync(body) : null,
    etag: '"' + crypto.createHash('sha1').update(body).digest('base64url').slice(0, 20) + '"',
    cacheControl: ext === '.html' ? 'no-cache' : (ext === '.js' || ext === '.css' ? 'public, max-age=86400' : 'public, max-age=2592000, immutable')
  };
  cache.set(rel, entry);
  return entry;
}

function sendStatic(req, res, entry) {
  const headers = { 'Content-Type': entry.type, 'Cache-Control': entry.cacheControl, ETag: entry.etag, Vary: 'Accept-Encoding', ...SECURITY_HEADERS };
  if (req.headers['if-none-match'] === entry.etag) { res.writeHead(304, headers); return res.end(); }
  const ae = String(req.headers['accept-encoding'] || '');
  let body = entry.body;
  if (entry.br && /\bbr\b/.test(ae)) { body = entry.br; headers['Content-Encoding'] = 'br'; }
  else if (entry.gzip && /\bgzip\b/.test(ae)) { body = entry.gzip; headers['Content-Encoding'] = 'gzip'; }
  headers['Content-Length'] = body.length;
  res.writeHead(200, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

function send(res, status, type, body, extra = {}) {
  const buf = Buffer.from(body);
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': buf.length, 'Cache-Control': 'no-store', ...SECURITY_HEADERS, ...extra });
  res.end(buf);
}

// ---------- Anti-abus simple : 10 envois / 10 min / IP ----------
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 10;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function page(title, inner) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)}</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>body{font-family:system-ui,sans-serif;color:#14213D;background:#f4f4f4;margin:0;padding:24px;line-height:1.5}main{max-width:1100px;margin:0 auto}a{color:#14213D}.box{background:#fff;border-radius:12px;padding:24px;border-top:5px solid #FCA311}h1{font-family:Georgia,serif}table{width:100%;border-collapse:collapse;background:#fff}th,td{text-align:left;vertical-align:top;padding:10px;border-bottom:1px solid #E5E5E5}th{background:#14213D;color:#fff}td.msg{white-space:pre-wrap;max-width:420px}.btn{display:inline-block;background:#FCA311;color:#14213D;font-weight:700;padding:10px 18px;border-radius:999px;text-decoration:none}@media(max-width:700px){table,thead,tbody,tr,th,td{display:block}thead{display:none}tr{margin-bottom:12px;border-radius:10px;overflow:hidden}td{border:0}td::before{content:attr(data-l);display:block;font-weight:700;font-size:.8rem;text-transform:uppercase;color:#3d4a66}}</style></head><body><main>${inner}</main></body></html>`;
}

// ---------- Accès à la page d'administration ----------
function isLoopback(req) {
  const ip = req.socket.remoteAddress || '';
  return (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') && !req.headers['x-forwarded-for'];
}
function adminAllowed(req) {
  if (ADMIN_PASSWORD) {
    const m = /^Basic (.+)$/.exec(req.headers.authorization || '');
    if (!m) return false;
    const pass = Buffer.from(m[1], 'base64').toString('utf8').split(':').slice(1).join(':');
    const a = crypto.createHash('sha256').update(pass).digest();
    const b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
    return crypto.timingSafeEqual(a, b);
  }
  return isLoopback(req); // sans mot de passe : uniquement depuis la machine elle-même
}

async function handleContact(req, res) {
  const wantsJson = /json/.test(req.headers['content-type'] || '') || /json/.test(req.headers.accept || '');
  const reply = (status, obj, html) => wantsJson
    ? send(res, status, 'application/json; charset=utf-8', JSON.stringify(obj))
    : send(res, status, 'text/html; charset=utf-8', page(obj.ok ? 'Demande envoyée' : 'Erreur', html));

  if (rateLimited(req.socket.remoteAddress)) {
    return reply(429, { ok: false, error: 'Trop de demandes envoyées. Réessaie dans quelques minutes.' },
      '<div class="box"><h1>Trop de demandes</h1><p>Réessaie dans quelques minutes.</p><p><a href="/#contact">Retour</a></p></div>');
  }
  let raw;
  try { raw = await readBody(req); } catch (e) {
    return reply(413, { ok: false, error: 'Message trop long.' }, '<div class="box"><h1>Message trop long</h1><p><a href="/#contact">Retour</a></p></div>');
  }
  let input = {};
  try {
    input = /json/.test(req.headers['content-type'] || '') ? JSON.parse(raw || '{}') : Object.fromEntries(new URLSearchParams(raw));
  } catch {
    return reply(400, { ok: false, error: 'Requête invalide.' }, '<div class="box"><h1>Requête invalide</h1><p><a href="/#contact">Retour</a></p></div>');
  }
  if (input && typeof input === 'object' && input.site) {
    // Pot de miel rempli : robot probable. On répond « OK » sans enregistrer.
    return reply(200, { ok: true }, '<div class="box"><h1>Merci !</h1><p><a href="/">Retour au site</a></p></div>');
  }
  const { data, errors, valid } = validate(input || {});
  if (!valid) {
    const list = Object.values(errors).map((e) => `<li>${escapeHtml(e)}</li>`).join('');
    return reply(422, { ok: false, error: 'Certains champs sont à corriger.', errors },
      `<div class="box"><h1>Certains champs sont à corriger</h1><ul>${list}</ul><p><a class="btn" href="/#contact">Revenir au formulaire</a></p></div>`);
  }
  const rec = save(data);
  console.log(`[demande] ${rec.recue_le} — ${rec.nom} <${rec.email}> (${rec.entreprise})`);
  return reply(201, { ok: true, id: rec.id },
    `<div class="box"><h1>Merci ${escapeHtml(rec.nom)}, ta demande est bien envoyée !</h1><p>Je te réponds à ${escapeHtml(rec.email)} pour fixer ton rendez-vous.</p><p><a class="btn" href="/">Retour au site</a></p></div>`);
}

function handleAdmin(req, res, format) {
  if (!adminAllowed(req)) {
    if (ADMIN_PASSWORD) return send(res, 401, 'text/plain; charset=utf-8', 'Authentification requise.', { 'WWW-Authenticate': 'Basic realm="Demandes", charset="UTF-8"' });
    return send(res, 403, 'text/plain; charset=utf-8', 'Accès réservé : ouvre cette page depuis la machine qui héberge le site, ou définis ADMIN_PASSWORD.');
  }
  const rows = readAll();
  if (format === 'csv') return send(res, 200, 'text/csv; charset=utf-8', toCSV(rows), { 'Content-Disposition': 'attachment; filename="demandes.csv"' });
  if (format === 'json') return send(res, 200, 'application/json; charset=utf-8', JSON.stringify(rows, null, 2));
  const fmt = (iso) => new Date(iso).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
  const body = rows.length
    ? `<table><thead><tr><th>Reçue le</th><th>Nom</th><th>Email</th><th>Entreprise</th><th>Message</th><th>Consentement</th></tr></thead><tbody>${rows.map((r) =>
      `<tr><td data-l="Reçue le">${escapeHtml(fmt(r.recue_le))}</td><td data-l="Nom">${escapeHtml(r.nom)}</td><td data-l="Email"><a href="mailto:${escapeHtml(r.email)}">${escapeHtml(r.email)}</a></td><td data-l="Entreprise">${escapeHtml(r.entreprise)}</td><td data-l="Message" class="msg">${escapeHtml(r.message)}</td><td data-l="Consentement">${r.consentement ? 'Oui' : 'Non'}</td></tr>`).join('')}</tbody></table>`
    : '<div class="box"><p>Aucune demande pour le moment.</p></div>';
  send(res, 200, 'text/html; charset=utf-8', page('Demandes reçues', `<h1>Demandes reçues (${rows.length})</h1><p><a class="btn" href="/demandes.csv">Exporter en CSV</a> &nbsp; <a href="/">Voir le site</a></p><p><small>Fichier : ${escapeHtml(DATA_FILE)}</small></p>${body}`));
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const p = decodeURIComponent(url.pathname);
    if (p === '/api/contact') {
      if (req.method !== 'POST') return send(res, 405, 'text/plain; charset=utf-8', 'Méthode non autorisée', { Allow: 'POST' });
      return await handleContact(req, res);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'text/plain; charset=utf-8', 'Méthode non autorisée');
    if (p === '/demandes' || p === '/demandes/') return handleAdmin(req, res, 'html');
    if (p === '/demandes.csv') return handleAdmin(req, res, 'csv');
    if (p === '/demandes.json') return handleAdmin(req, res, 'json');
    const rel = p === '/' ? 'index.html' : p.replace(/^\/+/, '');
    if (rel.includes('..') || rel.includes('\0')) return send(res, 400, 'text/plain; charset=utf-8', 'Requête invalide');
    const entry = loadStatic(rel);
    if (entry) return sendStatic(req, res, entry);
    send(res, 404, 'text/html; charset=utf-8', page('Page introuvable', '<div class="box"><h1>Page introuvable</h1><p><a class="btn" href="/">Retour à l\'accueil</a></p></div>'));
  } catch (err) {
    console.error(err);
    if (!res.headersSent) send(res, 500, 'text/plain; charset=utf-8', 'Erreur interne');
  }
});

if (require.main === module) {
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n  Le port ${PORT} est déjà utilisé. Relance avec un autre port, par exemple :\n  PORT=8081 npm start\n`);
      process.exit(1);
    }
    throw err;
  });
  server.listen(PORT, HOST, () => {
    console.log(`\n  Landing page : http://localhost:${PORT}`);
    console.log(`  Demandes reçues : http://localhost:${PORT}/demandes  (ou : npm run demandes)`);
    console.log(`  Stockage : ${DATA_FILE}\n`);
  });
}
module.exports = server;
