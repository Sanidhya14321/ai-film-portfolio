"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState, ViewTransition, type CSSProperties, type ReactNode } from "react";
import { contact, film as byId, reel, reelEnd, type Film } from "./films";

type Colours = Pick<Film, "ground" | "ink" | "accent">;
const Stage = createContext({ paint: (_: Colours) => {}, still: true });
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Page shell. Holds the current colours and whether the silent previews may move. */
export function Site({ start, previews, children }: { start: Colours; previews?: boolean; children: ReactNode }) {
  const [c, paint] = useState(start);
  const [still, setStill] = useState(true); // nothing moves until we know the visitor allows it
  useEffect(() => setStill(reduced()), []);
  return (
    <Stage value={{ paint, still }}>
      <div className="site font-sans" style={{ "--ground": c.ground, "--ink": c.ink, "--accent": c.accent } as CSSProperties}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-ground px-5 text-[17px] transition-colors duration-500 sm:px-8">
          <Link href="/" className="py-2 font-semibold">Sanidhya Vats</Link>
          <nav className="flex items-center gap-4 sm:gap-7">
            <Link href="/#work" className="hidden py-2 hover:underline sm:block">Work</Link>
            <Link href="/#about" className="py-2 hover:underline">About</Link>
            <a href={contact.href} className="py-2 hover:underline">Contact</a>
            {previews && <button onClick={() => setStill(!still)} aria-label={still ? "Play previews" : "Pause previews"} className="-mr-3 grid size-11 cursor-pointer place-items-center">{still ? icons.play : icons.pause}</button>}
          </nav>
        </header>
        {children}
      </div>
    </Stage>
  );
}

/** Repaints the page when this section crosses the middle of the screen. */
export function Zone({ colours, children, ...rest }: { colours: Colours; children: ReactNode; id?: string; className?: string; "aria-label"?: string }) {
  const el = useRef<HTMLElement>(null);
  const { paint } = useContext(Stage);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) paint(colours); }, { rootMargin: "-36% 0px -64% 0px" });
    io.observe(el.current!);
    return () => io.disconnect();
  }, [colours, paint]);
  return <section ref={el} {...rest}>{children}</section>;
}

/** Plays a video only while it is on screen and previews are allowed. */
function useOnScreen(video: React.RefObject<HTMLVideoElement | null>, still: boolean) {
  useEffect(() => {
    const v = video.current!;
    if (still) { v.pause(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [video, still]);
}

export function Preview({ film: f, opens = true, className = "" }: { film: Film; opens?: boolean; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useOnScreen(video, useContext(Stage).still);
  return (
    <ViewTransition name={`film-${f.id}`} share="morph" default="none">
      <video ref={video} src={`/films/${f.id}-loop.mp4`} poster={`/films/${f.id}-loop.jpg`} muted loop playsInline preload="none" aria-hidden tabIndex={-1}
        className={`block w-full bg-black/10 object-cover ${f.vertical ? "aspect-[9/16]" : "aspect-video"} ${opens ? (f.vertical ? "open-tall" : "open") : ""} ${className}`} />
    </ViewTransition>
  );
}

/** The showreel. The strip under it is its real edit: every block is one shot, as wide as the shot is long. */
export function Reel() {
  const { paint, still } = useContext(Stage);
  const box = useRef<HTMLElement>(null), video = useRef<HTMLVideoElement>(null), strip = useRef<HTMLOListElement>(null);
  const [shot, setShot] = useState(0);
  const [sound, setSound] = useState(false);
  const f = byId(reel[shot][0]);
  useOnScreen(video, still);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) paint(f); }, { rootMargin: "-36% 0px -64% 0px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, [f, paint]);

  useEffect(() => { // every frame, so the colour lands on the cut
    let id = 0;
    const tick = () => {
      const t = video.current!.currentTime, n = reel.findLastIndex(([, at]) => t >= at - 0.02);
      setShot(n);
      strip.current!.querySelectorAll<HTMLElement>("[data-fill]").forEach((el, i) => {
        const [at, end] = [reel[i][1], reel[i + 1]?.[1] ?? reelEnd];
        el.style.transform = `scaleX(${Math.min(1, Math.max(0, (t - at) / (end - at)))})`;
      });
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, []);

  function toggleSound() {
    const v = video.current!;
    v.muted = sound;
    if (!sound) { v.currentTime = 0; v.play().catch(() => {}); }
    setSound(!sound);
  }

  return (
    <section ref={box} aria-label="Showreel" className="flex flex-col px-5 pb-5 sm:px-8 lg:h-[calc(100svh-64px)] lg:min-h-[560px]">
      <h1 className="load-stretch hero pb-5 pt-2 lg:pb-6">Short films for products, papers and ideas.</h1>
      <div className="flex min-h-0 flex-1 flex-col gap-x-8 gap-y-4 lg:flex-row">
        <div className="relative -mx-5 aspect-video sm:-mx-8 lg:mx-0 lg:h-full lg:max-w-[calc(100%-230px)]">
          <video ref={video} src="/films/reel.mp4" poster="/films/facade-loop.jpg" muted loop playsInline preload="metadata" aria-label="Showreel, 27 seconds" className="h-full w-full object-cover" />
          <button onClick={toggleSound} className="absolute bottom-4 left-4 flex h-11 cursor-pointer items-center gap-2.5 rounded-full bg-black px-5 text-[16px] font-semibold text-white">{sound ? icons.sound : icons.muted}{sound ? "Sound on" : "Play with sound"}</button>
        </div>
        <div className="min-h-[104px] lg:mt-auto lg:w-[210px]">
          <p className="wide text-[26px] font-semibold leading-tight tracking-[-.03em]">{f.title}</p>
          <p className="soft mt-1 text-[17px]">{f.kind}</p>
          <Link href={`/work/${f.id}`} className="link mt-1 inline-block py-2 text-[17px]">Watch this film</Link>
        </div>
      </div>
      <ol ref={strip} className="mt-4 flex h-12 shrink-0" aria-label="Shots in the showreel">
        {reel.map(([id, at], i) => {
          const s = byId(id), on = i === shot;
          return <li key={at} style={{ flex: `${(reel[i + 1]?.[1] ?? reelEnd) - at} 0 0`, background: s.ground, color: s.ink }} className="min-w-0">
            <button onClick={() => { video.current!.currentTime = at + 0.03; }} aria-label={`${s.title}, at ${Math.round(at)} seconds`} aria-current={on || undefined}
              className="narrow relative flex h-full w-full cursor-pointer items-center overflow-hidden px-2.5 text-left text-[14px] font-medium focus-visible:z-10 focus-visible:outline-offset-[-3px]">
              <span className="hidden truncate lg:block">{s.title}</span>
              <span data-fill aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left" style={{ background: s.ink, transform: "scaleX(0)" }} />
            </button></li>;
        })}
      </ol>
    </section>
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Player({ film: f }: { film: Film }) {
  const video = useRef<HTMLVideoElement>(null);
  const [tall, setTall] = useState(false);
  const [s, setS] = useState({ playing: false, muted: false, t: 0, d: 0, waiting: false, failed: false });
  const set = (x: Partial<typeof s>) => setS((o) => ({ ...o, ...x }));
  const name = f.id + (tall ? "-tall" : ""), upright = f.vertical || tall;

  useEffect(() => { // arriving by a click is a request to watch; a pasted link waits for one
    const v = video.current!;
    set({ d: v.duration || 0, failed: !!v.error }); // the file may have loaded, or failed, before React was listening
    if (navigator.userActivation?.hasBeenActive && !reduced()) v.play().catch(() => {});
    const full = () => { v.controls = document.fullscreenElement === v; };
    document.addEventListener("fullscreenchange", full);
    return () => document.removeEventListener("fullscreenchange", full);
  }, []);

  const toggle = () => { const v = video.current!; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  function shape(next: boolean) {
    if (next === tall) return;
    const v = video.current!, was = !v.paused, t = v.currentTime;
    setTall(next); set({ failed: false });
    v.addEventListener("loadedmetadata", () => { v.currentTime = t; if (was) v.play().catch(() => {}); }, { once: true });
  }
  function full() {
    const v = video.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {}); else v.webkitEnterFullscreen?.(); // iPhone only has the second
  }
  const button = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-ink/15";

  return (
    <div className="mx-auto" style={{ width: `min(100%, calc((100svh - 150px) * ${upright ? "9 / 16" : "16 / 9"}))`, minWidth: "min(100%, 340px)" }}>
      <div className="relative">
        <ViewTransition name={`film-${f.id}`} share="morph" default="none">
          <video ref={video} src={`/films/${name}.mp4`} poster={`/films/${name}.jpg`} playsInline preload="metadata" aria-label={`${f.title}, ${f.kind.toLowerCase()}`} onClick={toggle}
            className={`block w-full cursor-pointer bg-black ${upright ? "aspect-[9/16]" : "aspect-video"}`}
            onPlay={() => set({ playing: true })} onPause={() => set({ playing: false })} onVolumeChange={(e) => set({ muted: e.currentTarget.muted })}
            onLoadedMetadata={(e) => set({ d: e.currentTarget.duration })} onTimeUpdate={(e) => set({ t: e.currentTarget.currentTime })}
            onWaiting={() => set({ waiting: true })} onPlaying={() => set({ waiting: false })} onCanPlay={() => set({ waiting: false })} onError={() => set({ failed: true })} />
        </ViewTransition>
        {!s.playing && s.t === 0 && !s.failed && <button onClick={toggle} className="absolute left-1/2 top-1/2 flex h-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-3 whitespace-nowrap rounded-full bg-black px-7 text-[18px] font-semibold text-white">{icons.play}Watch, {f.length}</button>}
        {s.failed && <p role="alert" className="absolute inset-x-0 bottom-0 bg-black p-5 text-[17px] text-white">This film didn’t load. <a className="link" href={`/films/${name}.mp4`}>Open the file</a> or reload the page.</p>}
      </div>
      <div className="flex items-center gap-1 pt-2">
        <button onClick={toggle} aria-label={s.playing ? "Pause" : "Play"} className={button}>{s.playing ? icons.pause : icons.play}</button>
        <input type="range" className="scrub mx-1 min-w-0" min={0} max={s.d || 1} step={0.1} value={s.t} aria-label="Position in the film" aria-valuetext={`${clock(s.t)} of ${clock(Math.round(s.d))}`}
          style={{ "--at": `${(s.t / (s.d || 1)) * 100}%` } as CSSProperties} onChange={(e) => { video.current!.currentTime = +e.target.value; set({ t: +e.target.value }); }} />
        <span className="shrink-0 px-1 text-[15px] tabular-nums" aria-hidden>{s.waiting && s.playing ? "Loading" : clock(s.t)}</span>
        <button onClick={() => { video.current!.muted = !s.muted; }} aria-label={s.muted ? "Turn sound on" : "Turn sound off"} className={button}>{s.muted ? icons.muted : icons.sound}</button>
        <button onClick={full} aria-label="Full screen" className={button}>{icons.full}</button>
      </div>
      {f.tall && <div role="group" aria-label="Shape" className="flex justify-center gap-2 pt-2 text-[16px]">
        {[false, true].map((x) => <button key={String(x)} onClick={() => shape(x)} aria-pressed={tall === x} className={`rule h-11 cursor-pointer rounded-full border px-5 ${tall === x ? "bg-ink text-ground" : ""}`}>{x ? "Vertical" : "Wide"}</button>)}
      </div>}
    </div>
  );
}

export function Compare({ before, after, alt }: { before: string; after: string; alt: string }) {
  const [x, setX] = useState(50);
  return (
    <div className="relative overflow-hidden has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3">
      {/* eslint-disable @next/next/no-img-element */}
      <img src={after} alt={alt} width={1600} height={900} loading="lazy" className="block aspect-video w-full object-cover" />
      <img src={before} alt="" width={1600} height={900} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} />
      <span aria-hidden className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${x}%` }}><span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black"><svg width="22" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 1 1 6l5 5M16 1l5 5-5 5" /></svg></span></span>
      <span className="absolute bottom-3 left-3 bg-black px-2.5 py-1 text-[15px] text-white">First pass</span><span className="absolute bottom-3 right-3 bg-black px-2.5 py-1 text-[15px] text-white">Final</span>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-label={`Compare first pass and final: ${alt}`} className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}

const icon = (d: ReactNode) => <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const speaker = <path d="M3 7.5v5h3l4 3.5V4L6 7.5z" fill="currentColor" />;
const icons = {
  play: icon(<path d="M5.5 3.5v13l11-6.5z" fill="currentColor" />),
  pause: icon(<path d="M6.5 4v12M13.5 4v12" strokeWidth="3" />),
  sound: icon(<>{speaker}<path d="M13 7.5a3.5 3.5 0 0 1 0 5M15.3 5a7 7 0 0 1 0 10" /></>),
  muted: icon(<>{speaker}<path d="m13.5 8 4 4m0-4-4 4" /></>),
  full: icon(<path d="M3 7.5V3h4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5" />),
};
