// Render a press release to one self-contained HTML file.
// On screen it looks like a sheet of paper. Printed, it flows over as many pages
// as it needs: @page sets the paper and the margin boxes draw the running header
// ("continued" on pages 2 and up) and the footer ("Page 2 of 3").

import { esc, cssString, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { buildModel } from './model.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#dedcd7;padding:28px 12px 56px}
.pr{position:relative;width:var(--w);min-height:var(--h);margin:0 auto;padding:var(--mt) var(--mx) var(--mb);background:#fff;
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18);overflow-wrap:break-word;font-kerning:normal;font-variant-ligatures:common-ligatures}
.pr-head,.pr-body,.pr-about,.pr-contact,.pr-end{display:block}
.pr-body p,.pr-about p{orphans:3;widows:3}
.pr-body ul{padding-inline-start:1.3em}
.pr-body li+li{margin-top:.25em}
.pr-quote,.pr-contact,.pr-about,.pr-person{break-inside:avoid}
.pr-h{break-after:avoid}
.pr-end{break-before:avoid}
.pr-contact a,.pr-about a{color:inherit;text-decoration:none}
.preview{display:flex;flex-direction:column;align-items:center;gap:14px}
.preview-scale{zoom:.44}
.preview-clip{width:var(--w);height:var(--h);overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.18)}
.preview-clip .pr{margin:0;box-shadow:none;height:var(--h);overflow:hidden}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c;text-align:center}
.preview figcaption span{color:#5f6368;font-weight:400}
.previews{display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start}
@media print{
  html,body{background:#fff}
  body{padding:0}
  .pr{width:auto;min-height:0;margin:0;padding:0;box-shadow:none;background:none}
}`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const attr = (s) => esc(s);

function blockHtml(b, m) {
  if (b.type === 'ul') return `<ul>${b.items.map((i) => `<li dir="auto">${esc(i)}</li>`).join('')}</ul>`;
  if (b.type === 'quote') {
    const marks = (s) => (b.marks ? `<span class="qm">${esc(s)}</span>` : '');
    return `<blockquote class="pr-quote"><p class="pr-quote-text" dir="auto">${marks(b.open)}${esc(b.text)}${marks(b.close)}</p>` +
      `<footer class="pr-quote-by" dir="auto"><span class="by-name">${esc(b.name)}</span>${b.role ? `<span class="by-role">${esc(b.role)}</span>` : ''}</footer></blockquote>`;
  }
  const dateline = b.lead && m.dateline ? `<span class="pr-dateline">${esc(m.dateline)}</span> <span class="pr-dash" aria-hidden="true">—</span> ` : '';
  return `<p${b.lead ? ' class="pr-lead"' : ''} dir="auto">${dateline}${esc(b.text)}</p>`;
}

function contactHtml(m) {
  if (!m.contacts.length) return '';
  const L = m.labels;
  const link = (url) => (/^https?:\/\/[^\s"<>]+$/i.test(url) ? `<a class="c-v" href="${attr(url)}">${esc(url)}</a>` : `<span class="c-v">${esc(url)}</span>`);
  const people = m.contacts
    .map((c) => `<div class="pr-person" dir="auto"><p class="c-name">${esc(c.name)}</p>${c.role ? `<p class="c-role">${esc(c.role)}</p>` : ''}` +
      (c.email ? `<p class="c-line"><span class="c-k">${esc(L.email)}</span> <a class="c-v" href="mailto:${attr(c.email)}">${esc(c.email)}</a></p>` : '') +
      (c.phone ? `<p class="c-line"><span class="c-k">${esc(L.phone)}</span> <span class="c-v" dir="ltr">${esc(c.phone)}</span></p>` : '') +
      (c.website ? `<p class="c-line"><span class="c-k">${esc(L.web)}</span> ${link(c.website)}</p>` : '') +
      '</div>')
    .join('');
  return `<section class="pr-contact"><h2 class="pr-h" dir="auto">${esc(L.contact)}</h2><div class="pr-people">${people}</div></section>`;
}

/** One press release as an <article>. Every user string is escaped here. */
function article(m, theme, paper) {
  const top = theme.contact === 'top';
  const { top: mt, x: mx, bottom: mb } = theme.margin;
  const style = `--w:${paper.w}mm;--h:${paper.h}mm;--mt:${mt}mm;--mx:${mx}mm;--mb:${mb}mm`;
  const L = m.labels;
  return `<article class="pr theme-${theme.id}" style="${style}">
<header class="pr-head">
<div class="pr-meta">
<div class="pr-id"><span class="pr-mark" aria-hidden="true">${esc(m.initials)}</span><p class="pr-org" dir="auto">${esc(m.org)}</p><p class="pr-kind" dir="auto">${esc(L.pressRelease)}</p></div>
<div class="pr-release"><p class="pr-status pr-status-${m.status.kind}" dir="auto">${esc(m.status.text)}</p>${m.reference ? `<p class="pr-ref" dir="auto"><span class="pr-ref-k">${esc(L.releaseNo)}</span> ${esc(m.reference)}</p>` : ''}</div>
${top ? contactHtml(m) : ''}
</div>
<h1 class="pr-headline" dir="auto">${esc(m.headline)}</h1>
${m.subhead ? `<p class="pr-subhead" dir="auto">${esc(m.subhead)}</p>` : ''}
</header>
<div class="pr-body">
${(m.dateline && m.blocks[0]?.type !== 'p' ? `<p class="pr-lead" dir="auto"><span class="pr-dateline">${esc(m.dateline)}</span></p>\n` : '')}${m.blocks.map((b) => blockHtml(b, m)).join('\n')}
</div>
${m.about.length ? `<section class="pr-about"><h2 class="pr-h" dir="auto">${esc(m.aboutHeading)}</h2>${m.about.map((b) => blockHtml(b, { dateline: null })).join('')}</section>` : ''}
${top ? '' : contactHtml(m)}
<p class="pr-end" aria-hidden="true">###</p>
</article>`;
}

/** The @page rule and the margin boxes, built from the theme and the page. */
function pageRules(m, theme, paper, rtl) {
  const { top, x, bottom } = theme.margin;
  const start = rtl ? 'right' : 'left';
  const end = rtl ? 'left' : 'right';
  const L = m.labels;
  const box = (extra) => `${theme.pageText};${extra}`;
  return `@page{size:${paper.w}mm ${paper.h}mm;margin:${top}mm ${x}mm ${bottom}mm;
@top-${start}{content:"${cssString(m.runningTitle)}";${box('vertical-align:bottom;padding-bottom:5mm')}}
@top-${end}{content:"${cssString(L.continued)}";${box('vertical-align:bottom;padding-bottom:5mm')}}
@bottom-${start}{content:"${cssString(m.status.short)}";${box('vertical-align:top;padding-top:5mm')}}
@bottom-${end}{content:"${cssString(L.page)} " counter(page) " ${cssString(L.of)} " counter(pages);${box('vertical-align:top;padding-top:5mm')}}
}
@page :first{@top-left{content:none}@top-right{content:none}}`;
}

function page({ doc, models, themes, paper, body, webfonts }) {
  const m = models[0];
  const lang = doc.lang || 'en';
  const dir = langDir(lang);
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.headline)} · ${esc(m.org)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
${themes.length === 1 ? pageRules(m, themes[0], paper, dir === 'rtl') : `@page{size:${paper.w}mm ${paper.h}mm;margin:0}`}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

/** Render one print-ready press release. Options override the document's theme and paper. */
export function renderRelease(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const m = buildModel(doc);
  return page({ doc, models: [m], themes: [t], paper: p, body: article(m, t, p), webfonts });
}

/** Render the first page in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS.slice(0, 3), paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const m = buildModel(doc);
  const body = `<div class="previews">\n${list
    .map((t) => `<figure class="preview"><div class="preview-scale"><div class="preview-clip" style="--w:${p.w}mm;--h:${p.h}mm">${article(m, t, p)}</div></div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}\n</div>`;
  return page({ doc, models: [m], themes: list, paper: p, body, webfonts });
}
