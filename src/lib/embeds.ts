// Turns a link that stands alone on its own line into an embed, like workshops.hackclub.com did.
// Write the bare link in the guide:
//   https://www.youtube.com/watch?v=ID   -> video player (youtube-nocookie)
//   https://vimeo.com/ID                 -> video player
//   /files/demo.mp4 or .webm (a path to a file in public/)            -> video with controls
//   /files/parts.pdf                     -> PDF viewer with an "Open the PDF" link
//   Google Slides link                   -> slides player
//   .ppt/.pptx/.pps/.ppsx link           -> PowerPoint viewer (Office Online)
// A link with its own words (like [the parts list](/files/parts.pdf)) stays a plain link.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const unesc = (s: string) => s.replace(/&amp;/g, '&');

function seconds(t: string | null) {
  if (!t) return 0;
  if (/^\d+$/.test(t)) return +t;
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  return m ? (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + +(m[3] ?? 0) : 0;
}

function frame(kind: string, inner: string, caption: string) {
  return `<figure class="embed embed-${kind}"><div class="embed-frame">${inner}</div><figcaption>${caption}</figcaption></figure>`;
}

function iframe(src: string, title: string) {
  return `<iframe src="${esc(src)}" title="${esc(title)}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}

export function embedFor(raw: string): string | undefined {
  let u: URL;
  try {
    u = new URL(unesc(raw), 'https://guides.local');
  } catch {
    return;
  }
  const local = u.host === 'guides.local';
  if (!local && u.protocol !== 'https:') return;
  const host = u.hostname.replace(/^www\.|^m\./, '');
  const path = u.pathname.toLowerCase();
  const href = esc(unesc(raw));
  const name = decodeURIComponent(u.pathname.split('/').pop() || '');
  const open = (what: string) => `<a href="${href}">${what}</a>`;

  // YouTube
  let yt: string | undefined;
  if (host === 'youtube.com' && u.pathname === '/watch') yt = u.searchParams.get('v') ?? undefined;
  else if (host === 'youtube.com' && /^\/(shorts|embed|live)\//.test(u.pathname)) yt = u.pathname.split('/')[2];
  else if (host === 'youtu.be') yt = u.pathname.slice(1);
  if (yt && /^[\w-]{11}$/.test(yt)) {
    const start = seconds(u.searchParams.get('t') ?? u.searchParams.get('start'));
    const src = `https://www.youtube-nocookie.com/embed/${yt}${start ? `?start=${start}` : ''}`;
    return frame('video', iframe(src, 'YouTube video'), open('Watch on YouTube'));
  }
  // Vimeo
  const vm = host === 'vimeo.com' && u.pathname.match(/^\/(\d+)/);
  if (vm) return frame('video', iframe(`https://player.vimeo.com/video/${vm[1]}`, 'Vimeo video'), open('Watch on Vimeo'));
  // Video files
  if (/\.(mp4|webm)$/.test(path))
    return frame('video', `<video controls preload="metadata" src="${href}"></video>`, open(`Download the video`));
  // PDF
  if (path.endsWith('.pdf'))
    return frame(
      'pdf',
      `<object data="${href}" type="application/pdf" aria-label="${esc(name)}"><p>${open(`Open ${esc(name)}`)}</p></object>`,
      `${esc(name)} · ${open('Open the PDF')}`,
    );
  // Google Slides
  const gs = host === 'docs.google.com' && u.pathname.match(/^\/presentation\/d\/([\w-]+)/);
  if (gs)
    return frame(
      'slides',
      iframe(`https://docs.google.com/presentation/d/${gs[1]}/embed?start=false&loop=false`, 'Slides'),
      open('Open the slides'),
    );
  // PowerPoint (only files on the web; Office's viewer can't see local ones)
  if (!local && /\.(pptx?|ppsx?)$/.test(path))
    return frame(
      'slides',
      iframe(`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(u.href)}`, 'Slides'),
      `${esc(name)} · ${open('Download the slides')}`,
    );
}

// A paragraph that holds only a link whose text is its own address.
const ALONE = /<p>\s*<a href="([^"]+)"[^>]*>([^<]+)<\/a>\s*<\/p>/g;

// A paragraph that holds only a path to a file in public/ (Markdown doesn't link those by itself).
const PATH = /<p>\s*(\/[\w./-]+\.(?:pdf|mp4|webm))\s*<\/p>/gi;

export function embed(html: string): string {
  return html
    .replace(ALONE, (all, href: string, text: string) => {
      if (unesc(text.trim()) !== unesc(href)) return all;
      return embedFor(href) ?? all;
    })
    .replace(PATH, (all, path: string) => (path.includes('..') ? all : (embedFor(path) ?? all)));
}
