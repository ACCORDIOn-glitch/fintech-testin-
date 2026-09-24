"use client";

import { useState } from "react";
import { SKILLS } from "@/data/profile";
import { cn } from "@/lib/utils";

/**
 * Interactive skill constellation. Center node: AUTOMATION.
 * Selecting (hover, focus, tap) a skill reveals its description.
 * All descriptions also exist in the DOM order for screen readers
 * via the list below on small screens — here as toggle buttons.
 */
export default function SkillConstellation() {
  const [selected, setSelected] = useState<string>(SKILLS[0].name);
  const active = SKILLS.find((s) => s.name === selected) ?? SKILLS[0];

  // Radial positions for desktop orbit
  const positions = [
    "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2",
    "right-[6%] top-[18%]",
    "right-0 top-1/2 translate-x-1/4 -translate-y-1/2",
    "right-[6%] bottom-[10%]",
    "left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2",
    "left-[6%] bottom-[10%]",
    "left-0 top-1/2 -translate-x-1/4 -translate-y-1/2",
    "left-[6%] top-[18%]",
    "left-[30%] top-[8%]",
    "right-[30%] bottom-[4%]",
  ];

  return (
    <div>
      {/* Desktop orbit */}
      <div className="relative mx-auto hidden w-full max-w-3xl md:block" style={{ height: "26rem" }}>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className="font-display flex h-36 w-36 items-center justify-center rounded-full border border-accent bg-surface text-center text-sm font-bold uppercase tracking-widest text-accent">
            Automation
          </span>
        </div>
        <div className="absolute inset-8 rounded-full border border-line" aria-hidden="true" />
        {SKILLS.map((s, i) => (
          <button
            key={s.name}
            type="button"
            onMouseEnter={() => setSelected(s.name)}
            onFocus={() => setSelected(s.name)}
            onClick={() => setSelected(s.name)}
            aria-pressed={selected === s.name}
            className={cn(
              "absolute border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors",
              positions[i % positions.length],
              selected === s.name
                ? "border-accent bg-accent text-void"
                : "border-line bg-void text-muted hover:border-muted hover:text-ink"
            )}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Mobile / touch + keyboard list */}
      <ul className="grid grid-cols-2 gap-2 md:hidden">
        {SKILLS.map((s) => (
          <li key={s.name}>
            <button
              type="button"
              onClick={() => setSelected(s.name)}
              aria-pressed={selected === s.name}
              className={cn(
                "w-full border px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] transition-colors",
                selected === s.name
                  ? "border-accent bg-accent text-void"
                  : "border-line text-muted"
              )}
            >
              {s.name}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 border border-line bg-surface p-6" aria-live="polite">
        <p className="label text-accent">{active.name}</p>
        <p className="mt-2 leading-relaxed text-muted">{active.description}</p>
      </div>
    </div>
  );
}
