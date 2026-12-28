# The clicks are low-passed because this music has little treble, and bright clicks spike out of it.
# sfx.py [film...]: lay quiet effects under <film>.music.wav, timed from the film's own animation, and write the film's score.wav.
# Recordings: the sounds bundled with the HyperFrames plugin (Pixabay licence: fine inside a film, not to be shared as files, so they stay out of this repo).
# Wind, breath and fizz are shaped noise.
import glob,json,os,sys,numpy as np,librosa,soundfile as sf
from scipy.signal import butter,sosfiltfilt
O=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(O); SR=48000
LIB=(glob.glob(os.path.expanduser("~/.claude/plugins/cache/hyperframes/hyperframes/*/media-use/audio/assets/sfx"))or sys.exit("HyperFrames plugin not found"))[-1]
def bp(x,lo,hi): return sosfiltfilt(butter(2,[lo,hi],"band",fs=SR,output="sos"),x,axis=0)
def clip(name,semi=0,lo=180,hi=9000,end=.35):  # -> sound, index of the moment that must land on the picture
    y,_=librosa.load(f"{LIB}/{name}.mp3",sr=SR); y=y[:int(end*SR)]
    if semi: y=librosa.resample(y,orig_sr=SR,target_sr=int(SR*2**(-semi/12)))
    y=bp(y,lo,hi); a=np.abs(y); i=int(np.argmax(np.convolve(a,np.ones(960),"same"))) if "whoosh" in name else int(np.argmax(a>.2*a.max()))
    f=480; y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); return y/np.abs(y).max(),i
def noise(n,lo,hi,seed): return bp(np.random.default_rng(seed).standard_normal((n,2)),lo,hi)
def bumps(n,pts):  # smooth envelope through (time, level) points
    t,v=zip(*pts); x=np.interp(np.arange(n)/SR,t,v); k=int(.25*SR); return np.convolve(np.pad(x,k,"edge"),np.hanning(k)/np.hanning(k).sum(),"same")[k:-k]
TICK=dict(name="click-soft",semi=-5,hi=2600,end=.17); TOCK=dict(name="click-soft",semi=-12,hi=2000,end=.17); KEY=dict(name="key-press",semi=-4,hi=2200,end=.2); POP=dict(name="pop",end=.3); AIR=dict(name="whoosh-short",end=.45)
vo=json.load(open(f"{O}/vo.json")); w=[x["s"] for x in vo["words"]]; L=vo["lines"]; W=[];k=0
for l in L: c=len(l[2].split()); W.append(w[k:k+c]); k+=c
B=json.loads(open(f"{S}/yuzu/beats.js").read().split("=")[1]); fr=lambda f:f/30
# groups: (sound, dB over the music in the sound's own band, times). Beds: (low Hz, high Hz, dB, envelope)
FILMS={
 "movement":dict(hits=[(TICK,1,[k*.4 for k in range(1,18)]),                                   # balance wheel passes centre every 0.4 s
   (KEY,4,[7.3+tl*2.6+.5 for tl in(0,.2,.4,.56,.72)]),                                         # parts seat
   (AIR,2,[11.2])]),                                                                           # the watch turns over
 "crumb":dict(hits=[(AIR,2,[fr(134),fr(238),fr(458)]),(TICK,4,[fr(214),fr(322)]),(KEY,-3,[fr(356)]),(POP,2,[fr(375)])]),
 "second":dict(hits=[(TICK,-2,[-.3+i/59*(W[0][7]+.32)+.17 for i in range(5,60,5)]),(TOCK,4,[L[1][0]+.2]),
   (TICK,2,[W[2][15]-1.02]),(TOCK,5,[W[2][15]-.03]),(TICK,2,[W[3][1]]),
   (TICK,-3,[W[4][3]+i*(L[4][1]-W[4][3]-.35)/27+.05 for i in range(27)]),(AIR,2,[W[5][4]+.1])],until=L[6][1]+.5),
 "keeling":dict(hits=[],beds=[(350,2200,-3,[(0,0),(.4,.2),(2.6,1),(3.2,.25),(5.4,.9),(6.4,0),(13.6,0),(14.2,.6),(15.6,.1),(16.3,.5),(17.7,.05),(18.4,.35),(19.6,0),(20,0)])]),
 "yuzu":dict(hits=[(POP,3,B[:4]+[B[20]]),(TICK,0,B[4:8]),(AIR,3,[B[12]+.2]),(TOCK,5,[B[12]+.26])],beds=[(3000,9000,-1,[(0,0),(B[16]-.05,0),(B[16]+.25,1),(B[19],.7),(B[20],0),(12,0)])]),
 "salt":dict(hits=[],beds=[(220,1300,0,[(0,.5),(2.2,1),(4.5,.45),(7,.9),(9.4,.4),(12,.6),(14,.2),(15,0)])]),
}
rms=lambda x:float(np.sqrt((x**2).mean())+1e-9)
def mix(film):
    m,_=sf.read(f"{O}/{film}.music.wav",always_2d=True); m=np.repeat(m,2,1) if m.shape[1]==1 else m; n=len(m); fx=np.zeros((n,2)); F=FILMS[film]; rows=[]
    for spec,db,times in F["hits"]:
        y,at=clip(**spec); P=np.abs(np.fft.rfft(y))**2; f=np.fft.rfftfreq(y.size,1/SR); c=np.cumsum(P)/P.sum(); lo,hi=max(100,f[np.searchsorted(c,.1)]),min(9000,f[np.searchsorted(c,.9)]*1.2+50)
        band=bp(m.mean(1),lo,hi); eb=bp(np.pad(y,2400),lo,hi); e=max(rms(eb[i:i+2400]) for i in range(0,len(eb)-2400,480)); floor=.4*rms(band)
        near=[max(floor,rms(band[max(0,int((t-.12)*SR)):int((t+.12)*SR)])) for t in times]
        g=min(10**(db/20)*float(np.percentile(near,35))/e,.35*np.abs(m).max())  # one gain per group keeps repeats even; the cap stops spikes
        for t in times:
            i=int(round(t*SR))-at; a,b=max(0,i),min(n,i+y.size)
            if b>a: fx[a:b]+=(g*y[a-i:b-i])[:,None]
        rows.append(f"{spec['name']} x{len(times)} {20*np.log10(g):.0f} dBFS")
    for j,(lo,hi,db,pts) in enumerate(F.get("beds",[])):
        z=noise(n,lo,hi,7+j); z*=10**(db/20)*rms(bp(m.mean(1),lo,hi))/rms(z); fx+=z*bumps(n,pts)[:,None]; rows.append(f"bed {lo}-{hi} Hz")
    if "until" in F: k=int(F["until"]*SR); fx[k:]=0
    out=m+fx; pk=np.abs(librosa.resample(out.T,orig_sr=SR,target_sr=4*SR)).max(); out*=min(1,10**(-1.2/20)/pk)
    sf.write(f"{S}/{film}/{'public' if film=='crumb' else 'assets'}/score.wav",out,SR,subtype="PCM_16")
    q=SR//10; lift=[20*np.log10((rms(out[i:i+q])+1e-5)/(rms(m[i:i+q])+1e-5)) for i in range(0,n-q,q)]
    print(f"{film}: {', '.join(rows)}; biggest 0.1 s lift {max(lift):+.1f} dB at {np.argmax(lift)/10:.1f}s, overall {20*np.log10(rms(out)/rms(m)):+.2f} dB, turned down {20*np.log10(max(1,pk/10**(-1.2/20))):.1f} dB",flush=True)
    return m,fx,out
if __name__=="__main__":
    y,at=clip(**TICK); assert np.abs(y[:max(1,at-480)]).max()<.25,"tick must start where it is placed"
    for film in sys.argv[1:] or FILMS: mix(film)
