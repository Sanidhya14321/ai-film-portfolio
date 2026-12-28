/* eslint-disable @next/next/no-img-element */
import { apps, contact, tools, videoTools } from "./films";
import { Compare, Site } from "./site";

const steps = [
  ["You send the brief", "A product, a script, a dataset or a rough idea."],
  ["I pick one idea", "One thing the film will show, and a look that belongs to it."],
  ["AI builds it, I direct it", "Each version is checked frame by frame, then reworked."],
  ["You get an editable film", "Change a line, a colour or the format without starting over."],
];

export default function Page() {
  return (
    <Site>
      <section id="process" className="rule scroll-mt-6 border-t py-20">
        <h2 className="max-w-[18ch] text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05]">AI’s first answer isn’t the film.</h2>
        <p className="soft mt-4 max-w-[58ch] text-[20px] leading-[1.5]">These are real frames from two films on this page. Drag to see what direction changed.</p>
        <div className="mt-9 grid gap-x-8 gap-y-10 lg:grid-cols-2">
          <figure><Compare before="/process/salt-before.jpg" after="/process/salt-after.jpg" alt="The Salt Road" /><figcaption className="mt-3 max-w-[52ch] text-[17px] leading-snug">The first desert was a pastel sunset with nobody in it. In the final, the sun moved, a ridge went in and the caravan carries the light.</figcaption></figure>
          <figure><Compare before="/process/watch-before.jpg" after="/process/watch-after.jpg" alt="Orrin watch" /><figcaption className="mt-3 max-w-[52ch] text-[17px] leading-snug">Glow on everything is a giveaway. Without it the metal looks like metal, and the crown sits on the correct side.</figcaption></figure>
        </div>
        <ol className="mt-16 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, d]) => <li key={t}><h3 className="text-[22px] leading-tight">{t}</h3><p className="soft mt-1.5 text-[17px] leading-[1.45]">{d}</p></li>)}
        </ol>
      </section>

      <section className="rule grid gap-x-12 gap-y-8 border-t py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div><h2 className="text-[clamp(2rem,3vw,2.6rem)] leading-[1.05]">What made these films</h2><p className="soft mt-4 max-w-[40ch] text-[18px] leading-[1.5]">Claude wrote the films with these open-source tools. The brands shown are invented. The leap second dates and climate data are real.</p></div>
        <dl className="text-[17px]">{tools.map(([n, h, d]) => <div key={n} className="rule grid gap-x-6 border-t py-3 last:border-b sm:grid-cols-[200px_1fr]"><dt className="font-semibold"><a href={h}>{n}</a></dt><dd className="soft">{d}</dd></div>)}</dl>
      </section>

      <section id="apps" className="rule scroll-mt-6 border-t py-20">
        <h2 className="text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.05]">Apps I’ve built</h2>
        <ul className="mt-9 grid gap-8 md:grid-cols-3">
          {apps.map((a) => <li key={a.name}><a href={a.href} className="plain group block"><img src={a.img} alt={`${a.name} home page`} width={1440} height={900} loading="lazy" className="rule aspect-[16/10] w-full rounded-lg border object-cover object-top" /><h3 className="mt-4 text-[22px] group-hover:underline">{a.name}</h3><p className="soft mt-1 text-[17px] leading-[1.45]">{a.text}</p></a></li>)}
        </ul>
        <h3 className="mt-16 text-[26px]">Video tools</h3>
        <ul className="mt-5 grid gap-x-8 gap-y-6 md:grid-cols-3">
          {videoTools.map((a) => <li key={a.name} className="rule border-t pt-4 text-[17px] leading-[1.45]"><a href={a.href} className="font-semibold">{a.name}</a><p className="soft mt-1">{a.text}</p></li>)}
        </ul>
      </section>

      <section id="contact" className="rule border-t pb-16 pt-20">
        <h2 className="max-w-[16ch] text-[clamp(2.4rem,5.4vw,5rem)] leading-[1]">What should we make?</h2>
        <p className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4 text-[20px]"><a href={contact.href} className="plain rounded-full bg-ink px-7 py-3.5 font-semibold text-ground">Get in touch</a><a href="https://github.com/Sanidhya14321">GitHub</a></p>
      </section>
    </Site>
  );
}
