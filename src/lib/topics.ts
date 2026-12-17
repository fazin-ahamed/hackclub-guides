// The order of topic sections on the home page, and one line under each heading.
// A topic that isn't listed here still gets a section, after these, with no line.
export const topicOrder: { name: string; blurb: string }[] = [
  { name: 'Web', blurb: 'Make things happen in the browser, from your first page to full web apps.' },
  { name: 'Games', blurb: 'Build games you can play and share with friends.' },
  { name: 'Hardware', blurb: 'Bring projects off the screen with circuits, PCBs and keyboards.' },
  { name: 'CAD', blurb: 'Design parts and cases, then print or cut them.' },
  { name: 'Bots', blurb: 'Bots for Slack, Discord and anywhere else people chat.' },
  { name: 'Terminal', blurb: 'Tools that run in the command line.' },
  { name: 'AI', blurb: 'Projects that learn, talk or see.' },
];

export const blurbFor = (topic: string) =>
  topicOrder.find((t) => t.name.toLowerCase() === topic.toLowerCase())?.blurb ?? '';

export const sortTopics = (topics: string[]) => {
  const rank = (t: string) => {
    const i = topicOrder.findIndex((o) => o.name.toLowerCase() === t.toLowerCase());
    return i === -1 ? topicOrder.length : i;
  };
  return [...topics].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
};
