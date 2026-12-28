# Cuts the showreel on real beats. Each shot: film, in-point (s), length in beats. yuzu shots show as three phone-shaped panels.
import subprocess,json,sys,librosa,numpy as np,os,soundfile as sf
S=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,f"{S}/audio"); import sfx
M=sfx.M; SHOTS=[("facade",sfx.LAND-4*60/124,7),("movement",.1,4),("crumb",.2,4),("yuzu",0,4),("second",.8,4),("facade",9.2,4),("keeling",6.4,4),("salt",sfx.Q[4]+.1,4),("crumb",7.9,4),("yuzu",sfx.B[12],4),("movement",M[13],4),("salt",9.6,8)]
MUS=f"{S}/audio/takes/"+json.load(open(f"{S}/audio/picks.json"))["yuzu"]
y,sr=librosa.load(MUS,sr=48000,mono=False); m=np.atleast_2d(y).mean(0)
_,bt=librosa.beat.beat_track(y=m,sr=sr,units="time",bpm=124); r=librosa.feature.rms(y=m)[0]; on=np.argmax(r>.12*r.max())*512/sr; bt=bt[bt>=on-.05]
need=sum(s[2] for s in SHOTS); step=float(np.median(np.diff(bt))); bt=list(bt[:need+1])
while len(bt)<need+1: bt.append(bt[-1]+step)
f=lambda t:round((t-bt[0])*30)
inp=[];fl=[];k=0
for i,(n,a,b) in enumerate(SHOTS):
    fr=f(bt[k+b])-f(bt[k]); k+=b
    inp+=["-ss",str(a),"-i",f"{S}/out/{n}.mp4"]
    if n=="yuzu": v=f"[{i}:v]fps=30,trim=end_frame={fr},setpts=PTS-STARTPTS,scale=640:1138,crop=640:1080,split=3[a{i}][b{i}][c{i}];[a{i}][b{i}][c{i}]hstack=3"
    else: v=f"[{i}:v]fps=30,trim=end_frame={fr},setpts=PTS-STARTPTS,scale=1920:1080"
    fl.append(v+f",setsar=1,tpad=stop_mode=clone:stop_duration=1,trim=end_frame={fr}[v{i}]")
D=f(bt[need])/30; n=len(SHOTS)
# each shot brings its own film's effects, without that film's music or voice
stem={x:sfx.mix(x)[1] for x in {s[0] for s in SHOTS}}; fx=np.zeros((int(D*48000)+48000,2)); k=0
for x,a,b in SHOTS:
    i=f(bt[k])*1600; m=(f(bt[k+b])-f(bt[k]))*1600; k+=b; y=stem[x][int(a*48000):int(a*48000)+m].copy(); q=480; y[:q]*=np.linspace(0,1,q)[:,None]; y[-q:]*=np.linspace(1,0,q)[:,None]; fx[i:i+len(y)]+=y
sf.write(f"{S}/out/reel.fx.wav",fx,48000)
fl.append("".join(f"[v{i}]" for i in range(n))+f"concat=n={n}:v=1,fade=t=out:st={D-.6}:d=0.6[v]")
fl.append(f"[{n}:a]loudnorm=I=-15:TP=-1.2:LRA=11,aresample=48000,atrim={bt[0]:.3f}:{bt[0]+D:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={D-1.8}:d=1.8[m];[m][{n+1}:a]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.2:LRA=11[a]")
subprocess.run(["ffmpeg","-v","error","-y",*inp,"-i",MUS,"-i",f"{S}/out/reel.fx.wav","-filter_complex",";".join(fl),"-map","[v]","-map","[a]","-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","256k","-ar","48000",f"{S}/out/reel.mp4"],check=True)
print("reel",round(D,2),"s, beat",round(step,3))
