// Dates and time zones for the release line and the embargo check. Uses Intl only.

// Common abbreviations with a fixed offset in minutes. Anything else must be an IANA name.
const FIXED = {
  UTC: 0, GMT: 0, WET: 0, BST: 60, CET: 60, WEST: 60, CEST: 120, EET: 120, EEST: 180,
  EST: -300, EDT: -240, CST: -360, CDT: -300, MST: -420, MDT: -360, PST: -480, PDT: -420,
  AEST: 600, AEDT: 660, JST: 540,
};

export const isDateText = (s) => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
};

export const isTimeText = (s) => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/** True for a fixed abbreviation (GMT, CET...) or an IANA name (Europe/Lisbon). */
export function isZone(tz) {
  if (typeof tz !== 'string' || !tz.trim()) return false;
  if (Object.hasOwn(FIXED, tz.toUpperCase())) return true;
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function offsetMinutes(tz, ms) {
  const fixed = FIXED[tz.toUpperCase()];
  if (fixed !== undefined) return fixed;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(new Date(ms)).map((p) => [p.type, Number(p.value)]),
  );
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000);
}

/** The moment an embargo lifts, in milliseconds since 1970. */
export function embargoInstant({ date, time, timezone }) {
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  const wall = Date.UTC(y, m - 1, d, h, min);
  let t = wall - offsetMinutes(timezone, wall) * 60000;
  const second = offsetMinutes(timezone, t);
  t = wall - second * 60000;
  return t;
}

/** A short zone name for display: the abbreviation as written, or the local short name. */
export function zoneLabel(timezone, ms) {
  if (Object.hasOwn(FIXED, timezone.toUpperCase())) return timezone.toUpperCase();
  const part = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, timeZoneName: 'short' })
    .formatToParts(new Date(ms)).find((p) => p.type === 'timeZoneName');
  return part ? part.value : timezone;
}

function locale(lang) {
  const l = String(lang || 'en');
  if (l.toLowerCase() === 'en') return 'en-GB';
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([l]).length ? l : 'en-GB';
  } catch {
    return 'en-GB';
  }
}

/** "9 March 2027" (or "March 9, 2027" for en-US), from a YYYY-MM-DD string. */
export function formatDate(dateText, lang) {
  const [y, m, d] = dateText.split('-').map(Number);
  return new Intl.DateTimeFormat(locale(lang), { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}
