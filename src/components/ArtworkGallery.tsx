import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, MessageCircle, MessageSquare } from 'lucide-react';
import {
  PictureRailGallery,
  type PictureFrameStyle,
  type PictureRailItem,
} from '@/components/ui/picture-rail-gallery';
import { ART_FORMS } from '@/data/artForms';
import { ARTWORKS } from '@/data/artworks';
import { driveImg } from '@/data/driveImages';
import { SITE_CONTACT } from '@/data/siteConfig';
import type { Artwork } from '@/data/types';
import {
  buildInquiryMessage,
  buildWhatsAppUrlFromMessage,
  copyToClipboard,
  openExternalUrl,
} from '@/lib/inquiry';
import { scrollToTarget } from '@/lib/navigation';

type CategoryFilter = 'All' | 'Tabletop Paintings' | 'Wall Paintings';

const CATEGORY_FILTERS: readonly CategoryFilter[] = [
  'All',
  'Tabletop Paintings',
  'Wall Paintings',
];

const CURATED_HANG_STYLE: Record<
  string,
  { frame: PictureFrameStyle; mat: boolean; drop: number }
> = {
  'art-lord-ganesh': { frame: 'black', mat: true, drop: 0.03 },
  'art-sacred-kalyanam': { frame: 'oak', mat: false, drop: 0.1 },
  'art-peacock-arch': { frame: 'oak', mat: true, drop: -0.02 },
  'art-twilight-mountains': { frame: 'white', mat: true, drop: 0.12 },
  'art-lotus-boats': { frame: 'black', mat: false, drop: 0.05 },
  'art-classical-grace': { frame: 'oak', mat: true, drop: 0 },
  'art-still-ripples': { frame: 'black', mat: false, drop: 0.09 },
  'art-crimson-web': { frame: 'white', mat: true, drop: 0.02 },
  'art-courtyard-village-mural': { frame: 'oak', mat: false, drop: 0.11 },
  'art-kolam-pillar-motif': { frame: 'black', mat: true, drop: 0.04 },
  'art-tree-of-life-nandi': { frame: 'oak', mat: true, drop: 0.08 },
};

const ASPECT_RATIO_MAP: Record<Artwork['primaryImage']['aspectRatio'], number> = {
  portrait: 0.75,
  square: 1,
  landscape: 4 / 3,
};

function toPictureRailItem(artwork: Artwork): PictureRailItem {
  const hang = CURATED_HANG_STYLE[artwork.id] ?? { frame: 'black', mat: true, drop: 0 };
  const inquiryType = artwork.category === 'wall-painting' ? 'Wall painting' : 'Tabletop painting';
  const inquiryMessage = buildInquiryMessage({
    inquiryType,
    size: artwork.category === 'wall-painting' ? undefined : artwork.size,
    artworkTitle: artwork.title,
    artForm: artwork.artFormLabel,
  });

  return {
    id: artwork.id,
    title: artwork.title,
    year: artwork.artFormLabel,
    image: driveImg(artwork.primaryImage.driveId, 800),
    driveId: artwork.primaryImage.driveId,
    aspect: ASPECT_RATIO_MAP[artwork.primaryImage.aspectRatio],
    frame: hang.frame,
    mat: hang.mat,
    drop: hang.drop,
    tag:
      artwork.category === 'wall-painting'
        ? 'Wall Painting'
        : artwork.size
        ? `Tabletop · ${artwork.size}`
        : 'Tabletop',
    categoryLabel: artwork.categoryLabel,
    sizeLabel: artwork.size || artwork.dimensions,
    medium: artwork.medium,
    description: artwork.shortStory,
    inquiryMessage,
    whatsappUrl: buildWhatsAppUrlFromMessage(inquiryMessage),
    href: `/artworks/${artwork.slug}`,
    details: [
      artwork.categoryLabel,
      artwork.size || artwork.dimensions,
      artwork.medium,
    ],
  };
}

interface ArtworkGalleryProps {
  onEnquireArtwork?: (artwork: Artwork) => void;
}

/**
 * Interactive exhibition gallery with category and art-form filters
 * paired with the physics-driven Picture Rail hanging wall.
 */
export const ArtworkGallery: React.FC<ArtworkGalleryProps> = ({ onEnquireArtwork }) => {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [artFormFilter, setArtFormFilter] = useState<string>('all');
  const [isTouchPrimary, setIsTouchPrimary] = useState(false);
  const [instagramNotice, setInstagramNotice] = useState<string | null>(null);
  const instagramNoticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (instagramNoticeTimerRef.current) window.clearTimeout(instagramNoticeTimerRef.current);
    };
  }, []);

  const handleInstagramFromModal = async (item: PictureRailItem) => {
    const msg =
      item.inquiryMessage ||
      buildInquiryMessage({
        inquiryType: item.categoryLabel || 'Tabletop Painting',
        size: item.sizeLabel,
        artworkTitle: item.title,
        artForm: item.year,
      });
    const copied = await copyToClipboard(msg);
    if (instagramNoticeTimerRef.current) window.clearTimeout(instagramNoticeTimerRef.current);
    setInstagramNotice(
      copied
        ? 'Message copied. Paste it in the chat and press send.'
        : 'Opening Instagram. Paste your enquiry details in chat.'
    );
    instagramNoticeTimerRef.current = window.setTimeout(() => setInstagramNotice(null), 8000);
    openExternalUrl(SITE_CONTACT.instagramDmUrl, true);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: none), (pointer: coarse)');
    const update = () => setIsTouchPrimary(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const filteredArtworks = useMemo(() => {
    return ARTWORKS.filter((artwork) => {
      const matchesCategory =
        categoryFilter === 'All' ||
        (categoryFilter === 'Tabletop Paintings' && artwork.category === 'tabletop') ||
        (categoryFilter === 'Wall Paintings' && artwork.category === 'wall-painting');
      const matchesForm = artFormFilter === 'all' || artwork.artFormSlug === artFormFilter;
      return matchesCategory && matchesForm;
    });
  }, [categoryFilter, artFormFilter]);

  const railItems = useMemo(
    () => filteredArtworks.map(toPictureRailItem),
    [filteredArtworks]
  );

  const artworkById = useMemo(
    () => new Map(ARTWORKS.map((aw) => [aw.id, aw])),
    []
  );

  const resetFilters = () => {
    setCategoryFilter('All');
    setArtFormFilter('all');
  };

  const handleEnquireFromRail = (item: PictureRailItem, close: () => void) => {
    const artwork = artworkById.get(item.id);
    close();
    if (artwork) {
      onEnquireArtwork?.(artwork);
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        scrollToTarget('contact-inquiry', { replaceHistory: true });
      });
    });
  };

  return (
    <div className="space-y-8">
      {/* Atelier Ruled Filter Bar */}
      <div className="ck-container space-y-5">
        <div className="border-y border-rule py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-5">
          {/* Category Pills: horizontal scroll-snap on mobile, wrap on tablet/desktop */}
          <div
            className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory ck-scroll-fade-x md:flex-wrap md:overflow-visible items-center gap-2 pb-1 md:pb-0"
            role="group"
            aria-label="Filter by category"
          >
            {CATEGORY_FILTERS.map((category) => {
              const active = categoryFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setCategoryFilter(category)}
                  aria-pressed={active}
                  className={`shrink-0 snap-start whitespace-nowrap min-h-[40px] px-4 py-1.5 text-sm rounded-pill border transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'bg-ink text-paper border-ink'
                      : 'bg-paper text-ink-2 border-rule hover:border-ink hover:text-ink'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Art Form Selector */}
          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 w-full md:w-auto">
            <label className="flex flex-col md:flex-row md:items-center gap-1.5 md:gap-2 text-sm text-ink-2 w-full md:w-auto">
              <span className="ck-meta text-xs shrink-0">Art form</span>
              <select
                value={artFormFilter}
                onChange={(e) => setArtFormFilter(e.target.value)}
                className="w-full md:w-auto min-h-[44px] bg-paper border border-rule rounded-pill px-3.5 py-2 text-base md:text-sm text-ink focus:border-accent focus:outline-none"
              >
                <option value="all">All expressions</option>
                {ART_FORMS.map((af) => (
                  <option key={af.slug} value={af.slug}>
                    {af.title}
                  </option>
                ))}
              </select>
            </label>

            {(categoryFilter !== 'All' || artFormFilter !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="ck-link-slate text-sm cursor-pointer self-start md:self-center min-h-[44px]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 ck-pencil">
          <span>
            Showing <strong className="text-ink font-medium num">{filteredArtworks.length}</strong>{' '}
            {filteredArtworks.length === 1 ? 'work' : 'works'} on the hanging rail
          </span>
          <span>
            {isTouchPrimary
              ? 'Swipe along the rail. Tap a frame to view.'
              : 'Hover to light a frame, drag along the rail, or click to lift and inspect the back.'}
          </span>
        </div>
      </div>

      {/* Physics-Based Hanging Picture Rail Wall */}
      {railItems.length === 0 ? (
        <div className="ck-container">
          <div className="ck-stock border border-card-edge p-12 text-center space-y-4">
            <p className="font-display text-2xl text-ink">
              No artworks match this combination of filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="ck-btn ck-btn-sm"
            >
              Show all artworks
            </button>
          </div>
        </div>
      ) : (
        <PictureRailGallery
          items={railItems}
          caption={
            isTouchPrimary
              ? 'Swipe along the rail. Tap a frame to view.'
              : 'Brush along the exhibition rail to illuminate a work, slide frames gently, or lift one off the wall to read its label.'
          }
          autoplay={false}
          labels={{
            front: 'Front view',
            back: 'Gallery label',
            close: 'Return to wall',
            open: isTouchPrimary ? 'Tap to inspect' : 'Lift and inspect',
          }}
          onEnquireItem={handleEnquireFromRail}
          renderDetailAction={(item, close) => (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <button
                  type="button"
                  onClick={() => handleEnquireFromRail(item, close)}
                  className="ck-btn ck-btn-sm whitespace-nowrap"
                >
                  <MessageSquare size={14} strokeWidth={1.5} />
                  Enquire about this artwork
                </button>
                {item.whatsappUrl && (
                  <a
                    href={item.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Enquire on WhatsApp"
                    className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-pill border border-ink text-ink hover:bg-ink hover:text-paper transition-colors"
                  >
                    <MessageCircle size={16} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleInstagramFromModal(item)}
                  aria-label="Message on Instagram"
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-pill border border-ink text-ink hover:bg-ink hover:text-paper transition-colors cursor-pointer"
                >
                  <Instagram size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
                {item.href && (
                  <Link
                    to={item.href}
                    onClick={close}
                    className="ck-link-slate text-sm whitespace-nowrap px-2 py-2"
                  >
                    Read full story
                    <ArrowUpRight size={14} strokeWidth={1.5} />
                  </Link>
                )}
              </div>
              {instagramNotice && (
                <p role="status" aria-live="polite" className="text-xs text-ink bg-paper-2 border-l-2 border-accent px-3 py-1.5">
                  {instagramNotice}
                </p>
              )}
            </div>
          )}
          action={
            <a
              href="#commissions"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('commissions');
              }}
              className="ck-btn ck-btn-sm whitespace-nowrap"
            >
              Commission a bespoke story
              <ArrowUpRight size={14} strokeWidth={1.5} />
            </a>
          }
        />
      )}
    </div>
  );
};
