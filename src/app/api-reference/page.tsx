// The API reference, a page of its own. Scalar draws it from /api/v1/openapi.json, so the text on it lives in
// src/lib/openapi.ts, and the text at the top in src/content/api-reference.md.
import type { Metadata } from 'next';
import Link from 'next/link';
import { ApiReference } from '../../components/ApiReference';
import { Brand, SocialLinks } from '../../components/Shell';
import { ThemeMenu } from '../../components/ThemeMenu';
import { abs } from '../../lib/site';
import './api-reference.css';

export const metadata: Metadata = {
  title: 'API reference',
  description: 'Every address of the Workshops API on one page, with code to copy and a button to test it.',
  alternates: { canonical: abs('/api-reference/') },
};

export default function ApiReferencePage() {
  return (
    <>
      <header className="api-header">
        <Brand />
        <nav aria-label="API">
          <Link href="/docs/api/">Docs</Link>
          <Link href="/" className="api-back">
            Back to the guides
          </Link>
          <span className="api-icons">
            <SocialLinks />
          </span>
          <ThemeMenu />
        </nav>
      </header>
      <ApiReference />
      <noscript>
        <p className="api-plain">
          This page needs JavaScript. You find the same addresses in{' '}
          <Link href="/docs/api/endpoints/">What you can get</Link>, and the file behind this page is{' '}
          <a href="/api/v1/openapi.json">openapi.json</a>.
        </p>
      </noscript>
    </>
  );
}
