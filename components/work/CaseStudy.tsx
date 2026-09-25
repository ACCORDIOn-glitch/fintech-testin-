import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import { getAdjacentProjects } from "@/data/projects";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import ProjectVisual from "@/components/work/ProjectVisual";
import WorkflowDiagram from "@/components/work/WorkflowDiagram";

function Block({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-4 border-t border-line py-10 md:grid-cols-12 md:py-12">
      <p className="label text-accent md:col-span-3">{index}</p>
      <div className="md:col-span-9">
        <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl">
          {title}
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 leading-relaxed text-muted">{children}</div>
      </div>
    </div>
  );
}

export default function CaseStudy({ project }: { project: Project }) {
  const { prev, next } = getAdjacentProjects(project.slug);

  return (
    <>
      {/* Hero */}
      <section aria-labelledby="case-title" className="pb-14 pt-28 md:pt-36">
        <Container>
          <Reveal>
            <SectionLabel index={`Project ${project.number}`}>
              {project.industry}
            </SectionLabel>
          </Reveal>
          <Reveal delay={0.05}>
            <h1
              id="case-title"
              className="font-display display-tight mt-5 max-w-5xl text-4xl font-bold uppercase sm:text-6xl"
            >
              {project.title}
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              {project.statement}
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <dl className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
              <div className="bg-void p-5">
                <dt className="label text-faint">Role</dt>
                <dd className="mt-2 font-semibold text-ink">{project.role}</dd>
              </div>
              <div className="bg-void p-5">
                <dt className="label text-faint">Industry</dt>
                <dd className="mt-2 font-semibold text-ink">{project.industry}</dd>
              </div>
              <div className="bg-void p-5">
                <dt className="label text-faint">Tools</dt>
                <dd className="mt-2 font-semibold text-ink">{project.tools.join(" · ")}</dd>
              </div>
            </dl>
          </Reveal>
          <Reveal delay={0.15} amount={0.2}>
            <ProjectVisual src={project.image} alt={project.imageAlt} ratio={project.ratio} className="mt-10" eager />
          </Reveal>
        </Container>
      </section>

      {/* Body */}
      <section aria-label="Case study detail" className="pb-8">
        <Container>
          <Reveal>
            <Block index="01" title="The problem">
              <p>{project.problem}</p>
            </Block>
          </Reveal>
          <Reveal>
            <Block index="02" title="The objective">
              <p>{project.objective}</p>
            </Block>
          </Reveal>
          <Reveal>
            <Block index="03" title="The approach">
              <ul className="list-none space-y-3">
                {project.approach.map((a) => (
                  <li key={a} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </Block>
          </Reveal>
          <Reveal>
            <div className="grid gap-4 border-t border-line py-10 md:grid-cols-12 md:py-12">
              <p className="label text-accent md:col-span-3">04</p>
              <div className="md:col-span-9">
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl">
                  The architecture
                </h2>
                <div className="mt-5">
                  <WorkflowDiagram project={project} />
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal>
            <Block index="05" title="The solution">
              <ul className="list-none space-y-3">
                {project.solution.map((s) => (
                  <li key={s} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Block>
          </Reveal>
          <Reveal>
            <Block index="06" title="The result">
              <p className="text-lg text-ink">{project.outcome}</p>
            </Block>
          </Reveal>
          <Reveal>
            <div className="grid gap-4 border-t border-line py-10 md:grid-cols-12 md:py-12">
              <p className="label text-accent md:col-span-3">07</p>
              <div className="md:col-span-9">
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl">
                  Key takeaways
                </h2>
                <ol className="mt-4 space-y-4">
                  {project.takeaways.map((t, i) => (
                    <li key={t} className="flex gap-4">
                      <span aria-hidden="true" className="font-display text-sm font-bold text-accent">
                        0{i + 1}
                      </span>
                      <p className="leading-relaxed text-muted">{t}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </Reveal>

          {/* CTA */}
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 border border-accent/40 bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
              <p className="font-display text-xl font-bold uppercase tracking-tight text-ink sm:text-2xl">
                Facing a similar lead problem?
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-accent px-6 py-3.5 text-sm font-semibold text-void transition-colors hover:bg-ink"
              >
                Discuss your project <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Other projects */}
      <nav aria-label="Other projects" className="border-t border-line py-16">
        <Container>
          <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
            <Link
              href={`/work/${prev.slug}`}
              className="group bg-void p-6 transition-colors hover:bg-surface sm:p-8"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-faint">
                <ArrowLeft size={14} aria-hidden="true" /> Previous
              </span>
              <span className="font-display mt-3 block text-xl font-bold uppercase tracking-tight text-ink group-hover:text-accent">
                {prev.title}
              </span>
            </Link>
            <Link
              href={`/work/${next.slug}`}
              className="group bg-void p-6 text-right transition-colors hover:bg-surface sm:p-8"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-faint">
                Next <ArrowRight size={14} aria-hidden="true" />
              </span>
              <span className="font-display mt-3 block text-xl font-bold uppercase tracking-tight text-ink group-hover:text-accent">
                {next.title}
              </span>
            </Link>
          </div>
        </Container>
      </nav>
    </>
  );
}
