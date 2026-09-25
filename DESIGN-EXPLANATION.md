# DESIGN EXPLANATION — Saga Cious Portfolio

## 1. Design concept

**"SYSTEMS THAT SELL."** The site is built like the product it sells: a structured
journey with clear stages. Every section answers one question in the visitor's mind —
who → problem → thinking → proof → mechanics → credibility → contact — so the page
itself demonstrates systems thinking.

## 2. Target audience

Marketing agencies, service businesses, real-estate operators, creators, consultants
and coaches who generate leads through websites, social, forms, ads and messaging —
and lose them to slow or missing follow-up.

## 3. Brand positioning

Premium independent consultant, not a freelancer profile and not an agency. The copy
sells the *outcome* (follow-up that happens automatically) while tools
(GoHighLevel, ManyChat, n8n) appear as supporting evidence in context.

## 4. Typography choices

Two families, loaded via `next/font` (self-hosted, zero CLS):
- **Sora** (display) — geometric, modern systems feel; confident uppercase
  headlines with tight tracking.
- **JetBrains Mono** (technical voice) — labels, metadata, readouts, buttons and
  section markers set in mono to give the whole site an instrument-panel register.
- **Inter** (body/UI) — neutral, highly legible for descriptions, labels, forms.
Small uppercase labels with wide tracking act as the "system metadata" voice.

## 5. Color choices

Restrained deep navy-black palette: `#060D14` background, `#0B1520` surfaces,
`#F5F5F0` text, `#929292` muted, `#292929` hairline borders. The cyan accent
`#22D3EE` is rationed to CTAs, active states, key metadata and workflow progress —
never large fills. Project diagrams carry the cyan/blue richness inside framed
artifacts while the page around them stays quiet.

## 6. Layout philosophy

12-column grid on desktop, asymmetric compositions (7/5 splits, alternating showcase
rows), thin borders instead of cards-with-shadows, generous section rhythm
(`--space-section`), intentional negative space. No 3-card grids, no glassmorphism,
no blobs.

## 7. Inspiration

Premium digital product studios, technical documentation (diagrams as design
objects), editorial magazines (numbered sections, rules, asymmetry), and real CRM
pipeline UIs (stages, statuses, timestamps as visual language).

## 8. Major interactions

1. **Sticky nav** with scroll background transition, active-route cyan underline, full
   mobile drawer (focus trap, Escape, scroll lock, focus restore).
2. **Hero LeadFlow** — looping New → Captured → Qualified → Nurtured → Booked
   visualization with per-stage metadata and progress bar.
3. **Follow the Lead** (signature) — scroll-linked 6-stage lifecycle; sticky lead
   record transforms as stages pass.
4. **Project hover** — image zoom + cyan progress edge on case-study frames.
5. **Capabilities list** — hover/focus expands rows, number grows, tools reveal.
6. **Magnetic CTAs** — spring pull on fine pointers only.
7. **Testimonial pager** — one large quote, clear illustrative labeling.

## 9. Technical stack

Next.js 16 App Router + React 19 + TypeScript strict + Tailwind v4 + `motion`
(`motion/react`) + `lucide-react`. No UI kit, no state library, no backend.
Server components by default; client components only for interactivity.

## 10. Accessibility decisions

Skip link, semantic landmarks, one H1 per page, visible cyan focus rings,
labeled/invalid-associated form fields with `role="alert"` errors, keyboard-first
capability list and constellation, `aria-live` regions for dynamic panels,
`prefers-reduced-motion` honored globally (MotionConfig + static fallbacks),
decorative SVG hidden from AT via `role="img"` + labels only where meaningful.

## 11. SEO decisions

Per-route titles/descriptions/canonicals via Metadata API, Open Graph + Twitter
cards, `sitemap.ts`, `robots.ts`, SVG favicon, semantic heading order, descriptive
alt text, JSON-LD `ProfessionalService` with only known facts.

## 12. Performance decisions

Self-hosted fonts, `next/image` with responsive sizes + lazy below fold, client JS
limited to interactive islands, transform/opacity-only animation, hand-authored
SVGs (bytes, not megabytes), no video backgrounds, no heavy deps.

## 13. Challenges encountered

- **Missing client images** (`/mnt/data/*.jfif` absent on build machine) → crafted
  dark technical SVG artifacts as deliberate placeholders with a documented swap path.
- **Next 16 async params** → dynamic case-study route awaits `params`; verified in docs.
- **Scroll-jacking risk** → signature interaction uses passive `useScroll` progress
  only; native scroll untouched.

## 14. Solutions implemented

Typed single-source data (`data/projects.ts`, `data/profile.ts`), reusable motion
primitives (`Reveal`, `MagneticButton`, `MotionProvider`), accessible form with a
documented backend TODO instead of a fake success, illustrative labels on all
placeholder social proof.

## 15. The signature "Follow the Lead" interaction

A sticky "lead record" panel (stage counter, field rows, progress segments) sits
beside six scrolling lifecycle stages. Scroll progress maps to the active stage;
the panel cross-fades its fields (source → record → budget/intent → sequence →
calendar → opportunity) while the current stage stays full-opacity and others
recede. It works without animation (all content in DOM, static stacked layout
under reduced motion), never hijacks scroll, and compresses to a single column on
mobile. The concept — a lead entering and the system carrying it to "booked" —
is the site's thesis made tangible.
