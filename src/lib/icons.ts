// The Kubai icons this site uses (https://icons.kubai.design, MIT license, by Kubai087).
// Two styles: thin "line" icons for buttons and arrows, and the full-colour "layered" icons
// for the few places that should stand out, like the credits. Only the icons named here end up
// in the build, so add an icon to this list before using it.
import {
  ArrowRight, ArrowUp, ArrowUpRight, Braces, Check, ChevronDown, CircleCheck, Clock, ClockAlert, ExternalLink, FlagTriangleRight, Gauge,
  Hourglass, Keyboard, Link, Live, Laptop, MessageCircleQuestion, Moon, Pencil, Play, RotateCcw, Search, Sidebar, Sun, X,
} from 'kubai-icons/line';
import { Award, Certificate, Clapperboard, GitBranch, Globe, HandHeart, PartyPopper, Presentation, Users } from 'kubai-icons';
import type { KubaiIconData } from 'kubai-icons';

export const line = {
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-up-right': ArrowUpRight,
  check: Check,
  'chevron-down': ChevronDown,
  'circle-check': CircleCheck,
  'clock-alert': ClockAlert,
  'external-link': ExternalLink,
  keyboard: Keyboard,
  link: Link,
  // Program status: on air while it runs, a finish flag once it ends, an hourglass before it starts
  live: Live,
  ended: FlagTriangleRight,
  upcoming: Hourglass,
  'message-question': MessageCircleQuestion,
  pencil: Pencil,
  // A guide's facts under its title: level, time, steps and languages, and the button to start
  level: Gauge,
  clock: Clock,
  code: Braces,
  play: Play,
  'rotate-ccw': RotateCcw,
  sidebar: Sidebar,
  // The header: the one search bar, and the light, dark and system menu
  search: Search,
  close: X,
  sun: Sun,
  moon: Moon,
  system: Laptop,
} satisfies Record<string, KubaiIconData>;

export const layered = {
  award: Award,
  certificate: Certificate,
  clapperboard: Clapperboard,
  'git-branch': GitBranch,
  globe: Globe,
  'hand-heart': HandHeart,
  'party-popper': PartyPopper,
  presentation: Presentation,
  users: Users,
} satisfies Record<string, KubaiIconData>;

export type LineName = keyof typeof line;
export type LayeredName = keyof typeof layered;
