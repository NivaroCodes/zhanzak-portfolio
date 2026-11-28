import type { Metadata } from 'next';
import { BlinkingCursor } from '../../components/BlinkingCursor';
import { now, profile } from '../../lib/content';
import { SetIcon } from '../../lib/pixelIcon';
import type { IconName } from '../../lib/pixelMasks';

export const metadata: Metadata = {
  title: 'Now — Zhanzak Muhammed',
};

// The page is always prerendered, so this date is fixed by the build and not by the visitor's clock.
export const dynamic = 'force-static';

// YYYY-MM-DD (the "en-CA" format), in the timezone of the profile.
const BUILD_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: profile.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());

function StatusHeading({ title, icons }: { title: string; icons: IconName[] }) {
  return (
    <h2 className="status-heading">
      <span aria-hidden="true">&gt; </span>
      <span className="status-icons">
        {icons.map((name) => (
          <SetIcon name={name} size={20} key={name} />
        ))}
      </span>
      {title}
    </h2>
  );
}

export default function NowPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">System status</h1>
      <div className="status-panel">
        <p className="status-line">status: {now.status}</p>
        {now.blocks.map((block) => (
          <section className="status-block" key={block.title}>
            <StatusHeading title={block.title} icons={block.icons} />
            <ul className="status-list">
              {block.items.map((item) => (
                <li key={item.text}>
                  <SetIcon name={item.icon} size={12} className="status-bullet" />
                  {item.text}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="status-block">
          <StatusHeading title="Reading" icons={['book']} />
          <ul className="book-list">
            {now.books.map((book) => (
              <li className="book-spine" key={book.title}>
                <span>{book.title}</span>
                <span className="book-author">
                  <span className="sr-only">by </span>
                  {book.author}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <p className="status-updated">
          last updated: <time dateTime={BUILD_DATE}>{BUILD_DATE}</time>
        </p>
        <p className="status-prompt" aria-hidden="true">
          &gt; <BlinkingCursor />
        </p>
      </div>
    </div>
  );
}
