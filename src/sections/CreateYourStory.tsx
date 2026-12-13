import React, { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import type { InquiryTypeOption } from '@/components/InquiryForm';
import { RevealItem, SectionReveal } from '@/components/MotionPrimitives';
import { SectionHeading } from '@/components/SectionHeading';
import { ART_FORMS } from '@/data/artForms';
import { scrollToTarget } from '@/lib/navigation';

const TABLETOP_SIZES = [
  { label: 'A5', width: 13, height: 18, note: '148 × 210 mm' },
  { label: 'A4', width: 18, height: 26, note: '210 × 297 mm' },
  { label: 'A3', width: 25, height: 36, note: '297 × 420 mm' },
  { label: 'A2', width: 36, height: 51, note: '420 × 594 mm' },
  { label: 'A1', width: 51, height: 72, note: '594 × 841 mm' },
] as const;

const COMMISSION_STEPS = [
  {
    number: '01',
    title: 'Share your idea',
    description:
      'Tell us about your inspiration, the room or wall it will live in, colour sensibilities, and your preferred art form.',
  },
  {
    number: '02',
    title: 'Shape the story',
    description:
      'Discuss composition sketches, palette studies, and dimensions directly with our studio before any commitment.',
  },
  {
    number: '03',
    title: 'Bring it to life',
    description:
      'Your piece is handcrafted with quiet care, with archival packaging, delivery, or on-site mural completion arranged as agreed.',
  },
] as const;

export interface OfferingPrefill {
  type: InquiryTypeOption;
  size?: string;
}

interface CreateYourStoryProps {
  selectedArtForm?: string;
  selectedSize?: string;
  onStartCommission?: (artFormTitle: string) => void;
  onSelectOffering?: (prefill: OfferingPrefill) => void;
  onSelectTabletopSize?: (size: string) => void;
}

/**
 * SECTION 06: CREATE YOUR OWN STORY
 * "What we create" 3-card offerings strip + ISO A5–A1 size mini-visual,
 * followed by the 3 commission stages and expression launcher.
 */
export const CreateYourStory: React.FC<CreateYourStoryProps> = ({
  selectedArtForm = ART_FORMS[0].title,
  selectedSize = 'A3',
  onStartCommission,
  onSelectOffering,
  onSelectTabletopSize,
}) => {
  const [tabletopSize, setTabletopSize] = useState<string>(
    TABLETOP_SIZES.some((s) => s.label === selectedSize) ? selectedSize : 'A3'
  );
  const [pickedExpression, setPickedExpression] = useState<string>(
    ART_FORMS.some((af) => af.title === selectedArtForm) ? selectedArtForm : ART_FORMS[0].title
  );

  const scrollToInquiry = () => {
    scrollToTarget('contact-inquiry');
  };

  const handleSizePick = (sizeLabel: string, shouldScroll = false) => {
    setTabletopSize(sizeLabel);
    onSelectTabletopSize?.(sizeLabel);
    if (shouldScroll) {
      scrollToInquiry();
    }
  };

  const handleEnquireOffering = (prefill: OfferingPrefill) => {
    onSelectOffering?.(prefill);
    scrollToInquiry();
  };

  const handleProceedToForm = (artFormTitle: string) => {
    setPickedExpression(artFormTitle);
    onStartCommission?.(artFormTitle);
    scrollToInquiry();
  };

  return (
    <section
      id="commissions"
      aria-labelledby="commissions-heading"
      className="ck-section bg-paper border-b border-rule"
    >
      <div className="ck-container space-y-14">
        <SectionReveal>
          <div id="commissions-heading">
            <SectionHeading
              roomNumber="06"
              title="Your memory. Your space. Your artwork."
              subtitle="Commission bespoke creations across all seven expressions, from framed Kalamkari adaptations and Lippan Kaam reliefs to hand-painted wall murals and group DIY experiences."
            />
          </div>
        </SectionReveal>

        {/* What we create — 3-Card Offerings Strip */}
        <SectionReveal>
          <div className="space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3">
              <h3 className="font-display text-2xl md:text-3xl font-normal text-ink">
                What we create
              </h3>
              <span className="ck-pencil whitespace-nowrap">Handmade to order</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-stretch">
              {/* Card 1: Tabletop Paintings + ISO Size Visual */}
              <div className="flex flex-col justify-between gap-3">
                <article className="flex-1 ck-stock border border-card-edge p-6 md:p-7 space-y-5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between border-b border-rule pb-2.5">
                      <h4 className="font-display text-2xl font-normal text-ink">
                        Tabletop Paintings
                      </h4>
                      <span className="ck-pencil num">01</span>
                    </div>
                    <p className="ck-body text-sm">
                      Beautiful handmade art to brighten up your space!
                    </p>
                    <div
                      className="flex flex-wrap gap-2 pt-1"
                      role="group"
                      aria-label="Tabletop painting sizes"
                    >
                      {TABLETOP_SIZES.map((s) => {
                        const active = tabletopSize === s.label;
                        return (
                          <button
                            key={s.label}
                            type="button"
                            onClick={() => handleSizePick(s.label, false)}
                            aria-pressed={active}
                            className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs rounded-pill border transition-colors cursor-pointer num ${
                              active
                                ? 'bg-ink text-paper border-ink'
                                : 'bg-paper text-ink-2 border-rule hover:border-ink hover:text-ink'
                            }`}
                          >
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleEnquireOffering({
                        type: 'Tabletop painting',
                        size: tabletopSize,
                      })
                    }
                    className="ck-btn ck-btn-sm min-h-[44px] w-full whitespace-nowrap"
                  >
                    Enquire
                  </button>
                </article>

                {/* Creative touch: ISO A5–A1 Proportional Size Mini-Visual */}
                <div className="ck-stock border border-card-edge px-4 py-3.5 space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="ck-meta text-xs text-ink">Pick your size</span>
                    <span className="ck-pencil num">
                      {tabletopSize} ·{' '}
                      {TABLETOP_SIZES.find((s) => s.label === tabletopSize)?.note}
                    </span>
                  </div>
                  <div
                    className="flex items-end justify-between gap-1 sm:gap-2 pt-1"
                    role="group"
                    aria-label="Proportional ISO A5 to A1 size guide"
                  >
                    {TABLETOP_SIZES.map((item) => {
                      const active = tabletopSize === item.label;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => handleSizePick(item.label, true)}
                          aria-pressed={active}
                          aria-label={`Select ${item.label} size (${item.note})`}
                          className="group flex flex-col items-center justify-end gap-1.5 min-w-[44px] min-h-[44px] py-1 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          <span
                            aria-hidden="true"
                            className={`block border transition-colors duration-200 ${
                              active
                                ? 'border-ink bg-ink/12'
                                : 'border-rule bg-paper group-hover:border-ink group-hover:bg-ink/5'
                            }`}
                            style={{
                              width: `${item.width}px`,
                              height: `${item.height}px`,
                            }}
                          />
                          <span
                            className={`text-[11px] num transition-colors ${
                              active ? 'text-ink font-medium' : 'text-muted group-hover:text-ink'
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Card 2: Wall Paintings */}
              <article className="ck-stock border border-card-edge p-6 md:p-7 space-y-5 flex flex-col justify-between h-full">
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between border-b border-rule pb-2.5">
                    <h4 className="font-display text-2xl font-normal text-ink">
                      Wall Paintings
                    </h4>
                    <span className="ck-pencil num">02</span>
                  </div>
                  <p className="ck-body text-sm">
                    Custom wall paintings made to match your space and style.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleEnquireOffering({
                      type: 'Wall painting',
                    })
                  }
                  className="ck-btn ck-btn-sm min-h-[44px] w-full whitespace-nowrap"
                >
                  Enquire
                </button>
              </article>

              {/* Card 3: Customised Orders */}
              <article className="ck-stock border border-card-edge p-6 md:p-7 space-y-5 flex flex-col justify-between h-full">
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between border-b border-rule pb-2.5">
                    <h4 className="font-display text-2xl font-normal text-ink">
                      Customised Orders
                    </h4>
                    <span className="ck-pencil num">03</span>
                  </div>
                  <p className="ck-body text-sm">
                    Have something special in mind? We also take customised orders in different sizes and designs.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleEnquireOffering({
                      type: 'Custom order',
                    })
                  }
                  className="ck-btn ck-btn-sm min-h-[44px] w-full whitespace-nowrap"
                >
                  Enquire
                </button>
              </article>
            </div>
          </div>
        </SectionReveal>

        {/* Three Visual Commission Steps as an ordered list on cotton stock */}
        <SectionReveal stagger>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {COMMISSION_STEPS.map((step) => (
              <li key={step.number} className="list-none h-full">
                <RevealItem className="h-full ck-stock p-7 space-y-5 flex flex-col justify-between">
                  <div className="flex items-baseline justify-between border-b border-rule pb-3">
                    <span className="font-display text-3xl font-normal text-ink num">
                      {step.number}
                    </span>
                    <span className="ck-pencil">Commission stage</span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-normal text-ink">
                      {step.title}
                    </h3>
                    <p className="ck-body text-sm">
                      {step.description}
                    </p>
                  </div>
                </RevealItem>
              </li>
            ))}
          </ol>
        </SectionReveal>

        {/* Commission Invitation & Quick Expression Launcher */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-4">
          <div className="lg:col-span-6 space-y-5">
            <h3 className="font-display text-3xl md:text-4xl font-light text-ink leading-tight">
              Shape a piece rooted in your space and story.
            </h3>
            <p className="ck-body">
              Every custom artwork is shaped collaboratively. Dimensions, materials, and timelines
              are confirmed only after reviewing your brief with our studio, never automated or
              fixed blindly.
            </p>
            <blockquote className="border-l border-ink pl-5 py-1 space-y-1.5">
              <p className="font-display text-xl font-light text-ink">
                “Traditions are not just inherited. They are experienced.”
              </p>
              <footer className="ck-meta">
                Across all 7 Chitrakatha expressions
              </footer>
            </blockquote>
          </div>

          <div className="lg:col-span-6 ck-stock-framed p-6 sm:p-8 md:p-10 space-y-6">
            <div className="space-y-2 relative z-10">
              <h4 className="font-display text-2xl font-normal text-ink">
                Choose an expression to begin
              </h4>
              <p className="ck-body text-sm">
                Select any tradition below to prefill the unified studio and commission desk
                in the Contact section.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 relative z-10" role="group" aria-label="Commission expressions">
              {ART_FORMS.map((af) => {
                const active = pickedExpression === af.title;
                return (
                  <button
                    key={af.id}
                    type="button"
                    onClick={() => handleProceedToForm(af.title)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-3.5 py-2 text-sm rounded-pill border transition-colors cursor-pointer ${
                      active
                        ? 'bg-ink text-paper border-ink'
                        : 'bg-paper text-ink-2 border-rule hover:border-ink hover:text-ink'
                    }`}
                  >
                    {af.number} {af.title}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleProceedToForm(pickedExpression)}
              className="relative z-10 w-full ck-btn whitespace-nowrap"
            >
              Open inquiry form
              <ArrowDown size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
