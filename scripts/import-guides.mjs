// Moves every guide from Hack Club's three old guide sites into src/content/docs/guides/.
//
//   node scripts/import-guides.mjs <sources-folder>
//
// The sources folder holds clones of:
//   hackclub/       github.com/hackclub/hackclub (only workshops/ is needed: a sparse checkout is fine)
//   jams/           github.com/hackclub/jams
//   guides-api.json the list at guides.hackclub.com/api/guides (its Airtable table)
//
// Every guide keeps its authors, a link to where it first lived and its licence. Guides that appear on
// more than one site are kept once (see "Duplicates" in the log). Running it again rewrites the files it
// made before (they carry `imported: true`) and leaves hand-written guides alone. Guides listed in
// docs/cut-guides.csv were cut on purpose, so it skips them.
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCutGuides } from './cut-guides.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'src/content/docs/guides');
const src = process.argv[2];
if (!src) {
  console.error('Usage: node scripts/import-guides.mjs <sources-folder>');
  process.exit(1);
}

const CC = 'CC BY-SA 4.0';
const log = { made: 0, dupes: [], skipped: [], noPicture: [], removed: [] };

// ---------- small helpers ----------

const read = (p) => readFileSync(p, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();

// A tiny front matter reader: the old sites use flat `key: value` lines and `>` folded text.
function splitFront(text) {
  const m = text.replace(/^\uFEFF/, '').match(/^\s*---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!m) return [{}, text];
  const data = {};
  const lines = m[1].split('\n');
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v === '>' || v === '|' || v === '>-' || v === '|-') {
      const block = [];
      while (i + 1 < lines.length && /^\s+\S|^\s*$/.test(lines[i + 1]) && !/^[A-Za-z_][\w-]*:/.test(lines[i + 1])) block.push(lines[++i].trim());
      v = block.join(' ').trim();
    } else if (/^'.*'$/.test(v)) v = v.slice(1, -1).replace(/''/g, "'");
    else if (/^".*"$/.test(v)) v = v.slice(1, -1).replace(/\\"/g, '"');
    data[kv[1]] = v;
  }
  return [data, text.slice(m[0].length)];
}

const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const key = (s) => slugify(s).replace(/-/g, '');
const q = (s) => JSON.stringify(String(s ?? '').replace(/\s+/g, ' ').trim());
const https = (u) => (u ? u.replace(/^http:\/\/(cdn\.hackclub\.com|hackclub\.com)/, 'https://$1') : u);
const normUrl = (u) =>
  (u ?? '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[?#].*$/, '').replace(/\/+$/, '');

// "60 Min", "2 Hours", "1-2 hrs" -> "60 minutes", "2 hours", "1-2 hours"
function tidyTime(t) {
  if (!t) return undefined;
  const s = t.trim().replace(/\s+/g, ' ');
  const m = s.match(/^(\d+(?:\.\d+)?(?:\s*(?:-|to)\s*\d+(?:\.\d+)?)?)\s*(m|min|mins|minutes?|h|hr|hrs|hours?)\b/i);
  if (!m) return s;
  const n = m[1].replace(/\s*(?:-|to)\s*/, '-');
  const unit = /^m/i.test(m[2]) ? 'minutes' : n === '1' ? 'hour' : 'hours';
  return `${n} ${unit}`;
}

// "Beginner" -> "beginner". Anything else counts as beginner, since every old site wrote for beginners.
const level = (d) => {
  const s = (d ?? '').toLowerCase();
  return s.includes('adv') ? 'advanced' : s.includes('inter') ? 'intermediate' : 'beginner';
};

// The site's topics, in the order a guide is placed by: the first match is its main topic.
const topicRules = [
  ['Hardware', /\b(pcb|circuit|electronic|arduino|raspberry ?pi|solder|kicad|easyeda|keyboard|macropad|micro ?controller|esp32|rp2040|pico\b(?!-8)|breadboard|sensor|hardware|usb hub|led\b|leds\b|firmware|qmk|midi|flight controller)/i],
  ['CAD', /\b(cad\b|tinkercad|fusion ?360|onshape|openscad|3d[- ]print|cookie cutter|keycaps?|freecad|blender)/i],
  ['Games', /\b(games?\b|godot|kaboom|pygame|unity\b|sprig|pico-8|phaser|breakout|platformer|bumpteroids|battleship|clicker|flappy|snake\b|pong\b|tetris|minecraft)/i],
  ['Bots', /\b(bots?\b|discord|slack (bot|app)|telegram|twilio|sms\b|chatbot)/i],
  ['AI', /\b(ai\b|a\.i\.|artificial intelligence|machine learning|neural|gpt|openai|llm|tensorflow|ml5|teachable machine|image recognition|nlp)/i],
  ['Terminal', /\b(cli\b|command[- ]line|terminal|bash\b|shell script|linux|riceathon|dotfiles|git\b|npm package|python|turtle)/i],
  ['Web', /\b(web|html|css|javascript|website|site\b|react|svelte|vue|next\.?js|node|express|api\b|browser|p5|canvas|tailwind|chrome extension)/i],
];
// Guides for running a club (meetings, leaders, hosting a workshop) go under Clubs, judged by their
// title and description only, since many coding guides mention clubs in passing.
const clubRule = /\b(leadership|club (meeting|members|leaders?)|your club|leader prep|running an? \w+ workshop|run(ning)? a hackathon|first meeting|recruit(ing)?|mentors)\b/i;
// `head` is what the guide says it is (title, description, keywords); `body` is its opening, used only
// when the head names no topic, and never for Bots or Clubs, which many guides mention in passing.
function topicsFor(head, body = '') {
  const inHead = topicRules.filter(([, re]) => re.test(head)).map(([n]) => n);
  if (clubRule.test(head)) return ['Clubs', ...inHead.filter((n) => n !== 'Web')].slice(0, 3);
  if (inHead.length) return inHead.slice(0, 3);
  const strongHardware = /\b(pcb|arduino|raspberry ?pi|solder|breadboard|kicad|esp32)\b/i;
  const inBody = topicRules
    .filter(([n, re]) => n !== 'Bots' && (n === 'Hardware' ? strongHardware.test(body) : re.test(body)))
    .map(([n]) => n);
  return inBody.length ? inBody.slice(0, 2) : ['Web'];
}

// Code fences tell us which languages a guide uses.
const langNames = {
  html: 'HTML', css: 'CSS', js: 'JavaScript', javascript: 'JavaScript', jsx: 'JavaScript', ts: 'TypeScript', typescript: 'TypeScript',
  py: 'Python', python: 'Python', rb: 'Ruby', ruby: 'Ruby', go: 'Go', rust: 'Rust', rs: 'Rust', c: 'C', cpp: 'C++', 'c++': 'C++',
  java: 'Java', swift: 'Swift', kotlin: 'Kotlin', lua: 'Lua', php: 'PHP', sql: 'SQL', glsl: 'GLSL', gdscript: 'GDScript', svelte: 'Svelte',
  vue: 'Vue', bash: 'Bash', sh: 'Bash', shell: 'Bash', dart: 'Dart', arduino: 'Arduino', ino: 'Arduino', cs: 'C#', csharp: 'C#',
};
function languagesIn(body, extra = []) {
  const count = new Map();
  for (const m of body.matchAll(/^\s*```+\s*([A-Za-z+#]+)/gm)) {
    const n = langNames[m[1].toLowerCase()];
    if (n) count.set(n, (count.get(n) ?? 0) + 1);
  }
  const fromCode = [...count].sort((a, b) => b[1] - a[1]).map(([n]) => n).slice(0, 3);
  return [...new Set([...extra.filter(Boolean), ...fromCode])].slice(0, 4);
}

// "@MaxWofford, Jane Doe & @x" -> authors. A handle becomes a GitHub profile; a plain name stays a name.
function authorsFrom(s) {
  if (!s) return [];
  return s
    .split(/\s*(?:,|&|\band\b)\s*/)
    .map((p) => p.trim().replace(/^\[|\]$/g, ''))
    .filter(Boolean)
    .map((p) => {
      const handle = p.match(/^@?([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))$/);
      if (p.startsWith('@') && handle) return { name: `@${handle[1]}`.slice(1), github: handle[1] };
      if (handle && !/\s/.test(p) && /[a-z]/.test(p) && /^[A-Za-z0-9-]+$/.test(p) && p === p.toLowerCase()) return { name: p, github: p };
      return { name: p };
    });
}

// ---------- body clean-up ----------

// HTML that may stay as HTML in a guide. Anything else outside code (a stray <html>, <script>, or a
// React component from the old sites) is shown as text, so it can't break or run on the page.
const keepTags = new Set([
  'a', 'abbr', 'aside', 'b', 'blockquote', 'br', 'center', 'code', 'dd', 'del', 'details', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'iframe', 'img', 'ins', 'kbd', 'li', 'mark', 'ol', 'p', 'picture', 'pre', 'q', 's',
  'small', 'source', 'span', 'strong', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul', 'video', 'audio',
]);

function escapeStrayTags(line) {
  // Leave inline code alone.
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(/<\/?([A-Za-z][\w-]*)([^<>]*)>?/g, (tag, name) => (keepTags.has(name.toLowerCase()) && !/\son\w+\s*=/i.test(tag) ? tag : tag.replace(/</g, '&lt;'))),
    )
    .join('');
}

function attr(s, name) {
  return s.match(new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|\\{["'\`]([^"'\`]*)["'\`]\\})`))?.slice(1).find((x) => x !== undefined);
}

function cleanBody(body, { title, base }) {
  let b = body.replace(/\r\n?/g, '\n');
  // The page shows the title already.
  b = b.replace(/^\s*#\s+[^\n]+\n/, '');
  // Old jam components -> plain HTML that reads the same.
  b = b.replace(/<Dropdown\s+title=(?:"([^"]*)"|'([^']*)'|\{["'`]([^"'`]*)["'`]\})\s*>/g, (_, a, c, d) => `<details>\n<summary>${a ?? c ?? d}</summary>\n`);
  b = b.replace(/<\/Dropdown>/g, '\n</details>');
  b = b.replace(/<Grid\b[^>]*>/g, '<div class="jam-grid">\n').replace(/<\/Grid>/g, '\n</div>');
  b = b.replace(/<GridItem\b[^>]*>/g, '<div>\n').replace(/<\/GridItem>/g, '\n</div>');
  b = b.replace(/<Comment\s+githubUser=["']([^"']+)["']\s*>/g, (_, u) => `<aside class="jam-comment">\n<p class="jam-comment-by">A note from @${u}</p>\n`);
  b = b.replace(/<\/Comment>/g, '\n</aside>');
  b = b.replace(/<Announcement\b([\s\S]*?)\/>/g, (_, a) => {
    const copy = attr(a, 'copy');
    const caption = attr(a, 'caption');
    let href = attr(a, 'href');
    if (href && href.startsWith('/batch/')) return ''; // "go to the next part": the parts follow on this page
    if (href && href.startsWith('/')) href = `https://jams.hackclub.com${href}`;
    if (!copy) return '';
    return `\n:::note[${copy.replace(/[[\]]/g, '')}]\n${caption ?? ''}${href ? ` [Open it](${href})` : ''}\n:::\n`;
  });
  // Pictures saved next to the old guide: point at the original copy on GitHub.
  b = b.replace(/(!\[[^\]]*\]\()(?!https?:|\/\/|#|data:)\.?\/?([^)\s]+)/g, (_, pre, p) => `${pre}${base}${p}`);
  b = b.replace(/(<img\b[^>]*\ssrc=["'])(?!https?:|\/\/|data:)\.?\/?([^"']+)/g, (_, pre, p) => `${pre}${base}${p}`);
  b = b.replace(/http:\/\/cdn\.hackclub\.com/g, 'https://cdn.hackclub.com');

  // Some old guides pasted their author's own API keys into the code. Readers should use their own,
  // and a real key must never be published again, so each one becomes a placeholder.
  b = b
    .replace(/(?<![A-Za-z0-9])sk-(?:proj-)?[A-Za-z0-9_-]{20,}/g, 'YOUR_OPENAI_API_KEY')
    .replace(/(?<![A-Za-z0-9])AIza[0-9A-Za-z_-]{30,}/g, 'YOUR_FIREBASE_API_KEY')
    .replace(/(?<![A-Za-z0-9])(?:ghp_|gho_|github_pat_)[A-Za-z0-9_]{20,}/g, 'YOUR_GITHUB_TOKEN')
    .replace(/(?<![A-Za-z0-9])xox[abprs]-[A-Za-z0-9-]{10,}/g, 'YOUR_SLACK_TOKEN')
    .replace(/(apiKey\s*[:=]\s*['"])[A-Za-z0-9_-]{30,}(['"])/g, '$1YOUR_FIREBASE_API_KEY$2');

  // Escape stray tags outside code, line by line (fenced and indented code stay as they are).
  let fence = null;
  b = b
    .split('\n')
    .map((line) => {
      // A fence line has nothing after its language; "```<div>``` is a box" is inline code, not a fence.
      const f = line.match(/^\s*(`{3,}|~{3,})[^`]*$/);
      if (f) {
        if (!fence) {
          fence = f[1][0];
          // The highlighter only knows lower-case language names ("JavaScript" fails, "javascript" works).
          // A name with other marks after it ("w!") isn't a language at all, so it shows as plain text.
          return line
            .replace(/^(\s*(?:`{3,}|~{3,})\s*)[A-Za-z][\w+#-]*[^\w\s+#-]\S*\s*$/, '$1text')
            .replace(/^(\s*(?:`{3,}|~{3,})\s*)([A-Za-z][\w+#-]*)/, (_, a, lang) => a + lang.toLowerCase())
            // GameMaker Language isn't one the highlighter knows; its syntax is close to JavaScript's.
            .replace(/^(\s*(?:`{3,}|~{3,})\s*)gml\b/, '$1js title="GameMaker Language"');
        }
        if (f[1][0] === fence) fence = null;
        return line;
      }
      if (fence || /^( {4}|\t)/.test(line)) return line;
      return escapeStrayTags(line);
    })
    .join('\n');
  if (fence) b += '\n```'; // an unclosed fence would swallow the credits
  return b.trim() + '\n';
}

// A note at the top of guides that lean on tools that have changed since.
function changedToolsNote(body) {
  const notes = [];
  if (/repl\.it|replit/i.test(body))
    notes.push('It was written for repl.it (now Replit), which has changed a lot since. The steps work in any editor, such as [vscode.dev](https://vscode.dev) or [CodeSandbox](https://codesandbox.io), though some screens will look different.');
  if (/glitch\.com|glitch\.me/i.test(body)) notes.push('Glitch no longer hosts projects, so use another host, such as [GitHub Pages](https://pages.github.com), where it mentions Glitch.');
  if (/c9\.io|cloud ?9 (workspace|account|sidebar|homepage|dashboard)|in cloud ?9|into cloud ?9/i.test(body))
    notes.push('Cloud9 has closed, so use [GitHub Codespaces](https://github.com/features/codespaces) or [vscode.dev](https://vscode.dev) where it mentions Cloud9.');
  if (/deploy[^.]{0,60}heroku|heroku (create|login)|git push heroku/i.test(body))
    notes.push('Heroku no longer has a free plan, so host it on [Render](https://render.com) or [Nest](https://hackclub.app) instead where it uses Heroku.');
  if (/api\.openai\.com\/v1\/completions|text-davinci/i.test(body))
    notes.push('OpenAI has retired the text-davinci models and its old completions address. Send `messages` to `https://api.openai.com/v1/chat/completions` with a current model, as in [its quickstart](https://platform.openai.com/docs/quickstart), where the code calls `v1/completions`.');
  return notes.length ? `:::caution[Some tools have changed]\n${notes.join(' ')}\n:::\n\n` : '';
}

// ---------- writing ----------

const words = (s) => new Set((s ?? '').toLowerCase().match(/[a-z]{4,}/g) ?? []);
function similar(a, b) {
  const A = words(a);
  const B = words(b);
  let both = 0;
  for (const w of A) if (B.has(w)) both++;
  return both / (A.size + B.size - both || 1);
}

const made = new Map(); // slug -> guide
const byTitle = new Map(); // title key -> slug
const byUrl = new Map(); // normalized url -> slug

// Guides left out on purpose. Ended programs stay; these go because the guide itself no longer works,
// because it is only about taking part in one program (shipping, submitting, grants, rules), or because it is empty.
const cloud9 = 'it needs Cloud9, which has closed, and Hack Club had already moved it to its Retired section';
const retired = {
  ajar: cloud9,
  bumpteroids: cloud9,
  chat: cloud9,
  'rails-notes': cloud9,
  'todo-app-using-meanjs': cloud9,
  'cringe-101': cloud9,
  'styled-components': 'it is built on the Dark Sky API, which shut down in 2023',
  'not-hotdog': "it uses Clarifai's old Python client (clarifai.rest), which Clarifai has removed",
  'crappy-bird': 'it runs in Hack Club Game Lab, whose site is gone (Sprig took its place)',
  gamelab: 'it runs in Hack Club Game Lab, whose site is gone (Sprig took its place)',
  'about-funding-and-cost': "it is Forge's note on how to spend its grants, not a guide",
  'get-a-hardware-project-ready-to-ship': "it is Voyage's checklist for shipping a project to its reviewers",
  'tty-start': "it is tty's steps for tracking hours and shipping to its shop",
  'onboard-grant': "it is OnBoard's steps for requesting its PCB grant",
  'hardware-codex-index': "it is the Codex's journal format for Hack Club reviews",
  'challenge-ridiculous-api': 'it only introduces a July 2018 challenge',
  'p5-challenge': 'it only introduces a repl.it challenge and points to its boilerplate',
  'your-first-ship': "it walks club members through Slack's ship channel, not a project",
  'code-your-first-site-and-get-boba': "it is Boba Drops' slides for submitting a site to get boba",
  wishlist: 'it is a list of workshop ideas, not a guide',
  'fly-io': 'its page only says "Guide coming soon!"',
  'make-the-case': 'its page is a two-line intro to steps the repo never added',
};

// Guides that were taken off the site on purpose (docs/cut-guides.csv, with the reason for each). They're found by
// their file name or by the address they first had, so a guide that was cut is never brought in again.
// To bring one back, take its line out of that file first.
const cutBySlug = new Map();
const cutByUrl = new Map();
// Some guides that stay came from the same address as one that was cut, so that address can't tell them apart.
const guidesDir = join(root, 'src/content/docs/guides');
const keptUrls = new Set(
  readdirSync(guidesDir)
    .filter((f) => /\.mdx?$/.test(f))
    .map((f) => normUrl(readFileSync(join(guidesDir, f), 'utf8').match(/^source: *["']?([^"'\n]+)/m)?.[1])),
);
for (const c of readCutGuides(root)) {
  cutBySlug.set(c.guide, c);
  const url = normUrl(c.original_address);
  if (url && !keptUrls.has(url)) cutByUrl.set(url, c);
}

function add(g) {
  const cut = cutBySlug.get(slugify(g.slug || g.title)) ?? [g.source, g.url].filter(Boolean).map((u) => cutByUrl.get(normUrl(u))).find(Boolean);
  if (cut) {
    log.removed.push(`${g.title}: cut on ${cut.cut_on}. ${cut.reason}`);
    return;
  }
  const gone = retired[slugify(g.slug || g.title)];
  if (gone) {
    log.removed.push(`${g.title}: ${gone}`);
    return;
  }
  let slug = slugify(g.slug || g.title);
  const tkey = key(g.title);
  const urls = [g.source, g.url, ...(g.alsoAt ?? [])].filter(Boolean).map(normUrl);
  // Same title or same address: the same guide. Same name only: the same guide if the words mostly match
  // (a workshop that later became a jam), otherwise two guides that need two names.
  const clash =
    byTitle.get(tkey) ??
    urls.map((u) => byUrl.get(u)).find(Boolean) ??
    (made.has(slug) && similar(made.get(slug).body, g.body) > 0.5 ? slug : undefined);
  if (clash) {
    const kept = made.get(clash);
    // A full guide beats a link to it; otherwise the first one in (jams, then workshops, then links) stays.
    if (kept.type === 'link' && g.type !== 'link') {
      log.dupes.push(`${g.title} (${g.kind}) replaces the link "${kept.title}"`);
      made.delete(clash);
    } else {
      log.dupes.push(`${g.title} (${g.kind}, ${g.source ?? g.url}) is the same as "${kept.title}" (${kept.kind}): kept once`);
      for (const u of urls) byUrl.set(u, clash);
      return;
    }
  }
  if (made.has(slug) && !made.has(slugify(g.title))) slug = slugify(g.title);
  while (made.has(slug)) slug += '-2';
  g.slug = slug;
  made.set(slug, g);
  byTitle.set(tkey, slug);
  for (const u of urls) byUrl.set(u, slug);
}

function frontMatter(g) {
  const lines = ['---', `title: ${q(g.title)}`, `description: ${q(g.description || g.title)}`, `type: ${g.type}`];
  if (g.authors?.length)
    lines.push('authors:', ...g.authors.map((a) => `  - { name: ${q(a.name)}${a.github ? `, github: ${q(a.github)}` : ''} }`));
  if (g.credits?.length)
    lines.push('credits:', ...g.credits.map((c) => `  - { name: ${q(c.name)}, for: ${q(c.for)}${c.url ? `, url: ${q(c.url)}` : ''} }`));
  if (g.source) lines.push(`source: ${q(g.source)}`);
  if (g.license) lines.push(`license: ${q(g.license)}`);
  if (g.url) lines.push(`url: ${q(g.url)}`);
  if (g.ysws) lines.push(`ysws: ${g.ysws}`);
  lines.push(`topics: [${g.topics.join(', ')}]`);
  if (g.languages?.length) lines.push(`languages: [${g.languages.map(q).join(', ')}]`);
  if (g.difficulty) lines.push(`difficulty: ${g.difficulty}`);
  if (g.time) lines.push(`time: ${q(g.time)}`);
  if (g.thumbnail) lines.push(`thumbnail: ${q(g.thumbnail)}`);
  if (g.slides) lines.push(`slides: ${q(g.slides)}`);
  if (g.video) lines.push(`video: ${q(g.video)}`);
  lines.push('imported: true', '---', '');
  return lines.join('\n');
}

// ---------- 1. Jams (single jams, then multi-part batches) ----------

const jamsDir = join(src, 'jams/jams');
const jamBase = (path) => `https://raw.githubusercontent.com/hackclub/jams/main/jams/${path}/`;
function jamGuide(data, body, path, kind) {
  const keywords = data.keywords ?? '';
  const contributors = authorsFrom(data.contributor);
  return {
    kind,
    type: 'jam',
    slug: data.slug || path.split('/').pop(),
    title: data.title,
    description: data.description,
    authors: contributors.length ? contributors : [{ name: 'Hack Club', github: 'hackclub' }],
    credits: [],
    source: `https://jams.hackclub.com/${kind === 'batch' ? 'batch' : 'jam'}/${data.slug || path.split('/').pop()}`,
    license: undefined,
    topics: topicsFor([data.title, keywords, data.language, data.description].join(' ')),
    languages: languagesIn(body, (data.language ?? '').split(',').map((s) => s.trim())),
    difficulty: level(data.difficulty),
    time: tidyTime(data.timeEstimate) ?? '1 hour',
    thumbnail: https(data.thumbnail) || undefined,
    slides: [data.presentationPlay, data.presentation].find((u) => /^https:\/\//.test(u ?? '')),
    video: /^https:\/\//.test(data.video ?? '') ? data.video : undefined,
    body,
  };
}

for (const dir of readdirSync(join(jamsDir, 'singles'))) {
  const file = join(jamsDir, 'singles', dir, 'en-US.md');
  if (!existsSync(file)) continue;
  const [data, body] = splitFront(read(file));
  const g = jamGuide(data, body, `singles/${dir}`, 'jam');
  g.body = cleanBody(body, { title: g.title, base: jamBase(`singles/${encodeURIComponent(dir)}`) });
  add(g);
}

for (const dir of readdirSync(join(jamsDir, 'batches'))) {
  const readme = join(jamsDir, 'batches', dir, 'readMe', 'en-US.md');
  if (!existsSync(readme)) continue;
  const [data, intro] = splitFront(read(readme));
  const parts = readdirSync(join(jamsDir, 'batches', dir))
    .filter((p) => /^part-\d+$/.test(p))
    .sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1]));
  // One page per batch: the intro, then each part as a section (its own headings one level down).
  let body = cleanBody(intro.replace(/<!--[\s\S]*?-->/g, ''), { title: data.title, base: jamBase(`batches/${dir}/readMe`) });
  const partAuthors = [];
  parts.forEach((p, i) => {
    const file = join(jamsDir, 'batches', dir, p, 'en-US.md');
    if (!existsSync(file)) return;
    const [pd, pb] = splitFront(read(file));
    partAuthors.push(...authorsFrom(pd.contributor));
    const inner = cleanBody(pb, { title: pd.title, base: jamBase(`batches/${dir}/${p}`) }).replace(/^(#{2,5})(?=\s)/gm, '$1#');
    body += `\n## Part ${i + 1}: ${(pd.title ?? '').replace(/^part\s*\d+\s*[:.-]?\s*/i, '') || `Part ${i + 1}`}\n\n${inner}`;
  });
  const g = jamGuide(data, body, `batches/${dir}`, 'batch');
  const seen = new Set();
  g.authors = [...g.authors, ...partAuthors].filter((a) => !seen.has(a.name.toLowerCase()) && seen.add(a.name.toLowerCase()));
  g.type = 'batch';
  g.body = body;
  add(g);
}

// ---------- 2. Workshops (hackclub/hackclub, CC BY-SA 4.0 for the words) ----------

const wsDir = join(src, 'hackclub/workshops');
for (const dir of readdirSync(wsDir).sort()) {
  const file = join(wsDir, dir, 'README.md');
  if (!isDir(join(wsDir, dir)) || !existsSync(file)) continue;
  const [data, raw] = splitFront(read(file));
  // A workshop with no front matter: its first heading is its name, its first sentence its description.
  data.name ??= raw.match(/^#\s+(.+)$/m)?.[1].trim();
  data.description ??= raw
    .replace(/^#.*$/gm, '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/!\[[^\]]*\]\([^)]*\)|<[^>]+>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim())
    .find((p) => p.length > 30)
    ?.match(/^[^.!?]+[.!?]?/)?.[0];
  if (!data.name) {
    log.skipped.push(`workshops/${dir}: no name`);
    continue;
  }
  const words = raw.split(/\s+/).length;
  const said = raw.slice(0, 3000).match(/(?:take|takes|around|about|approximately)[^.\n]{0,40}?(\d+(?:\s*(?:-|to)\s*\d+)?)\s*(minutes?|mins?|hours?|hrs?)/i);
  const time = said ? tidyTime(`${said[1]} ${said[2]}`) : words > 4000 ? '2 hours' : words > 1800 ? '1 hour' : '45 minutes';
  const base = `https://raw.githubusercontent.com/hackclub/hackclub/main/workshops/${encodeURIComponent(dir)}/`;
  const body = changedToolsNote(raw) + cleanBody(raw, { title: data.name, base });
  const authors = authorsFrom(data.author);
  add({
    kind: 'workshop',
    type: 'workshop',
    slug: dir.replace(/_/g, '-'),
    title: data.name,
    description: data.description,
    authors: authors.length ? authors : [{ name: 'Hack Club', github: 'hackclub' }],
    credits: [],
    source: `https://workshops.hackclub.com/${dir}/`,
    alsoAt: [`https://github.com/hackclub/hackclub/tree/main/workshops/${dir}`],
    license: CC,
    topics: topicsFor(`${data.name} ${data.description ?? ''}`, raw.slice(0, 1500)),
    languages: languagesIn(raw),
    difficulty: words > 5000 ? 'intermediate' : 'beginner',
    time,
    thumbnail: data.img ? (data.img.startsWith('http') ? https(data.img) : `${base}${data.img.replace(/^\.?\//, '')}`) : undefined,
    body,
  });
}

// Which program a link was made for, by its address. Only programs that have a page here.
const programs = new Set(readdirSync(join(root, 'src/content/docs/ysws')).map((f) => f.replace(/\.mdx?$/, '')));
const yswsFor = (url) => {
  const p = normUrl(url).split('.')[0];
  return programs.has(p) ? p : undefined;
};
const keywordTopic = { cad: 'CAD', hardware: 'Hardware', pcb: 'Hardware', 'web development': 'Web', web: 'Web', game: 'Games', games: 'Games', 'game development': 'Games', ai: 'AI', linux: 'Terminal', github: 'Web', git: 'Web' };

// ---------- 3. Program guides: the guides Hack Club's programs keep in their own repos ----------

// programs/manifest.json lists them and programs/files holds each file with who changed it (from its
// git history). Programs with a page here (running or ended) link their guides to it. A guide from a program
// that has ended stays only when it still teaches something on its own, and names the program in its
// credits. A repo with a licence (MIT) is copied in full. A repo with no licence is listed as a link to
// the original, since nobody has given permission to copy it.
const progDir = join(src, 'programs');
const programName = { tty: 'tty', cupid: 'Cupid', sprig: 'Sprig', forge: 'Forge', folktale: 'Folktale', storyboard: 'Storyboard', highway: 'Highway', stasis: 'Stasis', blueprint: 'Blueprint', hackcraft: 'Hackcraft' };
const programSite = { tty: 'https://tty.hackclub.com', cupid: 'https://cupid.hackclub.com', sprig: 'https://sprig.hackclub.com', highway: 'https://highway.hackclub.com' };
// The same projects from Blueprint and Highway, linked from the old guide lists: the newer guide replaces them.
const replaces = {
  'forge/guides/blinky/guide.md': ['https://blueprint.hackclub.com/starter-projects/blinky'],
  'forge/guides/squeak/guide.md': ['https://blueprint.hackclub.com/starter-projects/squeak'],
  'forge/guides/split-keyboard/guide.md': ['https://blueprint.hackclub.com/starter-projects/split-keyboard'],
  'forge/guides/flightcontroller/guide.md': ['https://blueprint.hackclub.com/starter-projects/flightcontroller'],
  'forge/guides/midi/guide.md': ['https://blueprint.hackclub.com/starter-projects/midi'],
  'forge/guides/hackpad/guide.md': ['https://blueprint.hackclub.com/hackpad'],
  'highway/app/views/guides/custom-keycaps.md': ['https://highway.hackclub.com/guides/custom-keycaps'],
  'highway/app/views/guides/markdown.md': ['https://highway.hackclub.com/guides/beautiful-readmes'],
};
// People who wrote a guide that someone else committed.
const writtenBy = { 'tty/guides/kovid.mdx': [{ name: 'Kovid Goyal' }] };
// Where a guide opens with a greeting instead of saying what it covers, a short summary of it.
const H = 'highway/app/views/guides/';
const blurbs = {
  [H + 'anicept-vex-corexy.md']: 'How one maker designed and built a CoreXY 3D printer, with the safety rules to follow first.',
  [H + 'game-console.md']: 'How one maker built a retro game console from scratch with RetroPie, and what they learned.',
  [H + 'markdown.md']: 'Write good looking READMEs and journals in Markdown, from titles to tables.',
  [H + 'doublerow.md']: 'Wire a big keyboard with encoders, a screen and RGB on a Pico without an IO expander.',
  [H + 'decorative-cad-tips.md']: 'Fusion techniques for the decorative parts of a case: patterns, text, fillets and more.',
  [H + 'JLC-cost-optimizing.md']: 'Bring down the cost of a JLCPCB order, from board size to assembly choices.',
  [H + 'jukebox.md']: 'How one maker built a real version of the Minecraft jukebox.',
  'stasis/app/starter-projects/content/bluetooth.mdx': 'Build a small display that shows messages sent from your phone over Bluetooth.',
  'stasis/app/starter-projects/content/spotify-display.mdx': 'Build an ESP32 screen that shows what you are playing on Spotify, from CAD to code.',
  'folktale/guide/4-how-to-code.md': 'The Python you need for a text adventure: printing, variables, input and if statements.',
  'folktale/guide/5-gamedev.md': 'Plan and write a text adventure game in Python, one room at a time.',
};

// "| title | Blinky |" tables (Blueprint, Forge) or --- front matter (tty, Storyboard) -> fields and body.
function programFront(text) {
  if (text.startsWith('---\n')) return splitFront(text);
  const data = {};
  const lines = text.split('\n');
  let i = 0;
  while (i < lines.length && /^\s*\|/.test(lines[i])) {
    const m = lines[i].match(/^\s*\|\s*([a-z]+)\s*\|\s*(.*?)\s*\|\s*$/i);
    if (m && !/^-+$/.test(m[1])) data[m[1].toLowerCase()] = m[2];
    i++;
  }
  return [data, i ? lines.slice(i).join('\n') : text];
}
const capital = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// "Made by @Kai Pereira", "Written by: alexren", "guide by @egg_splats" near the top -> that person.
function namedAuthor(body) {
  const m = body.slice(0, 1500).match(/(?:made|written|guide|tutorial) by:?\s*\[?@?([A-Za-z][\w .'-]{1,30}?)(?:\]|\s*[!(,.\n*]|\s+on\b|\s+and\b|$)/im);
  return m ? m[1].trim() : undefined;
}

// Some program guides are titled for their place in the program's own menu ("Nest" under "Hosting");
// on their own here they need a title that says what you make.
const retitle = {
  'raspapi/src/content/guides/building/codespaces.md': 'Code your API in GitHub Codespaces',
  'raspapi/src/content/guides/building/go.md': 'Build an API in Go',
  'raspapi/src/content/guides/building/python-fastapi.md': 'Build an API in Python with FastAPI',
  'raspapi/src/content/guides/building/ts-hono.md': 'Build an API in TypeScript with Hono',
  'raspapi/src/content/guides/building/c-mongoose.md': 'Build an API in C with Mongoose',
  'raspapi/src/content/guides/hosting/cf-tunnels.md': 'Put your API online with Cloudflare Tunnel',
  'raspapi/src/content/guides/hosting/fly.md': 'Host your API on Fly.io',
  'raspapi/src/content/guides/hosting/nest.md': 'Host your API on Nest',
  'raspapi/src/content/guides/hosting/ngrok.md': 'Put your API online with ngrok',
  'stern-docs/content/cloudfall/guides/immich.md': 'Host your own photo library with Immich',
  'stern-docs/content/cloudfall/guides/jellyfin.md': 'Host your own media server with Jellyfin',
  'stern-docs/content/cloudfall/guides/navidrome.md': 'Host your own music server with Navidrome',
  'stern-docs/content/cloudfall/guides/pi-hole.md': 'Block ads on your network with Pi-hole',
  'stern-docs/content/cloudfall/guides/syncthing.md': 'Sync files between devices with Syncthing',
  'stern-docs/content/cloudfall/guides/tubearchivist.md': 'Archive YouTube videos with Tube Archivist',
  'stern-docs/content/cloudfall/guides/minecraft-server.md': 'Run your own Minecraft server',
  'fallen/platform/app/frontend/guides/tamagotchi-cad/overview.mdx': 'Design a case for a Tamagotchi in Onshape',
  'fallen/platform/app/frontend/guides/tamagotchi-firmware/draw-it-and-run-it.mdx': 'Draw sprites for a Tamagotchi and run its firmware',
};

if (existsSync(join(progDir, 'manifest.json')))
  for (const m of JSON.parse(read(join(progDir, 'manifest.json'))))
    for (const p of m.paths) {
      const file = join(progDir, 'files', m.repo, p);
      if (!existsSync(file)) {
        log.skipped.push(`${m.repo}/${p}: not downloaded`);
        continue;
      }
      const id = `${m.repo}/${p}`;
      const history = existsSync(`${file}.authors.json`) ? JSON.parse(read(`${file}.authors.json`)) : { people: [] };
      let [data, raw] = programFront(read(file));
      raw = raw.replace(/^\s*---\s*\n/, '');
      // Program rules that don't apply here: AI policies, Highway's tiers and points.
      raw = raw.replace(/^> \[!WARNING\]\n(?:>.*\n)+/m, '').replace(/^#{2,6}\s*Tier \d+ project.*\n/gim, '');
      const h1 = raw.match(/^#\s+(.+)$/m)?.[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_]/g, '').trim();
      const firstTitle = capital(data.title || (h1 && h1 === h1.toUpperCase() ? capital(h1.toLowerCase()) : h1) || p.split('/').slice(-2, -1)[0]);
      const title = retitle[id] ?? firstTitle;
      const description = capital(
        blurbs[id] ||
          data.description ||
          raw
            .replace(/^#.*$/gm, '')
            .split(/\n\s*\n/)
            .map((x) => x.replace(/!\[[^\]]*\]\([^)]*\)|<[^>]+>|^>\s*/gm, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim())
            .find((x) => x.length > 30 && !/^(written|made) by/i.test(x))
            ?.match(/^[^.!?]+[.!?]?/)?.[0] ||
          title,
      );
      const people = [...(writtenBy[id] ?? []), ...(namedAuthor(raw) ? [{ name: namedAuthor(raw) }] : []), ...history.people.map((x) => ({ name: x.name, github: x.github ?? undefined }))];
      const seen = new Set();
      const authors = people.filter((a) => {
        if (!/\p{L}/u.test(a.name ?? a.github ?? "")) return false; // git authors named "=" and the like
        const k = [a.name, a.github].filter(Boolean).map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''));
        if (k.some((x) => seen.has(x))) return false;
        k.forEach((x) => seen.add(x));
        return true;
      });
      const name = programName[m.program] ?? m.name ?? m.program;
      const repoPath = `${m.owner ?? 'hackclub'}/${m.repo}`; // most program repos are Hack Club's; a few belong to their makers
      const github = `https://github.com/${repoPath}/blob/${m.branch}/${p}`;
      const words = raw.split(/\s+/).length;
      const ended = m.ended
        ? `\n:::note[First written for ${name}]\n${name} was a Hack Club program that has ended, so its points, tiers and prizes no longer apply. The guide itself still works.\n:::\n\n`
        : '';
      const g = {
        kind: 'program',
        // A new title keeps the address the guide already had.
        slug: m.mode === 'link' || m.ended || m.titleSlug ? (retitle[id] ? firstTitle : undefined) : `${m.program}-${p.split('/').pop() === 'guide.md' ? p.split('/').slice(-2, -1)[0] : p.split('/').pop().replace(/\.mdx?$/, '')}`,
        title,
        description,
        authors: authors.length ? authors : [{ name: 'Hack Club', github: 'hackclub' }],
        credits: [...(m.credits ?? []), ...(m.ended ? [{ name, for: `the program it was first written for (ended)`, url: `https://github.com/${repoPath}` }] : [])],
        alsoAt: [github, ...(replaces[id] ?? [])],
        ysws: programs.has(m.program) ? m.program : undefined,
        topics: topicsFor(`${title} ${description}`, raw.slice(0, 1500)),
        languages: languagesIn(raw),
        difficulty: /advanced project|assumes some previous knowledge/i.test(raw.slice(0, 1500)) ? 'advanced' : words > 4500 ? 'intermediate' : 'beginner',
        time: words > 6000 ? '4+ hours' : words > 3000 ? '2-3 hours' : words > 1200 ? '1 hour' : '30 minutes',
      };
      if (m.mode === 'full') {
        const site = programSite[m.program] ?? m.site;
        const base = `https://raw.githubusercontent.com/${repoPath}/${m.branch}/${p.split('/').slice(0, -1).join('/')}/`;
        // Links to the program's own pages ("/editor/") go to its site; Highway's pictures are in its repo.
        let body = raw.replace(/(\]\()\/(?!\/)([^)\s]*)/g, (_, pre, path) =>
          m.repo === 'highway' && path.startsWith('app/') ? `${pre}https://raw.githubusercontent.com/hackclub/highway/main/${path}` : `${pre}${site}/${path}`,
        );
        add({ ...g, type: 'guide', source: github, license: m.unlicensed ? 'none' : m.license, body: ended + changedToolsNote(body) + cleanBody(body, { title, base }) });
      } else {
        add({
          ...g,
          type: 'link',
          url: github,
          license: undefined,
          body: `${ended}${name} keeps this guide in its own repo. It has no licence that lets us copy it here, so [read it on GitHub](${github}).\n`,
        });
      }
    }

// Hackcraft's guides are pages on its site, not files in its repo.
for (const [path, title, description] of [
  ['guide', 'Make your first Minecraft mod', 'Set up a Fabric mod in IntelliJ IDEA and add your first item to Minecraft.'],
  ['guide/mixin', 'Change Minecraft with Mixins', 'Use Mixins to change how Minecraft itself works, without editing the game.'],
])
  add({
    kind: 'program',
    type: 'link',
    title,
    description,
    authors: [{ name: 'Hack Club', github: 'hackclub' }],
    url: `https://hackcraft.hackclub.com/${path}`,
    alsoAt: [],
    ysws: programs.has('hackcraft') ? 'hackcraft' : undefined,
    topics: ['Games'],
    languages: ['Java'],
    difficulty: path === 'guide' ? 'beginner' : 'intermediate',
    time: '1 hour',
    body: `Hackcraft keeps this guide on its own site: [open it](https://hackcraft.hackclub.com/${path}).\n`,
  });

// Other programs' guides that are pages on their sites, with no repo to read them from.
const sitePagesFile = join(progDir, 'site-pages.json');
if (existsSync(sitePagesFile))
  for (const sp of JSON.parse(read(sitePagesFile))) {
    const g = {
      kind: 'program',
      title: sp.title,
      description: sp.description,
      authors: sp.authors ?? [{ name: 'Hack Club', github: 'hackclub' }],
      alsoAt: [],
      ysws: programs.has(sp.program) ? sp.program : undefined,
      topics: sp.topics,
      difficulty: sp.difficulty ?? 'beginner',
      time: sp.time ?? '30 minutes',
    };
    // A copy of the page made by round2/scrape_sites.py, if there is one (no repo to copy from).
    const copy = join(progDir, 'site-md', sp.program, `${sp.url.replace(/\/$/, '').split('/').pop()}.md`);
    if (existsSync(copy)) {
      let raw = read(copy);
      const lines = raw.split('\n');
      const h1 = lines.findIndex((l) => /^#\s/.test(l));
      raw = (h1 >= 0 ? lines.slice(h1 + 1) : lines)
        .filter((l) => !/^(?:\d+ [^\d]+){3,}$/.test(l.trim())) // the page's own table of contents, run together
        .filter((l) => !/^_Written by\s*\[/.test(l.trim())) // the byline: authors are listed below the guide
        .join('\n');
      raw = raw.replace(/^\s*(Tip|Note|Warning|Important)\s*\n\n((?:  \* .*\n)+)/gm, (_, k, items) => `:::${k === 'Tip' ? 'tip' : k === 'Warning' ? 'caution' : 'note'}\n${items.replace(/^  /gm, '')}:::\n`);
      add({ ...g, type: 'guide', source: sp.url, license: 'none', thumbnail: sp.thumbnail, languages: languagesIn(raw), body: (sp.note ? `${sp.note}\n\n` : '') + cleanBody(raw, { title: sp.title, base: sp.url.replace(/[^/]*$/, '') }) });
    } else
      add({ ...g, type: 'link', url: sp.url, languages: sp.languages ?? [], body: `${sp.name} keeps this guide on its own site: [open it](${sp.url}).\n` });
  }

// ---------- 4. Links: jams' guide list and guides.hackclub.com's table ----------

// Links that no longer lead to a guide.
const gone = {
  'guides.hackclub.app/index.php/linux': 'the page answers 404 (Not Found)',
  'hermes.hackclub.com': 'Hermes ended on 1 August 2025 and its site now shows only a short landing page, with no guide left on it',
};
// Links whose guide is here in full under another name.
const coveredBy = {
  'daydream.jumpstart.hackclub.com/attendee/guide.html': 'the Godot platformer jam',
  'solder.hackclub.com/start': "Solder's KiCad and EasyEDA tutorials",
};
// Hack Club events that have ended, by their site's name, from hackclub.com/api/v1/events.
const endedEvents = { athena: 'the Athena Award', daydream: 'Daydream' };
const eventsFile = join(progDir, 'all-events.json');
if (existsSync(eventsFile))
  for (const e of JSON.parse(read(eventsFile)))
    if (e.status === 'ended' && e.url) endedEvents[normUrl(e.url).split('.')[0]] ??= e.name.trim();
const endedNote = (url) => {
  const host = normUrl(url).split('/')[0];
  if (!host.endsWith('hackclub.com')) return '';
  const label = host.split('.').slice(0, -2).find((l) => endedEvents[l]);
  return label ? `It was made for ${endedEvents[label]}, a Hack Club event that has ended, so its prizes are closed. The tutorial itself still works.\n\n` : '';
};

const links = new Map();
const jamList = join(src, 'jams/guides_data/data.json');
if (existsSync(jamList))
  for (const x of JSON.parse(read(jamList))) {
    if (!x.Link || !x.Name) continue;
    links.set(normUrl(x.Link), { title: x.Name.trim(), url: x.Link.trim(), thumbnail: https(x.Image), keyword: x.Keyword, difficulty: x.Difficulty, time: x.TimeEstimate, from: 'jams.hackclub.com/guides' });
  }
const table = join(src, 'guides-api.json');
if (existsSync(table))
  for (const x of JSON.parse(read(table))) {
    if (!x.link || !x.title) continue;
    const k = normUrl(x.link);
    const have = links.get(k);
    if (have) {
      have.description ??= x.description;
      have.thumbnail ??= https(x.imageUrl);
      have.alsoNamed = x.title.trim();
      have.from += ' and guides.hackclub.com';
    } else links.set(k, { title: x.title.trim(), url: x.link.trim(), description: x.description, thumbnail: https(x.imageUrl), from: 'guides.hackclub.com' });
  }

for (const l of links.values()) {
  // A link to a jam or workshop that is now here in full is not needed.
  const u = normUrl(l.url);
  const here = u.match(/^(?:jams\.hackclub\.com\/(?:jam|batch)|workshops\.hackclub\.com)\/([^/]+)/);
  if (here && (made.has(slugify(here[1])) || byUrl.has(u))) {
    log.dupes.push(`${l.title} (link to ${u}) is already here in full`);
    continue;
  }
  if (gone[u]) {
    log.removed.push(`${l.title}: ${gone[u]}`);
    continue;
  }
  if (coveredBy[u]) {
    log.dupes.push(`${l.title} (link to ${u}) is covered in full by ${coveredBy[u]}`);
    continue;
  }
  const kt = keywordTopic[(l.keyword ?? '').toLowerCase()];
  const topics = topicsFor([l.title, l.alsoNamed, l.description, l.keyword].filter(Boolean).join(' '));
  add({
    kind: 'link',
    type: 'link',
    title: l.title,
    description: l.description || l.alsoNamed || l.title,
    authors: [{ name: 'Hack Club', github: 'hackclub' }],
    url: l.url,
    alsoAt: [],
    ysws: yswsFor(l.url),
    topics: kt ? [kt, ...topics.filter((t) => t !== kt)].slice(0, 3) : topics,
    difficulty: l.difficulty ? level(l.difficulty) : undefined,
    time: tidyTime(l.time),
    thumbnail: l.thumbnail,
    body: `${endedNote(l.url)}Listed on ${l.from}. This guide lives on its own site: [open it](${l.url}).\n`,
  });
  // The other title from the second list should still find it.
  if (l.alsoNamed) byTitle.set(key(l.alsoNamed), [...made.values()].find((g) => g.url === l.url)?.slug);
}

// ---------- pictures that no longer load ----------

// Many old cover pictures lived on short-lived hosts and now answer 404. A guide without a picture
// shows its topic's icon instead, which looks better than a broken image. Skip with --no-check.
if (!process.argv.includes('--no-check')) {
  const urls = [...new Set([...made.values()].map((g) => g.thumbnail).filter(Boolean))];
  const dead = new Set();
  const check = async (u) => {
    for (const method of ['HEAD', 'GET']) {
      try {
        const r = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(15000) });
        if (r.ok && /^image\//.test(r.headers.get('content-type') ?? '')) return;
        if (r.status < 400 && method === 'HEAD') continue; // some hosts don't answer HEAD properly
        break;
      } catch {
        if (method === 'GET') break;
      }
    }
    dead.add(u);
  };
  for (let i = 0; i < urls.length; i += 8) await Promise.all(urls.slice(i, i + 8).map(check));
  for (const g of made.values()) if (g.thumbnail && dead.has(g.thumbnail)) {
    log.noPicture.push(g.slug);
    delete g.thumbnail;
  }
  console.log(`Checked ${urls.length} cover pictures: ${dead.size} no longer load and were left out.`);
}

// ---------- write ----------

// Guides taken out of the library on purpose (program-only process pages). Writing them again would undo that.
const REMOVED = new Set([
  'polygon-ysws-guide', 'tty-start', 'hosting-on-nest',
  'building-your-project-wip', 'circuits-and-streaks', 'currency', 'developers', 'hardware-projects',
  'inventory-feeds-and-profiles', 'navigating-treasure-island', 'quests-levels-and-xp', 'shipping-a-project',
  'tracking-time', 'what-is-voyage', 'your-first-project-wip', 'blare-cad', 'blare-firmware', 'blare-pcb-design',
  'builds', 'getting-started-with-blare', 'getting-started-with-fabricate', 'plan-your-blare-project',
  'keep-a-project-journal', 'design-tips', 'good-journaling', 'using-the-macondo-api', 'tools-and-software',
]);

// Clear what an earlier run made, and the design-preview samples.
for (const f of readdirSync(out)) {
  const text = read(join(out, f));
  if (/^imported: true$/m.test(text) || /Sample guide for the design preview/.test(text)) rmSync(join(out, f));
}
for (const g of made.values()) {
  if (REMOVED.has(g.slug)) continue;
  const file = join(out, `${g.slug}.md`);
  if (existsSync(file)) {
    log.skipped.push(`${g.slug}: a hand-written guide already has this name`);
    continue;
  }
  writeFileSync(file, frontMatter(g) + '\n' + g.body);
  log.made++;
}

const kinds = [...made.values()].reduce((n, g) => ((n[g.kind] = (n[g.kind] ?? 0) + 1), n), {});
console.log(`Wrote ${log.made} guides:`, kinds);
if (log.dupes.length) console.log(`\nDuplicates (${log.dupes.length}):\n  ${log.dupes.join('\n  ')}`);
if (log.skipped.length) console.log(`\nSkipped:\n  ${log.skipped.join('\n  ')}`);
if (log.removed.length) console.log(`\nRemoved (${log.removed.length}):\n  ${log.removed.join('\n  ')}`);
