import Link from "next/link";
import { contact, film, films, software, type Film } from "./films";
import { Compare, Preview, Reel, Site, Zone } from "./site";

const paper = { ground: "#e4e6e1", ink: "#171a18", accent: "#ff5418" };
const orange = { ground: "#ff5418", ink: "#171a18", accent: "#171a18" };

const steps = [
  ["You send the brief", "A product, a script, a dataset or half an idea."],
  ["I come back with one picture", "One thing the film will show, and the look that belongs to it."],
  ["We cut it together", "You see each version and tell me what isn’t landing."],
  ["You get a film you can change", "Wide or vertical. A new line, colour or length doesn’t mean starting over."],
];

function Work({ id, size, className = "" }: { id: string; size: "full" | "half"; className?: string }) {
  const f: Film = film(id), full = size === "full";
  return (
    <article className={className}>
      <Link href={`/work/${id}`} className="group block">
        <Preview film={f} className={f.vertical ? "max-sm:mx-5 max-sm:w-[72%]" : ""} />
        <div className={full ? "grid gap-x-12 gap-y-3 px-5 pt-6 sm:px-8 lg:grid-cols-[auto_1fr] lg:items-end" : "px-5 pt-5 sm:px-0"}>
          <h3 className={`stretch wide whitespace-nowrap leading-[1] ${full ? "text-[clamp(2.05rem,6.4vw,7.5rem)]" : "text-[clamp(2.05rem,4.1vw,4.4rem)]"}`}>{f.title}</h3>
          <div className={`text-[18px] leading-[1.45] lg:text-[20px] ${full ? "lg:w-[340px] lg:justify-self-end" : "mt-3"}`}><p className="max-w-[36ch]">{f.line}</p><p className="soft mt-1 text-[16px] group-hover:underline">{f.kind}, {f.length}</p></div>
        </div>
      </Link>
    </article>
  );
}

export default function Page() {
  return (
    <Site start={film("facade")} previews>
      <main>
        <Reel />

        <div id="work" className="space-y-28 pt-24 lg:space-y-48 lg:pt-36">
          <Zone colours={film("movement")}><Work id="movement" size="full" /></Zone>
          <Zone colours={film("track")} className="grid gap-x-8 gap-y-24 sm:px-8 lg:grid-cols-[1.25fr_1fr]"><Work id="track" size="half" /><Work id="facade" size="half" className="lg:mt-56" /></Zone>
          <Zone colours={film("salt")}><Work id="salt" size="full" /></Zone>
          <Zone colours={film("yuzu")} className="grid gap-x-8 gap-y-24 sm:px-8 lg:grid-cols-[1fr_2fr]"><Work id="yuzu" size="half" /><Work id="keeling" size="half" className="lg:self-end" /></Zone>
          <Zone colours={film("memo")}><Work id="memo" size="full" /></Zone>
          <Zone colours={film("crumb")} className="grid gap-x-8 gap-y-24 sm:px-8 lg:grid-cols-[1fr_1.25fr]"><Work id="crumb" size="half" className="lg:mt-56" /><Work id="second" size="half" /></Zone>
        </div>

        <Zone colours={paper} id="about" className="px-5 pt-32 sm:px-8 lg:pt-52">
          <p className="max-w-[24ch] text-[clamp(1.9rem,4.6vw,4.4rem)] font-semibold leading-[1.06] tracking-[-.035em]">I’m Sanidhya, a video designer who also writes code.</p>
          <div className="mt-10 grid gap-x-12 gap-y-5 text-[20px] leading-[1.5] md:grid-cols-2 lg:ml-[34%]">
            <p>I look for one picture that can carry the whole idea: a marble for a machine, a bar for a second, a film set for a website that doesn’t work. Once I have it, the rest of the job is cutting what it doesn’t need.</p>
            <p>I use AI to generate the films. The idea, the direction and the final cut are mine.</p>
          </div>

          <h2 className="wide mt-28 text-[clamp(2rem,4.1vw,4rem)] leading-[1.02] lg:mt-40">First pass, final cut</h2>
          <p className="mt-4 max-w-[52ch] text-[20px] leading-[1.5]">Drag across each frame to see what changed between the version I started with and the one I kept.</p>
          <div className="mt-9 grid items-start gap-x-8 gap-y-12 lg:grid-cols-[1.25fr_1fr]">
            <figure><Compare before="/process/salt-before.jpg" after="/process/salt-after.jpg" alt="The Salt Road" /><figcaption className="mt-3 max-w-[52ch] text-[18px] leading-snug">The first desert was a pretty sunset with nobody in it. I moved the sun, added a ridge, and let the caravan carry the light.</figcaption></figure>
            <figure><Compare before="/process/watch-before.jpg" after="/process/watch-after.jpg" alt="Orrin" /><figcaption className="mt-3 max-w-[48ch] text-[18px] leading-snug">The first watch glowed all over and wore its crown on the wrong side. I took the light down until the metal looked like metal.</figcaption></figure>
          </div>

          <h2 className="wide mt-28 text-[clamp(2rem,4.1vw,4rem)] leading-[1.02] lg:mt-40">Working together</h2>
          <ol className="mt-9 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([t, d]) => <li key={t} className="rule border-t pt-4"><h3 className="text-[22px] leading-tight tracking-[-.02em]">{t}</h3><p className="soft mt-2 text-[18px] leading-[1.45]">{d}</p></li>)}
          </ol>

          <div className="mt-28 grid gap-x-8 gap-y-6 pb-32 lg:mt-40 lg:grid-cols-[1fr_1.9fr] lg:pb-52">
            <h2 className="text-[clamp(1.7rem,2.4vw,2.4rem)] leading-[1.05]">I also build software</h2>
            <ul className="text-[18px] leading-[1.45]">{software.map(([n, href, d]) => <li key={n} className="rule grid gap-x-6 border-t py-3.5 last:border-b sm:grid-cols-[180px_1fr]"><a href={href} className="link justify-self-start font-semibold">{n}</a><span className="soft">{d}</span></li>)}</ul>
          </div>
        </Zone>

        <Zone colours={orange} id="contact" className="flex min-h-[80svh] flex-col justify-between px-5 pb-10 pt-24 sm:px-8">
          <div>
            <h2 className="stretch wide text-[clamp(2.7rem,9.4vw,11rem)] leading-[.95]">What should<br />we make?</h2>
            <a href={contact.href} className="mt-10 inline-flex h-16 items-center rounded-full bg-ink px-9 text-[20px] font-semibold text-ground">Tell me about it</a>
          </div>
          <footer className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 pt-24 text-[17px]"><p>{films.length} films, all self-initiated.</p><p className="flex gap-7"><a className="link" href={contact.href}>{contact.label}</a><a className="link" href="https://github.com/Sanidhya14321">GitHub</a></p></footer>
        </Zone>
      </main>
    </Site>
  );
}
