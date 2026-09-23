"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../SmoothScroll";
import { RevealLines } from "../TypographyReveal";

/** SECTION 01 — OPENING. Minimal, cinematic. Bottle is the protagonist. */
export default function Opening({ started }: { started: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(".opening-parallax", {
        yPercent: -14,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".opening-meta", {
        yPercent: 60,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "70% top", scrub: true },
      });
      // background ivory → sand as we leave the opening
      gsap.to(ref.current, {
        backgroundColor: "#E4D6B8",
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "bottom 90%", end: "bottom 20%", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative min-h-[170vh] bg-ivory text-ink">
      <div className="sticky top-0 h-screen flex flex-col justify-between px-5 md:px-10 pt-24 pb-8 overflow-hidden">
        <div className="opening-meta flex justify-between eyebrow opacity-70">
          <span>Nº 001 — Casa Tequilera</span>
          <span className="hidden md:block">100% Blue Weber Agave</span>
          <span>Scroll to enter</span>
        </div>

        <div className="opening-parallax relative text-center select-none">
          <p className="eyebrow mb-4 opacity-70">A contemporary tequila house</p>
          <RevealLines
            as="h1"
            className="headline-massive"
            lines={[
              <span key="a" style={{ fontSize: "clamp(3.2rem, 13vw, 12rem)" }}>Tequila,</span>,
              <span key="b" className="italic font-normal" style={{ fontSize: "clamp(3.2rem, 13vw, 12rem)" }}>
                reimagined.
              </span>,
            ]}
          />
          {/* the fixed 3D bottle sits centre behind this type — negative space left intentionally */}
          <div className="mt-6 flex items-center justify-center gap-6">
            <span className="rule w-16 md:w-28" />
            <p className="eyebrow opacity-70">Jalisco · Est. MMXXVI</p>
            <span className="rule w-16 md:w-28" />
          </div>
        </div>

        <div className="opening-meta flex items-end justify-between">
          <p className="max-w-[240px] text-[0.8rem] leading-relaxed opacity-70">
            Four expressions. One agave. A scroll-driven brand film — use scroll to move the camera
            around the bottle.
          </p>
          <p className="vertical-text eyebrow opacity-50 hidden md:block">Scroll — 01 / 08</p>
          <p className="font-display italic text-xl md:text-2xl opacity-80 text-right">
            Blanco · Reposado
            <br />
            Añejo · Reserva
          </p>
        </div>
      </div>

      {/* chapter marker */}
      <div className="absolute bottom-6 left-5 md:left-10 eyebrow opacity-40">01 — Opening</div>
    </section>
  );
}
