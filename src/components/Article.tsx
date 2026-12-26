// A page's text, from Markdown to HTML (src/lib/markdown.ts), and the scripts that make its parts work.
import type { Entry } from '../lib/content';
import { renderMarkdown } from '../lib/markdown';
import { markdownOf } from '../lib/markdown-source';
import { ArticleScripts } from './ArticleScripts';

export const renderEntry = (entry: Entry) => renderMarkdown(markdownOf(entry));

export const Article = ({ id, html }: { id: string; html: string }) => (
  <div className="page-body">
    <div className="sl-markdown-content" dangerouslySetInnerHTML={{ __html: html }} />
    <ArticleScripts id={id} />
  </div>
);
