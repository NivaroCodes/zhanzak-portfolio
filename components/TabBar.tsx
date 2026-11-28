'use client';

import { usePathname } from 'next/navigation';
import { TransitionLink as Link } from './PageTransition';
import { tabItems } from '../lib/content';
import { isActive } from '../lib/nav';

// The mobile navigation. CSS shows it on small screens only.
export function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="tab-bar" aria-label="Mobile">
      <ul>
        {tabItems.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={isActive(pathname, item.href) ? 'page' : undefined}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
