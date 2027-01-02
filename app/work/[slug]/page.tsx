import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ProjectCover } from '../../../components/ProjectCover';
import { hasProjectIcon, ProjectIcon } from '../../../components/ProjectIcon';
import { SectionIndex } from '../../../components/SectionIndex';
import { projects } from '../../../lib/content';

type Props = { params: Promise<{ slug: string }> };

const findProject = (slug: string) => projects.find((p) => p.slug === slug);

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = findProject((await params).slug);
  return { title: `${project?.title ?? 'Page not found'} — Zhanzak Muhammed` };
}

export default async function ProjectPage({ params }: Props) {
  const project = findProject((await params).slug);
  if (!project) notFound();

  const sections: { id: string; label: string; content: ReactNode }[] = [
    {
      id: 'summary',
      label: 'Summary',
      content: (
        <>
          <p>{project.summary}</p>
          {project.previewImage ? (
            <figure className="detail-preview">
              <Image
                src={project.previewImage}
                alt={`${project.title} application preview`}
                width={1280}
                height={721}
                unoptimized
              />
            </figure>
          ) : null}
        </>
      ),
    },
    { id: 'overview', label: 'Overview', content: <p>{project.problem}</p> },
    {
      id: 'how-it-works',
      label: 'How it works',
      content: Array.isArray(project.approach) ? (
        <ol>
          {project.approach.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : (
        <p>{project.approach}</p>
      ),
    },
    {
      id: 'stack',
      label: 'Stack',
      content: (
        <ul className="tag-list">
          {(project.technologies ?? project.stack).map((item) => (
            <li className="tag" key={item}>
              {item}
            </li>
          ))}
        </ul>
      ),
    },
    { id: 'contribution', label: 'My contribution', content: <p>{project.result}</p> },
  ];

  if (project.links?.length) {
    sections.push({
      id: 'links',
      label: 'Links',
      content: (
        <div className="hero-actions">
          {project.links.map((link) => (
            <a className="btn" href={link.href} target="_blank" rel="noreferrer" key={link.href}>
              {link.label}
            </a>
          ))}
        </div>
      ),
    });
  }

  return (
    <article className="container page-wrap detail">
      <Link className="back-link" href="/work">
        ← All projects
      </Link>
      <header className="detail-head">
        {hasProjectIcon(project.slug) ? (
          <div className="detail-title-row">
            <ProjectIcon slug={project.slug} size={72} />
            <h1 className="detail-title">{project.title}</h1>
          </div>
        ) : (
          <>
            <ProjectCover project={project} className="detail-cover" />
            <h1 className="detail-title">{project.title}</h1>
          </>
        )}
        {project.role && <p>{project.role}</p>}
        {project.note && <p>{project.note}</p>}
        <p className="detail-tagline">
          <span className="tag">{project.tag}</span>
        </p>
      </header>

      <div className="detail-layout">
        <SectionIndex sections={sections.map(({ id, label }) => ({ id, label }))} />
        <div className="detail-body">
          {sections.map(({ id, label, content }) => (
            <section className="detail-section" id={id} aria-labelledby={`${id}-title`} key={id}>
              <h2 className="sub-title" id={`${id}-title`}>
                {label}
              </h2>
              {content}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
