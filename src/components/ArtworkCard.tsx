import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { DriveImage } from '@/components/DriveImage';
import type { Artwork } from '@/data/types';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EDITORIAL_EASE, MOTION_TIMING } from '@/lib/motion';

interface ArtworkCardProps {
  artwork: Artwork;
  offsetTop?: boolean;
}

const ASPECT_MAP: Record<Artwork['primaryImage']['aspectRatio'], string> = {
  portrait: 'aspect-[3/4]',
  landscape: 'aspect-[4/3]',
  square: 'aspect-square',
};

/**
 * Atelier matted artwork card for Stories on Canvas (no prices, no artist attribution).
 */
export const ArtworkCard: React.FC<ArtworkCardProps> = ({ artwork, offsetTop = false }) => {
  const prefersReducedMotion = useReducedMotion();
  const aspectClass = ASPECT_MAP[artwork.primaryImage.aspectRatio];

  return (
    <motion.article
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 10 }}
      transition={{ duration: MOTION_TIMING.hover, ease: EDITORIAL_EASE }}
      className={`group flex flex-col ${offsetTop ? 'lg:mt-10' : ''}`}
    >
      <Link
        to={`/artworks/${artwork.slug}`}
        className="relative block overflow-hidden ck-mat border border-card-edge"
      >
        <DriveImage
          driveId={artwork.primaryImage.driveId}
          alt={artwork.primaryImage.alt}
          aspectClass={aspectClass}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="border border-card-edge"
          imgClassName="ck-image-zoom"
        />
      </Link>

      {/* Museum-label Plaque Metadata */}
      <div className="pt-4 space-y-2 ck-artwork-meta-shift">
        <div className="flex items-center justify-between gap-2 ck-pencil">
          <span className="uppercase tracking-[0.08em]">{artwork.artFormLabel}</span>
          <span>{artwork.categoryLabel}</span>
        </div>

        <h3 className="font-display text-2xl font-normal leading-snug text-ink">
          <Link
            to={`/artworks/${artwork.slug}`}
            className="hover:text-accent transition-colors inline-flex items-baseline gap-1.5"
          >
            <span>{artwork.title}</span>
          </Link>
        </h3>

        <p className="ck-body text-sm line-clamp-2">
          {artwork.shortStory}
        </p>

        <div className="pt-3 flex items-center justify-between gap-3 border-t border-rule">
          <span className="ck-pencil">
            {artwork.size || artwork.dimensions}
          </span>

          <Link
            to={`/artworks/${artwork.slug}`}
            className="ck-link-slate text-sm whitespace-nowrap"
          >
            Read story
            <ArrowUpRight size={14} strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
};
