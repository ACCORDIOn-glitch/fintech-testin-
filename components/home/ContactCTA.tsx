import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import MagneticButton from "@/components/motion/MagneticButton";

export default function ContactCTA() {
  return (
    <section aria-labelledby="cta-heading" className="relative overflow-hidden border-t border-line py-24 md:py-32">
      <div className="glass-orb glass-orb-orange left-1/4 top-[-30%] h-80 w-80" aria-hidden="true" />
      <div className="glass-orb glass-orb-white right-[5%] top-[20%] h-64 w-64" aria-hidden="true" />
      <Container className="relative">
        <div className="glass glass-accent p-6 sm:p-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal>
              <SectionLabel index="11">Contact</SectionLabel>
            </Reveal>
            <Reveal delay={0.05}>
              <h2
                id="cta-heading"
                className="font-display display-tight mt-5 text-3xl font-bold uppercase sm:text-5xl lg:text-6xl"
              >
                Have a process that needs fixing?
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-xl leading-relaxed text-muted">
                Tell me what&rsquo;s happening today, where the process breaks down, and what
                you&rsquo;d like to happen instead. I&rsquo;ll reply with honest thoughts on
                whether a system can fix it.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Reveal delay={0.15}>
              <MagneticButton className="w-full sm:w-auto">
                <Link
                  href="/contact"
                  className="inline-flex w-full items-center justify-center gap-2 bg-accent px-8 py-4 text-sm font-semibold text-void transition-colors hover:bg-ink sm:w-auto"
                >
                  Start the conversation <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </MagneticButton>
            </Reveal>
          </div>
        </div>
        </div>
      </Container>
    </section>
  );
}
