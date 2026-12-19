// The sidebar for the docs for guides (src/content/docs/docs/): how to write a guide, the website, the JSON API.
// They have their own sidebar so the guide library's sidebar stays about guides. Add a page here when you add
// one under src/content/docs/docs/.
export const docsNav: { label: string; items: { label: string; href: string }[] }[] = [
  {
    label: 'Start',
    items: [{ label: 'Guides docs', href: '/docs/' }],
  },
  {
    label: 'Write a guide',
    items: [
      { label: 'Overview', href: '/docs/write/' },
      { label: 'Start from a template', href: '/docs/write/templates/' },
      { label: 'A complete example', href: '/docs/write/example/' },
      { label: 'Front matter (the fields)', href: '/docs/write/front-matter/' },
      { label: 'Format the text', href: '/docs/write/formatting/' },
      { label: 'Pictures, videos and files', href: '/docs/write/media/' },
      { label: 'Writing style', href: '/docs/write/style/' },
      { label: 'Checklist before a pull request', href: '/docs/write/checklist/' },
    ],
  },
  {
    label: 'Reference',
    items: [
      { label: 'Website', href: '/docs/website/' },
      { label: 'JSON API', href: '/docs/api/' },
    ],
  },
  {
    label: 'Finish',
    items: [{ label: 'Back to the guides', href: '/' }],
  },
];
