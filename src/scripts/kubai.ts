// Brings the Kubai icons drawn by Icon.astro to life: each one plays its small motion when the
// button or link around it is hovered or focused. Pages work the same without this script.
import { animate, bindTrigger, triggerHost } from 'kubai-icons';
import { layered, line } from '../lib/icons';

const sets = { line, layered } as Record<string, Record<string, Parameters<typeof animate>[1]>>;

for (const svg of document.querySelectorAll<SVGSVGElement>('svg[data-ki]')) {
  const [kind, name] = (svg.dataset.ki ?? '').split(':');
  const icon = sets[kind]?.[name];
  if (!icon) continue;
  const controller = animate(svg, icon);
  const host = triggerHost(svg, icon, 'auto');
  if (host) bindTrigger(host, controller, icon);
}
