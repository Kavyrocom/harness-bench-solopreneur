import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
async function start(file){const child=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'0',DATA_FILE:file},stdio:['ignore','pipe','inherit']});const url=await new Promise((resolve,reject)=>{child.stdout.on('data',d=>{const found=String(d).match(/http:[^\s]+/);if(found)resolve(found[0]);});child.on('error',reject);child.on('exit',code=>reject(new Error('Serveur arrêté : '+code)));});return {child,url};}
const valid={nom:'Test local',email:'test@example.test',entreprise:'Entreprise de test',message:'Demande de test automatisée',consentement:true};
test('Serveur, validation, confidentialité et persistance locale',async t=>{
 const dir=await mkdtemp(path.join(root,'data','test-'));const file=path.join(dir,'demandes.jsonl');let app=await start(file);
 const post=(body,headers={})=>fetch(app.url+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
 try{
 await t.test('La page et ses ressources sont servies',async()=>{const r=await fetch(app.url);assert.equal(r.status,200);const html=await r.text();assert.equal((html.match(/<h1[ >]/g)||[]).length,1);assert.equal((html.match(/<details>/g)||[]).length,5);assert.match(html,/Site de démonstration, entreprise fictive./);for(const asset of ['/style.css','/app.js','/assets/logo.svg','/assets/atelier.webp','/assets/camille.webp'])assert.equal((await fetch(app.url+asset)).status,200);});
 await t.test('Les fichiers privés ne sont pas exposés',async()=>{for(const p of ['/data/demandes.jsonl','/brief.md','/server.mjs','/package.json','/%2e%2e%2fserver.mjs'])assert.equal((await fetch(app.url+p)).status,404);});
 await t.test('Email invalide refusé côté serveur',async()=>{const r=await post({...valid,email:'pas-un-email'});assert.equal(r.status,422);assert.ok((await r.json()).errors.email);});
 await t.test('Consentement absent ou chaîne refusé',async()=>{for(const consentement of [false,'true',undefined]){const r=await post({...valid,consentement});assert.equal(r.status,422);assert.ok((await r.json()).errors.consentement);}});
 await t.test('Champs vides et trop longs refusés',async()=>{for(const key of ['nom','email','entreprise','message'])assert.equal((await post({...valid,[key]:'  '})).status,422);assert.equal((await post({...valid,message:'a'.repeat(5001)})).status,422);});
 await t.test('Origine externe et format incorrect refusés',async()=>{assert.equal((await post(valid,{Origin:'https://example.org'})).status,403);assert.equal((await fetch(app.url+'/api/contact',{method:'POST',body:'x'})).status,415);assert.equal((await fetch(app.url+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'})).status,400);assert.equal((await post(null)).status,400);assert.equal((await post({...valid,message:'a'.repeat(17000)})).status,413);assert.equal((await fetch(app.url+'/api/contact')).status,405);});
 await t.test('Enregistrement réel et lecture par commande',async()=>{const r=await post(valid);assert.equal(r.status,201);const result=await r.json();assert.ok(result.id);const stored=JSON.parse((await readFile(file,'utf8')).trim());assert.equal(stored.id,result.id);assert.equal(stored.email,valid.email);assert.equal(stored.consentement,true);const output=execFileSync(process.execPath,['scripts/demandes.mjs'],{cwd:root,env:{...process.env,DATA_FILE:file},encoding:'utf8'});assert.match(output,/test@example.test/);});
 await t.test('Les demandes survivent au redémarrage',async()=>{app.child.kill('SIGTERM');await new Promise(resolve=>app.child.once('exit',resolve));app=await start(file);assert.equal((await fetch(app.url)).status,200);assert.equal(JSON.parse((await readFile(file,'utf8')).trim()).entreprise,valid.entreprise);});
 }finally{app.child.kill('SIGTERM');await rm(dir,{recursive:true,force:true});}
});
