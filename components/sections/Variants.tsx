"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../SmoothScroll";
import { VARIANTS } from "../../lib/variants";
import DomBottle from "../DomBottle";
import { RevealFade } from "../TypographyReveal";

/**
 * SECTION 03 — PRODUCT VARIANTS.
 * Pinned horizontal gallery: each variant is its own world.
 * Background + ink + bottle choreography per chapter.
 */
export default function Variants() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>(".variant-panel");
      const tween = gsap.to(track.current, {
        x: () => -(track.current!.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: () => `+=${panels.length * 110}%`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });

      panels.forEach((panel, i) => {
        gsap.fromTo(
          panel.querySelector(".v-bottle"),
          { xPercent: 12, rotate: 4, opacity: 0.4 },
          {
            xPercent: 0,
            rotate: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: tween,
              start: "left 80%",
              end: "left 20%",
              scrub: true,
            },
          }
        );
        gsap.fromTo(
          panel.querySelectorAll(".v-line > span"),
          { yPercent: 110 },
          {
            yPercent: 0,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: tween,
              start: "left 65%",
              end: "left 15%",
              scrub: 0.6,
            },
          }
        );
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="variants" className="relative overflow-hidden" data-nav="dark">
      <div ref={track} className="flex h-screen w-max">
        {/* intro panel */}
        <div className="variant-panel w-screen h-screen shrink-0 bg-ink text-ivory flex flex-col justify-between px-5 md:px-10 py-24">
          <p className="eyebrow opacity-60">03 — The variants</p>
          <div>
            <h2 className="headline-massive" style={{ fontSize: "clamp(2.8rem, 9vw, 8.5rem)" }}>
              <span className="mask-line block overflow-hidden"><span className="v-line block"><span>Four</span></span></span>
              <span className="italic font-normal">worlds.</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed opacity-70">
              Not four cards — four chapters. Drag through them with scroll. Each world has its own
              light, its own colour, its own bottle.
            </p>
          </div>
          <p className="eyebrow opacity-50">Scroll → to travel</p>
        </div>

        {VARIANTS.map((v) => (
          <article
            key={v.index}
            className="variant-panel w-screen md:w-[110vw] h-screen shrink-0 flex flex-col md:flex-row"
            style={{ background: v.bg, color: v.ink }}
          >
            <div className="flex-1 flex flex-col justify-between px-5 md:px-14 py-24 order-2 md:order-1">
              <div className="flex items-center gap-6">
                <span className="eyebrow opacity-60">Variant {v.index} / 04</span>
                <span className="rule flex-1" />
                <span className="eyebrow opacity-60">{v.rest}</span>
              </div>
              <div>
                <p className="eyebrow opacity-60 mb-3">{v.subtitle}</p>
                <h3 className="headline-massive leading-[0.85]" style={{ fontSize: "clamp(3.4rem, 11vw, 10rem)" }}>
                  <span className="v-line block overflow-hidden"><span className="block">{v.name}</span></span>
                </h3>
                <p className="v-line overflow-hidden mt-2 font-display italic text-xl md:text-2xl opacity-80">
                  <span className="block">{v.note}</span>
                </p>
                <p className="mt-6 max-w-md text-[0.9rem] leading-relaxed opacity-80">{v.description}</p>
                <div className="mt-8 flex flex-wrap gap-x-10 gap-y-3 eyebrow !text-[0.62rem] opacity-70">
                  <span>{v.detail}</span>
                  <span>{v.abv}</span>
                </div>
              </div>
              <p className="font-display italic text-6xl md:text-8xl opacity-15 leading-none">{v.numeral}</p>
            </div>
            <div className="flex-1 flex items-center justify-center relative order-1 md:order-2 pt-20 md:pt-0 min-h-[42vh]">
              <span
                className="absolute font-display font-light leading-none select-none opacity-[0.08]"
                style={{ fontSize: "clamp(10rem, 28vw, 26rem)" }}
              >
                {v.index}
              </span>
              <div className="v-bottle relative">
                <DomBottle
                  name={v.name}
                  numeral={v.numeral}
                  glass={v.glass}
                  liquid={v.liquid}
                  accent={v.accent}
                  ink={v.ink}
                  height={440}
                />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
