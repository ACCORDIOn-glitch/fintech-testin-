# AGENTS.md — Saga Cious Portfolio

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project rules

- **Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS v4 (`@theme` tokens in `app/globals.css`), `motion` package — import from `motion/react`, `lucide-react` for icons only.
- **No:** framer-motion, UI kits, state libraries, fake backends. Contact form is frontend-only until an email provider is wired (see `.env.example`).
- **Routes:** `/`, `/about`, `/work`, `/work/[slug]` (4 slugs in `data/projects.ts`), `/contact`. Dynamic pages must `await params` (Next 16 async Request APIs).
- **Single source of truth:** `data/projects.ts`, `data/profile.ts`, `lib/site.ts`. Never duplicate project content across components.
- **Design tokens:** `--background #0B0B0B`, `--surface #181818`, `--foreground #F5F3EE`, `--muted #A7A29C`, `--accent #FF5A1F` (signal only, sparingly), `--accent-dim #C83E16`, `--border #2A2A2A`. Fonts: Sora (display), Inter (body) via `next/font`.
- **Motion:** CSS for hovers/transitions; Motion only for scroll-linked, layout, gesture, spring, enter/exit. Honor `prefers-reduced-motion` (`MotionConfig reducedMotion="user"` + static fallbacks in LeadFlow/FollowTheLead/Reveal).
- **Images:** SAG-branded SVG artwork in `public/images/` (`sag-*.svg` hero pieces, `project-*.svg` diagrams) + `saga-portrait.jpg`. If photographic finals arrive, save under `/public/images/`, update `data/projects.ts`, keep `next/image` usage.
- **Honesty rules:** no invented metrics, testimonials stay labeled illustrative until real quotes exist, no invented social URLs (`lib/site.ts` CONTACT).
- **Validate:** `npx tsc --noEmit`, `npx eslint .`, `npm run dev` route check, `npm run build`. Fix root causes; never suppress errors to pass builds.
- **Recovery:** AGUAVIDA site preserved at git tag `aguavida-v1` (live on Cloudflare Pages, project `aguavida`).
