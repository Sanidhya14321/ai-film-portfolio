// node look.mjs <film> <t,t,...> <out.jpg> [columns]: quick contact sheet of a HyperFrames film, with any page errors. Uses the site's Playwright.
import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';
const here=import.meta.dirname,{chromium}=createRequire(here+'/../portfolio/package.json')('@playwright/test');
const [film,ts,outFile,cols='3']=process.argv.slice(2),dir=path.join(here,film),types={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.wav':'audio/wav'};
const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':types[path.extname(f)]??'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']}),p=await b.newPage({viewport:film.endsWith('-tall')?{width:1080,height:1920}:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERROR',e.stack));p.on('console',m=>m.type()==='error'&&console.log('console:',m.text().slice(0,600)));
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.waitForFunction(()=>!!window.__timelines?.main,null,{timeout:40000});
const tmp=fs.mkdtempSync(os.tmpdir()+'/look-');let i=0;
for(const t of ts.split(',').map(Number)){await p.evaluate(t=>{window.__timelines.main.seek(t,false);void window.dispatchEvent(new CustomEvent('hf-seek',{detail:{time:t}}))},t);await p.screenshot({path:`${tmp}/${String(i++).padStart(3,'0')}.png`})}
await b.close();srv.close();
execFileSync('ffmpeg',['-v','error','-y','-i',`${tmp}/%03d.png`,'-vf',`scale=${film.endsWith('-tall')?320:640}:-1,tile=${cols}x${Math.ceil(i/cols)}:padding=6`,'-frames:v','1',outFile]);fs.rmSync(tmp,{recursive:true});console.log(outFile);
