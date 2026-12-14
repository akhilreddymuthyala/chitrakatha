import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { DriveImage } from '@/components/DriveImage';
import { SectionReveal } from '@/components/MotionPrimitives';
import { SectionHeading } from '@/components/SectionHeading';
import { ART_FORMS } from '@/data/artForms';
import { ARTWORKS } from '@/data/artworks';
import type { ArtForm } from '@/data/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EDITORIAL_EASE } from '@/lib/motion';

const ART_FORM_SUMMARIES: Record<string, string> = {
  kalamkari: 'Hand-drawn botanical and narrative art in natural pigments.',
  'lippan-kaam': 'Mud-and-mirror relief craft from Kutch that catches daylight.',
  'dot-mandala': 'Meditative concentric patterns built dot by dot.',
  'canvas-painting': 'Original oil and acrylic scenes with rich brushwork.',
  'pastel-drawing': 'Soft dry pastels layered on textured cotton paper.',
  'wall-paintings': 'Hand-painted murals tailored for homes and courtyards.',
  'diy-acrylic': 'Beginner-friendly pre-sketched canvas kits for mindful painting.',
};

const STRIP_STAINS = [
  'var(--stain-1)',
  'var(--stain-2)',
  'var(--stain-3)',
  'var(--stain-4)',
  'var(--color-accent)',
  'var(--stain-1)',
  'var(--stain-3)',
] as const;

/**
 * SECTION 03: EXPLORE THE ART FORMS
 * Atelier signature: cotton sample strips on a rail as real tabs,
 * dropping when chosen to reveal the matted plate and wall label.
 */
export const ExploreArtForms: React.FC = () => {
  const [selectedArtForm, setSelectedArtForm] = useState<ArtForm>(ART_FORMS[0]);
  const prefersReducedMotion = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleSelect = (artForm: ArtForm) => {
    setSelectedArtForm(artForm);
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % ART_FORMS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + ART_FORMS.length) % ART_FORMS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = ART_FORMS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetForm = ART_FORMS[nextIndex];
      setSelectedArtForm(targetForm);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const relatedArtworks = useMemo(
    () => ARTWORKS.filter((aw) => aw.artFormSlug === selectedArtForm.slug),
    [selectedArtForm]
  );

  return (
    <section
      id="art-forms"
      aria-labelledby="art-forms-heading"
      className="ck-section bg-paper-2 border-b border-rule"
    >
      <div className="ck-container space-y-8 md:space-y-10">
        <SectionReveal>
          <div id="art-forms-heading">
            <SectionHeading
              roomNumber="03"
              title="Seven expressions. Countless stories."
              subtitle="Seven expressions, one story."
            />
          </div>
        </SectionReveal>

        {/* ATELIER SAMPLE STRIPS ON A RAIL + SPOTLIGHT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Hanging Sample Strips Rail */}
          <div className="lg:col-span-5 space-y-4">
            <p className="ck-meta text-ink">Choose an expression</p>
            <div className="relative pt-4">
              <div className="h-px w-full bg-ink/40" aria-hidden="true" />
              <div
                role="tablist"
                aria-label="Seven art form sample strips"
                className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-4 pt-0 snap-x snap-mandatory ck-scroll-fade-x"
              >
                {ART_FORMS.map((af, idx) => {
                  const selected = selectedArtForm.id === af.id;
                  const stain = STRIP_STAINS[idx % STRIP_STAINS.length];
                  return (
                    <button
                      key={af.id}
                      ref={(node) => {
                        tabRefs.current[idx] = node;
                      }}
                      id={`artform-tab-${af.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`artform-panel-${af.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => handleSelect(af)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`group snap-start relative flex flex-col items-center justify-between w-12 sm:w-14 shrink-0 pt-3 pb-4 px-1.5 ck-stock border transition-transform duration-200 cursor-pointer ${
                        selected
                          ? 'translate-y-4 border-ink ring-1 ring-ink'
                          : 'translate-y-0 border-card-edge hover:translate-y-1.5'
                      }`}
                      style={{ minHeight: '13.5rem' }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full border border-rule bg-paper mb-2 shrink-0"
                        aria-hidden="true"
                      />
                      <span
                        className="text-xs font-body text-ink-2 whitespace-nowrap select-none"
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                      >
                        {af.number} {af.title}
                      </span>
                      <span
                        className="w-full h-7 mt-3 rounded-b-sm opacity-80 shrink-0"
                        style={{
                          background: `linear-gradient(to bottom, transparent, ${stain})`,
                        }}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Chosen Strip Spotlight */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedArtForm.id}
                id={`artform-panel-${selectedArtForm.id}`}
                role="tabpanel"
                aria-labelledby={`artform-tab-${selectedArtForm.id}`}
                aria-live="polite"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className="ck-stock p-6 md:p-8 space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-5">
                    <DriveImage
                      driveId={selectedArtForm.image.driveId}
                      alt={selectedArtForm.image.alt}
                      aspectClass="aspect-[4/3]"
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="border border-card-edge"
                    />
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    <p className="ck-pencil num">
                      {selectedArtForm.number} · {selectedArtForm.classification}
                    </p>
                    <h3 className="font-display text-3xl md:text-4xl font-light text-ink">
                      {selectedArtForm.title}
                    </h3>
                    {selectedArtForm.region && (
                      <p className="ck-meta text-ink-2">
                        Origin: {selectedArtForm.region}
                      </p>
                    )}
                    <p className="ck-body text-sm">
                      {ART_FORM_SUMMARIES[selectedArtForm.slug] ?? selectedArtForm.shortIntro}
                    </p>
                  </div>
                </div>

                <div className="ck-ruled pt-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="border-t-0 space-y-2">
                    <h4 className="ck-meta text-ink">Materials</h4>
                    <ul className="space-y-1 text-sm text-ink-2">
                      {selectedArtForm.materials.slice(0, 2).map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t-0 space-y-2">
                    <h4 className="ck-meta text-ink">Techniques</h4>
                    <ul className="space-y-1 text-sm text-ink-2">
                      {selectedArtForm.techniques.slice(0, 2).map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="ck-ruled pt-5 space-y-1.5">
                  <span className="ck-meta text-ink block">Works</span>
                  {relatedArtworks.length > 0 ? (
                    <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                      {relatedArtworks.map((aw) => (
                        <Link
                          key={aw.id}
                          to={`/artworks/${aw.slug}`}
                          className="ck-link-slate text-sm w-fit"
                        >
                          {aw.title}
                          <ArrowUpRight size={13} />
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <a href="#gallery" className="ck-link-slate text-sm w-fit">
                      See in gallery
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-5">
                  <Link
                    to={`/art-forms/${selectedArtForm.slug}`}
                    className="ck-btn whitespace-nowrap"
                  >
                    Read more
                  </Link>
                  <a
                    href="#gallery"
                    className="ck-link-slate text-sm whitespace-nowrap"
                  >
                    See in gallery
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
