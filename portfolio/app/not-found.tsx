import Link from "next/link";
import { film } from "./films";
import { Site } from "./site";

export default function NotFound() {
  return (
    <Site start={film("yuzu")}>
      <main className="px-5 pb-20 pt-16 sm:px-8"><h1 className="load-stretch wide text-[clamp(2.7rem,9.4vw,11rem)] leading-[.95]">This shot was cut.</h1><p className="mt-6 text-[22px]">There’s no page here. <Link className="link" href="/#work">See the films</Link></p></main>
    </Site>
  );
}
