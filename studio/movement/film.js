await document.fonts.load("500 92px \"Inter Tight\"");
const T=THREE, D=14.4,B=window.BEATS, TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,p)=>a+(b-a)*p;
const io=p=>p<.5?8*p**4:1-(-2*p+2)**4/2, out=p=>1-(1-p)**4, sm=p=>p*p*(3-2*p);
const seg=(t,a,b,e=io)=>e(cl((t-a)/(b-a)));
let sd=9; const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};

const r=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,preserveDrawingBuffer:true});
r.setPixelRatio(1); r.setSize(1920,1080,false); r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.05;
r.shadowMap.enabled=true; r.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(28,1920/1080,.1,200);

// studio: a dark green room with three soft strips, reflected by the metal
const env=new T.Scene(); env.background=new T.Color(0x0b1712);
const strip=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
strip(5,12,-9,3,6,0xffe2b8,5.5);strip(2.2,14,8,1,7,0xffffff,5);strip(14,2.5,0,10,3,0xfff3e0,4.5);strip(9,3,2,-9,5,0xffe9cf,1.2);strip(8,8,0,2,-10,0xffd9a0,2.5);
const pm=new T.PMREMGenerator(r); scene.environment=pm.fromScene(env,.025).texture;
const key=new T.DirectionalLight(0xffe6c4,2.6); key.position.set(-5,7,9); key.castShadow=true; key.shadow.mapSize.set(4096,4096);
Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:30}); key.shadow.bias=-.0004; key.shadow.normalBias=.012; scene.add(key);

// finishes, painted as textures: Geneva stripes, circular graining, sunburst dial
const tex=(n,f,srgb)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.anisotropy=16;t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
scene.background=tex(1024,(g,n)=>{const q=g.createRadialGradient(n*.5,n*.42,0,n*.5,n*.5,n*.75);q.addColorStop(0,'#2f5a49');q.addColorStop(.55,'#1c3b30');q.addColorStop(1,'#10241d');g.fillStyle=q;g.fillRect(0,0,n,n);for(let i=0;i<60000;i++){g.fillStyle=`rgba(${rnd()>.5?255:0},${rnd()>.5?255:0},200,.02)`;g.fillRect(rnd()*n,rnd()*n,1,1)}},true);
const geneva=tex(1024,(g,n)=>{const k=8;for(let i=0;i<k;i++){const l=g.createLinearGradient(i*n/k,0,(i+1)*n/k,0);l.addColorStop(0,'#333');l.addColorStop(.9,'#ccc');l.addColorStop(1,'#333');g.fillStyle=l;g.fillRect(i*n/k,0,n/k+1,n)}for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rnd()>.5?255:0},128,128,.05)`;g.fillRect(rnd()*n,rnd()*n,1,30)}});
geneva.repeat.set(.42,.42);
const grain=tex(1024,(g,n)=>{g.fillStyle='#888';g.fillRect(0,0,n,n);g.translate(n/2,n/2);for(let i=0;i<900;i++){const v=90+rnd()*90|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=1.2;g.beginPath();g.arc(0,0,rnd()*n*.71,0,TAU);g.stroke()}});
const M=(color,rough,extra={})=>new T.MeshPhysicalMaterial({color,metalness:1,roughness:rough,...extra});
const brass=M(0xd9a441,.26), gilt=M(0xe6b866,.2), steel=M(0xd5d8da,.17), rhod=M(0xd2d4d2,.4,{bumpMap:geneva,bumpScale:1.2}),
 plateM=M(0x9b9e9c,.42,{bumpMap:grain,bumpScale:.5}), blue=M(0x1d3fa8,.2), caseM=M(0xe0b06a,.13), ruby=new T.MeshPhysicalMaterial({color:0xc4123a,roughness:.06,metalness:0,clearcoat:1,emissive:0x5a0014,emissiveIntensity:.6});

const ext=(s,d,b=.012)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:48});g.translate(0,0,-d/2);return g};
const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
const hole=(x,y,a)=>{const h=new T.Path();h.absarc(x,y,a,0,TAU,true);return h};
function gear(R,n,spokes,mat,d=.06){
  const s=new T.Shape(),h=TAU*R/n*.62;
  for(let i=0;i<n;i++){const a=i/n*TAU,p=TAU/n;[[0,R-h],[.2,R-h*.95],[.34,R-.1*h],[.42,R],[.58,R],[.66,R-.1*h],[.8,R-h*.95]].forEach(([k,q],j)=>{const x=Math.cos(a+k*p)*q,y=Math.sin(a+k*p)*q;i+j?s.lineTo(x,y):s.moveTo(x,y)})}
  const ro=R*.8-h*.4, ri=R*.24; 
  for(let i=0;i<spokes;i++){const a0=i/spokes*TAU,w=.085*R,pth=new T.Path(),aO=Math.asin(w/ro),aI=Math.asin(w/ri*.98);
    pth.absarc(0,0,ro,a0+aO,a0+TAU/spokes-aO,false);pth.absarc(0,0,ri,a0+TAU/spokes-aI,a0+aI,true);s.holes.push(pth)}
  const g=new T.Group();g.add(mesh(ext(s,d,.008),mat));
  const ax=mesh(new T.CylinderGeometry(.035,.035,.42,32),steel);ax.rotation.x=Math.PI/2;g.add(ax);
  const pin=mesh(ext(pinion(R*.17,10),.13,.004),steel);pin.position.z=.1;g.add(pin);return g}
function pinion(R,n){const s=new T.Shape();for(let i=0;i<n*4;i++){const a=i/(n*4)*TAU,q=(i%4<2)?R:R*.72;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(q,0)}return s}
const screw=(x,y,z)=>{const g=new T.Group(),s=new T.Shape();s.absarc(0,0,.085,0,TAU);const sl=new T.Path();sl.moveTo(-.07,-.012);sl.lineTo(.07,-.012);sl.lineTo(.07,.012);sl.lineTo(-.07,.012);s.holes.push(sl);
  const h=mesh(ext(s,.03,.008),blue);h.rotation.z=rnd()*3;g.add(h);const b=mesh(new T.CircleGeometry(.08,24),M(0x0a1440,.5));b.position.z=-.01;g.add(b);g.position.set(x,y,z);return g};
const jewel=(x,y,z)=>{const g=new T.Group();const c=mesh(new T.TorusGeometry(.085,.02,16,40),gilt);const j=mesh(new T.TorusGeometry(.05,.032,16,40),ruby);g.add(c,j);g.position.set(x,y,z);return g};

// The stack. home = assembled depth, spread = how far it travels when exploded.
const watch=new T.Group();scene.add(watch);const layers=[];
const layer=(home,spread,tl,...o)=>{const g=new T.Group();g.add(...o);watch.add(g);layers.push({g,home,spread,tl});return g};
const ring=(R,r0,d,m,b=.02)=>{const s=new T.Shape();s.absarc(0,0,R,0,TAU);s.holes.push(hole(0,0,r0));return mesh(ext(s,d,b),m)};

// mainplate
{const s=new T.Shape();s.absarc(0,0,1.9,0,TAU);[[-.75,.55,.12],[.55,.8,.1],[.95,-.35,.12],[-.3,-.95,.42],[0,0,.1],[-1.2,-.4,.09],[.35,-1.45,.08]].forEach(a=>s.holes.push(hole(...a)));
 layer(-.1,-.1,0,mesh(ext(s,.13,.02),plateM),jewel(-.75,.55,.08),jewel(.55,.8,.08),jewel(.95,-.35,.08),jewel(-1.2,-.4,.08));}
// going train: tooth counts give the true speed ratios
const GEARS=[{x:-.75,y:.55,R:.78,n:80,sp:5,m:brass,w:-.10},{x:.24,y:.78,R:.52,n:64,sp:4,m:gilt,w:.32},{x:.93,y:.12,R:.5,n:60,sp:5,m:brass,w:-.62},{x:.86,y:-.72,R:.38,n:48,sp:4,m:gilt,w:1.25}];
const trains=GEARS.map((q,i)=>{const g=gear(q.R,q.n,q.sp,q.m);g.position.set(q.x,q.y,0);layer(.09+(i%2)*.09,.75+i*.42,.12+i*.05,g);return g});
// balance: rim, spokes, timing screws, hairspring
const bal=new T.Group();{bal.add(mesh(new T.TorusGeometry(.56,.045,20,120),gilt));for(let i=0;i<3;i++){const b=mesh(new T.BoxGeometry(1.1,.06,.035),gilt);b.rotation.z=i*Math.PI/3;bal.add(b)}
 for(let i=0;i<12;i++){const a=i/12*TAU,c=mesh(new T.CylinderGeometry(.035,.035,.08,20),steel);c.position.set(Math.cos(a)*.63,Math.sin(a)*.63,0);c.rotation.z=a+Math.PI/2;bal.add(c)}}
class Sp extends T.Curve{constructor(k){super();this.k=k}getPoint(u){const a=u*TAU*7,q=(.07+u*.36)*(1+this.k*.05*Math.sin(u*Math.PI));return new T.Vector3(Math.cos(a+this.k*(1-u)*.9)*q,Math.sin(a+this.k*(1-u)*.9)*q,.07)}}
const spring=new T.Mesh(new T.BufferGeometry(),blue);const balG=new T.Group();balG.add(bal,spring);balG.position.set(-.42,-.92,0);layer(.2,2.7,.4,balG);
// bridges with Geneva stripes, screws and rubies
const bridge=(pts,holes)=>{const s=new T.Shape();const v=pts.map(p=>new T.Vector2(...p));const c=new T.SplineCurve([...v,v[0]]);s.setFromPoints(c.getPoints(90));holes.forEach(h=>s.holes.push(hole(...h,.05)));return mesh(ext(s,.11,.022),rhod)};
layer(.42,3.3,.5,bridge([[-1.62,.5],[-1.2,1.25],[-.4,1.62],[.15,1.35],[-.02,.6],[-.45,.05],[-1.2,-.05]],[[-.75,.55]]),jewel(-.75,.55,.07),screw(-1.3,.55,.09),screw(-.45,1.38,.09),screw(-.3,.32,.09));
layer(.42,3.75,.56,bridge([[.3,1.55],[1.05,1.3],[1.62,.55],[1.68,-.4],[1.3,-1.1],[.7,-1.15],[.55,-.5],[.62,.25],[.22,.8]],[[.93,.12],[.86,-.72]]),jewel(.24+.31,.88,.07),jewel(.93,.12,.07),jewel(.86,-.72,.07),screw(1.45,.1,.09),screw(1.05,1.05,.09),screw(1.2,-.95,.09));
layer(.45,4.2,.62,bridge([[-1.45,-1.0],[-1.0,-.74],[-.42,-.72],[-.2,-.92],[-.42,-1.12],[-1.0,-1.1],[-1.35,-1.25]],[[-.42,-.92]]),jewel(-.42,-.92,.07),screw(-1.2,-.98,.09));
// case ring and lugs
{const pr=[[1.95,-.62],[2.2,-.6],[2.34,-.42],[2.38,-.05],[2.34,.34],[2.2,.5],[1.97,.54]].map(p=>new T.Vector2(...p));const lg=new T.LatheGeometry(pr,180);lg.rotateX(Math.PI/2);const cs=mesh(lg,caseM);caseM.side=T.DoubleSide;const g=[cs];
 for(const sx of[-1,1])for(const sy of[-1,1]){const s=new T.Shape();s.moveTo(-.2,0);s.lineTo(.2,0);s.quadraticCurveTo(.2,.7,.05,1.02);s.quadraticCurveTo(-.12,1.1,-.17,.95);s.lineTo(-.2,0);const l=mesh(ext(s,.36,.05),caseM);l.position.set(sx*1.33,sy*1.72,-.12);if(sy<0)l.rotation.x=Math.PI;l.scale.x=sx;g.push(l)}
 const cr=mesh(ext(pinion(.27,26),.3,.02),caseM);cr.rotation.y=Math.PI/2;cr.position.set(-2.56,0,0);g.push(cr);layer(0,-2.1,.0,...g);}
// dial side faces -z
const face=new T.Group();
const dialT=tex(2048,(g,n)=>{g.fillStyle='#e9dfc8';g.fillRect(0,0,n,n);g.translate(n/2,n/2);for(let i=0;i<2600;i++){g.strokeStyle=`rgba(${rnd()>.5?'255,250,235':'120,96,60'},.05)`;g.lineWidth=2;const a=rnd()*TAU;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*n,Math.sin(a)*n);g.stroke()}
 g.strokeStyle=g.fillStyle='#1c2a23';for(let i=0;i<60;i++){g.save();g.rotate(i/60*TAU);g.lineWidth=i%5?5:11;g.beginPath();g.moveTo(0,-n*.468);g.lineTo(0,-n*(i%5?.446:.432));g.stroke();g.restore()}
 g.textAlign='center';g.font='560 120px "Inter Tight"';g.letterSpacing='10px';g.fillText('Orrin',5,-n*.2);
 g.lineWidth=3;g.beginPath();g.arc(0,n*.225,n*.112,0,TAU);g.stroke();for(let i=0;i<60;i+=5){g.save();g.translate(0,n*.225);g.rotate(i/60*TAU);g.beginPath();g.moveTo(0,-n*.108);g.lineTo(0,-n*.094);g.stroke();g.restore()}},true);
const dial=mesh(new T.CircleGeometry(1.94,160),new T.MeshPhysicalMaterial({map:dialT,roughness:.42,metalness:.15,clearcoat:.4,clearcoatRoughness:.3}));face.add(dial);
for(let i=0;i<12;i++){if(i===6)continue;const a=i/12*TAU,b=mesh(ext((()=>{const s=new T.Shape();s.moveTo(-.035,-.17);s.lineTo(.035,-.17);s.lineTo(.045,.17);s.lineTo(-.045,.17);return s})(),.05,.012),caseM);b.position.set(Math.sin(a)*1.5,Math.cos(a)*1.5,.05);b.rotation.z=-a;if(!i)b.scale.x=2;face.add(b)}
const hand=(L,w,z)=>{const s=new T.Shape();s.moveTo(-w*.6,-.24);s.lineTo(w*.6,-.24);s.lineTo(w,.1);s.lineTo(w*.25,L);s.lineTo(-w*.25,L);s.lineTo(-w,.1);const g=new T.Group();g.add(mesh(ext(s,.025,.012),M(0x16302a,.22)));g.position.z=z;return g};
const hH=hand(.92,.075,.13),hM=hand(1.4,.058,.18);const hS=new T.Group();{const s=hand(.38,.02,.07);s.children[0].material=M(0xb4321f,.3);hS.add(s);hS.position.y=-.9*.97}
const cap=mesh(new T.CylinderGeometry(.075,.075,.26,40),caseM);cap.rotation.x=Math.PI/2;cap.position.z=.1;face.add(hH,hM,hS,cap);
face.rotation.y=Math.PI;layer(-.24,-1.15,.2,face);
const glass=mesh(new T.SphereGeometry(6,96,48,0,TAU,0,.325),new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.09,roughness:.02,metalness:0,clearcoat:1,envMapIntensity:1.6}));
glass.castShadow=false;const gg=new T.Group();glass.rotation.x=-Math.PI/2;glass.position.z=5.66;gg.add(glass);const bz=ring(2.2,1.93,.16,caseM,.05);bz.position.z=-.0;gg.add(bz);gg.rotation.y=0;
const gl2=new T.Group();gl2.add(gg);gg.rotation.y=0;glass.position.z=-(-5.66);glass.rotation.x=-Math.PI/2;glass.position.z=5.66;gl2.position.z=0;
layer(-.56,-3.2,.72,gl2);

const comp=new T.EffectComposer(r,new T.WebGLRenderTarget(1920,1080,{type:T.HalfFloatType,samples:8}));
comp.addPass(new T.RenderPass(scene,cam));const bok=new T.BokehPass(scene,cam,{focus:5,aperture:.0006,maxblur:.008});comp.addPass(bok);
comp.addPass(new T.UnrealBloomPass(new T.Vector2(960,540),.035,.35,1.6));comp.addPass(new T.OutputPass());

// camera keys: t, position, target, fov, focus aperture
const K=[[0,[-2.2,-2.6,4.9],[-.3,-.35,1.6],24,.0022],[3.6,[.9,-3.1,6.6],[.15,.1,2.0],26,.0016],[7.0,[13.4,-2.2,4.4],[0,-.42,.55],31,.0002],[10.2,[9.4,-3.2,8.2],[0,0,.1],24,.0002],[11.7,[8.6,-.6,-9.4],[0,-.3,-.1],25,.0001],[13.2,[-1.7,.9,-14.2],[0,-.62,-.2],27,.0001],[16,[-.55,.35,-14.6],[0,-.64,-.2],27,.0001]];
const V=(a,b,c,d,p)=>{const p2=p*p,p3=p2*p;return .5*((2*b)+(-a+c)*p+(2*a-5*b+4*c-d)*p2+(-a+3*b-3*c+d)*p3)};
function camAt(t){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const p=sm(cl((t-K[i][0])/(K[i+1][0]-K[i][0])))*.55+cl((t-K[i][0])/(K[i+1][0]-K[i][0]))*.45;const g=j=>K[cl(j,0,K.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);
  const v=k=>[0,1,2].map(q=>V(a[k][q],b[k][q],c[k][q],d[k][q],p));cam.position.set(...v(1));cam.up.set(0,1,0);cam.lookAt(...v(2));cam.fov=mix(b[3],c[3],p);cam.updateProjectionMatrix();
  bok.uniforms.focus.value=cam.position.distanceTo(new T.Vector3(...v(2)));bok.uniforms.aperture.value=mix(b[4],c[4],p)}
// the edit: [first beat, story time from, to, own camera or the long move]. Story time drives the parts and light; t drives the ticking.
const EDIT=[[0,0,.9,[[-2.2,-2.6,4.9],[-1.5,-2.3,4.2],[-.35,-.7,.4],24,.0012]],[3,.9,1.4,[[-1.5,3.0,2.3],[-.7,3.2,2.2],[.35,.45,.15],24,.0012]],[5,13.4,14,[[-1.7,1.5,-3.1],[-1.1,1.8,-3.4],[0,.75,-.3],26,.0008]],[7,3.9,7.2],[13,7.3,10.3],[17,10.7,12.7],[19,13,16]];
function shot(t){let i=0;while(i<EDIT.length-1&&t>=B[EDIT[i+1][0]])i++;const a=B[EDIT[i][0]],b=i<EDIT.length-1?B[EDIT[i+1][0]]:D,p=cl((t-a)/(b-a));return[mix(EDIT[i][1],EDIT[i][2],i>2?sm(p)*.35+p*.65:p),EDIT[i][3],p]}
function own([a,b,l,f,ap],p){cam.position.set(...a.map((v,i)=>mix(v,b[i],p)));cam.up.set(0,1,0);cam.lookAt(...l);cam.fov=f;cam.updateProjectionMatrix();bok.uniforms.focus.value=cam.position.distanceTo(new T.Vector3(...l));bok.uniforms.aperture.value=ap}
const BEAT=(B[16]-B[0])/16;
function render(now){
  const[t,mine,p]=shot(now);mine?own(mine,p):camAt(t);
  const open=1; layers.forEach(l=>{const s=7.3+l.tl*2.6;const e=mix(mix(.62,1,seg(t,2.6,6.2)),0,seg(t,s,s+1.25,p=>p<1?1-(1-p)**5*(1+0*p):1));l.g.position.z=l.home+l.spread*e});
  GEARS.forEach((q,i)=>trains[i].rotation.z=q.w*now*1.5);
  const k=Math.sin(now/BEAT*TAU);bal.rotation.z=k*1.9;spring.geometry.dispose();spring.geometry=new T.TubeGeometry(new Sp(k),420,.0085,6);
  const secs=30+now; hM.rotation.z=-(9+secs/60)/60*TAU; hH.rotation.z=-(10+9.5/60)/12*TAU; hS.rotation.z=-(Math.floor(secs*6)/6)/60*TAU;
  scene.environmentRotation.set(0,mix(0,.7,cl(t/11))+seg(t,11,16,sm)*1.5,seg(t,10.5,16,sm)*.8);
  key.intensity=2.6*(1-.88*seg(t,2.1,3.0,sm)*(1-seg(t,4.4,5.6,sm))); // flag the key while the flat bridges face it
  key.position.set(mix(-5,-6,seg(t,9,12)),7,mix(9,-9,seg(t,9.5,12.2)));
  comp.render();
}
const tl=gsap.timeline({paused:true});
const words=(id,at,off)=>{const s=document.querySelectorAll(id+' span');tl.fromTo(s,{opacity:0,filter:'blur(9px)'},{opacity:1,filter:'blur(0px)',duration:.32,stagger:.1,ease:'power3.out'},at);if(off)tl.to(s,{opacity:0,filter:'blur(8px)',duration:.24,stagger:.03,ease:'power2.in'},off)};
words('#l1',B[8]+.35,B[13]-.15);words('#l2',B[19]+.2);
tl.to({},{duration:.001},D-.001);
window.addEventListener('hf-seek',e=>render(e.detail.time));
render(0);
window.__timelines=window.__timelines||{};window.__timelines.main=tl;
