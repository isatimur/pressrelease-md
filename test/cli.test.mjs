// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/pressrelease-md/scripts/pressrelease-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'pressrelease-md.mjs');
const ENGINE = path.join(root, 'skills', 'pressrelease-md', 'scripts', 'pressrelease-md.mjs');
const example = path.join(root, 'examples', 'product-launch.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pressrelease-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const minimal = { organisation: 'Org', headline: 'Head', body: 'Body.' };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem; warnings do not fail', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { headline: '', body: 'x', theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  assert.match(bad.stderr, /"organisation" is required/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const warn = run(['validate', write('min.json', minimal)]);
  assert.equal(warn.status, 0);
  assert.match(warn.stderr, /warning: no dateline/);
  assert.match(warn.stderr, /warning: no media contact/);
  const past = run(['validate', write('past.json', { ...minimal, embargo: { date: '2020-01-01', time: '09:00', timezone: 'GMT' } })]);
  assert.match(past.stderr, /is in the past/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(minimal))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes HTML by default; theme and paper flags apply', () => {
  const out = path.join(tmp, 'out', 'release.html');
  const r = run(['render', example, '--theme', 'gov', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme gov, paper US Letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="pr theme-gov"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
});

test('render --format text and md write the email and Markdown versions', () => {
  const txt = path.join(tmp, 'out', 'release.txt');
  const r = run(['render', example, '--format', 'text', '--out', txt, '--width', '60']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /plain text, 60 columns/);
  const text = fs.readFileSync(txt, 'utf8');
  assert.match(text, /^Subject: Kestrel Row launches the Hollin/);
  assert.ok(text.split('\n').filter((l) => !l.startsWith('Subject:')).every((l) => [...l].length <= 60));
  const md = path.join(tmp, 'out', 'release.md');
  assert.equal(run(['render', example, '--format=md', '--out', md]).status, 0);
  assert.match(fs.readFileSync(md, 'utf8'), /^\*\*EMBARGOED UNTIL/);
});

test('render defaults the output next to the input file, with the format extension', () => {
  const input = write('note.json', minimal);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.equal(run(['render', input, '--format', 'text']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.txt')));
  assert.equal(run(['render', input, '--format', 'md']).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.md')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders three themes by default and the chosen ones on request', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  assert.equal(run(['preview', example, '--themes', 'gov,civic', '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--format', 'docx']).status, 2);
  assert.equal(run(['render', example, '--format', 'text', '--width', '5']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'gov,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
