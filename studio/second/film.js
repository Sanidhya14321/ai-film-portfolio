await document.fonts.load('800 100px Archivo');
const {lines,words}=window.VO,D=26.2,g=document.getElementById('c').getContext('2d'),TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,sm=p=>p*p*(3-2*p),out=p=>1-(1-p)**4,io=p=>p<.5?8*p**4:1-(-2*p+2)**4/2,seg=(t,a,b,e=io)=>e(cl((t-a)/(b-a)));
const BG='#dbe1e2',INK='#14181a',OR='#ff5418';
// word timings come from WhisperX; W[line][word] = spoken time
const W=[];{let i=0;for(const[, ,s]of lines){const n=s.split(' ').length;W.push(words.slice(i,i+n).map(w=>w.s));i+=n}}
const L=lines.map(l=>[l[0],l[1]]);
// what is written vs. what is said: [text, index of the word it lands on]
const CAP=[null,[['Almost.',0]],[['On',0],['the',1],['last',2],['night',3],['of',4],['2016,',5],['the',7],["world’s",8],['clocks',9],['read',10]],
 [['One',0],['extra',1],['second,',2],['added',3],['because',4],['the',5],['Earth',6],["doesn’t",7],['keep',8],['perfect',9],['time.',10]],
 [["We’ve",0],['done',1],['it',2],['27',3],['times',5],['since',6],['1972.',7]],
 [['So',0],['you',1],['were',2],['given',3],['one',4],['whole',5],['extra',6],['second.',7]],[['What',0],['did',1],['you',2],['do',3],['with',4],['it?',5]]];
CAP[0]=[['Every',0],['minute',1],["you’ve",2],['ever',3],['lived',4],['had',5],['sixty',6],['seconds.',7]];
const caps=document.getElementById('caps'),tl=gsap.timeline({paused:true});
const FLOOD=W[5][4], END6=L[6][1];
CAP.forEach((c,i)=>{const d=document.createElement('div');d.className='cap';d.id='c'+i;if(i===3||i===2)d.style.width='1920px';caps.append(d);
  const offAt=i<6?(i===5?L[6][0]-.12:Math.min(L[i][1]+.22,L[i+1][0]-.1)):null;
  c.forEach(([w,k])=>{const s=document.createElement('span');s.textContent=w;d.append(s,' ');tl.fromTo(s,{opacity:0},{opacity:1,duration:.07,ease:'none'},Math.max(0,W[i][k]-.05))});
  if(offAt)tl.to(d,{opacity:0,duration:.1,ease:'none'},offAt)});
// the 27 real insertion dates
const Y=[1972.5,1973,1974,1975,1976,1977,1978,1979,1980,1981.5,1982.5,1983.5,1985.5,1988,1990,1991,1992.5,1993.5,1994.5,1996,1997.5,1999,2006,2009,2012.5,2015.5,2017];
const type=(s,x,y,size,col,w=760,al='center',st=100)=>{g.font=`${w} ${size}px Archivo`;g.fontStretch=st<90?'condensed':'normal';g.textAlign=al;g.fillStyle=col;g.letterSpacing=`${-size*.035}px`;g.fillText(s,x-size*.0175,y);g.letterSpacing='0px'};
function render(t){
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=BG;g.fillRect(0,0,1920,1080);
  const a=L[2][0];
  // 1+2: sixty bars, then the row makes room for one more
  if(t<a){const room=seg(t,L[1][0]-.12,L[1][0]+.45),n=60,x0=150,wd=1620,go=seg(t,a-.34,a,p=>p*p*p);
    for(let i=0;i<n;i++){const p60=wd/60,p61=wd/61,x=x0+i*mix(p60,p61,room);const at=-.3+(i/59)*(W[0][7]+.32);const up=seg(t,at,at+.34,out);
      const h=(i%5===0?600:500)*up*(1-go);const base=770;const dim=mix(1,.16,seg(t,L[1][0]-.12,L[1][0]+.2));g.globalAlpha=dim;g.fillStyle=INK;g.fillRect(x,base-h,mix(p60,p61,room)*.56,h)}
    g.globalAlpha=1;const h=600*seg(t,L[1][0]+.12,L[1][0]+.62,out)*(1-go);g.fillStyle=OR;g.fillRect(x0+60*wd/61,770-h,wd/61*.56,h)}
  // 3: the clock that read sixty
  const s60=W[2][15],e3=L[3][0]-.12;
  if(t>=a&&t<e3){const show=[W[2][9]-.05,W[2][9]+.05,W[2][9]+.15];
    const y=640,size=430;const hit=seg(t,s60-.03,s60+.3,out);
    const ch=[['23',340,W[2][11]],['59',960,W[2][13]]];const push=mix(.93,1,(t-a)/(e3-a));g.save();g.translate(960,490);g.scale(push,push);g.translate(-960,-490);
    g.globalAlpha=1;ch.forEach(([s,x,w])=>{const on=t>=w-.05;type(s,x,y,size,INK,780);if(!on){g.fillStyle=BG;g.globalAlpha=.82;g.fillRect(x-275,200,550,480);g.globalAlpha=1}});
    [650,1270].forEach(x=>{g.fillStyle=INK;[430,590].forEach(q=>g.fillRect(x-19,q-19,38,38))});
    const sec=t<s60-1.02?'58':t<s60-.03?'59':'60';const sc=t<s60-.03?1:mix(1.22,1,hit);g.translate(1580,y);g.scale(sc,sc);type(sec,0,0,size,t<s60-.03?INK:OR,780);g.restore();
    if(t>=s60){type('UTC',1836,752,40,INK,560,'right')}}
  // 4: the Earth against a perfect ring
  const e4=L[4][0]-.12;
  if(t>=e3&&t<e4){const cx=960,cy=420,R=268,q=seg(t,e3-.1,e3+.5,out),ex=seg(t,e4-.3,e4,p=>p**3);const k=q*(1-ex);
    for(let i=0;i<61;i++){const extra=i===60;const n=mix(60,61,seg(t,W[3][1],W[3][1]+.5));const an=i/n*TAU-Math.PI/2;const r1=R+62,r2=r1+(i%5?30:46);if(extra&&t<W[3][1])continue;g.strokeStyle=extra?OR:INK;g.lineWidth=extra?15:7;g.beginPath();g.moveTo(cx+Math.cos(an)*r1*k,cy+Math.sin(an)*r1*k);g.lineTo(cx+Math.cos(an)*r2*k,cy+Math.sin(an)*r2*k);g.stroke()}
    const u=t-e3;const spin=u*.95-.13*Math.sin(u*2.3)-.09*Math.sin(u*3.9+1);const tilt=.41+.045*Math.sin(u*1.7);
    g.save();g.translate(cx,cy);g.rotate(tilt);g.scale(k,k);g.fillStyle=INK;g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.beginPath();g.arc(0,0,R,0,TAU);g.clip();g.lineWidth=3.5;g.strokeStyle=BG;
    for(let i=0;i<12;i++){const l=(i/12*TAU+spin)%TAU;const s=Math.sin(l),c=Math.cos(l);if(c<0)continue;if(i===0){g.strokeStyle=OR;g.lineWidth=14}else{g.strokeStyle=BG;g.lineWidth=3.5}g.beginPath();g.ellipse(0,0,Math.abs(s)*R,R,0,s>0?-Math.PI/2:Math.PI/2,s>0?Math.PI/2:Math.PI*1.5);g.stroke()}
    g.strokeStyle=BG;g.lineWidth=3.5;for(const f of[-.6,-.3,0,.3,.6]){g.beginPath();g.moveTo(-R,f*R*1.2);g.lineTo(R,f*R*1.2);g.stroke()}g.restore()}
  // 5+6: every one of them, on its real date
  if(t>=e4&&t<FLOOD+1){const X=y=>150+(y-1971)/(2018-1971)*1620;const base=700;const go=seg(t,L[5][0]-.1,L[5][0]+.35);
    g.globalAlpha=1-go;g.fillStyle=INK;g.fillRect(150,base,1620*seg(t,e4,e4+.5,out),6);
    for(let y=1980;y<=2010;y+=10)type(String(y),X(y),base+62,38,INK,520);
    for(let i=0;i<27;i++){const at=W[4][3]+i*(L[4][1]-W[4][3]-.35)/27,h=470*seg(t,at,at+.3,out);const last=i===26;g.globalAlpha=last?1:1-go;g.fillStyle=OR;if(!(last&&go>0))g.fillRect(X(Y[i])-8,base-h,16,h)}
    g.globalAlpha=1;
    if(go>0){const f=seg(t,FLOOD-.15,FLOOD+.4);const x=X(Y[26])-8;const l=mix(x,0,f),r=mix(x+16,1920,f),tp=mix(base-470,0,mix(go*.5,1,f)),b=mix(base,1080,mix(go*.5,1,f));g.fillStyle=OR;g.fillRect(l,tp,r-l,b-tp)}}
  // 7: the extra second itself, drained in exactly one second
  if(t>=FLOOD+1||t>FLOOD+.45){const dr=cl(t-(END6+.55));g.fillStyle=BG;g.fillRect(0,0,1920,1080);g.fillStyle=OR;g.fillRect(0,1080*dr,1920,1080*(1-dr))}
}
tl.to({},{duration:.001},D-.001);
window.addEventListener('hf-seek',e=>render(e.detail.time));render(0);
window.__timelines=window.__timelines||{};window.__timelines.main=tl;
