import React from 'react';

interface SectionHeadingProps {
  roomNumber?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}

/**
 * Atelier editorial section head:
 * Sentient 300 display title with optional pencilled room index and Hanken Grotesk lead line.
 * No uppercase eyebrows above headings.
 */
export const SectionHeading: React.FC<SectionHeadingProps> = ({
  roomNumber,
  title,
  subtitle,
  align = 'left',
  className = '',
}) => {
  const alignment = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <header className={`flex flex-col gap-4 max-w-4xl ${alignment} ${className}`}>
      <div className="flex items-baseline gap-4 flex-wrap">
        <h2 className="ck-heading-section text-ink">{title}</h2>
        {roomNumber && (
          <span className="ck-pencil num shrink-0">
            Vedika {roomNumber}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="ck-body-lead text-ink-2 max-w-2xl">{subtitle}</p>
      )}
    </header>
  );
};
