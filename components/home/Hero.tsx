import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import MagneticButton from "@/components/motion/MagneticButton";
import LeadFlow from "@/components/home/LeadFlow";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 md:pt-36" aria-labelledby="hero-heading">
      <div className="blueprint absolute inset-0" aria-hidden="true" />
      <Container className="relative">
        <div className="grid gap-12 pb-16 md:pb-24 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="label text-accent">CRM Systems · Automation · AI Workflows</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h1
                id="hero-heading"
                className="font-display display-tight mt-6 text-[1.7rem] font-bold uppercase leading-[1.02] min-[400px]:text-[2.6rem] sm:text-6xl lg:text-7xl"
              >
                I build systems that make lead follow-up happen{" "}
                <span className="text-accent">automatically.</span>
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                CRM automation, AI workflows and conversational experiences designed to help
                businesses capture opportunities without relying on manual processes.
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <MagneticButton>
                  <Link
                    href="/work"
                    className="inline-flex items-center justify-center gap-2 bg-accent px-7 py-3.5 font-mono-tech text-[0.8rem] font-bold uppercase tracking-[0.14em] text-void transition-colors hover:bg-ink"
                  >
                    View selected work <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </MagneticButton>
                <MagneticButton>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 border border-line px-7 py-3.5 font-mono-tech text-[0.8rem] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    Let&rsquo;s work together <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </MagneticButton>
              </div>
            </Reveal>
            <Reveal delay={0.3}>
              <p className="tnum dotgrid mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 border border-line px-4 py-2.5 font-mono-tech text-[0.68rem] uppercase tracking-[0.18em] text-faint">
                <span className="text-accent">● Nominal</span>
                <span aria-hidden="true">/</span>
                <span>Lead-flow v2.1</span>
                <span aria-hidden="true">/</span>
                <span>Response &lt; 60s</span>
                <span aria-hidden="true">/</span>
                <span>Est. 2026</span>
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-5 lg:pt-10">
            <Reveal delay={0.2} amount={0.2}>
              <LeadFlow />
              <p className="mt-3 text-xs leading-relaxed text-faint">
                A live sketch of the capture → qualification → follow-up → appointment flow
                running inside a typical client system.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px border-y border-line bg-line sm:grid-cols-4" aria-label="Focus areas">
          {["Capture", "Qualification", "Follow-up", "Appointment"].map((s, i) => (
            <div key={s} className="bg-void px-4 py-4">
              <p className="label text-faint">0{i + 1}</p>
              <p className="font-display mt-1 text-sm font-bold uppercase tracking-wide text-ink">
                {s}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
