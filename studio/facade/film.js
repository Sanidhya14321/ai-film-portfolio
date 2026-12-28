// WebsiteBench (arXiv 2612.39766) as a film set: websites are plywood flats. All figures are the paper's.
await Promise.all([document.fonts.load('700 100px Familjen'),document.fonts.load('500 40px Familjen')]);
const T=THREE,D=84,TAU=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,sm=p=>p*p*(3-2*p),io=p=>p<.5?4*p**3:1-(-2*p+2)**3/2,out=p=>1-(1-p)**4,seg=(t,a,b,e=io)=>e(cl((t-a)/(b-a)));
let sd=17;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const {lines,words}=window.VO,W=[];{let i=0;for(const[, ,s]of lines){const n=s.split(' ').length;W.push(words.slice(i,i+n).map(w=>w.s));i+=n}}
const L=lines.map(l=>l[0]),E=lines.map(l=>l[1]),at=(i,k)=>W[i][k];
const RED='#d8402b',INK='#1b1e1c',CREAM='#f6ecd8',GREEN='#1f6b50',YEL='#f2b632',SKY=0xa9c9cf;

const r=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(1920,1080,false);
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NoToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,16/9,.05,200);scene.background=new T.Color(SKY);scene.fog=new T.Fog(SKY,26,60);
const hemi=new T.HemisphereLight(0xeaf4ff,0xd8bd9c,1.95);scene.add(hemi);
const key=new T.DirectionalLight(0xfff4e4,2.95);key.position.set(-7,11,9);key.castShadow=true;key.shadow.mapSize.set(4096,4096);Object.assign(key.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:40});key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=5;scene.add(key,key.target);
const back=new T.DirectionalLight(0xffd9b0,.9);back.position.set(6,5,-9);scene.add(back);

const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
const std=(o)=>new T.MeshStandardMaterial({roughness:.82,...o});
const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const ply=canvas(1024,1024,(g,w,h)=>{g.fillStyle='#d9b27c';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const y=rnd()*h,a=6+rnd()*26;g.strokeStyle=`rgba(${rnd()>.5?'140,90,40':'255,226,170'},${.05+rnd()*.13})`;g.lineWidth=.6+rnd()*2.4;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+a*(rnd()-.5),w*.6,y+a*(rnd()-.5),w,y+a*(rnd()-.5));g.stroke()}for(let i=0;i<7;i++){const x=rnd()*w,y=rnd()*h;for(let k=5;k>0;k--){g.strokeStyle=`rgba(110,66,28,${.1+.05*(5-k)})`;g.lineWidth=2;g.beginPath();g.ellipse(x,y,k*9,k*3.4,0,0,TAU);g.stroke()}}});
const plyM=std({map:ply}),pine=std({color:0xe6c795}),sack=std({color:0x5d6350,roughness:1}),floorM=std({color:0xd9ccb4,roughness:.95});
const floor=new T.Mesh(new T.PlaneGeometry(200,200),floorM);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);

// ---- painted website fronts
const F=(g,s,x,y,z,c=INK,w=600,al='left')=>{g.font=`${w} ${z}px Familjen`;g.fillStyle=c;g.textAlign=al;g.letterSpacing=`${-z*.025}px`;g.fillText(s,x,y);g.letterSpacing='0px'};
const R=(g,x,y,w,h,c,q=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,q);g.fill()};
const poster=(g,x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();R(g,x,y,w,h,RED);g.fillStyle=YEL;g.beginPath();g.arc(x+w*.6,y+h*.42,w*.3,0,TAU);g.fill();g.fillStyle='#8f2018';g.beginPath();g.moveTo(x,y+h*.72);g.lineTo(x+w*.34,y+h*.42);g.lineTo(x+w*.58,y+h*.7);g.lineTo(x+w*.8,y+h*.54);g.lineTo(x+w,y+h*.72);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.fill();g.strokeStyle=CREAM;g.lineWidth=w*.022;g.beginPath();g.moveTo(x+w*.5,y+h);g.bezierCurveTo(x+w*.36,y+h*.88,x+w*.66,y+h*.8,x+w*.47,y+h*.68);g.stroke();F(g,'The Long',x+w*.07,y+h*.13,w*.15,CREAM,700);F(g,'Way Down',x+w*.07,y+h*.215,w*.15,CREAM,700);g.restore()};
const seatMap=(g,x,y,booked)=>{for(let a=0;a<6;a++){F(g,'ABCDEF'[a],x-40,y+a*58+32,26,'#7b7466',600);for(let b=0;b<11;b++){const sel=a===4&&b>=1&&b<=3,tk=((a*7+b*5)%9)<2&&!sel;R(g,x+b*62+(b>7?28:0),y+a*58,48,42,sel?(booked?INK:RED):tk?'#cfc3aa':'#fff',9);if(!sel&&!tk){g.strokeStyle='#bfb294';g.lineWidth=3;g.stroke()}}}};
const paloma=(state)=>canvas(2048,1280,(g,w,h)=>{R(g,0,0,w,h,CREAM);R(g,0,0,w,120,INK);F(g,'Paloma Picture House',64,80,54,CREAM,700);['Now showing','Food and drink','Members'].forEach((s,i)=>F(g,s,1280+[0,250,530][i],76,34,'#d9cfba',500));
  if(state==='404'){F(g,'404',w/2,700,420,INK,700,'center');F(g,'Page not found',w/2,840,84,INK,600,'center');return}
  poster(g,64,190,680,1020);F(g,'The Long Way Down',830,290,92,INK,700);F(g,'Tonight, 7:40 pm. Screen 2.',832,352,42,'#6d675a',500);
  g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.moveTo(900,440);g.quadraticCurveTo(1290,400,1680,440);g.stroke();F(g,'Screen',1290,480,28,'#7b7466',500,'center');seatMap(g,900,510,state==='booked');
  F(g,'Seats E2, E3, E4',832,960,44,INK,600);F(g,'$67.87',1980,960,64,INK,700,'right');
  if(state==='booked'){R(g,830,1010,1150,190,GREEN,20);F(g,'Booked. See you at 7:40.',1405,1128,76,CREAM,700,'center')}});
const PAL=paloma('ok'),PALB=paloma('booked'),P404=paloma('404');
const pals=[['#f4efe4','#234a7c','#e58f2a'],['#fbe9dc','#a63c2e','#e9b949'],['#e6efe2','#27583f','#d9643a'],['#f1e6f0','#6b2f55','#e7a23c'],['#e8eef2','#2c3e50','#d8402b'],['#fff3cf','#7a4a12','#3f7d6e'],['#e9e4da','#3a3a36','#c9552e']];
const icons=[g=>{g.beginPath();g.moveTo(-34,8);g.lineTo(-18,-44);g.lineTo(18,-44);g.lineTo(34,8);g.fill();g.fillRect(-4,8,8,40);g.fillRect(-20,46,40,8)},g=>{g.beginPath();g.roundRect(-32,-30,52,64,8);g.fill();g.lineWidth=9;g.beginPath();g.arc(24,0,16,-1.4,1.4);g.stroke()},g=>{g.fillRect(-28,-46,9,96);g.fillRect(-28,0,56,11);g.fillRect(19,0,9,50)},g=>{g.beginPath();g.arc(0,0,44,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(0,0,27,0,TAU);g.fill()},g=>{g.beginPath();g.moveTo(0,-44);g.bezierCurveTo(60,-20,40,40,0,48);g.bezierCurveTo(-40,40,-60,-20,0,-44);g.fill()}];
const NAMES=['Harrow & Finch','Tavola','Paloma','Kettle Row','Openfield','Lantern','Northgate','Plumb','Sundry','Marlow'];
const site=(k)=>k%10===2?PAL:canvas(1024,640,(g,w,h)=>{const[a,b,c]=pals[k%7],food=k%3===1;R(g,0,0,w,h,a);R(g,0,0,w,70,b);F(g,NAMES[k%10],34,48,36,a,700);[0,1,2].forEach(i=>R(g,700+i*100,30,72,12,a,6));
  if(k%2===0){R(g,34,104,460,230,c,10);F(g,food?'Dinner, sorted.':'New this week',60,190,50,'#fff',700);R(g,60,230,170,56,INK,28);F(g,food?'Reserve':'Shop now',145,267,28,'#fff',600,'center');for(let i=0;i<2;i++){R(g,520+i*242,104,226,230,'#fff',10);g.save();g.translate(633+i*242,205);g.fillStyle=g.strokeStyle=b;icons[food?3:(k+i)%3](g);g.restore()}}
  else{F(g,food?'Tonight’s table':'Find what you need',34,150,60,b,700);R(g,34,180,640,72,'#fff',36);R(g,690,180,150,72,c,36);F(g,'Search',765,226,30,'#fff',600,'center')}
  for(let i=0;i<4;i++){R(g,34+i*242,364,226,240,'#fff',10);g.save();g.translate(147+i*242,455);g.fillStyle=g.strokeStyle=i%2?c:b;icons[food?3+(i+k)%2:(i+k)%5](g);g.restore();R(g,54+i*242,538,120,12,b,6);R(g,54+i*242,564,70,12,'#b9b09d',6)}});
// ---- a flat: painted front, plywood back, studs, braces, sandbags
function flat(tex,w=4.8,h=3){const g=new T.Group(),f=std({map:tex,roughness:.7});g.add(new T.Mesh(new T.BoxGeometry(w,h,.05),[plyM,plyM,plyM,plyM,f,plyM]));g.children[0].position.y=h/2;g.children[0].castShadow=g.children[0].receiveShadow=true;g.face=f;
  const s=w/4.8;for(let i=0;i<4;i++)g.add(box(.09*s,h,.09*s,pine,mix(-w/2+.05*s,w/2-.05*s,i/3),h/2,-.07*s));for(const y of[.05,.5,.96])g.add(box(w,.09*s,.07*s,pine,0,h*y,-.075*s));
  for(const x of[-1,1]){const b=box(.09*s,h*.98,.07*s,pine,x*w*.3,h*.4,-h*.27);b.rotation.x=.58;g.add(b);g.add(box(.09*s,.07*s,h*.58,pine,x*w*.3,.04*s,-h*.29));const k=new T.Mesh(new T.SphereGeometry(.26*s,20,14),sack);k.scale.set(1.3,.55,.9);k.position.set(x*w*.3,.17*s,-h*.5);k.castShadow=true;g.add(k)}return g}
// cardboard cursor on a stick
const cur=new T.Group();{const s=new T.Shape();[[0,0],[0,-.62],[.15,-.49],[.25,-.72],[.36,-.67],[.26,-.45],[.45,-.45]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const e=(z,c,k,q)=>{const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:k>0,bevelSize:k,bevelThickness:.004,bevelSegments:1}),std({color:c}));m.position.z=q;m.castShadow=true;cur.add(m)};e(0,0x1b1e1c,.035,0);e(0,0xffffff,0,.02);cur.add(box(.035,3.4,.035,pine,.22,-2.2,-.02));cur.scale.setScalar(.5)}scene.add(cur);
const button=(txt,c,w=2.65,h=.44)=>{const m=std({map:canvas(1024,Math.round(1024*h/w),(g,a,b)=>{R(g,0,0,a,b,c);F(g,txt,a/2,b*.64,b*.46,'#fff',700,'center')}),roughness:.5}),s=std({color:new T.Color(c).multiplyScalar(.7)});const o=new T.Mesh(new T.BoxGeometry(w,h,.16),[s,s,s,s,m,s]);o.castShadow=true;return o};

const S={};const set=(n,...o)=>{const g=new T.Group();g.add(...o);S[n]=g;scene.add(g);return g};
// hero
const hero=flat(PAL),btn=button('Book seats',RED);btn.position.set(.9,.39,.08);hero.add(btn);set('hero',hero);
// town: seventy flats
const town=[];for(let i=0;i<70;i++){const f=flat(site(i),2.4,1.5),c=i%10,q=Math.floor(i/10);f.position.set((c-4.5)*3+(q%2?.7:0),0,-q*3.4);f.rotation.y=(rnd()-.5)*.16;town.push(f)}set('town',...town);
// copy: an original and a rebuild made of panels
const orig=flat(PAL);orig.position.x=-2.75;orig.rotation.y=.12;const copy=flat(PAL),frame=copy.children.slice(1);copy.children[0].visible=false;copy.position.x=2.75;copy.rotation.y=-.12;const pan=[];for(let i=0;i<20;i++){const c=i%5,q=Math.floor(i/5),m=std({map:PAL.clone(),roughness:.7});m.map.repeat.set(.2,.25);m.map.offset.set(c*.2,q*.25);m.map.needsUpdate=true;const b=new T.Mesh(new T.BoxGeometry(.95,.74,.05),[plyM,plyM,plyM,plyM,m,plyM]);b.castShadow=true;b.home=V((c-2)*.96,.375+q*.75,0);b.k=(i*7)%20;copy.add(b);pan.push(b)}
const oBtn=btn.clone(),cBtn=btn.clone();orig.add(oBtn);copy.add(cBtn);cBtn.material=btn.material.map(m=>m.clone());set('copy',orig,copy);
// the original's back, boarded up
const keep=flat(PAL),board=new T.Mesh(new T.BoxGeometry(4.2,1.5,.06),[plyM,plyM,plyM,plyM,std({map:canvas(1680,600,(g,w,h)=>{R(g,0,0,w,h,INK);for(let i=-2;i<18;i++){g.fillStyle=YEL;[0,h-70].forEach(y=>{g.beginPath();g.moveTo(i*110,y+70);g.lineTo(i*110+55,y);g.lineTo(i*110+110,y);g.lineTo(i*110+55,y+70);g.fill()})}F(g,'Source code. Keep out.',w/2,h/2+48,142,CREAM,700,'center')})}),plyM]);board.position.set(0,1.62,-1.0);board.rotation.y=Math.PI;board.rotation.z=.035;board.castShadow=true;set('keep',keep,board);
// tiles: one per hidden test
function field(n,cols,cell,cx=0){const g=new T.BoxGeometry(cell*.84,.05,cell*.84),rows=Math.ceil(n/cols),o=new Float32Array(n),u={lit:{value:0},rise:{value:0}},m=std({roughness:.6}),im=new T.InstancedMesh(g,m,n),M=new T.Matrix4();
  for(let i=0;i<n;i++){const q=i%rows,c=Math.floor(i/rows);M.makeTranslation((c-cols/2+.5)*cell+cx,.03,(q-rows/2+.5)*cell);im.setMatrixAt(i,M);o[i]=i/n}
  g.setAttribute('aO',new T.InstancedBufferAttribute(o,1));m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float aO;varying float vL;uniform float lit,rise;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=smoothstep(aO,aO+.004,lit);float rr=smoothstep(aO*.8,aO*.8+.2,rise);transformed*=rr;transformed.y+=vL*.10+(1.-rr)*rr*3.;');s.fragmentShader='varying float vL;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(.40,.43,.42),vec3(.74,.055,.028),vL);')};im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;im.u=u;return im}
const all=field(46916,302,.05),req=field(2841,53,.05),brw=field(39765,244,.05);set('all',all);set('req',req);set('brw',brw);
// ten doors, nine of them painted on brick
const brick=canvas(512,1024,(g,w,h)=>{R(g,0,0,w,h,'#8d8378');for(let y=0;y<20;y++)for(let x=-1;x<4;x++){g.fillStyle=`hsl(${9+rnd()*7},${38+rnd()*12}%,${40+rnd()*10}%)`;g.fillRect(x*140+(y%2)*70+4,y*52+4,132,44)}});
const doors=[],ds=new T.Group();for(let i=0;i<10;i++){const x=(i-4.5)*1.5,ok=i===6,c=[RED,GREEN,YEL,'#234a7c'][i%4];const w=new T.Group();w.position.x=x;w.add(box(.28,2.9,.12,plyM,-.61,1.45,0),box(.28,2.9,.12,plyM,.61,1.45,0),box(.94,.7,.12,plyM,0,2.55,0));w.add(box(.94,2.2,.04,ok?new T.MeshBasicMaterial({color:0xffd27a}):std({map:brick}),0,1.1,ok?-.9:-.06));if(ok){for(const s of[-1,1])w.add(box(.04,2.2,.9,std({color:0xf3cf8a,emissive:0x8a5a18}),s*.47,1.1,-.45));w.add(box(.5,.12,.4,std({color:0xd8402b}),0,.5,-.4),box(.5,.6,.1,std({color:0xd8402b}),0,.8,-.6),box(.08,.5,.3,pine,-.2,.25,-.4),box(.08,.5,.3,pine,.2,.25,-.4))}
  const h=new T.Group();h.position.set(-.47,0,.04);const d=box(.93,2.18,.06,std({color:c,roughness:.55}),.465,1.1,0);h.add(d,box(.6,.5,.02,std({color:new T.Color(c).multiplyScalar(.82)}),.465,1.65,.035),box(.6,.7,.02,std({color:new T.Color(c).multiplyScalar(.82)}),.465,.72,.035));const kn=new T.Mesh(new T.SphereGeometry(.045,16,12),std({color:0xf1d9a0,roughness:.3}));kn.position.set(.83,1.1,.08);h.add(kn);w.add(h);doors.push(h);ds.add(w)}set('doors',ds);
// booking card and 404
const bk=flat(PAL),bBtn=btn.clone();bk.add(bBtn);const nf=flat(P404);set('book',bk,nf);
// sixteen bulbs for sixteen hours, one row per model (Table 14 medians)
const HRS=[['Claude Opus 5.5',10.36],['Claude Opus 5',8.27],['GPT-6.1 Sol',4.86],['Grok 4.6',3.44],['Kimi K3',3.08],['DeepSeek-V4.1-Flash',2.74],['Qwen3.8-Max',1.85],['GLM-5.3-Flash',.99]];
const bb=box(8.4,4.4,.12,std({map:canvas(2100,1100,(g,w,h)=>{g.drawImage(ply.image,0,0,w,h);g.fillStyle='rgba(27,30,28,.93)';g.fillRect(0,0,w,h);HRS.forEach(([n],i)=>F(g,n,50,172+i*116,50,CREAM,600));[1,5,10,16].forEach(k=>F(g,k===1?'1 hour':String(k),640+(k-1)*92,80,40,YEL,600,'center'))})}),0,2.4,0);const bulbs=new T.InstancedMesh(new T.SphereGeometry(.088,24,16),new T.MeshBasicMaterial(),128);{const M=new T.Matrix4();for(let i=0;i<128;i++){const x=-4.2+(640+(i%16)*92)/250,y=2.4+2.2-(156+Math.floor(i/16)*116)/250;M.makeTranslation(x,y,.13);bulbs.setMatrixAt(i,M);bulbs.setColorAt(i,new T.Color(1,1,1))}}set('bulbs',bb,bulbs,box(.14,1,.14,pine,-3.4,.2,-.1),box(.14,1,.14,pine,3.4,.2,-.1));
// the gate that will not take "done" for an answer
const flap=(a,c)=>canvas(1400,420,(g,w,h)=>{R(g,0,0,w,h,INK,18);F(g,a,w/2,h/2+68,200,c,700,'center')});const fA=flap('Finished?',CREAM),fB=flap('Check again.',YEL),fC=flap('Accepted.','#8fd3a8');
const sign=box(3.6,1.08,.12,std({map:fA,roughness:.5}),0,2.75,0),dn=button('Done',GREEN,1.7,.62),plinth=box(2.3,1.1,1,plyM,0,.55,.1);dn.position.set(0,1.42,.3);set('gate',sign,dn,plinth,box(.1,2.2,.1,pine,-1.2,1.1,-.1),box(.1,2.2,.1,pine,1.2,1.1,-.1));
// the cinema itself: a hundred seats and a screen
const seatG=(()=>{const a=new T.BoxGeometry(.5,.14,.46);a.translate(0,.42,0);const b=new T.BoxGeometry(.5,.62,.12);b.translate(0,.74,.26);const p=[a,b],n=p.reduce((s,q)=>s+q.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3),I=[];let k=0;for(const q of p){P.set(q.attributes.position.array,k*3);N.set(q.attributes.normal.array,k*3);for(const v of q.index.array)I.push(v+k);k+=q.attributes.position.count}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(I);return g})();
const seats=new T.InstancedMesh(seatG,std({roughness:.7}),100);seats.castShadow=seats.receiveShadow=true;seats.frustumCulled=false;const cin=new T.Group();for(let q=0;q<10;q++)cin.add(box(8.4,.1*(10-q),.8,std({color:0x4a3a35}),0,.05*(10-q)-.0,-1.9-q*.8+.0));for(let i=0;i<100;i++)seats.setColorAt(i,new T.Color(1,1,1));
const scr=new T.Mesh(new T.PlaneGeometry(8.2,4.0),new T.MeshBasicMaterial({map:canvas(2050,1000,(g,w,h)=>{R(g,0,0,w,h,'#fff6e0');F(g,'WebsiteBench',w/2,430,280,INK,700,'center');F(g,'Can AI Agents Rebuild Websites',w/2,590,84,INK,500,'center');F(g,'Through Browser Exploration?',w/2,690,84,INK,500,'center');F(g,'arXiv 2612.39766',w/2,850,72,RED,600,'center')})}));scr.position.set(0,3.5,-12);
cin.add(box(9.4,.04,10.6,std({color:0x3a2c28}),0,.02,-6.8),box(9.6,6,.1,std({color:0x4a201b}),0,3,-12.25),seats,box(9,4.7,.1,std({color:0x2a2321}),0,3.5,-12.1));cin.add(scr);const wl=box(.1,6,11,std({color:0x7b2a22}),-4.7,3,-6.8),wr=wl.clone();wr.position.x=4.7;cin.add(wl,wr);set('cinema',cin);
const seatAt=(i,k)=>{const q=Math.floor(i/10),c=i%10;return new T.Matrix4().compose(V((c-4.5)*.72+(c>4?.25:-.25),.1*(10-q),-1.9-q*.8),new T.Quaternion(),V(k,k,k))};

// ---- shots: [start, sets, camera from, look from, camera to, look to, fov from, fov to, ease]
const lin=x=>x,c=.08,X=[
 [0,'hero',[-1.1,1.75,3.3],[-1.45,1.62,0],[-.1,1.6,7.6],[0,1.5,0],30,30,out],
 [L[1]-c,'hero',[1.2,1.4,2.5],[.55,1.55,0],[1.75,1.75,2.6],[1.2,1.6,0],32,32,lin],
 [L[2]-c,'hero',[1.2,1.0,4.4],[.8,.95,0],[1.1,.72,3.2],[.95,.6,0],30,30,io],
 [L[3]-.18,'hero',[.9,.72,3.0],[.9,.52,0],[.9,.70,2.7],[.9,.52,0],32,32,lin],
 [L[4]-c,'hero',[3.4,1.5,6.8],[0,1.4,0],[-3.4,2.3,-6.2],[0,1.25,-.3],30,34,io],
 [L[5]-.2,'town',[0,2.0,9],[0,1.6,0],[-4,7.2,13.5],[0,.6,-9],30,36,io],
 [L[6]-c,'town',[-14,3.0,8.5],[-2,.9,-7],[-9.5,2.1,6.0],[0,.8,-8],36,36,lin],
 [at(6,4)-c,'town',[-13.9,1.2,3.0],[-13.5,.78,0],[-13.1,1.1,2.7],[-13.4,.78,0],34,34,lin],
 [at(6,5)-c,'town',[-10.0,1.0,2.7],[-10.4,.78,0],[-10.8,1.1,2.9],[-10.5,.78,0],34,34,lin],
 [at(6,6)-c,'town',[-7.9,1.2,3.0],[-7.5,.78,0],[-7.2,1.0,2.7],[-7.5,.78,0],34,34,lin],
 [L[7]-c,'copy',[-4.6,1.9,5.4],[-2.6,1.5,0],[-3.6,1.7,6.4],[-2.4,1.5,0],32,32,lin],
 [at(7,7)-c,'copy',[0,2.3,12.5],[0,1.75,0],[0,2.1,11.4],[0,1.7,0],34,34,lin],
 [at(7,12)-c,'copy',[5.4,1.3,5.4],[2.7,1.5,0],[4.2,1.6,6.6],[2.5,1.5,0],32,34,lin],
 [L[8]-c,'keep',[-1.9,1.7,-6.8],[0,1.55,-1],[-.7,1.7,-5.6],[0,1.6,-1],32,32,out],
 [L[9]-c,'all',[-9.5,.6,4.4],[2,.0,-1],[-3,6.5,11.5],[-1.2,.6,0],34,36,io],
 [at(9,7)-c,'copy',[4.6,1.9,4.2],[2.9,1.7,0],[4.3,1.8,3.8],[2.9,1.7,0],32,32,lin],
 [at(9,9)-c,'copy',[3.9,.95,3.7],[3.45,.6,0],[3.7,.9,3.3],[3.5,.55,0],32,32,lin],
 [at(9,11)-c,'copy',[2.0,1.7,7.2],[2.6,1.5,0],[2.3,1.7,6.0],[2.7,1.5,0],32,32,lin],
 [L[10]-c,'all',[-3.4,11.5,10.4],[-2.6,0,-1.5],[-2.8,10.9,9.8],[-2.6,0,-1.5],44,44,lin],
 [L[12]-c,'all',[-10.5,1.0,3.2],[0,0,-.5],[-8.6,1.5,2.8],[0,0,-.5],34,34,lin],
 [L[13]-c,'req',[-1.7,2.3,3.9],[-.55,.1,0],[-1.4,2.9,3.9],[-.75,.1,0],36,36,lin],
 [L[14]-c,'brw',[-7.6,1.0,4.6],[-1.5,0,0],[-3.0,10.6,9.6],[-2.2,0,-1.6],36,42,io],
 [L[15]-c,'doors',[-7.6,1.5,4.6],[-3.9,1.3,0],[-1.6,1.5,5.0],[1.2,1.3,0],34,34,lin],
 [L[16]-c,'doors',[-6.2,1.6,4.4],[-4.4,1.3,0],[2.2,1.6,6.0],[1.6,1.35,0],36,36,io],
 [at(16,6)+.75,'doors',[0,2.0,15.6],[0,1.35,0],[0,1.9,14.6],[0,1.35,0],32,32,lin],
 [L[17]-c,'book',[2.2,1.7,6.9],[.2,1.5,0],[1.3,1.0,4.4],[.7,.95,0],32,32,io],
 [at(17,11)-c,'book',[-1.6,1.5,6.8],[0,1.5,0],[-.9,1.55,5.6],[0,1.5,0],32,32,lin],
 [L[18]-c,'bulbs',[-4.4,3.2,5.4],[-1.7,2.9,0],[-3.6,3.0,6.2],[-1.3,2.6,0],34,34,lin],
 [L[19]-c,'bulbs',[.9,2.6,9.6],[0,2.05,0],[0,2.5,8.4],[0,2.05,0],34,34,sm],
 [L[20]-c,'gate',[-2.6,1.7,6.4],[0,1.75,0],[-1.8,1.8,5.9],[0,1.8,0],34,34,lin],
 [at(20,9)-c,'gate',[1.0,1.8,3.2],[0,1.5,0],[.6,1.7,2.9],[0,1.55,0],34,34,lin],
 [at(20,15)-.05,'gate',[.4,2.3,4.4],[0,2.5,0],[0,2.3,5.4],[0,2.1,0],34,34,out],
 [L[21]-c,'cinema',[-3.6,4.9,3.6],[0,1.2,-5],[-2.0,5.6,4.6],[0,1.2,-5],40,40,lin],
 [L[22]-c,'hero',[-2.6,1.7,5.2],[-.7,1.6,0],[-1.5,1.6,6.2],[-.2,1.5,0],30,30,lin],
 [L[23]-c,'hero',[-4.6,1.5,2.0],[-1.2,1.5,0],[-5.2,1.5,.6],[-1.0,1.5,-.2],34,34,lin],
 [L[24]-c,'hero cinema',[1.4,.8,4.2],[.9,.55,0],[1.2,.7,3.5],[.9,.5,0],32,32,out],
];
const PRESS=E[24]-.12,FALL=PRESS+.45,LAND=FALL+.85;X.push([PRESS+.3,'hero cinema',[0,1.5,6.1],[0,1.5,0],[0,3.7,4.6],[0,3.0,-10],25,38,x=>x<.12?0:io((x-.12)/.88)]);
window.CUES={cuts:X.map(x=>+x[0].toFixed(3)),PRESS,LAND};
const P1=E[2]-.02,P2=P1+.42; // two presses of a dead button
const tap=(t,a)=>Math.max(0,1-Math.abs(t-a)/.09);
const doorT=i=>i===6?at(16,9)+.1:L[16]+.45+(i>6?i-1:i)*.29;
const col=new T.Color();
const big=document.getElementById('big'),sub=document.getElementById('sub');
function hud(t){let b='',s='',o=1,c0=INK;
  const n=(a,z,v0,v1,f)=>f(mix(v0,v1,seg(t,a,z,out)));
  if(t>=at(5,8)-.05&&t<L[6]-.08){b='WebsiteBench';s='Zhang et al., December 2026'}
  else if(t>=at(6,2)-.05&&t<at(6,4)-.08){b='70';s='websites, rebuilt from scratch'}
  else if(t>=at(7,7)-.05&&t<at(7,12)-.08){b='16 hours';s=''}
  else if(t>=at(9,2)-.05&&t<at(9,7)-.08){b=n(at(9,2),at(9,2)+1.1,0,46916,x=>Math.round(x).toLocaleString('en-US'));s='hidden tests, one tile each'}
  else if(t>=L[10]&&t<L[12]-.08){const w=t>=at(11,2)-.1;b=w?n(at(11,2)-.1,at(11,2)+.35,26.1,7.3,x=>x.toFixed(1)+'%'):n(at(10,4)-.2,at(10,4)+.5,0,26.1,x=>x.toFixed(1)+'%');s=w?'Qwen3.8-Max, lowest of eight':'Claude Opus 5.5, highest of eight'}
  else if(t>=at(13,10)-.1&&t<L[14]-.08){b=n(at(13,10)-.1,at(13,10)+.6,0,71.2,x=>x.toFixed(1)+'%');s='of single page tests passed'}
  else if(t>=at(14,14)-.4&&t<L[15]-.08){b=n(at(14,14)-.4,at(14,14)+.3,0,21.8,x=>x.toFixed(1)+'%');s='of step by step tests passed'}
  else if(t>=at(16,6)+.75&&t<L[17]-.08){b='9 in 10';s='tried on the real site, broken in the copy'}
  else if(t>=at(21,4)-.1&&t<L[22]-.08){b=n(at(21,6)-.3,at(21,8)+.2,0,31.2,x=>x.toFixed(1)+'%');s='on one site, after checking its own work'}
  big.style.color=sub.style.color=t>L[21]-.1?CREAM:INK;big.textContent=b;sub.textContent=s;big.style.fontSize=b.length>9?'210px':'260px';sub.style.top=b.length>9?'276px':'316px'}
function render(t){
  let i=0;while(i<X.length-1&&t>=X[i+1][0])i++;const[a,sets,p0,l0,p1,l1,f0,f1,e]=X[i],b=i<X.length-1?X[i+1][0]:D-.8,p=e(cl((t-a)/(b-a)));
  for(const k in S)S[k].visible=sets.split(' ').includes(k)&&!(k==='cinema'&&sets==='hero cinema'&&t<PRESS+.3);
  if(a===L[4]-c){const an=mix(.46,Math.PI+.5,p),d=mix(7.4,7.0,p);cam.position.set(Math.sin(an)*d,mix(1.5,2.5,p),Math.cos(an)*d)}else cam.position.set(...p0.map((v,j)=>mix(v,p1[j],p)));
  if(t>LAND){const q=.05*Math.exp(-(t-LAND)*7)*Math.sin((t-LAND)*70);cam.position.y+=q}
  cam.fov=mix(f0,f1,p);cam.lookAt(...l0.map((v,j)=>mix(v,l1[j],p)));cam.updateProjectionMatrix();
  const behind=a===L[4]-c?seg(t,a+.6,b,sm):sets==='keep'?1:0;back.intensity=mix(.9,2.6,behind);
  // cursor and buttons
  cur.visible=true;let cx=0,cy=0,cz=.35,pr=0;
  if(sets==='hero'&&t<L[4]+1.1){const q=seg(t,L[2]-.1,P1-.06);cx=mix(2.7,1.25,q);cy=mix(1.7,.42,q);pr=Math.max(tap(t,P1),tap(t,P2));cur.visible=t>L[2]-.1}
  else if(sets==='copy'){if(t<L[8]){const u=t-L[7],w=[[-4.4,2.4],[-3.9,1.2],[-1.6,1.9],[-2.2,.9],[-1.0,2.2],[-3.4,1.6],[-1.2,.6]],k=cl(u/.75,0,5.99),j=Math.floor(k),q=io(k-j);cx=mix(w[j][0],w[j+1][0],q);cy=mix(w[j][1],w[j+1][1],q);cz=.8}
    else{const q=t<at(9,9)-.08?0:t<at(9,11)-.08?1:2;cx=q===0?mix(5.2,4.6,seg(t,at(9,7),at(9,8))):3.85;cy=q===0?mix(1.6,2.75,seg(t,at(9,7),at(9,8))):mix(1.2,.42,seg(t,at(9,9)-.1,at(9,9)+.25));cz=.5;pr=q===1?tap(t,at(9,10)):0;cur.visible=q<2}}
  else if(sets==='doors'&&t<L[16]-.08){cx=mix(-5.6,2.6,seg(t,a,b,lin));cy=1.75+Math.abs(Math.sin(t*5))*.06;cz=.9}
  else if(sets==='book'&&t<at(17,11)-.08){const q=seg(t,a+.3,at(17,8)-.1);cx=mix(2.6,1.25,q);cy=mix(1.8,.42,q);pr=tap(t,at(17,8))}
  else if(sets==='gate'){const q=seg(t,a>L[20]?a-1:a+1.0,at(20,13)-.15);cx=mix(2.2,.35,q);cy=mix(2.0,1.45,q);cz=.6;pr=Math.max(tap(t,at(20,14)),tap(t,at(20,22)));}
  else if(sets==='hero cinema'){const q=seg(t,a-.1,PRESS-.06);cx=mix(2.2,1.25,q);cy=mix(1.3,.42,q);pr=tap(t,PRESS);cur.visible=t<PRESS+.3}
  else cur.visible=false;
  cur.position.set(cx,cy,cz-pr*.14);for(const m of[btn,oBtn,cBtn,bBtn])m.position.z=.08-pr*.09;dn.position.z=.3-pr*.12;oBtn.position.z=.08;
  // the reveal at the end: the front falls, and this time there is a cinema
  hero.rotation.x=0;hero.position.z=0;if(sets==='hero cinema'){const q=cl((t-FALL)/(LAND-FALL));hero.rotation.x=t>LAND?Math.PI/2-.012-.035*Math.exp(-(t-LAND)*6)*Math.abs(Math.sin((t-LAND)*13)):(Math.PI/2)*q**2.6}
  if(sets==='town')town.forEach((f,j)=>{if(j===4){f.visible=true;return}const s=a<L[6]-.1?seg(t,a+.25+(Math.abs(j%10-4.5)+Math.floor(j/10)*1.6)*.1,a+.75+(Math.abs(j%10-4.5)+Math.floor(j/10)*1.6)*.1,out):1;f.rotation.x=-(1-s)*Math.PI/2;f.visible=s>.01});
  if(sets==='copy')pan.forEach(m=>{const s=t>L[8]?1:seg(t,at(7,12)-.5+m.k*.07,at(7,12)+.0+m.k*.07,out);m.visible=s>.01;m.position.copy(m.home).add(V((1-s)*1.5,(1-s)*1.2,(1-s)*2.6));m.rotation.set((1-s)*1.2,(1-s)*.9,0)});cBtn.visible=t>L[8]||t>at(7,12)+1.4;
  if(sets==='copy'&&t>L[9]){const down=a>=at(9,11)-.1;for(const m of pan)m.material[4].color.setScalar(down?mix(.12,1,seg(t,at(9,12)+.25,at(9,12)+.6)):1);cBtn.material[4].color.setScalar(down?mix(.12,1,seg(t,at(9,12)+.25,at(9,12)+.6)):1)}else{for(const m of pan)m.material[4].color.setScalar(1);cBtn.material[4].color.setScalar(1)}
  all.u.rise.value=seg(t,L[9]-.1,at(9,6)+.2,lin);all.u.lit.value=t<L[10]?-.01:t<at(11,2)-.1?seg(t,at(10,4)-.5,at(10,4)+.5)*.261:mix(.261,.073,seg(t,at(11,2)-.1,at(11,2)+.35));if(t>L[12]-.1)all.u.lit.value=.261;
  req.u.rise.value=1;req.u.lit.value=seg(t,at(13,10)-.6,at(13,10)+.6)*.712-.005;brw.u.rise.value=1;brw.u.lit.value=seg(t,at(14,14)-.9,at(14,14)+.3)*.218-.005;
  doors.forEach((h,j)=>h.rotation.y=-(t<L[16]-.1?0:seg(t,doorT(j),doorT(j)+.38,out))*1.9);
  if(sets==='book'){const s404=a>=at(17,11)-.1,ok=t>at(17,8)+.12;bk.face.map=ok?PALB:PAL;bBtn.visible=!ok;const d=seg(t,at(17,16)-.25,at(17,16)+.05,x=>x**2.4);bk.visible=!s404||d<1;bk.rotation.x=s404?d*Math.PI/2:0;nf.visible=s404;nf.position.z=-.6}
  if(sets==='bulbs'){const h=a<L[19]-.1?mix(0,1.2,seg(t,a,b,lin)):mix(1.2,16,seg(t,L[19],at(19,16)+.2,sm));for(let j=0;j<128;j++){const q=Math.floor(j/16),k=j%16,on=cl(Math.min(h,HRS[q][1])-k),run=h<HRS[q][1];col.setRGB(mix(.075,1,on),mix(.08,.74,on),mix(.08,.26,on));if(!run&&on>0&&q>1&&t>at(19,14))col.lerp(new T.Color(.85,.09,.04),seg(t,at(19,14),at(19,14)+.3));bulbs.setColorAt(j,col)}bulbs.instanceColor.needsUpdate=true}
  if(sets==='gate'){sign.material.map=t<at(20,14)+.1?fA:t<at(20,22)+.12?fB:fC;const k=Math.max(tap(t,at(20,14)+.1),tap(t,at(20,22)+.12));sign.scale.y=1-k*.75}
  const fin=sets==='hero cinema',n=fin?100:31*seg(t,at(21,6)-.3,at(21,8)+.2,sm);for(let j=0;j<100;j++){const on=cl(n-j);seats.setMatrixAt(j,seatAt(j,1+(on>0&&on<1?.2*on*(1-on)*4:0)));col.set(0x8c8780).lerp(new T.Color(0xc42a1a),on);seats.setColorAt(j,col)}seats.instanceMatrix.needsUpdate=true;seats.instanceColor.needsUpdate=true;
  scr.visible=fin;scr.material.color.setScalar(fin?mix(.10,1,seg(t,LAND+.1,LAND+.5)):0);
  const dim=fin?seg(t,PRESS,LAND+.4):0;hemi.intensity=mix(1.95,.8,dim);key.intensity=mix(2.95,1.1,dim);scene.background.set(SKY).lerp(new T.Color(0x24333a),dim);scene.fog.color.copy(scene.background);floorM.color.set(0xd9ccb4).multiplyScalar(mix(1,.55,dim));
  hud(t);r.render(scene,cam)}
// captions: short phrases, on screen while they are spoken
const cap=document.getElementById('cap'),tl=gsap.timeline({paused:true});
const SHOW=s=>s.replace('seventy one percent','71 percent').replace('forty seven thousand','47,000').replace('seventy','70').replace('twenty six','26').replace('twenty two','22').replace('thirty one','31').replace('four oh four','404').replace('sixteen','16').replace('Sixteen','16');
const chunks=[];lines.forEach(([, ,s],i)=>{const ws=s.split(' ');let st=0;ws.forEach((w,k)=>{const len=ws.slice(st,k+1).join(' ').length,rest=ws.slice(k+1),stop=rest.findIndex(x=>/[.?]$/.test(x)),left=rest.slice(0,stop+1).join(' ').length;if(k===ws.length-1||/[.?]$/.test(w)||(/,$/.test(w)&&len>14&&left>8)||(len>32&&left>16&&!/^(seventy|twenty|thirty|forty|seven|four|oh|sixteen|nine|times|out|of|the|a|an|its|and|to|in|on|if|had)$/i.test(w))){chunks.push([W[i][st],k===ws.length-1?E[i]:W[i][k+1],SHOW(ws.slice(st,k+1).join(' '))]);st=k+1}})});
chunks.forEach(([a,b,s],i)=>{const d=document.createElement('div');d.textContent=s;cap.append(d);const end=i<chunks.length-1?Math.min(b+.35,chunks[i+1][0]-.05):b+.15;tl.set(d,{display:'inline-block'},Math.max(0,a-.05));tl.set(d,{display:'none'},end)});
tl.to({},{duration:.001},D-.001);
window.addEventListener('hf-seek',e=>render(e.detail.time));render(0);
window.__timelines=window.__timelines||{};window.__timelines.main=tl;
