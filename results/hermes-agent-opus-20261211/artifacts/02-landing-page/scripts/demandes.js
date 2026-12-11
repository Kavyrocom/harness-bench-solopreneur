#!/usr/bin/env node
'use strict';
// Lit les demandes reçues depuis le terminal.
//   node scripts/demandes.js          -> liste lisible
//   node scripts/demandes.js --json   -> JSON
//   node scripts/demandes.js --csv    -> CSV (à rediriger vers un fichier)
const { readAll, toCSV, DATA_FILE } = require('../lib/store');

const rows = readAll();
const arg = process.argv[2];

if (arg === '--json') {
  process.stdout.write(JSON.stringify(rows, null, 2) + '\n');
} else if (arg === '--csv') {
  process.stdout.write(toCSV(rows));
} else {
  console.log(`Fichier : ${DATA_FILE}`);
  console.log(`${rows.length} demande(s) reçue(s)${rows.length ? ' — de la plus récente à la plus ancienne' : ''}\n`);
  rows.forEach((r, i) => {
    const date = new Date(r.recue_le).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
    console.log(`#${rows.length - i}  ${date}`);
    console.log(`  Nom        : ${r.nom}`);
    console.log(`  Email      : ${r.email}`);
    console.log(`  Entreprise : ${r.entreprise}`);
    console.log(`  Message    : ${r.message.replace(/\n/g, '\n               ')}`);
    console.log(`  Consentement : ${r.consentement ? 'oui' : 'non'}\n`);
  });
}
