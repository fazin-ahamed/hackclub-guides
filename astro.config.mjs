// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import svelte from '@astrojs/svelte';

// No domain yet: set SITE_URL in the hosting provider (Vercel or GitHub Pages).
// When HQ points guides.hackclub.com here, only this line changes.
const site = process.env.SITE_URL ?? 'https://hackclub-guides.vercel.app';

export default defineConfig({
  site,
  integrations: [
    starlight({
      title: 'Hack Club Guides',
      description: 'Every Hack Club guide, workshop, jam and YSWS guide in one place.',
      logo: { src: './assets/icon.svg', alt: 'Hack Club Guides' },
      favicon: '/favicon.svg',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/fazin-ahamed/hackclub-guides' },
        { icon: 'slack', label: 'Hack Club Slack', href: 'https://hackclub.com/slack' },
      ],
      editLink: { baseUrl: 'https://github.com/fazin-ahamed/hackclub-guides/edit/main/' },
      lastUpdated: true,
      customCss: [
        '@hackclub/css-base/fonts.css',
        '@hackclub/tokens/tokens.css',
        './src/styles/hackclub.css',
      ],
      components: {
        Sidebar: './src/overrides/Sidebar.astro',
        PageTitle: './src/overrides/PageTitle.astro',
      },
      sidebar: [
        {
          label: 'Start here',
          items: [
            { label: 'All guides', link: '/' },
            { label: 'Write a guide', slug: 'contribute' },
          ],
        },
        { label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] },
        { label: 'YSWS programs', items: [{ autogenerate: { directory: 'ysws' } }] },
      ],
    }),
    svelte(),
  ],
});
