"use client";

import { useEffect, useRef, useState } from "react";

/**
 * LoadingScreen — cinematic curtain.
 * Keeps it minimal: counter, wordmark, then a two-panel wipe.
 */
export default function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let v = 0;
    const id = setInterval(() => {
      v += Math.floor(Math.random() * 14) + 5;
      if (v >= 100) {
        v = 100;
        clearInterval(id);
        setTimeout(() => setLeaving(true), 350);
        setTimeout(() => onDone(), 1150);
      }
      setCount(v);
    }, 110);
    return () => clearInterval(id);
  }, [onDone]);

  return (
    <div
      ref={root}
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-coal text-ivory px-6 py-6 md:px-12 md:py-8 transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        leaving ? "-translate-y-full" : "translate-y-0"
      }`}
      aria-hidden
    >
      <div className="flex items-start justify-between">
        <p className="eyebrow opacity-70">Aguavida — Casa Tequilera</p>
        <p className="eyebrow opacity-70">Jalisco, MX</p>
      </div>

      <div className="flex items-end justify-between">
        <h1
          className="font-display font-light uppercase leading-[0.85] tracking-[-0.02em]"
          style={{ fontSize: "clamp(3rem, 10vw, 9rem)" }}
        >
          Agua
          <span className="italic font-normal">vida</span>
        </h1>
        <p
          className="font-display font-light tabular-nums leading-none"
          style={{ fontSize: "clamp(3rem, 8vw, 7rem)" }}
        >
          {count}
        </p>
      </div>

      <div className="absolute bottom-0 left-0 h-[2px] bg-gold transition-all" style={{ width: `${count}%` }} />
    </div>
  );
}
