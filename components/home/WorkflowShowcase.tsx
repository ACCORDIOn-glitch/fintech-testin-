import Image from "next/image";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";

const LENS = [
  { term: "Trigger", text: "What starts the flow" },
  { term: "Logic", text: "How it decides" },
  { term: "Action", text: "What it does" },
  { term: "Follow-up", text: "How it persists" },
  { term: "Outcome", text: "Where the lead lands" },
] as const;

/**
 * WORKFLOW SHOWCASE — real build screenshots as portfolio proof.
 * Honesty: captions describe only what is visible. No invented
 * clients, metrics, or results. The Nintex-style branching board
 * is labeled as workflow-logic work, not GoHighLevel.
 */
export default function WorkflowShowcase() {
  return (
    <section
      id="workflows"
      aria-labelledby="workflows-heading"
      className="scroll-mt-20 border-t border-line bg-surface py-24 md:py-32"
    >
      <Container>
        <Reveal>
          <SectionLabel index="08">Under the hood</SectionLabel>
        </Reveal>
        <Reveal delay={0.05}>
          <h2
            id="workflows-heading"
            className="font-display display-tight mt-5 max-w-3xl text-3xl font-bold uppercase sm:text-5xl"
          >
            Real workflows. Readable logic.
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl leading-relaxed text-muted">
            Every automation below reads the same way —{" "}
            <span className="text-ink">trigger → logic → action → follow-up → outcome</span>.
            You don&rsquo;t need to be technical to see what each system is doing
            and why each step exists.
          </p>
        </Reveal>

        <Reveal delay={0.12}>
          <ol
            className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-5"
            aria-label="How to read a workflow"
          >
            {LENS.map((l, i) => (
              <li key={l.term} className="bg-void px-4 py-4">
                <p className="label text-accent">0{i + 1}</p>
                <p className="font-display mt-1 text-sm font-bold uppercase tracking-wide text-ink">
                  {l.term}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-faint">{l.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-14 space-y-16 md:space-y-20">
          {/* 01 — GoHighLevel nurturing sequence */}
          <article aria-labelledby="wf-ghl">
            <Reveal>
              <p className="label text-faint">
                <span className="text-accent">W.01</span>
                <span aria-hidden="true"> · </span>GoHighLevel · Nurturing
              </p>
              <h3
                id="wf-ghl"
                className="font-display mt-3 max-w-2xl text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl"
              >
                Multi-channel nurturing that branches on replies
              </h3>
            </Reveal>
            <Reveal delay={0.08} amount={0.2}>
              <div className="frame-ticks group relative mt-6 overflow-hidden border border-line bg-void">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src="/images/proof-ghl-nurturing.jpg"
                    alt="GoHighLevel workflow builder showing a nurturing sequence with Wait, Email, WhatsApp, Condition and reply-based branching steps"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1100px"
                    loading="lazy"
                    className="object-contain"
                  />
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-5 grid gap-6 md:grid-cols-12">
                <p className="leading-relaxed text-muted md:col-span-7">
                  A GoHighLevel nurturing sequence: timed{" "}
                  <span className="text-ink">Wait</span> steps pace{" "}
                  <span className="text-ink">Email</span> and{" "}
                  <span className="text-ink">WhatsApp</span> touches, then a{" "}
                  <span className="text-ink">Condition</span> checks whether the
                  contact replied — engaged contacts branch one way, silent ones
                  continue to the next follow-up. What it proves: multi-channel
                  follow-up with reply-aware logic, built so no inquiry depends
                  on someone remembering to chase it.
                </p>
                <ul className="space-y-2 text-sm md:col-span-5" aria-label="Workflow reading">
                  <li className="flex gap-3 border-b border-line/60 pb-2">
                    <span className="label w-24 shrink-0 text-accent">Trigger</span>
                    <span className="text-muted">Contact enters the sequence</span>
                  </li>
                  <li className="flex gap-3 border-b border-line/60 pb-2">
                    <span className="label w-24 shrink-0 text-accent">Logic</span>
                    <span className="text-muted">Condition: did the contact reply?</span>
                  </li>
                  <li className="flex gap-3 border-b border-line/60 pb-2">
                    <span className="label w-24 shrink-0 text-accent">Action</span>
                    <span className="text-muted">Email + WhatsApp touches, spaced by Waits</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="label w-24 shrink-0 text-accent">Outcome</span>
                    <span className="text-muted">Replied vs. not-yet-replied branches</span>
                  </li>
                </ul>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-faint">
                Build screenshot — shown as evidence of construction. No client
                name, metrics or results are claimed for this image.
              </p>
            </Reveal>
          </article>

          {/* 02 — Branching approval workflow */}
          <article aria-labelledby="wf-branch">
            <Reveal>
              <p className="label text-faint">
                <span className="text-accent">W.02</span>
                <span aria-hidden="true"> · </span>Workflow logic · Approvals
              </p>
              <h3
                id="wf-branch"
                className="font-display mt-3 max-w-2xl text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl"
              >
                Branching logic with parallel approval paths
              </h3>
            </Reveal>
            <Reveal delay={0.08} amount={0.2}>
              <div className="frame-ticks group relative mt-6 overflow-hidden border border-line bg-void">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src="/images/proof-workflow-branching.jpg"
                    alt="Workflow builder board showing a start event branching into parallel copy-editor and legal approval paths with notifications and rework loops"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1100px"
                    loading="lazy"
                    className="object-contain"
                  />
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-5 grid gap-6 md:grid-cols-12">
                <p className="leading-relaxed text-muted md:col-span-7">
                  A branching workflow: one start event fans out into parallel{" "}
                  <span className="text-ink">copy and legal approval</span> paths,
                  each with its own notifications, rework loops and exit routes.
                  What it proves: comfort designing conditional, multi-stakeholder
                  logic — the same thinking behind lead qualification and routing,
                  applied to an approval process.
                </p>
                <ul className="space-y-2 text-sm md:col-span-5" aria-label="Workflow reading">
                  <li className="flex gap-3 border-b border-line/60 pb-2">
                    <span className="label w-24 shrink-0 text-accent">Trigger</span>
                    <span className="text-muted">Start event fires the process</span>
                  </li>
                  <li className="flex gap-3 border-b border-line/60 pb-2">
                    <span className="label w-24 shrink-0 text-accent">Logic</span>
                    <span className="text-muted">Branch-by-stage into parallel approvals</span>
                  </li>
                  <li className="flex gap-3 border-b border-line/60 pb-2">
                    <span className="label w-24 shrink-0 text-accent">Action</span>
                    <span className="text-muted">Alerts, emails and rework assignments</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="label w-24 shrink-0 text-accent">Outcome</span>
                    <span className="text-muted">Approved, reworked or exited — tracked</span>
                  </li>
                </ul>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-faint">
                Workflow-logic example built in a visual automation builder — not
                presented as GoHighLevel and not tied to a client outcome.
              </p>
            </Reveal>
          </article>

          {/* 03 — Consistency system */}
          <article aria-labelledby="wf-content">
            <Reveal>
              <p className="label text-faint">
                <span className="text-accent">W.03</span>
                <span aria-hidden="true"> · </span>Content · Consistency
              </p>
              <h3
                id="wf-content"
                className="font-display mt-3 max-w-2xl text-2xl font-bold uppercase tracking-tight text-ink sm:text-3xl"
              >
                Consistency is a system too
              </h3>
            </Reveal>
            <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
              <Reveal delay={0.08} amount={0.2} className="lg:col-span-5">
                <div className="frame-ticks group relative overflow-hidden border border-line bg-void">
                  <div className="relative aspect-square w-full">
                    <Image
                      src="/images/proof-content-system.jpg"
                      alt="Content planning creative showing a calendar board with scheduled social posts under the headline Plan Execute Thrive"
                      fill
                      sizes="(max-width: 1024px) 100vw, 450px"
                      loading="lazy"
                      className="object-cover"
                    />
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.12} className="lg:col-span-7">
                <p className="leading-relaxed text-muted">
                  Posting randomly produces random results. This planning creative
                  supports the same principle behind every nurturing sequence:{" "}
                  <span className="text-ink">
                    plan it, post it, keep showing up
                  </span>
                  . Content fills the top of the funnel; the systems above make
                  sure the attention it earns never leaks.
                </p>
                <p className="mt-4 text-xs leading-relaxed text-faint">
                  Content-planning creative — shown as a consistency aid, not as
                  automation proof. No reach or conversion claims attached.
                </p>
              </Reveal>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}
