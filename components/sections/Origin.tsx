"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../SmoothScroll";
import ImageReveal from "../ImageReveal";
import { RevealLines, RevealFade } from "../TypographyReveal";

/** SECTION 04 — AGAVE / ORIGIN. Cinematic world, no bottle. */
export default function Origin() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".origin-big",
        { yPercent: 18 },
        {
          yPercent: -18,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
      gsap.to(".origin-wash", {
        opacity: 0.85,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top 60%", end: "center center", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="origin" data-nav="dark" className="relative bg-agave-deep text-ivory overflow-hidden">
      <div className="px-5 md:px-10 pt-28 md:pt-36 pb-10 flex items-center justify-between eyebrow opacity-60">
        <span>04 — Origin</span>
        <span className="hidden md:block">Los Altos de Jalisco · 2,100 m</span>
        <span>7 years in the making</span>
      </div>

      <div className="px-5 md:px-10">
        <RevealLines
          className="headline-massive origin-big"
          lines={[
            <span key="a" style={{ fontSize: "clamp(3rem, 12vw, 11rem)" }}>From earth</span>,
            <span key="b" className="italic font-normal" style={{ fontSize: "clamp(3rem, 12vw, 11rem)" }}>
              to spirit.
            </span>,
          ]}
        />
      </div>

      <div className="grid md:grid-cols-12 gap-5 px-5 md:px-10 mt-12 md:mt-20 pb-8 items-end">
        <div className="md:col-span-7">
          <ImageReveal label="Agave fields — aerial, dawn — video/image placeholder" ratio="aspect-[16/10]" tone="bg-agave">
            <p className="font-display italic text-2xl opacity-70 max-w-sm">
              Red soil, blue agave, thin air. Nothing hurried.
            </p>
          </ImageReveal>
        </div>
        <div className="md:col-span-5">
          <RevealFade>
            <p className="font-display font-light text-2xl md:text-[2rem] leading-[1.15]">
              Aguavida grows on a single estate in the highlands, where volcanic soil and cold
              nights force the agave to store its sugar slowly.
            </p>
            <p className="mt-6 text-sm leading-relaxed opacity-70 max-w-md">
              Seven years per plant. One harvest per plant. Forty kilos of piña for every bottle
              of Blanco. This is why the spirit tastes of stone and honey rather than heat —
              patience is the first ingredient.
            </p>
            <div className="mt-8 flex gap-10 eyebrow !text-[0.62rem] opacity-60">
              <span>Single estate</span>
              <span>Volcanic soil</span>
              <span>Hand cut</span>
            </div>
          </RevealFade>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5 px-5 md:px-10 pb-28">
        <ImageReveal label="Harvest — jimador at dawn — placeholder" ratio="aspect-[3/4]" tone="bg-agave" />
        <ImageReveal label="Mexican landscape — highlands — placeholder" ratio="aspect-[3/4]" tone="bg-clay" className="md:mt-16" />
        <ImageReveal label="Distillation — copper detail — placeholder" ratio="aspect-[3/4]" tone="bg-sand text-ink" className="md:mt-32" />
      </div>

      <div className="origin-wash pointer-events-none absolute inset-0 bg-coal opacity-0" />
    </section>
  );
}
