"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { label: "Collection", href: "#collection" },
  { label: "Story", href: "#origin" },
  { label: "Craft", href: "#making" },
  { label: "Contact", href: "#contact" },
];

export default function Navigation({ started }: { started: boolean }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? window.scrollY / h : 0);
      // dark zones are marked with data-nav="dark"
      const els = document.elementsFromPoint(window.innerWidth / 2, 80);
      const dark = els.some(
        (el) => el instanceof HTMLElement && el.closest('[data-nav="dark"]')
      );
      setTheme(dark ? "dark" : "light");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    const el = document.querySelector(href);
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: string) => void } }).__lenis;
    if (el && lenis) lenis.scrollTo(href);
    else el?.scrollIntoView({ behavior: "smooth" });
  };

  const fg = theme === "dark" ? "text-ivory" : "text-ink";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[80] transition-all duration-700 ${fg} ${
          started ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between px-5 md:px-10 py-5 mix-blend-normal">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="font-display text-[1.35rem] md:text-[1.5rem] tracking-[0.08em] uppercase font-medium leading-none"
          >
            Agua<span className="italic font-light">vida</span>
          </button>

          <nav className="hidden md:flex items-center gap-8">
            {LINKS.map((l) => (
              <button
                key={l.label}
                onClick={() => go(l.href)}
                className="nav-link eyebrow !text-[0.65rem]"
              >
                {l.label}
              </button>
            ))}
            <button
              onClick={() => go("#collection")}
              className={`eyebrow !text-[0.65rem] border px-5 py-2.5 transition-colors duration-500 ${
                theme === "dark"
                  ? "border-ivory/40 hover:bg-ivory hover:text-coal"
                  : "border-ink/30 hover:bg-ink hover:text-ivory"
              }`}
            >
              Shop
            </button>
          </nav>

          <button
            className="md:hidden eyebrow !text-[0.65rem] flex items-center gap-3"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? "Close" : "Menu"}
            <span className="block w-8 h-px bg-current" />
          </button>
        </div>
        {/* scroll hairline */}
        <div className="mx-5 md:mx-10 h-px bg-current opacity-15 relative">
          <div
            className="absolute left-0 top-0 h-px bg-current opacity-100 transition-none"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </header>

      {/* mobile overlay */}
      <div
        className={`fixed inset-0 z-[75] bg-coal text-ivory flex flex-col justify-end px-6 pb-14 pt-28 transition-transform duration-[700ms] ease-[cubic-bezier(0.76,0,0.24,1)] md:hidden ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {LINKS.map((l, i) => (
          <button
            key={l.label}
            onClick={() => go(l.href)}
            className="text-left font-display uppercase font-light leading-[0.95] border-t border-ivory/15 py-4"
            style={{ fontSize: "clamp(2.4rem, 11vw, 4rem)" }}
          >
            <span className="eyebrow opacity-50 mr-4">0{i + 1}</span>
            {l.label}
          </button>
        ))}
        <p className="eyebrow opacity-50 mt-8">Casa Aguavida — Jalisco, México</p>
      </div>
    </>
  );
}
