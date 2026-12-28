// node cues.mjs <film>: the exact times the film's own code moves things, for the sound mix (writes audio/<film>.cues.json)
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const here=import.meta.dirname,{chromium}=createRequire(here+'/../portfolio/package.json')('@playwright/test'),dir=path.join(here,process.argv[2]);
const srv=http.createServer((q,r)=>{const f=path.join(dir,q.url.split('?')[0]);if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));const b=await chromium.launch({channel:'chrome'}),p=await b.newPage();
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.waitForFunction(()=>!!window.CUES);
fs.writeFileSync(`${here}/audio/${process.argv[2]}.cues.json`,JSON.stringify(await p.evaluate(()=>window.CUES),(k,v)=>typeof v==='number'?+v.toFixed(3):v)+'\n');await b.close();srv.close();
