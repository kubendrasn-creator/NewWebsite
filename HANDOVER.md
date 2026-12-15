# Handover guide: APT Infosoft website

For whoever maintains the site after the redesign. Developer setup and commands are in [README.md](README.md).

## Where things stand

- The redesigned site is live on the preview address: https://kubendrasn-creator.github.io/NewWebsite/
- It is still a **preview**: search engines are told not to index it.
- The copy is a draft awaiting owner approval. [docs/COPY-DECK.md](docs/COPY-DECK.md) lists every change, the claims the owner must confirm (⚑) and the answers drafted without owner input.
- No `[NEEDS INPUT]` placeholders remain.

### Open items

| Item | Who | Notes |
|---|---|---|
| Contact form key | Owner / admin | Without `PUBLIC_WEB3FORMS_KEY` the form opens the visitor's email app instead of sending. See [Contact form](#contact-form). |
| Founding year | Owner | Site says 2016, LinkedIn says 2011. Check the incorporation date on the MCA portal, then make both match. |
| Copy approval | Owner | Section A (15 items) and section B (6 drafted answers) of the copy deck. |
| Case studies, founder profile | Owner | The biggest trust gains. Service pages already support a `relatedWork` entry. |
| Privacy policy | Owner | Advisable because the form collects names and emails. Not built yet. |
| Custom domain and indexing | Owner + developer | See [Going live](#going-live-on-aptinfosoftcom). |

## Editing content

All copy is in `src/content/`. Edit the files there, push to `master`, and the site rebuilds automatically. `src/content/README.md` explains the file format and the rules that keep the build working.

| To change… | Edit |
|---|---|
| Home page | `src/content/home.yaml` |
| A service page | `src/content/services/<slug>.md` (frontmatter only) |
| How we work, Industries, About, Careers, Contact, 404, Services overview | `src/content/pages/<page>.yaml` |
| Phones, emails, address, engagement models | `src/content/company.yaml` |
| Menu, footer, buttons, form labels and messages | `src/content/ui.yaml` |

Every file is checked against a schema (`src/content.config.ts`). If a field is missing or misspelt, the build fails with a message naming the file and field, and the live site stays as it was.

**Common tasks**

- **Add an industry:** add an entry under `sectors` in `pages/industries.yaml`. List the services that apply by their slug.
- **Add related work to a service:** add a `relatedWork` block to the service's frontmatter. The section only appears when it exists.
- **Change the home headline:** edit `hero` in `home.yaml`, then run `node scripts/generate-og-image.mjs` so the share image (LinkedIn, WhatsApp) matches. Update the text inside that script too.
- **Change the founding year:** it appears in `home.yaml` (eyebrow and stats), `pages/about.yaml`, the footer blurb in `ui.yaml`, `company.yaml`, and the share image script.

Before publishing, run `pnpm build` and the checks in the README. `pnpm copy-audit` rejects invented claims and banned buzzwords.

## Contact form

The form sends through Web3Forms when a key is configured:
1. Create a free access key at web3forms.com, using the inbox that should receive enquiries.
2. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**, named `PUBLIC_WEB3FORMS_KEY`.
3. Re-run the deploy: **Actions → Deploy to GitHub Pages → Run workflow**.
4. Send a test enquiry from the live Contact page.

## Going live on aptinfosoft.com

Do this only after the owner has approved the copy.

1. **Build settings:** in `.github/workflows/deploy.yml`, add these to the `env:` of the *Build Astro Site* step (and the quality job's build):
   ```yaml
   SITE_URL: https://aptinfosoft.com
   BASE_PATH: /
   PUBLIC_PREVIEW: 'false'
   ```
   `PUBLIC_PREVIEW: 'false'` removes `noindex`, opens `robots.txt` and makes the build fail if any placeholder remains.
2. **Domain file:** create `public/CNAME` containing `aptinfosoft.com`.
3. **DNS:** at the domain registrar, point the domain at GitHub Pages (A records for the apex domain, CNAME for `www`), following GitHub's "Managing a custom domain" guide.
4. **GitHub:** **Settings → Pages → Custom domain** → `aptinfosoft.com`, then tick **Enforce HTTPS**.
5. **Redirects:** old addresses (`/about-us.html`, `/contact-us.php`, …) are already mapped in `astro.config.mjs` and start working at the root domain.
6. **Search engines:** add the domain to Google Search Console and submit `https://aptinfosoft.com/sitemap-index.xml`.
7. **Tests:** the Playwright tests and screenshot specs assume `/NewWebsite/`. Update `baseURL` in `playwright.config.ts` and the hard-coded `/NewWebsite/` URLs in `e2e/` and `scripts/audit.mjs`.

## Brand rules

- Colours, type, spacing and motion are tokens in `src/styles/global.css`. Use the semantic tokens (`--fg`, `--bg`, `--accent`, `--surface`, …) so both themes keep working.
- The Swash Line (`src/brand/swash.ts`) and the 8° slant are the brand motifs.
- Every animation must have a reduced-motion fallback.
- No invented facts: no client names, logos, testimonials, statistics or certifications unless the owner has provided them.
