import type { Metadata } from 'next';
import { OrbitPlayer } from '../../components/OrbitPlayer';

export const metadata: Metadata = {
  title: 'Music — Zhanzak Muhammed',
};

export default function MusicPage() {
  return (
    <div className="container page-wrap">
      <h1 className="block-title page-title">Music</h1>
      <OrbitPlayer />
    </div>
  );
}
