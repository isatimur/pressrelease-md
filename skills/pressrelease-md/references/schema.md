# Press release JSON

One release is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field that is not listed here is an error.

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `organisation` | yes | text | 80 characters | The organisation that issues the release. |
| `headline` | yes | text | 160 (warns above 90) | The headline. |
| `body` | yes | text | 6000 | The story. See the rules below. |
| `subhead` | no | text | 240 (warns above 160) | One or two lines under the headline. |
| `reference` | no | text | 40 | A release number, such as `MBCL-2027-03`. |
| `embargo` | no | object | | `date` (`YYYY-MM-DD`), `time` (`HH:MM`, 24-hour) and `timezone`. Leave it out for "For immediate release". |
| `dateline` | no, but advised | object | | `city`, optional `region`, `date` (`YYYY-MM-DD`). Opens the first paragraph as `CITY, Region, 9 March 2027 —`. |
| `quotes` | no | list of up to 6 | | Each has `text`, `name`, optional `title`, `organisation`, `after`. |
| `boilerplate` | no, but advised | text | 1200 | The "About <organisation>" paragraph. |
| `contact` | no, but advised | object or list of up to 3 | | `name` (required), `role`, `email`, `phone`, `website`. |
| `theme` | no | `wire`, `launch`, `civic`, `gallery`, `gov` | | Default `wire`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. Use `letter` for the US and Canada. |
| `lang` | no | language tag | | Default `en`. Sets the date format and the fixed words (English, German, French, Spanish, Portuguese, Arabic). `ar`, `he`, `fa` and `ur` set the page right to left. |
| `labels` | no | object | | Override a fixed word: `immediate`, `embargo`, `about` (use `{org}`), `contact`, `pressRelease`, `releaseNo`, `email`, `phone`, `web`, `continued`, `page`, `of`, `quoteOpen`, `quoteClose`. |
| `$schema` | no | URL | | Lets editors check the file. |

## Body rules

- A blank line starts a new paragraph.
- When every line of a block starts with `- `, the block is a list.
- Lines inside one paragraph join into one paragraph.
- Do not type the dateline into the body. Use `dateline`.
- Do not type quotation marks in a quote's `text`. The theme adds them.
- All text is escaped. HTML in the text shows as text; it never runs.

## Quotes

Each quote sits after the paragraph named in `after` (1 is the first paragraph). Without `after`, quotes spread evenly through the story. Always give `name` and, when you know it, `title`. Only use words the person really said.

## Embargo time zones

Use an IANA name such as `Europe/London`, `America/New_York` or `Asia/Tokyo`. These short names work too: UTC, GMT, BST, CET, CEST, EET, EEST, EST, EDT, CST, CDT, MST, MDT, PST, PDT, AEST, AEDT, JST. `validate` warns when the embargo time has passed.

## Example

```json
{
  "organisation": "Kestrel Row Bikes",
  "headline": "Kestrel Row launches the Hollin, a folding cargo bike for narrow streets",
  "subhead": "A cargo bike that folds in the middle and fits in a hallway.",
  "embargo": { "date": "2027-03-09", "time": "09:00", "timezone": "Europe/London" },
  "dateline": { "city": "Leeds", "region": "England", "date": "2027-03-09" },
  "body": "Kestrel Row Bikes today introduced the Hollin...\n\nThe Hollin keeps the carrying space of a long-tail cargo bike...",
  "quotes": [{ "text": "We started with the hallway and drew the bike around it.", "name": "Marta Oyelaran", "title": "Co-founder" }],
  "boilerplate": "Kestrel Row Bikes is a small bicycle maker in Leeds, England.",
  "contact": { "name": "Hannah Ostrowski", "email": "press@kestrelrow.example.com", "phone": "07700 900123" },
  "theme": "launch",
  "paper": "a4"
}
```
