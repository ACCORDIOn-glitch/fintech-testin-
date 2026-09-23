"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { gsap, ScrollTrigger } from "../SmoothScroll";

const BottleCanvas = dynamic(() => import("./BottleCanvas"), {
  ssr: false,
  loading: () => <div className="w-full h-full" />,
});

/**
 * FixedBottleStage — the single cinematic protagonist.
 * One fixed WebGL context for the whole journey (perf: 1 canvas, not 8).
 * Scroll progress drives rotation/scale/travel with inertia inside Bottle3D.
 * Opacity choreography: present in Opening/Bottle/Variants-edge, recedes for
 * Origin/Making/Collection/Statement, returns for the Finale.
 */
export default function FixedBottleStage({ started }: { started: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // master scroll → rotation progress 0..1 (opening through finale)
      ScrollTrigger.create({
        trigger: document.body,
        start: 0,
        end: "max",
        scrub: 0.6,
        onUpdate: (self) => {
          progress.current = self.progress;
        },
      });

      // visibility choreography across the journey
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#journey",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
        },
      });
      // 0 opening+bottle: centre, large
      tl.to(inner.current, { opacity: 1, scale: 1, xPercent: 0, duration: 2 }, 0);
      // variants edge: drift right to make room for editorial type
      tl.to(inner.current, { xPercent: 18, scale: 0.94, duration: 1.5 }, 2);
      // origin/making: recede completely (world takes over)
      tl.to(wrap.current, { opacity: 0, duration: 1 }, 3.6);
      tl.to(inner.current, { scale: 0.8, yPercent: 8, duration: 1 }, 3.6);
      // finale: return, larger, centred
      tl.to(wrap.current, { opacity: 1, duration: 1.2 }, 6.4);
      tl.to(inner.current, { opacity: 1, scale: 1.12, xPercent: 0, yPercent: 0, duration: 1.6 }, 6.4);
    });
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrap}
      className={`fixed inset-0 z-[5] pointer-events-none ${
        started ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden
    >
      <div ref={inner} className="absolute inset-0">
        <BottleCanvas
          progress={progress}
          spin={Math.PI * 3.2}
          preset="daylight"
          glassColor="#EDE6D3"
          liquidColor="#D9B96A"
          accentColor="#33473A"
        />
      </div>
      {/* placeholder badge — remove when GLB ships */}
      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 eyebrow !text-[0.58rem] text-ink/60 border border-ink/20 bg-ivory/70 backdrop-blur px-4 py-2">
        3D bottle placeholder — swap via &lt;Bottle3D modelUrl="…glb" /&gt;
      </p>
    </div>
  );
}
