// Turn a validated document into a plain view model. Every renderer (HTML,
// plain text, Markdown) reads this one shape, so they all say the same thing.
// Nothing here is escaped: each renderer escapes for its own format.

import { labelsFor } from './labels.mjs';
import { parseBlocks, charCount } from './text.mjs';
import { embargoInstant, zoneLabel, formatDate } from './dates.mjs';
import { contactList } from './validate.mjs';

const STOP = new Set(['the', 'a', 'an', 'of', 'for', 'and', '&', 'de', 'la', 'le', 'el', 'der', 'die', 'das']);

/** Cut text at a word boundary and add an ellipsis. */
export function clip(text, max) {
  const chars = [...String(text).trim()];
  if (chars.length <= max) return chars.join('');
  const cut = chars.slice(0, max).join('');
  const at = cut.lastIndexOf(' ');
  return (at > max * 0.5 ? cut.slice(0, at) : cut).replace(/[\s,;:–—-]+$/, '') + '…';
}

/** One or two capital letters for the seal or mark. */
export function initials(org) {
  const words = String(org).split(/\s+/).filter((w) => /\p{L}/u.test(w) && !STOP.has(w.toLowerCase()));
  const pick = (words.length ? words : String(org).split(/\s+/)).slice(0, 2);
  return pick.map((w) => [...w.replace(/^[^\p{L}\p{N}]+/u, '')][0] || '').join('').toLocaleUpperCase();
}

function upper(text, lang) {
  try {
    return text.toLocaleUpperCase(lang);
  } catch {
    return text.toUpperCase();
  }
}

const OPENING = /^[“"«„‘]/;

export function buildModel(doc) {
  const lang = doc.lang || 'en';
  const L = labelsFor(lang, doc.labels);
  const org = doc.organisation.trim();

  let status;
  if (doc.embargo) {
    const at = embargoInstant(doc.embargo);
    const when = `${doc.embargo.time} ${zoneLabel(doc.embargo.timezone, at)}, ${formatDate(doc.embargo.date, lang)}`;
    status = { kind: 'embargo', text: `${L.embargo} ${when}`, short: `${L.embargo} ${when}` };
  } else {
    status = { kind: 'immediate', text: L.immediate, short: L.immediate };
  }

  let dateline = null;
  if (doc.dateline) {
    const { city, region, date } = doc.dateline;
    dateline = [upper(city.trim(), lang), region && region.trim() ? region.trim() : null, formatDate(date, lang)].filter(Boolean).join(', ');
  }

  const body = parseBlocks(doc.body);
  const quotes = (doc.quotes || []).map((q, i, all) => {
    const text = q.text.trim();
    return {
      type: 'quote',
      text,
      marks: !OPENING.test(text),
      open: L.quoteOpen,
      close: L.quoteClose,
      name: q.name.trim(),
      role: [q.title, q.organisation].filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim()).join(', '),
      pos: q.after ?? Math.min(body.length, Math.max(1, Math.round(((i + 1) * body.length) / (all.length + 1)))),
    };
  });
  const blocks = [];
  body.forEach((b, i) => {
    blocks.push(i === 0 && b.type === 'p' ? { ...b, lead: true } : b);
    for (const q of quotes.filter((x) => x.pos === i + 1)) blocks.push(q);
  });

  const contacts = contactList(doc).map((c) => ({
    name: c.name.trim(),
    role: (c.role || '').trim(),
    email: (c.email || '').trim(),
    phone: (c.phone || '').trim(),
    website: (c.website || '').trim(),
  }));

  return {
    lang,
    labels: L,
    org,
    initials: initials(org),
    headline: doc.headline.trim(),
    subhead: (doc.subhead || '').trim(),
    reference: (doc.reference || '').trim(),
    status,
    dateline,
    blocks,
    aboutHeading: L.about.replace('{org}', org),
    about: doc.boilerplate && doc.boilerplate.trim() ? parseBlocks(doc.boilerplate) : [],
    contacts,
    runningTitle: clip(doc.headline, 52),
    runningOrg: clip(org, 34),
    longHeadline: charCount(doc.headline) > 90,
  };
}
