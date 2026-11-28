import type { Metadata } from 'next';
import Link from 'next/link';
import { ScrollReveal } from '../../components/ScrollReveal';
import { TiltCard } from '../../components/TiltCard';
import { lab } from '../../lib/content';

export const metadata: Metadata = {
  title: 'Lab — Zhanzak Muhammed',
};

export default function LabPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Lab</h1>
      <p className="lab-intro">Small experiments, built to run in your browser.</p>
      <div className="grid">
        {lab.map((experiment, i) => (
          // The reveal and the tilt both use transform, so they are on separate elements.
          <div className="lab-item" data-reveal key={i}>
            <TiltCard className="card">
              <div className="card-body">
                {experiment.href ? null : <span className="tag">Coming soon</span>}
                <h2 className="card-title">{experiment.title}</h2>
                <p>{experiment.description}</p>
                {experiment.href ? (
                  <Link className="btn btn-primary lab-cta" href={experiment.href}>
                    Try it<span className="sr-only">: {experiment.title}</span>
                  </Link>
                ) : null}
              </div>
            </TiltCard>
          </div>
        ))}
      </div>
      <ScrollReveal />
    </div>
  );
}
