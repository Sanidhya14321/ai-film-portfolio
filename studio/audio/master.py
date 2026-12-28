# master.py [film...]: fit each chosen track (picks.json) to its film: line its beats up with the film's own cuts, duck under the voice, set loudness. Writes <film>.music.wav.
# Films cut on the beat (movement, salt, yuzu) get beats.js instead, and the picture follows the music.
import librosa,numpy as np,soundfile as sf,subprocess,os,json,sys
O=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(O); SR=48000; fr=lambda *f:[x/30 for x in f]
LEN={"facade":84,"movement":14.4,"crumb":14,"second":26.2,"keeling":15.5,"yuzu":11.6,"salt":13.6}; BEATS={"movement":26,"yuzu":25,"salt":24}
BPM={"facade":104,"movement":96,"salt":76,"yuzu":124,"crumb":116,"second":108,"keeling":66}  # as prompted: left alone, the tracker locks on to the wrong pulse
vo={n:json.load(open(f"{O}/{n}.vo.json")) for n in("second","facade")}; L=lambda n,i,j=0:vo[n]["lines"][i][j]
# where a beat should land: (time, weight). Facade: the front hits the floor on a strong beat.
HITS={"crumb":[(x,1) for x in fr(0,88,170,268,346)],"second":[(L("second",i)-.1,1) for i in range(6)],"keeling":[(0,1),(9.7,2)],"facade":[(L("facade",24,1)+1.18,8),(L("facade",4),1),(L("facade",5),1),(L("facade",9),1)]}
P=json.load(open(f"{O}/picks.json"))
for n in sys.argv[1:] or LEN:
    D=LEN[n]; y,_=librosa.load(f"{O}/takes/{P[n]}",sr=SR,mono=False); y=np.atleast_2d(y); y=np.vstack([y,y])[:2]; m=y.mean(0); T=m.size/SR
    tempo,bt=librosa.beat.beat_track(y=m,sr=SR,units="time",bpm=BPM[n]); tempo=float(np.atleast_1d(tempo)[0]); env=librosa.onset.onset_strength(y=m,sr=SR); et=librosa.times_like(env,sr=SR)
    lev=librosa.feature.rms(y=m,frame_length=24000,hop_length=1024)[0]; lt=librosa.times_like(lev,sr=SR,hop_length=1024); on=lt[np.argmax(lev>.2*np.percentile(lev,90))]
    quiet=lambda a:float((lev[(lt>a)&(lt<a+D-1.5)]<.2*np.percentile(lev,90)).mean())  # dead air inside the film
    if n in BEATS:
        k=BEATS[n]; s=np.interp(bt,et,env); ok=[i for i in range(len(bt)-8) if bt[i]>=on-.05 and bt[i]+D<=T] or [0]
        i=max(ok,key=lambda i:s[i:i+k:4].mean()/s.mean()-6*np.std(np.diff(bt[i:i+k]))-10*quiet(bt[i])); start=max(0,bt[i]-.012); b=[round(float(x-start),3) for x in bt[i:i+k]]; b[0]=0.0
        while len(b)<k: b.append(round(b[-1]+60/tempo,3))
        open(f"{S}/{n}/beats.js","w").write("window.BEATS="+json.dumps(b))
    else:
        q=env/np.percentile(env,95); c=np.arange(max(0,on-.02),max(on,T-D)+.01,.02)
        start=float(max(c,key=lambda a:sum(w*np.interp(a+h,et,q) for h,w in HITS[n])/sum(w for _,w in HITS[n])-2*quiet(a)))
    if n=="facade":  # the track stops for two seconds near its end, then hits: that pause goes under the falling wall and the hit under the landing
        gap=max((t for t in lt if t>T*.6 and t<T-8),key=lambda t:-np.interp(t,lt,lev)); near=(et>gap)&(et<gap+2.5); start=float(et[near][np.argmax(env[near])]-(L("facade",24,1)+1.18))
    a=int(start*SR); x=y[:,a:a+int(D*SR)].copy(); x=np.pad(x,((0,0),(0,int(D*SR)-x.shape[1])))
    f=int(SR*(.35 if n=="yuzu" else 1.3)); x[:,-f:]*=np.linspace(1,0,f)**1.5; x[:,:240]*=np.linspace(0,1,240)
    if n in vo:
        v,_=librosa.load(f"{O}/{n}.vo.wav",sr=SR); v=np.pad(v,(0,max(0,x.shape[1]-v.size)))[:x.shape[1]]; talk=np.clip(np.convolve(np.abs(v)>.02,np.ones(SR//3)/(SR//3),"same")*2,0,1)
        x=x/np.sqrt((x**2).mean())*.10*(1-.58*talk); v=v/np.sqrt((v[np.abs(v)>.02]**2).mean())*.17; x=x+v
        if n=="second": e=int((L(n,6,1)+.55)*SR); r=int(.12*SR); x[:,e-r:e]*=np.linspace(1,0,r); x[:,e:]=0  # the extra second is silent
    tmp=f"{O}/{n}.tmp.wav"; sf.write(tmp,x.T,SR); subprocess.run(["ffmpeg","-v","error","-y","-i",tmp,"-af","loudnorm=I=-15:TP=-1.2:LRA=11","-ar","48000",f"{O}/{n}.music.wav"],check=True); os.remove(tmp)
    print(f"{n}: {P[n]} tempo {tempo:.1f}, from {start:.2f}s of {T:.0f}s, dead air {quiet(start):.0%}",flush=True)
