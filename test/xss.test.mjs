// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderRelease, renderPreview } from '../skills/pressrelease-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/pressrelease-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/pressrelease-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '"}</style><script>alert(1)</script>',
  '\\"; } @import url(//evil.example/x.css); {',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

// One setter per user-supplied field. Each returns a full document with the attack in that field.
const base = () => ({
  organisation: 'Org', headline: 'Head', body: 'Body.', subhead: 's', reference: 'r', boilerplate: 'b',
  dateline: { city: 'City', region: 'Region', date: '2027-03-09' },
  embargo: { date: '2027-03-09', time: '09:00', timezone: 'GMT' },
  quotes: [{ text: 'q', name: 'n', title: 't', organisation: 'o' }],
  contact: { name: 'c', role: 'r', email: 'a@b.co', phone: 'p', website: 'w' },
  labels: {},
});
const SETTERS = {
  organisation: (d, a) => (d.organisation = a),
  headline: (d, a) => (d.headline = a),
  subhead: (d, a) => (d.subhead = a),
  reference: (d, a) => (d.reference = a),
  body: (d, a) => (d.body = a),
  boilerplate: (d, a) => (d.boilerplate = a),
  'dateline.city': (d, a) => (d.dateline.city = a),
  'dateline.region': (d, a) => (d.dateline.region = a),
  'quote.text': (d, a) => (d.quotes[0].text = a),
  'quote.name': (d, a) => (d.quotes[0].name = a),
  'quote.title': (d, a) => (d.quotes[0].title = a),
  'quote.organisation': (d, a) => (d.quotes[0].organisation = a),
  'contact.name': (d, a) => (d.contact.name = a),
  'contact.role': (d, a) => (d.contact.role = a),
  'contact.phone': (d, a) => (d.contact.phone = a),
  'contact.website': (d, a) => (d.contact.website = a),
  'contact.email': (d, a) => (d.contact.email = `${a.replace(/[\s@]/g, '')}@b.co`),
  'labels.contact': (d, a) => (d.labels.contact = a),
  'labels.continued': (d, a) => (d.labels.continued = a),
  'labels.immediate': (d, a) => ((d.labels.immediate = a), delete d.embargo),
  'labels.quoteOpen': (d, a) => (d.labels.quoteOpen = a),
};

/** No script tag, no on* attribute, no injected element, and no way out of a CSS string. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 0, `${label}: no script`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe|b)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*\shref="javascript:/i, `${label}: javascript: link`);
  assert.equal((html.match(/<style\b/gi) || []).length, 1, `${label}: one style block`);
  assert.equal((html.match(/<\/style>/gi) || []).length, 1, `${label}: style block not closed early`);
  // Quoted CSS strings hold user text as data; drop them, then nothing hostile may remain.
  const css = html.match(/<style>([\s\S]*)<\/style>/)[1].replace(/"(?:[^"\\]|\\.)*"/g, '""');
  assert.doesNotMatch(css, /@import|url\(\s*["']?\/\//i, `${label}: @import or remote url in the style block`);
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const [field, set] of Object.entries(SETTERS)) {
      const doc = base();
      set(doc, attack);
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderRelease(doc, { theme, paper }), `${field}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderRelease({ ...base(), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  const doc = base();
  doc.organisation = ATTACKS[0];
  doc.headline = ATTACKS[1];
  doc.quotes[0].text = ATTACKS[2];
  doc.contact.name = ATTACKS[3];
  assertSafe(renderPreview(doc), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', '\\', '}', '{', ';', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 300;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = base();
    doc.organisation = text(8);
    doc.headline = text(12);
    doc.subhead = text(8);
    doc.body = text(40);
    doc.boilerplate = text(20);
    doc.dateline.city = text(4);
    doc.quotes[0] = { text: text(12), name: text(4), title: text(4) };
    doc.contact = { name: text(4), role: text(4), phone: text(4), website: text(4) };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderRelease(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
