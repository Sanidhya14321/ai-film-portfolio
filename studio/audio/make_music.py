# Several takes of an original score for each film, generated locally with ACE-Step 1.5 into takes/. pick_music.py chooses. Run with ace-step's venv.
import sys, os, shutil, gc
os.environ['ACESTEP_MLX_VAE_FP16']='1'
ROOT=os.path.expanduser("~/.local/share/ace-step"); OUT=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT); os.chdir(ROOT)
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams, GenerationConfig, generate_music
# film: (bpm, seconds, prompt). The prompt describes the film's mood and where the picture changes, not "tech video music".
T={
 "facade":(104,104,"instrumental, wry heist caper jazz, walking upright bass, brushed drums, muted vibraphone, finger snaps, sly bass clarinet, curious and mischievous, light arrangement with space for a narrator, builds to a confident ending with a clean final hit"),
 "movement":(96,28,"instrumental, elegant luxury watch commercial, precise staccato string ostinato, ticking percussion, deep piano octaves, tension that builds and resolves on one grand chord, modern orchestral, polished"),
 "salt":(76,28,"instrumental, prestige television title sequence, desert caravan at dusk, frame drum and low tom pulse, oud melody, deep bowed cello, slow and majestic, wide cinematic"),
 "yuzu":(124,30,"instrumental, sunny brazilian disco funk, slap bass, cuica, tight drums, brass stabs, handclaps, juicy and playful summer drink commercial, full energy from the first beat"),
 "crumb":(116,28,"instrumental, cheerful small bakery morning, bouncy acoustic guitar and upright piano, clarinet melody, brushed snare, handclaps, light and charming, paris cafe swing"),
 "second":(108,36,"instrumental, playful pizzicato strings and marimba, quirky curious documentary theme, plucky staccato, light woodblock ticking, clarinet, charming and clever, acoustic chamber ensemble"),
 "keeling":(66,28,"instrumental, intimate solo cello melody that rises, soft felt piano, string ensemble slowly swelling, tender then urgent, modern classical film score, recorded close"),
}
SEEDS=[11,23,42,57,64,78,91,105]
# 24 GB Mac: move the decoder to MLX one weight at a time in half precision, freeing PyTorch's copy as it goes
import types, mlx.core as mx, torch
import acestep.models.mlx.dit_convert as dc
orig=dc.convert_decoder_weights
def lean(model):
    out=[]
    for k,v in list(model.decoder.named_parameters())+list(model.decoder.named_buffers()):
        w=orig(types.SimpleNamespace(decoder=types.SimpleNamespace(state_dict=lambda:{k:v})))
        w=[(n,x.astype(mx.bfloat16)) for n,x in w]; mx.eval([x for _,x in w]); out+=w
        if w: v.data=torch.empty(0)
    gc.collect(); mx.clear_cache(); return out
dc.convert_decoder_weights=lean
d=AceStepHandler(); d.initialize_service(project_root=ROOT, config_path="acestep-v15-turbo", device="cpu")
assert d.use_mlx_dit and d.mlx_decoder is not None, "MLX decoder did not load"
d.mlx_vae_chunk_size=192; gc.collect(); mx.clear_cache(); print("ready",mx.get_active_memory()/1e9,"GB",flush=True)
l=LLMHandler()
os.makedirs(f"{OUT}/takes",exist_ok=True)
for seed in SEEDS:  # one full round per seed, so every film has a take early
    for n,(bpm,dur,c) in T.items():
        dst=f"{OUT}/takes/{n}.{seed}.wav"
        if os.path.exists(dst): continue
        p=GenerationParams(caption=c, lyrics="[Instrumental]", instrumental=True, bpm=bpm, duration=dur, thinking=False, use_cot_metas=False, use_cot_caption=False, use_cot_language=False, seed=seed)
        r=generate_music(d,l,p,GenerationConfig(batch_size=1,audio_format="wav",use_random_seed=False,seeds=[seed]),save_dir=f"/tmp/ace_{n}_{seed}")
        print(n, seed, r.success, r.error, flush=True)
        if r.success: shutil.copy(r.audios[0]["path"], dst)
