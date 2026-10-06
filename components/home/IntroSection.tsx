import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";

export default function IntroSection() {
  return (
    <section aria-labelledby="intro-heading" className="py-24 md:py-32">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <SectionLabel index="01">What I do</SectionLabel>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Reveal delay={0.05}>
              <h2
                id="intro-heading"
                className="font-display display-tight text-3xl font-bold uppercase sm:text-5xl lg:text-6xl"
              >
                Most businesses don&rsquo;t have a lead problem.{" "}
                <span className="text-muted">They have a follow-up problem.</span>
              </h2>
            </Reveal>
            <div className="glass mt-8 grid gap-6 p-6 text-base leading-relaxed text-muted sm:p-8 md:grid-cols-2">
              <Reveal delay={0.1}>
                <p>
                  Leads arrive from websites, social media, forms and campaigns. Without a
                  structured system behind them, opportunities get lost in inboxes,
                  spreadsheets and forgotten follow-ups.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <p>
                  I design the systems behind the customer journey — connecting CRM pipelines,
                  automated follow-ups, conversational tools and AI workflows so businesses
                  can respond faster and operate with less manual work.
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
