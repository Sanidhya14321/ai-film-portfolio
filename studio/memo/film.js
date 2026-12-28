// MeMo: Memory as a Model, drawn in hairline's isometric line style (kernel: assets/lib/hairline-kernel.js, MIT). White marks what matters now; yellow is always the memory model.
// Sources for every figure: audio/make_vo.py.
await Promise.all([300,400,450].map(w=>document.fonts.load(w+' 40px Geist')));
const {Cam,proj,facing,rings,prism,rrect,ringAt,run,hull,poly,open,fillet,EASE_LIFT:lift}=HL;
const D=139.5,root=document.getElementById('root'),WD=+root.dataset.width,HT=+root.dataset.height,TALL=HT>WD,cv=document.getElementById('cv'),g=cv.getContext('2d');cv.width=WD;cv.height=HT;if(TALL)root.classList.add('tall');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,go=(t,a,d=.7)=>lift(cl((t-a)/d)),q2=Math.SQRT1_2;
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const {lines,words}=window.VO,W=[];{let i=0;for(const[, ,s]of lines){const ws=s.split(' ');W.push(ws.map((w,k)=>[w.toLowerCase(),words[i+k].s]));i+=ws.length}}
const L=lines.map(l=>l[0]),E=lines.map(l=>l[1]),wd=(i,w,n=0)=>{const m=W[i].filter(x=>x[0].startsWith(w))[n];if(!m)throw Error(`line ${i} has no "${w}"`);return m[1]};
const CUE={},cue=(n,...t)=>{for(const x of t)(CUE[n]??=[]).push(x);return t[0]};
const BG='#101114',HI='#f4f4f2',ED='#b4b6bd',MD='#7d808b',LO='#4a4e58',YE='#ffcf3f',YD='#8a7230';

// The camera turns a few degrees in every shot, so nothing stands still.
// ---- drawing. World: x runs down-right, y down-left, z up. at(u,v) places things by screen directions: u right, v towards the viewer.
let P,F,SC=6;const C=Cam(45,.5,1);F=facing(C);
const at=(u,v=0)=>[(u+v)*q2,(v-u)*q2],pair=d=>TALL?[at(0,-d*1.15),at(0,d*1.15)]:[at(-d),at(d)],lerp2=(a,b,p)=>[mix(a[0],b[0],p),mix(a[1],b[1],p)];
const path=(d,c,w=1,fill=BG,dash)=>{const p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(c){g.strokeStyle=c;g.lineWidth=2.7*w;g.setLineDash(dash?[3,8]:[]);g.stroke(p)}};
const A=(a,f)=>{if(a<=.004)return;const o=g.globalAlpha;g.globalAlpha=o*cl(a);f();g.globalAlpha=o};
// a rounded solid standing on z0: silhouette, one dim crease
const box=(x,y,w,d,z0,z1,o={})=>{const[r,i]=rings(x-w/2,y-d/2,x+w/2,y+d/2,o.r??2,Math.min(o.b??1,w/3,d/3)),s=prism(P,F,r,i,z0,Math.max(z1,z0+.01));path(s.sil,o.c??ED,o.w,o.nf?null:BG,o.dash);if(!o.dash&&!o.nc)path(s.crease,o.k??LO,.9,null)};
const ln=(a,b,c=LO,o={})=>path(open([P(...a),P(...b)]),c,o.w??1,null,o.dash);
const dot=(x,y,z,r,c=HI)=>{const p=P(x,y,z);g.fillStyle=c;g.beginPath();g.ellipse(p[0],p[1],r*SC,r*SC*.5,0,0,7);g.fill()};
const text=(s,p,z,c=ED,w=400,al='center')=>{g.font=`${w} ${z}px Geist`;g.fillStyle=c;g.textAlign=al;g.fillText(s,p[0],p[1])};
// a flat tile with ruled lines on its face
const tile=(x,y,w,d,z,o={})=>{const h=o.h??1.6;box(x,y,w,d,z,z+h,{r:1.6,b:.9,...o});if(o.dash)return;const n=o.n??2;for(let i=0;i<n;i++){const v=y-d/2+d*(i+1)/(n+1),e=(i===n-1&&n>1)?.55:1;ln([x-w/2+2.2,v,z+h],[x-w/2+2.2+(w-4.4)*e,v,z+h],o.lc??MD,{w:.9})}};
// a question and its answer: ruled half, dotted half
const qa=(x,y,z,o={})=>{const w=o.s??11,d=w*.62,h=1.8;box(x,y,w,d,z,z+h,{r:1.4,b:.8,...o});if(o.dash)return;ln([x+w*.1,y-d/2+.6,z+h],[x+w*.1,y+d/2-.6,z+h],o.k??LO,{w:.9});ln([x-w*.36,y,z+h],[x-w*.04,y,z+h],o.lc??MD);dot(x+w*.3,y,z+h,w*.075,o.dc??o.c??ED)};
// an index card standing in its own plane, leaning th degrees
const CW=70,CH=46,cardShape=i=>fillet([[0,0],[CW,0],[CW,CH],[[5,26,47][i%3]+18,CH],[[5,26,47][i%3]+18,CH+6],[[5,26,47][i%3],CH+6],[[5,26,47][i%3],CH],[0,CH]],[1,1,3,1.6,2.2,2.2,1.6,3]);const SHAPES=[0,1,2].map(cardShape);
const card=(x,y,z,i,th,o={})=>{const s=Math.sin(th*Math.PI/180),c=Math.cos(th*Math.PI/180),f=(u,v,b=0)=>P(x-CW/2+u,y+v*s-b*c,z+v*c+b*s);path(poly(SHAPES[i%3].map(p=>f(p[0],p[1],1.4))),o.k??LO,1);path(poly(SHAPES[i%3].map(p=>f(...p))),o.c??ED,1,BG,o.dash);if(o.dash)return;path(open([f(6,CH-9),f(CW-22,CH-9)]),o.c??MD,1,null);for(let k=0;k<4;k++)path(open([f(6,CH-16-k*6),f(k===3?38:CW-6,CH-16-k*6)]),LO,1,null)};
// the tray of documents. pick: [[time, card]...]; sink lowers the cards into the tray
const GAP=11,N=8,chain=(t,v,ev,i)=>ev.reduce((v,[a,j,f])=>mix(v,f(i,j),go(t,a+Math.abs(i-(j<0?3:j))*.035)),v);
const tray=(x,y,t,pick=[],o={})=>{const x0=x-CW/2-5,x1=x+CW/2+5,y0=y-GAP*3.5-8,y1=y+GAP*3.5+8,H=17,ou=rrect(x0,y0,x1,y1,6,6),inn=rrect(x0+2.2,y0+2.2,x1-2.2,y1-2.2,4,6),LR=p=>p[0][0]<=p[p.length-1][0]?p:p.slice().reverse(),c=o.c??ED;
  path(poly(hull(ringAt(P,ou,0).concat(ringAt(P,ou,H)))),c,1,BG,o.dash);if(o.dash)return;path(poly(ringAt(P,inn,H)),MD,1,null);path(open(ringAt(P,run(inn,q=>!F(q)),3)),LO,1,null);{const q=run(inn,q=>!F(q));for(const k of[0,q.length>>1,q.length-1])ln([q[k].u,q[k].v,3],[q[k].u,q[k].v,H])}g.save();if(o.sink?.(0)>.02)g.clip(new Path2D(poly(hull(ringAt(P,ou,1).concat(ringAt(P,ou,200))))));
  const ang=pick.map(([a,j])=>[a,j,(i,j)=>j<0?-12:i<j?-24:i>j?18:0]),up=pick.map(([a,j])=>[a,j,(i,j)=>i===j?15:0]),last=pick.filter(p=>t>=p[0]).at(-1)?.[1]??-1;
  for(let i=0;i<N;i++){const s=o.sink?o.sink(i):0;if(s<1)A(1-s*s,()=>card(x,y+(i-3.5)*GAP,chain(t,0,up,i)-s*40,i,chain(t,-12,ang,i),{c:i===last?HI:ED}))}
  g.restore();const iF=LR(ringAt(P,run(inn,F),H)),oT=LR(ringAt(P,run(ou,F),H)),oB=LR(ringAt(P,run(ou,F),0));
  path(poly([...iF,oT.at(-1),...oB.slice().reverse(),oT[0]]),null);path(open(oT),LO,1,null);path(open(iF),MD,1,null);path(open([oT[0],...oB,oT.at(-1)]),c,1,null)};
// the memory model: a field of weights that moves. amp scales the heights, act lights it
const H0=(i,j,t,n)=>9+7*Math.exp(-((i-n*.3)**2+(j-n*.62)**2)/(n*.7))+11*Math.exp(-((i-n*.72)**2+(j-n*.3)**2)/(n*.8))+2.2*Math.sin(i*1.3+j*.9+t*1.5);
const mem=(x,y,t,o={})=>{const n=o.n??7,cs=o.cs??9,w=n*cs;box(x,y,w+7,w+7,0,4,{r:5,c:o.c??YE,k:YD});for(let s=0;s<2*n-1;s++)for(let i=Math.max(0,s-n+1);i<=Math.min(n-1,s);i++){const j=s-i,h=Math.max(.3,(o.h??H0)(i,j,t,n)*(o.amp?o.amp(i,j):1));box(x+(i-(n-1)/2)*cs,y+(j-(n-1)/2)*cs,cs-1.7,cs-1.7,4,4+h,{r:1.6,b:.9,c:o.c??YE,k:YD,w:.92})}};
// a frozen language model: stacked layers
const llm=(x,y,o={})=>{const n=o.n??6,w=o.s??58,st=o.st??8,z=o.z??0;for(let i=0;i<n;i++){const dz=o.dz?o.dz(i):0,z0=z+i*st+dz,top=i===n-1;A(o.a?o.a(i):1,()=>{box(x,y,w,w,z0,z0+st*.58,{r:6,b:1.7,c:top?(o.c??HI):ED});if(top)for(let a=0;a<5;a++)for(let b=0;b<5;b++)dot(x+(a-2)*w*.15,y+(b-2)*w*.15,z0+st*.58,.75,o.lit&&(a+b)%3===0?HI:MD)})}};
const flow=(a,b,c=MD)=>ln([...a,0],[...b,0],c,{dash:1,w:1.1});
// tiles that travel from a to b one after another
const stream=(t,t0,t1,a,b,f,every=.22,dur=1.1)=>{const n=Math.floor((t1-t0)/every);for(let k=0;k<n;k++){const p=(t-t0-k*every)/dur;if(p>0&&p<1){const q=p*p*(3-2*p),m=lerp2(a,b,mix(.29,.73,q));A(Math.min(p*7,(1-p)*7,1),()=>f(m[0],m[1],6*Math.sin(Math.PI*p),k))}}};
// bars: [label, value, was?, colour]
const bars=(t,t0,rows,o={})=>{const m=rows.length,k=o.k??.95,gap=o.gap??(TALL?29:34);rows.forEach(([lab,v,c,old,tag],i)=>{const u=(i-(m-1)/2)*gap,x=u*Math.cos(C.az),y=-u*Math.sin(C.az),a=t0+(o.each?o.each[i]:i*.09),p=go(t,a,.9),wz=o.w??13;let h=v;if(old!=null)h=mix(old,v,go(t,o.t2,.9));const z=h*k*p;
  if(o.ref)A(go(t,o.refT),()=>box(x,y,wz,wz,0,o.ref*k,{r:2.4,c:MD,dash:1,nf:1}));if(old!=null)A(go(t,o.t2-.1),()=>box(x,y,wz,wz,0,old*k,{r:2.4,c:MD,dash:1,nf:1}));
  A(p*3,()=>box(x,y,wz,wz,0,z,{r:2.4,b:1.2,c:c===YE?YE:i===o.hi?HI:c??ED,k:c===YE?YD:LO}));
  const q=P(x,y,z+(tag?0:0)),b=P(x+wz/2,y+wz/2,0);A(p,()=>{text((h*p).toFixed(1),[q[0],q[1]-wz*SC*.42],TALL?40:42,c===YE?YE:HI,400);lab.split('\n').forEach((s,j)=>text(s,[b[0],b[1]+44+j*34],TALL?26:30,c===YE?YE:ED))})})};

// ---- shots: [start, S0, S1, [u,v,z] start, [u,v,z] end, draw, {tall size, tall focus}]
const X=[],shot=(a,s0,s1,c0,c1,f,o={})=>X.push({a,s0,s1,c0,c1,f,...o}),c=.07;
const HUD=[],hud=(a,b,big,sub='',o={})=>HUD.push([a,b,big,sub,o]);

{ // 0 RAG
  const pk=[[wd(0,'rag'),5],[wd(0,'retr'),2],[wd(0,'gen')-.1,4]];cue('card',...pk.map(p=>p[0]));shot(0,6.5,7,[-14,0,27],[-14,0,28],t=>tray(0,0,t,pk),{k:.72});hud(wd(0,'rag')-.05,L[1]-c,'RAG','Retrieval-augmented generation');
}{ // 1 chunk and index
  const cu=wd(1,'cut'),ix=wd(1,'ind');cue('cut',cu);cue('settle',ix);
  shot(L[1]-c,11,9.4,[0,0,2],[0,0,2],t=>{const s=go(t,cu,.7);for(let i=0;i<5;i++)for(let j=0;j<5;j++){const dl=(Math.abs(i-2)+Math.abs(j-2))*.04,h=go(t,ix+dl,.6),x=(i-2)*(12+s*4),y=(j-2)*(12+s*4);if(s<.02)continue;box(x,y,12-.6*s,12-.6*s,0,1.6+h*7,{r:mix(.3,1.8,s),b:.9});A(1-h,()=>{ln([x-4,y-2.4,1.6],[x+4,y-2.4,1.6],MD);ln([x-4,y+2.4,1.6],[x+3,y+2.4,1.6],MD)});A(h,()=>dot(x,y,8.6,1.1,ED))}
    if(s<.02){box(0,0,60,60,0,1.6,{r:4,b:1.4,c:HI});for(let i=0;i<5;i++)for(let j=0;j<5;j++){const x=(i-2)*12,y=(j-2)*12;ln([x-4,y-2.4,1.6],[x+4,y-2.4,1.6],MD);ln([x-4,y+2.4,1.6],[x+3,y+2.4,1.6],MD)}}},{k:.72});hud(cu,ix-.05,'Chunk');hud(ix-.05,L[2]-c,'Index');
}{ // 2 query, retrieve, read
  const qd=wd(2,'question')+.1,cc=wd(2,'closest'),ou=wd(2,'out'),rd=wd(2,'reads'),near=[[3,2],[2,3],[3,3]],[a,b]=pair(50);cue('drop',qd+.3);cue('rise',cc);cue('slide',ou);cue('land',rd-.25);
  shot(L[2]-c,6.4,6.9,[0,0,10],[4,0,10],t=>{const lead=TALL?-1:0;const fld=()=>{for(let s=0;s<13;s++)for(let i=Math.max(0,s-6);i<=Math.min(6,s);i++){const j=s-i,k=near.findIndex(n=>n[0]===i&&n[1]===j),x=a[0]+(i-3)*10,y=a[1]+(j-3)*10,d=Math.hypot(i-2.7,j-2.7),wv=Math.max(0,1-Math.abs(go(t,qd+.3,.9)*6-d))*(t>qd+.3?1:0);if(k<0||t<ou+k*.12)box(x,y,8.2,8.2,0,7+(k>=0?go(t,cc+k*.09)*9:0)+wv*1.6,{r:1.5,b:.8,c:k>=0&&t>cc?HI:wv>.3?ED:MD});if(k<0||t<ou+k*.12)dot(x,y,7+(k>=0?go(t,cc+k*.09)*9:0)+wv*1.6,.8,k>=0&&t>cc?HI:LO)}
      const p=go(t,qd,.32);if(t>qd-.05&&t<cc+.2)A(1-go(t,cc,.2),()=>{const z=mix(60,18,p*p);ln([a[0]-3,a[1]-3,z],[a[0]-3,a[1]-3,8],LO,{dash:1});box(a[0]-3,a[1]-3,6,6,z-3,z+3,{r:3,b:.8,c:HI})})};
    const ex=()=>llm(b[0],b[1],{n:6,s:46,lit:t>rd-.2,c:t>rd-.2?HI:ED});const mv=()=>near.forEach((n,k)=>{const t0=ou+k*.12;if(t<t0)return;const p=go(t,t0,1.0),x=a[0]+(n[0]-3)*10,y=a[1]+(n[1]-3)*10,e=[b[0]+(k-1)*10,b[1]+(k-1)*-0];const m=lerp2([x,y],e,p);if(p<.995)A(1-go(t,rd-.1,.3),()=>box(m[0],m[1],8.2,8.2,mix(9,54,Math.sin(p*Math.PI/2)),mix(16,60,Math.sin(p*Math.PI/2)),{r:1.5,b:.8,c:HI}));else A(1-go(t,rd,.4),()=>box(m[0],m[1],8.2,8.2,54-go(t,rd,.4)*8,60-go(t,rd,.4)*8,{r:1.5,b:.8,c:HI}))});fld();ex();mv()},{k:.86});
  hud(qd,cc-.05,'Query');hud(cc-.05,wd(2,'and')-.05,'Retrieve',"the closest chunks");hud(wd(2,'and')-.05,L[3]-c,'Read');
}{ // 3 noise
  const g1=wd(3,'good');cue('dim',g1+.1,g1+.45);shot(L[3]-c,12.4,13.6,[0,0,4],[0,0,4],t=>{for(let k=0;k<3;k++){const bad=k!==1,p=bad?go(t,g1+(k?.45:.1),.5):0,[x,y]=TALL?at(0,(k-1)*46):at((k-1)*46,0);if(p>.5)box(x,y,24,24,0,1.2,{r:3.4,dash:1,c:MD});else A(1-p*1.6,()=>{tile(x,y,24,24,3*(1-p),{h:9*(1-p)+1,n:5,r:3.4,c:HI})});if(!bad){const u=go(t,g1+.5,.6);if(u>0)box(x,y,24,24,0,12,{r:3.4,nf:1,nc:1,c:HI,w:1.3})}}},{k:.62});hud(g1,L[4]-c,'Retrieval noise','two of three chunks are irrelevant');
}{ // 4 paper
  shot(L[4]-c,8.6,9.6,[0,0,3],[0,0,3],t=>{const p=go(t,L[4]-c,.8);for(let k=3;k>=0;k--)box(0,0,50,66,(3-k)*2.4*p,(3-k)*2.4*p+1.2,{r:2,b:1.6,c:k?MD:HI});const z=7.2*p+1.2;ln([-19,-25,z],[13,-25,z],HI,{w:1.6});ln([-19,-19,z],[2,-19,z],ED);for(const x0 of[-19,2])for(let i=0;i<9;i++){const q=go(t,L[4]+.15+i*.05,.5);ln([x0,-10+i*4.4,z],[x0+17*q*(i===8?.6:1),-10+i*4.4,z],LO)}},{k:.74});cue('paper',L[4]+.05);hud(L[4]+.1,L[5]-c,'arXiv 2605.15156','May 2026',{z:TALL?92:110});
}{ // 5 train a second model
  const s0=wd(5,'search'),tr=wd(5,'train'),sm=wd(5,'smaller'),as=wd(5,'ask'),[a,b]=pair(56);cue('sink',s0+.1);cue('stream',tr);cue('ask',as);
  shot(L[5]-c,5.6,6,[0,0,20],[2,0,18],t=>{flow(a,b);tray(a[0],a[1],t,[[L[5],3],[s0,-1]],{c:MD,sink:i=>cl(go(t,tr+i*.12,1.4))});stream(t,tr+.1,as-.2,a,b,(x,y,z)=>qa(x,y,z+3,{c:HI}),.2,1.1);mem(b[0],b[1],t,{amp:(i,j)=>go(t,sm-.2+(Math.abs(i-3)+Math.abs(j-3))*.07,.9)});if(t>as-.1){const p=go(t,as,.7);A(1-go(t,as+.7,.3),()=>box(b[0],b[1],7,7,mix(70,30,p),mix(77,37,p),{r:3.5,b:.8,c:HI}))}},{k:.8});
  hud(tr,as-.1,'Train','a second, smaller model');hud(as-.1,L[6]-c,'Then ask it');
}{ // 6 title
  shot(L[6]-c,8,9,[-14,0,16],[-14,0,15],t=>mem(0,0,t,{n:9,amp:(i,j)=>1+.5*Math.exp(-((Math.hypot(i-4,j-4)-(t-L[6]-.3)*5)**2)/2)}),{k:.62});cue('title',wd(6,'memo')-.02);hud(wd(6,'memo')-.05,L[7]-c,'MeMo','Memory as a Model',{z:TALL?200:220});
}{ // 7-8 generator
  const cv0=L[8],belt=(x0,x1,o)=>box((x0+x1)/2,0,x1-x0,36,0,4,{r:5,c:MD,...o}),q0=wd(8,'question')-.3;
  shot(L[7]-c,5.6,6,[0,0,12],[4,0,12],t=>{belt(-120,130);const v=26;for(let k=-1;k<9;k++){const x=-150+k*34+(t-L[7])*v;if(x>-118&&x<8)A(cl((x+118)/12),()=>{box(x,0,20,26,4,5.6,{r:1.6,b:1,c:HI});for(let i=0;i<5;i++)ln([x-7,-9+i*4.4,5.6],[x+(i===4?1:7),-9+i*4.4,5.6],MD)})}
    box(0,0,46,52,0,44,{r:7,b:2,c:HI});for(let i=0;i<5;i++){const on=Math.floor(t*7)%5===i;dot(-12+i*6,16,44,1,on?HI:LO)}
    path(poly([P(23,-15,5),P(23,15,5),P(23,15,14),P(23,-15,14)]),ED,1);
    for(let k=0;k<80;k++){const x=10+(t-q0)*v-k*6.6;if(t<q0||x<24||x>122)continue;A(cl((122-x)/12)*cl((x-22)/5),()=>qa(x,((k*2)%5-2)*5.6,4,{s:8,c:HI}))}},{k:.66});cue('belt',q0);
  hud(L[7],L[8]-c,'1. Build');hud(wd(8,'gen'),q0+.2,'Generator','a language model');hud(q0+.2,L[9]-c,'Q&A pairs','written from the documents');
}{ // 9 five steps, one row
  const ST=[wd(9,'extracts'),wd(9,'merges'),wd(9,'checks'),wd(9,'adds'),wd(9,'then')],NM=['Extract facts','Merge related facts','Check each pair','Surface names','Link across documents'],DX=TALL?150:135;ST.forEach((a,k)=>{cue('step',a);hud(a-.08,(ST[k+1]??L[10])-.08,NM[k],`Step ${k+1} of 5`)});
  const G=[
   t=>{const a=ST[0];box(0,0,44,56,2,4,{r:3,b:1.4});for(let i=0;i<7;i++)ln([-16,-21+i*7,4],[i%3==2?4:16,-21+i*7,4],[1,3,5].includes(i)?HI:LO);[1,3,5].forEach((i,k)=>{const p=go(t,a+.25+k*.14,.8);A(p*3,()=>qa(0,-21+i*7,4+p*(20),{s:15,c:HI}))})},
   t=>{const p=go(t,ST[1]+.15,.8);[-1,0,1].forEach(k=>{const e=20*(1-p);if(p<.97)qa(k*(9+e*.4),k*-(4)*(1-p)+k*e*.7,5,{s:18,c:ED})});if(p>=.97)A(1,()=>{tile(0,0,42,15,5,{c:HI,n:3,h:3});dot(15,0,8,1.5,HI)})},
   t=>{for(let k=0;k<5;k++){const y=(k-2)*13,bad=k===1||k===3,a=ST[2]+.35+k*.16,p=go(t,a,.5);if(bad)A(1-p*.75,()=>box(0,y,26,9,4,5.8,{r:1.4,c:MD,dash:1}));else qa(0,y,4+p*8,{s:17,c:p>.3?HI:ED})}const y=mix(-34,34,cl((t-ST[2]-.2)/1.0));A(cl(4-Math.abs(y)/9),()=>path(poly([P(-20,y,3),P(20,y,3),P(20,y,24),P(-20,y,24)]),ED,1,null))},
   t=>{const a=ST[3]+.2;for(let k=0;k<6;k++){const h=k/6*Math.PI*2+.26,x=Math.cos(h)*25,y=Math.sin(h)*25,p=go(t,a+k*.06,.7);ln([x,y,3],[x*(1-p),y*(1-p),3],ED,{dash:1})}const p=go(t,a+.45,.7);for(const front of[0,1]){for(let k=0;k<6;k++){const h=k/6*Math.PI*2+.26,x=Math.cos(h)*25,y=Math.sin(h)*25;if((x+y>0)==!!front)tile(x,y,11,8,3,{c:ED,n:2})}if(!front)A(p*2,()=>{box(0,0,9,9,2,2+p*26,{r:4.5,b:1,c:HI})})}},
   t=>{const Q=[[-20,-20],[20,-20],[-20,20],[20,20]],cut=t>wd(10,'remove')-.05?go(t,wd(10,'remove'),.5):0;for(const[x,y]of Q)for(let k=0;k<3;k++)tile(x,y,19,19,2+k*3.2,{n:3,h:1.6});[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].forEach(([a,b],k)=>{const p=go(t,ST[4]+.35+k*.11,.9)*(1-cut),A0=Q[a],B0=Q[b],pts=[];for(let i=0;i<=24;i++){const u=i/24*p;pts.push(P(mix(A0[0],B0[0],u),mix(A0[1],B0[1],u),11+Math.sin(u*Math.PI)*(14+k*2)))}if(p>.02)path(open(pts),HI,1.15,null)});for(const[x,y]of Q)dot(x,y,10.2,1.5,HI)}];
  const row=t=>{for(let k=0;k<5;k++){const o=at(k*DX),p0=P;if(Math.abs(CU-k*DX)>150)continue;P=(x,y,z)=>p0(x+o[0],y+o[1],z);box(0,0,72,72,-3,0,{r:8,b:2,c:LO,k:LO});G[k](t);P=p0}};let CU=0;
  X.push({a:L[9]-c,k:.72,f:row,cam:t=>{let u=0;for(let k=1;k<5;k++)u=mix(u,k*DX,go(t,ST[k]-.32,.8));CU=u;return[mix(8.8,9.3,(t-L[9])/16),u,0,10]}});cue('unlink',wd(10,'remove'));
}{ // 10 ablation
  const f0=wd(10,'accuracy'),t2=wd(10,'percent')+.45;cue('bar',f0);cue('fall',t2);const V=[24,6.37];
  shot(f0-c,7.2,7.8,[0,0,24],[0,0,22],t=>bars(t,f0,[['all five steps',24,HI],['without step 5',6.37,ED,24]],{k:2.1,gap:TALL?44:58,w:22,t2,hi:0}),{k:.72});
  hud(wd(10,'heavy'),wd(10,'remove')-.05,'Step 5','does the heavy lifting');hud(wd(10,'remove')-.05,f0-c,'Without step 5');hud(f0-c,L[11]-c,t=>mix(24,6.37,go(t,t2,.9)).toFixed(1)+'%','accuracy on NarrativeQA');
}{ // 11 scale
  const pr=wd(11,'became'),pt=[];cue('zoom',pr);for(let s=0;s<200;s++)for(let i=Math.max(0,s-99);i<=Math.min(99,s);i++)pt.push([(i-49.5)*4.4,(s-i-49.5)*4.4]);
  X.push({a:L[11]-c,k:.8,cam:t=>[mix(9,2.4,go(t,pr-.1,2.2)),0,0,mix(16,0,go(t,pr-.1,2.2))],f:t=>{const p=go(t,pr-.1,2.2);if(p>0){for(const[x,y]of pt){const d=Math.hypot(x,y),a=cl((p*330-d)/40);if(a<=0||d<30)continue;const q=P(x,y,0),z=SC*.95;if(q[0]<-9||q[0]>WD+9||q[1]<-9||q[1]>HT+9)continue;g.globalAlpha=a;g.fillStyle=((x*7+y*3)|0)%5?MD:ED;g.beginPath();g.moveTo(q[0]-z,q[1]);g.lineTo(q[0],q[1]-z/2);g.lineTo(q[0]+z,q[1]);g.lineTo(q[0],q[1]+z/2);g.fill()}g.globalAlpha=1}for(let k=0;k<12;k++)A(go(t,L[11]+k*.03,.4),()=>box(0,0,30,38,k*2.7,k*2.7+1.5,{r:2,b:1,c:k===11?HI:MD}))}});
  hud(L[11]+.1,pr,'3,541','documents, BrowseComp-Plus');hud(pr,L[12]-c,t=>Math.round(mix(3541,1639995,go(t,pr,1.6))).toLocaleString('en-US'),'question and answer pairs');
}{ // 12 fine-tune
  const f=wd(12,'fine')-.1,no=wd(12,'without'),[a,b]=pair(54);cue('stream',L[12]+.05);cue('dim',no);
  shot(L[12]-c,5.6,6,[2,0,21],[4,0,19],t=>{const gone=go(t,no,.7);A(1,()=>flow(a,b));if(gone<.5)A(1-gone*2,()=>tray(a[0],a[1],t,[[L[12],2],[f,5]]));else A(gone*2-1,()=>tray(a[0],a[1],t,[],{dash:1,c:MD}));stream(t,L[12],no-.5,a,b,(x,y,z)=>qa(x,y,z+3,{c:HI}),.17,1.0);const k=go(t,L[12]+.6,3);mem(b[0],b[1],t,{h:(i,j,t,n)=>mix(9+3*Math.sin(i*2.1+j*3.3),H0(i,j,t,n)*1.1,k)})},{k:.8});
  hud(f,wd(12,'from')-.05,'Fine-tune','Qwen2.5, 14 billion parameters');hud(no-.1,L[13]-c,'No documents','at question time');
}{ // 13-14 executive
  const fz=wd(14,'frozen');cue('layers',L[13]);cue('freeze',fz);
  shot(L[13]-c,6.2,6.9,[-6,0,32],[-6,0,32],t=>{const z=i=>(1-go(t,L[13]+i*.07,.8))*(26+i*9);llm(0,0,{n:7,s:66,st:8.6,dz:z,a:i=>go(t,L[13]+i*.07-.05,.4),lit:t<fz});const p=go(t,fz,.6);A(p,()=>{const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[x*43,y*43]);q.forEach((a,i)=>{const b=q[(i+1)%4];ln([...a,0],[...b,0],MD,{dash:1})})})},{k:.7});
  hud(L[13],L[14]-c,'2. Query');hud(L[14]+.1,wd(14,'the',1)-.05,'Frozen','its weights never change');hud(wd(14,'the',1)-.05,L[15]-c,'Executive model','plans, asks, reasons',{z:TALL?116:132});
}{ // 15 decompose
  const sp=wd(15,'splits'),sml=wd(15,'small'),an=wd(15,'answers'),[a,b]=pair(56);cue('cut',sp+.1);cue('slide',sml);cue('ask',an);
  shot(L[15]-c,6.8,7.3,[0,0,12],[0,0,12],t=>{flow(a,b);llm(a[0],a[1],{n:5,s:48,lit:1});mem(b[0],b[1],t,{n:6,amp:(i,j)=>1+.55*Math.max(0,Math.sin((t-an)*6-Math.hypot(i-2.5,j-2.5)))*(t>an-.2&&t<an+1.2?1:0)});
    const s=go(t,sp+.1,.5),m=lerp2(a,b,.0);for(let k=0;k<3;k++){const p=go(t,sml+k*.16,1.1),r=go(t,an+.15+k*.14,1.1),o=(k-1)*mix(10,17,s),dir=TALL?[1,-1]:[1,1],off=[o*dir[0]*.75,o*dir[1]*.75],from=[a[0]+off[0],a[1]+off[1]],to=[b[0]*.32+a[0]*.68*0+off[0]+b[0]*.0,b[1]*.32+off[1]];
      const pos=lerp2(from,lerp2(a,b,.52).map((v,i)=>v+off[i]),p);if(r<=0){A(1-go(t,an-.05,.25),()=>tile(pos[0],pos[1],s>.05?16:19,s>.05?11:14,mix(44,8,p),{c:HI,n:2}))}else{const q=lerp2(lerp2(a,b,.52).map((v,i)=>v+off[i]),from,r);tile(q[0],q[1],16,11,mix(8,44,r),{c:YE,k:YD,lc:YE,n:1})}}},{k:.8});
  hud(L[15]+.1,L[16]-c,'Ground','one hard question, several small ones');
}{ // 16 narrow, seek, answer
  const nr=wd(16,'narrows'),one=wd(16,'one'),su=wd(16,'supporting')-.1,wr=wd(16,'writes');cue('dim',nr+.1);cue('rise',one);cue('slide',su);cue('land',wr+.1);
  const KEEP=[[2,2],[1,3],[3,1],[3,4]];
  shot(L[16]-c,9,10,[0,0,8],[0,0,8],t=>{const out=go(t,su,.6);for(let s=0;s<9;s++)for(let i=Math.max(0,s-4);i<=Math.min(4,s);i++){const j=s-i,x=(i-2)*15,y=(j-2)*15,k=KEEP.findIndex(q=>q[0]===i&&q[1]===j),me=k===0,d=Math.hypot(i-2,j-2),dn=me?0:k>0?go(t,one-.1,.5):go(t,nr+.2+(4-d)*.06,.6);A(me?1:1-out*.75,()=>{if(dn<.97||me)box(x,y,8,8,0,mix(15+((i*3+j*5)%4)*2,.6,dn)+(me?go(t,one)*12*(1-go(t,su,.6)*.5):0),{r:4,b:.9,c:me&&t>one-.05?HI:k>=0&&t>nr+.3?ED:MD});else box(x,y,8,8,0,.6,{r:4,c:LO,nc:1})})}
    [[-30,6],[6,-30],[22,22]].forEach(([x,y],k)=>{const p=go(t,su+k*.17,.8);if(p<=0)return;const w=go(t,wr,.5);A((1-w)*p*2,()=>tile(x*mix(1.8,1,p),y*mix(1.8,1,p),16,11,14,{c:YE,k:YD,lc:YE,n:2}))});
    const w=go(t,wr,.8);A(w*2,()=>{box(0,0,52,38,mix(20,30,w),mix(20,30,w)+2.4,{r:4,b:1.5,c:HI});for(let i=0;i<4;i++){const q=go(t,wr+.15+i*.12,.5);ln([-19,-11+i*7.4,32.4],[-19+(i===3?22:38)*q,-11+i*7.4,32.4],HI)}})},{k:.74});
  hud(L[16]+.05,su-.1,'Identify','many candidates, one entity');hud(su-.1,wr-.1,'Seek','supporting facts');hud(wr-.1,L[17]-c,'Answer');
}{ // 17-18 swap
  const sw=wd(17,'swapped'),st=wd(18,'stronger')-.15,n0=wd(18,'twenty'),n1=wd(18,'fifty'),[a,b]=pair(56);cue('stream',L[17]+.2);cue('lift',sw);cue('layers',st);cue('tick',n1);
  shot(L[17]-c,6.2,6.5,[0,0,20],[0,0,20],t=>{flow(a,b);const up=go(t,sw,.9),dn=go(t,st,.9);if(up<1)A(1-up*1.05,()=>llm(a[0],a[1],{n:4,s:46,z:up*46,c:ED}));else if(t<st+.02)box(a[0],a[1],46,46,0,.4,{r:6,dash:1,c:MD});if(t>st)A(dn*1.6,()=>llm(a[0],a[1],{n:8,s:54,st:7.4,z:(1-dn)*46,lit:1}));
    mem(b[0],b[1],t);if(t<sw-.2)stream(t,L[17]+.1,sw-.6,a,b,(x,y,z,k)=>tile(x,y,15,10,z+4,{c:HI,n:2}),.4,1.0);if(t>st+.8)stream(t,st+.8,L[19],a,b,(x,y,z,k)=>tile(x,y,15,10,z+4,{c:HI,n:2}),.45,1.0)},{k:.8});
  hud(wd(17,'text'),sw,'Text in, text out','so any model fits, even behind an API',{z:TALL?116:132});hud(sw,n0-.1,'Swap','no retraining');hud(n0-.1,L[19]-c,t=>mix(26.85,53.58,go(t,n1-.1,.9)).toFixed(1)+'%','NarrativeQA, from Qwen2.5-32B to Gemini 3 Flash');
}{ // 19 versus
  const[a,b]=pair(56);cue('card',wd(19,'rag'));shot(L[19]-c,5.5,5.8,[0,0,21],[0,0,21],t=>{tray(a[0],a[1],t,[[wd(19,'rag'),4]]);mem(b[0],b[1],t)},{k:.8});hud(L[19]+.1,L[20]-c,'Does it beat RAG?','',{z:TALL?108:132});
}{ // 20 NarrativeQA
  const f=wd(20,'fifty'),r=wd(20,'twenty');cue('bar',L[20],L[20]+.12,L[20]+.24,wd(20,'clearly'));cue('tick',f);
  shot(L[20]-c,7,7.5,[0,0,27],[0,0,27],t=>bars(t,L[20],[['BM25',14.33],['HippoRAG2',23.21],['NV-Embed-V2',26.62,t>r-.1?HI:ED],['MeMo',53.58,YE]],{k:1.0,each:[0,.12,.24,wd(20,'clearly')-L[20]]}),{k:.92});
  hud(L[20]+.1,L[21]-c,'NarrativeQA','accuracy %, executive: Gemini 3 Flash');
}{ // 21 distractors
  const di=wd(21,'distractor'),dr=wd(21,'graph'),dp=wd(21,'drops'),ho=wd(21,'holds')-.35;cue('rise',di);cue('bar',dr);cue('fall',dp);cue('tick',ho+.2);
  shot(L[21]-c,7,6.4,[0,0,6],[0,0,6],t=>{for(let s=0;s<15;s++)for(let i=Math.max(0,s-7);i<=Math.min(7,s);i++){const j=s-i,odd=(i+j)%2,x=(i-3.5)*12,y=(j-3.5)*12,p=odd?go(t,di+Math.hypot(i-3.5,j-3.5)*.07,.7):1;if(p>.01)A(p*2,()=>odd?box(x,y,9.4,9.4,0,6*p,{r:1.8,dash:1,c:ED}):tile(x,y,9.4,9.4,0,{h:7,n:2,c:HI}))}},{k:.76});
  shot(dr-c,7.2,7.6,[0,0,27],[0,0,27],t=>bars(t,dr,[['HippoRAG2',56.11,HI,62.33],['MeMo',54.22,YE,53.67]],{k:.86,gap:TALL?46:62,w:22,t2:dp}),{k:.76});
  hud(di-.1,dr-c,'2× the corpus','half of it irrelevant');hud(dr-c,ho,t=>'−'+mix(0,6.22,go(t,dp,.9)).toFixed(2),'points for graph retrieval, BrowseComp-Plus');hud(ho,L[22]-c,'+0.55','points for MeMo, within one standard deviation');
}{ // 22-23 closer
  const w=wd(23,'graph'),f=wd(23,'fifty');cue('zoom',L[22]);cue('tick',f);
  X.push({a:L[22]-c,k:.76,cam:t=>[mix(7.6,9.2,go(t,L[22],1.1)),0,0,mix(27,26,go(t,L[22],1.1))],f:t=>bars(t,L[22]-9,[['HippoRAG2',56.11,t>w?HI:ED],['MeMo',54.22,YE]],{k:.86,gap:TALL?46:62,w:22})});
  hud(L[23]+.1,w-.1,'BrowseComp-Plus','web research, executive: Qwen2.5-32B',{z:TALL?116:132});hud(w-.1,L[24]-c,'RAG still wins','56.1 to 54.2, executive: Qwen2.5-32B',{z:TALL?116:132});
}{ // 24 cost: one cube is one GPU-hour
  const a=wd(24,'about')-.5,e=wd(24,'gpu')+.3,tr=wd(24,'train')-.1;cue('fill',a,e);
  shot(L[24]-c,6,6.5,[0,0,2],[0,0,2],t=>{const n=420*cl((t-a)/(e-a));for(let s=0;s<41;s++)for(let i=Math.max(0,s-19);i<=Math.min(20,s);i++){const j=s-i;if(j>19)continue;const k=i*20+j,x=(i-10)*6,y=(j-9.5)*6;if(k<n){const p=go(t,a+(e-a)*k/420,.35),T=i>=12;box(x,y,4.7,4.7,(1-p)*8,(1-p)*8+4,{r:.9,b:.6,w:.85,c:T?YE:HI,k:T?YD:LO})}else dot(x,y,0,.6,MD)}},{k:.66});
  hud(wd(24,'memory')-.05,a-.05,'Memory isn’t free','',{z:TALL?116:132});hud(a-.05,L[25]-c,t=>Math.round(420*cl((t-a)/(e-a)))+' GPU-hours',"240 writing the pairs, 180 training",{z:TALL?116:132});
}{ // 25 merge
  const m=wd(25,'merging'),th=wd(25,'third')-.2,ac=wd(25,'accuracy'),f2=wd(25,'thirty')-.1,d=39;cue('slide',m+.1);cue('land',m+.85);cue('tick',th);cue('fall',f2);
  shot(L[25]-c,7.6,8.4,[0,0,12],[0,0,12],t=>{const p=go(t,m+.1,1.0),[a,b]=TALL?[at(0,-d*1.35*(1-p)),at(0,d*1.35*(1-p))]:[at(-d*(1-p)),at(d*(1-p))];if(p<.93){const in2=go(t,wd(25,'new')+.2,.9);A(1,()=>mem(a[0],a[1],t,{n:5}));A(in2,()=>mem(b[0],b[1],t,{n:5,h:(i,j,t,n)=>H0(j,i,t+2,n)*in2}))}else{const q=go(t,f2,1.0);mem(0,0,t,{n:7,h:(i,j,t,n)=>H0(i,j,t,n)*mix(1.35,(i*5+j*3)%4<2?.25:1.1,q)})}},{k:.74});
  hud(L[25]+.1,m-.05,'New documents','a new corpus means more training',{z:TALL?116:132});hud(m-.05,th,'Merge','two memories into one');hud(th,ac-.05,'−33% compute','48 instead of 72 in the paper’s cost units',{z:TALL?116:132});hud(ac-.05,L[26]-c,t=>mix(53.58,34.47,go(t,f2,.9)).toFixed(1)+'%','NarrativeQA after merging. Still above retrieval');
}{ // 26 no source
  const so=wd(26,'source'),dn=wd(26,"doesn't"),[a,b]=pair(40);cue('dim',dn+.2);
  shot(L[26]-c,8.6,9.4,[0,0,6],[0,0,6],t=>{const p=go(t,dn,1.0),e=lerp2(b,a,p*.98);ln([...b,0],[...e,0],ED,{dash:1,w:1.3});A(p,()=>box(a[0],a[1],38,50,0,.4,{r:3,dash:1,c:ED}));tile(b[0],b[1],44,32,2,{c:YE,k:YD,lc:YE,n:4,h:3,r:3.4})},{k:.76});
  hud(dn,wd(26,'the')-.05,'No source','the answer comes from weights');hud(wd(26,'the')-.05,L[27]-c,'“may obscure the provenance”','MeMo paper, impact statement',{z:TALL?72:104});
}{ // 27 the end of RAG?
  const n=wd(27,'not'),[a,b]=pair(56);cue('card',n);
  shot(L[27]-c,5.5,5.8,[0,0,22],[0,0,22],t=>{const k=go(t,wd(27,'end'),.8)*(1-go(t,n,.7));tray(a[0],a[1],t,[[n,3]],{sink:()=>k*.62});mem(b[0],b[1],t)},{k:.8});hud(wd(27,'end')-.1,n-.05,'The end of RAG?','',{z:TALL?116:132});hud(n-.05,L[28]-c,'Not yet');
}{ // 28 retrieve
  const ch=wd(28,'change'),ci=wd(28,'cite'),re=wd(28,'retrieve');cue('card',ch,ci,re);shot(L[28]-c,6.4,6.9,[-20,0,26],[-20,0,26],t=>tray(0,0,t,[[ch,6],[ci,1],[re-.1,4]]),{k:.72});hud(L[28]+.1,L[29]-c,'Retrieve','documents that change, answers that cite');
}{ // 29 memory
  const sp=wd(29,'spread'),tr=wd(29,'trained');cue('rise',sp);shot(L[29]-c,7.4,8.4,[0,0,17],[0,0,15],t=>mem(0,0,t,{n:9,amp:(i,j)=>1+.55*Math.exp(-((Math.hypot(i-4,j-4)-(t-sp)*4)**2)/2)+.45*Math.exp(-((Math.hypot(i-1,j-7)-(t-tr)*5)**2)/2)}),{k:.66});hud(L[29]+.1,L[30]-c,'Train a memory','stable documents, answers spread across them',{z:TALL?116:132});
}{ // 30-31 close
  const lk=wd(30,'looks'),rd=wd(31,'already'),en=E[31]+.35,[a,b]=pair(56);cue('card',lk);cue('title',en);
  shot(L[30]-c,5.9,5.3,[0,0,20],[0,0,24],t=>{tray(a[0],a[1],t,[[lk,3]],{c:ED});mem(b[0],b[1],t,{amp:(i,j)=>1+.6*Math.exp(-((Math.hypot(i-3,j-3)-(t-rd)*5)**2)/2)})},{k:.8});
  hud(en,D+1,'MeMo: Memory as a Model',TALL?'Quek et al., arXiv 2605.15156\nAll figures are from the paper':'Quek et al., arXiv 2605.15156. All figures are from the paper',{z:TALL?80:120});
}

const CUTS=X.map(x=>+x.a.toFixed(3));for(let i=1;i<X.length;i++)if(X[i].a<=X[i-1].a)throw Error('shots out of order at '+i);
const big=document.getElementById('big'),sub=document.getElementById('sub');
function render(t){
  let i=0;while(i<X.length-1&&t>=X[i+1].a)i++;const s=X[i],b=X[i+1]?.a??D,p=cl((t-s.a)/(b-s.a)),e=mix(p,1-(1-p)**2,.35),turn=(i%2?-1:1)*mix(-5,5,p),k=TALL?(s.k<=.76?s.k*1.18:s.k):1;let S,u,v,z;
  if(s.cam)[S,u,v,z]=s.cam(t);else{S=mix(s.s0,s.s1,e);[u,v,z]=s.c0.map((n,j)=>mix(n,s.c1[j],e));if(TALL)u=0}
  S*=k;SC=S;C.S=S;C.az=(45+turn)*Math.PI/180;F=facing(C);C.ox=C.oy=0;const f=at(u,v),q=proj(C)(f[0],f[1],z);C.ox=WD/2-q[0];C.oy=(TALL?920:592)-q[1];P=proj(C);
  g.globalAlpha=1;g.setLineDash([]);g.lineJoin=g.lineCap='round';g.fillStyle=BG;g.fillRect(0,0,WD,HT);s.f(t);
  const h=HUD.findLast(h=>t>=h[0]&&t<h[1]),B=h?(typeof h[2]==='function'?h[2](t):h[2]):'',Sb=h?h[3]:'';if(big.textContent!==B)big.textContent=B;if(sub.textContent!==Sb)sub.textContent=Sb;big.style.fontSize=(TALL?Math.min(h?.[4].z??132,2090/B.length):h?.[4].z??132)+'px';big.style.color=/MeMo|memory/i.test(B)&&!/free/.test(B)?YE:HI;const o=h?go(t,h[0],.35):0;big.style.opacity=sub.style.opacity=o}
// captions: short phrases, on screen while they are spoken
const cap=document.getElementById('cap'),tl=gsap.timeline({paused:true});
const SHOW=s=>[['one point six million','1.6 million'],['three and a half thousand','3,500'],['four hundred and twenty GPU hours','420 GPU-hours'],['twenty four percent','24 percent'],['twenty seven percent','27 percent'],['Fifty four percent','54 percent'],['Fifty six','56'],['fifty four','54'],['twenty seven','27'],['thirty four','34'],['to six.','to 6.'],[/\bMemo\b/,'MeMo'],['fine tune','fine-tune'],['Retrieval augmented','Retrieval-augmented']].reduce((s,[a,b])=>s.replace(a,b),s);
const chunks=[];lines.forEach(([, ,s],i)=>{const ws=s.split(' ');let st=0;ws.forEach((w,k)=>{const len=ws.slice(st,k+1).join(' ').length,rest=ws.slice(k+1),stop=rest.findIndex(x=>/[.?]$/.test(x)),left=rest.slice(0,stop+1).join(' ').length;if(k===ws.length-1||/[.?]$/.test(w)||(/,$/.test(w)&&len>11&&left>10)||(len>36&&left>16&&!/[,.?]$/.test(ws[k+1])&&!/^(twenty|thirty|fifty|four|hundred|one|point|six|three|half|out|of|the|a|an|its|their|your|and|to|in|on|at|if|had|is|it|can|that|each|every|graph|fine|GPU|with|from|as|for|main|memory)$/i.test(w))){chunks.push([W[i][st][1],k===ws.length-1?E[i]:W[i][k+1][1],SHOW(ws.slice(st,k+1).join(' '))]);st=k+1}})});
chunks.forEach(([a,b,s],i)=>{const d=document.createElement('div');d.textContent=s;cap.append(d);const end=i<chunks.length-1?Math.min(b+.35,chunks[i+1][0]-.05):b+.3;tl.set(d,{display:'inline-block'},Math.max(0,a-.05));tl.set(d,{display:'none'},end)});
tl.to({},{duration:.001},D-.001);
window.CUES={...CUE,cuts:CUTS,D};window.CAPS=chunks.map(c=>c[2]);
window.addEventListener('hf-seek',e=>render(e.detail.time));render(0);
window.__timelines=window.__timelines||{};window.__timelines.main=tl;
