import { CATEGORY_LABELS } from '@/data/types';
import {
  buildInquiryMessage,
  buildWhatsAppUrlFromMessage,
} from '@/lib/inquiry';

export interface WhatsAppInquiryPayload {
  type: 'artwork' | 'commission' | 'general';
  inquiryType?: string;
  size?: string;
  wallDimensions?: string;
  artworkTitle?: string;
  artForm?: string;
  senderName?: string;
  notes?: string;
}

/**
 * Compatibility wrapper around the unified plain-text inquiry builder in `src/lib/inquiry.ts`.
 * Returns null when VITE_WHATSAPP_NUMBER is not configured.
 */
export function buildWhatsAppInquiryUrl(payload: WhatsAppInquiryPayload): string | null {
  const resolvedType =
    payload.inquiryType ||
    (payload.type === 'commission'
      ? 'Customised Order'
      : payload.type === 'artwork'
        ? CATEGORY_LABELS.studio.singular
        : 'Studio Enquiry');

  const message = buildInquiryMessage({
    inquiryType: resolvedType,
    size: payload.size,
    artworkTitle: payload.artworkTitle,
    artForm: payload.artForm,
    wallDimensions: payload.wallDimensions,
    message: payload.notes,
    senderName: payload.senderName,
  });

  return buildWhatsAppUrlFromMessage(message);
}
