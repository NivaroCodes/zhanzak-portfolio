import type { Metadata } from 'next';
import { uses } from '../../lib/content';

export const metadata: Metadata = {
  title: 'Uses — Zhanzak Muhammed',
};

export default function UsesPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Uses</h1>
      <div className="uses-grid">
        {uses.map(({ group, items }) => (
          <section className="panel" key={group}>
            <h2 className="sub-title">{group}</h2>
            <ul className="uses-list">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
