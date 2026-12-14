
import React, { useRef } from 'react';
import {
  GraduationCap,
  BriefcaseBusiness,
  MapPin,
} from 'lucide-react';

import { portfolioData } from '../data/portfolio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import './Journey.css';

export const Journey: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useSectionReveal(sectionRef);

  const { journey } = portfolioData;

  const educationItems = journey.items.filter(
    (item) => item.category === 'Education'
  );

  const experienceItems = journey.items.filter(
    (item) => item.category !== 'Education'
  );

  const renderTimeline = (
    items: typeof journey.items,
    type: 'education' | 'experience'
  ) => {
    if (items.length === 0) {
      return (
        <div className="journey__empty">
          No entries available yet.
        </div>
      );
    }

    return (
      <div
        className="journey__scroll-box"
        role="region"
        aria-label={`${type} timeline`}
        tabIndex={0}
      >
        <div className="journey__timeline">

          {items.map((item, index) => (
            <article
              key={item.id}
              className="journey__item"
              tabIndex={0}
            >

              {/* Timeline number */}
              <div className="journey__marker-column">
                <span className="journey__marker">
                  {index + 1}
                </span>
              </div>

              {/* Timeline content */}
              <div className="journey__content">

                {/* Institution, logo, and period */}
                <div className="journey__top">

                  <div className="journey__institution">

                    <div className="journey__logo">
                      {item.logo ? (
                        <img
                          src={item.logo}
                          alt={`${item.institutionOrOrg} logo`}
                          loading="lazy"
                        />
                      ) : (
                        type === 'education' ? (
                          <GraduationCap
                            size={25}
                            strokeWidth={1.7}
                          />
                        ) : (
                          <BriefcaseBusiness
                            size={23}
                            strokeWidth={1.7}
                          />
                        )
                      )}
                    </div>

                    <h3 className="journey__organization">
                      {item.institutionOrOrg}
                    </h3>

                  </div>

                  <span className="journey__period">
                    {item.period}
                  </span>

                </div>

                {/* Position or degree */}
                <h4 className="journey__role">
                  {item.roleOrDegree}
                </h4>

                {/* Location */}
                {item.location && (
                  <p className="journey__location">
                    <MapPin size={13} strokeWidth={1.8} />
                    <span>{item.location}</span>
                  </p>
                )}

                {/* Summary */}
                {item.summary && (
                  <p className="journey__summary">
                    {item.summary}
                  </p>
                )}

                {/* Additional information */}
                {item.highlights.length > 0 && (
                  <ul className="journey__highlights">
                    {item.highlights.map((point, pointIndex) => (
                      <li key={`${item.id}-${pointIndex}`}>
                        {point}
                      </li>
                    ))}
                  </ul>
                )}

              </div>
            </article>
          ))}

        </div>
      </div>
    );
  };

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="section journey"
      aria-label="Education and Experience"
    >
      <div className="container journey__container">

        <div className="journey__grid">

          {/* LEFT COLUMN: EDUCATION */}
          <div className="journey__column">

            <header
              className="journey__column-heading"
              data-reveal
            >
              <h2>Education</h2>
            </header>

            {renderTimeline(educationItems, 'education')}

          </div>

          {/* RIGHT COLUMN: EXPERIENCE */}
          <div className="journey__column">

            <header
              className="journey__column-heading"
              data-reveal
            >
              <h2>Experience</h2>
            </header>

            {renderTimeline(experienceItems, 'experience')}

          </div>

        </div>

      </div>
    </section>
  );
};
