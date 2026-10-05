import type { Metadata } from "next";
import Image from "next/image";
import { EXPERIENCE } from "@/data/profile";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import SkillConstellation from "@/components/about/SkillConstellation";
import TeachingSection from "@/components/about/TeachingSection";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Emmanuel Victor (Saga Shares) — building connected GoHighLevel, funnel, CRM and automation systems that capture, nurture and convert leads.",
  alternates: { canonical: `${SITE.url}/about` },
};

export default function AboutPage() {
  return (
    <>
      <section aria-labelledby="about-heading" className="pb-16 pt-28 md:pt-36">
        <Container>
          <Reveal>
            <SectionLabel index="01">About</SectionLabel>
          </Reveal>
          <Reveal delay={0.05}>
            <h1
              id="about-heading"
              className="font-display display-tight mt-5 max-w-5xl text-4xl font-bold uppercase sm:text-6xl"
            >
              I like turning messy processes into systems that make sense.
            </h1>
          </Reveal>
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <Reveal delay={0.08} className="lg:col-span-4">
              <div className="frame-ticks group relative overflow-hidden border border-line bg-void lg:sticky lg:top-24">
                <div className="relative aspect-[4/5] w-full">
                  <Image
                    src="/images/saga-portrait.jpg"
                    alt="Portrait of Emmanuel Victor, Saga Shares — GoHighLevel, funnels, CRM and automation systems"
                    fill
                    sizes="(max-width: 1024px) 100vw, 450px"
                    loading="lazy"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100"
                />
              </div>
              <p className="label mt-3 text-faint">Emmanuel Victor — Saga Shares</p>
            </Reveal>
            <div className="space-y-5 leading-relaxed text-muted lg:col-span-8">
            <Reveal delay={0.1}>
              <div className="space-y-5">
                <p>
                  My work sits at the intersection of CRM, marketing automation and business
                  development. I started from a broader virtual-assistance and business-support
                  background before moving deeper into automation and CRM systems.
                </p>
                <p>
                  That experience shaped the way I approach technology: the goal isn&rsquo;t to
                  automate something simply because it can be automated. The goal is to solve
                  an operational problem.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="space-y-5">
                <p>
                  Today, I focus on building practical systems that help businesses manage
                  leads, automate repetitive processes and create better customer journeys —
                  from first click to booked appointment.
                </p>
                <p className="border-l-2 border-accent pl-4 text-ink">
                  I care about clarity, useful systems, good communication and practical
                  solutions.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
        </Container>
      </section>

      <section aria-labelledby="skills-heading" className="border-t border-line py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionLabel index="02">Skills</SectionLabel>
          </Reveal>
          <Reveal delay={0.05}>
            <h2
              id="skills-heading"
              className="font-display display-tight mt-5 max-w-3xl text-3xl font-bold uppercase sm:text-5xl"
            >
              One center. Ten disciplines.
            </h2>
          </Reveal>
          <div className="mt-10">
            <SkillConstellation />
          </div>
        </Container>
      </section>

      <section id="experience" aria-labelledby="exp-page-heading" className="scroll-mt-20 border-t border-line py-20 md:py-28">
        <Container>
          <Reveal>
            <SectionLabel index="03">Experience</SectionLabel>
          </Reveal>
          <Reveal delay={0.05}>
            <h2
              id="exp-page-heading"
              className="font-display display-tight mt-5 max-w-3xl text-3xl font-bold uppercase sm:text-5xl"
            >
              Five years from support to systems.
            </h2>
          </Reveal>
          <ol className="mt-10">
            {EXPERIENCE.map((e) => (
              <li key={e.period}>
                <Reveal>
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
        </Container>
      </section>

      <TeachingSection />

      <section aria-labelledby="edu-heading" className="border-t border-line bg-surface py-20 md:py-28">
        <Container>
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <Reveal>
                <SectionLabel index="05">Education</SectionLabel>
              </Reveal>
            </div>
            <div className="md:col-span-8">
              <Reveal delay={0.05}>
                <h2
                  id="edu-heading"
                  className="font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl"
                >
                  DELSU — Literature
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-4 max-w-2xl leading-relaxed text-muted">
                  Studying literature strengthened my research, communication, writing and
                  analytical skills — capabilities I now apply to client communication,
                  automation strategy and customer journeys.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <p className="mt-6 max-w-2xl text-sm leading-relaxed text-faint">
                  Outside systems work: clear writing, good conversation, and processes that
                  respect people&rsquo;s time — including my own.
                </p>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
