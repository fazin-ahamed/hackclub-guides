// The site's name and addresses, in one place.
export const NAME = 'Hack Club Guides';
export const DESCRIPTION = 'Every Hack Club guide, workshop, jam and YSWS guide in one place.';

// Canonical links, share pictures, the sitemap and the API's addresses are built from this. The live site is
// guides.dino.icu; when the guides move to another address, set SITE_URL there or change this line.
export const SITE = new URL(process.env.SITE_URL ?? 'https://guides.dino.icu');
export const abs = (path: string) => new URL(path, SITE).href;

export const REPO = 'https://github.com/fazin-ahamed/hackclub-guides';
export const editUrl = (filePath: string) => `${REPO}/edit/main/${filePath}`;
export const historyUrl = (filePath: string) => `${REPO}/commits/main/${filePath}`;
/** The "guide update" issue form (.github/ISSUE_TEMPLATE/guide-update.yml), with the guide's address filled in. */
export const reportUrl = (id: string) =>
  `${REPO}/issues/new?template=guide-update.yml&title=${encodeURIComponent(`Update ${id.replace(/^guides\//, '')}: `)}&guide=${encodeURIComponent(abs(`/${id}/`))}`;
