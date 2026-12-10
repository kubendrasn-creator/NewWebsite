# Editing website content

All text and data on the redesigned pages live in this folder. You never need to
touch the design files to change wording.

| File | What it controls |
|---|---|
| `company.yaml` | Company name, tagline, founding year, phones, emails, office address, LinkedIn, footer registration details, engagement models |
| `home.yaml` | Every section of the Home page, top to bottom |
| `services/*.md` | One file per service page: the top part (between `---` lines) holds the structured fields; the text below it is the "Overview" |

## Two kinds of content

- **Draft text** is written only from facts the owner has confirmed. It looks finished but still needs the owner's approval (`status: draft`). When approved, change it to `status: approved`.
- **Placeholders** look like `"[NEEDS INPUT: client testimonial, 30–40 words]"`. They mark anything that would otherwise be made up. Replace the whole thing, brackets included, with the real content. Numbers that are still missing look like `"[00+]"`.

To list any placeholders that remain, run `pnpm placeholders`. The production build fails while any are left.

## Rules that keep the site working

- Keep the indentation (spaces) exactly as it is. YAML depends on it.
- Put text containing a colon (`:`) inside double quotes.
- `pnpm placeholders` lists every placeholder that is still left, file by file.
- A production build (`PUBLIC_PREVIEW=false`) **refuses to build** while any placeholder remains, so nothing unfinished can go live by accident.
