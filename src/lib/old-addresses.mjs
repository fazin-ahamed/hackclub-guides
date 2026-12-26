// The addresses guides had on the sites they came from: workshops.hackclub.com/blink/ and jams.hackclub.com/jam/<name>.
// A guide's `source` says where it first lived, so every one of those addresses can lead to the guide's page here.
// It matters once this site answers on workshops.hackclub.com (and jams sends its visitors there): no link breaks.
import { readdirSync, readFileSync } from 'node:fs';
import { redirectedGuides } from './redirects.mjs';

const DIR = 'src/content/docs/guides';
// First parts of an address this site uses itself.
const OURS = new Set(['', 'guides', 'ysws', 'docs', 'api', 'covers', 'og', 'md', 'orpheus', 'heidi', 'hackclub']);

/** @returns {{ source: string, destination: string }[]} */
export function oldAddresses() {
  /** @type {Map<string, string>} */
  const found = new Map();
  for (const file of readdirSync(DIR).filter((f) => f.endsWith('.md')).sort()) {
    const id = `guides/${file.replace(/\.md$/, '')}`;
    if (redirectedGuides.has(id)) continue;
    const head = readFileSync(`${DIR}/${file}`, 'utf8').split(/^---\s*$/m)[1] ?? '';
    const url = head.match(/^source:\s*["']?(https:\/\/(?:workshops|jams)\.hackclub\.com\/[^"'\s]*)/m)?.[1];
    if (!url) continue;
    const path = new URL(url).pathname.replace(/\/$/, '');
    if (OURS.has(path.split('/')[1] ?? '') || !/^[\w/.-]+$/.test(path) || found.has(path)) continue;
    found.set(path, `/${id}/`);
  }
  return [...found].map(([source, destination]) => ({ source, destination }));
}
