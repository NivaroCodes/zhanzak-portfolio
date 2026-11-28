import type { Metadata } from 'next';
import { Suspense } from 'react';
import { WorkGrid, WorkList } from '../../components/WorkList';

export const metadata: Metadata = {
  title: 'Work — Zhanzak Muhammed',
};

export default function WorkPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Work</h1>
      {/* The static HTML shows all projects. The URL filter applies once the client reads it. */}
      <Suspense fallback={<WorkGrid active={null} />}>
        <WorkList />
      </Suspense>
    </div>
  );
}
