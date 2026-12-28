await document.fonts.load('190px "Instrument Serif"');
const T=THREE,D=13.6,B=window.BEATS,cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,p)=>a+(b-a)*p,sm=p=>p*p*(3-2*p);
const r=new T.WebGLRenderer({canvas:document.getElementById('gl'),preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(1920,1080,false);
const u={t:{value:0},ro:{value:new T.Vector3()},ta:{value:new T.Vector3()},fl:{value:2},dusk:{value:0}};
const frag=`precision highp float;uniform float t,fl,dusk;uniform vec3 ro,ta;out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
// wind-built ridge: long climb, short slip face, knife crest
float tri(float x){float f=fract(x);return f<.72?pow(f/.72,1.35):pow(1.-(f-.72)/.28,1.15);}
float H(vec2 p){vec2 q=p+vec2(9.*n(p*.035),5.*n(p*.05+7.));
 float a=tri(q.y*.042+.35*sin(q.x*.045)+.6*n(q*.02))*(5.2*(.35+.9*n(p*.021+3.)));
 float b=tri(q.y*.13+q.x*.05+.5*n(q*.07))*1.05*n(p*.05+11.);
 float dz=p.y-(34.+3.*sin(p.x*.06));float c=(dz<0.?exp(dz*.105):exp(-dz*.24));float m=1.-.75*c;
 return (a*.75+b)*m+c*(8.6+.9*sin(p.x*.075+1.))+.22*n(p*.22);}
vec3 path(float s){float x=s;float z=34.+3.*sin(x*.06);return vec3(x,0.,z);}
float seg(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r0,r1,h);}
const int N=8;vec3 W[N];
float figs(vec3 p,out float lan){float d=1e5;lan=1e5;for(int i=0;i<N;i++){vec3 w=W[i];if(abs(p.x-w.x)>2.5)continue;float sw=sin(t*4.6+float(i)*1.9);
  float k=.92+.16*h1(vec2(i,3.));d=min(d,seg(p,w,w+vec3(.08,1.25*k,0.),.36,.17));float hd=length((p-w-vec3(.17,1.47*k,0.))*vec3(1.,.86,1.))-.15,sh=seg(p,w+vec3(-.02,1.08*k,-.10),w+vec3(.12,1.30*k,.02),.21,.13);float bl=clamp(.5+.5*(sh-hd)/.12,0.,1.);d=min(d,mix(sh,hd,bl)-.12*bl*(1.-bl));
  d=min(d,seg(p,w+vec3(.08,1.30*k,0.),w+vec3(-.42,1.12*k+.07*sin(t*5.+float(i)*2.3),.05*sw),.085,.03));if(i%3!=1)d=min(d,seg(p,w+vec3(-.24,.80*k,0.),w+vec3(-.20,1.08*k,0.),.19,.15));d=min(d,seg(p,w+vec3(-.2,.0,.25*sw),w+vec3(.0,.6,0.),.09,.14));
  if(i%2==0){vec3 l=w+vec3(.62,.78+.04*sw,-.15);lan=min(lan,length(p-l)-.1);d=min(d,seg(p,w+vec3(.1,1.05*k,0.),l+vec3(0,.12,0),.05,.03));}}return d;}
vec3 S;
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 hi=mix(vec3(.13,.25,.40),vec3(.010,.022,.058),dusk),mi=mix(vec3(.46,.50,.50),vec3(.060,.105,.17),dusk),lo=mix(vec3(.98,.74,.44),vec3(.52,.25,.11),dusk);
 vec3 c=mix(lo,mi,smoothstep(0.,.13,y));c=mix(c,hi,smoothstep(.07,.52,y));float s=dot(d,S);
 c+=vec3(1.,.55,.22)*pow(max(s,0.),5.)*mix(.35,.16,dusk);
 // thin cloud bars, lit from under
 float cb=smoothstep(.50,.86,.55*n(vec2(atan(d.x,d.z)*4.+t*.012+1.5*n(d.xy*9.),d.y*38.+2.*n(d.xy*14.)))+.30*n(vec2(atan(d.x,d.z)*13.+t*.02,d.y*92.))+.15*n(vec2(atan(d.x,d.z)*41.,d.y*190.)))*smoothstep(.03,.09,y)*smoothstep(.34,.12,y);c=mix(c,mix(vec3(1.,.80,.56),vec3(.40,.20,.13),dusk),cb*.55);
 vec2 g=vec2(atan(d.x,d.z),d.y)*170.;vec2 id=floor(g);float st=h1(id);vec2 off=vec2(h1(id+3.),h1(id+9.))*.6+.2;c+=smoothstep(.13,0.,length(fract(g)-off))*step(.955,st)*smoothstep(.16,.5,y)*dusk*(.55+.45*sin(t*3.+st*90.))*vec3(.9,.95,1.);
 return c;}
float shadow(vec3 p){float s=1.,q=.25;for(int i=0;i<34;i++){float h=p.y+S.y*q-H(p.xz+S.xz*q);s=min(s,7.*h/q);if(s<0.)break;q*=1.17;q+=.12;}return smoothstep(0.,1.,s);}
vec3 shade(vec2 fc){vec2 v=(2.*fc-vec2(1920.,1080.))/1080.;vec3 f=normalize(ta-ro),R=normalize(cross(vec3(0,1,0),f)),U=cross(f,R);vec3 d=normalize(v.x*R+v.y*U+fl*f);
 float q=.1,pq=0.,m=0.,lan,glow=0.;vec3 p;bool hit=false;
 for(int i=0;i<230;i++){p=ro+d*q;float h=p.y-H(p.xz);float fg=1e5;if(abs(p.z-34.)<7.&&h<4.){fg=figs(p,lan);glow+=.0055/(.012+max(lan,0.)*max(lan,0.)*1.4)*min(fg,.4);if(lan<.012){m=2.;hit=true;break;}if(fg<.008){m=1.;hit=true;break;}fg=min(fg,lan);}
  if(h<.0012*q){float a=pq,b=q;for(int k=0;k<7;k++){float c=.5*(a+b);vec3 e=ro+d*c;if(e.y<H(e.xz))b=c;else a=c;}q=b;p=ro+d*q;hit=true;break;}
  pq=q;q+=min(max(h*.36,.012),fg*.8);if(q>260.)break;}
 vec3 sk=sky(d),c=sk;vec3 sun=mix(vec3(1.,.66,.36)*1.55,vec3(1.,.40,.16)*.34,dusk),amb=mix(vec3(.11,.17,.27),vec3(.020,.036,.075),dusk);
 if(hit){if(m==2.){c=vec3(1.,.80,.44)*1.5;}
  else if(m==1.){float rim=pow(1.-abs(dot(normalize(cross(dFdx(p),dFdy(p))),d)),2.);c=vec3(.035,.03,.06)+sun*.10*rim;}
  else{vec2 e=vec2(.004*q+.004,0);vec3 N0=normalize(vec3(H(p.xz-e.xy)-H(p.xz+e.xy),2.*e.x,H(p.xz-e.yx)-H(p.xz+e.yx)));
   float rp=sin((p.x*.55+p.z*2.1+1.6*n(p.xz*.7))*7.5)*exp(-q*.045);vec3 nn=normalize(N0+vec3(.05,0.,.19)*rp*.55);
   float df=max(dot(nn,S),0.),sh=shadow(p+N0*.05);vec3 al=mix(vec3(.93,.84,.76),vec3(.98,.93,.90),smoothstep(.5,1.,N0.y));
   float sp=pow(max(dot(reflect(d,nn),S),0.),22.)*sh*.35;float gl=step(.9965,h1(floor(p.xz*60.)))*pow(max(dot(reflect(d,nn),S),0.),6.)*sh*exp(-q*.06);
   c=al*(sun*df*sh*1.5+amb*(.55+.45*N0.y)+sun*.09*max(dot(nn,normalize(vec3(-S.x,.2,-S.z))),0.))+sun*(sp+gl*1.6);
   for(int i=0;i<N;i+=2){vec3 l=W[i]+vec3(.62,.78,-.15)-p;float d2=dot(l,l);c+=al*vec3(1.,.52,.18)*max(dot(nn,normalize(l)),0.)*(1.5/(1.+d2*.8))*(.12+dusk);}}
  float fg=1.-exp(-pow(q*.0062,1.7));vec3 fc2=sky(normalize(vec3(d.x,.012,d.z)));c=mix(c,fc2,fg);}
 c+=vec3(1.,.55,.2)*min(glow,1.2)*(.18+.62*dusk);
 return c;}
void main(){S=normalize(vec3(-1.,mix(.36,.15,dusk),.42));for(int i=0;i<N;i++){float s=-11.+float(i)*2.5+t*.62+.5*h1(vec2(i,8.));vec3 w=path(s);w.y=H(w.xz)-.05+.05*abs(sin(t*4.6+float(i)*1.9));W[i]=w;}
 vec3 c=vec3(0.);c+=shade(gl_FragCoord.xy+vec2(-.25,-.12));c+=shade(gl_FragCoord.xy+vec2(.25,.12));c*=.5;
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*mix(.80,1.02,dusk);c=pow(c,vec3(mix(1.16,1.,dusk)));c=pow(clamp(c,0.,1.),vec3(1./2.05));vec2 v=gl_FragCoord.xy/vec2(1920.,1080.)-.5;c*=1.-.32*dot(v,v);
 c+=(h1(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;o=vec4(c,1.);}`;
const sc=new T.Scene(),cm=new T.OrthographicCamera(-1,1,1,-1,0,1);
sc.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:u,vertexShader:'in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:frag})));
// the edit: [first beat, story time from, to, own camera]
const EDIT=[[0,0,3.2],[4,5,6.4,[[-9,13.2,18],[-6.5,13.0,19],[-2.5,9.6,34],[0.2,9.6,34],3.6]],[8,7,8,[[7,10.4,25.5],[5.4,10.5,26],[2.4,10.3,34],[4.0,10.3,34],3.7]],[11,8.6,15]];
function render(now){let i=0;while(i<EDIT.length-1&&now>=B[EDIT[i+1][0]])i++;const s0=B[EDIT[i][0]],s1=i<EDIT.length-1?B[EDIT[i+1][0]]:D,k=cl((now-s0)/(s1-s0)),t=mix(EDIT[i][1],EDIT[i][2],k),own=EDIT[i][3];const p=t/15,e=sm(p);u.t.value=now;u.dusk.value=sm(cl((t-1)/11));
  u.ro.value.set(mix(15,1,e),mix(9.6,7.4,e),mix(-12,12.5,p*.5+e*.5));u.ta.value.set(mix(-4,.5,e),mix(7.0,12.6,sm(cl((t-1)/11))),36);u.fl.value=mix(1.9,1.8,e);if(own){u.ro.value.set(...own[0].map((v,j)=>mix(v,own[1][j],k)));u.ta.value.set(...own[2].map((v,j)=>mix(v,own[3][j],k)));u.fl.value=own[4]}r.render(sc,cm)}
const tl=gsap.timeline({paused:true});tl.fromTo('#title span',{opacity:0,filter:'blur(14px)'},{opacity:1,filter:'blur(0px)',duration:1.0,stagger:.24,ease:'power2.out'},B[11]+.35);tl.to({},{duration:.001},D-.001);
window.addEventListener('hf-seek',e=>render(e.detail.time));render(0);window.__timelines=window.__timelines||{};window.__timelines.main=tl;
