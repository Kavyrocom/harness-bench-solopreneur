import http from 'node:http';
import {readFile, mkdir, appendFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url));
const publicDir=path.join(root,'public');
const dataFile=process.env.DATA_FILE || path.join(root,'data','demandes.jsonl');
const port=Number(process.env.PORT || 3000);
const host=process.env.HOST || '127.0.0.1';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.txt':'text/plain; charset=utf-8'};
function reply(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
 try {
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/contact'){
   if(req.method!=='POST'){res.setHeader('Allow','POST');return reply(res,405,{error:'Méthode non autorisée.'});}
   if(req.headers.origin && req.headers.origin!== 'http://'+req.headers.host && req.headers.origin!== 'https://'+req.headers.host)return reply(res,403,{error:'Origine non autorisée.'});
   if(!req.headers['content-type']?.startsWith('application/json'))return reply(res,415,{error:'Format JSON requis.'});
   let body=''; for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>16000)return reply(res,413,{error:'Message trop volumineux.'});}
   let input;try{input=JSON.parse(body);}catch{return reply(res,400,{error:'Données invalides.'});}
   if(!input || typeof input!=='object' || Array.isArray(input))return reply(res,400,{error:'Données invalides.'});
   const fields={}; const errors={};
   for(const [key,label,max] of [['nom','Ton nom',120],['email','Ton email',254],['entreprise','Ton entreprise',160],['message','Ton message',5000]]){
    const value=typeof input[key]==='string'?input[key].trim():'';fields[key]=value;
    if(!value)errors[key]=label+' est obligatoire.';else if(value.length>max)errors[key]='Ce champ est trop long.';
   }
   if(fields.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))errors.email='Indique une adresse email valide.';
   if(input.consentement!==true)errors.consentement='Ton consentement est nécessaire pour envoyer la demande.';
   if(Object.keys(errors).length)return reply(res,422,{error:'Vérifie les champs du formulaire.',errors});
   const record={id:randomUUID(),date:new Date().toISOString(),...fields,consentement:true};
   await mkdir(path.dirname(dataFile),{recursive:true,mode:0o700});
   await appendFile(dataFile,JSON.stringify(record)+'\n',{mode:0o600});
   return reply(res,201,{message:'Ta demande a bien été enregistrée.',id:record.id});
  }
  if(!['GET','HEAD'].includes(req.method))return reply(res,405,{error:'Méthode non autorisée.'});
  const pathname=decodeURIComponent(url.pathname);
  const file=path.resolve(publicDir,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(publicDir+path.sep))return reply(res,404,{error:'Page introuvable.'});
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:bytes);
 } catch(error){if(['ENOENT','EISDIR','ENOTDIR'].includes(error.code)||error instanceof URIError)return reply(res,404,{error:'Page introuvable.'});console.error('Erreur serveur :',error.message);reply(res,500,{error:'Enregistrement impossible. Réessaie dans un instant.'});}
});
server.listen(port,host,()=>console.log('Atelier Lumen : http://'+host+':'+server.address().port));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
