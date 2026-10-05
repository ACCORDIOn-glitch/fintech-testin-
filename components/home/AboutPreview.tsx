import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";

export default function AboutPreview() {
  return (
    <section aria-labelledby="about-preview-heading" className="border-t border-line bg-surface py-24 md:py-32">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionLabel index="02">About</SectionLabel>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="frame-ticks group relative overflow-hidden border border-line bg-void">
                <div className="relative aspect-[4/5] w-full">
                  <Image
                    src="/images/saga-portrait.jpg"
                    alt="Portrait of Emmanuel Victor, Saga Shares — GoHighLevel, funnels, CRM and automation systems"
                    fill
                    sizes="(max-width: 1024px) 100vw, 400px"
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
          </div>
          <div className="lg:col-span-8">
            <Reveal delay={0.08}>
              <h2
                id="about-preview-heading"
                className="font-display display-tight text-2xl font-bold uppercase sm:text-4xl"
              >
                I like turning messy processes into systems that make sense.
              </h2>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-6 max-w-2xl leading-relaxed text-muted">
                My work sits at the intersection of CRM, marketing automation and business
                development. I started from a broader virtual-assistance and business-support
                background before moving deeper into automation and CRM systems — so I approach
                technology from the operational problem first, not the tool.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <Link
                href="/about"
                className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-accent"
              >
                More about Saga
                <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
