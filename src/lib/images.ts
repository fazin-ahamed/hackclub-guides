// Pictures, sized for the reader's screen. A guide's pictures sit on cdn.hackclub.com at the size someone's phone or
// screenshot tool made them, often several megabytes. Next.js makes smaller copies on demand and the browser picks
// the one that fits. The original stays one click away in the picture viewer (data-full).
//
// Left alone: animations and drawings (a .gif or .svg can't be resized this way) and pictures on other sites, which
// scripts/upload-images.mjs moves to the CDN sooner or later. next.config.ts allows only the CDN for the same reason.
import { getImageProps } from 'next/image';

export const canResize = (src: string) => /^https:\/\/cdn\.hackclub\.com\/(?!rescue)[^?#]+\.(png|jpe?g|webp|avif)$/i.test(src);

const unesc = (s: string) => s.replace(/&#x26;|&#38;|&amp;/g, '&').replace(/&#x22;|&quot;/g, '"');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** src, srcset and sizes for a picture shown up to `width` CSS pixels wide, or just its src when it can't be resized. */
export function sized(src: string, width: number, sizes: string): { src: string; srcSet?: string; sizes?: string } {
  if (!canResize(src)) return { src };
  const { props } = getImageProps({ src, alt: '', width, height: width, sizes });
  return { src: props.src, srcSet: props.srcSet, sizes };
}

/** Adds the smaller copies to every picture in a page's HTML. */
export const responsiveImages = (html: string) =>
  html.replace(/<img\b[^>]*>/g, (tag) => {
    const raw = tag.match(/\ssrc="([^"]*)"/)?.[1];
    if (!raw || /\ssrcset=/i.test(tag) || !canResize(unesc(raw))) return tag;
    const s = sized(unesc(raw), 736, '(max-width: 46rem) 100vw, 46rem');
    return tag.replace(/\ssrc="[^"]*"/, () => ` src="${esc(s.src)}" srcset="${esc(s.srcSet ?? '')}" sizes="${s.sizes}" data-full="${raw}"`);
  });
