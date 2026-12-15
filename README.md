# APT Infosoft website

Static marketing site for APT Infosoft, built with Astro 7, Tailwind CSS 4 and one Preact island (the contact form). It is deployed to GitHub Pages by GitHub Actions.

**Preview:** https://kubendrasn-creator.github.io/NewWebsite/
**Owner/maintainer guide:** [HANDOVER.md](HANDOVER.md) (editing copy, going live)

## Stack

| | |
|---|---|
| Framework | Astro 7, static output, `<ClientRouter />` page transitions |
| Styling | Tailwind CSS 4 plus design tokens (OKLCH) in `src/styles/global.css` |
| Themes | Light and dark. Follows the system setting until the visitor picks one with the toggle |
| JavaScript | Small vanilla modules in `src/scripts/`; Preact only for `ContactForm` |
| Content | Content collections (YAML + Markdown frontmatter) in `src/content/`, validated by Zod in `src/content.config.ts` |
| Hosting | GitHub Pages, base path `/NewWebsite/` |

## Pages

| Route | Source | Content file |
|---|---|---|
| `/` | `src/pages/index.astro` | `src/content/home.yaml` |
| `/services/` | `src/pages/services/index.astro` | `src/content/pages/services.yaml` |
| `/services/<slug>/` (6) | `src/pages/services/[slug].astro` | `src/content/services/<slug>.md` |
| `/how-we-work/` | `src/pages/how-we-work/index.astro` | `src/content/pages/how-we-work.yaml` |
| `/industries/` | `src/pages/industries/index.astro` | `src/content/pages/industries.yaml` |
| `/about/` | `src/pages/about/index.astro` | `src/content/pages/about.yaml` |
| `/careers/` | `src/pages/careers/index.astro` | `src/content/pages/careers.yaml` |
| `/contact/` | `src/pages/contact/index.astro` | `src/content/pages/contact.yaml` |
| 404 | `src/pages/404.astro` | `src/content/pages/not-found.yaml` |

Company details (phones, emails, address, engagement models) live in `src/content/company.yaml`. Navigation, footer, button and form labels live in `src/content/ui.yaml`. No copy is hard-coded in components.

Each service page follows the same order: hero → the problem → how we approach it → **signature module** → optional mini FAQ (only with 2+ service-specific questions) → related work (hidden when empty) → CTA. The signature module is chosen by `signature.type` in the service's frontmatter:

| `type` | Component (`src/components/services/signature/`) | Used by |
|---|---|---|
| `migration` | `MigrationPath.astro` | Application Modernization |
| `lifecycle` | `Lifecycle.astro` | Product Engineering |
| `platforms` | `PlatformGrid.astro` | Custom Applications |
| `layers` | `ArchitectureLayers.astro` | Cloud SaaS |
| `pipeline` | `QualityPipeline.astro` | Testing |
| `data-journey` | `DataJourney.astro` | Business Analytics |

All modules read their labels from the content file, work in both themes and show a static end state under `prefers-reduced-motion`.

Old aptinfosoft.com URLs (`/about-us.html`, `/contact-us.php`, …) and `/why-apt/` redirect to the new pages via `redirects` in `astro.config.mjs`.

## Project structure

```
src/
├── content/              # all copy (see HANDOVER.md)
├── content.config.ts     # Zod schemas for every content file
├── components/
│   ├── Header.astro, Footer.astro, CTABand.astro
│   ├── home/             # Hero, ProofStrip, ServicesBento, WhyApt, Process
│   ├── services/         # Signature.astro dispatcher + signature/*
│   ├── ui/               # PageHero, SectionHeader, ServiceCard, ThemeToggle, Placeholder, StatBlock
│   └── islands/ContactForm.tsx
├── layouts/Base.astro    # <head>, meta/OG/JSON-LD, theme bootstrap, ClientRouter
├── lib/content.ts        # typed getters for the content collections
├── scripts/              # theme.ts, motion.ts (reveal + copy buttons), scrollbar.ts (overlay scrollbar)
├── styles/global.css     # tokens, base styles, components, motion
├── brand/swash.ts        # Swash Line path traced from the logo
└── utils/url.ts          # base-aware url() and asset() helpers
```

## Commands

```bash
pnpm install
pnpm run dev            # dev server (or: astro dev --background, see AGENTS.md)
pnpm run build          # static build into dist/
pnpm run preview        # serve dist/ at http://localhost:4321/NewWebsite/
pnpm astro check        # type check
```

### Checks

```bash
pnpm placeholders       # lists remaining "[NEEDS INPUT: …]" placeholders
pnpm copy-audit         # forbidden claims and banned buzzwords, run on dist/
pnpm check-links        # internal links, assets and redirects in dist/
pnpm check-contrast     # WCAG contrast of the colour tokens
pnpm test               # Playwright, all browsers (starts `pnpm run preview` if nothing runs on :4321)
node scripts/audit.mjs  # axe-core (light + dark) and Lighthouse; AUDIT_URL=https://… to audit a live site
node scripts/measure_bundle.cjs   # JS bundle sizes in dist/
node scripts/generate-og-image.mjs  # re-render public/og-image.png after the home headline changes
```

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `SITE_URL` | `https://kubendrasn-creator.github.io` | Site origin used for canonical URLs and the sitemap |
| `BASE_PATH` | `/NewWebsite` | Sub-path; use `/` on a custom domain |
| `PUBLIC_PREVIEW` | preview on | Anything except `false` keeps `noindex` and a `Disallow: /` robots.txt. Set `false` only for the real launch |
| `PUBLIC_WEB3FORMS_KEY` | none | Web3Forms access key. Without it the contact form opens the visitor's email app instead of sending |

With `PUBLIC_PREVIEW=false` the build fails if any `[NEEDS INPUT: …]` placeholder remains.

## Deployment

`.github/workflows/deploy.yml` runs on every push to `master` (or manually): build → quality checks (contrast, links, copy audit) → deploy to GitHub Pages. GitHub **Settings → Pages → Source** must be set to **GitHub Actions**. Secrets go in **Settings → Secrets and variables → Actions**. Going live on aptinfosoft.com is described in [HANDOVER.md](HANDOVER.md#going-live-on-aptinfosoftcom).
