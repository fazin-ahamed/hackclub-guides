// The Kubai icons this site uses (https://icons.kubai.design, MIT license, by Kubai087).
// Two styles: thin "line" icons for buttons and arrows, and the full-colour "layered" icons
// for the few places that should stand out, like the credits. Only the icons named here end up
// in the build, so add an icon to this list before using it.
import {
  ArrowRight, ArrowUp, ArrowUpRight, Check, ClockAlert, ExternalLink, FlagTriangleRight, Hourglass, Link, Live,
  MessageCircleQuestion, Pencil, Sidebar,
} from 'kubai-icons/line';
import { Award, GitBranch, Globe, HandHeart, PartyPopper, Users } from 'kubai-icons';
import type { KubaiIconData } from 'kubai-icons';

export const line = {
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-up-right': ArrowUpRight,
  check: Check,
  'clock-alert': ClockAlert,
  'external-link': ExternalLink,
  link: Link,
  // Program status: on air while it runs, a finish flag once it ends, an hourglass before it starts
  live: Live,
  ended: FlagTriangleRight,
  upcoming: Hourglass,
  'message-question': MessageCircleQuestion,
  pencil: Pencil,
  sidebar: Sidebar,
} satisfies Record<string, KubaiIconData>;

export const layered = {
  award: Award,
  'git-branch': GitBranch,
  globe: Globe,
  'hand-heart': HandHeart,
  'party-popper': PartyPopper,
  users: Users,
} satisfies Record<string, KubaiIconData>;

export type LineName = keyof typeof line;
export type LayeredName = keyof typeof layered;
