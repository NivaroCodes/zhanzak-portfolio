import type { Metadata } from 'next';
import { HallOfFame } from '../../components/HallOfFame';

export const metadata: Metadata = {
  title: 'Hall of Fame — Zhanzak Muhammed',
};

export default function HallOfFamePage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Hall of Fame</h1>
      <HallOfFame />
    </div>
  );
}
