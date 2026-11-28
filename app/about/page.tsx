import type { Metadata } from 'next';
import { about, aboutBlocks } from '../../lib/content';

export const metadata: Metadata = {
  title: 'More about me — Zhanzak Muhammed',
};

export default function AboutPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">More about me</h1>
      <p className="about">{about}</p>
      <div className="about-blocks">
        {aboutBlocks.map(({ title, text }) => (
          <section className="panel" key={title}>
            <h2 className="sub-title">{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
