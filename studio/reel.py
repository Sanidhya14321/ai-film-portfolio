# Cuts the showreel on real beats. Each shot: film, in-point (s), length in beats. yuzu shots show as three phone-shaped panels.
import subprocess,librosa,numpy as np,os
S=os.path.dirname(os.path.abspath(__file__))
SHOTS=[("movement",.3,6),("crumb",.3,4),("yuzu",0,4),("second",.6,4),("keeling",8.6,6),("yuzu",5.76,4),("crumb",10.6,4),("movement",9.0,7),("second",18.2,4),("salt",11.0,8)]
y,sr=librosa.load(f"{S}/audio/yuzu.raw.wav",sr=48000,mono=False); m=np.atleast_2d(y).mean(0)
_,bt=librosa.beat.beat_track(y=m,sr=sr,units="time"); r=librosa.feature.rms(y=m)[0]; on=np.argmax(r>.12*r.max())*512/sr; bt=bt[bt>=on-.05]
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
fl.append("".join(f"[v{i}]" for i in range(n))+f"concat=n={n}:v=1,fade=t=out:st={D-.6}:d=0.6[v]")
fl.append(f"[{n}:a]atrim={bt[0]:.3f}:{bt[0]+D:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={D-1.8}:d=1.8,loudnorm=I=-15:TP=-1.2:LRA=11[a]")
subprocess.run(["ffmpeg","-v","error","-y",*inp,"-i",f"{S}/audio/yuzu.raw.wav","-filter_complex",";".join(fl),"-map","[v]","-map","[a]","-c:v","libx264","-crf","17","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","256k","-ar","48000",f"{S}/out/reel.mp4"],check=True)
print("reel",round(D,2),"s, beat",round(step,3))
