import React from 'react';
import { ArtworkGallery } from '@/components/ArtworkGallery';
import { SectionReveal } from '@/components/MotionPrimitives';
import { SectionHeading } from '@/components/SectionHeading';
import type { Artwork } from '@/data/types';

interface StoriesOnCanvasProps {
  onEnquireArtwork?: (artwork: Artwork) => void;
}

/**
 * SECTION 04: STORIES ON CANVAS
 * Interactive Picture Rail gallery showcasing tabletop works and custom wall paintings.
 */
export const StoriesOnCanvas: React.FC<StoriesOnCanvasProps> = ({ onEnquireArtwork }) => {
  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="ck-section bg-paper border-b border-rule"
    >
      <div className="space-y-10 md:space-y-12">
        <div className="ck-container">
          <SectionReveal>
            <div id="gallery-heading">
              <SectionHeading
                roomNumber="04"
                title="Discover the art. Feel the story."
                subtitle="Browse tabletop paintings and custom wall works suspended along our interactive exhibition rail. Slide, tap, or lift any framed piece to read its label and enquire."
              />
            </div>
          </SectionReveal>
        </div>

        <ArtworkGallery onEnquireArtwork={onEnquireArtwork} />
      </div>
    </section>
  );
};
