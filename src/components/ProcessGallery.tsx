import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DriveImage } from '@/components/DriveImage';
import type { CreationStage } from '@/data/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EDITORIAL_EASE, MOTION_TIMING } from '@/lib/motion';

interface ProcessGalleryProps {
  stages: CreationStage[];
}

/**
 * Atelier documentary process gallery:
 * matted spotlight plate on cotton stock beside stage notes,
 * paired with a horizontal stage selector rail.
 */
export const ProcessGallery: React.FC<ProcessGalleryProps> = ({ stages }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const currentStage = stages[activeIndex] ?? stages[0];
  const progressRatio = stages.length > 0 ? (activeIndex + 1) / stages.length : 0;

  const selectStage = (index: number) => {
    const clamped = Math.max(0, Math.min(index, stages.length - 1));
    setActiveIndex(clamped);

    const rail = railRef.current;
    const targetCard = rail?.children[clamped] as HTMLElement | undefined;
    if (rail && targetCard) {
      const targetLeft =
        targetCard.offsetLeft - (rail.clientWidth - targetCard.clientWidth) / 2;
      rail.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  if (!currentStage) return null;

  return (
    <div className="space-y-8" style={{ overflowAnchor: 'none' }}>
      {/* Documentary Spotlight on Cotton Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ck-stock border border-card-edge p-6 md:p-8 text-ink">
        <figure className="lg:col-span-7">
          <div className="relative aspect-[16/10] w-full overflow-hidden border border-card-edge bg-paper-2">
            <motion.div
              key={currentStage.number}
              initial={prefersReducedMotion ? false : { opacity: 0.35, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: MOTION_TIMING.text, ease: EDITORIAL_EASE }}
              className="absolute inset-0 w-full h-full"
            >
              <DriveImage
                driveId={currentStage.image.driveId}
                alt={currentStage.image.alt}
                aspectClass="h-full w-full"
                sizes="(max-width: 1024px) 100vw, 55vw"
              />
            </motion.div>
          </div>
        </figure>

        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4 border-b border-rule pb-3">
            <span className="ck-pencil num">
              Stage {currentStage.number} of 0{stages.length}
            </span>
            <span className="ck-meta text-ink-2">
              {currentStage.artForm}
            </span>
          </div>

          <motion.div
            key={`copy-${currentStage.number}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_TIMING.hover, ease: EDITORIAL_EASE }}
          >
            <h3 className="font-display text-3xl md:text-4xl font-light text-ink leading-tight">
              {currentStage.title}
            </h3>
          </motion.div>

          {/* Controls + Subtle Hairline Progress */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectStage(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous creation stage"
                className="inline-flex items-center justify-center w-11 h-11 rounded-pill border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => selectStage(activeIndex + 1)}
                disabled={activeIndex === stages.length - 1}
                aria-label="Next creation stage"
                className="inline-flex items-center justify-center w-11 h-11 rounded-pill border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronRight size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="h-[2px] w-full bg-rule overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-accent origin-left transition-transform duration-300 ease-out"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Swipeable Image Sequence */}
      <div
        ref={railRef}
        role="region"
        aria-label="Horizontal creation stage sequence"
        className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth ck-scroll-fade-x"
      >
        {stages.map((stage, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={stage.number}
              type="button"
              onClick={() => selectStage(idx)}
              aria-pressed={active}
              className={`group snap-start shrink-0 w-[76vw] sm:w-[44vw] md:w-[30vw] lg:w-[22vw] text-left ck-stock border transition-colors cursor-pointer ${
                active
                  ? 'border-ink ring-1 ring-ink'
                  : 'border-card-edge hover:border-ink/50'
              }`}
            >
              <div className="relative overflow-hidden bg-paper-2 border-b border-card-edge">
                <DriveImage
                  driveId={stage.image.driveId}
                  alt={stage.image.alt}
                  width={800}
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 640px) 76vw, 25vw"
                  imgClassName="ck-image-zoom"
                />
              </div>
              <div className="p-4 space-y-1">
                <div className="flex items-center justify-between ck-pencil">
                  <span className="num">Plate {stage.number}</span>
                  <span>{stage.artForm}</span>
                </div>
                <p className="font-display text-lg font-normal text-ink leading-snug">
                  {stage.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
