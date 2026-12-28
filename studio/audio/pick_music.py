# pick_music.py: choose each film's track. CLAP (an audio-text model) scores every take against what that film should feel like,
# versus the other films' moods and three kinds of bad stock music; takes with dead air or a dull arc lose points. Writes picks.json.
# It is a filter, not an ear: listen to the winners.
import glob,json,os,sys,numpy as np,librosa,torch
from transformers import ClapModel,ClapProcessor
O=os.path.dirname(os.path.abspath(__file__))
MOOD={
 "facade":"wry playful heist jazz with upright bass, brushed drums and vibraphone",
 "movement":"elegant precise luxury commercial with staccato strings and ticking",
 "salt":"majestic desert film title music with frame drum, oud and cello",
 "yuzu":"sunny energetic brazilian disco funk with slap bass and brass",
 "crumb":"cheerful acoustic cafe swing with piano, guitar and clarinet",
 "second":"curious playful science documentary with pizzicato strings and marimba",
 "keeling":"intimate emotional solo cello with piano and rising strings",
}
BAD=["generic corporate background music","low quality muffled distorted music","aimless ambient noise with no melody"]
BPM={"movement":96,"salt":76,"yuzu":124}  # these are cut on the beat, so among takes close to the best the one with the clearest pulse wins
def pulse(y,b):
    e=librosa.onset.onset_strength(y=y,sr=48000); c=librosa.autocorrelate(e-e.mean()); return float(max(c[int(round(60/x*48000/512))] for x in np.arange(b-2,b+2,.5))/c[0])
SKIP={"movement.78.wav"}  # its phrase runs out before the film does
N="laion/clap-htsat-unfused"; m=ClapModel.from_pretrained(N).eval(); pr=ClapProcessor.from_pretrained(N)
t=lambda x:getattr(x,"pooler_output",x); unit=lambda x:x/x.norm(dim=-1,keepdim=True)
films=list(MOOD); texts=["This is "+MOOD[f] for f in films]+["This is "+b for b in BAD]; picks={}
with torch.no_grad():
    T=unit(t(m.get_text_features(**pr(text=texts,return_tensors="pt",padding=True))))
    # some published CLAP weights give every text the same answer; refuse to rank with a model that cannot tell noise from music
    n=unit(t(m.get_audio_features(**pr(audio=np.random.default_rng(0).standard_normal(480000)*.1,sampling_rate=48000,return_tensors="pt"))))
    c=unit(t(m.get_text_features(**pr(text=["white noise static","orchestral classical music"],return_tensors="pt",padding=True))))
    assert (n@c.T)[0,0]-(n@c.T)[0,1]>.2,"CLAP model is broken"
    for f in films:
        rows=[]
        for p in sorted(glob.glob(f"{O}/takes/{f}.*.wav"))+[x for x in[f"{O}/{f}.raw.wav"] if os.path.exists(x)]:
            y,_=librosa.load(p,sr=48000); w=[y[i:i+480000] for i in range(0,max(1,len(y)-480000+1),480000)]
            A=unit(t(m.get_audio_features(**pr(audio=w,sampling_rate=48000,return_tensors="pt")))); s=(A@T.T).mean(0)
            r=librosa.feature.rms(y=y,frame_length=24000,hop_length=12000)[0]; r=r/np.median(r); body=r[2:-6]
            dead=float((body<.25).mean()); gap=float(s[films.index(f)]-s[len(films):].max()); score=float(s[films.index(f)])+.5*gap-.5*dead
            rows.append((round(score,3),os.path.basename(p),round(float(s[films.index(f)]),3),round(gap,3),round(dead,2),round(pulse(y,BPM[f]),2) if f in BPM else 0))
        rows.sort(reverse=True); print(f); [print("  ",*x) for x in rows]; top=[r for r in rows if r[0]>rows[0][0]-.15 and "raw" not in r[1] and r[1] not in SKIP]; picks[f]=(max(top,key=lambda r:r[5]) if f in BPM else top[0])[1]
json.dump(picks,open(f"{O}/picks.json","w"),indent=1); print(picks)
