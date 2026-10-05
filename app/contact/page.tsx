import type { Metadata } from "next";
import { Container, SectionLabel } from "@/components/ui/Primitives";
import Reveal from "@/components/motion/Reveal";
import ContactForm from "@/components/contact/ContactForm";
import { CONTACT, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Work with Emmanuel Victor (Saga Shares) — websites, funnels, GoHighLevel CRM and automation systems that capture, nurture and convert leads.",
  alternates: { canonical: `${SITE.url}/contact` },
};

export default function ContactPage() {
  return (
    <section aria-labelledby="contact-heading" className="pb-24 pt-28 md:pb-32 md:pt-36">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <SectionLabel index="01">Contact</SectionLabel>
            </Reveal>
            <Reveal delay={0.05}>
              <h1
                id="contact-heading"
                className="font-display display-tight mt-5 text-4xl font-bold uppercase sm:text-6xl"
              >
                Have a process that needs fixing?
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md leading-relaxed text-muted">
                Tell me what&rsquo;s happening today, where the process breaks down, and what
                you&rsquo;d like to happen instead.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <ul className="mt-8 space-y-3 text-sm" aria-label="Direct channels">
                {CONTACT.email ? (
                  <li>
                    <a className="font-semibold text-accent hover:underline" href={`mailto:${CONTACT.email}`}>
                      {CONTACT.email}
                    </a>
                  </li>
                ) : (
                  <li className="text-faint">Email — added once provided</li>
                )}
                {CONTACT.linkedin ? (
                  <li>
                    <a className="font-semibold text-accent hover:underline" href={CONTACT.linkedin} rel="me noopener">
                      LinkedIn
                    </a>
                  </li>
                ) : (
                  <li className="text-faint">LinkedIn — added once provided</li>
                )}
                {CONTACT.github ? (
                  <li>
                    <a className="font-semibold text-accent hover:underline" href={CONTACT.github} rel="me noopener">
                      GitHub
                    </a>
                  </li>
                ) : (
                  <li className="text-faint">GitHub — added once provided</li>
                )}
              </ul>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
