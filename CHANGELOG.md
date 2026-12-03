# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `pressrelease-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing facts, writes a JSON file, validates it, shows three theme previews and renders the release.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- The standard press-release structure: release line or embargo (date, time, time zone), headline, subhead, dateline, body, quotes with attribution, "About" boilerplate, media contact and the `###` end mark.
- Print-ready HTML for A4 and US Letter. Long releases run over several pages with a "continued" running header and "Page 2 of 3" footers.
- Plain-text (email) and Markdown versions through `render --format text` and `render --format md`.
- Checks that warn about a long headline, a missing dateline, a missing contact or boilerplate, and an embargo in the past.
- Five themes: `wire`, `launch`, `civic`, `gallery` and `gov`.
- Fixed words in English, German, French, Spanish, Portuguese and Arabic, with an override for any of them. Dates follow the language.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Five fictional examples and a website built from real engine output.

[Unreleased]: https://github.com/isatimur/pressrelease-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/pressrelease-md/releases/tag/v0.1.0
