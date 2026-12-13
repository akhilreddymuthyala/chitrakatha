import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  driveImg,
  driveImgFallback,
  driveImgSrcSet,
  driveImgUcFallback,
} from '@/data/driveImages';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface DriveImageProps {
  driveId: string;
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  aspectClass?: string;
  priority?: 'hero' | 'lazy';
  className?: string;
  imgClassName?: string;
  style?: React.CSSProperties;
  unavailableLabel?: string;
  fallbackMonogram?: string;
}

/**
 * Reusable Google Drive image loader:
 * - Paper-tone skeleton placeholder while loading
 * - Gentle fade-in (disabled under prefers-reduced-motion)
 * - Responsive srcset/sizes using verified lh3.googleusercontent.com widths
 * - Single fallback retry (drive.google.com/thumbnail -> uc?export=view), then tasteful placeholder
 */
export const DriveImage: React.FC<DriveImageProps> = ({
  driveId,
  alt,
  width = 1600,
  height,
  sizes = '(max-width: 768px) 100vw, 50vw',
  aspectClass = '',
  priority = 'lazy',
  className = '',
  imgClassName = '',
  style,
  unavailableLabel = 'Image unavailable',
  fallbackMonogram,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [prevDriveId, setPrevDriveId] = useState(driveId);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryStep, setRetryStep] = useState<0 | 1 | 2>(0);

  if (prevDriveId !== driveId) {
    setPrevDriveId(driveId);
    setStatus('loading');
    setRetryStep(0);
  }

  const primarySrc = driveImg(driveId, width);
  const src =
    retryStep === 0
      ? primarySrc
      : retryStep === 1
      ? driveImgFallback(driveId, width)
      : driveImgUcFallback(driveId);

  useLayoutEffect(() => {
    const node = imgRef.current;
    if (node && node.complete && node.naturalWidth > 0) {
      queueMicrotask(() => setStatus('loaded'));
    }
  }, [driveId, retryStep]);

  const handleLoad = () => {
    setStatus('loaded');
  };

  const handleError = () => {
    if (retryStep === 0) {
      setRetryStep(1);
    } else if (retryStep === 1) {
      setRetryStep(2);
    } else {
      setStatus('error');
    }
  };

  const isHero = priority === 'hero';

  return (
    <div
      style={style}
      className={`relative overflow-hidden bg-paper-2 ${aspectClass} ${className}`}
    >
      {/* Soft paper-tone skeleton while loading */}
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br from-paper-2 via-paper to-paper-3 ${
            prefersReducedMotion ? '' : 'animate-pulse'
          }`}
        />
      )}

      {status === 'error' ? (
        fallbackMonogram ? (
          <div
            role="img"
            aria-label={alt}
            className="absolute inset-0 flex items-center justify-center bg-paper-2 text-ink font-display text-xl select-none"
          >
            {fallbackMonogram}
          </div>
        ) : (
          <div
            role="img"
            aria-label={alt}
            className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-paper-2 px-4 text-center border border-rule/40"
          >
            <span className="ck-pencil text-ink-2">{unavailableLabel}</span>
            <span className="text-xs text-muted max-w-[22ch] line-clamp-2">{alt}</span>
          </div>
        )
      ) : (
        <img
          ref={imgRef}
          src={src}
          srcSet={retryStep === 0 ? driveImgSrcSet(driveId) : undefined}
          sizes={retryStep === 0 ? sizes : undefined}
          alt={alt}
          width={width}
          height={height}
          loading={isHero ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={isHero ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full object-cover object-center ${
            prefersReducedMotion
              ? 'opacity-100'
              : `transition-opacity duration-500 ease-out ${
                  status === 'loaded' ? 'opacity-100' : 'opacity-0'
                }`
          } ${imgClassName}`}
        />
      )}
    </div>
  );
};
