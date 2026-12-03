# pressrelease-md

[![CI](https://github.com/isatimur/pressrelease-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/pressrelease-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/pressrelease-md)](https://github.com/isatimur/pressrelease-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/pressrelease-md/)

Turn a short JSON file into a press release that reads and prints like a pro.

![Page one of a product launch release in the launch theme](site/shots/launch.jpg)

pressrelease-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/pressrelease-md/

## What it does

- Builds the standard structure: release line or embargo, headline, subhead, dateline, story, quotes, "About" boilerplate, media contact and the `###` end mark.
- Prints on A4 or US Letter. Long releases run over several pages with a "continued" running header and "Page 2 of 3" footers.
- Writes a plain-text version for the email body and a Markdown version too.
- Warns about a long headline, a missing dateline and an embargo already in the past.
- Ships five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/pressrelease-md
/plugin install pressrelease-md@pressrelease-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/pressrelease-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/pressrelease-md render release.json --out release.html
```

## Ask your agent

> Draft a press release for our folding cargo bike launch on 9 March, embargoed until 9am. Two quotes from the founders, and our press contact at the end.

The skill will:

1. Ask for the facts it does not have yet.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show your release in three themes, so you can pick one.
5. Render the page, the email text and the Markdown.

The skill never invents names, figures or quotes.

## Themes

| | | |
| --- | --- | --- |
| ![Wire theme](site/shots/wire.jpg) **wire**: newswire classic | ![Launch theme](site/shots/launch.jpg) **launch**: startup crisp | ![Civic theme](site/shots/civic.jpg) **civic**: nonprofit warm |
| ![Gallery theme](site/shots/gallery.jpg) **gallery**: arts editorial | ![Gov theme](site/shots/gov.jpg) **gov**: government formal | ![Page two of a release with the continued header](site/shots/continued.jpg) **page 2**: the continued header |

More in [skills/pressrelease-md/references/themes.md](skills/pressrelease-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/pressrelease-md.mjs <command>`.

```text
pressrelease-md validate <release.json>
pressrelease-md render   <release.json> [--format html|text|md] [--theme wire|launch|civic|gallery|gov] [--paper a4|letter] [--out file]
pressrelease-md preview  <release.json> [--themes a,b,c] [--out previews.html]
pressrelease-md pdf      <release.html> [--out release.pdf]    # only when Playwright is installed
pressrelease-md themes
```

The input format is in [skills/pressrelease-md/references/schema.md](skills/pressrelease-md/references/schema.md) and [schema/pressrelease-md.schema.json](schema/pressrelease-md.schema.json). The five examples in [examples/](examples/) are fictional: invented organisations and people, example.com addresses and reserved phone numbers.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints in 1 to 3 pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright and pdftoppm)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
