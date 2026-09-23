"use client";

import { useEffect, useRef } from "react";
import { gsap } from "./SmoothScroll";

/**
 * ImageReveal — clip-path curtain + inner parallax.
 * `label` marks the asset slot so future art direction can swap it 1:1.
 */
export default function ImageReveal({
  label,
  className = "",
  ratio = "aspect-[4/5]",
  tone = "bg-sand",
  children,
}: {
  label: string;
  className?: string;
  ratio?: string;
  tone?: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current!.querySelector(".reveal-curtain"),
        { scaleY: 1 },
        {
          scaleY: 0,
          transformOrigin: "top",
          duration: 1.4,
          ease: "power4.inOut",
          scrollTrigger: { trigger: ref.current, start: "top 82%" },
        }
      );
      gsap.fromTo(
        ref.current!.querySelector(".reveal-inner"),
        { yPercent: -8, scale: 1.12 },
        {
          yPercent: 8,
          scale: 1.12,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={`placeholder-frame ${ratio} ${tone} ${className}`}>
      <div className="reveal-inner absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
        {/* abstract landscape motif — neutral, replaceable */}
        <svg width="120" height="60" viewBox="0 0 120 60" fill="none" className="opacity-30">
          <path d="M0 48 Q 30 10 60 34 T 120 24 L120 60 L0 60 Z" stroke="currentColor" strokeWidth="1" />
          <circle cx="88" cy="14" r="9" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="52" x2="120" y2="52" stroke="currentColor" strokeWidth="1" />
        </svg>
        {children}
        <span className="asset-tag">{label}</span>
      </div>
      <div className="reveal-curtain absolute inset-0 bg-ink z-10" />
    </div>
  );
}
