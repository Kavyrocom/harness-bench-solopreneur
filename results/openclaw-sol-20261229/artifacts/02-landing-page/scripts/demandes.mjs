import {readFile} from 'node:fs/promises';
const file=process.env.DATA_FILE || new URL('../data/demandes.jsonl',import.meta.url);
try {const text=await readFile(file,'utf8');const rows=text.trim().split('\n').filter(Boolean).map(JSON.parse);if(!rows.length)console.log('Aucune demande reçue.');for(const row of rows)console.log(JSON.stringify(row,null,2));}catch(e){if(e.code==='ENOENT')console.log('Aucune demande reçue.');else{console.error('Lecture impossible :',e.message);process.exitCode=1;}}
