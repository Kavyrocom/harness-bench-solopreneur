import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import {spawn} from 'node:child_process';
import {writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
await mkdir(path.join(root,'reports'),{recursive:true});
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
const url=await new Promise((resolve,reject)=>{server.stdout.on('data',d=>{const m=String(d).match(/http:[^\s]+/);if(m)resolve(m[0]);});server.on('error',reject);});
let chrome;
try{
 chrome=await launch({chromePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',chromeFlags:['--headless','--disable-gpu','--no-first-run']});
 const result=await lighthouse(url,{port:chrome.port,output:['html','json'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']});
 await writeFile(path.join(root,'reports','lighthouse-mobile.html'),result.report[0]);await writeFile(path.join(root,'reports','lighthouse-mobile.json'),result.report[1]);
 const scores=Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)]));
 await writeFile(path.join(root,'reports','lighthouse-scores.json'),JSON.stringify({date:new Date().toISOString(),mode:'mobile',scores},null,2));console.log(JSON.stringify(scores,null,2));
 if(Object.values(scores).some(x=>x<90)){console.log('Audits à corriger :',Object.values(result.lhr.audits).filter(a=>a.score!==null&&a.score<1&&a.details?.type!=='opportunity').map(a=>({id:a.id,title:a.title,score:a.score,description:a.description})));process.exitCode=1;}
}finally{if(chrome)await chrome.kill();server.kill('SIGTERM');}
