import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Primitives";

export default function NotFound() {
  return (
    <section aria-labelledby="nf-heading" className="py-32 md:py-44">
      <Container>
        <p className="label text-accent">Error 404</p>
        <h1
          id="nf-heading"
          className="font-display display-tight mt-5 max-w-3xl text-4xl font-bold uppercase sm:text-6xl"
        >
          Page not found.
        </h1>
        <p className="mt-6 max-w-md leading-relaxed text-muted">
          The system couldn&rsquo;t find what you&rsquo;re looking for. It may have moved —
          or the address was never captured.
        </p>
        <Link
          href="/"
          className="group mt-9 inline-flex items-center gap-2 bg-accent px-7 py-3.5 text-sm font-semibold text-void transition-colors hover:bg-ink"
        >
          Return home
          <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
        </Link>
      </Container>
    </section>
  );
}
