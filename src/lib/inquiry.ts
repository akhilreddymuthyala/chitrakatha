import { SITE_CONTACT } from '@/data/siteConfig';

export type InquiryChannel = 'whatsapp' | 'instagram' | 'email';

export interface InquiryMessagePayload {
  inquiryType?: string;
  size?: string;
  artworkTitle?: string;
  artForm?: string;
  wallDimensions?: string;
  message?: string;
  senderName?: string;
  contact?: string;
}

export interface BuiltInquiryPayload {
  fullMessage: string;
  urlMessage: string;
  wasTruncated: boolean;
  subject: string;
}

const CHANNEL_STORAGE_KEY = 'chitrakatha:preferred-inquiry-channel';
const MAX_CHANNEL_URL_LENGTH = 1800;

function trimOrEmpty(value?: string): string {
  return (value ?? '').trim();
}

/**
 * Single plain-text message builder shared across WhatsApp, Instagram, and Email.
 * Never includes prices or artist attribution.
 */
export function buildInquiryMessage(payload: InquiryMessagePayload): string {
  const inquiryType = trimOrEmpty(payload.inquiryType) || 'Artwork Enquiry';
  const size = trimOrEmpty(payload.size);
  const artworkTitle = trimOrEmpty(payload.artworkTitle);
  const artForm = trimOrEmpty(payload.artForm);
  const wallDimensions = trimOrEmpty(payload.wallDimensions);
  const message = trimOrEmpty(payload.message);
  const senderName = trimOrEmpty(payload.senderName);
  const contact = trimOrEmpty(payload.contact);

  const isWallPainting = inquiryType.toLowerCase().includes('wall');
  const typeLine =
    !isWallPainting && size && size.toLowerCase() !== 'custom size'
      ? `I'd like to enquire about: ${inquiryType} (${size})`
      : size && !isWallPainting
        ? `I'd like to enquire about: ${inquiryType} (${size})`
        : `I'd like to enquire about: ${inquiryType}`;

  const lines: string[] = ['Hello Chitrakatha,', typeLine];

  if (artworkTitle) {
    lines.push(`Artwork: ${artworkTitle}`);
  }
  if (
    artForm &&
    artForm.toLowerCase() !== 'open to guidance' &&
    artForm.toLowerCase() !== 'not sure yet'
  ) {
    lines.push(`Art form: ${artForm}`);
  }
  if (isWallPainting && wallDimensions) {
    lines.push(`Wall details: ${wallDimensions}`);
  }
  if (message) {
    lines.push(`Message: ${message}`);
  }
  if (senderName) {
    lines.push(`Name: ${senderName}`);
  }
  if (contact) {
    lines.push(`Contact: ${contact}`);
  }

  return lines.join('\n');
}

export function buildInquirySubject(payload: InquiryMessagePayload): string {
  const artworkTitle = trimOrEmpty(payload.artworkTitle);
  if (artworkTitle) {
    return `Enquiry about ${artworkTitle}`;
  }

  const inquiryType = trimOrEmpty(payload.inquiryType) || 'Artwork Enquiry';
  const size = inquiryType.toLowerCase().includes('wall')
    ? ''
    : trimOrEmpty(payload.size);
  const senderName = trimOrEmpty(payload.senderName);
  const topic = [inquiryType, size].filter(Boolean).join(' ');

  return senderName ? `Enquiry: ${topic} - ${senderName}` : `Enquiry: ${topic}`;
}

/**
 * Truncates message cleanly so generated WhatsApp and Email URLs stay under ~1800 chars.
 */
export function fitMessageToUrlBudget(
  fullMessage: string,
  baseUrlLength = 220
): { text: string; wasTruncated: boolean } {
  const normalized = fullMessage.trim();
  const maxBodyEncodedLength = Math.max(400, MAX_CHANNEL_URL_LENGTH - baseUrlLength);

  if (encodeURIComponent(normalized).length <= maxBodyEncodedLength) {
    return { text: normalized, wasTruncated: false };
  }

  let low = 0;
  let high = normalized.length;
  let best = '...';

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const candidate = `${normalized.slice(0, mid).trimEnd()}...`;
    if (encodeURIComponent(candidate).length <= maxBodyEncodedLength) {
      best = candidate;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return { text: best, wasTruncated: true };
}

export function buildInquiryOutput(payload: InquiryMessagePayload): BuiltInquiryPayload {
  const fullMessage = buildInquiryMessage(payload);
  const subject = buildInquirySubject(payload);

  // Reserve enough URL length for either wa.me or Gmail compose with subject
  const emailHeaderEstimate = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    SITE_CONTACT.contactEmail
  )}&su=${encodeURIComponent(subject)}&body=`.length;
  const whatsappHeaderEstimate = `https://wa.me/${SITE_CONTACT.whatsappNumber}?text=`.length;
  const worstHeaderLength = Math.max(emailHeaderEstimate, whatsappHeaderEstimate, 220);

  const { text: urlMessage, wasTruncated } = fitMessageToUrlBudget(
    fullMessage,
    worstHeaderLength
  );

  return {
    fullMessage,
    urlMessage,
    wasTruncated,
    subject,
  };
}

export function buildWhatsAppUrlFromMessage(message: string): string | null {
  if (!SITE_CONTACT.hasWhatsApp) return null;
  const prefix = `https://wa.me/${SITE_CONTACT.whatsappNumber}?text=`;
  const { text } = fitMessageToUrlBudget(message, prefix.length);
  return `${prefix}${encodeURIComponent(text)}`;
}

export function buildEmailInquiryUrl(
  subject: string,
  message: string,
  preferGmailWeb: boolean
): string | null {
  if (!SITE_CONTACT.hasEmail) return null;

  const to = SITE_CONTACT.contactEmail;
  if (preferGmailWeb) {
    const prefix = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      to
    )}&su=${encodeURIComponent(subject)}&body=`;
    const { text } = fitMessageToUrlBudget(message, prefix.length);
    return `${prefix}${encodeURIComponent(text)}`;
  }

  const prefix = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=`;
  const { text } = fitMessageToUrlBudget(message, prefix.length);
  return `${prefix}${encodeURIComponent(text)}`;
}

export function isDesktopFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(pointer: fine)').matches;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function openPopupWindow(url: string): boolean {
  if (typeof window === 'undefined') return false;
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  return Boolean(opened);
}

export function openExternalUrl(url: string, newTab = true): void {
  if (typeof window === 'undefined') return;

  if (!newTab) {
    window.location.href = url;
    return;
  }

  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  if (!opened) {
    window.location.href = url;
  }
}

export function getPreferredInquiryChannel(): InquiryChannel {
  const defaultChannel: InquiryChannel = SITE_CONTACT.hasWhatsApp ? 'whatsapp' : 'instagram';
  try {
    const stored = window.localStorage.getItem(CHANNEL_STORAGE_KEY);
    if (stored === 'whatsapp' && SITE_CONTACT.hasWhatsApp) return 'whatsapp';
    if (stored === 'instagram') return 'instagram';
    if (stored === 'email' && SITE_CONTACT.hasEmail) return 'email';
  } catch {
    // Ignore storage errors (private browsing / sandboxed context)
  }
  return defaultChannel;
}

export function setPreferredInquiryChannel(channel: InquiryChannel): void {
  try {
    window.localStorage.setItem(CHANNEL_STORAGE_KEY, channel);
  } catch {
    // Ignore storage errors
  }
}
