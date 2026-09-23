"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../SmoothScroll";

/** SECTION 07 — BRAND STATEMENT. Almost no UI. Type dominates. */
export default function Statement() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".st-char",
        { yPercent: 110 },
        {
          yPercent: 0,
          stagger: 0.02,
          duration: 1,
          ease: "power4.out",
          scrollTrigger: { trigger: ref.current, start: "top 75%" },
        }
      );
      gsap.to(ref.current, {
        backgroundColor: "#0B0A08",
        color: "#F2ECE0",
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top 60%", end: "bottom 60%", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const line1 = "Made for";
  const line2 = "the moments";
  const line3 = "that matter.";

  const chars = (s: string, italic = false) =>
    s.split("").map((c, i) => (
      <span key={i} className="inline-block overflow-hidden align-baseline">
        <span className={`st-char inline-block ${italic ? "italic font-normal" : ""}`}>
          {c === " " ? "\u00A0" : c}
        </span>
      </span>
    ));

  return (
    <section ref={ref} data-nav="dark" className="relative bg-ivory text-ink min-h-[110vh] flex flex-col justify-between px-5 md:px-10 py-28">
      <p className="eyebrow opacity-50">07 — Statement</p>
      <h2 className="headline-massive" style={{ fontSize: "clamp(3rem, 12.5vw, 12rem)" }}>
        <span className="block">{chars(line1)}</span>
        <span className="block">{chars(line2, true)}</span>
        <span className="block">{chars(line3)}</span>
      </h2>
      <div className="flex justify-between items-end">
        <span className="rule w-24 md:w-48" />
        <p className="eyebrow opacity-50">Poured neat · shared slowly</p>
      </div>
    </section>
  );
}
