// The sidebar for the "Write a guide" pages (src/content/docs/write/). Those pages don't use the guides'
// sidebar: src/overrides/Sidebar.astro shows this list instead, and hides the guide search.
// Add a page here when you add it under src/content/docs/write/.
export const writeNav: { label: string; items: { label: string; href: string }[] }[] = [
  {
    label: 'Start',
    items: [
      { label: 'Overview', href: '/write/' },
      { label: 'Start from a template', href: '/write/templates/' },
      { label: 'A complete example', href: '/write/example/' },
    ],
  },
  {
    label: 'Write it',
    items: [
      { label: 'Front matter (the fields)', href: '/write/front-matter/' },
      { label: 'Format the text', href: '/write/formatting/' },
      { label: 'Pictures, videos and files', href: '/write/media/' },
      { label: 'Writing style', href: '/write/style/' },
    ],
  },
  {
    label: 'Finish',
    items: [
      { label: 'Checklist before a pull request', href: '/write/checklist/' },
      { label: 'Back to all guides', href: '/' },
    ],
  },
];
