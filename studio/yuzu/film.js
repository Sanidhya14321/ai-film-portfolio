await document.fonts.load('800 100px Bric');
const B=window.BEATS,D=11.6,g=document.getElementById('c').getContext('2d'),TAU=Math.PI*2,Wd=1080,H=1920;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,out=p=>1-(1-p)**5,io=p=>p<.5?8*p**4:1-(-2*p+2)**4/2,seg=(t,a,b,e=out)=>e(cl((t-a)/(b-a)));
const spring=(t,a,k=11,w=17)=>t<a?0:1-Math.exp(-k*(t-a))*Math.cos(w*(t-a));
const Y='#ffd31a',P='#ff4d8d',G='#0b5d3b',C='#fff4dc',O='#ff8a1f',L='#b9d532';
const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
// one slice of fruit: rind, pith, rounded segments with pulp nicks. a0..a1 lets it be a half
function slice(x,y,R,rot,rind,pith,pulp,n=9,half=false){g.save();g.translate(x,y);g.rotate(rot);const end=half?Math.PI:TAU;
  g.fillStyle=rind;g.beginPath();g.arc(0,0,R,0,end);g.closePath();g.fill();g.fillStyle=pith;g.beginPath();g.arc(0,0,R*.9,0,end);g.closePath();g.fill();
  const N=half?Math.ceil(n/2):n;for(let i=0;i<N;i++){const w=end/N,a=i*w+w/2;g.save();g.rotate(a);const r0=R*.13,r1=R*.82,h=Math.tan(w/2)*.86;
    g.fillStyle=pulp;g.beginPath();g.moveTo(r0,0);g.lineTo(r1*.86,-r1*.86*h);g.quadraticCurveTo(r1*1.03,-r1*h*.72,r1*1.02,0);g.quadraticCurveTo(r1*1.03,r1*h*.72,r1*.86,r1*.86*h);g.closePath();g.lineJoin='round';g.lineWidth=R*.045;g.strokeStyle=pulp;g.stroke();g.fill();
    g.strokeStyle=pith;g.lineWidth=R*.014;g.lineCap='round';[[.4,.06],[.58,-.1],[.7,.12]].forEach(([q,s])=>{g.beginPath();g.moveTo(R*q,R*s*h);g.lineTo(R*(q+.1),R*s*h*1.3);g.stroke()});g.restore()}
  g.restore()}
const leaf=(x,y,s,r,c)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(70,-90,220,0);g.quadraticCurveTo(70,90,0,0);g.fill();g.strokeStyle=C;g.lineWidth=5;g.beginPath();g.moveTo(20,0);g.lineTo(180,0);g.stroke();g.restore()};
function can(x,y,s,r,sy=1){g.save();g.translate(x,y);g.rotate(r);g.scale(s*(2-sy),s*sy);
  const w=430,h=800;g.fillStyle='#d9d4c4';rr(-w/2+34,-h/2-34,w-68,70,24);g.fill();rr(-w/2+34,h/2-36,w-68,62,26);g.fill();g.fillStyle='#b9b3a1';rr(-w/2+58,-h/2-34,w-116,16,8);g.fill();
  rr(-w/2,-h/2,w,h,46);g.save();g.clip();g.fillStyle=C;g.fillRect(-w/2,-h/2,w,h);g.fillStyle=G;g.fillRect(-w/2,-h/2,w,250);
  slice(0,-h/2+250,196,Math.PI,Y,C,O,9,true);g.fillStyle=P;g.fillRect(-w/2,h/2-150,w,150);
  slice(-108,h/2-150,104,Math.PI,Y,C,Y,9,true);slice(108,h/2-150,104,0,G,C,L,9,true);
  g.fillStyle=G;g.font='800 178px Bric';g.textAlign='center';g.letterSpacing='-9px';g.fillText('yuzu',-4,92);g.letterSpacing='0px';g.font='700 62px Bric';g.fillText('club',0,164);
  g.fillStyle='rgba(255,255,255,.34)';g.fillRect(-w/2+34,-h/2,26,h);g.fillStyle='rgba(20,30,20,.10)';g.fillRect(w/2-70,-h/2,70,h);g.restore();g.restore()}
const txt=(s,x,y,z,c)=>{g.font=`800 ${z}px Bric`;g.textAlign='center';g.fillStyle=c;g.letterSpacing=`${-z*.045}px`;g.fillText(s,x-z*.02,y);g.letterSpacing='0px'};
const bg=c=>{g.fillStyle=c;g.fillRect(0,0,Wd,H)};
function render(t){
  let k=0;while(k<B.length-1&&t>=B[k+1])k++;const b0=B[k],hit=seg(t,b0,b0+.3),bar=Math.floor(k/4),q=k%4;
  g.setTransform(1,0,0,1,0,0);
  if(bar===0){ // one fruit, four appetites
    const S=[[Y,O,C,Y],[P,Y,C,O],[G,Y,C,L],[C,P,C,P]][q],R=[430,620,860,1320][q],pr=[250,430,620,860][q];bg(S[0]);slice(540,960,mix(pr,R,hit),q*.7+hit*.7+(t-b0)*.35,S[1],S[2],S[3],9+q)}
  else if(bar===1){ // tiles that turn on the beat
    const c=[[G,Y,O],[P,Y,Y],[Y,P,P],[C,O,O]];for(let i=0;i<4;i++)for(let j=0;j<3;j++){const id=(i*3+j+q)%4,[a,r,u]=c[id];g.fillStyle=a;g.fillRect(j*360,i*480,360,480);g.save();rr(j*360,i*480,360,480,0);g.clip();const d=seg(t,b0+(i+j)*.018,b0+.3+(i+j)*.018);slice(j*360+180,i*480+240,232,((i+j)%2?1:-1)*(q+d)*Math.PI/2,r,C,u,9,true);g.restore()}}
  else if(bar===2){ // the word, one letter a beat; both U's are half a fruit
    const S=[[P,Y],[Y,G],[G,P],[O,C]][q];bg(S[0]);const s=mix(1.28,1,hit)-(t-b0)*.04;g.save();g.translate(540,960);g.scale(s,s);
    if(q===0){g.strokeStyle=S[1];g.lineWidth=250;g.lineCap='butt';g.lineJoin='miter';g.beginPath();g.moveTo(-360,-640);g.lineTo(0,-40);g.lineTo(360,-640);g.moveTo(0,-90);g.lineTo(0,640);g.stroke();leaf(40,-330,1.25,-.95,G)}
    else if(q===2){g.fillStyle=S[1];g.beginPath();g.moveTo(-430,-620);g.lineTo(430,-620);g.lineTo(430,-400);g.lineTo(-90,390);g.lineTo(430,390);g.lineTo(430,620);g.lineTo(-430,620);g.lineTo(-430,400);g.lineTo(90,-390);g.lineTo(-430,-390);g.closePath();g.fill()}
    else{const c=q===1?[G,C,L]:[C,P,Y];g.fillStyle=c[0];g.fillRect(-450,-620,900,720);g.fillStyle=c[1];g.fillRect(-405,-620,810,720);slice(0,95,450,0,c[0],c[1],c[2],9,true);g.fillStyle=S[0];g.fillRect(-190,-640,380,560);g.beginPath();g.arc(0,-80,190,0,Math.PI);g.fill()}
    g.restore()}
  else if(bar===3){ // the can lands, and everything jumps
    bg(P);const a=B[12],land=a+.26,fall=cl((t-a)/.26)**2;slice(540,1010,mix(0,760,seg(t,land,land+.45)),t*.5,Y,C,O,12);
    for(let i=0;i<9;i++){const an=i/9*TAU+.3+t*.25,r=mix(0,mix(620,720,i%2),spring(t,land+i*.012,7,9));if(t>land)slice(540+Math.cos(an)*r*.72,1010+Math.sin(an)*r*1.15,92,t*3+i,i%2?G:O,C,i%2?L:Y,8)}
    const sq=t<land?1.05:1-.2*Math.exp(-9*(t-land))*Math.cos(24*(t-land));const w=t>B[14]?Math.sin((t-B[14])*32)*.1*Math.exp(-1.2*(t-B[14])):0;can(540,mix(-330,1000,fall)+(1-sq)*400,1.32,w,sq)}
  else if(bar===4){ // sour first
    bg(L);const a=B[16];const lv=mix(H+80,-160,seg(t,a,B[19]+.2,p=>p*.5+io(p)*.5));g.fillStyle=G;g.beginPath();g.moveTo(0,H);for(let x=0;x<=Wd;x+=20)g.lineTo(x,lv+Math.sin(x*.0085+t*7)*44+Math.sin(x*.019-t*5)*18);g.lineTo(Wd,H);g.fill();
    for(let i=0;i<26;i++){const h=q=>{const v=Math.sin(q*91.7+i*47.3)*43758.5;return v-Math.floor(v)},x=h(1)*1040+20,y=lv+140+((h(2)*1900-t*560*(1+i%3*.3))%1900+1900)%1900,r=14+i%5*9;g.strokeStyle=i%3?L:Y;g.lineWidth=8;g.beginPath();g.arc(x+Math.sin(t*6+i)*14,y,r,0,TAU);g.stroke()}
    const n=['Sour','first.'],s1=mix(1.25,1,seg(t,a,a+.3));g.save();g.translate(540,960);g.scale(s1,s1);txt(n[0],0,-20,400,lv<800?Y:G);if(t>=B[17])txt(n[1],0,290,400,lv<1200?Y:G);g.restore()}
  else{ // sunny after
    bg(Y);const a=B[20];const s=spring(t,a,8,12);for(let i=0;i<18;i++){g.save();g.translate(540,1130);g.rotate(i/18*TAU+t*.22);g.fillStyle=O;g.beginPath();g.moveTo(0,0);g.lineTo(1700,-140);g.lineTo(1700,140);g.fill();g.restore()}
    slice(540,1130,540*s,-t*.4,P,C,P,12);can(540,1130,1.12*mix(.7,1,s),mix(-.5,-.07,s)+Math.sin(t*2)*.012);
    const sy=mix(1.2,1,seg(t,B[21],B[21]+.3));if(t>=B[21]){g.save();g.translate(540,300);g.scale(sy,sy);txt('Sunny',0,0,300,G);txt('after.',0,236,300,G);g.restore()}}
}
const tl=gsap.timeline({paused:true});tl.to({},{duration:D-.001},0);
window.addEventListener('hf-seek',e=>render(e.detail.time));render(0);window.__timelines=window.__timelines||{};window.__timelines.main=tl;
