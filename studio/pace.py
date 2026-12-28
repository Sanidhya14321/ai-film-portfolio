# pace.py <mp4...>: how the picture moves. Counts cuts, average shot length, share of near-still time and the longest stretch without a new shot or big change.
import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
def one(p):
    f=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-vf","fps=15,scale=96:54:flags=area,format=rgb24","-f","rawvideo","-"],capture_output=True,check=True).stdout,np.uint8).reshape(-1,54,96,3).astype(np.float32)
    d=np.abs(np.diff(f,axis=0)).mean((1,2,3)); med=np.array([np.median(d[max(0,i-7):i+8]) for i in range(len(d))])
    cut=[i for i in range(1,len(d)-1) if d[i]>9 and d[i]>4*med[i] and d[i]==d[max(0,i-3):i+4].max()]; T=len(f)/15
    e=[0]+[(i+1)/15 for i in cut]+[T]; return f"{p.split('/')[-1]:14}{T:6.1f}s  cuts {len(cut):3}  avg shot {T/(len(cut)+1):5.1f}s  longest shot {max(np.diff(e)):5.1f}s  near-still {np.mean(d<.35):4.0%}"
if __name__=="__main__": print("\n".join(ThreadPoolExecutor(4).map(one,sys.argv[1:])))
