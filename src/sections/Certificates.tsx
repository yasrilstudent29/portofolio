import React, { useRef } from 'react';
import { ArrowUpRight, Award } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import { SectionLabel } from '../components/SectionLabel';
import { useSectionReveal } from '../hooks/useSectionReveal';
import './Certificates.css';

export const Certificates: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionReveal(sectionRef);

  const { certificates } = portfolioData;

  return (
    <section
      id="certificates"
      ref={sectionRef}
      className="section certificates"
      aria-labelledby="certificates-heading"
    >
      <div className="container">
        <header className="section-header section-header--split" data-reveal>
          <div>
            <SectionLabel
              number={certificates.sectionNumber}
              label={certificates.sectionLabel}
            />
            <h2 id="certificates-heading" className="section-title">
              {certificates.heading}
            </h2>
          </div>
          <p className="section-intro">{certificates.intro}</p>
        </header>

        {certificates.items.length > 0 ? (
          <div className="certificates__grid">
            {certificates.items.map((item) => (
              <article key={item.id} className="certificate-card" data-reveal>
                {item.image && (
                  <div className="certificate-card__media">
                    <img
                      src={item.image}
                      alt={item.imageAlt ?? `${item.title} certificate`}
                      className="certificate-card__img"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="certificate-card__body">
                  <div className="certificate-card__meta">
                    <span>{item.issuer}</span>
                    <span>{item.date}</span>
                  </div>
                  <h3 className="certificate-card__title">{item.title}</h3>

                  {item.verificationUrl && (
                    <div className="certificate-card__footer">
                      <a
                        href={item.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-link"
                      >
                        <span>Verify Credential</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="certificates__empty" data-reveal>
            <div className="certificates__empty-left">
              <div className="certificates__empty-icon" aria-hidden="true">
                <Award size={20} />
              </div>
              <span className="placeholder-tag">Editable Empty State</span>
              <h3 className="certificates__empty-title">
                {certificates.emptyTitle}
              </h3>
              <p className="certificates__empty-desc">
                {certificates.emptyDescription}
              </p>
            </div>

            <div className="certificates__schema" aria-label="Supported certificate fields">
              <span className="certificates__schema-label">
                Supported Fields in portfolio.ts
              </span>
              <div className="certificates__schema-fields">
                <div className="certificates__schema-item">Title</div>
                <div className="certificates__schema-item">Issuing Organization</div>
                <div className="certificates__schema-item">Issue Date</div>
                <div className="certificates__schema-item">Certificate Image</div>
                <div className="certificates__schema-item">Verification Link</div>
                <div className="certificates__schema-item">Alt Text</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
