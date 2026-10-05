import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-void">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24 lg:px-12">
        <p className="label text-muted">Next step</p>
        <Link
          href="/contact"
          className="group mt-4 block font-display text-4xl font-bold tracking-tight text-ink transition-colors hover:text-accent sm:text-6xl lg:text-7xl"
        >
          LET&rsquo;S BUILD A<br />
          BETTER SYSTEM.
          <ArrowUpRight
            className="ml-3 inline-block transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            size={44}
            aria-hidden="true"
          />
        </Link>

        <div className="mt-14 grid gap-10 border-t border-line pt-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="font-display text-xl font-bold tracking-[0.12em]">SAGA SHARES</p>
            <p className="mt-1 text-sm text-muted">Emmanuel Victor — connected lead systems</p>
            <p className="label mt-2 text-faint">GoHighLevel · Funnels · CRM · Automation</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-muted">
              <li><Link className="transition-colors hover:text-accent" href="/work">Work</Link></li>
              <li><Link className="transition-colors hover:text-accent" href="/about">About</Link></li>
              <li><Link className="transition-colors hover:text-accent" href="/#capabilities">Expertise</Link></li>
              <li><Link className="transition-colors hover:text-accent" href="/contact">Contact</Link></li>
            </ul>
          </nav>
        </div>

        <p className="mt-10 text-xs text-faint">© 2026 Saga Shares — Emmanuel Victor</p>
      </div>
    </footer>
  );
}
