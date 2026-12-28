"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { films } from "./films";

export function Site({ children }: { children: ReactNode }) {
  const [id, setId] = useState(films[0].id);
  const [quiet, setQuiet] = useState(true); // autoplay is only allowed without sound
  const [progress, setProgress] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const film = films.find((f) => f.id === id)!;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.current?.play().catch(() => {}); // blocked autoplay leaves the poster and controls
  }, []);

  function choose(next: string) {
    setId(next); setQuiet(false); setProgress(0);
    const v = video.current!;
    v.muted = false; v.src = `/films/${next}.mp4`; v.poster = `/films/${next}.jpg`;
    v.play().catch(() => {});
    if (v.getBoundingClientRect().top < 0 || innerWidth < 1024) v.scrollIntoView({ block: "center" });
  }

  return (
    <div className="site font-sans" style={{ "--ground": film.ground, "--ink": film.ink, "--accent": film.accent } as CSSProperties}>
      <div className="mx-auto max-w-[1520px] px-5 sm:px-8 lg:px-12">
        <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-5 text-[17px]">
          <span className="font-semibold">Sanidhya Vats</span>
          <nav className="flex gap-6"><a href="#process">Process</a><a href="#apps">Apps</a><a href="#contact">Contact</a></nav>
        </header>

        <main>
          <section aria-label="Films">
            <h1 className="pb-6 pt-3 text-[clamp(2.3rem,4.6vw,4.2rem)] leading-[1.02]">Every film here was made with AI.</h1>
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
              <div className="relative overflow-hidden rounded-xl bg-black/90">
                <video ref={video} src={`/films/${films[0].id}.mp4`} poster={`/films/${films[0].id}.jpg`} controls muted={quiet} playsInline preload="metadata"
                  aria-label={`${film.title}, ${film.kind}`} className="aspect-video w-full object-contain"
                  onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))} />
                {quiet && <button onClick={() => { const v = video.current!; setQuiet(false); v.muted = false; v.currentTime = 0; v.play().catch(() => {}); }}
                  className="absolute left-4 top-4 min-h-11 cursor-pointer rounded-full bg-white px-5 text-[16px] font-semibold text-black">Play with sound</button>}
              </div>
              <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                {films.map((f) => {
                  const on = f.id === id;
                  return <li key={f.id}><button onClick={() => choose(f.id)} aria-pressed={on}
                    className="tint relative flex w-full cursor-pointer items-center gap-3.5 overflow-hidden rounded-lg p-1.5 pr-4 text-left">
                    {on && <span aria-hidden className="absolute inset-0 origin-left bg-ink/15" style={{ transform: `scaleX(${progress})`, transition: "transform .25s linear" }} />}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/films/${f.id}-s.jpg`} alt="" width={112} height={63} className="relative h-[63px] w-28 shrink-0 rounded-[5px] object-cover" />
                    <span className="relative min-w-0 flex-1"><span className="block text-[18px] font-semibold leading-tight">{f.title}</span><span className="soft block text-[15px] leading-snug">{f.kind}</span></span>
                    <span className="relative text-[15px] tabular-nums">{f.length}</span></button></li>;
                })}
              </ul>
            </div>
            <div className="grid gap-x-12 gap-y-5 pb-24 pt-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]" aria-live="polite">
              <div><h2 className="text-[32px] leading-tight">{film.title}</h2><p className="mt-2 max-w-[56ch] text-[20px] leading-[1.5]">{film.idea}</p>
                {film.links && <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[17px]">{film.links.map(([label, href]) => <a key={href} href={href} className="underline underline-offset-4">{label}</a>)}</p>}</div>
              <ul className="text-[17px] leading-snug">{film.made.map((m) => <li key={m} className="rule border-t py-2.5 last:border-b">{m}</li>)}</ul>
            </div>
          </section>
          {children}
        </main>
      </div>
    </div>
  );
}

export function Compare({ before, after, alt }: { before: string; after: string; alt: string }) {
  const [x, setX] = useState(50);
  return (
    <div className="relative overflow-hidden rounded-xl has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-3">
      {/* eslint-disable @next/next/no-img-element */}
      <img src={after} alt={alt} width={1600} height={900} loading="lazy" className="block aspect-video w-full object-cover" />
      <img src={before} alt="" width={1600} height={900} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} />
      <span aria-hidden className="absolute inset-y-0 w-1 -translate-x-1/2 bg-white" style={{ left: `${x}%` }}><span className="absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black"><svg width="22" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 1 1 6l5 5M16 1l5 5-5 5" /></svg></span></span>
      <span className="absolute bottom-3 left-3 rounded-md bg-black/75 px-2.5 py-1 text-[15px] text-white">First pass</span><span className="absolute bottom-3 right-3 rounded-md bg-black/75 px-2.5 py-1 text-[15px] text-white">Final</span>
      <input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-label={`Compare first pass and final: ${alt}`} className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}
