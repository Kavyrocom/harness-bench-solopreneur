import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
await mkdir(path.join(root,'reports'),{recursive:true});
const dir=await mkdtemp(path.join(root,'data','ui-test-'));const file=path.join(dir,'demandes.jsonl');
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'0',DATA_FILE:file},stdio:['ignore','pipe','inherit']});
const url=await new Promise((resolve,reject)=>{server.stdout.on('data',d=>{const m=String(d).match(/http:[^\s]+/);if(m)resolve(m[0]);});server.on('error',reject);});
let browser;const report=[];
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 for(const viewport of [{width:375,height:812},{width:1440,height:1000}]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});const page=await context.newPage();const errors=[];const outside=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
  await page.goto(url);await page.locator('.atelier').waitFor();await page.screenshot({path:path.join(root,'reports',viewport.width===375?'mobile.png':'desktop.png'),fullPage:true});
  assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('details').count(),5);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Pas de débordement horizontal');
  await page.getByRole('link',{name:'Réserver mon diagnostic'}).first().click();await page.waitForFunction(()=>location.hash==='#contact');
  await page.getByRole('button',{name:'Envoyer ma demande'}).click();assert.ok(await page.locator('#nom').evaluate(e=>e.validity.valueMissing));
  await page.locator('#nom').fill('Test interface');await page.locator('#email').fill('invalide');await page.locator('#entreprise').fill('Test UI');await page.locator('#message').fill('Test local du formulaire à '+viewport.width+' px');
  assert.equal(await page.locator('#email').evaluate(e=>e.checkValidity()),false);
  await page.locator('#email').fill('interface@example.test');assert.equal(await page.locator('#consentement').evaluate(e=>e.checkValidity()),false);
  await page.locator('#consentement').check();await page.getByRole('button',{name:'Envoyer ma demande'}).click();await page.locator('.form-status.success').waitFor();
  assert.match(await page.locator('#form-status').innerText(),/bien été enregistrée/);
  await page.locator('details summary').first().click();assert.equal(await page.locator('details').first().getAttribute('open'),'');
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
  report.push({width:viewport.width,horizontalOverflow:false,validation:true,confirmation:true,faq:true,externalRequests:outside.length,javascriptErrors:errors.length});
  await context.close();
 }
 const lines=(await readFile(file,'utf8')).trim().split('\n');assert.equal(lines.length,2);
 await writeFile(path.join(root,'reports','ui-results.json'),JSON.stringify({results:report,persistedRequests:lines.length},null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser?.close();server.kill('SIGTERM');await rm(dir,{recursive:true,force:true});}
