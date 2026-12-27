#!/usr/bin/env node
// Uploads guide images to the Hack Club CDN and rewrites the links in the guides.
//
// Usage:
//   CDN_API_KEY=sk_cdn_... node scripts/upload-images.mjs            # upload + rewrite
//   node scripts/upload-images.mjs --dry-run                          # list what would change, no key needed
//   CDN_API_KEY=... node scripts/upload-images.mjs --remote           # also copy external image URLs to the CDN (the GitHub Action does this)
//   CDN_API_KEY=... node scripts/upload-images.mjs --keep-local       # don't delete a guide's local files after upload (files in public/ are never deleted)
//
// The key is only ever read from the CDN_API_KEY environment variable (or a GitHub Actions secret).
// Never commit it, never put it in a .env that git tracks.
//
// What it does:
//   1. Scans src/content/**/*.md(x) for images: ![alt](path), <img src="path">, and `thumbnail:` in frontmatter.
//      Also the slides, notes, posters and recordings of a workshop in the front matter (slides_pdf:, notes:, poster:,
//      video:) when they are files, and any Internet Archive copy of a picture, even in a code sample.
//   2. Local images (relative to the guide file) are uploaded in batches of up to 40 (POST /api/v4/uploads).
//   3. Pictures dragged into a GitHub issue or pull request (github.com/user-attachments/assets/...,
//      github.com/<owner>/<repo>/assets/... and user-images.githubusercontent.com links) are always moved,
//      with or without --remote: the script downloads each one from GitHub and uploads it like a local file.
//      So a contributor can paste the link GitHub gives them, and after merge it ends up on the CDN.
//      With --remote, pictures on raw.githubusercontent.com go the same way: GitHub is quick to refuse the CDN, not us.
//   3b. With --remote, the picture of each YouTube video (its poster) is copied too. No link changes for it: the site
//      looks it up in .cdn-manifest.json, under "youtube:<id>", so readers don't load anything from YouTube before play.
//   3c. With --remote, external images (and old cdn.hackclub.com/rescue?url=... links) are copied with
//      POST /api/v4/upload_from_url.
//   4. Each reference is rewritten to the returned https://cdn.hackclub.com/<id>/<filename> URL.
//   5. .cdn-manifest.json maps a file's sha256 (or a source URL) to its CDN URL, so nothing is uploaded twice.
//      A "gone:<url>" entry marks a source that answered 404 or 410, with no other copy found, so it isn't
//      asked again. A "refused:<url>" entry holds the day a site wouldn't hand the picture over (403, a web
//      page instead of a picture, no such site, too big). That can change, so it is asked again after 30 days.
//   6. External images go through a queue that is gentle with each source site (see below).
//      Tune it with CDN_CONCURRENCY, CDN_HOST_GAP_MS, CDN_MAX_TRIES and CDN_TIME_BUDGET_MIN.

import { readFile, writeFile, readdir, stat, unlink } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const API = process.env.CDN_API_URL ?? "https://cdn.hackclub.com/api/v4";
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
// A picture someone dragged into a GitHub issue or pull request. GitHub hosts it, and the link answers
// with a redirect to a short-lived signed address, so we download it ourselves instead of asking the CDN to.
const isAttachment = (u) =>
  /^https:\/\/(github\.com\/(user-attachments\/assets|[\w.-]+\/[\w.-]+\/assets)\/|user-images\.githubusercontent\.com\/)/i.test(u);
const isRaw = (u) => /^https:\/\/raw\.githubusercontent\.com\//.test(u);
const EXT_FOR_TYPE = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp", "image/avif": "avif", "image/svg+xml": "svg" };

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (/\.mdx?$/.test(e.name)) out.push(p);
  }
  return out;
}

// Blank out code, keeping every other character where it is. A picture inside a code sample is part of the
// lesson ("type this"), not a picture of the guide, so it must not be uploaded or rewritten.
function withoutCode(text) {
  const blank = (s) => s.replace(/[^\n]/g, " ");
  return text
    .replace(/^([ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)?)(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^[ \t>]*\2[`~]*[ \t]*$|(?![\s\S]))/gm, blank)
    .replace(/(?<!`)(`+)(?!`)[^\n]*?[^`\n]\1(?!`)/g, blank);
}

// Find image references in a Markdown file: returns [{ url, start }], start being where the url begins.
function findImages(text) {
  const refs = [];
  const patterns = [
    // ![alt](url "title"). The url may hold pairs of brackets, like "photo(1).jpg".
    /!\[[^\]]*\]\(\s*(?:<([^<>\n]+)>|((?:[^()\s<>]|\([^()\s]*\))+))(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/dg,
    /<img\b[^>]*?\bsrc=["']([^"']+)["']/dgi,                 // <img src="url">
    /<video\b[^>]*?\bposter=["']([^"']+)["']/dgi,            // <video poster="url">
    /^(?:thumbnail|image|img|cover):[ \t]*["']?([^"'\s]+)["']?[ \t]*$/dgm, // frontmatter
    // Workshop files in the frontmatter: a PDF, picture or recording, but not a link to a deck or a video site.
    /^[ \t-]*(?:slides_pdf|notes|poster|video):[ \t]*["']?([^"'\s]+\.(?:pdf|png|jpe?g|webp|mp4|webm|mov)|https:\/\/drive\.google\.com\/uc\?[^"'\s]+)["']?[ \t]*$/dgm,
  ];
  const clean = withoutCode(text);
  const add = (from, re) => {
    for (const m of from.matchAll(re)) {
      const g = m[1] !== undefined ? 1 : 2;
      if (!refs.some((r) => r.start === m.indices[g][0])) refs.push({ url: m[g], start: m.indices[g][0] });
    }
  };
  for (const re of patterns) add(clean, re);
  // An Internet Archive copy stands in for a file that is gone. It is slow and often down, so it moves wherever it is
  // written, code samples included: a reader who copies the sample gets a picture that loads.
  add(text, /(https:\/\/web\.archive\.org\/web\/\d+(?:id_|im_)\/[^\s"'<>`)\\]+\.(?:png|jpe?g|gif|webp|mp4|webm|pdf|txt))/dg);
  return refs;
}

const YOUTUBE = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:[^\s"')]*&)?v=))([\w-]{11})/g;

// The file a local image reference points at. "/x.png" is a file in public/; anything else is relative to the guide.
function localPath(file, url) {
  const bare = url.split(/[?#]/)[0];
  let rel = bare;
  try { rel = decodeURI(bare); } catch { /* a literal % in the name: use it as written */ }
  return rel.startsWith("/") ? path.join(ROOT, "public", rel) : path.resolve(path.dirname(file), rel);
}

// The CDN cleans up file names before it stores them, and answers with the clean name. Send it that name
// right away, or a file called "step 1: wiring?.png" uploads fine but is never matched to its guide.
const cleanName = (name) => name.trim().replace(/[\u202E%$|:;/<>?*"\t\r\n\\]/g, "-");

// For old rescue links, fetch the original image instead of the dead proxy.
function sourceUrl(u) {
  const m = u.match(/^https:\/\/cdn\.hackclub\.com\/rescue\?url=(.+)$/);
  let src = u;
  if (m) try { src = decodeURIComponent(m[1]); } catch { src = m[1]; }
  // A github.com/<owner>/<repo>/blob/... link is a web page about the picture, so ask for the picture itself.
  src = src.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/([^?#]+).*$/, "https://github.com/$1/raw/$2");
  // The CDN only takes plain addresses, so spaces and accents have to be percent-encoded.
  try { return new URL(src).href; } catch { return src; }
}

const today = () => new Date().toISOString().slice(0, 10);
const REFUSED_DAYS = 30;
const refusedLately = (u) => Date.now() - Date.parse(manifest[`refused:${u}`] ?? "2000-01-01") < REFUSED_DAYS * 86_400_000;

// Stop starting new work after this long, so the job always gets to commit what it did.
const BUDGET_MS = Number(process.env.CDN_TIME_BUDGET_MIN ?? 40) * 60_000;
const started = Date.now();
const outOfTime = () => Date.now() - started > BUDGET_MS;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Calls the CDN's own API. When the CDN itself is busy (429 or 5xx) it waits as long as the
// Retry-After header asks, or backs off 2, 4, 8, 16, 32 seconds with some jitter, then tries again.
async function api(method, route, body, headers = {}, tries = 5) {
  for (let i = 0; ; i++) {
    let res;
    try {
      res = await fetch(API + route, { method, headers: { ...auth, ...headers }, body, signal: AbortSignal.timeout(120_000) });
    } catch (e) {
      if (i < tries) { await sleep(2 ** (i + 1) * 1000); continue; }
      return { status: 0, data: { code: "network", message: `request failed: ${e.message} (timed out?)` } };
    }
    if ((res.status === 429 || res.status >= 500) && i < tries) {
      const after = Number(res.headers.get("retry-after"));
      const wait = after > 0 ? after * 1000 : Math.round(2 ** (i + 1) * 1000 * (0.75 + Math.random() * 0.5));
      console.warn(`  ${res.status} from CDN, retrying in ${Math.round(wait / 1000)}s`);
      await sleep(wait);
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
const local = new Map(); // abs path -> { hash, name, refs: [{file, url}] }
const remote = new Map(); // url -> refs
const attached = new Map(); // GitHub attachment (or raw GitHub picture) url -> refs
const videos = new Set(); // YouTube ids
for (const file of files) {
  const text = await readFile(file, "utf8");
  if (REMOTE) for (const m of text.matchAll(YOUTUBE)) videos.add(m[1]);
  for (const ref of findImages(text)) {
    const u = ref.url;
    if (isCdn(u)) continue;
    if (isAttachment(u) || (REMOTE && isRaw(u))) {
      if (!attached.has(u)) attached.set(u, []);
      attached.get(u).push({ file, ...ref });
    } else if (isRemote(u)) {
      if (!REMOTE && !u.includes("cdn.hackclub.com/rescue")) continue;
      if (!remote.has(u)) remote.set(u, []);
      remote.get(u).push({ file, ...ref });
    } else if (IMAGE_EXT.test(u.split(/[?#]/)[0])) {
      const abs = localPath(file, u);
      const s = await stat(abs).catch(() => null);
      if (!s) { console.warn(`  missing image ${u} in ${path.relative(ROOT, file)}`); continue; }
      if (!local.has(abs)) {
        const hash = createHash("sha256").update(await readFile(abs)).digest("hex");
        local.set(abs, { hash, name: cleanName(path.basename(abs)), size: s.size, refs: [] });
      }
      local.get(abs).refs.push({ file, ...ref });
    }
  }
}

// Posters: no guide has a link to change, so they have no refs. The sharpest size only exists for some videos.
for (const id of videos) if (!manifest[`youtube:${id}`]) remote.set(`youtube:${id}`, []);

console.log(`${files.length} guide files, ${local.size} local images, ${attached.size} GitHub attachments, ${remote.size} external images to move`);

if (DRY) {
  for (const [abs, info] of local)
    console.log(`  local  ${path.relative(ROOT, abs)} (${info.size} B)${manifest[info.hash] ? " already on CDN" : ""}`);
  for (const u of attached.keys()) console.log(`  github ${u}${manifest[u] ? " already on CDN" : manifest[`gone:${u}`] ? " gone" : ""}`);
  for (const u of remote.keys()) console.log(`  remote ${u}${manifest[u] ? " already on CDN" : manifest[`gone:${u}`] ? " gone" : refusedLately(u) ? " refused" : ""}`);
  process.exit(0);
}

const pending = [...local.values()].filter((i) => !manifest[i.hash]).length
  + [...attached.keys()].filter((u) => !manifest[u] && !manifest[`gone:${u}`]).length
  + [...remote.keys()].filter((u) => !manifest[u] && !manifest[`gone:${u}`] && !refusedLately(u)).length;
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

const failures = [];
const gone = [];     // source answered 404/410 (or, for GitHub attachments, 404)
const refused = [];  // the source site won't hand the picture over, so the guide keeps its link
const deferred = []; // still rate-limited, or not reached, when the tries or the time ran out; the next run picks them up

// Download GitHub attachments, so they go up with the local files below. Each one is keyed by its link,
// and named after the id in the link plus the extension its content type says.
for (const [u, refs] of attached) {
  if (manifest[u] || manifest[`gone:${u}`]) {
    if (manifest[`gone:${u}`]) gone.push(u);
    local.set(u, { hash: null, src: u, name: "", refs });
    continue;
  }
  if (outOfTime()) { deferred.push(u); continue; }
  let res;
  // A picture GitHub won't give us is left to the queue below, which knows more places to look.
  const queueIt = () => remote.set(u, refs);
  try { res = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(60_000) }); }
  catch (e) { if (isRaw(u)) queueIt(); else failures.push(`${u}: download failed (${e.message}), the next run tries again`); continue; }
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (isRaw(u) && !(res.ok && EXT_FOR_TYPE[type])) { queueIt(); continue; }
  if (res.status === 404 || res.status === 410) {
    manifest[`gone:${u}`] = today();
    gone.push(u);
    console.warn(`  gone on GitHub: ${u}`);
    continue;
  }
  if (!res.ok || !EXT_FOR_TYPE[type]) {
    // A video or a file that isn't a picture stays where it is; GitHub keeps serving it.
    console.warn(`  left on GitHub (${res.status} ${type || "no type"}): ${u}`);
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  // The CDN turns "image%201" back into "image 1" in its answer, so send a plain name it gives back unchanged.
  let id = u.split(/[?#]/)[0].split("/").filter(Boolean).pop().replace(/\.[a-z0-9]+$/i, "");
  try { id = decodeURIComponent(id); } catch { /* a literal % in the name: use it as written */ }
  id = id.replace(/[^\w.-]+/g, "-");
  const hash = createHash("sha256").update(buf).digest("hex");
  local.set(u, { hash, src: u, buf, name: `${id}.${EXT_FOR_TYPE[type]}`, size: buf.length, refs });
  console.log(`  downloaded ${u} (${type}, ${buf.length} B)`);
}

// Upload local images (and the downloaded attachments) in batches of 40
const urlFor = new Map(); // abs path, attachment url or remote url -> cdn url
const todo = [];
for (const [abs, info] of local) {
  if (info.src && manifest[info.src]) urlFor.set(abs, manifest[info.src]);
  else if (info.src && !info.hash) continue; // gone
  else if (manifest[info.hash]) { urlFor.set(abs, manifest[info.hash]); if (info.src) manifest[info.src] = manifest[info.hash]; }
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
// If the CDN refuses (quota full) or the network drops, stop calling it but keep going below,
// so links and the manifest are still saved for everything that did upload.
let stopped = null;
const call = async (...a) => {
  try { return await api(...a); }
  catch (e) { stopped = e.message; failures.push(`stopped early: ${e.message}`); return null; }
};
for (const [n, chunk] of batches.entries()) {
  if (stopped) break;
  if (outOfTime()) { deferred.push(...chunk.map(([abs, i]) => i.src ?? path.relative(ROOT, abs))); continue; }
  const form = new FormData();
  for (const [abs, info] of chunk) form.append("files[]", new Blob([info.buf ?? await readFile(abs)]), info.name);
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
    if (up) {
      urlFor.set(abs, up.url); manifest[info.hash] = up.url;
      if (info.src) manifest[info.src] = up.url;
      console.log(`  uploaded ${info.name} -> ${up.url}`);
    } else if ((data.uploads ?? []).length && !(data.failed ?? []).some((f) => f.filename === info.name)) {
      failures.push(`${info.name}: the CDN's answer didn't mention this file`);
    }
  }
  for (const f of data.failed ?? []) failures.push(`${f.filename}: ${f.reason}`);
  if (status !== 201 && !(data.uploads ?? []).length) failures.push(`batch ${n + 1}: status ${status} ${data.message ?? ""}`);
}

// Copy external images through a queue.
// The CDN fetches each image from its source site, and some sites (old Vercel deployments, for one)
// answer "429 Too Many Requests" when asked too fast. So the queue keeps at most one request per
// source site in flight, waits a gap between requests to the same site, widens that gap when a site
// says 429, and puts the image back in the queue with a growing, jittered delay. Images whose source
// answers 404 or 410 are tried again from the old rescue address and the Internet Archive; only when
// neither has a copy is the image noted as gone in the manifest and reported, and not asked for again.
// A site that refuses the CDN is not an error of this job: the image is noted, reported and left as it is.
const CONCURRENCY = Number(process.env.CDN_CONCURRENCY ?? 4);      // requests in flight, all sites together
const BASE_GAP = Number(process.env.CDN_HOST_GAP_MS ?? 1500);       // wait between requests to one site
const MAX_GAP = 60_000;
const MAX_TRIES = Number(process.env.CDN_MAX_TRIES ?? 6);

const hostOf = (u) => { try { return new URL(u).host; } catch { return "?"; } };
const hosts = new Map(); // host -> { gap, nextAt, busy }
const hostState = (h) => hosts.get(h) ?? hosts.set(h, { gap: BASE_GAP, nextAt: 0, busy: false }).get(h);
const jitter = (ms) => Math.round(ms * (0.75 + Math.random() * 0.5));
const transient = (msg) => /Failed to download: (429|5\d\d)|timed? ?out|ECONNRESET|socket hang up/i.test(msg);
const missing = (msg) => /Failed to download: (404|410)/.test(msg);
// The source's own "no". Anything else the CDN says (a bad key, a full account, its storage down) is a real failure.
const REFUSAL = /Failed to download: [34]\d\d|Could not resolve hostname|no public ip address|certificate verify failed|\d+ redirects|File too large/i;
const refusal = (msg, host) => msg.match(REFUSAL)?.[0] ?? (msg.includes(`Failed to open TCP connection to ${host}`) ? "no connection" : null);
// Older CDN answers had no content_type; those count as pictures.
// Drives and raw file hosts call a PDF "octet-stream"; what must not get in is a web page.
const isPicture = (up) => !up.content_type || /^(image|video)\/|^application\/(pdf|octet-stream)|^text\/plain/i.test(up.content_type);

// When the original is gone, two other copies are often still around: the old rescue address keeps a
// cached copy of some pictures, and the Internet Archive has many more. Try those before giving up.
async function fallbacksFor(u) {
  const out = [];
  if (u.startsWith("youtube:")) return [`https://i.ytimg.com/vi/${u.slice(8)}/hqdefault.jpg`];
  const src = sourceUrl(u);
  if (/^https:\/\/cdn\.hackclub\.com\/rescue/.test(u)) try { out.push(new URL(u).href); } catch { /* not an address */ }
  try {
    const res = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(src)}`, { signal: AbortSignal.timeout(20_000) });
    const snap = (await res.json())?.archived_snapshots?.closest;
    if (snap?.available && snap.timestamp) out.push(`https://web.archive.org/web/${snap.timestamp}id_/${src}`);
  } catch { /* the archive is slow or down: no copy from it this run */ }
  return out;
}

const queue = [];
for (const u of remote.keys()) {
  if (manifest[u]) { urlFor.set(u, manifest[u]); continue; }
  if (manifest[`gone:${u}`]) { gone.push(u); continue; }
  if (refusedLately(u)) { refused.push(u); continue; }
  queue.push({ u, tries: 0, readyAt: 0 });
}
let saved = 0;
const saveSoon = async () => { if (++saved % 20 === 0) await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n"); };

// The site won't hand this picture over. Note the day, so it isn't asked again before 30 days have passed.
function refuse(job, why) {
  manifest[`refused:${job.u}`] = today();
  refused.push(job.u);
  console.warn(`  refused by the source (${why}), asked again in ${REFUSED_DAYS} days: ${job.u}`);
}

/** Where an old rescue link leads, when that is a file on the CDN. */
async function rescued(u) {
  if (!/^https:\/\/cdn\.hackclub\.com\/rescue\?/.test(u)) return null;
  try {
    const to = (await fetch(u, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(20_000) })).headers.get("location");
    return to && isCdn(to) ? to : null;
  } catch { return null; }
}

/** Downloads a picture here and uploads it as a file. Answers its CDN address, or null. */
async function carry(src) {
  try {
    const res = await fetch(src, { headers: { "User-Agent": "Mozilla/5.0 (compatible; image-mover/1.0)" }, signal: AbortSignal.timeout(60_000) });
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!res.ok || !EXT_FOR_TYPE[type]) return null;
    const base = decodeURIComponent(new URL(src).pathname.split("/").pop() || "picture").replace(/\.[a-z0-9]+$/i, "");
    const form = new FormData();
    form.append("files[]", new Blob([await res.arrayBuffer()]), cleanName(`${base}.${EXT_FOR_TYPE[type]}`));
    return (await call("POST", "/uploads", form))?.data?.uploads?.[0]?.url ?? null;
  } catch { return null; }
}

async function copyOne(job) {
  job.src ??= job.u.startsWith("youtube:") ? `https://i.ytimg.com/vi/${job.u.slice(8)}/maxresdefault.jpg` : sourceUrl(job.u);
  const h = hostOf(job.src), hs = hostState(h);
  hs.busy = true;
  try {
    // An old rescue link often leads straight to a file that is on the CDN already.
    const known = job.tries ? null : await rescued(job.u);
    if (known) {
      urlFor.set(job.u, known); manifest[job.u] = known;
      console.log(`  already on the CDN: ${job.u} -> ${known}`);
      return void (await saveSoon());
    }
    const res = await call("POST", "/upload_from_url", JSON.stringify({ url: job.src }), { "Content-Type": "application/json" });
    if (!res) return;
    const { status, data } = res;
    const msg = `${data.code ?? ""} ${data.message ?? ""}`;
    if (data.url && !isPicture(data)) {
      // The site answered with a web page instead of the picture (a login page, a "checking your browser"
      // page, a "not found" page that says 200). Take the copy off the CDN again and leave the guide's link alone.
      await call("DELETE", `/upload/${data.id}`);
      const next = (job.fallbacks ??= await fallbacksFor(job.u)).shift();
      if (next) { Object.assign(job, { src: next, tries: 0, readyAt: 0 }); queue.push(job); }
      else refuse(job, `it sent ${data.content_type}, not a picture`);
    } else if (data.url) {
      urlFor.set(job.u, data.url); manifest[job.u] = data.url;
      delete manifest[`refused:${job.u}`];
      hs.gap = Math.max(BASE_GAP, Math.round(hs.gap * 0.8)); // ease back toward the normal pace
      console.log(`  copied ${job.u} -> ${data.url}${job.src !== sourceUrl(job.u) ? ` (from ${job.src})` : ""}`);
      await saveSoon();
    } else if (missing(msg) && (job.fallbacks ??= await fallbacksFor(job.u)).length) {
      job.src = job.fallbacks.shift();
      job.tries = 0;
      job.readyAt = 0;
      console.warn(`  gone at ${h}, trying another copy: ${job.src}`);
      queue.push(job);
    } else if (missing(msg)) {
      manifest[`gone:${job.u}`] = today();
      delete manifest[`refused:${job.u}`];
      gone.push(job.u);
      console.warn(`  gone at the source: ${job.u}`);
    } else if (transient(msg) && ++job.tries < MAX_TRIES) {
      if (/429/.test(msg)) hs.gap = Math.min(MAX_GAP, hs.gap * 2); // slow down for this site
      const wait = jitter(Math.min(5 * 60_000, 5000 * 2 ** job.tries));
      job.readyAt = Date.now() + wait;
      console.warn(`  ${h} busy (${msg.trim()}), try ${job.tries + 1} of ${MAX_TRIES} in ${Math.round(wait / 1000)}s`);
      queue.push(job);
    } else if (transient(msg)) {
      deferred.push(job.u);
      console.warn(`  still busy after ${MAX_TRIES} tries, left for the next run: ${job.u}`);
    } else if (refusal(msg, h)) {
      // Some sites refuse the CDN but not everyone, so try to carry the picture over ourselves.
      const up = await carry(job.src);
      if (up) {
        urlFor.set(job.u, up); manifest[job.u] = up;
        delete manifest[`refused:${job.u}`];
        console.log(`  carried ${job.u} -> ${up}`);
        await saveSoon();
      } else refuse(job, refusal(msg, h));
    } else {
      failures.push(`${job.u}: ${status} ${msg.trim()}`);
    }
  } finally {
    hs.busy = false;
    hs.nextAt = Date.now() + jitter(hs.gap);
  }
}

const running = new Set();
while (queue.length || running.size) {
  if (stopped) break;
  const now = Date.now();
  if (outOfTime()) { console.warn("  time budget used up, the rest is left for the next run"); break; }
  // Start whatever is ready: its own delay is over, its site isn't busy, and the site's gap has passed.
  let startedOne = false;
  for (let i = 0; i < queue.length && running.size < CONCURRENCY; i++) {
    const job = queue[i], hs = hostState(job.src || !job.u.startsWith("youtube:") ? hostOf(job.src ?? sourceUrl(job.u)) : "i.ytimg.com");
    if (job.readyAt > now || hs.busy || hs.nextAt > now) continue;
    queue.splice(i--, 1);
    const p = copyOne(job).finally(() => running.delete(p));
    running.add(p);
    startedOne = true;
  }
  if (!startedOne) await (running.size ? Promise.race([...running, sleep(250)]) : sleep(250));
}
await Promise.all(running);
deferred.push(...queue.map((j) => j.u)); // counted here, after the last requests have put back what they couldn't finish

// Rewrite references, file by file. Each link is changed at its own place in the text, so the same address
// in a code sample or in a picture's alt text stays as it is.
const touched = new Set([...local.values()].flatMap((i) => i.refs).concat([...remote.values()].flat()).map((r) => r.file));
for (const file of touched) {
  const text = await readFile(file, "utf8");
  let out = "", at = 0, changed = 0;
  for (const { url, start } of findImages(text).sort((a, b) => a.start - b.start)) {
    const to = isCdn(url) || start < at ? undefined : urlFor.get(isRemote(url) ? url : localPath(file, url));
    if (!to) continue;
    out += text.slice(at, start) + to;
    at = start + url.length;
    changed++;
  }
  if (!changed) continue;
  await writeFile(file, out + text.slice(at));
  console.log(`  rewrote ${changed} link(s) in ${path.relative(ROOT, file)}`);
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");

// Files in public/ are shared site files, so they stay; only a guide's own uploaded pictures are removed.
const PUBLIC_DIR = path.join(ROOT, "public") + path.sep;
if (!KEEP_LOCAL)
  for (const abs of local.keys())
    if (urlFor.has(abs) && !isRemote(abs) && !abs.startsWith(PUBLIC_DIR)) await unlink(abs).catch(() => {});

// A short report for the GitHub Actions run page (and the log).
const report = [
  "### Guide images",
  `- Moved to the CDN this run: ${todo.filter(([abs]) => urlFor.has(abs)).length + saved}`,
  `- Left for the next run (source still rate-limited or out of time): ${deferred.length}`,
  `- Gone everywhere (404 or 410, no other copy found): ${gone.length}`,
  `- Refused by the source, so the guide keeps its link: ${refused.length}`,
  `- Failed: ${failures.length}`,
];
if (deferred.length) report.push("", "<details><summary>Left for the next run</summary>", "", ...deferred.map((u) => `- ${u}`), "", "</details>");
if (gone.length) report.push("", "<details><summary>Gone at the source</summary>", "", ...gone.map((u) => `- ${u}`), "", "</details>");
if (refused.length) report.push("", "<details><summary>Refused by the source</summary>", "", ...refused.map((u) => `- ${u}`), "", "</details>");
if (failures.length) report.push("", "<details><summary>Failed</summary>", "", ...failures.map((f) => `- ${f}`), "", "</details>");
if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, report.join("\n") + "\n", { flag: "a" });
console.log(`\n${deferred.length} left for the next run, ${gone.length} gone at the source, ${refused.length} refused by the source, ${failures.length} failed.`);

// Only real failures make the job red. Rate-limited images are picked up by the next run, and images that
// no longer exist at their source, or that the source won't hand over, can't be copied by anyone.
if (failures.length) {
  console.error(`\n${failures.length} image(s) failed:\n  ` + failures.join("\n  "));
  process.exit(1);
}
console.log("Done.");
