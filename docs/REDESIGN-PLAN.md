# APT Infosoft: Redesign Plan (Preview Build)

> **Status (Dec 2026):** implemented and live on the preview address. This file is the historical plan; later decisions changed parts of it (the preview banner and placeholder-marker switch were removed, `/why-apt/` became `/how-we-work/`, service pages were restructured). For the current state see `README.md`, `HANDOVER.md` and `docs/COPY-DECK.md`.

> Approved plan (2026-12-10). The baseline commit is on branch `baseline-before-redesign`; work continues on `redesign`.
> **[C]** = confirmed (read in the code, on a fetched site, or answered by the owner). **[A]** = assumption or recommendation. `[NEEDS INPUT: …]` = only the owner can supply it.

## Execution order (approved)

1. **Baseline commit.** Create the branch `baseline-before-redesign` from the current `visual-pass` HEAD. Commit all current uncommitted work to it: 20 modified files, plus the untracked `public/fonts/` and `src/components/ServicesIndex.astro`. Check first that nothing secret is staged.
2. **Working branch.** Create `redesign` from `baseline-before-redesign`, so the baseline stays an untouched snapshot.
3. **Docs.** Save this plan as `docs/REDESIGN-PLAN.md` and §5 as `docs/OWNER-CONTENT-CHECKLIST.md`.
4. **Start Phase 1** (§6): Home plus **one complete service page** (Application Modernization), deployed for owner review.

## Revisions from the owner/user review [C]

- **Two kinds of content:**
  - **(a) Draft copy** written from confirmed facts, styled normally: hero, service descriptions, About, How we work.
  - **(b) Visible `[NEEDS INPUT]` placeholders** only where text would otherwise be invented: stats, testimonials, client logos, case-study results, team.
  - A **"Show placeholder markers"** toggle, **off by default**.
- **Checklist split** into "Needed now" and "Needed before launch".
- **Phase 1** = Home plus one complete service page, for owner review **before** the remaining inner pages are built.
- **Contact form: 3 steps.**
- **Spark:** mainly for the active, focus and success states. The cursor-follow light is optional and subtle.
- **Display font: Plus Jakarta Sans only.** No Mona Sans.
- **Founded 2016** (the code currently says 2017; correct it).

## Revisions from the owner's checklist answers (Dec 2026) [C]

These override the sitemap, Home order and roadmap below where they conflict.

- **No client work is published:** no client logos, testimonials, project numbers or case studies.
  - `/work/` and `/industries/` are dropped from the sitemap, along with the Work and Industries nav items.
  - Home order is now: Hero → key facts → Services → Why APT → Process → CTA.
  - The key-facts strip shows confirmed facts only.
- **No team, team photos or certifications.** The About page will have no leadership section.
- **Healthcare** is the one confirmed industry. It appears as a key fact.
- **Technology lists are optional and off.** The tech-stack section is removed and service pages show no tech chips.
- **Footer legal line:** "APT Infosoft Pvt. Ltd." plus the Bengaluru address only (no CIN, GSTIN or registered office).
- **Logo:** there's no source file. `public/logo-dark.png` was generated from `logo.png` for dark mode.
- **Approved phrases:** "within 24 hours", "engineering leadership" and "security and compliance verification".
- **Still uses the old site's wording:** "minimal disruption".
- **Privacy:** the old site has no policy. It stays a placeholder until the owner sends text; this blocks launch.
- **Engagement models:** kept as drafted, pending owner confirmation.
- **Careers:** "Send us your CV for future roles", sent to info@.

## Context

The owner wants a full redesign and content refresh. It should be designed to the standard of leading IT-services sites, borrowing their **structure and patterns, not their look or wording**.
- All company-specific content is a placeholder until the owner supplies it.
- This is a **preview build** on GitHub Pages with `noindex`, to show the owner. It is not the launch.

**Already decided:**
- Hybrid structure.
- Light and dark themes: follow the system setting, plus a toggle.
- Brand taken from our own logo.
- No ⌘K palette.
- Cookie-free analytics, added later.
- Footer registration details as placeholders.

**Owner answers carried forward [C]:**
- Name **"APT Infosoft"**. Keep the tagline "Apt, Agile and Assured Solutions".
- An amber accent is fine if it looks good.
- **Direction A, "Calligraphic"** (built around the swash "i").
- **Theme toggle:** a sun/moon icon *button*, not a slide switch, and low-key.
- **"Start a project" form:** no pricing; ends with "we'll contact you"; no Calendly. The team confirms appointments by email.
- **Careers:** a "Send us your CV" page when there are no openings.
- **LinkedIn:** https://in.linkedin.com/company/apt-infosoft-pvt-ltd
- **Contact details confirmed:** US +1 678-389-2238 · IND +91-9902999224 · info@ and sales@ · 4th Floor Vista Pixel, Vista Spaces, Jakkuru Layout, Bengaluru 560092.
- Stay on GitHub Pages for now. Moving to aptinfosoft.com comes later; DNS access will be given when needed.
- A privacy policy exists; the text is still to be sent.

---

# Step 1: Current repository (summary)

| Item | State | Keep / replace |
|---|---|---|
| Stack | Astro 7 static, Tailwind 4, Preact island (contact form), sitemap, ClientRouter view transitions. gsap, lenis and ogl are installed but never used. | **Keep** the stack; remove the unused deps |
| Hosting/CI | GitHub Actions → GitHub Pages (`/NewWebsite` base). Quality checks: contrast, links, copy audit. | **Keep** |
| Pages | Home, Services hub plus 6 service pages, Why Apt, About, Careers, Contact, 404, motion-lab (dev page that ships to production) | Rebuild into the new sitemap; gate motion-lab |
| Sections | Hero, ModernizationSpotlight, PillarsScrollStory, MotionScrollStory, ServicesIndex, SdlcStepper, EngagementFit, StatementValues, CTABand, MotionDelivery | **Reuse logic** (SDLC, delivery motion, swash draw); restyle everything |
| Dead code | DeliverySection, Marquee, ServicesBento, ServicesTeaser, HeroSwoosh, hero-webgl.ts, mobile-nav.ts, constants/motion.ts | **Delete** |
| Content | `src/content/site.ts` (actually used) plus Zod collections and JSON that are never queried (they've drifted). `CONTENT.md` (old-site copy). | **Replace** with one owner-editable content layer (§4) |
| Styles | 6 brand tokens in `global.css`, but 513 hard-coded `[#hex]` classes and 0 token uses. Light only. | **Replace** with a token system for both themes |
| Logo | `public/main_logo2.png` (500×115 PNG, duplicated 3×). The traced swash-"i" path exists in 3 files. `public/logo.svg` is another brand's placeholder. | **Keep** the PNG for now and use the owner's vector when it arrives (owner said "YES"); centralise the swash path |
| Real facts | Phones, emails, Bengaluru address, LinkedIn, 6 service names, T&M / Fixed Price engagement models, onsite-offshore delivery, Apt/Agile/Assured pillars | **Reuse** as confirmed content. Everything else becomes a placeholder. |
| SEO | Global `noindex, nofollow` (now **intended** for the preview). Domain hard-coded in 5+ places. | Make both driven by environment variables |
| Form | Web3Forms. Falsely reports success when the key is missing. | Keep the service; fix the false success |
| Tests | Playwright (3 specs, 5 browsers), motion unit tests, Lighthouse/axe scripts. Reports are stale. | Keep and extend |
| Docs | README and HANDOVER are out of date | Rewrite at the end |

---

# Step 2: Reference teardown

**Fetched [C]:** Thoughtworks, Netguru, STX Next, 10Clouds (A: services companies); Linear, Vercel, Stripe (B: design benchmarks).
**Skipped:** EPAM and Globant (both returned HTTP 403 Forbidden).
**Limits:** the fetch tool returns text only. Layout, typography, colour, motion and hover states **could not be observed** on any site. Group B findings cover only structure, copy density and interaction patterns visible in the markup. Visual-polish principles below are marked **[A]**.

## 2.1 Teardown table

| Site | Hero approach | Navigation | How services are shown | Proof | CTA strategy | Standout pattern | Weakness to avoid |
|---|---|---|---|---|---|---|---|
| **Thoughtworks** (large) | Outcome-framed positioning line, short eyebrow, **one CTA** ("Bring us your challenge"), client-name strip right below | Not visible in the text | 3 outcome-grouped pillars (1–2 lines each), then service pages with 4 sub-offerings | Client strip; 3 outcome-led case cards with a metric headline; analyst badge; partner logos; stat headlines on service pages | ~1 per section plus a closing band | **Every sub-offering is paired with a linked proof item**; case study opens with a "Key outcomes" block | Slogan headlines, jargon, generic "Learn more" links |
| **Netguru** (mid-large) | Vertical positioning, logo row ("Trusted by"), one primary CTA "Estimate project" | 6 items; a huge 60+-link Services mega menu | Long index in 6 themed blocks: intro → 3 case cards → service cards | Logo grids, stat tiles, 6 quotes with photo and title, awards and certificates near the footer | "Estimate project" ×3 plus "Get in touch" | Case study: **metric tiles at the top**, numbered challenge, tech stack, **a named person to contact** at the end | Mega menu too big to scan; one repeated card pattern |
| **STX Next** (mid) | Consultative positioning, one CTA anchored to the form, logo wall below | ~70-link mega menu, Industries, Portfolio, "Let's talk" button | Numbered offerings, each **Challenge / How we deliver / Examples**; a competence map; FAQ on timelines | Logo wall, stat strip, 3 testimonials, Clutch badge, ISO and partner badges | "Get in touch" / "Book a Discovery Call" / "Let's talk" | **Case-study metadata block** (client, industry, services, stack, team) → challenge → solution → numbered impacts | Over-deep nav; a duplicated or broken industry link |
| **10Clouds** (mid, closest to our size) | Vertical positioning, one CTA, partner logos plus a **stat strip in the hero** | Sectors (with one-line descriptions), Services, Clients, How we work, "Contact us" button | Flat list of 15 cards: icon, 1–2 lines, "Learn more" | Clutch rating, award block, client logos, impact cards, quotes, **leadership cards with LinkedIn** | 5 different CTA labels | **4-stage "How we work" with a named deliverable per stage** | Too many CTA labels; flat mixed list; repeated testimonials |
| **Linear** (design) | **9-word, sentence-case H1**, a badge above, social-proof line below; 2 CTAs | Not visible | Numbered 4-step flow (Intake → Plan → Build → Review) | Customer count top and bottom; **quote pairs placed between feature blocks** | **2 labels, repeated consistently** | Terse **two-part H2s** ("Claim. Explanation.") | Jargon; stacked "Beta" tags |
| **Vercel** (design) | Not confirmable (markdown version) | Not visible; a catalogue of dozens of links | Numbered 3-step "how it works" | 3 one-line customer outcomes; an ecosystem metric | Contact sales / Pricing | **FAQ written as real buyer questions** | Link density reads like a sitemap |
| **Stripe** (design) | **7-word tagline + ~20-word subhead**; 3 CTAs | Products, Solutions, Developers, Resources, Pricing (very large menus) | **Bento cards** with product UI inside | Logo marquee; stat row; **case accordion with 3 metrics plus "Products used"**; quotes | Hero CTAs plus a **closing twin card** | **Photography that carries the brand shape** (parallelograms in real scenes, according to the alt text) | ~10 sections; repeated stats; a news carousel on the home page |

## 2.2 Synthesis

**Common patterns: the baseline we must meet**
1. A **positioning hero with one primary CTA**, and proof directly under it (logo strip or stat strip). All 4 services companies [C].
2. **Client logos plus a stat strip plus testimonials with name and title.** All 4 [C].
3. **Outcome-led case-study cards on the home page**, with a metric in the headline. Thoughtworks, Netguru, 10Clouds [C].
4. A **numbered process** of 3–4 stages. 10Clouds, Linear, Vercel, STX Next [C].
5. **The same short CTA label repeated** and a **closing CTA band**. All [C].
6. Case-study pages that open with **metrics or key outcomes** and a **metadata block**. Netguru, STX Next, Thoughtworks [C].
7. Industries as a top-level entry point. STX Next, 10Clouds [C].

**Differentiators: where we stand out**
1. **Proof next to the claim.** Each service lists its sub-capabilities, each linked to a case study (Thoughtworks). This is more credible than a logo wall alone.
2. **A named human contact** on case studies and the contact page (Netguru), instead of a faceless form.
3. **Challenge / How we deliver** structure on every service page (STX Next): it reads as engineering, not marketing.
4. **A deliverable named at each process stage** (10Clouds). It makes "how we work" concrete.
5. **A brand shape carried into the visuals** (Stripe). For us that's the **Swash Line and the 8° lean**, which no reference has.
6. **Restraint:** 7–9-word headlines, two-part H2s, 2 CTA labels (Linear, Stripe). Each of these has a counter-example among the references.
7. **Buyer-question FAQ** (Vercel, STX Next): it answers timeline and engagement questions without pricing.

**Anti-patterns: what looks generic (avoid)**
- Mega menus with 35–70 links (Netguru, STX Next, Stripe). Ours has **6 services, one simple panel**.
- 4–5 different CTA labels (10Clouds). Ours has **one primary ("Start a project") and one secondary ("See our work")**.
- Slogan or jargon headlines ("Be courageous", "agentic…").
- Repeated testimonial or stat blocks; news carousels on Home; ~10+ section home pages.
- "Learn more" / "Read now" as link text: ours always names the destination.
- Flat lists mixing unrelated services; awards buried in the footer with no context.

---

# Step 3: Our blueprint

## 3.1 Sitemap

```
/                              Home (single scroll)
/services/                     Services index
/services/{6 slugs}/           One page per service  (confirmed names [C])
/industries/                   ONE page (not one per industry) → [change, see below]
/work/                         Case studies index
/work/{slug}/                  Case-study template (2–3 placeholder entries)
/how-we-work/  ✱ added         Process + engagement models + delivery model
/about/                        Story, pillars, leadership, values
/careers/                      Open roles or "Send us your CV"
/contact/                      "Start a project" form + offices
/privacy/  /terms/             Legal (privacy text owner-supplied; terms [NEEDS INPUT])
/404
```

**Changes from the brief, with reasons:**
- **+ `/how-we-work/`.** We already have **confirmed real content** for it: T&M and Fixed Price, onsite-offshore delivery, SDLC. Every strong reference treats the process as a destination (10Clouds' "How we work" sits in its main nav). It replaces `/why-apt/` (redirected).
- **Industries as one page, not a page per industry.** We don't know the owner's verticals yet. One page with placeholder industry tiles avoids 6 thin pages. It can split later if the content justifies it.
- **Header nav:** Services ▾ (one simple 6-item panel) · Industries · Work · How we work · About · Careers · ☀/☾ · **[Start a project]**.

## 3.2 Home section order

| # | Section | Content status | Reference pattern |
|---|---|---|---|
| 0 | **Preview banner** "Design preview: content is placeholder" | — | Brief requirement |
| 1 | **Hero:** 7–9-word positioning line, ~20-word subhead, 1 primary + 1 secondary CTA; the swash draws itself | Placeholder headline (owner approves) | Thoughtworks / Linear / Stripe hero length and one primary CTA |
| 2 | **Proof strip:** 6–8 client-logo tiles, plus 3–4 `[00+]` stats | Placeholder | Thoughtworks client strip; 10Clouds stats in the hero |
| 3 | **Services bento:** 6 tiles, modernization larger | Names [C], copy placeholder | Stripe bento; Thoughtworks outcome grouping |
| 4 | **Why APT:** 3 differentiators (Apt · Agile · Assured as the frame) | Pillar names [C], proof points placeholder | Netguru "Why"; our own tagline |
| 5 | **Process:** 4 numbered stages, each with a named deliverable; scroll-driven | Stages [A], deliverables placeholder | 10Clouds 4-stage; Linear numbered flow |
| 6 | **Industries:** 4–6 tiles | Placeholder | STX Next / 10Clouds sector tiles |
| 7 | **Tech stack:** grouped grid (frontend / backend / cloud / data / QA) | Placeholder | STX Next competence map, simplified |
| 8 | **Case studies:** 2–3 cards, metric headline plus tags | Placeholder | Thoughtworks / Netguru outcome cards |
| 9 | **Testimonials:** 2 quotes, set *between* sections, not as a carousel | Placeholder | Linear quote pairs; Netguru name and title |
| 10 | **Final CTA:** twin card "Start a project" / "Email us directly" | Contact details [C] | Stripe closing twin card |

That's 10 content sections, under the ~10+ that made Stripe and 10Clouds feel long. Each section has one job.

## 3.3 Inner page templates

| Template | Structure | Inspired by |
|---|---|---|
| **Service page** | Breadcrumb → H1 plus a one-line outcome → **The challenge** (3 bullet pains) → **How we deliver** (3–5 sub-capabilities, each with an optional linked case study) → Engagement options (T&M / Fixed, linked to How we work) → Tech used → Related case study → FAQ (3–5 buyer questions) → CTA band | STX Next Challenge/How; Thoughtworks proof per offering; Vercel FAQ |
| **Case study** | **Metadata block** (client or anonymised, industry, services, stack, duration, team size) → outcome headline → **3 metric tiles** → Challenge → Solution (numbered steps) → Results → Quote → "Talk to [named contact]" → Next case | STX Next metadata; Netguru metric tiles and named contact; Thoughtworks key outcomes |
| **About** | Story → Apt/Agile/Assured → stats → **leadership cards** (photo, role, LinkedIn) → offices → careers teaser | 10Clouds leadership; Netguru stats |
| **Careers** | Why work here → open roles **or** an empty state "No open roles right now. Send us your CV" (owner's choice [C]) → hiring process → CV mailto/form | Owner decision |
| **How we work** | 4-stage process → engagement models (T&M incl. single blended rate / Fixed Price by milestone [C]) → onsite-offshore delivery (reusing the existing motion) → FAQ | 10Clouds; old-site content |
| **Industries / Work index** | Intro → filterable grid (by industry or service, using a CSS/`:has()` filter with minimal JS) | STX Next sector-tagged cards |
| **Legal** | Long-form prose layout | — |

## 3.4 Brand system (from the logo)

**Logo facts [C]:**
- "APT": heavy oblique caps in `#0088cc`. "infosoft": navy `#003074`. Joined by a calligraphic **swash "i"** with a teardrop dot. Italic tagline.

**Colour tokens** (OKLCH; hex shown for the anchors):

| Token | Light | Dark |
|---|---|---|
| `surface` | `#ffffff` | navy-950 `oklch(15% .03 258)` (never pure black) |
| `surface-alt` | ice `#eef7fd` `oklch(97% .013 237)` | navy-900 `oklch(20% .04 258)` |
| `surface-brand` | ink `#0070a8` `oklch(52% .122 241)` | navy-800 plus a sky rim light |
| `text` | navy `#003074` `oklch(33% .127 259)` (12.5:1) | `oklch(95% .01 240)` |
| `text-muted` | neutral-600 (hue 250) | neutral-300 |
| `accent` (links, buttons) | ink `#0070a8` (5.4:1) | sky-300 (≥4.5:1 on navy-950) |
| `accent-display` (large type, graphics only) | APT blue `#0088cc` (3.9:1, **never body text**) | sky-400 |
| `spark` (amber, the owner approved "if good") | `oklch(78% .15 75)` for the swash dot, highlights, focus ring | same, with a soft glow |
| `border` | `#d4e8f7` | white at 10% |
| `placeholder` | a hatched neutral-100 pattern plus a dashed border | neutral-800 hatch |

- Full 50–950 ramps for **sky** (hue 241) and **navy** (hue 259). Neutrals tinted toward hue 250.
- The **dark-mode logo** needs a reversed version (navy → near-white). If the owner's file has none, it's in the checklist.

**Type** (variable fonts, self-hosted):
- **Plus Jakarta Sans only** (decided) for UI, body and display. It's already self-hosted, and its oblique italic echoes the logo. Display uses weight 700–800 with tight tracking; headline emphasis uses the italic.
- **JetBrains Mono** (subset) for metadata blocks, stats and tech tags.
- Fluid scale: 1.25 ratio, 7 steps, as tokens only.

**Spacing:** 4px base on an 8px rhythm (the existing grid [C]); 12-column grid, 1200px container; fluid section padding.
**Radius:** `sm 6` / `md 14` / `pill`. **Elevation:** 4 navy-tinted shadow levels in light mode; lighter surfaces plus a rim light in dark mode.
**Motion:**
- "Lean forward": entrances move along the 8° vector.
- One easing family: `expoOut` and `quartInOut` (already in `src/motion/ease.ts`).
- Durations of 160/280/480 ms.
- CSS `animation-timeline` for scroll effects, with the existing IntersectionObserver as the fallback.
- Every effect has a static end state under `prefers-reduced-motion`.

**Signature motif: the Swash Line.**
- The traced swash "i" becomes one continuous stroke:
  - it draws in the hero
  - it threads the Process stages
  - it underlines the active nav item
  - it is the form progress bar
- The **amber teardrop "spark"** is used mainly for **active states** (current nav item, active process step), the **focus ring** and **success states**. A cursor-follow light is **optional and very subtle**: precise pointers only, off under reduced motion, and droppable without loss.
- Paired with **8° slanted section edges**. This is the equivalent of Stripe's parallelogram, but taken from our own logo.

**Visual-polish principles [A]**, inferred from the benchmarks' structure (I couldn't see their pixels):
- Short headlines and two-part H2s.
- Generous white space.
- One idea per section.
- Product or diagram visuals instead of stock photos.
- A strict 2-label CTA system.

## 3.5 Component library

| Component | Purpose / variants | Reuses |
|---|---|---|
| `Header` | Sticky; Services panel (6 items); mobile drawer; ThemeToggle; primary CTA | `Header.astro` logic (shrink, drawer) |
| `Footer` | Nav, offices, LinkedIn, registration placeholders, © | `Footer.astro` copy buttons |
| `PreviewBanner` | Shown when `PUBLIC_PREVIEW=true`; dismiss for the session only | New |
| `Hero` | Home variant (swash draw) / inner-page variant (compact) | `Hero.astro` swash animation |
| `ServiceCard` | Bento-large / bento-small / list | New (replaces ServicesIndex) |
| `CaseStudyCard` | Metric headline, tags, image placeholder | New |
| `LogoStrip` | 6–8 grey "Client logo" tiles → real SVGs later | New |
| `StatBlock` | Value plus label; shows `[00+]` while a placeholder | New |
| `Testimonial` | Quote, name, title, company, optional photo | New |
| `ProcessStep` | Number, title, deliverable; Swash Line connector | `SdlcStepper` interaction (fix its static caption) |
| `IndustryTile`, `TechStackGrid`, `FAQ` (`<details>`), `MetaBlock`, `Breadcrumbs` | Supporting components | New / existing breadcrumbs |
| `CTABand` | Twin-card variant plus a slim variant | `CTABand.astro` |
| `ContactForm` | **3 steps:** (1) service(s) needed plus project stage (new idea / legacy system / live product) → (2) engagement preference (T&M / Fixed / not sure) plus timeline → (3) name, email, company, message. No pricing; ends with "we'll contact you to confirm a call". Progress = Swash Line. Honest success and error states. Works as a single form without JS. | `islands/ContactForm.tsx` (Web3Forms) |
| `MarkerToggle` | "Show placeholder markers" switch inside the preview banner. **Off by default**; saved in localStorage; sets `data-show-markers` on `<html>` | New |
| `ThemeToggle` | **Sun/moon icon button** (not a switch), `aria-pressed`, saved in localStorage, no-flash inline script | New |
| `Placeholder`, `ImagePlaceholder` | See §4 | New |

---

# Step 4: Placeholder system

**One content layer, separate from the design** [A: recommended]:
- `src/content/site.yaml` holds global content: company, contact, nav, footer, home sections, stats, testimonials, logos.
- `src/content/services/*.md`, `work/*.md`, `industries/*.md` and `team/*.md` each hold Markdown with frontmatter.
- **Why YAML/Markdown instead of JSON:** non-developers can edit it safely; no trailing-comma failures; comments can explain each field.
- Each file is validated by **Zod schemas in Astro content collections**. A missing field gives a plain-English build error.
- The existing `site.ts` and the unused JSON collections are merged into it, giving a single source.

**Two kinds of content** (approved):

| Kind | Used for | How it renders |
|---|---|---|
| **(a) Draft copy** | Hero, service descriptions, About, How we work. Written **only from confirmed facts** (old-site content, owner answers, founded 2016) | Normal styling. Each item is tagged `status: draft` in the content file, so the owner can see what to approve. No visual marker. |
| **(b) Placeholder** | Stats, testimonials, client logos, case-study results, team, and anything else that would otherwise be invented | `[NEEDS INPUT: …]` content. **Markers are hidden by default**, so the slot renders as a neutral, realistic-length block. The **"Show placeholder markers"** toggle reveals the amber outline and "Needs input" tag. |

**Marker convention.** Every type-(b) placeholder is a string such as:
```
"[NEEDS INPUT: client testimonial, 30–40 words]"
```
- It states **what** is needed and **how long** it should be, so the layout is tested with realistic text. **No lorem ipsum.**
- The `<Placeholder>` component detects the prefix:
  - **Markers off (default):** it renders a calm neutral block or text describing the slot.
  - **Markers on:** it adds a dashed amber outline plus a "Needs input" tag. This is visible in both themes.
- The placeholder text itself is written at realistic length (e.g. a ~35-word neutral description of what a testimonial says), so the layout is tested at real size.

**Images:** `<ImagePlaceholder ratio="16:9" label="Team photo: 4–6 people, office, landscape" />`.
- A brand-tinted hatched block at the **final aspect ratio**.
- No stock photos and no fake people.
- Uses `aspect-ratio`, so there's no layout shift when real images arrive.

**Client logos:** grey tiles reading "Client logo", in a fixed count (6–8). Never real company logos.

**Stats:** rendered as `[00+]` with a label placeholder, e.g. `[00+] [NEEDS INPUT: metric label, 2–4 words]`. Never sample numbers.

**Preview banner:** "Design preview: content is placeholder" at the top of every page while `PUBLIC_PREVIEW=true`. The same flag keeps `noindex` on.

**Tooling** [A]:
- A build script, `scripts/placeholders.mjs`, scans the content for `[NEEDS INPUT` and writes a **live count by page**.
- It can regenerate the owner checklist's "still missing" list.
- **Launch gate:** a production build (`PUBLIC_PREVIEW=false`) **fails** if any placeholder remains.

---

# Step 5: Owner content checklist

See [OWNER-CONTENT-CHECKLIST.md](OWNER-CONTENT-CHECKLIST.md). It has two parts: **Part 1, Needed now** (items 1–5) and **Part 2, Needed before launch** (items 6–28).

---

# Step 6: Roadmap

| Phase | Deliverable | Effort | Depends on |
|---|---|---|---|
| **1. Brand system + Home + one service page** | Baseline commit and `redesign` branch. Delete dead code and deps (gsap, lenis, ogl). Environment flags (`PUBLIC_PREVIEW`, `SITE_URL`). Token system (light/dark) replacing all hex classes. Content layer plus Zod (draft vs placeholder). Placeholder components plus MarkerToggle. PreviewBanner. ThemeToggle (sun/moon). Header/Footer (© 2016–year). **Full Home** plus **one complete service page (Application Modernization)**, deployed to GitHub Pages with noindex. **→ Owner review milestone.** | L (6–8 d) | — |
| **2. Remaining inner pages** | Services index plus the other 5 service pages, Work index plus 2–3 case-study placeholders, Industries, How we work, About, Careers, Contact (3-step form), Privacy/Terms, 404 | L (6–8 d) | Owner approves the Phase 1 preview |
| **3. Owner fills in content** | Completed checklist (§5) plus asset files; the placeholder count report tracks progress | Owner: 1–3 wk | Phase 2 preview link |
| **4. Content swap + copy polish** | Real content in the YAML/Markdown files; headline and copy edits; real logos and photos optimised (AVIF/WebP); vector logo plus dark variant; owner approves the copy | M (3–5 d) | Phase 3 |
| **5. QA** | Lighthouse ≥ 95 (perf) and 100 (a11y, best practices, SEO) per route; axe with 0 violations in **both themes**; WCAG 2.2 AA (focus not obscured, target size); reduced motion; Playwright on 5 browsers; real iOS/Android; keyboard and screen-reader pass; LCP ≤ 1.8 s, CLS ≤ 0.05, INP ≤ 150 ms, JS ≤ 35 KB gz per page | M (3 d) | Phase 4 |
| **6. Launch prep** | Final host (GitHub Pages, or revisit for real 301s); `aptinfosoft.com` domain plus CNAME; legacy URL redirect map; `PUBLIC_PREVIEW=false` (removes banner and noindex, enables the placeholder gate); cookie-free analytics; Search Console plus sitemap; JSON-LD (Organization with LinkedIn `sameAs`, Service, BreadcrumbList) | S–M (2 d) | DNS access; zero placeholders |

**Risks**
- **Launching with leftover placeholders:** prevented by the build gate.
- **GitHub Pages can only redirect with meta refresh**, which passes less search ranking for old URLs. Revisit the host at Phase 6.
- **The token migration touches every component**, so there's a regression risk. Playwright visual specs reduce it.
- **Reference findings are text-only.** The visual quality bar is our own judgement, to be validated in the Phase 1 owner review.

## Verification (during implementation; nothing tested yet)

- `pnpm build` passes in preview mode. A production-mode build **fails** while placeholders exist (this proves the gate works).
- `pnpm test` (Playwright) plus new specs: preview banner visible, theme toggle persists with no flash, every placeholder renders visibly, no layout shift on image placeholders.
- `check-contrast` in both themes; `check-links`; `scripts/audit.mjs` (Lighthouse and axe) against the Phase 5 budgets.
- Manual review of the deployed GitHub Pages preview on desktop and mobile, in light and dark mode.

---

## Decisions needed from the owner

- [ ] Approve the sitemap, including **adding `/how-we-work/`** and **one Industries page** (not one per industry)
- [ ] Approve the Home section order (§3.2)
- [ ] Approve the amber "spark" accent once seen in the Phase 1 preview
- [ ] Approve the content-file approach (YAML/Markdown the owner or team can edit)
- [ ] Return checklist **Part 1 (Needed now)** before the Phase 1 review; **Part 2** before Phase 4
- [ ] Review the draft copy (hero, Modernization page) in the Phase 1 preview
- [ ] Hosting at launch: stay on GitHub Pages (meta-refresh redirects) or revisit

Already decided: Jakarta-only font; 3-step form; commit the current work to `baseline-before-redesign`.
