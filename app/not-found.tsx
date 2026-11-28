import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found — Zhanzak Muhammed',
};

export default function NotFound() {
  return (
    <div className="container page-wrap">
      <div className="nf-panel">
        <h1 className="sr-only">404: page not found</h1>
        <p>bash: page-not-found: No such file or directory</p>
        <p>hint: try cd /</p>
        <p>
          <Link className="nf-button" href="/">
            cd /
          </Link>
        </p>
      </div>
    </div>
  );
}
