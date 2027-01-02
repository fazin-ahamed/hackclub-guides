// The site's name and addresses, in one place.
export const NAME = 'Hack Club Workshops';
/** The name it had before. Search engines get it too, so someone who types "hack club guides" still lands here. */
export const OLD_NAME = 'Hack Club Guides';
export const DESCRIPTION = 'Free Hack Club guides, workshops and jams in one place. Build websites, games, bots, PCBs and CAD models, one step at a time.';

// Canonical links, share pictures, the sitemap and the API's addresses are built from this. Until the site answers on
// workshops.hackclub.com, .github/workflows/build.yml sets SITE_URL to the address it's live at, guides.dino.icu.
export const HOME = 'https://workshops.hackclub.com';
export const SITE = new URL(process.env.SITE_URL ?? HOME);
export const abs = (path: string) => new URL(path, SITE).href;

export const REPO = 'https://github.com/fazin-ahamed/hackclub-guides';
export const editUrl = (filePath: string) => `${REPO}/edit/main/${filePath}`;
export const historyUrl = (filePath: string) => `${REPO}/commits/main/${filePath}`;
/** A workshop's name on the old workshops.hackclub.com, from its address there. */
const workshopName = (source?: string) => source?.match(/^https:\/\/workshops\.hackclub\.com\/([^/]+)/)?.[1];
/** Where a guide's original is. A workshop's old address leads to its page here now, so its original is the file on GitHub. */
export const originalUrl = (source: string) =>
  workshopName(source) ? `https://github.com/hackclub/hackclub/tree/main/workshops/${workshopName(source)}` : source;
/** The "guide update" issue form (.github/ISSUE_TEMPLATE/guide-update.yml), with the guide's address filled in. */
export const reportUrl = (id: string) =>
  `${REPO}/issues/new?template=guide-update.yml&title=${encodeURIComponent(`Update ${id.replace(/^guides\//, '')}: `)}&guide=${encodeURIComponent(abs(`/${id}/`))}`;
