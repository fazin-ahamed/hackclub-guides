// Checks the built site. Run `npm run build` first, then `npm test`.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { oldAddresses } from '../src/lib/old-addresses.mjs';
import { redirects } from '../src/lib/redirects.mjs';

const APP = '.next/server/app';
const files = existsSync(APP) ? readdirSync(APP, { recursive: true }).map((f) => f.replaceAll('\\', '/')) : [];
const pages = files.filter((f) => f.endsWith('.html') && !f.startsWith('_'));
const addresses = new Set([
  ...pages.map((f) => `/${f.replace(/(^index)?\.html$/, '')}`),
  ...files.filter((f) => f.endsWith('.body')).map((f) => `/${f.replace(/\.body$/, '')}`),
]);
const moved = new Map([...Object.entries(redirects), ...oldAddresses().map((r) => [r.source, r.destination])].map(([from, to]) => [from.replace(/\/$/, ''), to]));

/** Whether an address of this site leads somewhere: a page, a file the build made, a file in public/, or a redirect. */
function leads(address) {
  const p = decodeURIComponent(address.split(/[?#]/)[0]).replace(/(.)\/$/, '$1');
  if (addresses.has(p)) return true;
  if (p.endsWith('.md')) return addresses.has(`/md${p.slice(0, -3)}`);
  if (moved.has(p)) return leads(moved.get(p));
  const file = path.join('public', p);
  return existsSync(file) && statSync(file).isFile();
}

test('the site is built', () => assert.ok(pages.length > 600, `only ${pages.length} pages in ${APP}`));

test('every redirect leads to a page', () => {
  const broken = [...moved].filter(([, to]) => !leads(to)).map(([from, to]) => `${from} -> ${to}`);
  assert.deepEqual(broken, []);
});

test('every link and picture on this site exists', () => {
  const broken = new Map();
  for (const page of pages) {
    const html = readFileSync(path.join(APP, page), 'utf8').replace(/<script\b[\s\S]*?<\/script>/g, '');
    for (const [, address] of html.matchAll(/\s(?:href|src)="(\/(?!\/|_next\/)[^"]*)"/g)) {
      const a = address.replaceAll('&amp;', '&');
      if (!leads(a)) broken.set(a, page);
    }
  }
  assert.deepEqual([...broken].map(([a, page]) => `${a} (on ${page})`), []);
});

test('every # link lands on something', () => {
  const broken = [];
  for (const page of pages) {
    const html = readFileSync(path.join(APP, page), 'utf8').replace(/<script\b[\s\S]*?<\/script>/g, '');
    const ids = new Set([...html.matchAll(/\s(?:id|name)="([^"]*)"/g)].map((m) => m[1]));
    for (const [, id] of html.matchAll(/\shref="#([^"]+)"/g)) if (!ids.has(id) && !ids.has(decodeURIComponent(id))) broken.push(`#${id} (on ${page})`);
  }
  assert.deepEqual(broken, []);
});

test('the search index covers every guide', () => {
  const guides = pages.filter((f) => f.startsWith('guides/')).length;
  const entry = JSON.parse(readFileSync('public/pagefind/pagefind-entry.json', 'utf8'));
  const indexed = Object.values(entry.languages).reduce((n, l) => n + l.page_count, 0);
  assert.ok(indexed >= guides, `${indexed} pages in the index, ${guides} guides`);
});
