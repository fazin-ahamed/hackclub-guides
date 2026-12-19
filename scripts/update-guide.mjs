// Gets a guide ready for an update pull request. It sets `last_checked` to today, adds you to `credits`
// if you give your name, and prints the link that opens a pull request with the update template.
//
//   npm run update-guide -- blink
//   npm run update-guide -- blink --name "Your Name" --for "updating it for Arduino IDE 2" --github you
//
// It only touches the front matter of that one guide, and it never adds the same person twice.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));
const guidesDir = join(root, 'src/content/docs/guides');
const repo = 'fazin-ahamed/hackclub-guides';

const help = `Get a guide ready for an update pull request.

  npm run update-guide -- <guide file name> [flags]

Flags:
  --name <name>        your name, to add you to the guide's credits
  --for <what>         what you did, like "fixing the wiring steps" (needed with --name)
  --github <user>      your GitHub username, for the link on your name
  --help               show this

Without --name, it only sets last_checked to today.`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    name: { type: 'string' },
    for: { type: 'string' },
    github: { type: 'string' },
    help: { type: 'boolean' },
  },
});

if (values.help || positionals.length !== 1) {
  console.log(help);
  process.exit(values.help ? 0 : 1);
}

const slug = positionals[0].replace(/\.md$/, '').replace(/^.*\//, '');
const file = join(guidesDir, `${slug}.md`);
if (!existsSync(file)) {
  console.error(`There's no guide called "${slug}" in src/content/docs/guides. Use the file name without .md, like "blink".`);
  process.exit(1);
}
if (values.name && !values.for) {
  console.error('Add --for with what you did, like --for "fixing the wiring steps", so the credit says why you are there.');
  process.exit(1);
}

const text = readFileSync(file, 'utf8');
const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
if (!m) {
  console.error(`${slug}.md has no front matter between --- lines, so nothing was changed.`);
  process.exit(1);
}
let lines = m[1].split(/\r?\n/);
// Today's date where you are, not in UTC, so a late-night fix gets the right day.
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

// last_checked: replace it, or add it at the end of the front matter.
const lc = lines.findIndex((l) => /^last_checked:/.test(l));
if (lc >= 0) lines[lc] = `last_checked: ${today}`;
else lines.push(`last_checked: ${today}`);

// credits: add one entry, under the existing list or as a new list.
let credited = false;
if (values.name) {
  const already = lines.some((l) => /^\s+-\s/.test(l) && l.includes(JSON.stringify(values.name)));
  if (!already) {
    const parts = [`name: ${JSON.stringify(values.name)}`, `for: ${JSON.stringify(values.for)}`];
    if (values.github) parts.push(`url: ${JSON.stringify(`https://github.com/${values.github.replace(/^@/, '')}`)}`);
    const entry = `  - { ${parts.join(', ')} }`;
    const start = lines.findIndex((l) => /^credits:\s*$/.test(l));
    if (start >= 0) {
      let end = start + 1;
      while (end < lines.length && /^\s+/.test(lines[end])) end++;
      lines.splice(end, 0, entry);
    } else if (lines.some((l) => /^credits:/.test(l))) {
      console.error('This guide writes credits on one line. Add yourself by hand, like the example in the pull request template.');
      process.exit(1);
    } else {
      const at = lines.findIndex((l) => /^(source|license|ysws|topics):/.test(l));
      lines.splice(at >= 0 ? at : lines.length, 0, 'credits:', entry);
    }
    credited = true;
  }
}

writeFileSync(file, text.replace(m[1], () => lines.join('\n')));

console.log(`Updated src/content/docs/guides/${slug}.md`);
console.log(`  last_checked is ${today}`);
if (credited) console.log(`  ${values.name} is in credits, for ${values.for}`);
else if (values.name) console.log(`  ${values.name} was already in credits`);
console.log(`
Next:
  1. Make your change and check it with npm run dev at http://localhost:4321/guides/${slug}/
  2. Commit and push to your fork
  3. Open the pull request with the update template:
     https://github.com/${repo}/compare/main...YOUR-USERNAME:YOUR-BRANCH?quick_pull=1&template=update-guide.md&title=${encodeURIComponent(`Update ${slug}: `)}
     (put your GitHub username and branch name in place of the capitals)`);
