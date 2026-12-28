# Original scores for each film, generated locally with ACE-Step 1.5. Run with ace-step's venv.
import sys, os, shutil, gc
os.environ['ACESTEP_MLX_VAE_FP16']='1'
ROOT=os.path.expanduser("~/.local/share/ace-step"); OUT=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT); os.chdir(ROOT)
from acestep.handler import AceStepHandler
from acestep.llm_inference import LLMHandler
from acestep.inference import GenerationParams, GenerationConfig, generate_music
T={
 "movement":(100,"instrumental, minimal precise electronic score for a luxury watch film, dry clock-like ticks, muted felt piano, deep warm analog bass, sparse, elegant, slow build to one resolved chord, clean studio mix"),
 "crumb":(112,"instrumental, warm playful indie jazz, upright piano riff, brushed snare, double bass pizzicato, handclaps, early morning bakery, cosy and bright, acoustic, clean mix"),
 "second":(90,"instrumental, sparse suspenseful documentary underscore, soft pulsing synth, distant piano notes, low drone, lots of space for narration, restrained, intelligent"),
 "keeling":(72,"instrumental, solemn modern classical, solo cello over slowly rising string ensemble, breathing swells, gradually more intense, unresolved ending, intimate recording"),
 "yuzu":(124,"instrumental, punchy funky nu-disco, slap bass, tight dry drums, bright clavinet stabs, cowbell, summer soda commercial, energetic from the first beat, loud and crisp"),
 "salt":(80,"instrumental, vast cinematic ambient, warm analog synth pads, slow deep drum hits, lonely duduk-like lead, desert dusk, wide stereo, film score"),
}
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
for n,(bpm,c) in T.items():
    if os.path.exists(f"{OUT}/{n}.raw.wav"): continue
    p=GenerationParams(caption=c, lyrics="[Instrumental]", instrumental=True, bpm=bpm, duration=32, thinking=False, use_cot_metas=False, use_cot_caption=False, use_cot_language=False, seed=7)
    r=generate_music(d,l,p,GenerationConfig(batch_size=1,audio_format="wav",use_random_seed=False,seeds=[7]),save_dir="/tmp/ace_"+n)
    print(n, r.success, r.error, flush=True)
    if r.success: shutil.copy(r.audios[0]["path"], f"{OUT}/{n}.raw.wav")
