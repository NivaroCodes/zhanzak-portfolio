import type { Metadata } from 'next';
import Link from 'next/link';
import { PasswordCheck } from '../../../components/PasswordCheck';

export const metadata: Metadata = {
  title: 'Password check — Lab — Zhanzak Muhammed',
};

export default function PasswordPage() {
  return (
    <div className="container page-wrap">
      <Link className="back-link" href="/lab">
        <span aria-hidden="true">← </span>Back to Lab
      </Link>
      <h1 className="block-title page-title">Password check</h1>
      <PasswordCheck />
    </div>
  );
}
