import React from 'react';
import { motion } from 'motion/react';
import { DriveImage } from '@/components/DriveImage';
import { DRIVE_IMAGES } from '@/data/driveImages';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { fadeUpVariants, heroStaggerVariants } from '@/lib/motion';
import { scrollToTarget } from '@/lib/navigation';

/**
 * SECTION 01: HERO
 * Outermost `#home` wrapper aligns directly beneath the sticky header (`scrollY = 0`),
 * with Sentient 300 display head on the left and Hanuman ink study on the right.
 */
export const Hero: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const handleCtaClick = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    scrollToTarget(id);
  };

  return (
    <section
      id="home"
      aria-label="Enter the World of Chitrakatha"
      className="relative flex items-center py-8 sm:py-10 md:py-14 border-b border-rule"
      style={{ minHeight: 'min(calc(100svh - var(--header-h, 84px)), 52rem)' }}
    >
      <div className="ck-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Display Head, One Lead Sentence, Two Atelier Controls */}
          <motion.div
            variants={prefersReducedMotion ? undefined : heroStaggerVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            animate="visible"
            className="lg:col-span-6 space-y-6"
          >
            <motion.h1
              variants={prefersReducedMotion ? undefined : fadeUpVariants}
              className="ck-heading-hero text-ink"
            >
              Every artwork carries a story.
            </motion.h1>

            <motion.p
              variants={prefersReducedMotion ? undefined : fadeUpVariants}
              className="ck-body-lead text-ink-2 max-w-lg"
            >
              Journey through India’s living art traditions, the hands behind them, and the stories within every stroke.
            </motion.p>

            <motion.div
              variants={prefersReducedMotion ? undefined : fadeUpVariants}
              className="flex flex-wrap items-center gap-6 pt-2"
            >
              <a
                href="#our-story"
                onClick={(e) => handleCtaClick(e, 'our-story')}
                className="ck-btn whitespace-nowrap"
              >
                Explore the stories
              </a>

              <a
                href="#gallery"
                onClick={(e) => handleCtaClick(e, 'gallery')}
                className="ck-link-slate text-sm font-medium whitespace-nowrap"
              >
                Browse the gallery
              </a>
            </motion.div>
          </motion.div>

          {/* Right Column: Matted Exhibition Print on Cotton Stock */}
          <motion.div
            variants={prefersReducedMotion ? undefined : fadeUpVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            animate="visible"
            className="lg:col-span-6"
          >
            <figure className="ck-mat">
              <DriveImage
                driveId={DRIVE_IMAGES.hero.id}
                alt={DRIVE_IMAGES.hero.alt}
                aspectClass="aspect-[4/3]"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority="hero"
                className="border border-card-edge"
              />
              {/* TODO(client): Confirm exact artwork title for hanuman.jpeg */}
              <figcaption className="mt-3 flex items-baseline justify-between gap-4 ck-pencil">
                <span>Plate 01, Panchamukhi Hanuman ink study on handmade paper</span>
                <span>Chitrakatha archive</span>
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
