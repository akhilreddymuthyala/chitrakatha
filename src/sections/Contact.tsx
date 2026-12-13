import React from 'react';
import { ArrowUpRight, Instagram, Mail, MessageCircle } from 'lucide-react';
import { InquiryForm, type InquiryTypeOption } from '@/components/InquiryForm';
import { SectionReveal } from '@/components/MotionPrimitives';
import { SectionHeading } from '@/components/SectionHeading';
import { SITE_CONTACT } from '@/data/siteConfig';
import { buildWhatsAppInquiryUrl } from '@/lib/whatsapp';

interface ContactProps {
  commissionArtForm?: string;
  onCommissionArtFormChange?: (artForm: string) => void;
  inquiryType?: InquiryTypeOption;
  onInquiryTypeChange?: (type: InquiryTypeOption) => void;
  inquirySize?: string;
  onInquirySizeChange?: (size: string) => void;
  inquiryArtworkTitle?: string;
  inquiryContextChip?: string;
  onClearInquiryContext?: () => void;
}

/**
 * SECTION 07: CONTACT
 * Two-column simplified contact section: narrow sticky "Reach us directly" card on the left,
 * wide single InquiryForm card on the right (form-first on mobile).
 */
export const Contact: React.FC<ContactProps> = ({
  commissionArtForm,
  onCommissionArtFormChange,
  inquiryType,
  onInquiryTypeChange,
  inquirySize,
  onInquirySizeChange,
  inquiryArtworkTitle,
  inquiryContextChip,
  onClearInquiryContext,
}) => {
  const whatsappUrl = buildWhatsAppInquiryUrl({ type: 'general' });

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="ck-section bg-paper-2"
    >
      <div className="ck-container space-y-12 md:space-y-14">
        <SectionReveal>
          <div id="contact-heading">
            <SectionHeading
              roomNumber="07"
              title="Every story begins with a conversation."
              subtitle="Whether you are drawn to an artwork, curious about an artistic tradition, or considering a bespoke commission for your space, reach us through one unified desk below."
            />
          </div>
        </SectionReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left on desktop (narrow, sticky), Second on mobile: Reach us directly */}
          <div className="order-2 lg:order-1 lg:col-span-4 lg:sticky lg:top-28">
            <div className="ck-stock p-6 sm:p-7 md:p-8 space-y-5">
              <div className="border-b border-ink pb-3">
                <h3 className="font-display text-2xl font-normal text-ink">
                  Reach us directly
                </h3>
              </div>

              <div className="divide-y divide-rule">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 w-full min-h-[48px] py-3.5 px-2 -mx-2 rounded-sm text-[15px] text-ink hover:bg-paper-2 transition-colors group"
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <MessageCircle
                        size={18}
                        className="text-muted shrink-0 group-hover:text-ink transition-colors"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span className="font-medium truncate">WhatsApp</span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-muted shrink-0 group-hover:text-ink transition-colors"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                )}

                <a
                  href={SITE_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 w-full min-h-[48px] py-3.5 px-2 -mx-2 rounded-sm text-[15px] text-ink hover:bg-paper-2 transition-colors group"
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <Instagram
                      size={18}
                      className="text-muted shrink-0 group-hover:text-ink transition-colors"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 truncate">
                      <span className="font-medium">Instagram</span>{' '}
                      <span className="text-ink-2">({SITE_CONTACT.instagramHandle})</span>
                    </span>
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="text-muted shrink-0 group-hover:text-ink transition-colors"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </a>

                {SITE_CONTACT.hasEmail && (
                  <a
                    href={`mailto:${SITE_CONTACT.contactEmail}`}
                    className="flex items-center justify-between gap-3 w-full min-h-[48px] py-3.5 px-2 -mx-2 rounded-sm text-[15px] text-ink hover:bg-paper-2 transition-colors group"
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <Mail
                        size={18}
                        className="text-muted shrink-0 group-hover:text-ink transition-colors"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span className="font-medium truncate">{SITE_CONTACT.contactEmail}</span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="text-muted shrink-0 group-hover:text-ink transition-colors"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>

              <p className="text-sm text-muted pt-1">
                We reply as soon as we can.
              </p>
            </div>
          </div>

          {/* Right on desktop (wide), First on mobile: Single Enquiry Form */}
          <div id="contact-inquiry" className="order-1 lg:order-2 lg:col-span-8">
            <InquiryForm
              preselectedArtForm={commissionArtForm}
              onArtFormChange={onCommissionArtFormChange}
              preselectedType={inquiryType}
              onTypeChange={onInquiryTypeChange}
              preselectedSize={inquirySize}
              onSizeChange={onInquirySizeChange}
              preselectedArtworkTitle={inquiryArtworkTitle}
              contextChip={inquiryContextChip}
              onClearContext={onClearInquiryContext}
            />
          </div>
        </div>

        <p className="font-display italic text-lg text-ink-2 text-center pt-4 border-t border-rule">
          Made with love, just for you!
        </p>
      </div>
    </section>
  );
};
