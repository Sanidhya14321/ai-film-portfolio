# make_vo.py [film...]: narration (Kokoro, local), then word-level timings (WhisperX) for the picture. Writes <film>.vo.wav, <film>.vo.json and the film's vo.js.
import json,os,sys,numpy as np,soundfile as sf,whisperx
from kokoro import KPipeline
O=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(O)
# film: (voice, speed, silence before the first line, [(line, silence after it)])
SCRIPTS={
"second":("bm_george",1.0,.35,[("Every minute you've ever lived had sixty seconds.",.15),("Almost.",.5),("On the last night of twenty sixteen, the world's clocks read twenty three, fifty nine, sixty.",.25),("One extra second, added because the Earth doesn't keep perfect time.",.2),("We've done it twenty seven times since nineteen seventy two.",.35),("So you were given one whole extra second.",.4),("What did you do with it?",0)]),
# Every figure is from arXiv 2612.39766 (WebsiteBench): abstract, Table 2, section 6.1, Table 14, section 6.3.
"facade":("af_heart",1.06,.25,[
 ("An AI built this website.",.1),
 ("It looks finished.",.1),
 ("So, book a seat.",.75),
 ("Nothing.",.3),
 ("Because behind the front page, there is no cinema.",.45),
 ("That's the finding of a new paper called WebsiteBench.",.2),
 ("Researchers took seventy websites. Shops, restaurants, tickets.",.15),
 ("They gave each AI a browser, sixteen hours, and one job: look around, and rebuild it.",.2),
 ("No peeking at the code.",.3),
 ("Then came forty seven thousand hidden tests. Sign in. Book something. Restart the site, and see if it remembers.",.3),
 ("The best model passed twenty six percent.",.15),
 ("The worst, seven.",.4),
 ("But look at where they fail.",.2),
 ("Ask for a single page, and the best model gets seventy one percent right.",.15),
 ("Ask it to actually do things, step by step, and that drops to twenty two.",.35),
 ("Sometimes, the AI had never even tried the feature.",.15),
 ("But even when it had, nine times out of ten, its own copy was broken.",.3),
 ("On one cinema site, the AI checked its own booking, and it worked. The real test came back: four oh four. Page not found.",.4),
 ("Stranger still, they quit early.",.15),
 ("Sixteen hours on the clock, and six of the eight models were typically done in under five.",.35),
 ("So the researchers tried something simple. On one site, they wouldn't let the AI say done until it had checked its own work.",.2),
 ("Its score went from zero, to thirty one percent.",.45),
 ("So next time an AI shows you something that looks finished,",.1),
 ("don't admire the front.",.3),
 ("Press the button.",0)]),
}
pipes={}; m,meta=whisperx.load_align_model("en","cpu")
for film in sys.argv[1:] or SCRIPTS:
    voice,speed,t,script=SCRIPTS[film]; k=pipes.setdefault(voice[0],KPipeline(lang_code=voice[0])); out=[np.zeros(int(24000*t))]; lines=[]
    for s,g in script:
        a=np.concatenate([np.asarray(x.audio) for x in k(s,voice=voice,speed=speed)])
        i=np.where(abs(a)>.01)[0]; a=a[max(0,i[0]-600):i[-1]+1500]
        lines.append([round(t,3),round(t+len(a)/24000,3),s]); out+=[a,np.zeros(int(24000*g))]; t+=len(a)/24000+g
    w=np.concatenate(out); sf.write(f"{O}/{film}.vo.wav",w,24000)
    r=whisperx.align([{"start":a,"end":b,"text":s} for a,b,s in lines],m,meta,whisperx.load_audio(f"{O}/{film}.vo.wav"),"cpu")
    words=[{"w":x["word"],"s":round(x.get("start",0),3),"e":round(x.get("end",0),3)} for g in r["segments"] for x in g["words"]]
    assert len(words)==sum(len(s.split()) for s,_ in script),"every word needs a timing"
    d={"lines":lines,"words":words,"dur":t}; json.dump(d,open(f"{O}/{film}.vo.json","w")); open(f"{S}/{film}/vo.js","w").write("window.VO="+json.dumps({"lines":lines,"words":words}))
    print(film,round(t,2),"s"); [print(f"  {a:6.2f}-{b:6.2f} {s}") for a,b,s in lines]
