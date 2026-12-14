import React from 'react';
import { ArrowUp } from 'lucide-react';
import { portfolioData } from '../data/portfolio';
import './Footer.css';

export const Footer: React.FC = () => {
  const year = new Date().getFullYear();
  const { identity, contact, footer } = portfolioData;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__identity">
          <div className="footer__brand">
            <span className="footer__monogram">{identity.monogram}</span>
            <span>{identity.firstName}</span>
          </div>
          <p className="footer__meta">
            &copy; {year} {identity.firstName}. {footer.note}
          </p>
        </div>

        <div className="footer__right">
          <ul className="footer__socials" aria-label="Footer social links">
            {contact.socials.slice(0, 3).map((social) => (
              <li key={social.id}>
                <a
                  href={social.href}
                  target={social.id === 'email' ? undefined : '_blank'}
                  rel={social.id === 'email' ? undefined : 'noopener noreferrer'}
                  className="footer__social-link"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="footer__top-btn"
            onClick={scrollToTop}
            aria-label={footer.backToTopLabel}
          >
            <span>{footer.backToTopLabel}</span>
            <ArrowUp size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};
