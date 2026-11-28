'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react';
import gsap from 'gsap';
import { ProjectCard } from './ProjectCard';
import { projects, stacks, type Stack } from '../lib/content';

const FILTERS: { label: string; value: Stack | null }[] = [
  { label: 'All', value: null },
  ...stacks.map((stack) => ({ label: stack, value: stack })),
];

const MOTION_OK = '(prefers-reduced-motion: no-preference)';
const DURATION = 0.4;

// "active" marks the selected chip. "shown" is the filter of the cards on screen:
// it stays behind "active" while the old cards animate out.
export function WorkGrid({
  active,
  shown = active,
  listRef,
}: {
  active: Stack | null;
  shown?: Stack | null;
  listRef?: Ref<HTMLDivElement>;
}) {
  const visible = shown ? projects.filter((p) => p.stack.includes(shown)) : projects;

  return (
    <>
      <nav className="chips" aria-label="Filter projects by stack">
        {FILTERS.map(({ label, value }) => (
          <Link
            className={value === active ? 'btn btn-primary chip' : 'btn chip'}
            href={value ? `/work?stack=${value.toLowerCase()}` : '/work'}
            aria-current={value === active ? 'true' : undefined}
            replace
            scroll={false}
            key={label}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div ref={listRef}>
        {/* The key gives every filter fresh nodes, so no old animation styles carry over. */}
        {visible.length ? (
          <div className="grid" key={shown ?? 'all'}>
            {visible.map((p) => (
              <div className="work-item" key={p.slug}>
                <ProjectCard project={p} />
              </div>
            ))}
          </div>
        ) : (
          <div key={`empty-${shown}`}>
            <p className="work-item">No projects with this filter yet.</p>
          </div>
        )}
      </div>
    </>
  );
}

const itemsIn = (root: HTMLElement | null) => Array.from(root?.querySelectorAll<HTMLElement>('.work-item') ?? []);

// Reads the filter from the URL (?stack=ai). An unknown value shows all projects.
export function WorkList() {
  const query = useSearchParams().get('stack')?.toLowerCase();
  const active = stacks.find((stack) => stack.toLowerCase() === query) ?? null;

  const [shown, setShown] = useState(active);
  const listRef = useRef<HTMLDivElement>(null);
  const previousShown = useRef(shown);

  // Out: fade the old cards away, then swap the list.
  useEffect(() => {
    const items = itemsIn(listRef.current);
    const mm = gsap.matchMedia();

    mm.add({ motion: MOTION_OK, reduced: '(prefers-reduced-motion: reduce)' }, (context) => {
      const motion = context.conditions?.motion;

      if (active === shown) {
        // The user went back to the current filter before the cards were gone: bring them back.
        const faded = items.filter((el) => el.style.opacity !== '');
        if (motion && faded.length) {
          gsap.to(faded, {
            opacity: 1,
            y: 0,
            duration: DURATION,
            ease: 'power2.out',
            overwrite: true,
            clearProps: 'opacity,transform,willChange',
          });
        }
        return;
      }

      if (!motion || !items.length) {
        setShown(active);
        return;
      }

      gsap.set(items, { willChange: 'transform, opacity' });
      gsap.to(items, {
        opacity: 0,
        y: -12,
        duration: DURATION,
        stagger: 0.05,
        ease: 'power2.in',
        overwrite: true,
        onComplete: () => setShown(active),
      });
    });

    // kill() without a revert: a new click continues from the current position, with no flash.
    return () => mm.kill();
  }, [active, shown]);

  // In: runs before paint, so the new cards never flash at full opacity. Skipped on first load.
  useLayoutEffect(() => {
    if (previousShown.current === shown) return;
    previousShown.current = shown;

    const items = itemsIn(listRef.current);
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      gsap.set(items, { willChange: 'transform, opacity' });
      gsap.fromTo(
        items,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: DURATION,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'opacity,transform,willChange',
        },
      );
    });

    return () => mm.kill();
  }, [shown]);

  return <WorkGrid active={active} shown={shown} listRef={listRef} />;
}
