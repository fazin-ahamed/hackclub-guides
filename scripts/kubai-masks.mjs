// Writes the Kubai line icons that stand in for Starlight's own icons (search, theme, menu,
// carets, arrows, edit) to public/icons/kubai/. hackclub.css draws them as masks, so they take the
// text colour. Run with `node scripts/kubai-masks.mjs` after changing the list.
// Kubai Icons: https://icons.kubai.design, MIT license, by Kubai087.
import { mkdirSync, writeFileSync } from 'node:fs';
import { toSvg } from 'kubai-icons';
import * as line from 'kubai-icons/line';

const names = {
  search: line.Search,
  sun: line.Sun,
  moon: line.Moon,
  laptop: line.Laptop,
  'chevron-down': line.ChevronDown,
  'chevron-right': line.ChevronRight,
  menu: line.Menu,
  x: line.X,
  'arrow-left': line.ArrowLeft,
  'arrow-right': line.ArrowRight,
  pencil: line.Pencil,
};

const dir = new URL('../public/icons/kubai/', import.meta.url);
mkdirSync(dir, { recursive: true });
for (const [name, icon] of Object.entries(names)) {
  const svg = toSvg(icon, { size: 24, color: '#000' })
    .replace(/ class="[^"]*"| aria-hidden="true"| style="[^"]*"| data-l="[^"]*"| pathLength="1"/g, '');
  writeFileSync(new URL(`${name}.svg`, dir), svg + '\n');
}
writeFileSync(
  new URL('LICENSE.txt', dir),
  'These icons are from Kubai Icons (https://icons.kubai.design).\n\n' +
    (await import('node:fs')).readFileSync(new URL('../node_modules/kubai-icons/LICENSE', import.meta.url), 'utf8'),
);
console.log(`Wrote ${Object.keys(names).length} icons to public/icons/kubai/`);
