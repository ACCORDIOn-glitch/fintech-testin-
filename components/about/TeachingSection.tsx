import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import { TEACHING_STRENGTHS, TEACHING_TRANSFERABLE } from "@/data/profile";

/**
 * Teaching Experience & Impact — honest scale, no invented metrics.
 * The only number claimed is the one supplied: up to 1,000 students.
 */
export default function TeachingSection() {
  return (
    <section aria-labelledby="teaching-heading" className="border-t border-line py-20 md:py-28">
      <Container>
        <Reveal>
          <SectionLabel index="04">Teaching</SectionLabel>
        </Reveal>
        <Reveal delay={0.05}>
          <h2
            id="teaching-heading"
            className="font-display display-tight mt-5 max-w-4xl text-3xl font-bold uppercase sm:text-5xl"
          >
            1,000 students. One lasting education — <span className="text-accent">mine.</span>
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="frame-ticks group relative overflow-hidden border border-line bg-void lg:sticky lg:top-24">
              <div className="relative aspect-square w-full">
                <Image
                  src="/images/teaching-classroom.jpg"
                  alt="Emmanuel Victor teaching in front of a whiteboard during a lesson"
                  fill
                  sizes="(max-width: 1024px) 100vw, 500px"
                  loading="lazy"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100"
              />
            </div>
            <p className="label mt-3 text-faint">In the classroom — where the systems thinking started</p>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Through my teaching experience, I have had the opportunity to educate,
                guide, and support <strong className="font-semibold text-ink">up to 1,000 students</strong>,
                developing strong skills in communication, classroom management,
                curriculum delivery, mentorship, and student engagement.
              </p>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="mt-8 border border-line bg-surface p-6 sm:p-8">
                <p
                  className="font-display tnum text-5xl font-bold text-accent sm:text-7xl"
                  aria-label="1,000 plus students taught"
                >
                  1,000+
                </p>
                <p className="label mt-3 text-muted">Students taught, guided &amp; supported</p>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2">
              {TEACHING_STRENGTHS.map((s, i) => (
                <Reveal key={s.title} delay={Math.min(i * 0.05, 0.15)} className="bg-void">
                  <div className="h-full p-5">
                    <p className="label text-accent">T.{i + 1}</p>
                    <h3 className="font-display mt-2 text-lg font-bold uppercase tracking-tight text-ink">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{s.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl">
                What the classroom built in me
              </h3>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="mt-4 max-w-2xl space-y-5 leading-relaxed text-muted">
                <p>
                  Teaching at scale is operations work. Hundreds of students mean hundreds
                  of different starting points — so I learned to read a room fast, explain
                  the same idea five different ways, and keep order without killing energy.
                </p>
                <p>
                  That is the exact muscle behind my automation work today: communication
                  that lands, organization that holds under load, leadership without a
                  title, and problem-solving in real time. A classroom of forty and a CRM
                  of four thousand fail for the same reasons — and respond to the same
                  discipline.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Transferable professional skills">
                {TEACHING_TRANSFERABLE.map((t) => (
                  <li
                    key={t}
                    className="border border-line px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
                  >
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <Reveal delay={0.08}>
              <div className="border border-accent/40 bg-surface p-6 sm:p-8 lg:sticky lg:top-24">
                <p className="font-display text-xl font-bold uppercase tracking-tight text-ink sm:text-2xl">
                  Trained on people. Built for systems.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  See what classroom-honed communication and organization look like
                  inside a CRM, a chatbot, or an AI workflow.
                </p>
                <Link
                  href="/work"
                  className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent"
                >
                  View selected work
                  <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
