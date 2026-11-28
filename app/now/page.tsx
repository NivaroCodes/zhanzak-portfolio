import type { Metadata } from 'next';
import { BlinkingCursor } from '../../components/BlinkingCursor';
import { now } from '../../lib/content';

export const metadata: Metadata = {
  title: 'Now — Zhanzak Muhammed',
};

export default function NowPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">System status</h1>
      <div className="status-panel">
        <p className="status-line">status: {now.status}</p>
        {now.blocks.map((block) => (
          <section className="status-block" key={block.title}>
            <h2 className="status-heading">
              <span aria-hidden="true">&gt; </span>
              {block.title}
            </h2>
            <ul className="status-list">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <p className="status-updated">last updated: {now.lastUpdated}</p>
        <p className="status-prompt" aria-hidden="true">
          &gt; <BlinkingCursor />
        </p>
      </div>
    </div>
  );
}
