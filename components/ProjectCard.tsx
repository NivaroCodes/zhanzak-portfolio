import Link from 'next/link';
import { ProjectIcon } from './ProjectIcon';
import { TiltCard } from './TiltCard';
import type { Project } from '../lib/content';

// "reveal" adds the scroll animation. Do not use it in filtered lists, where cards move around.
export function ProjectCard({
  project,
  reveal = false,
  headingLevel: Heading = 'h2',
}: {
  project: Project;
  reveal?: boolean;
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <div className="project-card">
      <TiltCard className="card">
        <div className="card-body" data-reveal={reveal ? true : undefined}>
          <ProjectIcon slug={project.slug} />
          <span className="tag">{project.tag}</span>
          <Heading className="card-title">{project.title}</Heading>
          <p>{project.summary}</p>
          <ul className="tag-list" aria-label="Stack">
            {project.stack.map((item) => (
              <li className="tag" key={item}>
                {item}
              </li>
            ))}
          </ul>
          {/* CSS stretches this link over the card, so the whole card is clickable. */}
          <Link className="card-cta" href={`/work/${project.slug}`}>
            View project<span className="sr-only">: {project.title}</span> <span aria-hidden="true">→</span>
          </Link>
        </div>
      </TiltCard>
    </div>
  );
}
