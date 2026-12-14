import React, { useRef } from 'react';
import { portfolioData } from '../data/portfolio';
import { SectionLabel } from '../components/SectionLabel';
import { ProjectCard } from '../components/ProjectCard';
import { useSectionReveal } from '../hooks/useSectionReveal';
import './Projects.css';

export const Projects: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionReveal(sectionRef);

  const { projects } = portfolioData;

  return (
    <section
      id="works"
      ref={sectionRef}
      className="section projects"
      aria-labelledby="projects-heading"
    >
      <div className="container">
        <header className="section-header section-header--split" data-reveal>
          <div>
            <SectionLabel
              number={projects.sectionNumber}
              label={projects.sectionLabel}
            />
            <h2 id="projects-heading" className="section-title">
              {projects.heading}
            </h2>
          </div>
          <p className="section-intro">{projects.intro}</p>
        </header>

        {projects.items.length > 0 ? (
          <div className="projects__list">
            {projects.items.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                reversed={index % 2 === 1}
              />
            ))}
          </div>
        ) : (
          <div className="projects__empty" data-reveal>
            <p>No projects listed yet. Add entries in src/data/portfolio.ts.</p>
          </div>
        )}
      </div>
    </section>
  );
};
