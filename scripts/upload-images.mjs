#!/usr/bin/env node
// Uploads guide images to the Hack Club CDN and rewrites the links in the guides.
//
// Usage:
//   CDN_API_KEY=sk_cdn_... node scripts/upload-images.mjs            # upload + rewrite
//   node scripts/upload-images.mjs --dry-run                          # list what would change, no key needed
//   CDN_API_KEY=... node scripts/upload-images.mjs --remote           # also copy external image URLs to the CDN
//   CDN_API_KEY=... node scripts/upload-images.mjs --keep-local       # don't delete a guide's local files after upload (files in public/ are never deleted)
//
// The key is only ever read from the CDN_API_KEY environment variable (or a GitHub Actions secret).
// Never commit it, never put it in a .env that git tracks.
//
// What it does:
//   1. Scans src/content/**/*.md(x) for images: ![alt](path), <img src="path">, and `thumbnail:` in frontmatter.
//   2. Local images (relative to the guide file) are uploaded in batches of up to 40 (POST /api/v4/uploads).
//   3. With --remote, external images (and old cdn.hackclub.com/rescue?url=... links) are copied with
//      POST /api/v4/upload_from_url.
//   4. Each reference is rewritten to the returned https://cdn.hackclub.com/<id>/<filename> URL.
//   5. .cdn-manifest.json maps a file's sha256 (or a source URL) to its CDN URL, so nothing is uploaded twice.

import { readFile, writeFile, readdir, stat, unlink } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const API = "https://cdn.hackclub.com/api/v4";
const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, process.env.CONTENT_DIR ?? "src/content");
const MANIFEST = path.join(ROOT, ".cdn-manifest.json");
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|avif|svg)$/i;
const BATCH = 40;

const args = new Set(process.argv.slice(2));
const DRY = args.has("--dry-run");
const REMOTE = args.has("--remote");
const KEEP_LOCAL = args.has("--keep-local");
const KEY = process.env.CDN_API_KEY;

const auth = { Authorization: `Bearer ${KEY}` };
const isCdn = (u) => /^https:\/\/cdn\.hackclub\.com\/(?!rescue)/.test(u);
const isRemote = (u) => /^https?:\/\//.test(u);

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (/\.mdx?$/.test(e.name)) out.push(p);
  }
  return out;
}

// Find image references in a Markdown file: returns [{ raw, url }]
function findImages(text) {
  const refs = [];
  const patterns = [
    /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g, // ![alt](url "title")
    /<img\b[^>]*?\bsrc=["']([^"']+)["']/gi,                 // <img src="url">
    /^(?:thumbnail|image|img|cover):\s*["']?([^"'\s]+)["']?\s*$/gm, // frontmatter
  ];
  for (const re of patterns) for (const m of text.matchAll(re)) refs.push({ raw: m[0], url: m[1] });
  return refs;
}

// For old rescue links, fetch the original image instead of the dead proxy.
function sourceUrl(u) {
  const m = u.match(/^https:\/\/cdn\.hackclub\.com\/rescue\?url=(.+)$/);
  return m ? decodeURIComponent(m[1]) : u;
}

async function api(method, route, body, headers = {}, tries = 4) {
  for (let i = 0; ; i++) {
    const res = await fetch(API + route, { method, headers: { ...auth, ...headers }, body });
    if ((res.status === 429 || res.status >= 500) && i < tries) {
      const wait = 2 ** i * 1000;
      console.warn(`  ${res.status} from CDN, retrying in ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 402) {
      throw new Error(`CDN refused (${data.code}): ${data.message}${data.hint ? ` (${data.hint})` : ""}`);
    }
    return { status: res.status, data };
  }
}

const manifest = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"));
const files = await walk(CONTENT_DIR);

// Collect work
const local = new Map(); // abs path -> { hash, name, refs: [{file, raw, url}] }
const remote = new Map(); // url -> refs
for (const file of files) {
  const text = await readFile(file, "utf8");
  for (const ref of findImages(text)) {
    const u = ref.url;
    if (isCdn(u)) continue;
    if (isRemote(u)) {
      if (!REMOTE && !u.includes("cdn.hackclub.com/rescue")) continue;
      if (!remote.has(u)) remote.set(u, []);
      remote.get(u).push({ file, ...ref });
    } else if (IMAGE_EXT.test(u.split(/[?#]/)[0])) {
      const bare = u.split(/[?#]/)[0];
      let rel = bare;
      try { rel = decodeURI(bare); } catch { /* a literal % in the name: use it as written */ }
      // "/x.png" is a file in public/; anything else is relative to the guide.
      const abs = rel.startsWith("/") ? path.join(ROOT, "public", rel) : path.resolve(path.dirname(file), rel);
      const s = await stat(abs).catch(() => null);
      if (!s) { console.warn(`  missing image ${u} in ${path.relative(ROOT, file)}`); continue; }
      if (!local.has(abs)) {
        const hash = createHash("sha256").update(await readFile(abs)).digest("hex");
        local.set(abs, { hash, name: path.basename(abs), size: s.size, refs: [] });
      }
      local.get(abs).refs.push({ file, ...ref });
    }
  }
}

console.log(`${files.length} guide files, ${local.size} local images, ${remote.size} external images to move`);

if (DRY) {
  for (const [abs, info] of local)
    console.log(`  local  ${path.relative(ROOT, abs)} (${info.size} B)${manifest[info.hash] ? " already on CDN" : ""}`);
  for (const u of remote.keys()) console.log(`  remote ${u}${manifest[u] ? " already on CDN" : ""}`);
  process.exit(0);
}

const pending = [...local.values()].filter((i) => !manifest[i.hash]).length + [...remote.keys()].filter((u) => !manifest[u]).length;
if (!KEY) {
  if (!pending) { console.log("Nothing new to upload."); }
  else {
    console.error(`CDN_API_KEY is not set, so ${pending} image(s) can't be uploaded. Export it in your shell (or add the GitHub secret). Use --dry-run to preview.`);
    process.exit(1);
  }
}

const me = KEY && pending ? await api("GET", "/me") : { status: 200, data: null };
if (me.status === 200) {
  if (me.data) {
    const { storage_used, storage_limit, quota_tier } = me.data;
    console.log(`CDN account: ${quota_tier}, ${(storage_used / 2 ** 20).toFixed(1)} of ${(storage_limit / 2 ** 20).toFixed(0)} MiB used`);
  }
} else {
  console.error(`Could not read the CDN account (status ${me.status}). Is the key right?`);
  process.exit(1);
}

// Upload local images in batches of 40
const urlFor = new Map(); // abs path or remote url -> cdn url
const todo = [];
for (const [abs, info] of local) {
  if (manifest[info.hash]) urlFor.set(abs, manifest[info.hash]);
  else todo.push([abs, info]);
}
// The CDN answers with file names, so two files with the same name never share a batch:
// that way each answer matches exactly one file.
const batches = [];
for (const item of todo) {
  let b = batches.find((x) => x.length < BATCH && !x.some(([, i]) => i.name === item[1].name));
  if (!b) batches.push((b = []));
  b.push(item);
}
const failures = [];
// If the CDN refuses (quota full) or the network drops, stop calling it but keep going below,
// so links and the manifest are still saved for everything that did upload.
let stopped = null;
const call = async (...a) => {
  try { return await api(...a); }
  catch (e) { stopped = e.message; failures.push(`stopped early: ${e.message}`); return null; }
};
for (const [n, chunk] of batches.entries()) {
  if (stopped) break;
  const form = new FormData();
  for (const [abs, info] of chunk) form.append("files[]", new Blob([await readFile(abs)]), info.name);
  const res = await call("POST", "/uploads", form);
  if (!res) break;
  const { status, data } = res;
  const byName = new Map();
  for (const up of data.uploads ?? []) {
    if (!byName.has(up.filename)) byName.set(up.filename, []);
    byName.get(up.filename).push(up);
  }
  for (const [name, ups] of byName) if (ups.length > 1) failures.push(`${name}: the CDN answered twice for one file, skipped`);
  for (const name of [...byName.keys()]) if (byName.get(name).length > 1) byName.delete(name);
  for (const [abs, info] of chunk) {
    const up = byName.get(info.name)?.[0];
    if (up) { urlFor.set(abs, up.url); manifest[info.hash] = up.url; console.log(`  uploaded ${info.name} -> ${up.url}`); }
  }
  for (const f of data.failed ?? []) failures.push(`${f.filename}: ${f.reason}`);
  if (status !== 201 && !(data.uploads ?? []).length) failures.push(`batch ${n + 1}: status ${status} ${data.message ?? ""}`);
}

// Copy external images
for (const u of remote.keys()) {
  if (manifest[u]) { urlFor.set(u, manifest[u]); continue; }
  if (stopped) continue;
  const res = await call("POST", "/upload_from_url", JSON.stringify({ url: sourceUrl(u) }), { "Content-Type": "application/json" });
  if (!res) continue;
  const { status, data } = res;
  if (data.url) { urlFor.set(u, data.url); manifest[u] = data.url; console.log(`  copied ${u} -> ${data.url}`); }
  else failures.push(`${u}: ${status} ${data.code ?? ""} ${data.message ?? ""}`);
}

// Rewrite references, file by file
const edits = new Map(); // file -> [[raw, newRaw]]
const add = (file, raw, from, to) => {
  if (!edits.has(file)) edits.set(file, []);
  edits.get(file).push([raw, raw.replace(from, to)]);
};
for (const [abs, info] of local) if (urlFor.has(abs)) for (const r of info.refs) add(r.file, r.raw, r.url, urlFor.get(abs));
for (const [u, refs] of remote) if (urlFor.has(u)) for (const r of refs) add(r.file, r.raw, r.url, urlFor.get(u));

for (const [file, list] of edits) {
  let text = await readFile(file, "utf8");
  for (const [raw, next] of list) text = text.split(raw).join(next);
  await writeFile(file, text);
  console.log(`  rewrote ${list.length} link(s) in ${path.relative(ROOT, file)}`);
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");

// Files in public/ are shared site files, so they stay; only a guide's own uploaded pictures are removed.
const PUBLIC_DIR = path.join(ROOT, "public") + path.sep;
if (!KEEP_LOCAL)
  for (const abs of local.keys())
    if (urlFor.has(abs) && !abs.startsWith(PUBLIC_DIR)) await unlink(abs).catch(() => {});

if (failures.length) {
  console.error(`\n${failures.length} image(s) failed:\n  ` + failures.join("\n  "));
  process.exit(1);
}
console.log("Done.");
