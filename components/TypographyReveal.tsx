"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "./SmoothScroll";

/** Editorial masked-line headline reveal, driven by scroll enter. */
export function RevealLines({
  lines,
  className = "",
  delay = 0,
  as: Tag = "h2",
}: {
  lines: React.ReactNode[];
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "div";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current!.querySelectorAll(".mask-line > span"),
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1.4,
          stagger: 0.12,
          delay,
          ease: "power4.out",
          scrollTrigger: { trigger: ref.current, start: "top 85%" },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [delay]);

  const T = Tag as "div";
  return (
    <T ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="mask-line">
          <span>{l}</span>
        </span>
      ))}
    </T>
  );
}

/** Fade-rise for small copy blocks. */
export function RevealFade({
  children,
  className = "",
  y = 36,
}: {
  children: React.ReactNode;
  className?: string;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: ref.current, start: "top 88%" },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [y]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export { ScrollTrigger };
