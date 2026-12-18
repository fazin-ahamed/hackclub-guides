// The cover of a guide that has no picture: a solid Hack Club colour with one bold white motif for its topic.
// Flat shapes only, so it stays sharp at any size and matches the palette of the rest of the site.
// Drawn as an SVG data URL for CSS background-image, on the same 16:10 box as the pictures.

const WHITE = '#ffffff';

// One motif per topic, drawn on a 160 x 100 canvas. Colours are Hack Club palette values.
const covers: Record<string, { color: string; shapes: string }> = {
  web: {
    color: '#338eda',
    shapes: `<rect x="40" y="24" width="80" height="56" rx="8" fill="${WHITE}"/><rect x="40" y="24" width="80" height="14" rx="8" fill="#1f2d3d"/><rect x="40" y="34" width="80" height="4" fill="#1f2d3d"/><circle cx="50" cy="31" r="2.5" fill="${WHITE}"/><circle cx="58" cy="31" r="2.5" fill="${WHITE}"/><rect x="50" y="48" width="36" height="24" rx="3" fill="#338eda"/><rect x="92" y="48" width="18" height="8" rx="3" fill="#338eda"/><rect x="92" y="62" width="18" height="10" rx="3" fill="#338eda"/>`,
  },
  games: {
    color: '#a633d6',
    shapes: `<path d="M50 34H110Q130 34 132 56L135 74Q137 88 122 88Q110 88 104 76L98 70H62L56 76Q50 88 38 88Q23 88 25 74L28 56Q30 34 50 34Z" fill="${WHITE}"/><rect x="40" y="54" width="8" height="22" rx="2" fill="#a633d6"/><rect x="33" y="61" width="22" height="8" rx="2" fill="#a633d6"/><circle cx="112" cy="56" r="5" fill="#a633d6"/><circle cx="122" cy="66" r="5" fill="#a633d6"/>`,
  },
  hardware: {
    color: '#ec3750',
    shapes: `<rect x="52" y="28" width="56" height="44" rx="6" fill="${WHITE}"/><rect x="66" y="40" width="28" height="20" rx="3" fill="#ec3750"/>${[62, 72, 82, 92].map((x) => `<rect x="${x}" y="16" width="5" height="12" fill="${WHITE}"/><rect x="${x}" y="72" width="5" height="12" fill="${WHITE}"/>`).join('')}${[38, 48].map((y) => `<rect x="36" y="${y + 2}" width="16" height="5" fill="${WHITE}"/><rect x="108" y="${y + 2}" width="16" height="5" fill="${WHITE}"/>`).join('')}`,
  },
  cad: {
    color: '#ff8c37',
    shapes: `<path d="M80 18L126 42V68L80 92L34 68V42Z" fill="${WHITE}"/><path d="M34 42L80 66L126 42" fill="none" stroke="#ff8c37" stroke-width="4" stroke-linejoin="round"/><path d="M80 66V92" stroke="#ff8c37" stroke-width="4"/>`,
  },
  bots: {
    color: '#5bc0de',
    shapes: `<rect x="50" y="34" width="60" height="50" rx="14" fill="${WHITE}"/><circle cx="66" cy="54" r="7" fill="#5bc0de"/><circle cx="94" cy="54" r="7" fill="#5bc0de"/><rect x="68" y="68" width="24" height="5" rx="2.5" fill="#5bc0de"/><rect x="78" y="20" width="4" height="14" fill="${WHITE}"/><circle cx="80" cy="18" r="5" fill="${WHITE}"/>`,
  },
  terminal: {
    color: '#33d6a6',
    shapes: `<rect x="30" y="24" width="100" height="54" rx="8" fill="${WHITE}"/><path d="M46 44L58 53L46 62" fill="none" stroke="#33d6a6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="66" y="58" width="30" height="5" rx="2.5" fill="#33d6a6"/>`,
  },
  ai: {
    color: '#fdd01b',
    shapes: `<path d="M44 30H116Q126 30 126 40V62Q126 72 116 72H84L66 84V72H44Q34 72 34 62V40Q34 30 44 30Z" fill="${WHITE}"/><circle cx="56" cy="51" r="5" fill="#fdd01b"/><circle cx="80" cy="51" r="5" fill="#fdd01b"/><circle cx="104" cy="51" r="5" fill="#fdd01b"/>`,
  },
  clubs: {
    color: '#8492a6',
    shapes: `<circle cx="56" cy="40" r="11" fill="${WHITE}"/><circle cx="104" cy="40" r="11" fill="${WHITE}"/><circle cx="80" cy="36" r="13" fill="${WHITE}"/><path d="M34 80C34 66 44 60 56 60S78 66 78 80Z" fill="${WHITE}"/><path d="M82 80C82 66 92 60 104 60S126 66 126 80Z" fill="${WHITE}"/><path d="M58 84C58 68 68 62 80 62S102 68 102 84Z" fill="${WHITE}"/>`,
  },
};

// A topic with no motif of its own gets a plain page, so the cover is never blank.
const fallback = {
  color: '#8492a6',
  shapes: `<rect x="52" y="20" width="56" height="60" rx="6" fill="${WHITE}"/><path d="M62 40H98M62 52H98M62 64H84" stroke="#8492a6" stroke-width="5" stroke-linecap="round"/>`,
};

// The title is accepted so a guide's cover can later depend on it; for now every guide of a topic shares one motif.
export function coverArt(topic: string, _title: string): string {
  const cover = covers[topic.toLowerCase()] ?? fallback;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="${cover.color}"/>${cover.shapes}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
