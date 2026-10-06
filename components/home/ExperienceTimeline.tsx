import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EXPERIENCE } from "@/data/profile";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";

export default function ExperienceTimeline() {
  return (
    <section aria-labelledby="exp-heading" className="border-t border-line py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionLabel index="09">Experience</SectionLabel>
        </Reveal>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
          <Reveal delay={0.05}>
            <h2
              id="exp-heading"
              className="font-display display-tight max-w-2xl text-3xl font-bold uppercase sm:text-5xl"
            >
              From support desks to automation systems.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/about#experience"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-accent"
            >
              Full background
              <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="glass mt-12 px-4 py-2 sm:px-6">
        <ol>
          {EXPERIENCE.map((e, i) => (
            <li key={e.period}>
              <Reveal delay={Math.min(i * 0.05, 0.2)}>
                <div className="grid gap-2 border-t border-line py-7 sm:grid-cols-12 sm:gap-6">
                  <p className="label text-accent sm:col-span-3">{e.period}</p>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight text-ink sm:col-span-5 sm:text-2xl">
                    {e.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted sm:col-span-4">{e.detail}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        </div>
      </Container>
    </section>
  );
}
