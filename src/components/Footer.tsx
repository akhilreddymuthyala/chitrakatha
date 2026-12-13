import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { DriveImage } from '@/components/DriveImage';
import { BRAND, BRAND_MEDIA, NAV_ITEMS, SITE_CONTACT } from '@/data/siteConfig';
import { scrollToTarget } from '@/lib/navigation';
import { buildWhatsAppInquiryUrl } from '@/lib/whatsapp';

/**
 * Atelier colophon block footer.
 * Deep umber ink on warm paper-2 stock, hairline rules, Sentient wordmark.
 */
export const Footer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const whatsappUrl = buildWhatsAppInquiryUrl({ type: 'general' });

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (isHome) {
      event.preventDefault();
      scrollToTarget(sectionId);
    } else {
      event.preventDefault();
      navigate(sectionId === 'home' ? '/' : `/#${sectionId}`);
    }
  };

  return (
    <footer className="bg-paper-2 border-t border-rule text-ink">
      <div className="ck-container pt-14 pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 items-start">
          {/* Brand Colophon */}
          <div className="md:col-span-5 space-y-4">
            <Link
              to="/"
              onClick={(e) => handleLinkClick(e, 'home')}
              className="inline-flex items-center gap-3.5"
            >
              <DriveImage
                driveId={BRAND_MEDIA.logoId}
                alt="Chitrakatha logo"
                width={160}
                height={160}
                sizes="56px"
                priority="hero"
                fallbackMonogram="C"
                style={{
                  boxShadow:
                    '0 0 0 1px var(--color-rule), 0 2px 6px oklch(20% 0.02 55 / 0.12)',
                }}
                className="w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden shrink-0"
                imgClassName="scale-[1.06]"
              />
              <span className="font-display text-2xl md:text-3xl font-light text-ink">
                Chitrakatha
              </span>
            </Link>
            <p className="font-body text-base text-ink-2 leading-relaxed max-w-md">
              {BRAND.footerStatement}
            </p>
            <p className="ck-meta">{BRAND.tagline}</p>
          </div>

          {/* Exhibition Rooms Navigation */}
          <div className="md:col-span-4 space-y-3">
            <p className="ck-meta text-ink">Exhibition rooms</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 ck-ruled pt-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.id} className="border-t-0">
                  <a
                    href={isHome ? item.href : `/${item.href}`}
                    onClick={(e) => handleLinkClick(e, item.id)}
                    className="ck-link-editorial text-sm text-ink-2 hover:text-accent"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Curatorial Desk */}
          <div className="md:col-span-3 space-y-3">
            <p className="ck-meta text-ink">Curatorial desk</p>
            <div className="ck-ruled pt-3 space-y-3 text-sm text-ink-2">
              {whatsappUrl && (
                <div className="border-t-0">
                  <span className="block ck-meta text-xs">WhatsApp</span>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ck-link-editorial text-ink hover:text-accent"
                  >
                    Connect on WhatsApp
                  </a>
                </div>
              )}
              <div className={whatsappUrl ? 'pt-3' : 'border-t-0'}>
                <span className="block ck-meta text-xs">Instagram</span>
                <a
                  href={SITE_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ck-link-editorial text-ink hover:text-accent"
                >
                  {SITE_CONTACT.instagramHandle}
                </a>
              </div>
              {SITE_CONTACT.hasEmail && (
                <div className="pt-3">
                  <span className="block ck-meta text-xs">Email</span>
                  <a
                    href={`mailto:${SITE_CONTACT.contactEmail}`}
                    className="ck-link-editorial text-ink hover:text-accent break-all"
                  >
                    {SITE_CONTACT.contactEmail}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-rule space-y-4 text-center">
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} {BRAND.name} ({BRAND.pronunciation}). Digital Cultural Exhibition.
          </p>
          <div className="space-y-1">
            <p className="font-display italic text-base text-ink-2">
              Made with love, just for you!
            </p>
            <p
              data-testid="names-line"
              className="font-display italic text-[13px] tracking-[0.04em] text-muted"
            >
              Sindhu &amp; Bhavya
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
