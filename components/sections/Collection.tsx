"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../SmoothScroll";
import { VARIANTS } from "../../lib/variants";
import DomBottle from "../DomBottle";
import { RevealLines } from "../TypographyReveal";

/** SECTION 06 — THE COLLECTION. Photographic composition, not a grid. */
export default function Collection() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".coll-bottle-0",
        { x: -60, y: 40, rotate: -4 },
        { x: 0, y: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "center center", scrub: true } }
      );
      gsap.fromTo(
        ".coll-bottle-1",
        { x: -20, y: 90 },
        { x: 0, y: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "center center", scrub: true } }
      );
      gsap.fromTo(
        ".coll-bottle-2",
        { x: 20, y: 90 },
        { x: 0, y: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "center center", scrub: true } }
      );
      gsap.fromTo(
        ".coll-bottle-3",
        { x: 60, y: 40, rotate: 4 },
        { x: 0, y: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "center center", scrub: true } }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  const go = (i: number) => {
    document.querySelector("#variants")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section ref={ref} id="collection" className="relative bg-ivory text-ink overflow-hidden">
      <div className="px-5 md:px-10 pt-28 flex items-center justify-between eyebrow opacity-60">
        <span>06 — The collection</span>
        <span className="hidden md:block">Four bottles · one family</span>
        <span>Nº 001 — 004</span>
      </div>

      <div className="px-5 md:px-10 mt-6">
        <RevealLines
          className="headline-massive"
          lines={[
            <span key="a" style={{ fontSize: "clamp(2.8rem, 10vw, 9.5rem)" }}>The family,</span>,
            <span key="b" className="italic font-normal" style={{ fontSize: "clamp(2.8rem, 10vw, 9.5rem)" }}>
              assembled.
            </span>,
          ]}
        />
      </div>

      {/* overlapping depths composition */}
      <div className="relative mt-10 md:mt-4 px-5 md:px-10">
        <div className="flex items-end justify-center gap-2 md:gap-6 max-w-6xl mx-auto">
          {VARIANTS.map((v, i) => (
            <button
              key={v.index}
              onClick={() => go(i)}
              className={`coll-bottle-${i} group relative transition-transform duration-500 hover:-translate-y-3 ${
                i === 1 || i === 2 ? "md:mb-0" : "md:mb-16"
              } ${i === 0 || i === 3 ? "scale-[0.82] opacity-95" : "scale-100"}`}
              aria-label={`View ${v.name}`}
            >
              <DomBottle
                name={v.name}
                numeral={v.numeral}
                glass={v.glass}
                liquid={v.liquid}
                accent={v.accent}
                ink="#14120D"
                height={i === 1 || i === 2 ? 440 : 380}
                tag={false}
              />
              <span className="mt-4 block text-center">
                <span className="eyebrow !text-[0.6rem] opacity-60 block">{v.index}</span>
                <span className="font-display italic text-xl">{v.name}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="text-center eyebrow !text-[0.6rem] opacity-50 mt-10">
          A photographic composition — positions, depth & scale are art-directed, not gridded
        </p>
      </div>

      <div className="marquee-track whitespace-nowrap border-y border-ink/15 mt-12 py-4 overflow-hidden">
        <div className="inline-flex gap-10 pr-10 eyebrow !text-[0.7rem]">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="flex gap-10 items-center">
              <span>Blanco</span><span className="opacity-30">·</span>
              <span>Reposado</span><span className="opacity-30">·</span>
              <span>Añejo</span><span className="opacity-30">·</span>
              <span>Extra Añejo</span><span className="opacity-30">·</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
