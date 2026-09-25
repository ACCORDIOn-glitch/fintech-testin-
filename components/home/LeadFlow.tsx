"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

type Stage = {
  id: string;
  label: string;
  meta: [string, string][];
};

const STAGES: Stage[] = [
  {
    id: "new",
    label: "New lead",
    meta: [
      ["Source", "Website"],
      ["Status", "Received"],
    ],
  },
  {
    id: "captured",
    label: "Captured",
    meta: [
      ["Record", "Created"],
      ["Owner", "Assigned"],
    ],
  },
  {
    id: "qualified",
    label: "Qualified",
    meta: [
      ["Intent", "High"],
      ["Service", "Automation"],
    ],
  },
  {
    id: "nurtured",
    label: "Nurtured",
    meta: [
      ["Touch", "SMS + Email"],
      ["Replies", "Handled"],
    ],
  },
  {
    id: "booked",
    label: "Booked",
    meta: [
      ["Appointment", "Booked"],
      ["Pipeline", "Updated"],
    ],
  },
];

/**
 * Live automation visual: stages activate sequentially in a loop,
 * each revealing small workflow metadata. Pure CSS fallback when
 * reduced motion is requested (all stages shown statically).
 */
export default function LeadFlow() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setActive((a) => (a + 1) % (STAGES.length + 1)), 1600);
    return () => clearInterval(id);
  }, [reduce]);

  const visible = reduce ? STAGES.length : active;

  return (
    <div
      className="frame-ticks border border-line bg-surface"
      role="img"
      aria-label="Automation workflow visualization: new lead, captured, qualified, nurtured, booked"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <p className="label text-faint">Lead pipeline · Live</p>
        <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-accent"
            style={reduce ? undefined : { animation: "pulse-node 2.2s ease-in-out infinite" }}
            aria-hidden="true"
          />
          Auto
        </p>
      </div>

      <ol className="divide-y divide-line">
        {STAGES.map((s, i) => {
          const on = i < visible;
          const current = !reduce && i === visible - 1 && visible <= STAGES.length;
          return (
            <li key={s.id} className="flex items-center gap-4 px-4 py-3">
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 shrink-0 items-center justify-center border text-[11px] font-bold transition-colors duration-500 ${
                  on ? "border-accent bg-accent text-void" : "border-line text-faint"
                }`}
              >
                {on ? "✓" : `0${i + 1}`}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={`font-display text-sm font-bold uppercase tracking-wide transition-colors duration-500 ${
                    on ? "text-ink" : "text-faint"
                  }`}
                >
                  {s.label}
                </p>
                <motion.div
                  initial={false}
                  animate={on ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <dl className="flex flex-wrap gap-x-5 gap-y-1 pt-1.5">
                    {s.meta.map(([k, v]) => (
                      <span key={k} className="flex gap-1.5 text-[11px] uppercase tracking-[0.14em]">
                        <dt className="text-faint">{k}:</dt>
                        <dd className="font-semibold text-muted">{v}</dd>
                      </span>
                    ))}
                  </dl>
                </motion.div>
              </div>
              {current && (
                <span className="label hidden text-accent sm:block" aria-hidden="true">
                  Working
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className="border-t border-line px-4 py-2.5" aria-hidden="true">
        <div className="h-1 w-full bg-line">
          <motion.div
            className="h-full bg-accent"
            initial={false}
            animate={{ width: `${(Math.min(visible, STAGES.length) / STAGES.length) * 100}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
