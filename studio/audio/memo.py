# memo.py: the soundtrack of "memo". Voice first: a calm synth piece only opens, turns and closes the film, and soft clicks land on the film's own movement times (cues.mjs).
import json,os,re,urllib.request,numpy as np,librosa,soundfile as sf,subprocess
from sfx import bp,rms,clip,SR,O,S
SRC="https://incompetech.com/music/royalty-free/mp3-royaltyfree/New%20Direction.mp3"; mp3=f"{O}/recordings/memo-music.mp3"
os.makedirs(f"{O}/recordings",exist_ok=True)
if not os.path.exists(mp3): open(mp3,"wb").write(urllib.request.urlopen(urllib.request.Request(SRC,headers={"User-Agent":"audio-fetch/1.0"}),timeout=600).read())
C=json.load(open(f"{O}/memo.cues.json")); D=C["D"]; n=int(D*SR); t=np.arange(n)/SR
v,_=librosa.load(f"{O}/memo.vo.wav",sr=SR); v=np.pad(v,(0,max(0,n-v.size)))[:n]; talk=np.clip(np.convolve(np.abs(v)>.02,np.ones(SR//3)/(SR//3),"same")*2,0,1); v=v/np.sqrt((v[np.abs(v)>.02]**2).mean())*.17
M,_=librosa.load(mp3,sr=SR,mono=False,offset=20,duration=D); M=bp(M.T,60,6000).T; M=np.pad(M,((0,0),(0,max(0,n-M.shape[1]))))[:,:n]
# on for the opening and title, the turn to the results, and the verdict; silent under the explanation
gate=np.interp(t,[0,.6,24,28,77.5,80,86,90,120,123.5,D-2,D],[0,1,1,0,0,.9,.9,0,0,1,1,0])
mu=M/np.sqrt((M**2).mean())*.035*gate*(1-.55*talk)
fx=np.zeros(n)
def put(db,times,name="click-soft",**k):
    y,i=clip(name,**k); y=y*10**((db+5)/20)
    for t0 in times: a=int(t0*SR)-i; s=max(0,-a); b=min(n,a+len(y)); fx[max(0,a):b]+=y[s:b-a]
soft=dict(semi=-5,hi=3000,end=.17); low=dict(semi=-12,hi=2000,end=.17)
put(-19,C["card"]+C["cut"]+C["step"]+C["ask"]+C["rise"]+C["drop"],**soft); put(-18,C["settle"]+C["land"]+C["layers"]+C["bar"]+C["freeze"]+C["lift"]+C["paper"],**low)
put(-20,C["tick"],semi=2,hi=4500,end=.15); put(-20,C["fall"]+C["dim"]+C["unlink"],semi=-15,hi=1600,end=.2); put(-25,C["zoom"]+C["title"][:1],name="whoosh-short",end=.45,hi=3500)
a,b=C["fill"]; put(-27,np.arange(a,b,.11),semi=4,hi=3500,end=.08)
out=mu+v+fx; tmp=f"{O}/memo.tmp.wav"; sf.write(tmp,out.T,SR)
m=json.loads(re.search(r"\{[^{}]*\}",subprocess.run(["ffmpeg","-hide_banner","-i",tmp,"-af","loudnorm=I=-15:TP=-1.4:LRA=11:print_format=json","-f","null","-"],capture_output=True,text=True).stderr)[0]); gain=-15-float(m["input_i"])
subprocess.run(["ffmpeg","-v","error","-y","-i",tmp,"-af",f"volume={gain:.2f}dB,alimiter=limit=0.8:level=0:attack=2:release=60,aresample=48000","-c:a","pcm_s16le",f"{S}/memo/assets/score.wav"],check=True); os.remove(tmp)
db=lambda x,y:round(float(20*np.log10(x/y)),1); sp=np.abs(v)>.02
print("music under the voice, dB:",db(rms(mu[:,sp&(gate>.8)]),rms(v[sp])),"| music on for",round(float((gate>.1).mean()*100)),"% of the film | loudest click against the voice's peak, dB:",db(np.abs(fx).max(),np.abs(v).max()))
