// The order of topic tiles on the home page, with one line and a color for each.
// A topic that isn't listed here still gets a tile, after these, in gray with no line.
// color is a Hack Club palette token, used for the topic's tile on the home page.
export const topicOrder: { name: string; label?: string; blurb: string; color: string }[] = [
  { name: 'Web', color: 'var(--hc-blue)', blurb: 'Make things happen in the browser, from your first page to full web apps.' },
  { name: 'Games', color: 'var(--hc-purple)', blurb: 'Build games you can play and share with friends.' },
  { name: 'Hardware', color: 'var(--hc-red)', blurb: 'Bring projects off the screen with circuits, PCBs and keyboards.' },
  { name: 'CAD', color: 'var(--hc-orange)', blurb: 'Design parts and cases, then print or cut them.' },
  { name: 'Bots', color: 'var(--hc-cyan)', blurb: 'Bots for Slack, Discord and anywhere else people chat.' },
  { name: 'Terminal', color: 'var(--hc-green)', blurb: 'Build and use tools from a shell, from commands to terminal-first projects.' },
  { name: 'Software', color: 'var(--hc-red-light)', blurb: 'Build programs that run on your computer, from scripts to small utilities.' },
  { name: 'AI', color: 'var(--hc-yellow)', blurb: 'Projects that learn, talk or see.' },
  { name: 'Clubs', color: 'var(--hc-muted)', blurb: 'Run your club: first meetings, leaders and workshops for your members.' },
  { name: 'Robotics', color: 'var(--hc-cyan)', blurb: 'Build robots and write software that helps them move and sense the world.' },
  { name: 'Tools', label: 'Tools and resources', color: 'var(--hc-gray)', blurb: 'Guides for software setup, hardware references and other useful resources.' },
];

/** A topic's display name. The stored topic value remains unchanged for links and guide metadata. */
export const topicLabel = (topic: string) => topicOrder.find((t) => t.name.toLowerCase() === topic.toLowerCase())?.label ?? topic;

export const blurbFor = (topic: string) =>
  topicOrder.find((t) => t.name.toLowerCase() === topic.toLowerCase())?.blurb ?? '';

export const colorFor = (topic: string) =>
  topicOrder.find((t) => t.name.toLowerCase() === topic.toLowerCase())?.color ?? 'var(--hc-gray)';

export const sortTopics = (topics: string[]) => {
  const rank = (t: string) => {
    const i = topicOrder.findIndex((o) => o.name.toLowerCase() === t.toLowerCase());
    return i === -1 ? topicOrder.length : i;
  };
  return [...topics].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
};
