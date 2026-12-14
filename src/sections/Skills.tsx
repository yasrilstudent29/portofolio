import React, { useRef } from 'react';
import { portfolioData } from '../data/portfolio';
import { SectionLabel } from '../components/SectionLabel';
import { useSectionReveal } from '../hooks/useSectionReveal';
import './Skills.css';

export const Skills: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionReveal(sectionRef);

  const { skills } = portfolioData;

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="section skills"
      aria-labelledby="skills-heading"
    >
      <div className="container">
        <header className="section-header section-header--split" data-reveal>
          <div>
            <SectionLabel
              number={skills.sectionNumber}
              label={skills.sectionLabel}
            />
            <h2 id="skills-heading" className="section-title">
              {skills.heading}
            </h2>
          </div>
          <p className="section-intro">{skills.intro}</p>
        </header>

        <div className="skills__grid">
          {skills.categories.map((category, idx) => (
            <article key={category.id} className="skills__group" data-reveal>
              <div className="skills__group-head">
                <span className="skills__group-index">0{idx + 1}</span>
                <h3 className="skills__group-title">{category.title}</h3>
                <p className="skills__group-subtitle">{category.subtitle}</p>
              </div>

              <ul className="skills__items">
                {category.items.map((item) => (
                  <li key={item} className="skills__item">
                    <span className="skills__marker" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
