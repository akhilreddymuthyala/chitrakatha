import React, { useEffect, useState } from 'react';
import { ArtworkGallery } from '@/components/ArtworkGallery';
import { SectionReveal } from '@/components/MotionPrimitives';
import { SectionHeading } from '@/components/SectionHeading';
import type { Artwork } from '@/data/types';

interface StoriesOnCanvasProps {
  onEnquireArtwork?: (artwork: Artwork) => void;
}

/**
 * SECTION 04: STORIES ON CANVAS
 * Interactive Picture Rail gallery showcasing studio works and custom wall paintings.
 */
export const StoriesOnCanvas: React.FC<StoriesOnCanvasProps> = ({ onEnquireArtwork }) => {
  const [isTouchPrimary, setIsTouchPrimary] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: none), (pointer: coarse)');
    const update = () => setIsTouchPrimary(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="ck-section bg-paper border-b border-rule"
    >
      <div className="space-y-8 md:space-y-10">
        <div className="ck-container">
          <SectionReveal>
            <div id="gallery-heading">
              <SectionHeading
                roomNumber="04"
                title="Discover the art. Feel the story."
                subtitle={
                  isTouchPrimary
                    ? 'Slide along the rail and tap a frame to view.'
                    : 'Hover a frame, drag the rail, click to view.'
                }
              />
            </div>
          </SectionReveal>
        </div>

        <ArtworkGallery onEnquireArtwork={onEnquireArtwork} />
      </div>
    </section>
  );
};
