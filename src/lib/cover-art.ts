// Placeholder cover art for guides without a picture: a pixel sticker on squared notebook paper.
// Sprites are 16x16 tables. Legend: o = outline, a = topic colour, b = white, c = dark shade, . = empty.
const INK = '#1f2d3d';
const mix = (hex: string, into: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const m = (i: number) => Math.round(p(hex, i) * (1 - t) + p(into, i) * t);
  return '#' + [0, 1, 2].map((i) => m(i).toString(16).padStart(2, '0')).join('');
};
const side = (r: string) => 'o' + r + 'o';

const SPRITES: Record<string, { color: string; rows: string[] }> = {
  web: { color: '#338eda', rows: [
    '................', 'oooooooooooooooo', 'oabaabaabaaaaaao', 'oooooooooooooooo',
    'obbbbbbbbbbbbbbo', 'obccccbbbbbbbbbo', 'obbbbbbbbbbbbbbo', 'obcccccccbbbbbbo',
    'obbbbbbbbbbbbbbo', 'obccbbaaaaaabbbo', 'obbbbbaaaaaabbbo', 'obccccbbbbbbbbbo',
    'obbbbbbbbbbbbbbo', 'oooooooooooooooo'] },
  games: { color: '#a633d6', rows: [
    '................', '................', '..oooooooooooo..', '.oaaaaaaaaaaaao.',
    'oaaaabaaaaabaaao', 'oaabbbaaaabaabao', 'oaaaabaaaaabaaao', '.oaaaaaaaaaaaao.',
    '.oaaaoo....ooaao', '..oooo......oooo'] },
  hardware: { color: '#ec3750', rows: [
    '................', '....c.c.c.c.....', '....c.c.c.c.....', '...oooooooooo...',
    '...oaaaaaaaao...', '.ccoabbaaaaaocc.', '...oabaaaaaao...', '.ccoaaaacaaaocc.',
    '...oaaaaaaaao...', '.ccoaaaaaaaaocc.', '...oaaabbaaao...', '...oooooooooo...',
    '....c.c.c.c.....', '....c.c.c.c.....'] },
  cad: { color: '#ff8c37', rows: [
    '................', '.......oo.......', '.....ooaaoo.....', '...ooaaaaaaoo...',
    '.ooaaaaaaaaaaoo.', 'oaaaaaaaaaaaaaao', 'obbbbbboocccccco', 'obbbbbboocccccco',
    'obbaabboocccccco', 'obbaabboocccccco', 'obbbbbboocccccco', 'obbbbbboocccccco',
    '.oobbbboocccoo..', '...ooobboooo....'] },
  bots: { color: '#5bc0de', rows: [
    '.......oo.......', '.......aa.......', '..oooooooooooo..', '..oaaaaaaaaaao..',
    '..oabbbaabbbao..', 'ccoabobaabobaocc', '..oabbbaabbbao..', '..oaaaaaaaaaao..',
    '..oaobobobobao..', '..oaaaaaaaaaao..', '..oooooooooooo..', '....oooooooo....',
    '..ooccccccccoo..', '..occcccccccco..'] },
  terminal: { color: '#33d6a6', rows: [
    '................', 'oooooooooooooooo', 'oaaaaaaaaaaaaaao', 'oooooooooooooooo',
    ...['cccccccccccccc', 'ccaccccccccccc', 'cccacccccccccc', 'ccccaccbbccccc',
      'cccacccbbccccc', 'ccaccccccccccc', 'cccccccccccccc', 'ccaaaccaaaaccc',
      'cccccccccccccc'].map(side), 'oooooooooooooooo'] },
  ai: { color: '#e6a700', rows: [
    '................', '................', '..oooooooooooo..', '.oaaaaaaaaaaaao.',
    'oaaaaaaaaaaaaaao', 'oaaaaaaaaaaaaaao', 'oaabbaabbaabbaao', 'oaabbaabbaabbaao',
    'oaaaaaaaaaaaaaao', 'oaaaaaaaaaaaaaao', '.oaaaaaaaaaaaao.', '..ooaaaaoooooo..',
    '....oaao........', '.....oo.........'] },
  clubs: { color: '#8492a6', rows: [
    '................', '................', '......oooo......', '.oooo.obbo.oooo.',
    '.obbo.obbo.obbo.', '.obbo.obbo.obbo.', '.oooo.oooo.oooo.', 'occcooaaaaooccco',
    'occcooaaaaooccco', 'occcooaaaaooccco', 'oooooooooooooooo'] },
  page: { color: '#8492a6', rows: [
    '................', '...oooooooo.....', '...obbbbbbboo...', '...obbbbbbbocco.',
    '...obbbbbbbbbo..', '...obaaaaaaabo..', '...obbbbbbbbbo..', '...obaaaaaaabo..',
    '...obbbbbbbbbo..', '...obaaaaabbbo..', '...obbbbbbbbbo..', '...obaaaaaaabo..',
    '...obbbbbbbbbo..', '...ooooooooooo..'] },
};

export function coverArt(topic: string, title: string): string {
  const key = String(topic).toLowerCase();
  const sp = SPRITES[key] ?? SPRITES.page;
  const tint = mix(sp.color, '#ffffff', 0.9);
  let seed = 7;
  for (const ch of title) seed = (seed * 31 + ch.codePointAt(0)!) % 100003;
  const tilt = (seed % 13) - 6;
  const ox = 48 + ((seed >> 3) % 9) - 4;
  const oy = 18 + ((seed >> 5) % 7) - 3;
  const corner = seed % 4;
  const letter = (title.trim()[0] ?? '?').toUpperCase();
  const fills: Record<string, string> = { o: INK, a: sp.color, b: '#ffffff', c: mix(sp.color, INK, 0.45) };

  const paths: Record<string, string> = {};
  let cut = '';
  sp.rows.forEach((row, y) => {
    for (let x = 0; x < 16; ) {
      const ch = row[x] ?? '.';
      let e = x;
      while (e < 16 && (row[e] ?? '.') === ch) e++;
      if (ch !== '.') {
        const r = `M${x * 4} ${y * 4}h${(e - x) * 4}v4h-${(e - x) * 4}z`;
        paths[ch] = (paths[ch] ?? '') + r;
        cut += r;
      }
      x = e;
    }
  });

  let grid = '';
  for (let i = 5; i < 160; i += 5) grid += `M${i} 0V100`;
  for (let i = 5; i < 100; i += 5) grid += `M0 ${i}H160`;
  const onRight = seed % 2 === 1;
  let ticks = '';
  for (let i = 0; i <= 100; i += 5) {
    const len = i % 25 === 0 ? 7 : 3;
    ticks += onRight ? `M160 ${i}h-${len}` : `M0 ${i}h${len}`;
  }
  const sx = corner % 2 ? 148 : 12;
  const sy = corner < 2 ? 21 : 95;
  const sprite = Object.entries(paths)
    .map(([k, d]) => `<path fill="${fills[k]}" d="${d}"/>`)
    .join('');

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" shape-rendering="crispEdges">` +
    `<rect width="160" height="100" fill="${tint}"/>` +
    `<path d="${grid}" stroke="${mix(sp.color, '#ffffff', 0.78)}" stroke-width="0.3" fill="none"/>` +
    `<path d="${ticks}" stroke="${INK}" stroke-opacity="0.45" stroke-width="0.6" fill="none"/>` +
    `<text x="${sx}" y="${sy}" font-family="Courier New,monospace" font-size="18" font-weight="bold" fill="${sp.color}" text-anchor="${corner % 2 ? 'end' : 'start'}">${/[A-Z0-9]/.test(letter) ? letter : '?'}</text>` +
    `<g transform="translate(${ox} ${oy}) rotate(${tilt} 32 32)">` +
    `<g><path d="${cut}" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="miter"/>${sprite}</g></g>` +
    `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
