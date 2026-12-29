# AI film portfolio

Nine short films and a showreel made with AI, the code that draws them, and the site that shows them.

| | | |
|---|---|---|
| ![The facade](portfolio/public/films/facade.jpg) **The facade**, a research paper in 84 seconds | ![Build the track](portfolio/public/films/track.jpg) **Build the track**, harness engineering in two minutes ([vertical version](portfolio/public/films/track-tall.mp4)) | ![Memory as a model](portfolio/public/films/memo.jpg) **Memory as a model**, the MeMo paper in 2:20 ([vertical version](portfolio/public/films/memo-tall.mp4)) |
| ![Orrin](portfolio/public/films/movement.jpg) **Orrin**, 3D product film | ![Crumb](portfolio/public/films/crumb.jpg) **Crumb**, software launch | ![The 61st second](portfolio/public/films/second.jpg) **The 61st second**, narrated explainer |
| ![Every breath](portfolio/public/films/keeling.jpg) **Every breath**, data film | ![The Salt Road](portfolio/public/films/salt.jpg) **The Salt Road**, title sequence | [**Yuzu Club**](portfolio/public/films/yuzu.mp4), vertical social ad |

The brands are invented. The leap second dates and the NOAA carbon dioxide readings are real. The facade retells [WebsiteBench](https://arxiv.org/abs/2612.39766) (Zhang et al., December 2026); every figure in it comes from the paper.

Build the track retells published engineering posts by [OpenAI](https://openai.com/index/harness-engineering/), [Anthropic](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) ([second post](https://www.anthropic.com/engineering/harness-design-long-running-apps)), [LangChain](https://blog.langchain.com/improving-deep-agents-with-harness-engineering/) and [Mitchell Hashimoto](https://mitchellh.com/writing/my-ai-adoption-journey). The 52.8% and 66.5% scores are LangChain's own, on Terminal Bench 2.0 with the model unchanged.

Memory as a model explains [MeMo: Memory as a Model](https://arxiv.org/abs/2605.15156) (Quek et al., May 2026, version 2). Every figure comes from the paper; the closing advice on when to retrieve and when to train is this film's own reading. The 420 GPU-hours are the paper's 240 for writing the pairs plus 180 for training on BrowseComp-Plus.

## The site

    cd portfolio
    npm install
    npm run dev      # http://localhost:3000
    npm test         # Chrome, Safari's engine and iPhone, plus an accessibility scan

Films, their text, the software list and the contact link live in `portfolio/app/films.ts`. On Vercel, set the root directory to `portfolio`.
Run `npx playwright install webkit` once before the tests; they also need Google Chrome.

## The films

Each folder in `studio/` is one film. Music, voice and picture are all generated; the short sound effects are stock recordings. Memory as a model uses a composed piece in three short stretches. Build the track is the other exception: its music is by a composer, and its sounds are real recordings found through Openverse ([credits](studio/track/CREDITS.md)).

    studio/audio/make_vo.py       narration (Kokoro)
    studio/audio/make_music.py    eight takes of music per film (ACE-Step 1.5)
    studio/audio/pick_music.py    scores the takes against the film's mood (CLAP) and picks one
    studio/audio/master.py        beat detection, mix and loudness (writes <film>.music.wav)
    studio/audio/sfx.py           adds quiet sound effects timed from the animation (writes score.wav)
    studio/cues.mjs <film>        writes out the exact times things move, for the sound mix
    studio/audio/track.py         music edit, foley and mix for Build the track
    studio/audio/memo.py          the sparse mix for Memory as a model
    studio/tall.sh <film>         makes the vertical version of a film as <film>-tall
    studio/look.mjs <film> <s,s>  contact sheet of any moments, in seconds, without a render
    studio/render.sh <film>       render one film (HyperFrames, or Remotion for crumb)
    studio/reel.py                cut the showreel on the beat
    studio/review.py <mp4>        quality gate
    studio/pace.py <mp4>          cuts, shot lengths and how much of a film stands still
    studio/publish.sh <film>      export to the site; stops if the gate fails
    studio/previews.sh <film>     silent loop and stills for the site

`review.py` fails a film for flicker, blank frames, unsafe flashing, missing sound or wrong loudness, and lists still moments for a person to judge. It was written after one render worker silently returned a white frame every eighth frame.

The scripts expect a Mac with Apple silicon, ffmpeg, the HyperFrames plugin for Claude Code, ACE-Step in `~/.local/share/ace-step`, and a Python environment in `~/.venvs/video-tools` with whisperx, librosa, kokoro, transformers and soundfile.

## Credits

[HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0), [Cinetic](https://github.com/Leonxlnx/cinetic) (MIT, licence in `studio/crumb`), [Remotion](https://remotion.dev) (free for individuals and small companies; larger ones need a licence), [three.js](https://threejs.org) (MIT), [GSAP](https://gsap.com) (GSAP standard licence), [hairline](https://github.com/lucasmarkes/hairline) (MIT, licence in `studio/memo/assets/lib/hairline-kernel.js`), [ACE-Step](https://github.com/ACE-Music/ACE-Step-1.5) (MIT), [Kokoro](https://github.com/hexgrad/kokoro) (Apache-2.0), [WhisperX](https://github.com/m-bain/whisperX), [librosa](https://github.com/librosa/librosa), [CLAP](https://github.com/LAION-AI/CLAP). Fonts are under the SIL Open Font License. Sound effects: [Pixabay](https://pixabay.com/sound-effects/) recordings bundled with HyperFrames, mixed into the scores and not included as separate files. Build the track: “Rainbows” by Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and the recordings in [its credits](studio/track/CREDITS.md). Memory as a model: “New Direction” by Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), trimmed and filtered. Data: NOAA Global Monitoring Laboratory.
