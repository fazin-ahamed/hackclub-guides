// Turns plain Markdown into rich media, so writers never need components. Runs at build time on the
// HTML of each page (see MarkdownContent.astro); src/scripts/media.ts makes it interactive.
//
// Pictures
//   ![alt](pic.png)                      a picture you can click to see big (with the others on the page)
//   ![alt](pic.png "Caption")            the same, with a caption under it
//   two or more pictures on lines        side by side, as a gallery
//   right after each other
//   ![alt](clip.mp4)                     a short silent clip that plays on a loop, like a GIF
//
// A link (or a path to a file in public/) alone on its own line
//   YouTube or Vimeo                     a video that loads only when you press play
//   .mp4 / .webm                         a video player
//   .pdf                                 the pages themselves, readable on phones too
//   Google Slides                        the slides
//   .ppt/.pptx/.key                      slides on the web open in Office's viewer; files here get a download card
//   .stl .glb .gltf .obj .3mf           a 3D model you can turn, with a download button
//   .zip, .3mf, .step, KiCad, .uf2 …     a download card with the file's name, type and size
//
// A link with its own words, like [the parts list](/files/parts.pdf), stays a plain link.
// A YouTube or Vimeo link inside a sentence, like [watch this video](https://youtu.be/...), keeps the sentence
// and gets its player under the paragraph.

import { stat } from 'node:fs/promises';
import path from 'node:path';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unesc = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const PUBLIC = path.resolve('public');

/** Size (and, for pictures, width and height) of a file in public/, or nothing for other files. */
async function localInfo(src: string, sizeOnly = false): Promise<{ bytes?: number; width?: number; height?: number }> {
  if (!src.startsWith('/') || src.startsWith('//') || src.includes('..')) return {};
  const file = path.join(PUBLIC, decodeURIComponent(src.split(/[?#]/)[0]));
  if (!file.startsWith(PUBLIC + path.sep)) return {};
  try {
    const { size } = await stat(file);
    if (sizeOnly || !/\.(png|jpe?g|gif|webp|avif)$/i.test(file)) return { bytes: size };
    const sharp = (await import('sharp')).default;
    const m = await sharp(file).metadata();
    return { bytes: size, width: m.width, height: m.height };
  } catch {
    return {};
  }
}

const kb = (n?: number) =>
  n === undefined ? '' : n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

function attrs(tag: string) {
  const out: Record<string, string> = {};
  for (const m of tag.matchAll(/([\w-]+)="([^"]*)"/g)) out[m[1]] = unesc(m[2]);
  return out;
}

const CLIP = /\.(mp4|webm|mov)$/i;

async function picture(tag: string) {
  const a = attrs(tag);
  const src = a.src ?? '';
  const caption = a.title ? `<figcaption>${esc(a.title)}</figcaption>` : '';
  if (CLIP.test(src.split(/[?#]/)[0])) {
    return (
      `<figure class="media clip"><div class="clip-frame">` +
      `<video src="${esc(src)}" muted loop playsinline preload="metadata" aria-label="${esc(a.alt ?? '')}" data-clip></video>` +
      `<button type="button" class="clip-toggle" aria-label="Pause the clip"></button></div>${caption}</figure>`
    );
  }
  const info = a.width ? {} : await localInfo(src);
  const size = info.width ? ` width="${info.width}" height="${info.height}"` : '';
  const img = tag.replace(/<img/, `<img loading="lazy" decoding="async"${size}`).replace(/\s*title="[^"]*"/, '');
  return `<figure class="media">${img}${caption}</figure>`;
}

// A paragraph that holds nothing but pictures (and the line breaks between them).
const PICS = /<p>((?:\s*<img\b[^>]*>\s*(?:<br\s*\/?>)?\s*)+)<\/p>/g;

async function pictures(html: string) {
  const parts: string[] = [];
  let last = 0;
  for (const m of html.matchAll(PICS)) {
    parts.push(html.slice(last, m.index));
    const tags = [...m[1].matchAll(/<img\b[^>]*>/g)].map((t) => t[0]);
    const figs = await Promise.all(tags.map(picture));
    parts.push(figs.length > 1 ? `<div class="gallery" data-count="${Math.min(figs.length, 4)}">${figs.join('')}</div>` : figs[0]);
    last = m.index! + m[0].length;
  }
  parts.push(html.slice(last));
  return parts.join('');
}

function seconds(t: string | null) {
  if (!t) return 0;
  if (/^\d+$/.test(t)) return +t;
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  return m ? +(m[1] ?? 0) * 3600 + +(m[2] ?? 0) * 60 + +(m[3] ?? 0) : 0;
}

const figure = (kind: string, inner: string, caption: string) =>
  `<figure class="embed embed-${kind}"><div class="embed-frame">${inner}</div>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;

const iframe = (src: string, title: string) =>
  `<iframe src="${esc(src)}" title="${esc(title)}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;

// A play button that swaps itself for the player, so a guide with videos doesn't load YouTube until asked.
const facade = (embed: string, label: string, thumb?: string) =>
  `<button type="button" class="play-video" data-embed="${esc(embed)}" aria-label="${esc(label)}">` +
  (thumb ? `<img src="${esc(thumb)}" alt="" loading="lazy" decoding="async" />` : '') +
  `<span class="play" aria-hidden="true"></span></button>`;

const FILE_KINDS: [RegExp, string][] = [
  [/\.zip$/, 'ZIP archive'],
  [/\.3mf$/, '3D print file'],
  [/\.(step|stp)$/, 'CAD model (STEP)'],
  [/\.f3d$/, 'Fusion 360 file'],
  [/\.kicad_(pcb|sch|pro)$/, 'KiCad file'],
  [/\.(gbr|gerber)$/, 'Gerber file'],
  [/\.uf2$/, 'Firmware (UF2)'],
  [/\.(hex|bin)$/, 'Firmware'],
  [/\.gcode$/, 'G-code'],
  [/\.dxf$/, 'Drawing (DXF)'],
  [/\.(pptx?|ppsx?)$/, 'PowerPoint slides'],
  [/\.key$/, 'Keynote slides'],
];

// 3D models the page can turn (src/scripts/media.ts loads them with three.js).
const MODEL = /\.(stl|glb|gltf|obj|3mf)$/;
const MODEL_NAMES: Record<string, string> = {
  stl: '3D model (STL)',
  glb: '3D model (GLB)',
  gltf: '3D model (glTF)',
  obj: '3D model (OBJ)',
  '3mf': '3D print model (3MF)',
};

const fileLink = (href: string, name: string, kind: string, bytes?: number, note = '') =>
  `<a class="file-card" href="${href}" download>` +
  `<span class="file-ext" aria-hidden="true">${esc((name.split('.').pop() ?? '').slice(0, 5).toUpperCase())}</span>` +
  `<span class="file-name">${esc(name)}<small>${[kind, kb(bytes), note].filter(Boolean).join(' · ')}</small></span>` +
  `<span class="file-get">Download</span></a>`;

export async function embedFor(raw: string): Promise<string | undefined> {
  let u: URL;
  try {
    u = new URL(unesc(raw), 'https://guides.local');
  } catch {
    return;
  }
  const local = u.host === 'guides.local';
  if (!local && u.protocol !== 'https:') return;
  const host = u.hostname.replace(/^www\.|^m\./, '');
  const lower = u.pathname.toLowerCase();
  const href = esc(local ? u.pathname + u.search : u.href);
  const name = decodeURIComponent(u.pathname.split('/').pop() || '');
  const link = (words: string) => `<a href="${href}">${words}</a>`;
  const size = async () => (local ? (await localInfo(u.pathname, true)).bytes : undefined);

  // YouTube
  let yt: string | undefined;
  if (host === 'youtube.com' && u.pathname === '/watch') yt = u.searchParams.get('v') ?? undefined;
  else if (host === 'youtube.com' && /^\/(shorts|embed|live)\//.test(u.pathname)) yt = u.pathname.split('/')[2];
  else if (host === 'youtu.be') yt = u.pathname.slice(1);
  if (yt && /^[\w-]{11}$/.test(yt)) {
    const start = seconds(u.searchParams.get('t') ?? u.searchParams.get('start'));
    const src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0${start ? `&start=${start}` : ''}`;
    return figure('video', facade(src, 'Play the video', `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`), link('Watch on YouTube'));
  }
  // Vimeo
  const vm = host === 'vimeo.com' && u.pathname.match(/^\/(\d+)/);
  if (vm) return figure('video', facade(`https://player.vimeo.com/video/${vm[1]}?autoplay=1`, 'Play the video'), link('Watch on Vimeo'));
  // Video files
  if (CLIP.test(lower))
    return figure('video', `<video controls playsinline preload="metadata" src="${href}"></video>`, link('Download the video'));
  // PDF: src/scripts/media.ts draws its pages, with a plain link if that can't run.
  if (lower.endsWith('.pdf')) {
    const bytes = await size();
    return (
      `<figure class="embed embed-pdf" data-pdf="${href}">` +
      `<div class="pdf-bar"><span class="file-ext" aria-hidden="true">PDF</span>` +
      `<span class="file-name">${esc(name)}<small><span data-pdf-count>PDF</span>${bytes ? ` · ${kb(bytes)}` : ''}</small></span>` +
      `<a class="pdf-btn" href="${href}" target="_blank" rel="noopener">Open</a><a class="pdf-btn" href="${href}" download>Download</a></div>` +
      `<div class="pdf-pages" data-pdf-box><p class="pdf-fallback">${link(`Open ${esc(name)}`)}</p></div></figure>`
    );
  }
  // Google Slides
  const gs = host === 'docs.google.com' && u.pathname.match(/^\/presentation\/d\/([\w-]+)/);
  if (gs)
    return figure(
      'slides',
      iframe(`https://docs.google.com/presentation/d/${gs[1]}/embed?start=false&loop=false`, 'Slides'),
      link('Open the slides'),
    );
  // Figma: prototypes and design files open in Figma's own embed, so the reader never leaves the guide.
  if (host === 'figma.com' && /^\/(proto|file|design)\//.test(u.pathname))
    return figure(
      'slides',
      iframe(`https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(u.href)}`, 'Figma slides'),
      link('Open in Figma'),
    );
  // 3D models: a model you can turn, drawn by src/scripts/media.ts, with the download under it.
  const model = MODEL.exec(lower);
  if (model)
    return (
      `<figure class="embed embed-model" data-model="${href}"><div class="model-stage" data-model-stage>` +
      `<span class="model-hint">3D model</span></div>${fileLink(href, name, MODEL_NAMES[model[1]], await size())}</figure>`
    );
  // PowerPoint on the web opens in Office's viewer. Office can't reach files on this site before it's live.
  if (!local && /\.(pptx?|ppsx?)$/.test(lower))
    return figure(
      'slides',
      iframe(`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(u.href)}`, 'Slides'),
      link('Download the slides'),
    );
  // Anything else worth downloading
  const kind = FILE_KINDS.find(([re]) => re.test(lower));
  if (kind) {
    const note = /\.(pptx?|ppsx?|key)$/.test(lower) ? 'opens in PowerPoint, Keynote or Google Slides' : '';
    return `<figure class="embed embed-file">${fileLink(href, name, kind[1], await size(), note)}</figure>`;
  }
}

// A paragraph that holds only a link whose text is its own address.
const ALONE = /<p>\s*<a href="([^"]+)"[^>]*>([^<]+)<\/a>\s*<\/p>/g;
// A paragraph that holds only a path to a file in public/ (Markdown doesn't make those links by itself).
const PATH = /<p>\s*(\/[\w./-]+\.[a-z0-9_]{2,10})\s*<\/p>/gi;

async function replaceAsync(s: string, re: RegExp, fn: (...m: string[]) => Promise<string>) {
  const out: string[] = [];
  let last = 0;
  for (const m of s.matchAll(re)) {
    out.push(s.slice(last, m.index), await fn(...(m as unknown as string[])));
    last = m.index! + m[0].length;
  }
  out.push(s.slice(last));
  return out.join('');
}

// A video linked inside a sentence, like "[watch this video](https://youtu.be/...)". The sentence stays as it is
// and the player goes under its paragraph. Each video appears once per page.
const VIDEO_LINK = /<a href="(https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be|vimeo\.com)\/[^"]+)"/;
async function videosInParagraphs(html: string): Promise<string> {
  const seen = new Set<string>();
  return replaceAsync(html, /<p>[\s\S]*?<\/p>/g, async (p) => {
    const m = p.match(VIDEO_LINK);
    if (!m || seen.has(m[1])) return p;
    const fig = await embedFor(m[1]);
    if (!fig) return p;
    seen.add(m[1]);
    return `${p}\n${fig}`;
  });
}

export async function embed(html: string): Promise<string> {
  let out = await pictures(html);
  out = await replaceAsync(out, ALONE, async (all, href, text) =>
    unesc(text.trim()) !== unesc(href) ? all : ((await embedFor(href)) ?? all),
  );
  out = await replaceAsync(out, PATH, async (all, p) => (p.includes('..') ? all : ((await embedFor(p)) ?? all)));
  out = await videosInParagraphs(out);
  return out;
}
