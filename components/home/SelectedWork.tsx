import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import ProjectVisual from "@/components/work/ProjectVisual";
import { cn } from "@/lib/utils";

/**
 * Editorial project showcase — alternating compositions, never identical cards.
 * Odd rows: visual left / content right. Even rows: content left / visual right.
 */
export default function SelectedWork() {
  return (
    <section aria-labelledby="work-heading" className="py-24 md:py-32">
      <Container>
        <Reveal>
          <SectionLabel index="06">Selected work</SectionLabel>
        </Reveal>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
          <Reveal delay={0.05}>
            <h2
              id="work-heading"
              className="font-display display-tight max-w-2xl text-3xl font-bold uppercase sm:text-5xl"
            >
              Systems, not screenshots.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/work"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-accent"
            >
              All projects
              <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 space-y-20 md:space-y-28">
          {PROJECTS.map((p, i) => {
            const flip = i % 2 === 1;
            return (
              <article key={p.slug} aria-labelledby={`project-${p.slug}`}>
                <div
                  className={cn(
                    "grid items-start gap-8 lg:grid-cols-12",
                  )}
                >
                  <Reveal
                    className={cn("lg:col-span-7", flip && "lg:order-2")}
                    amount={0.2}
                  >
                    <Link
                      href={`/work/${p.slug}`}
                      aria-label={`View case study: ${p.title}`}
                      className="block"
                    >
                      <ProjectVisual src={p.image} alt={p.imageAlt} ratio={p.ratio} />
                    </Link>
                  </Reveal>
                  <div className={cn("lg:col-span-5", flip && "lg:order-1")}>
                    <Reveal delay={0.08}>
                      <p className="label text-faint">
                        <span className="text-accent">{p.number}</span>
                        <span aria-hidden="true"> · </span>
                        {p.industry}
                      </p>
                      <h3
                        id={`project-${p.slug}`}
                        className="font-display mt-3 text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl"
                      >
                        <Link href={`/work/${p.slug}`} className="transition-colors hover:text-accent">
                          {p.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm font-medium uppercase tracking-[0.14em] text-faint">
                        {p.role}
                      </p>
                      <p className="mt-4 leading-relaxed text-muted">{p.statement}</p>
                      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tools used">
                        {p.tools.map((t) => (
                          <li
                            key={t}
                            className="border border-line px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                      <div className="glass glass-accent glass-callout mt-5 pl-4 pr-4 py-3">
                        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-faint">
                          Outcome
                        </p>
                        <p className="mt-1 text-[15px] leading-relaxed text-ink">{p.outcome}</p>
                      </div>
                      <Link
                        href={`/work/${p.slug}`}
                        className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent"
                      >
                        View case study
                        <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Reveal>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
