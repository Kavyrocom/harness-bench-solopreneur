'use strict';
// Stockage local des demandes : un fichier JSON Lines (une demande par ligne).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'demandes.jsonl');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITS = { nom: 100, email: 200, entreprise: 150, message: 3000 };

function clean(v) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : '';
}

function validate(input) {
  const d = {
    nom: clean(input.nom),
    email: clean(input.email).toLowerCase(),
    entreprise: clean(input.entreprise),
    message: clean(input.message),
    consentement: input.consentement === true || input.consentement === 'oui' || input.consentement === 'on' || input.consentement === 'true'
  };
  const errors = {};
  if (!d.nom) errors.nom = 'Indique ton nom.';
  if (!d.email) errors.email = 'Indique ton adresse email.';
  else if (!EMAIL_RE.test(d.email)) errors.email = "Cette adresse email n'est pas valide.";
  if (!d.entreprise) errors.entreprise = 'Indique le nom de ton entreprise.';
  if (!d.message) errors.message = 'Écris quelques mots sur ton besoin.';
  if (!d.consentement) errors.consentement = 'Ton accord est nécessaire pour que je puisse te recontacter.';
  for (const [k, max] of Object.entries(LIMITS)) {
    if (d[k].length > max) errors[k] = `Ce champ est trop long (${max} caractères maximum).`;
  }
  return { data: d, errors, valid: Object.keys(errors).length === 0 };
}

function save(data) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const record = {
    id: crypto.randomUUID(),
    recue_le: new Date().toISOString(),
    nom: data.nom,
    email: data.email,
    entreprise: data.entreprise,
    message: data.message,
    consentement: true
  };
  fs.appendFileSync(DATA_FILE, JSON.stringify(record) + '\n', { encoding: 'utf8', mode: 0o600 });
  return record;
}

function readAll() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return fs.readFileSync(DATA_FILE, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => { try { return JSON.parse(l); } catch { return null; } })
    .filter(Boolean)
    .sort((a, b) => (a.recue_le < b.recue_le ? 1 : -1));
}

function toCSV(rows) {
  const cols = ['recue_le', 'nom', 'email', 'entreprise', 'message', 'consentement', 'id'];
  const esc = (v) => {
    let s = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // évite l'injection de formules dans Excel
    return '"' + s.replace(/"/g, '""') + '"';
  };
  return '\uFEFF' + [cols.join(';')].concat(rows.map((r) => cols.map((c) => esc(r[c])).join(';'))).join('\r\n') + '\r\n';
}

module.exports = { validate, save, readAll, toCSV, DATA_FILE };
