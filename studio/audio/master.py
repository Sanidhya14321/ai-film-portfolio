# Fit each generated track to its film: find where it really starts, line beats up, duck under the voice, set loudness.
import librosa, numpy as np, soundfile as sf, subprocess, os, json
O=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(O); SR=48000
LEN={"movement":16,"crumb":17.5,"second":29,"keeling":20,"yuzu":11.6,"salt":15}
for n,D in LEN.items():
    raw=f"{O}/{n}.raw.wav"
    if not os.path.exists(raw): print("missing",n); continue
    y,_=librosa.load(raw,sr=SR,mono=False); y=np.atleast_2d(y); y=np.vstack([y,y])[:2]; m=y.mean(0)
    tempo,bt=librosa.beat.beat_track(y=m,sr=SR,units="time"); tempo=float(np.atleast_1d(tempo)[0])
    rms=librosa.feature.rms(y=m,hop_length=512)[0]; on=np.argmax(rms>.12*rms.max())*512/SR
    start=max(0,on-.02)
    if n=="yuzu":  # cut on real beats: pick the start whose next 24 beats are the most even and loud
        env=librosa.onset.onset_strength(y=m,sr=SR); et=librosa.times_like(env,sr=SR); s=np.interp(bt,et,env)
        ok=[i for i in range(len(bt)-24) if bt[i]>=on-.05 and bt[i]+D<m.size/SR]
        i=max(ok,key=lambda i:sum(s[i:i+24:4])-6*np.std(np.diff(bt[i:i+25]))*s.mean()) if ok else 0
        start=max(0,bt[i]-.012); b=[round(float(x-start),3) for x in bt[i:i+25]]; b[0]=0.0
        while len(b)<25: b.append(round(b[-1]+60/tempo,3))
        open(f"{S}/yuzu/beats.js","w").write("window.BEATS="+json.dumps(b)); print("beats",b)
    a=int(start*SR); x=y[:,a:a+int(D*SR)]
    if x.shape[1]<int(D*SR): x=np.pad(x,((0,0),(0,int(D*SR)-x.shape[1])))
    f=int(SR*(.35 if n=="yuzu" else 1.3)); x[:,-f:]*=np.linspace(1,0,f)**1.5; x[:,:240]*=np.linspace(0,1,240)
    if n=="second":
        v,_=librosa.load(f"{O}/vo.wav",sr=SR); v=np.pad(v,(0,max(0,x.shape[1]-v.size)))[:x.shape[1]]
        e=np.convolve(np.abs(v)>.02,np.ones(SR//3)/(SR//3),"same"); x=x/np.sqrt((x**2).mean())*.10*(1-.55*np.clip(e*2,0,1)); v=v/np.sqrt((v[np.abs(v)>.02]**2).mean())*.17; x=x+v
        end=json.load(open(f"{O}/vo.json"))["lines"][6][1]+.55; k=int(end*SR); g=np.ones(x.shape[1]); r=int(.12*SR); g[k-r:k]=np.linspace(1,0,r); g[k:]=0; x=x*g  # the extra second is silent
    sf.write(f"{O}/{n}.tmp.wav",x.T,SR); dst=f"{O}/{n}.music.wav"  # sfx.py adds the effects and writes the score
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"{O}/{n}.tmp.wav","-af","loudnorm=I=-15:TP=-1.2:LRA=11","-ar","48000",dst],check=True); os.remove(f"{O}/{n}.tmp.wav")
    print(n,f"tempo {tempo:.1f} start {start:.2f}s peak {np.abs(x).max():.2f} rms {np.sqrt((x**2).mean()):.3f}",flush=True)
