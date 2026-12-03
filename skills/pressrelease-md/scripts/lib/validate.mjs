// Validate a press release document. Zero dependencies: this mirrors
// schema/pressrelease-md.schema.json, and test/engine.test.mjs keeps the two in step.
// Errors block rendering. Warnings are advice a PR editor would give.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { charCount, wordCount, parseBlocks } from './text.mjs';
import { isDateText, isTimeText, isZone, embargoInstant } from './dates.mjs';

export const LIMITS = { organisation: 80, headline: 160, subhead: 240, reference: 40, body: 6000, boilerplate: 1200 };
export const REQUIRED = ['organisation', 'headline', 'body'];
export const WARN_HEADLINE = 90;
export const WARN_SUBHEAD = 160;
export const MAX_QUOTES = 6;
export const MAX_CONTACTS = 3;
const FIELDS = ['$schema', 'organisation', 'headline', 'subhead', 'reference', 'embargo', 'dateline', 'body', 'quotes', 'boilerplate', 'contact', 'theme', 'paper', 'lang', 'labels'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const SHORT_BODY_WORDS = 120;

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);
const text = (v) => typeof v === 'string' && v.trim() !== '';

function checkKeys(obj, allowed, where, errors) {
  for (const key of Object.keys(obj)) if (!allowed.includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: ${allowed.join(', ')})`);
}

/** The contact list as an array, whether the document gave one object or several. */
export function contactList(doc) {
  if (Array.isArray(doc.contact)) return doc.contact;
  return isObject(doc.contact) ? [doc.contact] : [];
}

/** Check a document. Returns { errors, warnings }. Pass { now } (ms) to fix the clock in tests. */
export function validate(doc, { now = Date.now() } = {}) {
  const errors = [];
  const warnings = [];
  if (!isObject(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  checkKeys(doc, FIELDS, 'the file', errors);

  for (const key of REQUIRED) {
    if (!text(doc[key])) errors.push(`"${key}" is required and must be non-empty text`);
  }
  for (const key of ['$schema', 'subhead', 'reference', 'boilerplate', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);

  // labels
  if (doc.labels !== undefined) {
    if (!isObject(doc.labels)) errors.push('"labels" must be an object of text values');
    else {
      checkKeys(doc.labels, LABEL_KEYS, '"labels"', errors);
      for (const [k, v] of Object.entries(doc.labels)) if (typeof v !== 'string' || charCount(v) > 60) errors.push(`"labels.${k}" must be text of at most 60 characters`);
    }
  }

  // embargo
  if (doc.embargo !== undefined) {
    const e = doc.embargo;
    if (!isObject(e)) errors.push('"embargo" must be an object with date, time and timezone');
    else {
      checkKeys(e, ['date', 'time', 'timezone'], '"embargo"', errors);
      const dateOk = isDateText(e.date);
      const timeOk = isTimeText(e.time);
      const zoneOk = isZone(e.timezone);
      if (!dateOk) errors.push('"embargo.date" must be a real date written YYYY-MM-DD, for example 2027-03-09');
      if (!timeOk) errors.push('"embargo.time" must be 24-hour time written HH:MM, for example 09:00');
      if (!zoneOk) errors.push('"embargo.timezone" must be a time zone such as "Europe/London", "America/New_York", "GMT" or "CET"');
      if (dateOk && timeOk && zoneOk) {
        if (embargoInstant(e) < now) warnings.push(`the embargo (${e.date} ${e.time} ${e.timezone}) is in the past; remove "embargo" to say "for immediate release", or set a new time`);
      }
    }
  }

  // dateline
  if (doc.dateline === undefined) {
    warnings.push('no dateline: add "dateline" with a city and date so the first line reads "CITY, Date —"');
  } else if (!isObject(doc.dateline)) {
    errors.push('"dateline" must be an object with city, region and date');
  } else {
    const d = doc.dateline;
    checkKeys(d, ['city', 'region', 'date'], '"dateline"', errors);
    if (!text(d.city)) errors.push('"dateline.city" is required and must be non-empty text');
    if (d.region !== undefined && typeof d.region !== 'string') errors.push('"dateline.region" must be text');
    if (!isDateText(d.date)) errors.push('"dateline.date" must be a real date written YYYY-MM-DD, for example 2027-03-09');
    for (const k of ['city', 'region']) if (typeof d[k] === 'string' && charCount(d[k]) > 60) errors.push(`"dateline.${k}" has ${charCount(d[k])} characters; the limit is 60`);
  }

  // body and quotes
  const paragraphs = text(doc.body) ? parseBlocks(doc.body).length : 0;
  if (doc.quotes !== undefined) {
    if (!Array.isArray(doc.quotes)) errors.push('"quotes" must be a list');
    else {
      if (doc.quotes.length > MAX_QUOTES) errors.push(`"quotes" has ${doc.quotes.length} items; the limit is ${MAX_QUOTES}`);
      doc.quotes.forEach((q, i) => {
        const where = `"quotes[${i}]"`;
        if (!isObject(q)) return void errors.push(`${where} must be an object with text and name`);
        checkKeys(q, ['text', 'name', 'title', 'organisation', 'after'], where, errors);
        for (const k of ['text', 'name']) if (!text(q[k])) errors.push(`${where}.${k} is required and must be non-empty text`);
        for (const k of ['title', 'organisation']) if (q[k] !== undefined && typeof q[k] !== 'string') errors.push(`${where}.${k} must be text`);
        if (typeof q.text === 'string' && charCount(q.text) > 700) errors.push(`${where}.text has ${charCount(q.text)} characters; the limit is 700`);
        if (typeof q.name === 'string' && charCount(q.name) > 80) errors.push(`${where}.name has ${charCount(q.name)} characters; the limit is 80`);
        if (q.after !== undefined && (!Number.isInteger(q.after) || q.after < 1 || (paragraphs && q.after > paragraphs))) {
          errors.push(`${where}.after must be a whole number from 1 to ${paragraphs || 'the paragraph count'}`);
        }
        if (text(q.name) && !text(q.title) && !text(q.organisation)) warnings.push(`${where}: add a "title" so readers know who ${q.name} is`);
      });
    }
  }

  // contact
  const contacts = Array.isArray(doc.contact) ? doc.contact : doc.contact === undefined ? [] : [doc.contact];
  if (doc.contact === undefined) warnings.push('no media contact: journalists need a name and an email or phone number');
  if (contacts.length > MAX_CONTACTS) errors.push(`"contact" has ${contacts.length} people; the limit is ${MAX_CONTACTS}`);
  contacts.forEach((c, i) => {
    const where = Array.isArray(doc.contact) ? `"contact[${i}]"` : '"contact"';
    if (!isObject(c)) return void errors.push(`${where} must be an object with a name and an email or phone number`);
    checkKeys(c, ['name', 'role', 'email', 'phone', 'website'], where, errors);
    if (!text(c.name)) errors.push(`${where}.name is required and must be non-empty text`);
    for (const k of ['role', 'email', 'phone', 'website']) {
      if (c[k] !== undefined && typeof c[k] !== 'string') errors.push(`${where}.${k} must be text`);
      else if (typeof c[k] === 'string' && charCount(c[k]) > 120) errors.push(`${where}.${k} has ${charCount(c[k])} characters; the limit is 120`);
    }
    if (typeof c.name === 'string' && charCount(c.name) > 80) errors.push(`${where}.name has ${charCount(c.name)} characters; the limit is 80`);
    if (text(c.email) && !EMAIL.test(c.email.trim())) errors.push(`${where}.email "${c.email}" does not look like an email address`);
    if (text(c.name) && !text(c.email) && !text(c.phone)) warnings.push(`${where}: add an email or phone number so a journalist can reach ${c.name}`);
  });

  // advice
  if (typeof doc.headline === 'string' && text(doc.headline)) {
    const n = charCount(doc.headline);
    if (n > WARN_HEADLINE) warnings.push(`the headline has ${n} characters; editors prefer ${WARN_HEADLINE} or fewer. Cut it or move detail to the subhead.`);
    const letters = doc.headline.replace(/[^\p{L}]/gu, '');
    if (letters.length > 6 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) warnings.push('the headline is all capitals; use sentence case, it reads better');
  }
  if (typeof doc.subhead === 'string' && charCount(doc.subhead) > WARN_SUBHEAD) warnings.push(`the subhead has ${charCount(doc.subhead)} characters; keep it to one or two lines (${WARN_SUBHEAD} or fewer)`);
  if (text(doc.body)) {
    const words = wordCount(doc.body);
    if (words < SHORT_BODY_WORDS) warnings.push(`the body has ${words} words; most releases run 300 to 500. Add the who, what, when, where and why.`);
  }
  if (!text(doc.boilerplate)) warnings.push('no boilerplate: add "boilerplate" for the "About" paragraph');

  return { errors, warnings };
}
