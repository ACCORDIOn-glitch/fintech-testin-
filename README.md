# Saga Cious — CRM & Marketing Automation Specialist

Personal portfolio for **Saga Cious**, built around the concept **"SYSTEMS THAT SELL"**:
a dark editorial site that converts visitors into clients by demonstrating systems
thinking — who Saga is, what problem gets solved, how the systems work, and proof.

## Features

- Narrative homepage: hero with live lead-flow visualization → problem statement →
  scroll-linked "Follow the Lead" lifecycle → editorial case showcase → interactive
  capabilities → about preview → experience timeline → testimonials → contact CTA
- 4 detailed case-study pages (GoHighLevel real-estate CRM, ManyChat creator DMs,
  business insights, n8n AI lead operations) with architecture diagrams
- About page with interactive skill constellation, experience timeline, education
- Accessible contact form with validation (frontend-complete, backend TODO documented)
- Sticky nav with active states + accessible mobile drawer, custom 404
- Full technical SEO: per-route metadata, OG/Twitter, sitemap, robots, JSON-LD

## Tech stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS v4 ·
`motion` (`motion/react`) · `lucide-react` · `next/font` (Sora + Inter)

## Project structure

```text
app/                  routes: page, about, work, work/[slug], contact,
                      not-found, sitemap, robots, icon, layout, globals
components/
  layout/             Navbar, Footer
  motion/             MotionProvider, Reveal, MagneticButton
  home/               Hero, LeadFlow, IntroSection, FollowTheLead,
                      SelectedWork, Capabilities, AboutPreview,
                      ExperienceTimeline, Testimonials, ContactCTA
  work/               WorkIndex, CaseStudy, WorkflowDiagram, ProjectVisual
  about/              SkillConstellation
  contact/            ContactForm
  ui/                 Container, SectionLabel
data/                 projects.ts, profile.ts   (single source of truth)
lib/                  site.ts, utils.ts
public/images/        crafted SVG case-study artifacts (placeholders)
```

## Local setup

```bash
npm install
npm run dev        # http://localhost:3000
```

## Development commands

```bash
npm run dev        # dev server (Turbopack)
npm run build      # production build
npm run start      # serve production build
npm run lint       # eslint
npx tsc --noEmit   # typecheck
```

## Production build

```bash
npm run build && npm run start
```

Fully static-capable (no server runtime required). For Cloudflare Pages static
hosting, set `output: "export"` in `next.config.ts` before building.

## Deployment instructions

Any modern Next.js host (Vercel, Netlify, Cloudflare, Node server) works.
No database, no backend, no required services.

## Environment variables

See `.env.example`. Nothing required to run. When email delivery is added for the
contact form, document keys there — never commit secrets, never expose keys to
client components.

## Accessibility notes

WCAG 2.2 AA-oriented: skip link, landmarks, one H1 per page, visible focus,
labeled + error-associated form fields, keyboard-operable lists/constellation,
`aria-live` status regions, reduced-motion fallbacks throughout.

## SEO notes

Metadata API per route, canonicals, OG/Twitter cards, sitemap + robots, favicon,
JSON-LD ProfessionalService (known facts only), semantic HTML.

## Performance notes

Self-hosted fonts, optimized responsive images (lazy below fold), client
components only where interactive, transform/opacity animation, zero video
backgrounds, minimal dependency footprint.

## Image / asset notes

`public/images/sag-*.svg` are **SAG-branded hero artworks** (insights dashboard,
scale-with-automation) and `project-*.svg` are supporting system diagrams —
all hand-built in the site's navy/cyan language. `saga-portrait.jpg` is the
founder portrait. If photographic finals arrive, save them under
`/public/images/`, update `image`/`imageAlt` in `data/projects.ts`. Favicon is a
cyan "S" monogram (`app/icon.svg`).
