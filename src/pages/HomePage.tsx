import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { PageTransition } from '@/components/PageTransition';
import type { InquiryTypeOption } from '@/components/InquiryForm';
import { Hero } from '@/sections/Hero';
import { OurStory } from '@/sections/OurStory';
import { ExploreArtForms } from '@/sections/ExploreArtForms';
import { StoriesOnCanvas } from '@/sections/StoriesOnCanvas';
import { BehindCreation } from '@/sections/BehindCreation';
import { CreateYourStory } from '@/sections/CreateYourStory';
import { Contact } from '@/sections/Contact';
import { DRIVE_IMAGES, driveImg } from '@/data/driveImages';
import { BRAND } from '@/data/siteConfig';
import { CATEGORY_LABELS, type Artwork } from '@/data/types';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import {
  consumeClosingRailHistory,
  scrollToTarget,
  watchHashAlignmentUntilUserInput,
} from '@/lib/navigation';

export const HomePage: React.FC = () => {
  const location = useLocation();
  const [commissionArtForm, setCommissionArtForm] = useState<string>('Not sure yet');
  const [inquiryType, setInquiryType] = useState<InquiryTypeOption>(
    CATEGORY_LABELS.studio.optionLabel
  );
  const [inquirySize, setInquirySize] = useState<string>('');
  const [inquiryArtworkTitle, setInquiryArtworkTitle] = useState<string | undefined>(undefined);
  const [inquiryContextChip, setInquiryContextChip] = useState<string | undefined>(undefined);

  useDocumentHead({
    title: `${BRAND.name} — Where Traditions Speak and Stories Live`,
    description:
      'CHITRAKATHA is an immersive digital cultural exhibition of Indian art forms, artisan craftsmanship, and visual storytelling across Kalamkari, Lippan Kaam, Dot Mandala, Canvas, Pastel, Wall Paintings, and DIY Acrylics.',
    canonicalPath: '/',
    ogType: 'website',
    ogImage: driveImg(DRIVE_IMAGES.hero.id, 1200),
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: BRAND.name,
          description: BRAND.philosophy,
        },
        {
          '@type': 'WebSite',
          name: BRAND.name,
          description: BRAND.tagline,
        },
        {
          '@type': 'ExhibitionEvent',
          name: 'CHITRAKATHA — An Immersive Digital Exhibition of Indian Art, Culture & Stories',
          description: BRAND.philosophy,
          eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
        },
      ],
    },
  });

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    let cancelled = false;
    let rafId = 0;
    let cleanupWatch: (() => void) | null = null;
    const initialHash = window.location.hash.replace(/^#/, '');

    if (initialHash) {
      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        scrollToTarget(initialHash, { updateHistory: false, instant: true });
        cleanupWatch = watchHashAlignmentUntilUserInput(initialHash);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    const onPopOrHash = () => {
      if (consumeClosingRailHistory()) {
        return;
      }
      cleanupWatch?.();
      cleanupWatch = null;
      const hashId = window.location.hash.replace(/^#/, '') || 'home';
      scrollToTarget(hashId, { updateHistory: false, instant: false });
    };

    window.addEventListener('popstate', onPopOrHash);
    window.addEventListener('hashchange', onPopOrHash);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      cleanupWatch?.();
      window.removeEventListener('popstate', onPopOrHash);
      window.removeEventListener('hashchange', onPopOrHash);
    };
  }, [location.pathname]);

  const handleEnquireArtwork = (artwork: Artwork) => {
    setCommissionArtForm(artwork.artFormLabel);
    setInquiryType(CATEGORY_LABELS[artwork.category].optionLabel);
    if (artwork.size && ['A5', 'A4', 'A3', 'A2', 'A1'].includes(artwork.size)) {
      setInquirySize(artwork.size);
    }
    setInquiryArtworkTitle(artwork.title);
    setInquiryContextChip(`Enquiring about: ${artwork.title}`);
  };

  return (
    <Layout overHero>
      <PageTransition>
        {/* SECTION 01 — HERO ("Enter the World of Chitrakatha") */}
        <Hero />

        {/* SECTION 02 — THE STORY BEHIND THE ART ("Why Chitrakatha Exists") */}
        <OurStory />

        {/* SECTION 03 — EXPLORE THE ART FORMS ("Seven Expressions. Countless Stories.") */}
        <ExploreArtForms />

        {/* SECTION 04 — STORIES ON CANVAS ("Discover the Art. Feel the Story.") */}
        <StoriesOnCanvas onEnquireArtwork={handleEnquireArtwork} />

        {/* SECTION 05 — BEHIND THE CREATION ("Every Detail Has a Story.") */}
        <BehindCreation />

        {/* SECTION 06 — CREATE YOUR OWN STORY ("Your Memory. Your Space. Your Artwork.") */}
        <CreateYourStory
          selectedArtForm={commissionArtForm}
          selectedSize={inquirySize}
          onSelectStudioSize={(size) => {
            setInquirySize(size);
            setInquiryType(CATEGORY_LABELS.studio.optionLabel);
            setInquiryArtworkTitle(undefined);
            setInquiryContextChip(`Enquiring about: ${CATEGORY_LABELS.studio.optionLabel} (${size})`);
          }}
          onSelectOffering={(prefill) => {
            setInquiryType(prefill.type);
            if (prefill.size) {
              setInquirySize(prefill.size);
              setInquiryContextChip(`Enquiring about: ${prefill.type} (${prefill.size})`);
            } else {
              setInquiryContextChip(`Enquiring about: ${prefill.type}`);
            }
            setInquiryArtworkTitle(undefined);
          }}
          onStartCommission={(artFormTitle) => {
            setCommissionArtForm(artFormTitle);
            setInquiryArtworkTitle(undefined);
            setInquiryContextChip(`Enquiring about: ${artFormTitle}`);
            if (artFormTitle === CATEGORY_LABELS['wall-painting'].plural) {
              setInquiryType(CATEGORY_LABELS['wall-painting'].optionLabel);
            } else {
              setInquiryType('Custom order');
            }
          }}
        />

        {/* SECTION 07 — CONTACT ("Every Story Begins With a Conversation.") */}
        <Contact
          commissionArtForm={commissionArtForm}
          onCommissionArtFormChange={setCommissionArtForm}
          inquiryType={inquiryType}
          onInquiryTypeChange={setInquiryType}
          inquirySize={inquirySize}
          onInquirySizeChange={setInquirySize}
          inquiryArtworkTitle={inquiryArtworkTitle}
          inquiryContextChip={inquiryContextChip}
          onClearInquiryContext={() => {
            setInquiryArtworkTitle(undefined);
            setInquiryContextChip(undefined);
          }}
        />
      </PageTransition>
    </Layout>
  );
};
