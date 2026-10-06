"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { TESTIMONIALS } from "@/data/profile";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";

/**
 * Restrained testimonial showcase — one large quote at a time.
 * Clearly labeled as illustrative until verified client quotes exist.
 */
export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const t = TESTIMONIALS[index];

  return (
    <section aria-labelledby="proof-heading" className="relative overflow-hidden border-t border-line bg-surface py-24 md:py-32">
      <div className="glass-orb glass-orb-orange right-[-8%] top-[-20%] h-72 w-72" aria-hidden="true" />
      <Container className="relative">
        <Reveal>
          <SectionLabel index="10">Social proof</SectionLabel>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 id="proof-heading" className="sr-only">
            What clients say
          </h2>
        </Reveal>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <Reveal delay={0.08}>
              <div className="glass p-6 sm:p-10">
              <blockquote key={index}>
                <p className="font-display text-2xl font-medium leading-snug text-ink sm:text-4xl">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="mt-6 flex flex-wrap items-center gap-3">
                  <cite className="text-sm font-semibold uppercase tracking-[0.14em] text-muted not-italic">
                    — {t.attribution}
                  </cite>
                  {t.illustrative && (
                    <span className="border border-line px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">
                      Illustrative example
                    </span>
                  )}
                </footer>
              </blockquote>
              </div>
            </Reveal>
          </div>
          <div className="flex items-start gap-3 lg:col-span-3 lg:justify-end">
            <button
              type="button"
              onClick={() => setIndex((index - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
              aria-label="Previous testimonial"
              className="flex h-12 w-12 items-center justify-center border border-line text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((index + 1) % TESTIMONIALS.length)}
              aria-label="Next testimonial"
              className="flex h-12 w-12 items-center justify-center border border-line text-muted transition-colors hover:border-accent hover:text-accent"
            >
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <p className="label self-center text-faint" aria-live="polite">
              {index + 1} / {TESTIMONIALS.length}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
