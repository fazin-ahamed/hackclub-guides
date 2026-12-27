// Makes the whole site as plain files in dist/, for a host that only serves files. The live site runs on Hack Club Nest
// that way: .github/workflows/build.yml puts dist/ on the "nest" branch.
//   npm run build:static
// Next.js writes the pages, the API and the pictures (output: 'export' in next.config.ts). What next.config.ts does on a
// real server becomes files here: a page's Markdown at /guides/blink.md, and a small page for every address that moved.
import { spawnSync } from 'node:child_process';
import { cp, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { oldAddresses } from '../src/lib/old-addresses.mjs';
import { redirects } from '../src/lib/redirects.mjs';

const run = (...args) => {
  const { status } = spawnSync(process.execPath, args, { stdio: 'inherit', env: { ...process.env, STATIC_SITE: '1' } });
  if (status !== 0) process.exit(status ?? 1); // null: something stopped it, like running out of memory
};
run('node_modules/next/dist/bin/next', 'build');
run('scripts/build-search.mjs');

const out = 'out';
const dist = 'dist';
await cp('public/pagefind', path.join(out, 'pagefind'), { recursive: true });

// /md/guides/blink.md -> /guides/blink.md
await cp(path.join(out, 'md'), out, { recursive: true });
await rm(path.join(out, 'md'), { recursive: true });

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const moved = [...Object.entries(redirects), ...oldAddresses().map((r) => [r.source, r.destination])];
let made = 0;
for (const [source, destination] of moved) {
  const to = /[/.][^/]*\.[a-z]+$|\/$|#|^https:/.test(destination) ? destination : `${destination}/`;
  const file = path.join(out, source, 'index.html');
  if (existsSync(file)) continue; // a page of its own wins
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title><meta http-equiv="refresh" content="0;url=${escape(to)}"><meta name="robots" content="noindex"><link rel="canonical" href="${escape(to)}"><p>This page moved to <a href="${escape(to)}">${escape(to)}</a>.</p></html>\n`);
  made++;
}
// The sitemap's older addresses, which search engines may still ask for.
const sitemap = (await readFile(path.join(out, 'robots.txt'), 'utf8')).match(/^Sitemap: (.+)$/m)[1];
await cp(path.join(out, 'sitemap.xml'), path.join(out, 'sitemap-0.xml'));
await writeFile(path.join(out, 'sitemap-index.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${sitemap}</loc></sitemap></sitemapindex>\n`);
await rm(dist, { recursive: true, force: true });
await rename(out, dist);
console.log(`Static site in ${dist}/, with ${made} pages for addresses that moved.`);
