"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../SmoothScroll";

/**
 * SECTION 02 — THE BOTTLE.
 * Pinned full-screen product moment. Copy phases 0/25/50/75/100
 * while the global 3D bottle rotates front → 3/4 → side/back.
 */
const PHASES = [
  { at: "Front", copy: "Facing front. Flint glass, hand-set label." },
  { at: "Quarter", copy: "It begins to turn. Light moves through the liquid." },
  { at: "Three-quarter", copy: "Three-quarter view — shoulder, capsule, weight." },
  { at: "Profile", copy: "Side and back. Numbered by hand at the hacienda." },
];

export default function BottleMoment() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: "+=320%",
          pin: true,
          scrub: 0.8,
        },
      });
      // typography moves independently of the bottle
      tl.fromTo(".bm-head", { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1 }, 0);
      PHASES.forEach((_, i) => {
        tl.fromTo(
          `.bm-phase-${i}`,
          { opacity: 0.12, x: 24 },
          { opacity: 1, x: 0, duration: 0.8 },
          i * 1
        );
        if (i > 0) tl.to(`.bm-phase-${i - 1}`, { opacity: 0.12, x: -16, duration: 0.6 }, i * 1);
      });
      tl.to(".bm-head", { yPercent: -40, opacity: 0, duration: 1 }, 3.4);
      tl.fromTo(".bm-out", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8 }, 3.6);
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative h-screen bg-[#E7DCC2] text-ink overflow-hidden">
      <div className="absolute inset-0 flex flex-col justify-between px-5 md:px-10 py-24 pointer-events-none">
        <div className="bm-head">
          <p className="eyebrow opacity-60">02 — The bottle</p>
          <h2 className="headline-massive mt-3" style={{ fontSize: "clamp(2.6rem, 8vw, 7.5rem)" }}>
            Hold it <span className="italic font-normal">in light.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-[1fr_320px] gap-8 items-end">
          {/* phase rail — left on desktop, bottom on mobile */}
          <div className="flex md:flex-col gap-5 overflow-x-auto no-scrollbar">
            {PHASES.map((p, i) => (
              <div key={p.at} className={`bm-phase-${i} min-w-[220px] md:min-w-0 border-l border-ink/25 pl-4`}>
                <p className="eyebrow !text-[0.6rem] opacity-60">
                  {String(i * 25).padStart(2, "0")}% — {p.at}
                </p>
                <p className="mt-2 text-sm leading-relaxed max-w-[260px]">{p.copy}</p>
              </div>
            ))}
          </div>
          <div className="bm-out opacity-0">
            <p className="font-display italic text-2xl leading-snug">
              “You are controlling a physical object — not watching a spin.”
            </p>
            <p className="eyebrow mt-4 opacity-60">Scroll continues the turn</p>
          </div>
        </div>
      </div>

      {/* centre left free for the fixed 3D bottle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <p className="eyebrow !text-[0.58rem] opacity-0">spacer</p>
      </div>
    </section>
  );
}
