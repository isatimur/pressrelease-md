// The plain-text (email) and Markdown versions of a press release.
// Both read the same view model as the HTML renderer.

import { buildModel } from './model.mjs';
import { wrapText, centre } from './text.mjs';

const quoted = (b) => (b.marks ? `${b.open}${b.text}${b.close}` : b.text);
const byline = (b) => `— ${b.name}${b.role ? `, ${b.role}` : ''}`;

const bullet = (text, width) => wrapText(text, width - 2).split('\n').map((l, i) => (i ? '  ' : '- ') + l).join('\n');

function contactLines(c, L) {
  return [
    `${c.name}${c.role ? `, ${c.role}` : ''}`,
    c.email && `${L.email}: ${c.email}`,
    c.phone && `${L.phone}: ${c.phone}`,
    c.website && `${L.web}: ${c.website}`,
  ].filter(Boolean);
}

/** Plain text for an email body: 72 columns, no markup, ends with ###. */
export function renderText(doc, { width = 72 } = {}) {
  const m = buildModel(doc);
  const L = m.labels;
  const out = [];
  out.push(`Subject: ${m.headline}`, '');
  out.push(m.status.text.toLocaleUpperCase(m.lang));
  if (m.reference) out.push(`${L.releaseNo} ${m.reference}`);
  out.push('', wrapText(m.headline, width));
  if (m.subhead) out.push('', wrapText(m.subhead, width));
  out.push('');
  if (m.dateline && m.blocks[0]?.type !== 'p') out.push(`${m.dateline} —`, '');
  for (const b of m.blocks) {
    if (b.type === 'ul') out.push(b.items.map((i) => bullet(i, width)).join('\n'));
    else if (b.type === 'quote') out.push(`${wrapText(quoted(b), width - 4, '    ')}\n${wrapText(byline(b), width - 4, '    ')}`);
    else out.push(wrapText(b.lead && m.dateline ? `${m.dateline} — ${b.text}` : b.text, width));
    out.push('');
  }
  if (m.about.length) {
    out.push(m.aboutHeading.toLocaleUpperCase(m.lang), '');
    for (const b of m.about) out.push(b.type === 'ul' ? b.items.map((i) => bullet(i, width)).join('\n') : wrapText(b.text, width), '');
  }
  if (m.contacts.length) {
    out.push(L.contact.toLocaleUpperCase(m.lang), '');
    for (const c of m.contacts) out.push(contactLines(c, L).join('\n'), '');
  }
  out.push(centre('###', width), '');
  return out.join('\n');
}

const mdText = (s) =>
  String(s)
    .replace(/[\\<`*[\]]/g, '\\$&')
    .replace(/^([#>+-]|\d+[.)])/, '\\$1');

/** Markdown: headline, subhead, dateline paragraph, quotes as blockquotes. */
export function renderMarkdown(doc) {
  const m = buildModel(doc);
  const L = m.labels;
  const out = [];
  out.push(`**${mdText(m.status.text.toLocaleUpperCase(m.lang))}**${m.reference ? `  \n${mdText(`${L.releaseNo} ${m.reference}`)}` : ''}`, '');
  out.push(`# ${mdText(m.headline)}`, '');
  if (m.subhead) out.push(`*${mdText(m.subhead)}*`, '');
  if (m.dateline && m.blocks[0]?.type !== 'p') out.push(`**${mdText(m.dateline)}** —`, '');
  for (const b of m.blocks) {
    if (b.type === 'ul') out.push(b.items.map((i) => `- ${mdText(i)}`).join('\n'));
    else if (b.type === 'quote') out.push(`> ${mdText(quoted(b))}\n>\n> ${mdText(byline(b))}`);
    else out.push(b.lead && m.dateline ? `**${mdText(m.dateline)}** — ${mdText(b.text)}` : mdText(b.text));
    out.push('');
  }
  if (m.about.length) {
    out.push(`## ${mdText(m.aboutHeading)}`, '');
    for (const b of m.about) out.push(b.type === 'ul' ? b.items.map((i) => `- ${mdText(i)}`).join('\n') : mdText(b.text), '');
  }
  if (m.contacts.length) {
    out.push(`## ${mdText(L.contact)}`, '');
    for (const c of m.contacts) out.push(contactLines(c, L).map((l, i) => (i === 0 ? `**${mdText(l)}**` : mdText(l))).join('  \n'), '');
  }
  out.push('\\#\\#\\#', '');
  return out.join('\n');
}
