import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { DriveImage } from '@/components/DriveImage';
import { HeritageDivider } from '@/components/HeritageDivider';
import { InquiryForm } from '@/components/InquiryForm';
import { RevealItem, SectionReveal } from '@/components/MotionPrimitives';
import type { Artwork } from '@/data/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EDITORIAL_EASE, MOTION_TIMING } from '@/lib/motion';

interface ArtworkDetailProps {
  artwork: Artwork;
}

/**
 * Atelier museum-catalogue artwork detail view (no prices, no artist attribution).
 */
export const ArtworkDetail: React.FC<ArtworkDetailProps> = ({ artwork }) => {
  const prefersReducedMotion = useReducedMotion();

  const galleryFrames = [
    {
      driveId: artwork.primaryImage.driveId,
      alt: artwork.primaryImage.alt,
      caption: 'Primary exhibition plate',
    },
    ...artwork.processImages,
  ].filter((frame) => Boolean(frame.driveId));

  const [activeIndex, setActiveIndex] = useState(0);
  const currentFrame = galleryFrames[activeIndex] ?? galleryFrames[0];

  const defaultInquiryType =
    artwork.category === 'wall-painting' ? 'Wall painting' : 'Tabletop painting';
  const defaultSize =
    artwork.category === 'tabletop' && artwork.size ? artwork.size : undefined;

  return (
    <article className="ck-container pt-10 md:pt-14 pb-24 space-y-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/#gallery"
          className="ck-link-slate text-sm"
        >
          <ArrowLeft size={14} strokeWidth={1.5} /> Back to Stories on Canvas
        </Link>

        <span className="text-xs px-3 py-1 border border-card-edge bg-card text-ink rounded-pill">
          {artwork.categoryLabel}
        </span>
      </div>

      {/* Main Exhibition Two-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Matted Primary & Process Photography */}
        <div className="lg:col-span-7 space-y-5">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, clipPath: 'inset(6% 0% 0% 0%)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: MOTION_TIMING.section, ease: EDITORIAL_EASE }}
            className="ck-mat border border-card-edge"
          >
            {currentFrame && (
              <DriveImage
                driveId={currentFrame.driveId}
                alt={currentFrame.alt}
                aspectClass="aspect-[4/3]"
                sizes="(max-width: 1024px) 100vw, 56vw"
                className="border border-card-edge"
              />
            )}
            {currentFrame && (
              <p className="mt-3 ck-pencil">
                {currentFrame.caption}
              </p>
            )}
          </motion.div>

          {/* Process & Detail Thumbnails */}
          {galleryFrames.length > 1 && (
            <div className="space-y-2 pt-2">
              <span className="ck-meta block">Exhibition and detail plates</span>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {galleryFrames.map((frame, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={`${frame.caption}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`border overflow-hidden text-left transition-opacity cursor-pointer ${
                        active
                          ? 'border-ink ring-1 ring-ink'
                          : 'border-card-edge opacity-80 hover:opacity-100'
                      }`}
                    >
                      <DriveImage
                        driveId={frame.driveId}
                        alt={frame.alt}
                        width={480}
                        aspectClass="aspect-[4/3]"
                        sizes="180px"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Story, Metadata & Inquiry */}
        <div className="lg:col-span-5 space-y-7">
          <SectionReveal stagger className="space-y-4">
            <RevealItem>
              <div className="flex flex-wrap items-center gap-3 ck-pencil">
                <Link
                  to={`/art-forms/${artwork.artFormSlug}`}
                  className="ck-link-slate text-xs"
                >
                  {artwork.artFormLabel}
                </Link>
                <span>{artwork.classification}</span>
              </div>
            </RevealItem>

            <RevealItem>
              <h1 className="ck-heading-artwork text-ink">{artwork.title}</h1>
            </RevealItem>

            {artwork.region && (
              <RevealItem>
                <p className="text-xs text-muted">{artwork.region}</p>
              </RevealItem>
            )}
          </SectionReveal>

          <HeritageDivider variant="hairline" />

          {/* Complete Backstory & Cultural Context */}
          <div className="space-y-3">
            <h2 className="ck-meta text-ink">The story within the work</h2>
            <p className="ck-body">{artwork.backstory}</p>
            <p className="ck-body text-sm">{artwork.culturalBackground}</p>
          </div>

          {/* Museum Plaque Specifications */}
          <dl className="ck-ruled grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 text-sm">
            <div className="border-t-0">
              <dt className="ck-pencil">Medium</dt>
              <dd className="text-ink mt-1">{artwork.medium}</dd>
            </div>
            <div className="border-t-0">
              <dt className="ck-pencil">Size / Dimensions</dt>
              <dd className="text-ink mt-1">{artwork.size || artwork.dimensions}</dd>
            </div>
            <div className="sm:col-span-2 pt-3">
              <dt className="ck-pencil">Materials and techniques</dt>
              <dd className="text-ink-2 mt-1">
                {artwork.materialsAndTechniques.join(', ')}
              </dd>
            </div>
            <div className="sm:col-span-2 pt-3">
              <dt className="ck-pencil">Presentation</dt>
              <dd className="text-ink-2 mt-1">{artwork.framingInfo}</dd>
            </div>
          </dl>

          {/* Artwork Inquiry Form with Prefilled WhatsApp */}
          <InquiryForm
            artworkTitle={artwork.title}
            artFormTitle={artwork.artFormLabel}
            preselectedArtForm={artwork.artFormLabel}
            preselectedType={defaultInquiryType}
            preselectedSize={defaultSize}
            compact
          />
        </div>
      </div>
    </article>
  );
};
