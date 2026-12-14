import React from 'react';

interface HeritageDividerProps {
  variant?: 'hairline' | 'floral' | 'mandala';
  label?: string;
  className?: string;
}

/**
 * Atelier hairline divider with optional minimal fleuron mark.
 */
export const HeritageDivider: React.FC<HeritageDividerProps> = ({
  variant = 'floral',
  label,
  className = '',
}) => {
  if (variant === 'hairline') {
    return (
      <div className={`w-full py-2 ${className}`} role="separator" aria-hidden={!label}>
        <div className="h-px w-full bg-rule" />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-4 py-4 ${className}`}
      role="separator"
      aria-label={label || 'Exhibition divider'}
    >
      <span className="h-px flex-1 bg-rule" />

      {variant === 'floral' ? (
        <svg
          width="28"
          height="16"
          viewBox="0 0 36 20"
          fill="none"
          aria-hidden="true"
          className="text-muted shrink-0"
        >
          <path
            d="M18 2C19.8 6.2 22.8 8.8 27 10C22.8 11.2 19.8 13.8 18 18C16.2 13.8 13.2 11.2 9 10C13.2 8.8 16.2 6.2 18 2Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="18" cy="10" r="1.4" fill="currentColor" />
        </svg>
      ) : (
        <svg
          width="22"
          height="22"
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="text-muted shrink-0"
        >
          <circle cx="14" cy="14" r="9" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="14" cy="14" r="3.5" stroke="currentColor" strokeWidth="0.9" />
          <circle cx="14" cy="14" r="1.2" fill="currentColor" />
        </svg>
      )}

      {label && (
        <span className="ck-meta text-muted px-1 shrink-0">{label}</span>
      )}

      <span className="h-px flex-1 bg-rule" />
    </div>
  );
};
