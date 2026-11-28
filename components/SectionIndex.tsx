'use client';

import { useEffect, useState } from 'react';

// The section that crosses this line (30% from the top of the screen) is the current one.
const LINE = 0.3;
// A 1%-high observer area, which acts as that line.
const ROOT_MARGIN = '-30% 0px -69% 0px';

// The side index of a project page. CSS shows it on screens 1024px and wider.
export function SectionIndex({ sections }: { sections: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(sections[0]?.id);
  // A string keeps the effect from restarting when the parent passes an equal new array.
  const ids = sections.map((s) => s.id).join(',');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const order = ids.split(',');
    // Runs each time a section reaches or leaves the line. The current section is the last one
    // that starts above the bottom of the observer area. At the top of the page, it is the first one.
    const observer = new IntersectionObserver(
      () => {
        const bottom = window.innerHeight * (LINE + 0.01);
        const above = order.filter((id) => {
          const el = document.getElementById(id);
          return el !== null && el.getBoundingClientRect().top < bottom;
        });
        setCurrent(above.at(-1) ?? order[0]);
      },
      { rootMargin: ROOT_MARGIN },
    );

    order.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [ids]);

  return (
    <nav className="side-index" aria-label="On this page">
      <ul>
        {sections.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === current ? 'location' : undefined}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
