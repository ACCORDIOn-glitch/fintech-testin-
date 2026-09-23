"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../SmoothScroll";
import { RevealLines, RevealFade } from "../TypographyReveal";

/** SECTION 08 — FINAL PRODUCT MOMENT + CTA + footer. */
export default function Finale() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".finale-glow",
        { opacity: 0.25, scale: 0.9 },
        {
          opacity: 1,
          scale: 1.15,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "center center", scrub: true },
        }
      );
      // lighting change: warm dusk wash fades in as bottle returns
      gsap.fromTo(
        ".finale-wash",
        { opacity: 0 },
        { opacity: 1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 70%", end: "center 40%", scrub: true } }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="contact" data-nav="dark" className="relative bg-coal text-ivory overflow-hidden">
      {/* amber dusk wash behind the returning fixed 3D bottle */}
      <div className="finale-wash absolute inset-0 opacity-0" style={{ background: "radial-gradient(60% 50% at 50% 55%, rgba(192,122,46,0.4), transparent 70%)" }} />
      <div className="finale-glow absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 w-[70vmin] h-[70vmin] rounded-full border border-gold/25" />
      <div className="finale-glow absolute left-1/2 top-[46%] -translate-x-1/2 -translate-y-1/2 w-[52vmin] h-[52vmin] rounded-full border border-gold/20" />

      <div className="relative min-h-[130vh] flex flex-col justify-between px-5 md:px-10 pt-28 pb-10">
        <div className="flex justify-between eyebrow opacity-60">
          <span>08 — Return</span>
          <span className="hidden md:block">Blanco · the one that started it</span>
          <span>40% alc / vol</span>
        </div>

        {/* space left for the fixed 3D bottle centre */}
        <div className="flex-1 min-h-[46vh]" />

        <div className="text-center">
          <RevealLines
            className="headline-massive"
            lines={[
              <span key="a" style={{ fontSize: "clamp(2.8rem, 10vw, 9rem)" }}>Discover</span>,
              <span key="b" className="italic font-normal" style={{ fontSize: "clamp(2.8rem, 10vw, 9rem)" }}>
                Aguavida.
              </span>,
            ]}
          />
          <RevealFade className="mt-8 flex flex-col md:flex-row items-center justify-center gap-4">
            <a
              href="#collection"
              onClick={(e) => { e.preventDefault(); document.querySelector("#collection")?.scrollIntoView({ behavior: "smooth" }); }}
              className="eyebrow !text-[0.7rem] bg-ivory text-coal px-10 py-4 hover:bg-gold hover:text-coal transition-colors duration-500"
            >
              Explore the collection
            </a>
            <a
              href="mailto:hola@aguavida.mx"
              className="eyebrow !text-[0.7rem] border border-ivory/30 px-10 py-4 hover:bg-ivory hover:text-coal transition-colors duration-500"
            >
              Contact the casa
            </a>
          </RevealFade>
          <p className="mt-6 text-xs opacity-50 tracking-wide">Please enjoy responsibly · 18+ · Hecho en México</p>
        </div>

        <footer className="mt-16 border-t border-ivory/15 pt-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between eyebrow !text-[0.6rem] opacity-60">
          <span className="font-display text-base normal-case tracking-normal italic opacity-100">Aguavida — Casa Tequilera</span>
          <span>Jalisco, México · MMXXVI</span>
          <span className="flex gap-6">
            <a href="#collection" className="nav-link">Collection</a>
            <a href="#origin" className="nav-link">Story</a>
            <a href="#making" className="nav-link">Craft</a>
          </span>
        </footer>
      </div>
    </section>
  );
}
