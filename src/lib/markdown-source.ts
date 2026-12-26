/** A program page is .mdx. Its import lines and its <Library /> only mean something to the page (src/app/(library)/ysws). */
export const withoutComponents = (body: string) =>
  body
    .replace(/^import .+$/gm, '')
    .replace(/^<[A-Z][\w.]*\b[^>]*\/>\s*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
