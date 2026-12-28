await Promise.all([document.fonts.load('400 40px Fraunces'),document.fonts.load('italic 400 40px Fraunces')]);
const D=15.5,d=window.CO2,g=document.getElementById('c').getContext('2d');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p,sm=p=>p*p*(3-2*p),seg=(t,a,b,e=sm)=>e(cl((t-a)/(b-a)));
const INK='#16233f',RED='#d0402a',PAPER='#f1e8d6';let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
// paper tooth, painted once
const pc=document.createElement('canvas');pc.width=1920;pc.height=1080;{const q=pc.getContext('2d');q.fillStyle=PAPER;q.fillRect(0,0,1920,1080);for(let i=0;i<26000;i++){q.fillStyle=`rgba(${rnd()>.5?'120,95,55':'255,255,250'},${rnd()*.1})`;q.fillRect(rnd()*1920,rnd()*1080,1+rnd()*3,1)}}
const val=x=>{let lo=0,hi=d.length-1;if(x<=d[0][0])return d[0][1];if(x>=d[hi][0])return d[hi][1];while(hi-lo>1){const m=lo+hi>>1;d[m][0]<=x?lo=m:hi=m}return mix(d[lo][1],d[hi][1],(x-d[lo][0])/(d[hi][0]-d[lo][0]))};
const END=d[d.length-1][0];
// the drawing is timed in story seconds; the film plays them faster, fastest through the first two seasons
const KEY=[[0,0],[4.4,6.2],[9.7,13.4],[15.5,19.6]],warp=(x,i,j)=>{let k=1;while(k<KEY.length-1&&x>KEY[k][i])k++;const a=KEY[k-1],b=KEY[k];return a[j]+(b[j]-a[j])*(x-a[i])/(b[i]-a[i])},film=s=>warp(s,1,0);
function render(now){const t=warp(now,0,1);
  const p=seg(t,6.2,13.4,x=>x*x*x*(x*(x*6-15)+10));
  const cur=t<6.2?(t<.4?mix(1958.2,1958.36,t/.4):t<3.1?mix(1958.36,1958.79,seg(t,.4,3.1,x=>mix(x,sm(x),.6))):mix(1958.79,1959.38,seg(t,3.1,6.2,x=>mix(x,sm(x),.6)))):mix(1959.38,END,p);
  const X0=mix(1958.06,1954.6,p),X1=mix(1959.72,2031.5,p),Y0=mix(311.4,300,p),Y1=mix(321.6,455,p);
  const X=x=>mix(150,1770,(x-X0)/(X1-X0)),Y=y=>mix(985,150,(y-Y0)/(Y1-Y0));
  g.drawImage(pc,0,0);
  // engraving strokes: one per month, from the curve to the floor
  g.lineCap='round';
  for(const[x,y]of d){if(x>cur)break;const px=X(x);if(px<-20)continue;g.globalAlpha=mix(.55,.8,p);g.strokeStyle=p<.5?INK:'#8294bd';g.lineWidth=mix(6,1.05,p);g.beginPath();g.moveTo(px,Y(y)+mix(30,7,p));g.lineTo(px,985);g.stroke()}
  g.globalAlpha=1;
  // years on the floor line
  g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(150,985);g.lineTo(1770,985);g.stroke();
  g.fillStyle=PAPER;g.textAlign='center';
  const lab=(y,a)=>{if(a<=0)return;const x=X(y);if(x<150||x>1770)return;g.globalAlpha=a;g.font='400 34px Fraunces';const w=g.measureText(y).width+26;g.fillStyle=PAPER;g.fillRect(x-w/2,922,w,46);g.fillStyle=INK;g.fillText(y,x,957);g.globalAlpha=1};
  for(let y=1959;y<=1961;y++)if(y+.02<cur)lab(y,1-seg(t,6.2,7.4));
  for(let y=1960;y<=2020;y+=10)if(y+1<cur)lab(y,seg(t,8,9.2)*cl((cur-y-1)/2));
  // the curve
  g.strokeStyle=RED;g.lineJoin='round';g.lineWidth=mix(13,5.5,p);g.beginPath();let f=1;for(const[x,y]of d){if(x>cur)break;f?g.moveTo(X(x),Y(y)):g.lineTo(X(x),Y(y));f=0}const cy=val(cur);g.lineTo(X(cur),Y(cy));g.stroke();
  g.fillStyle=RED;g.beginPath();g.arc(X(cur),Y(cy),mix(19,13,p),0,7);g.fill();
  // the reading rides the pen
  const hx=X(cur),hy=Y(cy);g.fillStyle=RED;g.font=`420 ${mix(76,150,seg(t,11.5,14))}px Fraunces`;
  g.textAlign=p>.5?'right':'left';g.fillText(cy.toFixed(1),p>.5?hx-34+mix(0,40,seg(t,12.6,14)):hx+38,p>.5?hy-54:hy+22);
  // the last reading keeps breathing
  if(t>13.6){const u=((t-13.6)%2.1)/2.1;g.globalAlpha=(1-u)**2*.7;g.strokeStyle=RED;g.lineWidth=5;g.beginPath();g.arc(hx,hy,12+u*78,0,7);g.stroke();g.globalAlpha=1}
  // where it started
  const s=seg(t,14.1,15);if(s>0){g.globalAlpha=s;g.textAlign='left';g.font='420 66px Fraunces';g.fillStyle=RED;g.fillText(d[0][1].toFixed(1),X(d[0][0]),Y(d[0][1])-46);g.globalAlpha=1}
}
const tl=gsap.timeline({paused:true});
const say=(id,at,off,gap=.13)=>{const s=document.querySelectorAll(id+' span');tl.fromTo(s,{opacity:0,filter:'blur(7px)'},{opacity:1,filter:'blur(0px)',duration:.4,stagger:gap,ease:'power2.out'},at);if(off)tl.to(s,{opacity:0,filter:'blur(6px)',duration:.3,stagger:.02,ease:'power2.in'},off)};
say('#a',.05,film(3.05),.09);say('#b',film(3.3),film(6.2),.09);say('#d',film(13.9),0,.12);tl.fromTo('#src',{opacity:0},{opacity:1,duration:.4},film(14.8));
tl.fromTo('#root',{scale:1},{scale:1.035,transformOrigin:'50% 60%',duration:D-film(13.4),ease:'sine.out'},film(13.4));
tl.to({},{duration:.001},D-.001);
window.addEventListener('hf-seek',e=>render(e.detail.time));render(0);
window.__timelines=window.__timelines||{};window.__timelines.main=tl;
