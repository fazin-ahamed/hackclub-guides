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
      { label: 'Difficulty and time', href: '/docs/write/difficulty-and-time/' },
      { label: 'Format the text', href: '/docs/write/formatting/' },
      { label: 'Pictures, videos and files', href: '/docs/write/media/' },
      { label: 'Writing style', href: '/docs/write/style/' },
      { label: 'Checklist before a pull request', href: '/docs/write/checklist/' },
      { label: 'Update a guide', href: '/docs/write/update/' },
    ],
  },
  {
    label: 'Reference',
    items: [
      { label: 'Website', href: '/docs/website/' },
    ],
  },
  {
    label: 'Guides API',
    items: [
      { label: 'Start here', href: '/docs/api/' },
      { label: 'What you can get', href: '/docs/api/endpoints/' },
      { label: 'What a guide looks like', href: '/docs/api/guides/' },
      { label: 'Programs, topics and search', href: '/docs/api/programs-and-topics/' },
      { label: 'Examples you can copy', href: '/docs/api/examples/' },
      { label: 'Tips and troubleshooting', href: '/docs/api/tips/' },
      { label: 'Versions, OpenAPI and licences', href: '/docs/api/versions/' },
    ],
  },
  {
    label: 'Finish',
    items: [{ label: 'Back to the guides', href: '/' }],
  },
];
