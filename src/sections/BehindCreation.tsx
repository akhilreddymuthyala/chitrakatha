import React from 'react';
import { SectionReveal } from '@/components/MotionPrimitives';
import { ProcessGallery } from '@/components/ProcessGallery';
import { SectionHeading } from '@/components/SectionHeading';
import { CREATION_STAGES } from '@/data/stories';

/**
 * SECTION 05: BEHIND THE CREATION
 * Visual documentary celebrating the raw materials, sketching, clay shaping,
 * pointillist repetition, brushwork, and finishing effort behind every piece.
 */
export const BehindCreation: React.FC = () => {
  return (
    <section
      id="creation"
      aria-labelledby="creation-heading"
      className="ck-section bg-paper-2 border-b border-rule"
    >
      <div className="ck-container space-y-8">
        <SectionReveal>
          <div id="creation-heading">
            <SectionHeading
              roomNumber="05"
              title="Every detail has a story."
              subtitle="From first sketch to final stroke."
            />
          </div>
        </SectionReveal>

        <ProcessGallery stages={CREATION_STAGES} />
      </div>
    </section>
  );
};
