// GitHub-style alerts in plain Markdown, drawn as the site's callout boxes:
//
//   > [!TIP]
//   > Save before you flash the board.
//
// GitHub shows the same box in its own preview, so a guide reads the same in a pull request and on
// the site. NOTE, TIP, IMPORTANT, WARNING and CAUTION work. The ::: callouts still work as before.

const KINDS = {
  NOTE: ['note', 'Note'],
  TIP: ['tip', 'Tip'],
  IMPORTANT: ['note', 'Important'],
  WARNING: ['caution', 'Warning'],
  CAUTION: ['danger', 'Caution'],
};

// The same markup Starlight writes for a ::: callout. The icon is drawn by CSS (see hackclub.css),
// so the svg only needs its class.
const block = (tag, props, children = []) => ({ type: 'paragraph', data: { hName: tag, hProperties: props }, children });
const ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" class="starlight-aside__icon"></svg>';

const plugin = {
  name: 'github-alerts',
  blockquote(node) {
    const first = node.children?.[0];
    const head = first?.type === 'paragraph' ? first.children?.[0] : undefined;
    if (head?.type !== 'text') return;
    const m = head.value.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(\r?\n|$)/i);
    if (!m) return;
    const [variant, title] = KINDS[m[1].toUpperCase()];
    const rest = head.value.slice(m[0].length);
    const paragraph = { ...first, children: [...(rest ? [{ ...head, value: rest }] : []), ...first.children.slice(1)] };
    // A line break right after the marker leaves a "break" node first; drop it too.
    while (paragraph.children[0]?.type === 'break') paragraph.children.shift();
    const body = [...(paragraph.children.length ? [paragraph] : []), ...node.children.slice(1)];
    return block('aside', { 'aria-label': title, class: `starlight-aside starlight-aside--${variant}` }, [
      block('p', { class: 'starlight-aside__title', 'aria-hidden': 'true' }, [{ type: 'html', value: ICON }, { type: 'text', value: title }]),
      block('div', { class: 'starlight-aside__content' }, body),
    ]);
  },
};

// Added to Astro's Markdown processor the same way Starlight adds its callouts.
export const githubAlerts = {
  name: 'github-alerts',
  hooks: {
    'astro:config:setup': ({ config, logger }) => {
      const options = config.markdown?.processor?.options;
      if (Array.isArray(options?.mdastPlugins)) options.mdastPlugins.push(plugin);
      else logger.warn('This Markdown processor takes no mdast plugins, so > [!TIP] alerts show as quotes.');
    },
  },
};
