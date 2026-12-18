---
name: pressrelease-md
description: Turn the facts of an announcement into a professional press release, as print-ready A4 or US Letter HTML or PDF, plus a plain-text email version and a Markdown version. Use when the user wants a press release, a news release, a media announcement or an embargoed announcement for a launch, a grant, an exhibition, an event or a research result.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/pressrelease-md/
  repository: https://github.com/isatimur/pressrelease-md
---

# pressrelease-md

Turn the user's facts into one press release: release line or embargo, headline, subhead, dateline, story, quotes, "About" boilerplate, media contact and the `###` end mark. The output is print-ready HTML (and PDF when Playwright is installed), a plain-text email version and a Markdown version.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/pressrelease-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/pressrelease-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/pressrelease-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/pressrelease-md.mjs`.

## Rules

- **Never invent facts.** Use only the names, titles, dates, prices, figures and places the user gives. Ask for what is missing.
- **Never invent a quote.** A quote must be words the person said or approved. If the user has none, leave `quotes` out and say that a quote would help.
- **Keep the user's words.** Fix spelling, tighten sentences and put the news first. Do not add claims, superlatives or statistics.
- **Keep the user's files.** Do not overwrite or delete their notes or JSON.
- Write in the user's language. Set `lang` so dates and fixed words match; Arabic, Hebrew, Persian and Urdu read right to left.
- Use the third person and the inverted pyramid: who, what, when, where and why in the first paragraph.

## Workflow

### 1. Collect the facts

Ask in one message for what you do not have yet:

- the organisation, and what it does in one sentence (the boilerplate)
- the news in one sentence (the headline) and the key details
- the city and the release date (the dateline)
- whether it is embargoed, and until when (date, time and time zone)
- quotes, each with the speaker's name and title
- a media contact: name, role, email or phone
- the paper: `a4`, or `letter` for the US and Canada

If the user says "no questions", take the defaults: immediate release, `wire` theme, paper `a4`, no quotes. Say which defaults you took, and list what is missing.

### 2. Write the JSON

Write `release.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "organisation": "Kestrel Row Bikes",
  "headline": "Kestrel Row launches the Hollin, a folding cargo bike for narrow streets",
  "dateline": { "city": "Leeds", "region": "England", "date": "2027-03-09" },
  "body": "Kestrel Row Bikes today introduced the Hollin...\n\nThe Hollin folds at the middle of the frame...",
  "quotes": [{ "text": "We started with the hallway and drew the bike around it.", "name": "Marta Oyelaran", "title": "Co-founder" }],
  "boilerplate": "Kestrel Row Bikes is a small bicycle maker in Leeds, England.",
  "contact": { "name": "Hannah Ostrowski", "email": "press@example.com" }
}
```

In `body`, a blank line starts a paragraph, and lines that start with `- ` form a list. Do not type the dateline or quotation marks: the engine adds them. Keep the headline under 90 characters.

### 3. Validate

```bash
node "ENGINE" validate release.json
```

Fix every error and run it again. Read the warnings: a long headline, a missing dateline, a missing contact or boilerplate, a short body, and an embargo in the past. Fix each one or tell the user why you left it.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise pick the three themes that fit the organisation (see [references/themes.md](references/themes.md)), render them side by side, and ask the user to choose.

```bash
node "ENGINE" preview release.json --themes wire,launch,civic --out release-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

### 5. Render

```bash
node "ENGINE" render release.json --theme wire --paper a4 --out release.html
node "ENGINE" render release.json --format text --out release.txt
node "ENGINE" render release.json --format md --out release.md
```

Open `release.html`. To print: margins "Default", "Background graphics" on, scale 100%. Chromium also draws the running header ("continued") and the "Page 2 of 3" footer.

`node "ENGINE" pdf release.html --out release.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print to PDF from Chrome or Edge instead.

The text version is a 72-column email body that starts with a Subject line. Use `--width 60` for a narrower column.

## Report back

Tell the user the output paths, the theme and paper, the page count if you made a PDF, and any warnings. List what you could not fill in (for example "no quote yet"). Keep it short.

## Troubleshooting

- **No running header or page numbers.** The browser does not draw page margin boxes. Print from Chrome or Edge, or run `pdf`.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **The last page holds only a few lines.** Trim a paragraph or pick another theme. `launch` and `civic` are the most compact.
- **The embargo warning is wrong.** The time zone decides. Use an IANA name such as `Europe/London`.

## Related skills

When the job grows past pressrelease-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/pressrelease-md.

- `onepager-md`, when the press kit needs a one-page sales sheet: `/plugin install onepager-md@artifacts`
- `newsletter-md`, when the news goes out to subscribers too: `/plugin install newsletter-md@artifacts`
- `changelog-md`, when the release is a software release with notes: `/plugin install changelog-md@artifacts`

From other collections:

- `product-launch-video` from heygen-com/hyperframes, when the launch needs a short video: `npx skills add heygen-com/hyperframes --skill product-launch-video`
