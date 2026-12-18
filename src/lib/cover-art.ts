// The cover of a guide that has no picture: a solid Hack Club colour with the topic's name set large,
// set large near the bottom of the tile, like a printed poster. Type only, no icons, so it stays plain and sharp.
// Drawn as an SVG data URL for CSS background-image, on the same 16:10 box as the pictures.

const covers: Record<string, { color: string; ink: string }> = {
  web: { color: '#338eda', ink: '#ffffff' },
  games: { color: '#a633d6', ink: '#ffffff' },
  hardware: { color: '#ec3750', ink: '#ffffff' },
  cad: { color: '#ff8c37', ink: '#1f2d3d' },
  bots: { color: '#5bc0de', ink: '#1f2d3d' },
  terminal: { color: '#33d6a6', ink: '#1f2d3d' },
  ai: { color: '#fdd01b', ink: '#1f2d3d' },
  clubs: { color: '#8492a6', ink: '#ffffff' },
};
const fallback = { color: '#8492a6', ink: '#ffffff' };

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// The title is accepted so a cover can later depend on it; for now every guide of a topic shares its colour and word.
export function coverArt(topic: string, _title: string): string {
  const name = topic && topic !== 'More' ? topic : 'Guide';
  const key = topic.toLowerCase();
  const cover = Object.prototype.hasOwnProperty.call(covers, key) ? covers[key] : fallback;
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100">',
    `<rect width="160" height="100" fill="${cover.color}"/>`,
    `<text x="10" y="86" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="46" letter-spacing="-1" fill="${cover.ink}" textLength="140" lengthAdjust="spacingAndGlyphs">${escape(name.toUpperCase())}</text>`,
    `<rect x="10" y="12" width="28" height="3" fill="${cover.ink}"/>`,
    '</svg>',
  ].join('');
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
