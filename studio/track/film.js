// Harness engineering as a marble run. The marble is the model; everything blue is the harness. Sources for every claim: audio/make_vo.py.
await Promise.all([document.fonts.load('800 100px Gabarito'),document.fonts.load('600 40px Gabarito')]);
const T=THREE,D=126,TAU=Math.PI*2,V=(x,y,z=0)=>new T.Vector3(x,y,z),root=document.getElementById('root'),WD=+root.dataset.width,HT=+root.dataset.height,TALL=HT>WD;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,lin=p=>p,sm=p=>p*p*(3-2*p),io=p=>p<.5?4*p**3:1-(-2*p+2)**3/2,out=p=>1-(1-p)**4,acc=p=>p**1.6,back=p=>1+2.2*(p-1)**3+1.2*(p-1)**2,seg=(t,a,b,e=io)=>e(cl((t-a)/(b-a)));
let sd=23;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const {lines,words}=window.VO,W=[];{let i=0;for(const[, ,s]of lines){const n=s.split(' ').length;W.push(words.slice(i,i+n).map(w=>w.s));i+=n}}
const L=lines.map(l=>l[0]),E=lines.map(l=>l[1]),at=(i,k)=>W[i][k];
const INK='#1c1d3d',CREAM='#fff3df',BLUE='#1d3fd6',BG='#ef9279',R=.16;
if(TALL)root.classList.add('tall');

const cv=document.getElementById('gl');cv.width=WD;cv.height=HT;
const r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(WD,HT,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NoToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,WD/HT,.05,200);scene.background=new T.Color(BG);
{const e=new T.Scene();e.background=new T.Color(0xf3b7a2);const lamp=(w,h,x,y,z,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};lamp(5,5,-5,7,4,5);lamp(1.4,7,7,3,2,3);lamp(12,12,0,-8,0,.35);scene.environment=new T.PMREMGenerator(r).fromScene(e,.02).texture;scene.environmentIntensity=.42}
scene.add(new T.HemisphereLight(0xffffff,0xf0a890,1.35));
const key=new T.DirectionalLight(0xfff1dc,2.25);key.castShadow=true;key.shadow.mapSize.set(4096,4096);key.shadow.bias=-.0004;key.shadow.normalBias=.015;key.shadow.radius=5;scene.add(key,key.target);
const floor=new T.Mesh(new T.PlaneGeometry(300,300),new T.ShadowMaterial({color:0x6d1f2a,opacity:.34}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);

const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
const F=(g,s,x,y,z,c=INK,w=700,al='left')=>{g.font=`${w} ${z}px Gabarito`;g.fillStyle=c;g.textAlign=al;g.fillText(s,x,y)};
const std=o=>new T.MeshStandardMaterial({roughness:.7,...o}),shiny=o=>new T.MeshPhysicalMaterial({roughness:.35,clearcoat:.7,clearcoatRoughness:.18,...o});
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o},box=(w,h,d,m,...p)=>mesh(new T.BoxGeometry(w,h,d),m,...p),cyl=(a,b,h,m,...p)=>mesh(new T.CylinderGeometry(a,b,h,48),m,...p);
const woodT=canvas(1024,1024,(g,w,h)=>{g.fillStyle='#ddb27c';g.fillRect(0,0,w,h);for(let i=0;i<700;i++){const x=rnd()*w,a=5+rnd()*20;g.strokeStyle=`rgba(${rnd()>.5?'165,108,52':'255,236,196'},${.04+rnd()*.12})`;g.lineWidth=.6+rnd()*2.6;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+a*(rnd()-.5),h*.3,x+a*(rnd()-.5),h*.6,x,h);g.stroke()}});woodT.wrapS=woodT.wrapT=T.RepeatWrapping;woodT.repeat.set(.9,.35);
const wood=std({map:woodT}),cream=std({color:CREAM,roughness:.6}),blue=new T.MeshPhysicalMaterial({color:0x0c34e4,roughness:.5,envMapIntensity:.3,clearcoat:.25,clearcoatRoughness:.3}),ink=std({color:INK}),page=std({color:0xfffaf0});
const G=()=>{const g=new T.Group();scene.add(g);g.visible=false;return g},add=(g,...o)=>{g.add(...o);return g};

// ---- parts. Tracks are given by the line the marble's centre follows.
const prof=(()=>{const s=new T.Shape();s.moveTo(-.3,-.36);s.lineTo(.3,-.36);s.lineTo(.3,-.09);s.lineTo(.17,-.09);s.absarc(0,.02,.2,-.58,Math.PI+.58,true);s.lineTo(-.3,-.09);return s})();
const orient=(o,a,b)=>{const z=b.clone().sub(a).normalize(),x=V(0,1,0).cross(z).normalize(),y=z.clone().cross(x);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));o.position.copy(a);return o};
const plank=(a,b,m=wood)=>orient(mesh(new T.ExtrudeGeometry(prof,{depth:a.distanceTo(b),bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:14}),m),a,b);
const post=(x,y,z=0)=>{const g=new T.Group();g.add(cyl(.05,.05,y,cream,x,y/2,z),cyl(.2,.22,.06,cream,x,.03,z));return g};
const track=(g,a,b,o={})=>{g.add(plank(V(...a),V(...b),o.m));if(o.post!==false)for(const p of o.post??[.14,.86]){const q=V(...a).lerp(V(...b),p);g.add(post(q.x,q.y-.36,q.z))}return g};
// the blue piece that turns a marble round the end of a track
const guard=(x,y1,y2,s)=>{const R1=(y1-y2)/2+R+.03,sh=new T.Shape(),e=.5;sh.absarc(0,0,R1+.09,-Math.PI/2-e*.2,Math.PI/2+e,false);sh.absarc(0,0,R1,Math.PI/2+e,-Math.PI/2-e*.2,true);const g=new T.Group(),m=mesh(new T.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,curveSegments:40}),blue,0,0,-.3);g.add(m);g.scale.x=s;g.position.set(x,(y1+y2)/2,0);return g};
const swirl=(a,b,c,d='#ffd45e')=>canvas(1024,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,b);q.addColorStop(.5,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,w,h);
  const rib=(x0,wd,col,al)=>{g.globalAlpha=al;g.fillStyle=col;for(const o of[-w,0,w]){g.beginPath();for(let y=0;y<=h;y+=8){const v=y/h;g.lineTo(o+x0+v*560+Math.sin(v*7+x0)*26-wd*Math.sin(v*Math.PI)**.7,y)}for(let y=h;y>=0;y-=8){const v=y/h;g.lineTo(o+x0+v*560+Math.sin(v*6+x0)*30+wd*Math.sin(v*Math.PI)**.7,y)}g.fill()}g.globalAlpha=1};
  [[40,62,b,.8],[250,44,c,.95],[330,16,d,.95],[520,70,b,.7],[640,20,c,.9],[790,48,d,.9],[860,18,c,.95]].forEach(x=>rib(...x))});
const glass=(a,b,c)=>new T.MeshPhysicalMaterial({map:swirl(a,b,c),roughness:.12,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2});
const green=glass('#0b8a5c','#05553c','#fdf6e3'),ballG=new T.SphereGeometry(R,64,48),marble=(m=green,s=1)=>{const o=mesh(ballG,m);o.scale.setScalar(s);return o};
const M=marble();scene.add(M);const M2=marble();scene.add(M2);

// a marble's journey: pieces [kind, seconds, to, option]; returns position and spin at any time
const run=(t0,p0,ps)=>{let t=t0,p=V(...p0),q=[];for(const[k,d,to,o]of ps){const b=to?V(...to):p.clone();q.push({k,a:t,d,p,b,o});t+=d;p=b}const f=(o,now)=>{const s=q.findLast(s=>now>=s.a)??q[0],u=cl((now-s.a)/s.d),n=o.position;
  if(s.k==='f'){const h=u*s.d,g=s.o??13,v=(s.b.y-s.p.y+.5*g*s.d*s.d)/s.d;n.set(mix(s.p.x,s.b.x,u),s.p.y+v*h-.5*g*h*h,mix(s.p.z,s.b.z,u))}
  else if(s.k==='c'){const m=(s.p.y+s.b.y)/2,c=(s.p.y-s.b.y)/2,a=Math.PI*u;n.set(s.p.x+s.o*Math.sin(a)*c,m+Math.cos(a)*c,s.p.z)}
  else n.copy(s.p).lerp(s.b,(s.o??lin)(u));
  o.rotation.set((n.z-p0[2]||0)/R,0,-(n.x-p0[0])/R);return s};f.end=t;f.q=q;return f};
const drop=(o,t,a,h=3.2,d=.32)=>{const p=seg(t,a-d,a,x=>x*x);o.visible=t>a-d;o.position.y=(o.userData.y??=o.position.y)+h*(1-p)+(t>a?.05*Math.exp(-(t-a)*9)*Math.abs(Math.sin((t-a)*22)):0)};
const CUE={};const cue=(n,...t)=>(CUE[n]??=[]).push(...t);
const S={};

// 1. table: the marble runs out of track
S.table=G();track(S.table,[-14.1,4.075,0],[1.2,2.35,0],{post:[.1,.3,.5,.7,.96]});
const FL=at(1,6)+.1,ext=new T.Group();ext.add(plank(V(1.24,2.345,0),V(7.4,1.65,0),blue),post(3.4,1.74),post(6.4,1.4));S.table.add(ext);
const hook=(land)=>run(land-.62-4.4,[-11.6,3.793,0],[['r',4.4,[1.2,2.35,0],p=>p*.7+.3*p*p],['f',.62,[3.0,R,.1]],['f',.42,[3.7,R,.2]],['f',.26,[4.05,R,.25]],['f',.14,[4.2,R,.28]],['r',1.0,[4.6,R,.34],out]]);
const hk=hook(FL),FL2=at(28,8)-.1,hk2=hook(FL2);cue('roll',[0,FL-.62]);cue('floor',FL,FL+.42,FL+.68,FL+.82);cue('floor',FL2);
const EXT=at(4,6)-.05,EXT2=at(30,1);cue('click',EXT,EXT2);

// 2. solo: what a model cannot do alone
S.solo=G();const ped=(x,h=1.5)=>add(new T.Group(),cyl(.62,.62,.12,cream,x,h,0),cyl(.09,.09,h,cream,x,h/2,0),cyl(.4,.44,.08,cream,x,.04,0));
const PX=[0,2.6,5.2,7.8],PY=1.5;PX.forEach(x=>S.solo.add(ped(x)));
const dull=()=>std({color:0xf7dcc6}),toolM=[dull(),dull(),dull()],drawer=new T.Group();
{const g=S.solo,m=toolM;const b=PY+.06;g.add(box(.8,.95,.6,m[0],PX[1],b+.475,-.25),box(.7,.02,.02,ink,PX[1],b+.47,.05),box(.24,.06,.06,ink,PX[1],b+.26,.08));drawer.add(box(.68,.36,.5,m[0],0,0,0),box(.24,.06,.06,ink,0,.02,.28),box(.5,.3,.02,page,0,.22,-.02));drawer.position.set(PX[1],b+.68,-.18);g.add(drawer);
 const scr=canvas(512,400,(g)=>{g.fillStyle=INK;g.fillRect(0,0,512,400);F(g,'> run',44,130,96,CREAM,600);g.fillStyle='#ffd45e';g.beginPath();g.moveTo(200,190);g.lineTo(200,340);g.lineTo(330,265);g.fill()});g.add(box(.96,.8,.4,m[1],PX[2],b+.42,-.25),mesh(new T.PlaneGeometry(.82,.64),new T.MeshBasicMaterial({map:scr}),PX[2],b+.43,-.046));
 const calT=canvas(512,512,(g)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,512,512);g.fillStyle='#d9402f';g.fillRect(0,0,512,120);F(g,'today',256,86,84,CREAM,700,'center');F(g,'?',256,440,340,INK,800,'center')});g.add(box(.86,.92,.14,m[2],PX[3],b+.46,-.2),mesh(new T.PlaneGeometry(.76,.8),new T.MeshBasicMaterial({map:calT}),PX[3],b+.46,-.125))}
const br=[0,1,2].map(i=>{const o=new T.Group();o.add(box(1.36,.1,.6,blue,(PX[i]+PX[i+1])/2,PY+.01,.12));S.solo.add(o);return o}),BRT=[at(7,1),at(7,2)+.1,at(7,3)+.1];cue('wood',...BRT);
const MY=PY+.06+R,wob=t=>Math.max(...[at(6,12),at(6,17),at(6,24)].map(a=>t>a-.2&&t<a+.9?Math.sin((t-a+.2)/1.1*Math.PI):0));
const sol=run(at(7,3)+.35,[0,MY,.12],[['r',.75,[PX[1],MY,.12],sm],['r',.75,[PX[2],MY,.12],sm],['r',.75,[PX[3]-.1,MY,.12],sm]]);

// 3. test: one hundred marbles, one board
S.test=G();track(S.test,[-7.5,5.9,0],[-1.2,4.75,0],{post:false});S.test.add(post(-6.6,5.35),post(-2,4.5));
const bd=new T.Group();{bd.add(box(4.7,.18,4.7,wood,0,-.09,0));for(const[x,z,w,d]of[[0,2.42,5,.16],[0,-2.42,5,.16],[2.42,0,.16,5],[-2.42,0,.16,5]])bd.add(box(w,.34,d,cream,x,.02,z));const hole=new T.InstancedMesh(new T.CircleGeometry(.17,28),new T.MeshBasicMaterial({color:0xb98f58}),100),q=new T.Matrix4().makeRotationX(-Math.PI/2);for(let i=0;i<100;i++){q.setPosition(-1.98+(i%10)*.44,.004,-1.98+Math.floor(i/10)*.44);hole.setMatrixAt(i,q)}bd.add(hole)}
bd.position.set(1.7,1.75,0);bd.rotation.x=.72;S.test.add(bd,box(.3,1.5,.3,cream,1.7,.7,-.5));bd.updateMatrixWorld();
const rk=[-.34,.34].map(z=>{const g=new T.Group(),m=orient(mesh(new T.CylinderGeometry(.045,.045,6.3,20).rotateX(Math.PI/2).translate(0,0,3.15),blue),V(-7.4,6.08,z),V(-1.2,4.95,z));g.add(m);for(let i=0;i<7;i++)g.add(cyl(.028,.028,.26,blue,-7.1+i*.93,5.93-i*.17,z));S.test.add(g);return g}),RK=[at(10,2),at(10,3)];cue('wood',...RK);
const pour=new T.InstancedMesh(ballG,green,100);pour.castShadow=true;pour.frustumCulled=false;S.test.add(pour);
const order=[...Array(100).keys()].sort(()=>rnd()-.5),spot=[...Array(100)].map(()=>[rnd()<.55?1.7-3.1-rnd()*2.4:1.7+3.1+rnd()*2.6,rnd()*3.6-1.2]);
const mtx=new T.Matrix4(),pp=V(0,0),holeAt=i=>bd.localToWorld(V(-1.98+(i%10)*.44,R*.55,1.98-Math.floor(i/10)*.44));
function fill(t,a,b,n){let k=0,z=0;for(const j of order){const hit=(j*61%100)<n,ti=a+(b-a)*(k/100);k++;const u=(t-ti)/.62;const s=V(-1.2,4.75),e=hit?holeAt(z):V(spot[j][0],R,spot[j][1]);if(hit)z++;
    if(u<-1.6)pp.set(-90,0,0);else if(u<0)pp.set(mix(-1.2,-7.4,-u/1.6),mix(4.75,5.88,-u/1.6),0);else{const c=Math.min(1,u);pp.lerpVectors(s,e,c);pp.y+=Math.sin(c*Math.PI)*.5+(c-c*c)*.6}
    mtx.makeRotationFromEuler(new T.Euler(j,t*(u<1?7:0)+j*2,-pp.x/R));mtx.setPosition(pp);pour.setMatrixAt(k-1,mtx)}pour.instanceMatrix.needsUpdate=true}
const F1=[L[9]+1.6,at(9,20)-.25],F2=[at(10,6)-.5,at(11,1)+.05];cue('pour',F1,F2);
// 4. ranks
S.rank=G();const RH=.42,rows=36;for(let i=1;i<=rows;i++){const y=.5+(rows-i)*RH,top=i<=5;S.rank.add(box(3.4,.34,.3,top?blue:cream,0,y,0));const tx=canvas(256,128,g=>F(g,i,128,100,104,top?CREAM:INK,700,'center'));S.rank.add(mesh(new T.PlaneGeometry(.6,.3),new T.MeshBasicMaterial({map:tx,transparent:true}),-1.25,y,.155))}
S.rank.children.forEach(o=>{if(o.material.transparent)o.castShadow=false});S.rank.add(box(.16,rows*RH+.6,.16,wood,-1.86,rows*RH/2,0),box(.16,rows*RH+.6,.16,wood,1.86,rows*RH/2,0));
const rankY=n=>.5+(rows-n)*RH,RK0=at(12,8)-.1,RK1=at(12,11)+.05;cue('ladder',[RK0,RK1]);

// 5. map
S.map=G();const J=[0,1.6,0],bins=[['docs',-1.9],['tests',0],['design',1.9]];track(S.map,[-6.5,2.35,0],J,{post:[.2,.9]});
bins.forEach(([n,z],i)=>{track(S.map,[.25,1.56,z*.06],[3.9,.95,z],{post:[.93]});const tx=canvas(512,200,g=>{g.fillStyle=CREAM;g.fillRect(0,0,512,200);F(g,n,256,140,130,INK,800,'center')});const b=new T.Group();b.add(box(1.05,.5,.9,cream,0,.25,0),box(.85,.02,.7,ink,0,.505,0),mesh(new T.PlaneGeometry(1.0,.4),new T.MeshBasicMaterial({map:tx}),0,.25,.46));b.position.set(4.75,.2,z);S.map.add(b)});
const book=new T.Group();{const lab=canvas(1024,1280,g=>{g.fillStyle='#d9402f';g.fillRect(0,0,1024,1280);F(g,'All the',512,330,190,CREAM,800,'center');F(g,'rules',512,520,190,CREAM,800,'center');F(g,'1,000 pages',512,1120,110,CREAM,600,'center')});
 const red=shiny({color:0xd9402f});book.add(box(.12,3.1,2.4,red,-.62,1.55,0),box(.12,3.1,2.4,red,.62,1.55,0),box(1.14,3.1,.12,red,0,1.55,1.2),box(1.12,2.9,2.25,page,0,1.52,-.02));for(let i=0;i<26;i++)book.add(box(.008,2.9,.01,ink,-.52+i*.042,1.52,-1.15));const c=mesh(new T.PlaneGeometry(2.3,3.0),new T.MeshStandardMaterial({map:lab,roughness:.6}),-.685,1.55,0);c.rotation.y=-Math.PI/2;book.add(c)}book.position.set(-1.6,1.55,0);S.map.add(book);
const mapSign=new T.Group();{const tx=canvas(1024,1024,g=>{g.fillStyle='#fffaf0';g.fillRect(0,0,1024,1024);F(g,'Map',90,220,190,INK,800);['docs','tests','design'].forEach((s,i)=>{const y=430+i*220;F(g,s,90,y,130,BLUE,700);g.strokeStyle=INK;g.lineWidth=20;g.lineCap='round';g.beginPath();g.moveTo(620,y-40);g.lineTo(880,y-40-(1-i)*46);g.moveTo(880,y-40-(1-i)*46);g.lineTo(820,y-84-(1-i)*46);g.moveTo(880,y-40-(1-i)*46);g.lineTo(820,y+4-(1-i)*46);g.stroke()})});mapSign.add(box(1.9,1.9,.1,blue,0,2.0,0),mesh(new T.PlaneGeometry(1.7,1.7),new T.MeshBasicMaterial({map:tx}),0,2.0,.056),cyl(.06,.06,1.6,blue,0,.4,0))}mapSign.position.set(-.6,1.4,-.95);S.map.add(mapSign);
const SG0=at(14,2),BK=at(15,9),BKF=at(15,12)-.05,SG=at(15,16),mp=run(L[15],[-6.3,2.327,0],[['r',BK-L[15],[-4.3,2.096,0]],['r',at(15,11)-BK,[-2.45,1.88,0],acc],['r',.35,[-2.9,1.93,0],out],['w',at(15,18)-at(15,11)-.35],['r',1.15,J,p=>p*p],['r',1.15,[3.9,.95,0],p=>p*.7+.3*p*p],['f',.3,[4.75,.72,0]]]);cue('roll',[L[15],at(15,11)]);cue('book',BK);cue('tok',at(15,11));cue('click',SG0,SG);cue('bin',mp.end);

// 6. memory: marbles come and go, the note stays
S.mem=G();track(S.mem,[-6,2.05,0],[-.0,1.6,0],{post:[.15,.8]});track(S.mem,[0,1.6,0],[6,1.15,0],{post:[.2,.85]});
const note=document.createElement('canvas');note.width=1200;note.height=1000;const ng=note.getContext('2d'),noteT=new T.CanvasTexture(note);noteT.colorSpace=T.SRGBColorSpace;noteT.anisotropy=16;
{const g=new T.Group();g.add(box(3.5,2.95,.14,blue,0,0,0),mesh(new T.PlaneGeometry(3.2,2.66),new T.MeshBasicMaterial({map:noteT}),0,-.04,.075),box(1.1,.26,.2,ink,0,1.46,.06),cyl(.07,.07,2.6,blue,-1.2,-2.2,-.05),cyl(.07,.07,2.6,blue,1.2,-2.2,-.05));g.position.set(0,3.35,-.75);S.mem.add(g)}
let noteK='';function drawNote(k,p){const s=k+p.toFixed(2);if(s===noteK)return;noteK=s;ng.fillStyle='#fffaf0';ng.fillRect(0,0,1200,1000);F(ng,'Shift note',80,150,104,'#8a86a0',600);const row=(y,s,done,q)=>{if(q<=0)return;ng.save();ng.beginPath();ng.rect(0,y-150,1200*q,220);ng.clip();ng.strokeStyle=done?BLUE:INK;ng.lineWidth=20;ng.lineCap='round';ng.strokeRect(84,y-86,92,92);if(done){ng.beginPath();ng.moveTo(104,y-42);ng.lineTo(128,y-14);ng.lineTo(190,y-104);ng.stroke()}F(ng,s,240,y,132,INK,700);ng.restore()};
  row(400,'login page',true,k===1?p:k>1?1:0);row(640,'search',k===3,k===2?p:k>2?1:0);row(860,'payments',false,k===3?1:0);if(k===0)F(ng,'?',600,800,600,'#e2d5c2',800,'center');noteT.needsUpdate=true}
const N1=at(17,9),N2=at(17,20),N3=at(17,24),m1=run(L[16],[-5.8,2.03,0],[['r',1.1,[0,1.6,0],out],['w',at(17,5)-L[16]-1.0],['r',1.3,[6.6,1.1,0],p=>p*p],['f',.5,[8,R,0]]]),m2=run(N1-.55,[0,5.6,.0],[['f',.55,[0,1.6,0],20],['f',.24,[0,1.6,0]],['w',20]]),m3=run(E[17]-.1,[-5.8,2.03,0],[['r',.9,[-.5,1.64,0],out]]);cue('tok',N1);cue('pencil',N2,N3);

// 7. check: a gate, and a way round
S.chk=G();track(S.chk,[-5.2,4.0,0],[1.2,3.2,0],{post:[.5]});track(S.chk,[1.95,3.1,0],[5.6,2.65,0],{post:[.8]});track(S.chk,[1.7,1.75,0],[-4.9,1.0,0],{m:blue,post:[.12,.6]});
const tick=std({color:0x1c1d3d}),gate=new T.Group(),boom=new T.Group(),lampM=new T.MeshBasicMaterial({color:0xfff3df});gate.add(box(.16,2.5,.16,blue,0,1.25,-.55),box(.16,2.5,.16,blue,0,1.25,.55),box(.3,.62,1.9,blue,0,2.5,0),mesh(new T.SphereGeometry(.2,32,24),lampM,0,3.05,0));
{const tx=canvas(1024,320,g=>{g.fillStyle=BLUE;g.fillRect(0,0,1024,320);F(g,'Test',512,235,230,CREAM,800,'center')});const p=mesh(new T.PlaneGeometry(1.9,.6),new T.MeshBasicMaterial({map:tx}),-.155,2.5,0);p.rotation.y=-Math.PI/2;gate.add(p,box(1.7,.62,.1,blue,0,2.5,1.0));const f=mesh(new T.PlaneGeometry(1.5,.47),new T.MeshBasicMaterial({map:tx}),0,2.5,1.056);gate.add(f)}boom.add(box(.1,.9,.9,cream,0,-.45,0));boom.position.set(0,1.0,0);gate.add(boom);gate.position.set(2.0,2.55,0);S.chk.add(gate);
const trap=new T.Group();trap.position.set(1.22,3.197,0);trap.add(plank(V(0,0,0),V(.71,-.09,0),blue));S.chk.add(trap);const lift=new T.Group();lift.add(box(.8,.1,.7,blue,0,-.22,0));S.chk.add(lift,box(.1,4.4,.1,blue,-5.75,2.2,-.42),box(.1,4.4,.1,blue,-5.75,2.2,.42));
const flag=new T.Group();{const tx=canvas(512,256,g=>{g.fillStyle='#d9402f';g.fillRect(0,0,512,256);F(g,'Done!',256,170,150,CREAM,800,'center')});flag.add(cyl(.03,.03,1.5,cream,0,.6,0),mesh(new T.PlaneGeometry(1.2,.6),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}),.62,1.05,0))}flag.position.set(-1.6,3.5,-.42);S.chk.add(flag);
const dish=(g,x,y,z=0)=>{g.add(mesh(new T.LatheGeometry([[0,.02],[.5,.04],[.62,.3],[.68,.3],[.56,-.03],[0,-.05]].map(p=>new T.Vector2(...p)),64),blue,x,y,z))};dish(S.chk,6.5,1.7);S.chk.add(cyl(.05,.05,1.7,cream,6.5,.85,0));
const FN=at(19,5)+.1,GT=at(19,9),HIT=at(19,16),chk=run(L[18]+.2,[-5.1,3.99,0],[['r',FN-L[18]-.2,[-2.0,3.6,0],p=>1-(1-p)**2],['w',at(19,12)-FN],['r',HIT-at(19,12),[1.72,3.13,0],p=>p*p],['r',.15,[1.5,3.16,0],out],['w',.1],['f',.36,[1.45,1.72,0],17],['r',.75,[-4.9,1.0,0],p=>p*.6+.4*p*p],['r',.08,[-5.35,.98,0]],['r',.45,[-5.35,4.03,0],sm],['r',.65,[2.0,3.1,0],p=>p*.5+.5*p*p],['r',.42,[5.6,2.65,0]],['f',.3,[6.4,1.92,0]],['f',.16,[6.6,1.9,0]]]);
const PASS=chk.q[10].a,LIFT=chk.q[8].a;cue('flag',FN);cue('gate',at(18,2),GT);cue('trap',chk.q[5].a);cue('buzz',HIT);cue('tok',chk.q[6].a);cue('liftup',LIFT);cue('bell',PASS);cue('bin',PASS+.72);

// 8. bend: each fall gets a rail
const LV=[4.7,3.95,3.25,2.5,1.8,1.05],zig=(g,x0,n=3,y0=0)=>{for(let i=0;i<n;i++){const s=i%2?-1:1,yy=y0+LV[0]-i*1.45;track(g,[x0-2.6*s,yy,0],[x0+2.6*s,yy-.75,0],{post:false})}};
S.bend=G();zig(S.bend,0);for(const[x,y]of[[-2.9,4.7],[2.9,4.7]])S.bend.add(box(.12,y,.12,cream,x,y/2,-.5),box(.5,.06,.5,cream,x,.03,-.5));for(let i=0;i<3;i++)for(const x of[-2.45,2.45])S.bend.add(box(.9,.07,.07,cream,x*1.02,4.7-i*1.45-(i%2?(x>0?0:.75):(x>0?.75:0))-.4,-.42));
dish(S.bend,3.6,.55);S.bend.add(cyl(.05,.05,.5,cream,3.6,.27,0));
const gA=guard(2.6,3.95,3.25,1),gB=guard(-2.6,2.5,1.8,-1);S.bend.add(gA,gB);
const leg=[['r',.75,[2.6,3.95,0],p=>p*.5+.5*p*p],['c',.3,[2.6,3.25,0],1],['r',.75,[-2.6,2.5,0],p=>p*.6+.4*p*p],['c',.3,[-2.6,1.8,0],-1],['r',.75,[2.6,1.05,0],p=>p*.6+.4*p*p],['f',.28,[3.5,.75,0]],['f',.16,[3.62,.73,0]]],ST=[-2.4,4.67,0];
const flyA=(land)=>run(land-.62-.75,ST,[leg[0],['f',.62,[4.4,R,.5]],['f',.34,[5.0,R,.6]],['f',.2,[5.3,R,.7]],['r',.8,[5.6,R,.8],out]]),flyB=(land)=>run(land-.48-1.8,ST,[...leg.slice(0,3),['f',.48,[-4.1,R,.5]],['f',.32,[-4.6,R,.6]],['f',.18,[-4.9,R,.7]],['r',.8,[-5.2,R,.8],out]]);
const A0=at(22,6)+.15,A1=at(23,2)+.05,B1=at(24,1)+.12,RA0=at(22,8),RA=at(23,5),RB=at(24,3)+.05,RUN=at(25,9)-.4,OFF=at(26,5),RUN2=at(27,1)-.3;
const bA0=flyA(A0),bA1=flyA(A1),bB=flyB(B1),bR=run(RUN,ST,leg),bR2=run(RUN2,ST,leg),bR3=run(at(27,14)+.15,ST,[['r',.95,[2.5,3.964,0],p=>p*1.35-.35*p*p],['f',.34,[2.2,3.19,0]],['r',.95,[-2.6,2.5,0],p=>p*.6+.4*p*p],...leg.slice(3)]);cue('floor',A0,A0+.34,A1,A1+.34,B1,B1+.32);cue('click',RA,RB);cue('roll',[RUN,bR.end],[RUN2,bR2.end],[at(27,14),bR3.end]);cue('bin',bR.end-.16,bR2.end-.16,bR3.end-.16);cue('unclick',OFF);

// 9. shelf of smarter marbles
S.shelf=G();S.shelf.add(box(6.2,.16,1.1,wood,0,1.5,0),box(.12,1.4,.9,cream,-2.6,.7,0),box(.12,1.4,.9,cream,2.6,.7,0));
const fancy=[['#0b8a5c','#05553c','#fdf6e3',1],['#12857f','#0a4f55','#ffffff',1.4],['#7a2a4f','#4b1433','#ffe3dc',1.9],['#23264f','#12132e','#ffffff',2.5]].map(([a,b,c,s],i)=>{const o=marble(glass(a,b,c),s);o.position.set([-2.1,-1.15,.05,1.65][i],1.58+R*s,0);S.shelf.add(o);return o});

// 10. machine: everything at once
S.machine=G();const cols=[-13.2,-6.6,0,6.6,13.2],MN=7,MY0=MN*1.45-3.7,mruns=[];cols.forEach((x,c)=>{zig(S.machine,x,MN,MY0);for(let i=0;i<MN-1;i++){const s=i%2?-1:1,yy=MY0+4.7-i*1.45-.75;S.machine.add(guard(x+2.6*s,yy,yy-.7,s))}for(const k of[-2.95,2.95])S.machine.add(box(.13,MY0+4.6,.13,cream,x+k,(MY0+4.6)/2,-.5));dish(S.machine,x+3.45,.5)});
const mBalls=new T.InstancedMesh(ballG,green,cols.length*9);mBalls.frustumCulled=false;mBalls.castShadow=true;S.machine.add(mBalls);
{const m=mapSign.clone();m.visible=true;m.scale.setScalar(1.5);m.position.set(-9.9,.35,3);const g=gate.clone();g.scale.setScalar(1.35);g.position.set(9.9,0,3);S.machine.add(m,g)}
const mleg=[];for(let i=0;i<MN;i++){const s=i%2?-1:1,yy=MY0+4.7-i*1.45;mleg.push(['r',.7,[2.6*s,yy-.75,0]]);mleg.push(i<MN-1?['c',.28,[2.6*s,yy-1.45,0],s]:['f',.26,[3.45,.7,0]])}const mrun=run(0,[-2.6,MY0+4.7,0],mleg),MT=mrun.end,ghost=new T.Object3D();

// ---- shots: start, sets, camera from, look from, camera to, look to, lens from, to, easing
const c=.07,X=[
 [0,'table',[-5.6,3.75,2.3],[-5.75,3.05,0],[-2.2,3.3,2.5],[-2.0,2.62,0],32,32,lin],
 [L[1]-c,'table',[2.4,1.7,8.6],[1.9,1.55,0],[3.0,1.35,7.6],[2.6,1.2,0],36,36,out],
 [L[2]-c,'table',[4.5,.42,2.7],[4.5,.34,.3],[4.6,.36,1.75],[4.6,.24,.34],34,34,sm],
 [L[3]-c,'table',[4.2,.5,3.1],[2.6,1.6,0],[3.2,1.5,3.3],[1.2,2.35,0],38,36,io],
 [L[4]-c,'table',[4.6,3.3,7.2],[2.9,2.2,0],[4.4,3.1,8.6],[3.2,2.5,0],32,32,sm],
 [L[5]-c,'solo',[-.7,2.15,2.3],[.05,1.74,0],[.7,2.05,2.0],[0,1.8,0],32,32,lin],
 [L[6]-c,'solo',[-1.4,2.6,7.4],[1.3,1.65,0],[1.0,2.5,6.6],[1.6,1.7,0],32,32,sm],
 [at(6,10)-c,'solo',[2.2,2.25,3.2],[2.5,2.0,0],[2.9,2.25,2.9],[2.6,2.0,0],34,34,lin],
 [at(6,15)-c,'solo',[4.7,2.4,3.2],[5.2,1.95,0],[5.5,2.3,2.9],[5.2,2.0,0],34,34,lin],
 [at(6,20)-c,'solo',[7.3,2.4,3.2],[7.8,2.0,0],[8.0,2.2,2.6],[7.8,2.05,0],34,34,lin],
 [L[7]-c,'solo',[3.2,3.7,10.4],[3.9,1.9,0],[4.4,3.2,9.6],[3.9,2.2,0],32,32,sm],
 [L[8]-c,'test',[-8.6,6.9,2.4],[-3,4.9,0],[-7.2,6.6,2.0],[-1.5,4.5,0],36,36,lin],
 [L[9]-c,'test',[-2.0,5.0,12.8],[-.4,3.2,0],[1.6,5.3,10.6],[1.6,2.7,0],34,34,sm],
 [at(9,17)-c,'test',[2.6,6.2,8.2],[3.2,2.3,.1],[3.0,6.5,7.6],[3.2,2.4,.1],38,38,out],
 [L[10]-c,'test',[-6.4,6.9,3.6],[-4.4,5.3,0],[-3.4,6.4,3.8],[-3.2,5.1,0],34,34,sm],
 [at(10,6)-c,'test',[2.6,6.2,8.6],[3.1,2.4,.1],[3.0,6.5,7.6],[3.2,2.4,.1],38,38,out],
 [L[12]-c,'rank',[.2,3.2,7.8],[-1.3,3.0,0],[-2.2,14.6,7.4],[-1.5,14.3,0],36,36,p=>.05*p+.95*io(cl((p*(L[13]-L[12])-(RK0-L[12]))/(RK1-RK0)))],
 [L[13]-c,'trio',[-3.0,3.4,8.6],[-2.0,2.4,0],[31,3.9,9.4],[29.4,2.9,0],38,38,p=>{const q=cl(p*1.06);return q<.3?.02*q/.3:q<.42?mix(.02,.46,io((q-.3)/.12)):q<.62?mix(.46,.48,(q-.42)/.2):q<.74?mix(.48,.97,io((q-.62)/.12)):mix(.97,1,(q-.74)/.26)}],
 [L[14]-c,'map',[-3.6,3.0,8.8],[-1.9,3.0,0],[-3.0,3.0,8.4],[-1.8,3.0,0],36,36,lin],
 [L[15]-c,'map',[-7.6,3.3,6.0],[-4.9,2.2,0],[-6.2,3.0,5.0],[-3.6,2.0,0],36,36,lin],
 [at(15,6)-.2,'map',[-7.8,3.0,4.2],[-2.2,2.3,0],[-7.2,2.7,3.6],[-2.2,2.4,0],36,34,sm],
 [at(15,12)-c,'map',[-.6,3.0,7.6],[-.9,2.75,-.6],[-.3,3.1,6.6],[-.6,2.8,-.6],36,36,out],
 [at(15,18)-c,'map',[-1.0,5.2,9.6],[1.0,2.2,0],[2.0,4.8,9.0],[1.9,2.0,0],36,36,sm],
 [L[16]-c,'mem',[-1.6,2.8,12.2],[-.2,3.6,0],[-.8,3.0,11.4],[0,3.65,0],36,36,out],
 [L[17]-c,'mem',[-1.0,2.7,8.2],[.3,2.6,0],[.8,2.6,7.8],[.4,2.6,0],36,36,lin],
 [at(17,7)-c,'mem',[1.7,2.5,6.4],[0,2.6,0],[1.1,2.4,5.8],[0,2.6,0],36,36,sm],
 [at(17,13)-c,'mem',[-1.6,3.0,6.9],[-.05,2.85,-.7],[-.4,3.0,6.3],[-.05,2.85,-.7],36,36,sm],
 [L[18]-c,'chk',[-2.6,4.9,11.0],[-.4,4.7,0],[-1.8,4.8,10.4],[-.2,4.7,0],36,36,lin],
 [L[19]-c,'chk',[-3.8,4.9,5.2],[-2.2,4.1,0],[-3.0,4.7,4.8],[-1.8,4.1,0],36,36,lin],
 [at(19,6)-c,'chk',[-2.4,4.6,6.6],[1.2,4.0,0],[-1.2,4.3,5.4],[1.3,3.9,0],36,36,out],
 [HIT+.3,'chk',[-3.0,4.0,13.8],[.2,2.9,0],[-2.0,4.0,12.8],[.4,2.9,0],34,34,sm],
 [PASS-.12,'chk',[2.2,4.4,8.8],[3.4,3.7,0],[3.4,4.2,8.2],[4.2,3.4,0],36,36,out],
 [L[21]-c,'bend',[-3.4,4.8,7.6],[-.6,3.7,0],[-.8,3.4,12.4],[0,2.7,0],34,34,sm],
 [L[22]-c,'bend',[.4,3.7,9.4],[1.8,2.6,0],[1.6,3.4,8.6],[2.2,2.5,0],34,34,sm],
 [RA0-.42,'bend',[4.9,4.2,5.8],[2.6,3.3,0],[4.2,4.0,4.7],[2.6,3.6,0],34,34,lin],
 [L[23]-c,'bend',[2.4,2.9,9.2],[2.4,2.35,0],[2.4,3.0,8.4],[2.4,2.5,0],34,34,lin],
 [RA+.55,'bend',[-1.6,2.9,9.4],[-1.8,2.2,0],[-2.2,2.6,8.4],[-2.2,2.0,0],34,34,sm],
 [L[25]-c,'bend',[-4.3,.5,3.0],[-5.0,.24,.75],[-4.6,.45,2.4],[-5.2,.2,.8],34,34,lin],
 [RUN-.05,'bend',[.4,3.1,11.4],[.2,2.55,0],[.3,3.0,10.4],[.3,2.5,0],34,34,sm],
 [L[26]-c,'bend',[4.9,4.2,5.4],[2.6,3.5,0],[4.5,4.4,5.8],[2.6,3.9,0],34,34,sm],
 [L[27]-c,'bend',[-4.4,3.2,6.6],[-1.9,2.4,0],[-3.8,3.0,6.0],[-1.9,2.3,0],34,34,lin],
 [at(27,12)-c,'shelf',[-1.5,2.2,4.6],[-.6,1.75,0],[.6,2.1,4.4],[.5,1.8,0],32,32,sm],
 [at(27,15)-c,'bend',[.6,3.0,10.4],[.3,2.6,0],[-.4,3.0,11.0],[.1,2.6,0],34,34,lin],
 [L[28]-c,'table',[2.6,1.6,8.8],[2.1,1.5,0],[3.0,1.4,8.0],[2.6,1.3,0],36,36,out],
 [at(28,9)-c,'shelf',[1.9,2.1,3.7],[.9,1.8,0],[2.3,2.1,2.9],[1.5,1.9,0],32,32,sm],
 [L[29]-c,'table',[4.9,.5,3.0],[4.4,.18,.2],[4.0,1.2,4.0],[1.6,2.2,0],38,36,io],
 [L[30]-c,'table',[4.8,3.0,5.6],[2.6,2.1,0],[4.9,3.0,6.2],[2.9,2.0,0],34,34,out],
 [at(30,3)+.12,'machine',[-2.0,MY0+3.9,4.2],[-.4,MY0+4.0,0],[0,7.4,27],[0,TALL?6.4:8.4,0],34,38,p=>io(cl(p*1.35))],
];
// vertical: some shots step back or sideways so nothing important leaves the narrow frame [start, wider, sideways]
const VERT=TALL?[[L[12]-c,1,1.6],[L[6]-c,1.35,0],[L[7]-c,1.62,-.1],[at(9,17)-c,1.12,-1.45],[at(10,6)-c,1.12,-1.4],[at(15,18)-c,1.25,.3],[L[18]-c,1.3,0],[at(19,6)-c,1.35,-.8],[HIT+.3,1.7,0],[L[21]-c,1.1,.2],[RUN-.05,1.12,.2],[at(27,12)-c,1.3,0],[at(30,3)+.12,.74,0]]:[];
const CUTS=X.map(x=>+x[0].toFixed(3));
S.trio=G();
const big=document.getElementById('big'),sub=document.getElementById('sub');
function hud(t){let b='',s='',z=TALL?190:230;const n=(a,d,v0,v1)=>mix(v0,v1,seg(t,a,a+d,out)).toFixed(1)+'%',on=(a,b)=>t>=a&&t<b-.07;
  if(on(at(4,7)-.05,L[5])){b=TALL?'Harness\nengineering':'Harness engineering';z=TALL?170:190}
  else if(on(at(5,4)-.05,at(5,5))){b='The model'}else if(on(at(5,7)-.05,at(5,8)))b='Read';else if(on(at(5,8)-.05,at(5,10)))b='Write';else if(on(at(5,10)-.05,L[6]))b='Reason';
  else if(on(at(7,11),L[8])){b=TALL?'Agent =\nmodel +\nharness':'Agent = model + harness';z=TALL?170:158}
  else if(on(at(9,19)-.6,L[10])){b=n(at(9,19)-.6,1.3,0,52.8);s='of coding tasks passed'}
  else if(on(at(10,6)-.05,at(11,0)-.15)){b='Same model';z=TALL?170:200}
  else if(on(at(11,0)-.15,L[12])){b=n(at(11,0)-.15,.75,52.8,66.5);s='of coding tasks passed'}
  else if(on(at(12,6),at(12,8)-.05)){b='Top 30';s='just outside it'}else if(on(at(12,10)-.05,L[13]))b='Top 5';
  else if(on(L[14]+.3,at(15,1)))b='1. A map';else if(on(L[16]+.3,at(17,2)))b='2. A memory';else if(on(L[18]+.3,at(19,2)))b='3. A check';
  else if(on(at(30,3)+1.5,D+1)){b=TALL?'Harness\nengineering':'Harness engineering';z=TALL?170:190;s='Sources: OpenAI, Anthropic, LangChain, Mitchell Hashimoto'}
  document.getElementById('hud').className=/%|Same/.test(b)?'right':'';if(big.textContent!==b)big.textContent=b;if(sub.textContent!==s)sub.textContent=s;big.style.fontSize=z+'px';sub.style.fontSize=t>at(30,3)?(TALL?'36px':'40px'):''}
function render(t){
  let i=0;while(i<X.length-1&&t>=X[i+1][0])i++;const[a,set,p0,l0,p1,l1,f0,f1,e]=X[i],b=i<X.length-1?X[i+1][0]:D-.6,p=e(cl((t-a)/(b-a)));
  for(const k in S)S[k].visible=k===set||(set==='trio'&&(k==='map'||k==='mem'||k==='chk'));S.mem.position.x=set==='trio'?14.6:0;S.chk.position.x=set==='trio'?29:0;
  const look=V(...l0).lerp(V(...l1),p);const[,vw,vx]=VERT.find(v=>v[0]===a)??[0,1,0];cam.position.set(...p0).lerp(V(...p1),p);look.x+=vx;cam.position.x+=vx;if(i===0){hk(M,t);const m=M.position;look.set(m.x+mix(.35,.75,p),m.y-.12,0);cam.position.set(m.x+mix(.9,1.5,p),m.y+.5,mix(2.1,3.4,p))}const f=mix(f0,f1,p)*Math.PI/180;cam.fov=(TALL?2*Math.atan(Math.tan(f/2)*1.2*vw*HT/WD):f)*180/Math.PI;cam.lookAt(look);cam.updateProjectionMatrix();
  const wide=set==='machine'||set==='rank'||set==='trio'?19:9;key.target.position.copy(look);key.position.copy(look).add(V(-6,12,9));Object.assign(key.shadow.camera,{left:-wide,right:wide,top:wide,bottom:-wide,near:.5,far:50});key.shadow.camera.updateProjectionMatrix();
  M.visible=true;M2.visible=false;M.scale.setScalar(1);M.material=green;
  if(set==='table'){const late=t>L[28]-1;(late?hk2:hk)(M,t);ext.visible=false;const e=late?EXT2:EXT,q=seg(t,e-.4,e,x=>x*x);if(t>e-.4){ext.visible=true;ext.position.set(4*(1-q),.35*(1-q),0)}}
  else if(set==='solo'){if(t<sol.q[0].a){M.position.set(wob(t)*.3,MY,.12);M.rotation.set(0,t<L[6]?t*.9:0,-wob(t)*.3/R)}else sol(M,t);br.forEach((o,j)=>drop(o,t,BRT[j]));toolM.forEach((m,j)=>m.color.set(0xf7dcc6).lerp(new T.Color(BLUE),seg(t,sol.q[j].a+.45,sol.q[j].a+.75)));drawer.position.z=-.18+.42*seg(t,sol.q[0].a+.7,sol.q[0].a+1.05,back)}
  else if(set==='test'){M.visible=false;const second=t>L[10]-.2;rk.forEach((o,j)=>drop(o,t,RK[j]));fill(second&&t<at(10,6)-.12?-99:t,...(second?F2:F1),second?67:53)}
  else if(set==='rank'){const n=mix(31,5,seg(t,RK0,RK1));M.position.set(.35,rankY(n)+0,.15+R*1.3);M.scale.setScalar(1.5);M.rotation.set(-rankY(n)/.24,0,0)}
  else if(set==='map'){mp(M,t);const g=seg(t,BKF,BKF+.35,x=>x*x);drop(book,t,BK,6,.3);if(g>0){book.position.y+=g*7;book.visible=g<1}drop(mapSign,t,t<L[15]-.07?SG0:SG);M.visible=t>L[15]-.07}
  else if(set==='mem'){(t<N1-.55?m1:m2)(M,t);if(t>=E[17]-.1){M2.visible=false}t<N2-.05?drawNote(0,0):t<N3-.05?drawNote(1,seg(t,N2-.05,N2+.45,lin)):drawNote(2,seg(t,N3-.05,N3+.45,lin))}
  else if(set==='chk'){chk(M,t);trap.rotation.z=-1.25*(seg(t,chk.q[5].a-.03,chk.q[5].a+.16,out)-seg(t,LIFT,LIFT+.4));drop(gate,t,t<L[19]-.07?at(18,2):GT,5);flag.visible=t>FN-.05&&t<at(19,12)+.1;flag.scale.y=seg(t,FN-.05,FN+.18,back)||.01;const op=seg(t,PASS-.35,PASS-.1);boom.position.y=1.0+op*.95;const bad=t>HIT&&t<HIT+.8;lampM.color.set(bad?0xff3b2a:t>PASS-.3?0x5fe08a:0xfff3df);if(t>HIT&&t<HIT+.4)gate.position.x=2+Math.sin((t-HIT)*60)*.03*(1-(t-HIT)/.4);else gate.position.x=2;const lq=chk.q[8];lift.position.set(-5.4,t<lq.a?1.0:mix(1.0,4.03,seg(t,lq.a,lq.a+lq.d,sm)),0)}
  else if(set==='bend'){const f=t<L[23]-c?bA0:t<RA+.55?bA1:t<RUN-.05?bB:t<RUN2-.1?bR:t<at(27,14)?bR2:bR3;f(M,t);if(f===bR3){M.material=fancy[1].material;M.scale.setScalar(1.15)}const s=o=>(o.userData.y??=o.position.y);s(gA);s(gB);gA.visible=gB.visible=false;gA.position.x=2.6;
    const snap=(g,a,d)=>{const q=seg(t,a-.36,a,x=>x*x);g.visible=t>a-.36;g.position.x=g.userData.x0+d*2.6*(1-q)};gA.userData.x0=2.6;gB.userData.x0=-2.6;
    if(t<L[23]-c)snap(gA,RA0,1);else snap(gA,RA,1);if(t>L[24])snap(gB,RB,-1);const up=seg(t,OFF,OFF+.8);gA.position.y=gA.userData.y;gB.position.y=gB.userData.y;if(t>OFF&&t<L[27]-c){gA.position.y+=up*4;gA.rotation.z=up*.5}else gA.rotation.z=0;if(t>=L[27]-c)gA.visible=false;if(t>=L[25]-c)gB.visible=true}
  else if(set==='shelf'){M.visible=false;fancy.forEach((o,j)=>o.rotation.y=t*.7+j)}
  else if(set==='machine'){M.visible=false;let k=0;cols.forEach((x,ci)=>{for(let j=0;j<9;j++){mrun(ghost,(t*1.0+j*MT/9+ci*1.7)%MT);ghost.position.x+=x;ghost.updateMatrix();mBalls.setMatrixAt(k++,ghost.matrix)}});mBalls.instanceMatrix.needsUpdate=true}
  else if(set==='trio'){M.visible=false;book.visible=false;mapSign.visible=gate.visible=true;mapSign.position.y=1.4;gate.position.y=2.55;flag.visible=false;drawNote(3,1);lampM.color.set(0xfff3df)}
  if(set!=='trio'&&set!=='map')mapSign.visible=false;
  hud(t);r.render(scene,cam)}
mapSign.userData.y=1.4;gate.userData.y=2.55;
// captions: short phrases, on screen while they are spoken
const cap=document.getElementById('cap'),tl=gsap.timeline({paused:true}),SHOW=s=>s.replace('twenty twenty six','2026').replace('fifty three','53').replace('Sixty seven.','67 percent.').replace('thirty','30').replace('top five','top 5');
const chunks=[];lines.forEach(([, ,s],i)=>{const ws=s.split(' ');let st=0;ws.forEach((w,k)=>{const len=ws.slice(st,k+1).join(' ').length,rest=ws.slice(k+1),stop=rest.findIndex(x=>/[.?]$/.test(x)),left=rest.slice(0,stop+1).join(' ').length;if(k===ws.length-1||/[.?]$/.test(w)||(/,$/.test(w)&&len>14&&left>8)||(len>32&&left>16&&!/[,.?]$/.test(ws[k+1])&&!/^(twenty|thirty|fifty|out|of|the|a|an|its|their|your|one|and|to|in|on|at|if|had|is|it|can|can't|never|that|each|every)$/i.test(w))){chunks.push([W[i][st],k===ws.length-1?E[i]:W[i][k+1],SHOW(ws.slice(st,k+1).join(' '))]);st=k+1}})});
chunks.forEach(([a,b,s],i)=>{const d=document.createElement('div');d.textContent=s;cap.append(d);const end=i<chunks.length-1?Math.min(b+.35,chunks[i+1][0]-.05):b+.3;tl.set(d,{display:'inline-block'},Math.max(0,a-.05));tl.set(d,{display:'none'},end)});
tl.to({},{duration:.001},D-.001);
window.CUES={...CUE,cuts:CUTS,F1,F2,PASS,HIT,D};
window.addEventListener('hf-seek',e=>render(e.detail.time));render(0);
window.__timelines=window.__timelines||{};window.__timelines.main=tl;
