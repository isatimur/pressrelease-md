// Prove the print layout: render every example in every theme on A4 and US Letter,
// print each to PDF in Chromium, and require a page count in the expected range,
// and no sideways overflow.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openRelease, countPdfPages } from './load-playwright.mjs';
import { renderRelease } from '../skills/pressrelease-md/scripts/lib/render.mjs';
import { validate } from '../skills/pressrelease-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/pressrelease-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/pressrelease-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// A press release runs one to three pages. More than that means a theme or a paper has broken.
const MIN_PAGES = 1;
const MAX_PAGES = 3;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const name = `${path.basename(file, '.json')}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderRelease(doc, { theme, paper }));
      await openRelease(page, html);
      await page.emulateMedia({ media: 'print' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const ok = pages >= MIN_PAGES && pages <= MAX_PAGES && overflow <= 0;
      total++;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} page${pages === 1 ? '' : 's'}, overflow ${Math.max(0, overflow)}px`);
    }
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print in ${MIN_PAGES} to ${MAX_PAGES} pages with no overflow (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
