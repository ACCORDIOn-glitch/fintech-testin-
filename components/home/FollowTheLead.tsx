"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";

type LeadStage = {
  number: string;
  title: string;
  text: string;
  record: { label: string; value: string; highlight?: boolean }[];
};

const STAGES: LeadStage[] = [
  {
    number: "01",
    title: "New lead",
    text: "Website inquiry received. Name, contact and interest land in one place instead of an inbox.",
    record: [
      { label: "Source", value: "Website form" },
      { label: "Status", value: "Received", highlight: true },
    ],
  },
  {
    number: "02",
    title: "Captured",
    text: "A CRM record is created instantly. The lead is assigned, tagged and timestamped — nothing to copy over.",
    record: [
      { label: "Record", value: "Created" },
      { label: "Owner", value: "Auto-assigned" },
    ],
  },
  {
    number: "03",
    title: "Qualified",
    text: "Automated conversation asks the questions that matter — budget, need, timeline — and scores the answers.",
    record: [
      { label: "Budget", value: "$5k – $10k" },
      { label: "Service", value: "Automation" },
      { label: "Intent", value: "High", highlight: true },
    ],
  },
  {
    number: "04",
    title: "Nurtured",
    text: "Follow-up runs on its own across SMS and email. Replies are handled; silence triggers the next touch.",
    record: [
      { label: "Sequence", value: "SMS + Email" },
      { label: "Touch", value: "3 of 7" },
    ],
  },
  {
    number: "05",
    title: "Booked",
    text: "The qualified lead books straight into the calendar. Reminders go out; no-shows drop.",
    record: [
      { label: "Event", value: "Discovery call" },
      { label: "When", value: "Tomorrow · 10:00 AM", highlight: true },
    ],
  },
  {
    number: "06",
    title: "Opportunity",
    text: "The pipeline updates itself. The business sees a qualified opportunity with full history attached.",
    record: [
      { label: "Stage", value: "Opportunity", highlight: true },
      { label: "History", value: "Complete" },
    ],
  },
];

/**
 * FOLLOW THE LEAD — signature scroll interaction.
 * A sticky lead-record panel transforms as each lifecycle stage
 * scrolls into view. Content is fully present in the DOM; animation
 * only changes emphasis. Reduced motion: static stacked layout.
 */
export default function FollowTheLead() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.6", "end 0.55"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (reduce) return;
    setActive(Math.min(STAGES.length - 1, Math.max(0, Math.floor(v * STAGES.length))));
  });

  const stage = STAGES[active];

  return (
    <section ref={sectionRef} aria-labelledby="follow-heading" className="py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionLabel index="02">Follow the lead</SectionLabel>
        </Reveal>
        <Reveal delay={0.08}>
          <h2
            id="follow-heading"
            className="font-display display-tight mt-5 max-w-3xl text-3xl font-bold uppercase sm:text-5xl"
          >
            One inquiry. Six stages. Zero manual chasing.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Sticky lead record — transforms per stage */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="frame-ticks border border-line bg-surface" aria-live="polite">
                <div className="flex items-center justify-between border-b border-line px-5 py-3">
                  <p className="label text-faint">Lead record</p>
                  <p className="label text-accent">
                    {stage.number} / 06
                  </p>
                </div>
                <div className="min-h-56 px-5 py-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={reduce ? "static" : stage.number}
                      initial={reduce ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -12 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="font-display text-2xl font-bold uppercase tracking-tight text-ink">
                        {stage.title}
                      </p>
                      <dl className="mt-4 space-y-2.5">
                        {stage.record.map((r) => (
                          <div
                            key={r.label}
                            className="flex items-center justify-between border-b border-line/60 pb-2.5 text-sm"
                          >
                            <dt className="uppercase tracking-[0.14em] text-faint text-[11px]">
                              {r.label}
                            </dt>
                            <dd
                              className={`font-semibold ${r.highlight ? "text-accent" : "text-ink"}`}
                            >
                              {r.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="flex gap-1 border-t border-line p-4" aria-hidden="true">
                  {STAGES.map((s, i) => (
                    <span
                      key={s.number}
                      className={`h-1 flex-1 transition-colors duration-300 ${
                        i <= active ? "bg-accent" : "bg-line"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Scrolling stages */}
          <ol className="lg:col-span-7">
            {STAGES.map((s, i) => (
              <li
                key={s.number}
                className={`border-t border-line py-10 transition-opacity duration-500 md:py-14 ${
                  reduce || i === active ? "opacity-100" : "opacity-35"
                }`}
              >
                <div className="flex items-baseline gap-5">
                  <span
                    className={`font-display text-sm font-bold tracking-widest ${
                      i === active ? "text-accent" : "text-faint"
                    }`}
                    aria-hidden="true"
                  >
                    {s.number}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl">
                      {s.title}
                    </h3>
                    <p className="mt-3 max-w-lg leading-relaxed text-muted">{s.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
