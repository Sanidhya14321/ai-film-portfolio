# Narration (Kokoro, local) then word-level timings (WhisperX) for the captions.
import json, numpy as np, soundfile as sf, os
from kokoro import KPipeline
O=os.path.dirname(os.path.abspath(__file__))
L=["Every minute you've ever lived had sixty seconds.","Almost.","On the last night of twenty sixteen, the world's clocks read twenty three, fifty nine, sixty.","One extra second, added because the Earth doesn't keep perfect time.","We've done it twenty seven times since nineteen seventy two.","So you were given one whole extra second.","What did you do with it?"]
GAP=[.35,.75,.45,.4,.55,.5,0]
k=KPipeline(lang_code="b"); out=[np.zeros(int(24000*.5))]; lines=[]; t=.5
for s,g in zip(L,GAP):
    a=np.concatenate([np.asarray(x.audio) for x in k(s,voice="bm_george",speed=.95)])
    i=np.where(abs(a)>.01)[0]; a=a[max(0,i[0]-600):i[-1]+1500]
    lines.append([round(t,3),round(t+len(a)/24000,3),s]); out+=[a,np.zeros(int(24000*g))]; t+=len(a)/24000+g
w=np.concatenate(out); sf.write(f"{O}/vo.wav",w,24000)
import whisperx
m,meta=whisperx.load_align_model("en","cpu")
r=whisperx.align([{"start":a,"end":b,"text":s} for a,b,s in lines],m,meta,whisperx.load_audio(f"{O}/vo.wav"),"cpu")
words=[{"w":x["word"],"s":round(x.get("start",0),3),"e":round(x.get("end",0),3)} for g in r["segments"] for x in g["words"]]
json.dump({"lines":lines,"words":words,"dur":t},open(f"{O}/vo.json","w"))
print(t); print(lines); print([(x["w"],x["s"]) for x in words])
