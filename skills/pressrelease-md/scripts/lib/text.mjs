// Text helpers: HTML escaping, text direction, paragraph parsing, CSS strings, wrapping.
// Every piece of user text goes through esc() or cssString() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/g;

/** Make a value safe inside a double-quoted CSS string (used by the running page header). */
export function cssString(value) {
  return String(value ?? '')
    .replace(CONTROL, ' ')
    .replace(/[\\"<>&']/g, (c) => `\\${c.codePointAt(0).toString(16)} `);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}]/gu;

/** Number of words, counting each CJK or Thai character as one word. */
export function wordCount(text) {
  const t = String(text ?? '');
  const cjk = (t.match(CJK) || []).length;
  return cjk + (t.replace(CJK, ' ').match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || []).length;
}

const BULLET = /^[-*•]\s+/;

/**
 * Split notes into blocks. A blank line starts a new block. A block where every
 * line starts with "- " is a list; any other block is one paragraph, with its
 * lines joined by spaces.
 */
export function parseBlocks(notes) {
  const blocks = [];
  for (const block of String(notes ?? '').replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n/)) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => BULLET.test(l))) blocks.push({ type: 'ul', items: lines.map((l) => l.replace(BULLET, '')) });
    else blocks.push({ type: 'p', text: lines.join(' ') });
  }
  return blocks;
}

const WIDE = /[ᄀ-ᅟ⺀-꓏가-힣豈-﫿︰-﹯＀-｠￠-￦]|[\u{1f300}-\u{1faff}\u{20000}-\u{3fffd}]/u;
const widthOf = (s) => [...s].reduce((n, ch) => n + (WIDE.test(ch) ? 2 : 1), 0);

/** Wrap text to a column width. Words longer than the width are split. */
export function wrapText(text, width = 72, indent = '') {
  const room = Math.max(10, width - widthOf(indent));
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  const flush = () => {
    if (line) lines.push(indent + line);
    line = '';
  };
  for (let word of words) {
    while (widthOf(word) > room) {
      let head = '';
      for (const ch of word) {
        if (widthOf(head + ch) > room) break;
        head += ch;
      }
      flush();
      lines.push(indent + head);
      word = word.slice(head.length);
    }
    if (!line) line = word;
    else if (widthOf(line) + 1 + widthOf(word) <= room) line += ' ' + word;
    else {
      flush();
      line = word;
    }
  }
  flush();
  return lines.join('\n');
}

/** Centre one line in a column. */
export function centre(text, width = 72) {
  return ' '.repeat(Math.max(0, Math.floor((width - widthOf(text)) / 2))) + text;
}
