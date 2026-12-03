# Themes

Each theme has its own type, layout and page furniture. List them with `node "ENGINE" themes`.

| Theme | Look | Good for |
| --- | --- | --- |
| `wire` | Newswire classic. Serif type, centred headline, indented paragraphs, a double rule, contact at the top right. | Any release when you want the format editors expect. Town halls, councils, local news. |
| `launch` | Startup crisp. Tight grotesk headline, a hanging label gutter, mono details, one lime accent. | Product launches, software releases, funding news. |
| `civic` | Nonprofit warm. A green banner, a soft serif headline, marigold pull quotes, a sage panel for the boilerplate. | Charities, grants, community programmes, schools. |
| `gallery` | Arts editorial. Wide margins, a high-contrast headline, centred quotes, one ultramarine accent. | Exhibitions, books, theatre, design studios. |
| `gov` | Government formal. A letterhead with a seal, a navy double rule, a boxed release line, justified text. | Public bodies, research labs, universities, regulators. |

## Pick a theme

- The user named one: use it.
- Match the kind of organisation using the table. Show three fitting themes with `preview --themes a,b,c`.
- Not sure: `wire` is the safe choice.

## Page furniture

Every theme prints the same furniture, styled its own way:

- The release line ("For immediate release" or "Embargoed until 09:00 GMT, 9 March 2027") sits at the top and in the page footer.
- Pages 2 and up carry a running header with a short form of the headline and the word "continued".
- Every page carries "Page 1 of 3" in the footer. Chromium draws this when it prints to PDF. Other browsers may print without the running header and footer; use `pdf` for the exact result.

## Add a theme

Copy a theme file in `skills/pressrelease-md/scripts/themes/`, give it a new id, register it in `index.mjs`, and add the id to the `theme` enum in both schema files. A theme sets its margins, where the contact block goes (`top` or `end`), the style of the running header, and CSS in which every rule starts with `.theme-<id>`.
