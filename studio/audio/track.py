# track.py: the soundtrack of "track". Real recordings only: one licensed piece of music cut at bar lines, and foley placed on the film's own movement times (cues.mjs).
# The recordings are fetched to audio/recordings (not committed). Their credits are written to studio/track/CREDITS.md.
import json,os,re,sys,urllib.request,numpy as np,librosa,soundfile as sf,subprocess
from sfx import bp,rms,SR,O,S
BY="https://creativecommons.org/licenses/by/4.0/"; CC0="https://creativecommons.org/publicdomain/zero/1.0/"; FS="https://freesound.org/people/"
REC={ # name: (title, author, licence, page, file)
 "music":("Rainbows","Kevin MacLeod (incompetech.com)",BY,"https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600063","https://incompetech.com/music/royalty-free/mp3-royaltyfree/Rainbows.mp3")}
for k,v in json.load(open(f"{O}/track.sounds.json")).items(): REC[k]=tuple(v)
os.makedirs(f"{O}/recordings",exist_ok=True); path=lambda k:f"{O}/recordings/{k}.mp3"
for k,v in REC.items():
    if not os.path.exists(path(k)): open(path(k),"wb").write(urllib.request.urlopen(urllib.request.Request(v[4],headers={"User-Agent":"audio-fetch/1.0"}),timeout=60).read())
open(f"{S}/track/CREDITS.md","w").write("# Sound credits\n\nTrimmed, filtered, pitched and mixed for this film.\n\n"+"".join(f'- "{t}" by {a}, [{"CC0" if l==CC0 else "CC BY "+l.split("/")[-2]}]({l}), [source]({p})\n' for t,a,l,p,_ in REC.values()))
C=json.load(open(f"{O}/track.cues.json")); vo=json.load(open(f"{O}/track.vo.json")); D=C["D"]; n=int(D*SR)
def cut(name,a,d,semi=0,lo=150,hi=11000,tail=.06):  # d seconds from just before a hit; index 0 is the hit itself
    y,_=librosa.load(path(name),sr=SR,offset=max(0,a-.02),duration=d*2**(semi/12)+.02)
    if semi: y=librosa.resample(y,orig_sr=SR,target_sr=int(SR*2**(-semi/12)))
    y=bp(y,lo,hi); i=int(np.argmax(np.abs(y)>.25*np.abs(y).max())) if d<1.5 else 0; y=y[max(0,i-96):]; f=min(len(y)//2,int(tail*SR)); y[-f:]*=np.linspace(1,0,f)**1.5; y[:48]*=np.linspace(0,1,48); return y/np.abs(y).max()
# ---- music: enters after the marble has fallen, steps up on the title; 40 bars later the piece repeats, so one splice there lets its real ending close the film
BAR=240/110; M,_=librosa.load(path("music"),sr=SR,mono=False); IN,REPEAT=4.59,40*BAR
m1=M.mean(0); env=lambda a:librosa.onset.onset_strength(y=m1[int(a*SR):int((a+16)*SR)],sr=SR,hop_length=256)
src=.604+2*BAR; join=IN+41*BAR; a=src+41*BAR; e0=env(a); fine=max(np.arange(-.12,.12,.004),key=lambda d:np.corrcoef(e0,env(a+REPEAT+d)[:len(e0)])[0,1]); fit=np.corrcoef(e0,env(a+REPEAT+fine)[:len(e0)])[0,1]
mu=np.zeros((2,n)); x=int(.03*SR); up=np.sin(np.linspace(0,np.pi/2,x)); i,j=int(IN*SR),int(join*SR)
p=M[:,int(src*SR):int(src*SR)+j-i+x].copy(); p[:,-x:]*=up[::-1]; mu[:,i:j+x]+=p
q=M[:,int((a+REPEAT+fine)*SR):][:,:n-j].copy(); q[:,:x]*=up; mu[:,j:j+q.shape[1]]+=q
t=np.arange(n)/SR; mu*=np.interp(t,[0,IN,11.0,11.2,D],[.6,.6,.6,1,1]); mu*=np.interp(t,[0,D-.5,D],[1,1,0])
v,_=librosa.load(f"{O}/track.vo.wav",sr=SR); v=np.pad(v,(0,max(0,n-v.size)))[:n]; talk=np.clip(np.convolve(np.abs(v)>.02,np.ones(SR//3)/(SR//3),"same")*2,0,1)
mu=mu/np.sqrt((mu**2).mean())*.098*(1-.6*talk); v=v/np.sqrt((v[np.abs(v)>.02]**2).mean())*.17
# ---- foley: (sound, peak level in dBFS, times)
fx=np.zeros(n); rows=[]
def put(y,db,times,by=0):
    g=10**(db/20)
    for k,t0 in enumerate(times):
        i=int(t0*SR)-96; b=min(n,i+len(y)); s=max(0,-i); fx[max(0,i):b]+=g*10**(by*k/20)*y[s:b-i]
def roll(t0,t1,db):  # a rolling marble that gathers speed, stopped by whatever comes next
    y=cut("roll",.05,min(6.6,t1-t0),lo=220,hi=7000,tail=.05); y*=np.linspace(.35,1,len(y)); put(y,db,[t0])
for a0,b0 in C["roll"]: roll(a0,b0,-15 if a0==0 else -25)
HITS=[cut("floor",x,.28) for x in(2.30,2.67,2.97)]
f=C["floor"]; put(HITS[0],-8,[f[0]]); [put(HITS[k%3],-12-4*k,[f[1+k]]) for k in range(3)]; put(HITS[0],-11,[f[4]])
for k in(5,7,9): put(HITS[0],-13,[f[k]]); put(HITS[1],-19,[f[k+1]])
snap=cut("snap",.05,.3); put(snap,-7,C["click"]); put(cut("snap2",.05,.3,semi=-2),-7,C["wood"]); put(cut("snap2",.05,.3,semi=3),-15,C["unclick"])
for (a0,b0) in C["pour"]:
    y=cut("many",.4,min(b0-a0+.6,6),lo=250,hi=9000,tail=.5); put(y,-17,[a0+.5])
N=7; a0,b0=C["ladder"][0]; [put(cut("tick",.05,.12,semi=k),-19,[a0+(b0-a0)*(k+.5)/N]) for k in range(N)]
put(cut("book",.47,.32,semi=-3,lo=45,hi=5000),-8,C["book"]); put(cut("knock",.12,.25),-9,C["tok"]); put(cut("knock",.12,.3,semi=-7,lo=80),-12,C["buzz"]); put(cut("knock",.12,.25,semi=4),-12,C["trap"])
put(cut("bowl",.05,.45),-12,C["bin"]); put(cut("gate",.09,.5,semi=-3,lo=80),-6,C["gate"]); put(cut("snap",.05,.2,semi=5),-15,C["flag"])
put(cut("pencil",.05,.5,lo=700,hi=9000),-21,C["pencil"]); put(cut("ratchet",1.36,.45,lo=500,hi=7000),-24,C["liftup"]); put(cut("bell",.05,2.2,semi=0,lo=400,hi=9000,tail=1.2),-17,C["bell"])
out=mu+v+fx; tmp=f"{O}/track.tmp.wav"; sf.write(tmp,out.T,SR)
flt="loudnorm=I=-15:TP=-1.4:LRA=11"; m=json.loads(re.search(r"\{[^{}]*\}",subprocess.run(["ffmpeg","-hide_banner","-i",tmp,"-af",flt+":print_format=json","-f","null","-"],capture_output=True,text=True).stderr)[0])
gain=-15-float(m["input_i"]); subprocess.run(["ffmpeg","-v","error","-y","-i",tmp,"-af",f"volume={gain:.2f}dB,alimiter=limit=0.8:level=0:attack=2:release=60,aresample=48000","-c:a","pcm_s16le",f"{S}/track/assets/score.wav"],check=True); os.remove(tmp)
# each effect must be heard over the voice and music at its own moment, and none may jump out
w=int(.1*SR); base=mu.mean(0)+v; hi=lambda z:bp(z,1200,9000)
bh,fh=hi(base),hi(fx)
for k in("click","wood","floor","book","tok","bin","gate","bell","flag","trap","pencil"): print(k,[round(float(20*np.log10((rms(fh[int(t*SR):int(t*SR)+w//2]))/(rms(bh[int(t*SR):int(t*SR)+w//2])+1e-4))),1) for t in C[k]])
print(f"splice at {join:.2f}s, match {fit:.2f}, shift {fine*1000:.0f} ms; music ends {np.where(np.abs(mu).max(0)>.004)[0][-1]/SR:.1f}s; gain {gain:+.1f} dB")
