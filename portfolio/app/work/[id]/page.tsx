/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { film, films } from "../../films";
import { Player, Preview, Site } from "../../site";

export const dynamicParams = false; // anything else is a 404
export const generateStaticParams = () => films.map(({ id }) => ({ id }));

type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = film((await params).id);
  return { title: f.title, description: f.line, openGraph: { title: f.title, description: f.line, images: [`/films/${f.id}.jpg`] } };
}

export default async function Page({ params }: Props) {
  const f = film((await params).id), next = films[(films.indexOf(f) + 1) % films.length];
  const facts = [["Type", f.kind], ["Length", f.length], ["Shape", f.vertical ? "Vertical" : f.tall ? "Wide and vertical" : "Wide"], ["Made for", f.concept ?? "Self-initiated"]];
  return (
    <Site start={f}>
      <main>
        <div className="px-0 sm:px-8"><Player key={f.id} film={f} /></div>
        <div className="px-5 pt-16 sm:px-8 lg:pt-24">
          <h1 className="load-stretch wide text-[clamp(2.05rem,9vw,10rem)] leading-[.95]">{f.title}</h1>
          <p className="mt-6 max-w-[30ch] text-[clamp(1.5rem,2.6vw,2.4rem)] font-medium leading-[1.2] tracking-[-.02em]">{f.line}</p>
          <div className="mt-14 grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.9fr]">
            <dl className="text-[17px]">{facts.map(([k, v]) => <div key={k} className="rule grid grid-cols-[100px_1fr] border-t py-2.5 last:border-b"><dt className="soft">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
            <div className="max-w-[62ch] space-y-5 text-[20px] leading-[1.5]">
              {f.text.map((t) => <p key={t}>{t}</p>)}
              {f.links && <p className="flex flex-wrap gap-x-7 gap-y-2">{f.links.map(([l, h]) => <a key={h} href={h} className="link">{l}</a>)}</p>}
              {f.music && <p className="soft text-[16px]">Music: “{f.music[0]}” by Kevin MacLeod (incompetech.com), <a className="link" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, {f.music[1]}.</p>}
            </div>
          </div>
        </div>

        <div className={`mt-20 grid gap-4 px-5 sm:px-8 lg:mt-32 lg:gap-8 ${f.vertical ? "grid-cols-3" : "lg:grid-cols-2"}`}>
          {[1, 2, 3].map((n) => <img key={n} src={`/stills/${f.id}-${n}.jpg`} alt={`Still from ${f.title}`} width={f.vertical ? 1080 : 1600} height={f.vertical ? 1920 : 900} loading="lazy" className={`h-auto w-full ${!f.vertical && n === 1 ? "lg:col-span-2" : ""}`} />)}
        </div>

        <nav aria-label="Next film" className="px-5 pb-16 pt-28 sm:px-8 lg:pt-44">
          <Link href={`/work/${next.id}`} className="rule group grid items-center gap-x-12 gap-y-6 border-t pt-8 lg:grid-cols-[1.4fr_1fr]">
            <span><span className="block text-[18px]">Next film</span><span className="wide mt-2 block text-[clamp(2.05rem,5.4vw,6rem)] font-semibold leading-[1] tracking-[-.035em] group-hover:underline group-hover:decoration-[4px]">{next.title}</span></span>
            <span className={next.vertical ? "mx-auto block w-1/2" : "block"}><Preview film={next} opens={false} /></span>
          </Link>
        </nav>
      </main>
    </Site>
  );
}
