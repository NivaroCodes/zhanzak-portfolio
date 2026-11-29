'use client';

import { usePathname } from 'next/navigation';
import { MobileMenu } from './MobileMenu';
import { TransitionLink as Link } from './PageTransition';
import { TerminalButton } from './TerminalButton';
import { ThemeToggle } from './ThemeToggle';
import { navItems } from '../lib/content';
import { isActive } from '../lib/nav';

export function Header() {
  const pathname = usePathname();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link className="logo pixel" href="/" aria-label="ZM, home" aria-current={pathname === '/' ? 'page' : undefined}>
          ZM
        </Link>
        <div className="nav-right">
          <nav aria-label="Main">
            <ul className="nav-links">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isActive(pathname, item.href) ? 'page' : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <TerminalButton />
          <ThemeToggle />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
