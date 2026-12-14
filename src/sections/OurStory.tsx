import React from 'react';
import { DriveImage } from '@/components/DriveImage';
import {
  MaskImageReveal,
  RevealItem,
  SectionReveal,
} from '@/components/MotionPrimitives';
import { SectionHeading } from '@/components/SectionHeading';
import { DRIVE_IMAGES } from '@/data/driveImages';
import { BRAND } from '@/data/siteConfig';

/**
 * SECTION 02: THE STORY BEHIND THE ART
 * Atelier editorial split: sticky matted peacock study on the left,
 * Sentient 300 head, slate drop cap, pull quote, and Chitrasutra verse on the right.
 */
export const OurStory: React.FC = () => {
  return (
    <section
      id="our-story"
      aria-labelledby="our-story-heading"
      className="ck-section bg-paper border-b border-rule"
    >
      <div className="ck-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Matted Studio Print */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <figure className="ck-mat">
              <MaskImageReveal className="border border-card-edge bg-paper-2">
                <DriveImage
                  driveId={DRIVE_IMAGES.ourStory.id}
                  alt={DRIVE_IMAGES.ourStory.alt}
                  aspectClass="aspect-[3/4]"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
              </MaskImageReveal>
              {/* TODO(client): Confirm exact artwork title for peacock2.jpeg */}
              <figcaption className="mt-3 flex items-baseline justify-between gap-4 ck-pencil">
                <span>Plate 02, Peacock filigree study</span>
              </figcaption>
            </figure>
          </div>

          {/* Right Column: Editorial Narrative */}
          <div className="lg:col-span-7 space-y-6">
            <SectionReveal>
              <div id="our-story-heading">
                <SectionHeading
                  roomNumber="02"
                  title="Some stories are written. Others are painted."
                />
              </div>
            </SectionReveal>

            <SectionReveal stagger className="max-w-2xl">
              <RevealItem>
                <p className="ck-body-lead ck-dropcap">
                  Behind every handmade piece is a person, a process, and a tradition.
                  Chitrakatha brings these stories closer.
                </p>
              </RevealItem>
            </SectionReveal>

            {/* Statement Pull Quote */}
            <blockquote className="border-l border-ink pl-6 md:pl-8 py-1 space-y-2">
              <p className="ck-quote-editorial text-ink">
                “Every art has a story. Every story has a soul.”
              </p>
              <footer className="ck-meta">
                {BRAND.name}, Chitra &amp; Kathaa
              </footer>
            </blockquote>

            {/* Classical Sanskrit Shloka */}
            <SectionReveal>
              <div className="ck-stock p-6 md:p-8 space-y-2">
                <div className="space-y-1.5">
                  {BRAND.sanskritVerse.devanagari.map((line) => (
                    <p key={line} className="ck-sanskrit text-ink">
                      {line}
                    </p>
                  ))}
                </div>
                <p className="ck-pencil pt-2">
                  {BRAND.sanskritVerse.attribution}
                </p>
              </div>
            </SectionReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
