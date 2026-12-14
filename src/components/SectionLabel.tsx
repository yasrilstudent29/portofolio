import React from 'react';
import './SectionLabel.css';

interface SectionLabelProps {
  number: string;
  label: string;
}

export const SectionLabel: React.FC<SectionLabelProps> = ({ number, label }) => (
  <div className="section-label">
    <span className="section-label__index">{number}</span>
    <span className="section-label__line" aria-hidden="true" />
    <span className="section-label__text">{label}</span>
  </div>
);
