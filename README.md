# AI film portfolio

Seven short films and a showreel made with AI, the code that draws them, and the site that shows them.

| | | |
|---|---|---|
| ![The facade](portfolio/public/films/facade.jpg) **The facade**, a research paper in 84 seconds | | |
| ![Orrin](portfolio/public/films/movement.jpg) **Orrin**, 3D product film | ![Crumb](portfolio/public/films/crumb.jpg) **Crumb**, software launch | ![The 61st second](portfolio/public/films/second.jpg) **The 61st second**, narrated explainer |
| ![Every breath](portfolio/public/films/keeling.jpg) **Every breath**, data film | ![The Salt Road](portfolio/public/films/salt.jpg) **The Salt Road**, title sequence | [**Yuzu Club**](portfolio/public/films/yuzu.mp4), vertical social ad |

The brands are invented. The leap second dates and the NOAA carbon dioxide readings are real. The facade retells [WebsiteBench](https://arxiv.org/abs/2612.39766) (Zhang et al., December 2026); every figure in it comes from the paper.

## The site

    cd portfolio
    npm install
    npm run dev      # http://localhost:3000
    npm test         # Chrome, Safari's engine and iPhone, plus an accessibility scan

Films, tools, apps and the contact link live in `portfolio/app/films.ts`. On Vercel, set the root directory to `portfolio`.
Run `npx playwright install webkit` once before the tests; they also need Google Chrome.

## The films

Each folder in `studio/` is one film. Music, voice and picture are all generated; the short sound effects are stock recordings.

    studio/audio/make_vo.py       narration (Kokoro)
    studio/audio/make_music.py    eight takes of music per film (ACE-Step 1.5)
    studio/audio/pick_music.py    scores the takes against the film's mood (CLAP) and picks one
    studio/audio/master.py        beat detection, mix and loudness (writes <film>.music.wav)
    studio/audio/sfx.py           adds quiet sound effects timed from the animation (writes score.wav)
    studio/look.mjs <film> <s,s>  contact sheet of any moments, in seconds, without a render
    studio/render.sh <film>       render one film (HyperFrames, or Remotion for crumb)
    studio/reel.py                cut the showreel on the beat
    studio/review.py <mp4>        quality gate
    studio/pace.py <mp4>          cuts, shot lengths and how much of a film stands still
    studio/publish.sh <film>      export to the site; stops if the gate fails

`review.py` fails a film for flicker, blank frames, unsafe flashing, missing sound or wrong loudness, and lists still moments for a person to judge. It was written after one render worker silently returned a white frame every eighth frame.

The scripts expect a Mac with Apple silicon, ffmpeg, the HyperFrames plugin for Claude Code, ACE-Step in `~/.local/share/ace-step`, and a Python environment in `~/.venvs/video-tools` with whisperx, librosa, kokoro, transformers and soundfile.

## Credits

[HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0), [Cinetic](https://github.com/Leonxlnx/cinetic) (MIT, licence in `studio/crumb`), [Remotion](https://remotion.dev) (free for individuals and small companies; larger ones need a licence), [three.js](https://threejs.org) (MIT), [GSAP](https://gsap.com) (GSAP standard licence), [ACE-Step](https://github.com/ACE-Music/ACE-Step-1.5) (MIT), [Kokoro](https://github.com/hexgrad/kokoro) (Apache-2.0), [WhisperX](https://github.com/m-bain/whisperX), [librosa](https://github.com/librosa/librosa), [CLAP](https://github.com/LAION-AI/CLAP). Fonts are under the SIL Open Font License. Sound effects: [Pixabay](https://pixabay.com/sound-effects/) recordings bundled with HyperFrames, mixed into the scores and not included as separate files. Data: NOAA Global Monitoring Laboratory.
