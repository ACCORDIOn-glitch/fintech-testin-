import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import ProjectVisual from "@/components/work/ProjectVisual";

export default function WorkIndex() {
  return (
    <>
      <section aria-labelledby="work-index-heading" className="pb-16 pt-28 md:pt-36">
        <Container>
          <Reveal>
            <SectionLabel index="01">Work</SectionLabel>
          </Reveal>
          <Reveal delay={0.05}>
            <h1
              id="work-index-heading"
              className="font-display display-tight mt-5 max-w-4xl text-4xl font-bold uppercase sm:text-6xl"
            >
              Selected systems &amp; case studies.
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-2xl leading-relaxed text-muted">
              Four engagements, four different lead problems. Each one breaks down the problem,
              the architecture, and what changed — without invented numbers.
            </p>
          </Reveal>
        </Container>
      </section>

      <section aria-label="Project list" className="pb-24 md:pb-32">
        <Container>
          <ol className="space-y-16 md:space-y-24">
            {PROJECTS.map((p, i) => (
              <li key={p.slug}>
                <article aria-labelledby={`work-${p.slug}`}>
                  <Reveal amount={0.2}>
                    <Link
                      href={`/work/${p.slug}`}
                      className="group grid gap-6 lg:grid-cols-12 lg:items-center"
                      aria-label={`View case study: ${p.title}`}
                    >
                      <div className="lg:col-span-8">
                        <ProjectVisual src={p.image} alt={p.imageAlt} ratio={p.ratio} />
                      </div>
                      <div className="lg:col-span-4">
                        <p className="label text-faint">
                          <span className="text-accent">{p.number}</span> · {p.industry}
                        </p>
                        <h2
                          id={`work-${p.slug}`}
                          className="font-display mt-3 text-2xl font-bold uppercase tracking-tight text-ink transition-colors group-hover:text-accent sm:text-3xl"
                        >
                          {p.title}
                        </h2>
                        <p className="mt-3 leading-relaxed text-muted">{p.statement}</p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-faint">
                          {p.tools.join(" · ")}
                        </p>
                        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent">
                          View case study
                          <ArrowRight
                            size={16}
                            aria-hidden="true"
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                  {i < PROJECTS.length - 1 && <hr className="mt-16 border-line md:mt-24" />}
                </article>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    </>
  );
}
