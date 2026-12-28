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
# Sources: LangChain "Improving deep agents with harness engineering" (52.8 to 66.5, outside top 30 to top 5, model fixed) and "The anatomy of an agent harness";
# OpenAI "Harness engineering" (map not manual, ~100 lines, "almost never try harder"); Anthropic "Effective harnesses for long-running agents" (shifts, notes, checks)
# and "Harness design for long-running apps" (every part is an assumption); Mitchell Hashimoto "My AI adoption journey" (never make that mistake again).
"track":("af_bella",.95,.4,[
 ("This marble is the smartest thing in the room.",.25),
 ("And it just fell on the floor.",1.1),
 ("So, what do you fix? The marble?",.3),
 ("Or the track?",.8),
 ("For AI agents, that question has a name. Harness engineering.",.55),
 ("The marble is the model. It can read, write, and reason.",.3),
 ("But on its own, all it can do is answer. It can't open a file. It can't run a program. And tomorrow, it won't remember today.",.35),
 ("Everything you build around it, so it can do real work, is the harness.",.9),
 ("Does the track really matter that much?",.35),
 ("Early in twenty twenty six, a team at LangChain put one agent through a tough coding test. It passed fifty three percent.",.3),
 ("Then they changed only the harness. Same model.",.25),
 ("Sixty seven.",.5),
 ("That took it from outside the top thirty, into the top five.",.8),
 ("So what goes into a good one? Three things.",.35),
 ("First, a map.",.25),
 ("OpenAI's team tried giving their agent one giant rule book. It failed. What worked was a single page that says where everything lives.",.45),
 ("Second, a memory.",.25),
 ("Long jobs are done in shifts, and every new shift arrives knowing nothing. So at Anthropic, each one leaves a note. What's done, and what's next.",.45),
 ("Third, a check.",.25),
 ("Agents love to say they're finished. So put a gate before the finish line, and really test the work.",.2),
 ("Fail, and it goes around again.",1.1),
 ("Now, here's the habit that turns this into engineering.",.3),
 ("Every time your agent makes a mistake, build something, so it can never make that mistake again.",.35),
 ("It falls here? Add a rail.",.8),
 ("Falls there? Add another.",.8),
 ("You don't tell the marble to try harder. You fix the track.",.8),
 ("And sometimes, you take a rail away.",.3),
 ("Every piece is a bet on what the model can't do yet. Models get better. So keep checking which rails you still need.",.8),
 ("So the next time an agent lets you down, don't just wait for a smarter marble.",.35),
 ("Look at where it fell.",.7),
 ("Then, build the track.",0)]),
# Every figure is from arXiv 2605.15156v2 (MeMo): section 4 (method), Tables 2, 3, 6, 9, 11, appendices A and G. Where the text and Table 2 disagree (MuSiQue), nothing is quoted. "Memo" is how the voice says MeMo.
"memo":("am_michael",1.17,.35,[
 ("This is RAG. Retrieval augmented generation.",.2),
 ("Documents are cut into chunks, and indexed.",.12),
 ("A question comes in, the closest chunks come out, and the model reads them.",.3),
 ("But the answer is only as good as the chunks it pulls.",.4),
 ("In May, a paper proposed another way.",.2),
 ("Don't search the documents. Train a second, smaller model on them, and ask that instead.",.35),
 ("It's called Memo. Memory as a model.",.6),
 ("First, the build.",.2),
 ("A generator model turns every document into question and answer pairs.",.2),
 ("It extracts facts, merges them, checks that each pair stands alone, adds questions that lead to a name, then links facts across documents.",.3),
 ("That last step does the heavy lifting. Remove it, and accuracy on long stories falls from twenty four percent, to six.",.35),
 ("On one benchmark, three and a half thousand documents became one point six million pairs.",.3),
 ("Those pairs fine tune the memory model. From then on, it answers without the documents.",.5),
 ("Now, the query.",.2),
 ("The main model stays frozen. The paper calls it the executive.",.2),
 ("It splits a hard question into small ones, and the memory answers each.",.2),
 ("It narrows down to one entity, asks for supporting facts, and writes the answer.",.35),
 ("Only text passes between them. So the main model can be swapped, with no retraining.",.2),
 ("Here, a stronger one took the same memory from twenty seven percent, to fifty four.",.5),
 ("So, does it beat RAG?",.35),
 ("On long books and film scripts, clearly. Fifty four percent, against twenty seven for the best retriever.",.35),
 ("Add as many distractor documents as real ones, and graph retrieval drops six points. Memo holds.",.4),
 ("But look closer.",.25),
 ("With the smaller executive, on web research questions, graph retrieval still wins. Fifty six, to fifty four.",.35),
 ("And memory isn't free. That benchmark took about four hundred and twenty GPU hours to prepare and train.",.35),
 ("New documents mean more training. Merging two memories saves a third of the compute, but accuracy falls from fifty four, to thirty four.",.35),
 ("And an answer from weights doesn't come with a source. The authors flag that themselves.",.55),
 ("So, is this the end of RAG? Not yet.",.4),
 ("If your documents change daily, or you need to cite them, retrieve.",.25),
 ("If they're stable, and the answer is spread across many of them, a trained memory is now a real option.",.5),
 ("RAG looks it up.",.2),
 ("Memo has already read it.",0)]),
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
