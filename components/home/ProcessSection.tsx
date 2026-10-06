import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";

const STEPS = [
  {
    number: "01",
    title: "Understand",
    text: "Map the business, audience, offer and current customer journey. Find where leads actually leak — inbox, spreadsheet, forgotten follow-up.",
  },
  {
    number: "02",
    title: "Strategize",
    text: "Define the funnel, system architecture and conversion path before building. Decide what gets captured, qualified and automated — and what stays human.",
  },
  {
    number: "03",
    title: "Build",
    text: "Build the website or funnel, CRM pipelines, workflows and automation in GoHighLevel, ManyChat or n8n — structured at the point of capture.",
  },
  {
    number: "04",
    title: "Connect",
    text: "Wire the components into one system: source → CRM → qualification → follow-up → calendar → pipeline. Every handoff observable, no silent failures.",
  },
  {
    number: "05",
    title: "Refine",
    text: "Test the journey end to end, tighten messaging and timing, and document the system so the business can run it without guesswork.",
  },
] as const;

/**
 * PROCESS — how engagements run. Static editorial list;
 * honest scope: describes working method, claims no outcomes.
 */
export default function ProcessSection() {
  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="scroll-mt-20 border-t border-line py-24 md:py-32"
    >
      <Container>
        <Reveal>
          <SectionLabel index="07">Process</SectionLabel>
        </Reveal>
        <Reveal delay={0.05}>
          <h2
            id="process-heading"
            className="font-display display-tight mt-5 max-w-3xl text-3xl font-bold uppercase sm:text-5xl"
          >
            A fixed method. A system fitted to you.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl leading-relaxed text-muted">
            Every build follows the same five moves — so nothing gets skipped
            between the first call and a system the business can actually run.
          </p>
        </Reveal>

        <div className="glass mt-12 px-4 py-2 sm:px-6">
        <ol className="border-t border-line/0">
          {STEPS.map((s, i) => (
            <li key={s.number}>
              <Reveal delay={Math.min(i * 0.05, 0.2)}>
                <div className="grid gap-2 border-b border-line py-8 sm:grid-cols-12 sm:gap-6 md:py-9">
                  <p
                    className="font-display text-lg font-bold tracking-widest text-accent sm:col-span-2"
                    aria-hidden="true"
                  >
                    {s.number}
                  </p>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight text-ink sm:col-span-4 sm:text-2xl">
                    {s.title}
                  </h3>
                  <p className="leading-relaxed text-muted sm:col-span-6">{s.text}</p>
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
