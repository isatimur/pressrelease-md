// Engine tests: validation, dates, rendering, plain text, Markdown, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED } from '../skills/pressrelease-md/scripts/lib/validate.mjs';
import { renderRelease, renderPreview } from '../skills/pressrelease-md/scripts/lib/render.mjs';
import { renderText, renderMarkdown } from '../skills/pressrelease-md/scripts/lib/plain.mjs';
import { buildModel } from '../skills/pressrelease-md/scripts/lib/model.mjs';
import { embargoInstant, formatDate, isZone } from '../skills/pressrelease-md/scripts/lib/dates.mjs';
import { labelsFor } from '../skills/pressrelease-md/scripts/lib/labels.mjs';
import { parseBlocks, textDir, langDir, esc, wrapText, cssString } from '../skills/pressrelease-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/pressrelease-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/pressrelease-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const WORDS = Array.from({ length: 130 }, (_, i) => `word${i}`).join(' ');
const base = {
  organisation: 'Kestrel Row Bikes',
  headline: 'Kestrel Row launches the Hollin',
  body: WORDS,
  dateline: { city: 'Leeds', date: '2027-03-09' },
  boilerplate: 'About text.',
  contact: { name: 'Hannah', email: 'press@example.com' },
};
const NOW = Date.UTC(2026, 11, 3);

test('there are at least five examples, and each is valid with no errors', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f), { now: NOW }).errors, [], f);
  for (const f of examples) assert.deepEqual(validate(load(f), { now: NOW }).warnings, [], `${f} should be warning-free`);
});

test('validate: a complete document has no errors and no warnings', () => {
  assert.deepEqual(validate(base, { now: NOW }), { errors: [], warnings: [] });
});

test('validate: required fields, unknown fields, limits, enums', () => {
  const errs = (patch) => validate({ ...base, ...patch }, { now: NOW }).errors.join('\n');
  assert.match(validate({ headline: 'x', body: 'x' }).errors.join(), /"organisation" is required/);
  assert.match(errs({ headline: '  ' }), /"headline" is required/);
  assert.match(errs({ colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ headline: 'x'.repeat(161) }), /161 characters; the limit is 160/);
  assert.match(errs({ theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ paper: 'a6' }), /"paper" is "a6"/);
  assert.match(errs({ lang: 'english!' }), /"lang"/);
  assert.match(errs({ subhead: 5 }), /"subhead" must be text/);
  assert.match(errs({ labels: { nope: 'x' } }), /unknown field "nope"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: warns about a long headline, a missing dateline, a missing contact', () => {
  const w = (patch, drop = []) => {
    const d = { ...base, ...patch };
    for (const k of drop) delete d[k];
    return validate(d, { now: NOW }).warnings.join('\n');
  };
  assert.match(w({ headline: 'A'.repeat(1) + ' long headline'.repeat(8) }), /the headline has \d+ characters; editors prefer 90/);
  assert.match(w({}, ['dateline']), /no dateline/);
  assert.match(w({}, ['contact']), /no media contact/);
  assert.match(w({}, ['boilerplate']), /no boilerplate/);
  assert.match(w({ body: 'Too short.' }), /the body has 2 words/);
  assert.match(w({ headline: 'ALL CAPITALS HEADLINE' }), /all capitals/);
  assert.match(w({ contact: { name: 'Hannah' } }), /add an email or phone/);
  assert.match(w({ quotes: [{ text: 'Hi', name: 'Sam' }] }), /add a "title"/);
});

test('validate: the embargo needs a real date, time and zone, and warns when it is in the past', () => {
  const run = (embargo, now = NOW) => validate({ ...base, embargo }, { now });
  assert.deepEqual(run({ date: '2027-03-09', time: '09:00', timezone: 'Europe/London' }), { errors: [], warnings: [] });
  const past = run({ date: '2026-01-05', time: '09:00', timezone: 'Europe/London' });
  assert.deepEqual(past.errors, []);
  assert.match(past.warnings.join(), /embargo \(2026-01-05 09:00 Europe\/London\) is in the past/);
  assert.match(run({ date: '2027-02-30', time: '09:00', timezone: 'GMT' }).errors.join(), /embargo.date/);
  assert.match(run({ date: '2027-03-09', time: '9am', timezone: 'GMT' }).errors.join(), /embargo.time/);
  assert.match(run({ date: '2027-03-09', time: '09:00', timezone: 'Mars/Base' }).errors.join(), /embargo.timezone/);
  assert.match(run('tomorrow').errors.join(), /"embargo" must be an object/);
  // The same wall-clock time is in the past or the future depending on the zone.
  const edge = { date: '2027-03-09', time: '09:00', timezone: 'Pacific/Auckland' };
  assert.equal(run(edge, Date.UTC(2027, 2, 8, 20, 30)).warnings.length, 1, '09:00 in Auckland is 20:00 UTC the day before');
  assert.equal(run(edge, Date.UTC(2027, 2, 8, 19, 30)).warnings.length, 0);
});

test('validate: the dateline, quotes and contact are checked field by field', () => {
  const errs = (patch) => validate({ ...base, ...patch }, { now: NOW }).errors.join('\n');
  assert.match(errs({ dateline: { date: '2027-03-09' } }), /dateline.city/);
  assert.match(errs({ dateline: { city: 'Leeds', date: 'soon' } }), /dateline.date/);
  assert.match(errs({ quotes: [{ name: 'Sam' }] }), /quotes\[0\]"\.text is required/);
  assert.match(errs({ quotes: [{ text: 'x', name: 'Sam', after: 99 }] }), /after must be a whole number from 1 to 1/);
  assert.match(errs({ quotes: 'x' }), /"quotes" must be a list/);
  assert.match(errs({ contact: { name: 'Sam', email: 'not-an-email' } }), /does not look like an email/);
  assert.match(errs({ contact: [{ name: 'a' }, { name: 'b' }, { name: 'c' }, { name: 'd' }] }), /the limit is 3/);
  assert.match(errs({ contact: { email: 'a@b.co' } }), /contact"\.name is required/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, reference: '🌱'.repeat(40) }, { now: NOW }).errors, []);
  assert.equal(validate({ ...base, reference: '🌱'.repeat(41) }, { now: NOW }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/pressrelease-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/pressrelease-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/pressrelease-md.schema.json to skills/pressrelease-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  assert.deepEqual(Object.keys(schema.properties).filter((k) => k !== '$schema').sort(),
    ['organisation', 'headline', 'subhead', 'reference', 'embargo', 'dateline', 'body', 'quotes', 'boilerplate', 'contact', 'theme', 'paper', 'lang', 'labels'].sort());
});

test('dates: the embargo instant honours the zone, and the date follows the language', () => {
  assert.equal(embargoInstant({ date: '2027-03-09', time: '09:00', timezone: 'GMT' }), Date.UTC(2027, 2, 9, 9, 0));
  assert.equal(embargoInstant({ date: '2027-07-09', time: '09:00', timezone: 'Europe/London' }), Date.UTC(2027, 6, 9, 8, 0), 'BST is UTC+1');
  assert.equal(embargoInstant({ date: '2027-01-09', time: '09:00', timezone: 'America/New_York' }), Date.UTC(2027, 0, 9, 14, 0));
  assert.equal(formatDate('2027-03-09', 'en'), '9 March 2027');
  assert.equal(formatDate('2027-03-09', 'en-US'), 'March 9, 2027');
  assert.match(formatDate('2027-03-09', 'de'), /9\. März 2027/);
  assert.ok(isZone('CET') && isZone('Asia/Tokyo') && !isZone('Nowhere/City') && !isZone(''));
});

test('model: status, dateline and quote placement', () => {
  const m = buildModel({ ...base, embargo: { date: '2027-03-09', time: '09:00', timezone: 'GMT' }, body: 'One.\n\nTwo.\n\nThree.\n\nFour.', quotes: [{ text: 'Q1', name: 'A' }, { text: 'Q2', name: 'B', after: 4 }] });
  assert.equal(m.status.text, 'Embargoed until 09:00 GMT, 9 March 2027');
  assert.equal(m.dateline, 'LEEDS, 9 March 2027');
  assert.deepEqual(m.blocks.map((b) => b.type), ['p', 'quote', 'p', 'p', 'p', 'quote']);
  assert.equal(buildModel(base).status.text, 'For immediate release');
  assert.equal(buildModel({ ...base, lang: 'pt' }).labels.immediate, 'Para divulgação imediata');
  assert.equal(labelsFor('xx').immediate, 'For immediate release');
  assert.equal(labelsFor('en', { contact: 'Press office' }).contact, 'Press office');
});

test('notes: paragraphs and lists', () => {
  assert.deepEqual(parseBlocks('First\nline\n\n- one\n- two\n\nLast.'), [
    { type: 'p', text: 'First line' }, { type: 'ul', items: ['one', 'two'] }, { type: 'p', text: 'Last.' },
  ]);
  assert.deepEqual(parseBlocks(''), []);
});

test('render: one article, the right page size, running header, theme CSS', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderRelease({ ...base, embargo: { date: '2027-03-09', time: '09:00', timezone: 'GMT' } }, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:`));
      assert.match(html, /@page :first\{@top-left\{content:none\}/);
      assert.match(html, /counter\(page\)/);
      assert.equal((html.match(/<article class="pr /g) || []).length, 1);
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /<title>Kestrel Row launches the Hollin · Kestrel Row Bikes<\/title>/);
      assert.match(html, /<span class="pr-dateline">LEEDS, 9 March 2027<\/span>/);
      assert.match(html, /Embargoed until 09:00 GMT, 9 March 2027/);
      assert.match(html, />###<\/p>/);
      assert.doesNotMatch(html, /<script/);
    }
  }
});

test('render: options override the document; unknown theme throws; fonts can be turned off', () => {
  assert.match(renderRelease({ ...base, theme: 'gov' }), /class="pr theme-gov"/);
  assert.match(renderRelease({ ...base, theme: 'gov' }, { theme: 'civic' }), /class="pr theme-civic"/);
  assert.throws(() => renderRelease(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderRelease(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderRelease(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderRelease(base), /fonts\.googleapis/);
  assert.match(renderRelease(base), /For immediate release/);
});

test('render: the contact sits at the top or the end, as the theme says', () => {
  const at = (theme) => {
    const html = renderRelease(base, { theme });
    return html.indexOf('class="pr-contact"') < html.indexOf('class="pr-headline"') ? 'top' : 'end';
  };
  for (const id of THEME_IDS) assert.equal(at(id), THEMES[id].contact, id);
});

test('render: only http and https websites become links; mailto uses the escaped address', () => {
  const html = renderRelease({ ...base, contact: { name: 'A', website: 'javascript:alert(1)', email: 'a@b.co' } });
  assert.doesNotMatch(html, /href="javascript/);
  assert.match(html, /href="mailto:a@b\.co"/);
  assert.match(renderRelease({ ...base, contact: { name: 'A', website: 'https://example.com/x?a=1&b=2' } }), /href="https:\/\/example\.com\/x\?a=1&amp;b=2"/);
});

test('preview: one page per theme, with labels; three themes by default', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, 3);
  for (const id of THEME_IDS.slice(0, 3)) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['gov'] }).match(/<figure/g) || []).length, 1);
});

test('plain text: 72 columns, subject, status, quotes and the end mark', () => {
  const doc = { ...base, subhead: 'A sub.', body: `${WORDS}\n\n- one\n- two`, quotes: [{ text: 'We are glad.', name: 'Sam', title: 'Chief' }], embargo: { date: '2027-03-09', time: '09:00', timezone: 'GMT' } };
  const text = renderText(doc);
  assert.match(text, /^Subject: Kestrel Row launches the Hollin\n\nEMBARGOED UNTIL 09:00 GMT, 9 MARCH 2027\n/);
  assert.match(text, /LEEDS, 9 March 2027 — word0 word1/);
  assert.match(text, /\n    “We are glad\.”\n    — Sam, Chief\n/);
  assert.match(text, /\n- one\n- two\n/);
  assert.match(text, /ABOUT KESTREL ROW BIKES\n/);
  assert.match(text, /MEDIA CONTACT\n\nHannah\nEmail: press@example\.com\n/);
  assert.match(text, /\n {34}###\n$/);
  const body = (t) => t.split('\n').filter((l) => !l.startsWith('Subject:'));
  for (const line of body(text)) assert.ok([...line].length <= 72, `line too long: ${line}`);
  assert.ok(body(renderText(doc, { width: 50 })).every((l) => [...l].length <= 50));
});

test('markdown: headline, dateline, blockquote, escaped text and the end mark', () => {
  const md = renderMarkdown({ ...base, headline: '# <b>Hi</b>', quotes: [{ text: 'Glad.', name: 'Sam' }], body: 'One *two*.\n\nThree.' });
  assert.match(md, /^\*\*FOR IMMEDIATE RELEASE\*\*\n\n# \\# \\<b>Hi\\<\/b>\n/);
  assert.match(md, /\*\*LEEDS, 9 March 2027\*\* — One \\\*two\\\*\./);
  assert.match(md, /> “Glad\.”\n>\n> — Sam\n/);
  assert.match(md, /## About Kestrel Row Bikes\n/);
  assert.match(md, /\\#\\#\\#\n$/);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = {
    organisation: 'مركز الساحل', headline: 'مركز الساحل يبدأ دراسة جديدة', body: `${'أبحاث '.repeat(130)}\n\n- نقطة`, lang: 'ar',
    dateline: { city: 'بيروت', date: '2027-03-09' }, quotes: [{ text: 'نص', name: 'سمير', title: 'مدير' }],
  };
  assert.deepEqual(validate(doc, { now: NOW }).errors, []);
  const html = renderRelease(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="pr-headline" dir="auto">مركز الساحل يبدأ دراسة جديدة<\/h1>/);
  assert.match(html, /للنشر الفوري/);
  assert.match(html, /@top-right\{content:"مركز/);
  const jp = renderRelease({ organisation: '海辺研究所', headline: '種の交換会', body: '土曜日の十時から。', lang: 'ja' });
  assert.match(jp, /<html lang="ja" dir="ltr"/);
  assert.match(jp, /種の交換会/);
  assert.match(renderText({ organisation: 'X', headline: '種の交換会', body: '土曜日の十時から。'.repeat(20) }), /種の交換会/);
});

test('text helpers: wrapping and CSS strings', () => {
  assert.equal(wrapText('aaa bbb ccc', 7), 'aaa bbb\nccc');
  assert.equal(wrapText('abcdefghijklmnopqrstuvwxyz', 10), 'abcdefghij\nklmnopqrst\nuvwxyz');
  assert.equal(cssString('a"b\\c<d>\n'), 'a\\22 b\\5c c\\3c d\\3e  ');
});

test('every theme has an id, label, mood, fonts, margins, a contact slot and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css', 'pageText']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length, `${id}.fonts`);
    assert.ok(['top', 'end'].includes(t.contact), `${id}.contact`);
    for (const k of ['top', 'x', 'bottom']) assert.equal(typeof t.margin[k], 'number', `${id}.margin.${k}`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(THEME_IDS.length, 5);
});
