# Quality gate for finished films: python review.py film.mp4 [...]. Exits 1 if any film fails.
# FAIL: flicker, repeated blank frames, unsafe flashing (WCAG 2.3.1), clipping or wrong loudness, missing audio. NOTE: holds, for a person to judge.
import re,subprocess,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
FPS=30
def frames(f,w=96,h=54):
    r=subprocess.run(["ffmpeg","-v","error","-i",f,"-vf",f"fps={FPS},scale={w}:{h}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True,check=True)
    return np.frombuffer(r.stdout,np.uint8).reshape(-1,h,w,3).astype(np.float32)
def flicker(a):  # a frame unlike both neighbours, while the neighbours match each other
    d=lambda x,y:np.abs(x-y).mean((1,2,3))
    if len(a)<3: return []
    return (np.where(np.minimum(d(a[1:-1],a[:-2]),d(a[1:-1],a[2:]))>3+2*d(a[2:],a[:-2]))[0]+1).tolist()
def blanks(a): return np.where(a.reshape(len(a),-1,3).std(1).max(1)<2)[0].tolist()
def luminance(a): c=a/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); return c@np.array([.2126,.7152,.0722],np.float32)
def flashes(a):  # most opposing luminance swings (>=10%, darker side <.8, over a quarter of the screen) in any second, as flash pairs
    L=luminance(a); ref=L[0].copy(); sign=np.zeros_like(ref); hits=[]
    for i in range(1,len(L)):
        d=L[i]-ref; big=(np.abs(d)>=.1)&(np.minimum(L[i],ref)<.8); s=np.sign(d)
        up=big&(s>0)&(sign<=0); dn=big&(s<0)&(sign>=0)
        hits.append(max(up.mean(),dn.mean())>=.25)
        sign=np.where(big,s,sign); same=(s==sign)|big; ref=np.where(same,L[i],ref)
    h=np.convolve(np.array(hits,int),np.ones(FPS,int)); return int(h.max())//2
def holds(a):  # stretches over .6s with almost no movement
    m=np.abs(np.diff(a,axis=0)).mean((1,2,3))<.05; out=[]; s=None
    for i,x in enumerate([*m,False]):
        if x and s is None: s=i
        if not x and s is not None:
            if i-s>.6*FPS: out.append((round(s/FPS,1),round(i/FPS,1)))
            s=None
    return out
def audio(f):
    t=subprocess.run(["ffmpeg","-hide_banner","-i",f,"-vn","-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr
    I=re.findall(r"I:\s+(-?[\d.]+) LUFS",t); P=re.findall(r"Peak:\s+(-?[\d.]+) dBFS",t); return (float(I[-1]),float(P[-1])) if I and P else None
def review(f):
    a=frames(f); fl,bl,fs,au=flicker(a),blanks(a),flashes(a),audio(f); bad=[]
    if fl: bad.append(f"flicker at frames {fl[:8]}")
    if len(bl)>12: bad.append(f"{len(bl)} blank frames")
    if fs>3: bad.append(f"{fs} flashes in one second (limit 3)")
    if not au: bad.append("no audio")
    elif not -18<=au[0]<=-13 or au[1]>-1: bad.append(f"loudness {au[0]} LUFS, peak {au[1]} dBFS")
    return bad,f"{len(a)/FPS:.1f}s, blank {[round(x/FPS,2) for x in bl]}, flashes/s {fs}, audio {au}, holds {holds(a)}"
def selftest():
    rng=np.random.default_rng(0); base=np.repeat(rng.uniform(40,90,(1,54,96,3)),60,0).astype(np.float32)
    assert not flicker(base) and flashes(base)==0 and not blanks(base)
    b=base.copy(); b[20]=253; assert flicker(b)==[20] and blanks(b)==[20]
    b=base.copy(); b[::4]=250; b[1::4]=250; assert flashes(b)>3
if __name__=="__main__":
    selftest(); fs=sys.argv[1:]
    with ThreadPoolExecutor(4) as ex: res=list(ex.map(review,fs))
    for f,(bad,info) in zip(fs,res): print("FAIL" if bad else "ok  ",f.split("/")[-1],info,*(f"\n     - {b}" for b in bad))
    sys.exit(any(b for b,_ in res))
