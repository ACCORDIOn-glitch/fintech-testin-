"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../SmoothScroll";
import { MAKING_STAGES } from "../../lib/variants";

/**
 * SECTION 05 — THE MAKING.
 * One continuous pinned timeline: current stage prominent, previous recedes,
 * environment colour shifts per stage. Interactive documentary, not cards.
 */
const STAGE_TONES = ["#0B0A08", "#1E2A22", "#33473A", "#5C3A22", "#8A5A2B", "#14120D"];

export default function Making() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const stages = gsap.utils.toArray<HTMLElement>(".making-stage");
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: () => `+=${stages.length * 90}%`,
          pin: true,
          scrub: 0.8,
        },
      });

      stages.forEach((st, i) => {
        tl.fromTo(
          st,
          { opacity: 0.08, y: 80, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 1, ease: "power2.out" },
          i * 1
        );
        if (i > 0) {
          tl.to(stages[i - 1], { opacity: 0.08, y: -80, scale: 0.97, duration: 0.8 }, i * 1);
        }
        tl.to(ref.current, { backgroundColor: STAGE_TONES[i], duration: 1 }, i * 1);
        tl.fromTo(
          `.making-progress`,
          { scaleX: i / stages.length },
          { scaleX: (i + 1) / stages.length, duration: 1, ease: "none" },
          i * 1
        );
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="making" data-nav="dark" className="relative h-screen bg-coal text-ivory overflow-hidden">
      <div className="h-full flex flex-col justify-between px-5 md:px-10 py-24">
        <div className="flex items-center justify-between eyebrow opacity-60">
          <span>05 — The making</span>
          <span className="hidden md:block">Agave → Bottle · six movements</span>
          <span>Scroll to distil</span>
        </div>

        <div className="relative flex-1 flex items-center">
          {MAKING_STAGES.map((s, i) => (
            <div
              key={s.n}
              className="making-stage absolute inset-0 grid md:grid-cols-[120px_1fr_1fr] gap-6 items-center"
              style={{ zIndex: MAKING_STAGES.length - i }}
            >
              <p className="font-display font-light leading-none opacity-40" style={{ fontSize: "clamp(4rem, 10vw, 9rem)" }}>
                {s.n}
              </p>
              <div>
                <p className="eyebrow opacity-60">{s.sub}</p>
                <h3 className="headline-massive mt-2" style={{ fontSize: "clamp(2.8rem, 8vw, 7rem)" }}>
                  {s.title}
                </h3>
                <p className="mt-4 max-w-md text-sm md:text-base leading-relaxed opacity-75">{s.copy}</p>
              </div>
              <div className="hidden md:block">
                <div className="placeholder-frame aspect-[4/3] bg-white/5">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="asset-tag">{s.asset}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="flex justify-between eyebrow !text-[0.6rem] opacity-50 mb-3">
            <span>Agave</span>
            <span>Harvest</span>
            <span>Cook</span>
            <span>Distil</span>
            <span>Rest</span>
            <span>Bottle</span>
          </div>
          <div className="h-px bg-ivory/20 relative">
            <div className="making-progress absolute inset-0 bg-gold origin-left scale-x-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
