// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/examples/<example>.txt, .md      the email and Markdown versions
//   site/shots/<theme>.jpg                page 1 of the example written for that theme, printed to PDF and rasterised
//   site/shots/continued.jpg              page 2 of the research example, with its "continued" header
//   site/sitemap.xml                      the home page plus every example page
// Run: npm run site     (shots need Playwright and pdftoppm from poppler; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderRelease } from '../skills/pressrelease-md/scripts/lib/render.mjs';
import { renderText, renderMarkdown } from '../skills/pressrelease-md/scripts/lib/plain.mjs';
import { validate } from '../skills/pressrelease-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/pressrelease-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/pressrelease-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const docs = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs.push({ name, doc });
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderRelease(doc, { theme }));
    pages.push({ out, name, theme });
  }
  writeFileSync(path.join(exDir, `${name}.txt`), renderText(doc));
  writeFileSync(path.join(exDir, `${name}.md`), renderMarkdown(doc));
}
console.log(`rendered ${pages.length} pages and ${docs.length * 2} text and Markdown files into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openRelease, countPdfPages } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const tmp = path.join(root, '.cache', 'site-pdf');
  mkdirSync(tmp, { recursive: true });
  const shoot = async (htmlFile, pageNo, target) => {
    await openRelease(page, htmlFile);
    await page.emulateMedia({ media: 'print' });
    const pdfFile = path.join(tmp, path.basename(htmlFile, '.html') + '.pdf');
    const buf = await page.pdf({ path: pdfFile, preferCSSPageSize: true, printBackground: true });
    await page.emulateMedia({ media: 'screen' });
    if (countPdfPages(buf) < pageNo) throw new Error(`${htmlFile} has no page ${pageNo}`);
    const prefix = path.join(tmp, path.basename(target, '.jpg'));
    try {
      execFileSync('pdftoppm', ['-r', '130', '-f', String(pageNo), '-l', String(pageNo), '-jpeg', '-jpegopt', 'quality=88', '-singlefile', pdfFile, prefix]);
    } catch {
      throw new Error('pdftoppm (poppler) is needed to rasterise the PDF pages: brew install poppler');
    }
    writeFileSync(target, readFileSync(prefix + '.jpg'));
    console.log(`shot ${path.relative(root, target)} (page ${pageNo})`);
  };
  for (const { name, doc } of docs) {
    const theme = doc.theme;
    await shoot(path.join(exDir, `${name}-${theme}.html`), 1, path.join(shotDir, `${theme}.jpg`));
  }
  const research = docs.find((d) => d.name === 'research-lab');
  if (research && existsSync(path.join(exDir, `research-lab-${research.doc.theme}.html`))) {
    await shoot(path.join(exDir, `research-lab-${research.doc.theme}.html`), 2, path.join(shotDir, 'continued.jpg'));
  }
  await browser.close();
}
