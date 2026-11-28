import type { Metadata } from 'next';
import { UsesDesk } from '../../components/UsesDesk';

export const metadata: Metadata = {
  title: 'Uses — Zhanzak Muhammed',
};

export default function UsesPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Uses</h1>
      <UsesDesk />
    </div>
  );
}
