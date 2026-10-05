import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";

const NODES = [
  {
    stage: "Attract",
    detail: "Website / Landing page",
    text: "One clear entry point built around a single job — not a brochure.",
  },
  {
    stage: "Capture",
    detail: "Forms / Lead capture",
    text: "Every inquiry lands in one place. Nothing lives in an inbox.",
  },
  {
    stage: "Organize",
    detail: "CRM",
    text: "Records, pipelines and lifecycle stages the team can trust.",
  },
  {
    stage: "Automate",
    detail: "Workflows",
    text: "Routing, assignment and follow-up that run without chasing.",
  },
  {
    stage: "Nurture",
    detail: "Follow-up / Journey",
    text: "Multi-touch sequences across email, SMS and chat until ready.",
  },
  {
    stage: "Convert",
    detail: "Sales / Booking",
    text: "Qualified prospects book straight into the calendar.",
  },
] as const;

/**
 * SYSTEMS FLOW — the signature Saga Shares visual.
 * One connected system: attention → conversion.
 * Static server component; flow line animates via CSS and
 * freezes under prefers-reduced-motion (see globals.css).
 */
export default function SystemsFlow() {
  return (
    <section
      aria-labelledby="system-heading"
      className="border-t border-line py-24 md:py-32"
    >
      <Container>
        <Reveal>
          <SectionLabel index="04">The system</SectionLabel>
        </Reveal>
        <Reveal delay={0.05}>
          <h2
            id="system-heading"
            className="font-display display-tight mt-5 max-w-3xl text-3xl font-bold uppercase sm:text-5xl"
          >
            Not services. One connected system.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl leading-relaxed text-muted">
            Websites, funnels, CRM and automation only work when they are
            connected. I build the full path — so a visitor becomes a lead, a
            lead becomes a conversation, and a conversation becomes a booking.
          </p>
        </Reveal>

        <ol className="mt-12 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {NODES.map((n, i) => (
            <li key={n.stage} className="group relative bg-void p-6 sm:p-7">
              <Reveal delay={Math.min(i * 0.05, 0.2)}>
                <p className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center border border-accent bg-accent font-display text-xs font-bold text-void"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="label text-accent">{n.stage}</span>
                </p>
                <p className="font-display mt-4 text-lg font-bold uppercase tracking-tight text-ink">
                  {n.detail}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{n.text}</p>
                {i < NODES.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="mt-5 block h-px w-full bg-line transition-colors duration-300 group-hover:bg-accent/60"
                  />
                )}
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-faint">
            GoHighLevel, funnels, websites, CRM, automation, lead capture,
            nurturing and conversion — one architecture, not six disconnected
            tools.
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
