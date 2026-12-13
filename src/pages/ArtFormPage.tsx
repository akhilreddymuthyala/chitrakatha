import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ArtworkCard } from '@/components/ArtworkCard';
import { DriveImage } from '@/components/DriveImage';
import { HeritageDivider } from '@/components/HeritageDivider';
import { InquiryForm } from '@/components/InquiryForm';
import { Layout } from '@/components/Layout';
import { MaskImageReveal } from '@/components/MotionPrimitives';
import { PageTransition } from '@/components/PageTransition';
import { ART_FORMS } from '@/data/artForms';
import { ARTWORKS } from '@/data/artworks';
import { DRIVE_IMAGES } from '@/data/driveImages';
import { driveImg } from '@/data/driveImages';
import { useDocumentHead } from '@/hooks/useDocumentHead';

export const ArtFormPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const artForm = ART_FORMS.find((item) => item.slug === slug);

  useDocumentHead({
    title: artForm
      ? `${artForm.title} — CHITRAKATHA`
      : 'Art Form Not Found — CHITRAKATHA',
    description: artForm
      ? `${artForm.shortIntro} (${artForm.classification})`
      : 'Requested art form exhibition essay could not be located.',
    canonicalPath: slug ? `/art-forms/${slug}` : '/art-forms',
    ogType: 'article',
    ogImage: artForm
      ? driveImg(artForm.image.driveId, 1200)
      : driveImg(DRIVE_IMAGES.hero.id, 1200),
  });

  if (!artForm) {
    return (
      <Layout>
        <div className="ck-container pt-12 pb-24 space-y-6">
          <h1 className="ck-heading-section text-ink">Art form not found.</h1>
          <Link to="/#art-forms" className="ck-link-slate text-sm">
            <ArrowLeft size={15} strokeWidth={1.5} /> Return to Art Forms
          </Link>
        </div>
      </Layout>
    );
  }

  const featuredArtworks = ARTWORKS.filter((aw) => aw.artFormSlug === artForm.slug);

  return (
    <Layout>
      <PageTransition>
        <article className="ck-container pt-10 md:pt-14 pb-24 space-y-16">
          <Link
            to="/#art-forms"
            className="ck-link-slate text-sm"
          >
            <ArrowLeft size={14} strokeWidth={1.5} /> Back to Explore the Art Forms
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-3 ck-pencil">
                <span className="num">Expression {artForm.number}</span>
                <span>{artForm.classification}</span>
              </div>

              <h1 className="ck-heading-section text-ink">{artForm.title}</h1>

              <p className="ck-body-lead">{artForm.shortIntro}</p>

              <HeritageDivider variant="hairline" />

              <div className="space-y-4">
                <h2 className="ck-meta text-ink">Story and lineage</h2>
                <p className="ck-body">{artForm.detailedStory}</p>
                <p className="ck-body text-sm">{artForm.culturalContext}</p>
                {artForm.region && (
                  <p className="ck-pencil pt-1">
                    Regional reference: {artForm.region}
                  </p>
                )}
              </div>

              <div className="ck-stock border border-card-edge grid grid-cols-1 sm:grid-cols-2 gap-6 p-6">
                <div>
                  <h3 className="ck-meta text-ink mb-2.5">Materials</h3>
                  <ul className="space-y-1.5 text-sm text-ink-2">
                    {artForm.materials.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="ck-meta text-ink mb-2.5">Techniques</h3>
                  <ul className="space-y-1.5 text-sm text-ink-2">
                    {artForm.techniques.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 order-first lg:order-last space-y-8">
              <div className="ck-mat border border-card-edge">
                <MaskImageReveal className="border border-card-edge bg-paper-2">
                  <DriveImage
                    driveId={artForm.image.driveId}
                    alt={artForm.image.alt}
                    aspectClass="aspect-[4/5]"
                    sizes="(max-width: 1024px) 100vw, 48vw"
                  />
                </MaskImageReveal>
              </div>
            </div>
          </div>

          <HeritageDivider variant="floral" label="Featured creations" />

          {/* Featured Works in This Expression */}
          {featuredArtworks.length > 0 && (
            <section className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
                <div>
                  <span className="ck-pencil block">Selected works</span>
                  <h2 className="font-display text-3xl md:text-4xl font-light text-ink mt-1">
                    Creations in {artForm.title}
                  </h2>
                </div>
                <Link
                  to="/#gallery"
                  className="ck-link-slate text-sm"
                >
                  Open full gallery <ArrowUpRight size={14} strokeWidth={1.5} />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredArtworks.map((artwork) => (
                  <ArtworkCard key={artwork.id} artwork={artwork} />
                ))}
              </div>
            </section>
          )}

          {/* Inquiry Section */}
          <div className="max-w-2xl">
            <InquiryForm
              artFormTitle={artForm.title}
              preselectedArtForm={artForm.title}
              preselectedType={artForm.slug === 'wall-paintings' ? 'Wall painting' : 'Custom order'}
              contextChip={`Enquiring about: ${artForm.title}`}
            />
          </div>
        </article>
      </PageTransition>
    </Layout>
  );
};
