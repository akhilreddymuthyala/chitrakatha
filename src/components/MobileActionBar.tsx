import React, { useEffect, useState } from 'react';
import { Instagram, MessageCircle } from 'lucide-react';
import { SITE_CONTACT } from '@/data/siteConfig';
import {
  buildInquiryMessage,
  copyToClipboard,
  openExternalUrl,
} from '@/lib/inquiry';
import { buildWhatsAppInquiryUrl } from '@/lib/whatsapp';

interface MobileActionBarProps {
  drawerOpen: boolean;
}

/**
 * Sticky mobile-only bottom action bar for direct WhatsApp and Instagram studio contact.
 * Automatically hides while the navigation drawer is open, while the gallery detail sheet
 * is open, or while the main inquiry form is visible in the viewport.
 */
export const MobileActionBar: React.FC<MobileActionBarProps> = ({ drawerOpen }) => {
  const [formInView, setFormInView] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const syncSheetState = () => {
      setSheetOpen(document.body.dataset.ckSheetOpen === 'true');
    };
    syncSheetState();
    window.addEventListener('ck:sheet-toggle', syncSheetState);
    return () => window.removeEventListener('ck:sheet-toggle', syncSheetState);
  }, []);

  useEffect(() => {
    const target = document.getElementById('contact-inquiry');
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setFormInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.12 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (drawerOpen || sheetOpen || formInView) {
    return null;
  }

  const whatsappUrl = buildWhatsAppInquiryUrl({ type: 'general' });

  const handleInstagramOpen = async () => {
    const quickMessage = buildInquiryMessage({ inquiryType: 'Studio Enquiry' });
    await copyToClipboard(quickMessage);
    openExternalUrl(SITE_CONTACT.instagramDmUrl, true);
  };

  return (
    <div
      role="region"
      aria-label="Quick studio actions"
      className="md:hidden fixed inset-x-0 bottom-0 z-(--z-sticky) bg-paper/95 backdrop-blur-sm border-t border-rule px-4 pt-2.5 shadow-card"
      style={{ paddingBottom: 'calc(0.625rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex items-center gap-2.5 max-w-md mx-auto">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 ck-btn ck-btn-sm min-h-[44px] whitespace-nowrap"
          >
            <MessageCircle size={15} strokeWidth={1.5} aria-hidden="true" />
            WhatsApp
          </a>
        )}

        <button
          type="button"
          onClick={handleInstagramOpen}
          className="flex-1 ck-btn ck-btn-sm min-h-[44px] bg-ink text-paper hover:bg-ink/90 whitespace-nowrap cursor-pointer"
        >
          <Instagram size={15} strokeWidth={1.5} aria-hidden="true" />
          Instagram
        </button>
      </div>
    </div>
  );
};
