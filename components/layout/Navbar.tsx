"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes; focus restore + scroll lock while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    // Focus first link when opened
    panelRef.current?.querySelector("a")?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open ]);

  const close = () => setOpen(false);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
          scrolled || open
            ? "border-line bg-void/85 backdrop-blur-md"
            : "border-transparent bg-transparent"
        )}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12"
        >
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-[0.18em] text-ink"
            aria-label="Saga Shares — Emmanuel Victor, home"
          >
            SAGA<span className="text-accent">·</span>SHARES
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(pathname, l.href) ? "page" : undefined}
                  className={cn(
                    "group relative text-sm font-medium transition-colors",
                    isActive(pathname, l.href) ? "text-accent" : "text-muted hover:text-ink"
                  )}
                >
                  {l.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -bottom-1.5 left-0 h-px bg-accent transition-transform duration-300 origin-left",
                      isActive(pathname, l.href) ? "w-full scale-x-100" : "w-full scale-x-0 group-hover:scale-x-100"
                    )}
                  />
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href="/contact"
            className="hidden items-center gap-1.5 bg-accent px-5 py-2.5 text-sm font-semibold text-void transition-colors hover:bg-ink md:inline-flex"
          >
            Let&rsquo;s talk <ArrowUpRight size={16} aria-hidden="true" />
          </Link>

          <button
            ref={triggerRef}
            type="button"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-widest text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            {open ? "CLOSE" : "MENU"}
          </button>
        </nav>
      </header>

      {/* Mobile drawer */}
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          "fixed inset-0 z-40 flex flex-col bg-void px-6 pb-10 pt-24 transition-all duration-300 md:hidden",
          open ? "visible opacity-100" : "invisible opacity-0"
        )}
      >
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {NAV_LINKS.map((l, i) => (
            <li key={l.href}>
              <Link
                href={l.href}
                tabIndex={open ? 0 : -1}
                onClick={close}
                className="group flex items-baseline gap-4 py-5"
              >
                <span className="label text-faint">0{i + 1}</span>
                <span
                  className={cn(
                    "font-display text-4xl font-bold tracking-tight",
                    isActive(pathname, l.href) ? "text-accent" : "text-ink"
                  )}
                >
                  {l.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/contact"
          tabIndex={open ? 0 : -1}
          onClick={close}
          className="mt-8 inline-flex items-center justify-center gap-2 bg-accent px-6 py-4 text-base font-semibold text-void"
        >
          Let&rsquo;s talk <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <p className="label mt-auto pt-10 text-faint">GoHighLevel · Funnels · CRM · Automation</p>
      </div>
    </>
  );
}
