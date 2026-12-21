// The categories inside a big topic group. src/lib/sections.ts uses them to build the sections that the sidebar,
// the home page's section pills and each guide's breadcrumb all share, so they always agree on which guide is where.
//
// `rules` are tested top to bottom and the first match wins, so the narrower rules come first.
// `order` is how the categories show: where to start, then kinds of project from the most common to the most
// specialised, then a program's own cards, and "More" (the guides no rule matched) always last.

export type CategorySet = {
  rules: [string, RegExp][];
  order: string[];
  rest?: string;
  restFirst?: boolean;
  categoriesOnly?: boolean;
  minCategory?: number;
};

// The Crescent YSWS gives each challenge its own guide, "The Arcade card", "The SSH card" and so on.
const crescentCards: [string, RegExp] = ['Crescent cards', /^the [\w -]+ card\b/i];

export const softwareCategories: CategorySet = {
  rules: [
    crescentCards,
    ['Learn the basics', /\b(basics?|intro|introduction|getting started|starting|learn|functional programming|first)\b/i],
    ['Apps and tools', /\b(app|todo|to-do|notes?|dashboard|weather|calculator|calendar|pomodoro|stopwatch|clock|timer|password|editor|ide|notepad|search|shortener|form|quotes?|generator|mockup|typing|journal|navbar|menu|website|site|login)\b/i],
    ['Games and graphics', /\b(games?|p5|p5\.js|canvas|paint|draw|fractals?|patterns?|particles?|simulation|3d|animat\w*|snow ?globe|art|visuali[sz]\w*|thunder\w*|lofi|paper\.js|geometric|sketch|splatter|trees?|wheels?|pad)\b/i],
    ['Music and sound', /\b(music|audio|sound|tone|synth|piano|speech|voice|drum|oscill\w*)\b/i],
    ['Hacks and easter eggs', /\b(extensions?|chrome|konami|easter|rickroll|hack\w*|kahoot|bitcoin|bank|slack)\b/i],
    ['Frameworks', /\b(react|next\.?js|vue|mean\.?js|styled|hooks?|components?|svelte|leaflet)\b/i],
    ['Real-time and backend', /\b(firebase|chat|websockets?|sockets?|apis?|serverless|netlify|node|servers?|real-?time|collaborat\w*|database|json)\b/i],
  ],
  order: ['Learn the basics', 'Apps and tools', 'Games and graphics', 'Music and sound', 'Real-time and backend', 'Frameworks', 'Hacks and easter eggs', 'Crescent cards'],
};

// Each topic has its own set, since "Frameworks" means nothing under Hardware and "Games" says nothing under Games.
export const topicCategories: Record<string, CategorySet> = {
  Games: {
    rules: [
      crescentCards,
      ['Sprig', /\bsprig\b/i],
      ['Visual novels', /\b(visual novels?|storyboard|storytelling|renpy|ren'py)\b/i],
      ['Minecraft', /\bminecraft\b/i],
      ['Music and sound', /\b(music|sound|rhythm|midi|jukebox|audio)\b/i],
      ['Learn the basics', /\b(basics?|intro|introduction|getting started|first|beginner\S*)\b/i],
      ['Game engines', /(\b(godot|gamemaker|pico-8|kaboom|unity|love2d|twine|micro:bit|engine)\b|LÖVE)/i],
      ['Classic games', /\b(snake|pac-?man|breakout|tic tac toe|rock paper|hangman|battleship|flappy|platformer|maze|memory|whack\w*|dodg\w*|soccer|clicker|dice|craps|adventure|mad libs)\b/i],
    ],
    order: ['Learn the basics', 'Classic games', 'Game engines', 'Sprig', 'Visual novels', 'Minecraft', 'Music and sound', 'Crescent cards'],
    categoriesOnly: true,
    minCategory: 1,
  },
  // Web is split into the two things people look for: plain websites and CSS, and web extensions and the
  // development tools behind bigger web projects. Everything else (games, small apps) is "Web apps and games".
  Web: {
    rules: [
      // Servers, hosting and APIs are a useful group even when a guide does not mention a specific host.
      ['Servers and APIs', /\b(apis?|self-?host\w*|hosting|host (your|on)|tunnels?|ngrok|navidrome|nest|standalone server|docker|containers?|volumes?|hardlinks?|torrents?|usenet|media server)\b/i],
      ['Websites and CSS', /\b(css|html|websites?|layouts?|landing|portfolio|responsive|styl(e|es|ing)|navbar|webpages?|flexbox|tailwind|bootstrap|fonts?|scrapbook|blog|parallax)\b/i],
      // Guides built with a front-end framework, ahead of the wider development rule that also names them.
      ['React and frameworks', /\b(react|vue|svelte|next\.?js|angular|solid\.?js|astro|frameworks?)\b/i],
      ['Web extensions and development', /\b(extensions?|chrome|firefox|browser|bookmarklets?|userscripts?|add-?ons?|apis?|backend|servers?|node|express|databases?|firebase|deploy\w*|websockets?|json|javascript|js|git|github|web ?components?|react|vue|svelte|next\.?js|frameworks?|hono|gin|flask|django|serverless|netlify|vercel|webhooks?|graphql|typescript|npm|sites?|hosting)\b/i],
      ['Games and graphics', /\b(games?|p5|p5\.js|canvas|paint|draw\w*|animat\w*|3d|art|snake|pong|breakout|music|sound|audio|simulation|fractals?)\b/i],
    ],
    order: ['Websites and CSS', 'Servers and APIs', 'React and frameworks', 'Web extensions and development', 'Games and graphics'],
    rest: 'Web apps and tools',
    categoriesOnly: true,
    minCategory: 1,
  },
  Hardware: {
    rules: [
      ['PCB design', /\b(pcbs?|kicad|easyeda|footprint|drc|devboard|rp2040|flight controller|lora|usb hub|555)\b/i],
      ['Keyboards and macropads', /\b(keyboards?|macropad|hackpad|qmk|midi)\b/i],
      ['Raspberry Pi and Arduino', /\b(pi|raspberry|raspbian|arduino|uno|esp32|leds?)\b/i],
    ],
    order: ['Raspberry Pi and Arduino', 'PCB design', 'Keyboards and macropads'],
    // Hardware's guides are mostly things to build, so that section comes first and is named for it.
    rest: 'Hardware projects',
    restFirst: true,
    categoriesOnly: true,
    minCategory: 1,
  },
  // General resources live under Tools. Hardware design references are separated from software setup;
  // guides that fit neither category remain under the "Other" section.
  Tools: {
    rules: [
      ['Software', /\b(software setup|set up go|install go|ubuntu|linux|asset librar\w*|sprites|backgrounds)\b/i],
      ['Hardware', /\b(hardware|pcbs?|parts|sourcing|ordering|bill of materials|\bbom\b|schematic|design tips|project journal|journaling|mass.produc\w*|checklist)\b/i],
    ],
    order: ['Software', 'Hardware'],
    rest: 'Other',
    categoriesOnly: true,
    minCategory: 1,
  },
  // CAD guides are mostly PCB projects drawn in KiCad, plus the cases and keyboards built around them, so it
  // is split the way Hardware is. The first rule that matches the title wins.
  CAD: {
    rules: [
      ['Keyboards and macropads', /\b(keyboards?|macropad|hackpad|qmk)\b/i],
      ['CAD tools', /\b(onshape|freecad|tinkercad|fusion|decorative cad|in cad)\b/i],
      ['3D printing', /\b(3d[- ]?print\w*|printers?|corexy|hinges?|keycaps?)\b/i],
      ['Cases and enclosures', /\b(cases?|enclosures?|shell|holes|design tips)\b/i],
      ['PCB design', /\b(pcbs?|kicad|schematics?|footprints?|routing|drc|devboard|flight controller|rp2040|usb hub|silkscreen|soldering|fabrication|tamagotchi|squeak|spotify|bluetooth)\b/i],
    ],
    order: ['PCB design', 'Cases and enclosures', 'Keyboards and macropads', '3D printing', 'CAD tools'],
    rest: 'More CAD',
    categoriesOnly: true,
  },
};

export const setFor = (topic: string): CategorySet => topicCategories[topic] ?? softwareCategories;

// The category a guide belongs to inside a topic: its title decides first, then its description
// ("Build a USB Hub" is a PCB, even if its description mentions a keyboard). undefined means no rule matched.
export function categoryOf(topic: string, title: string, description = ''): string | undefined {
  const { rules } = setFor(topic);
  const hit = rules.find(([, re]) => re.test(title)) ?? rules.find(([, re]) => re.test(description));
  return hit?.[0];
}
