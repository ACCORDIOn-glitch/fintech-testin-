"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { CAPABILITIES } from "@/data/profile";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

/**
 * Interactive editorial capability list. Hover/focus expands the row:
 * number grows, description + tools reveal. Fully keyboard accessible —
 * focus triggers the same expansion as hover.
 */
export default function Capabilities() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="capabilities" aria-labelledby="cap-heading" className="scroll-mt-20 border-t border-line py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionLabel index="03">What I build</SectionLabel>
        </Reveal>
        <Reveal delay={0.05}>
          <h2
            id="cap-heading"
            className="font-display display-tight mt-5 max-w-3xl text-3xl font-bold uppercase sm:text-5xl"
          >
            Capabilities that cover the whole journey.
          </h2>
        </Reveal>

        <div className="glass mt-12 px-4 py-2 sm:px-6">
        <ul className="border-t border-line/0">
          {CAPABILITIES.map((c, i) => {
            const isOpen = open === i;
            return (
              <li key={c.number} className="border-b border-line">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  onMouseEnter={() => setOpen(i)}
                  onFocus={() => setOpen(i)}
                  className="grid w-full grid-cols-[auto_1fr_auto] items-baseline gap-4 px-1 py-6 text-left sm:gap-8 md:py-7"
                >
                  <span
                    className={cn(
                      "font-display font-bold tracking-tight transition-all duration-300",
                      isOpen ? "text-3xl text-accent sm:text-4xl" : "text-lg text-faint sm:text-xl"
                    )}
                    aria-hidden="true"
                  >
                    {c.number}
                  </span>
                  <span>
                    <span
                      className={cn(
                        "font-display block font-bold uppercase tracking-tight transition-colors",
                        isOpen ? "text-xl text-ink sm:text-2xl" : "text-lg text-muted sm:text-xl"
                      )}
                    >
                      {c.title}
                    </span>
                    <span
                      className={cn(
                        "grid transition-all duration-300",
                        isOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="block max-w-xl leading-relaxed text-muted">
                          {c.description}
                        </span>
                        <span className="mt-3 flex flex-wrap gap-2">
                          {c.tools.map((t) => (
                            <span
                              key={t}
                              className="border border-line px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint"
                            >
                              {t}
                            </span>
                          ))}
                        </span>
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    size={20}
                    aria-hidden="true"
                    className={cn(
                      "self-center transition-all duration-300",
                      isOpen ? "text-accent" : "text-faint"
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ul>
        </div>
      </Container>
    </section>
  );
}
