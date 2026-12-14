import React from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { ProjectItem } from '../data/portfolio';
import './ProjectCard.css';

interface ProjectCardProps {
  project: ProjectItem;
  reversed?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  reversed = false,
}) => {
  const hasLive = Boolean(project.liveUrl && project.liveUrl.trim().length > 0);
  const hasSource = Boolean(project.sourceUrl && project.sourceUrl.trim().length > 0);

  return (
    <article
      className={`project-row ${reversed ? 'project-row--reversed' : ''}`}
      data-reveal
    >
      <div className="project-row__media">
        <img
          src={project.image}
          alt={project.imageAlt}
          className="project-row__image"
          loading="lazy"
        />
        <div className="project-row__media-overlay" aria-hidden="true" />
      </div>

      <div className="project-row__content">
        <div className="project-row__meta-top">
          <span className="project-row__index">{project.index}</span>
          <span className="project-row__category">{project.category}</span>
          {project.isPlaceholder && (
            <span className="placeholder-tag">Editable Sample</span>
          )}
          <span className="project-row__year">{project.year}</span>
        </div>

        <h3 className="project-row__title">{project.title}</h3>
        <p className="project-row__desc">{project.description}</p>

        <ul className="project-row__stack" aria-label="Technology stack">
          {project.stack.map((tech) => (
            <li key={tech} className="project-row__tech">
              {tech}
            </li>
          ))}
        </ul>

        <div className="project-row__actions">
          {hasLive && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link"
            >
              <span>Live Demo</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}

          {hasSource && (
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link"
            >
              <span>Source Code</span>
              <Code2 size={15} aria-hidden="true" />
            </a>
          )}

          {!hasLive && !hasSource && (
            <span className="project-row__unlinked">
              Add liveUrl &amp; sourceUrl in src/data/portfolio.ts
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
