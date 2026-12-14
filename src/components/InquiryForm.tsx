import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Mail, X } from 'lucide-react';
import { ART_FORMS } from '@/data/artForms';
import { SITE_CONTACT } from '@/data/siteConfig';
import { CATEGORY_LABELS } from '@/data/types';
import {
  buildEmailInquiryUrl,
  buildInquiryOutput,
  buildWhatsAppUrlFromMessage,
  copyToClipboard,
  getPreferredInquiryChannel,
  isDesktopFinePointer,
  openExternalUrl,
  openPopupWindow,
  setPreferredInquiryChannel,
  type InquiryChannel,
} from '@/lib/inquiry';

export type InquiryTypeOption =
  | (typeof CATEGORY_LABELS)['studio']['optionLabel']
  | (typeof CATEGORY_LABELS)['wall-painting']['optionLabel']
  | 'Custom order';

export const INQUIRY_TYPES: readonly {
  value: InquiryTypeOption;
  label: string;
  shortLabel: string;
}[] = [
  {
    value: CATEGORY_LABELS.studio.optionLabel,
    label: CATEGORY_LABELS.studio.optionLabel,
    shortLabel: CATEGORY_LABELS.studio.short,
  },
  {
    value: CATEGORY_LABELS['wall-painting'].optionLabel,
    label: CATEGORY_LABELS['wall-painting'].optionLabel,
    shortLabel: CATEGORY_LABELS['wall-painting'].short,
  },
  { value: 'Custom order', label: 'Custom order', shortLabel: 'Custom' },
];

export const SIZE_OPTIONS = ['A5', 'A4', 'A3', 'A2', 'A1', 'Custom size'] as const;
export type SizeOption = (typeof SIZE_OPTIONS)[number];

const DEFAULT_ART_FORM = 'Not sure yet';

const MESSAGE_PLACEHOLDERS: Record<InquiryTypeOption, string> = {
  'Studio painting': 'e.g. An A3 peacock painting for my living room.',
  'Wall painting': 'e.g. A folk-art mural for my balcony wall, about 8 x 10 ft.',
  'Custom order': 'e.g. A family portrait in Kalamkari style, A2, as a gift.',
};

const ARTWORK_MESSAGE_PLACEHOLDER =
  'e.g. Is this still available in A3? Can I get it framed?';

const WhatsAppGlyph: React.FC<{ size?: number }> = ({ size = 17 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 21l1.65-3.8A9 9 0 1 1 21 12a9 9 0 0 1-13.2 7.95L3 21z" />
    <path d="M9.5 9.2c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.4.5c-.1.2-.1.3 0 .5.4.7 1.1 1.4 1.8 1.8.2.1.3.1.5 0l.5-.4c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.8-.5.2-1.4.3-2.5-.2-1.5-.6-3.2-2.2-4-3.7-.6-1.1-.5-2-.3-2.4z" />
  </svg>
);

const InstagramGlyph: React.FC<{ size?: number }> = ({ size = 17 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

type ToastState =
  | {
      kind: 'instagram';
      clipboardFailed: boolean;
      copiedAgain: boolean;
      text: string;
    }
  | {
      kind: 'whatsapp-blocked';
      url: string;
      copiedAgain: boolean;
      text: string;
    };

interface InquiryFormProps {
  contextType?: 'artwork' | 'art-form' | 'commission' | 'general';
  artworkTitle?: string;
  artFormTitle?: string;
  compact?: boolean;
  preselectedArtForm?: string;
  onArtFormChange?: (artForm: string) => void;
  preselectedType?: InquiryTypeOption;
  onTypeChange?: (type: InquiryTypeOption) => void;
  preselectedSize?: string;
  onSizeChange?: (size: string) => void;
  preselectedArtworkTitle?: string;
  contextChip?: string;
  onClearContext?: () => void;
}

/**
 * Unified editorial enquiry card directing conversations into WhatsApp, Instagram, or Email.
 * No prices, artist attribution, or redundant preview boxes.
 */
export const InquiryForm: React.FC<InquiryFormProps> = ({
  artworkTitle,
  artFormTitle,
  compact = false,
  preselectedArtForm,
  onArtFormChange,
  preselectedType,
  onTypeChange,
  preselectedSize,
  onSizeChange,
  preselectedArtworkTitle,
  contextChip,
  onClearContext,
}) => {
  const baseId = useId();
  const [inquiryType, setInquiryType] = useState<InquiryTypeOption>(
    preselectedType || CATEGORY_LABELS.studio.optionLabel
  );
  const [size, setSize] = useState<string>(preselectedSize || '');
  const [wallDimensions, setWallDimensions] = useState('');
  const [selectedArtForm, setSelectedArtForm] = useState<string>(
    preselectedArtForm || artFormTitle || DEFAULT_ART_FORM
  );
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [contactOpen, setContactOpen] = useState(false);

  const [dismissedChip, setDismissedChip] = useState(false);
  const incomingArtworkTitle = artworkTitle || preselectedArtworkTitle;
  const effectiveArtworkTitle = dismissedChip ? undefined : incomingArtworkTitle;
  const derivedChip =
    contextChip ||
    (incomingArtworkTitle ? `Enquiring about: ${incomingArtworkTitle}` : undefined);
  const visibleChip = dismissedChip ? undefined : derivedChip;

  const [message, setMessage] = useState(() => {
    if (artFormTitle && !incomingArtworkTitle) {
      return `I am interested in a bespoke ${artFormTitle} piece.`;
    }
    return '';
  });

  const [fieldErrors, setFieldErrors] = useState<{ name?: string; message?: string }>({});
  const [preferredChannel, setPreferredChannel] = useState<InquiryChannel>(() =>
    getPreferredInquiryChannel()
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [prevContextKey, setPrevContextKey] = useState(`${contextChip ?? ''}|${incomingArtworkTitle ?? ''}`);
  const currentContextKey = `${contextChip ?? ''}|${incomingArtworkTitle ?? ''}`;
  if (prevContextKey !== currentContextKey) {
    setPrevContextKey(currentContextKey);
    setDismissedChip(false);
  }

  const [prevType, setPrevType] = useState(preselectedType);
  if (prevType !== preselectedType) {
    setPrevType(preselectedType);
    if (preselectedType) {
      setInquiryType(preselectedType);
    }
  }

  const [prevSize, setPrevSize] = useState(preselectedSize);
  if (prevSize !== preselectedSize) {
    setPrevSize(preselectedSize);
    if (preselectedSize) {
      setSize(preselectedSize);
    }
  }

  const [prevArtForm, setPrevArtForm] = useState(preselectedArtForm);
  if (prevArtForm !== preselectedArtForm) {
    setPrevArtForm(preselectedArtForm);
    if (preselectedArtForm) {
      setSelectedArtForm(preselectedArtForm);
    }
  }

  const [prevArtworkTitle, setPrevArtworkTitle] = useState(preselectedArtworkTitle);
  if (prevArtworkTitle !== preselectedArtworkTitle) {
    setPrevArtworkTitle(preselectedArtworkTitle);
    if (preselectedArtworkTitle) {
      setFieldErrors((prev) => ({ ...prev, message: undefined }));
      setToast(null);
    }
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const isWallType = inquiryType === CATEGORY_LABELS['wall-painting'].optionLabel;
  const showArtFormField = !effectiveArtworkTitle;
  const messagePlaceholder = effectiveArtworkTitle
    ? ARTWORK_MESSAGE_PLACEHOLDER
    : MESSAGE_PLACEHOLDERS[inquiryType];

  const { fullMessage, urlMessage, subject } = buildInquiryOutput({
    inquiryType,
    size: isWallType ? undefined : size,
    artworkTitle: effectiveArtworkTitle,
    artForm: selectedArtForm !== DEFAULT_ART_FORM ? selectedArtForm : undefined,
    wallDimensions: isWallType ? wallDimensions : undefined,
    message,
    senderName: name,
    contact: contactOpen || contact.trim() ? contact : undefined,
  });

  const scheduleToastClear = (ms = 9000) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), ms);
  };

  const validateRequiredFields = (): boolean => {
    const errors: { name?: string; message?: string } = {};
    if (!name.trim()) {
      errors.name = 'Please add your name';
    }
    if (!message.trim()) {
      errors.message = 'Please add your message';
    }
    setFieldErrors(errors);

    if (errors.name) {
      nameInputRef.current?.focus();
      return false;
    }
    if (errors.message) {
      messageInputRef.current?.focus();
      return false;
    }
    return true;
  };

  const handleClearContextChip = () => {
    setDismissedChip(true);
    onClearContext?.();
  };

  const handleWhatsAppSend = () => {
    if (!validateRequiredFields()) return;
    const whatsappUrl = buildWhatsAppUrlFromMessage(urlMessage);
    if (!whatsappUrl) return;

    setPreferredChannel('whatsapp');
    setPreferredInquiryChannel('whatsapp');

    const opened = openPopupWindow(whatsappUrl);
    if (!opened) {
      setToast({
        kind: 'whatsapp-blocked',
        url: whatsappUrl,
        copiedAgain: false,
        text: fullMessage,
      });
      scheduleToastClear(12000);
    } else {
      setToast(null);
    }
  };

  const handleInstagramSend = async () => {
    if (!validateRequiredFields()) return;

    setPreferredChannel('instagram');
    setPreferredInquiryChannel('instagram');

    const copied = await copyToClipboard(fullMessage);
    openExternalUrl(SITE_CONTACT.instagramDmUrl, true);

    setToast({
      kind: 'instagram',
      clipboardFailed: !copied,
      copiedAgain: false,
      text: fullMessage,
    });
    scheduleToastClear(10000);
  };

  const handleEmailSend = () => {
    if (!validateRequiredFields()) return;
    const finePointer = isDesktopFinePointer();
    const emailUrl = buildEmailInquiryUrl(subject, urlMessage, finePointer);
    if (!emailUrl) return;

    setToast(null);
    openExternalUrl(emailUrl, finePointer);
  };

  const handleToastCopy = async (text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setToast((prev) => (prev ? { ...prev, copiedAgain: true } : prev));
    }
  };

  const whatsappIsPrimary = SITE_CONTACT.hasWhatsApp && preferredChannel !== 'instagram';
  const instagramIsPrimary = !SITE_CONTACT.hasWhatsApp || preferredChannel === 'instagram';

  const typeGroupLabelId = `${baseId}-type-label`;
  const sizeId = `${baseId}-size`;
  const wallId = `${baseId}-wall`;
  const artFormId = `${baseId}-artform`;
  const nameId = `${baseId}-name`;
  const nameErrorId = `${baseId}-name-error`;
  const contactId = `${baseId}-contact`;
  const messageId = `${baseId}-message`;
  const messageErrorId = `${baseId}-message-error`;

  return (
    <div className="ck-stock-framed p-6 sm:p-8 md:p-10 space-y-6">
      {visibleChip && (
        <div className="relative z-10 pb-3 border-b border-rule">
          <span className="inline-flex items-center gap-2 rounded-pill border border-ink/30 bg-paper px-3 py-1.5 text-sm text-ink">
            <span>{visibleChip}</span>
            <button
              type="button"
              onClick={handleClearContextChip}
              aria-label="Clear enquiry selection"
              className="inline-flex items-center justify-center w-6 h-6 -mr-1 rounded-full text-ink-2 hover:bg-ink hover:text-paper transition-colors cursor-pointer"
            >
              <X size={14} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (SITE_CONTACT.hasWhatsApp && preferredChannel !== 'instagram') {
            handleWhatsAppSend();
          } else {
            void handleInstagramSend();
          }
        }}
        className="relative z-10 space-y-5"
        noValidate
      >
        {/* What are you looking for? 3-option segmented control */}
        <div className="space-y-2">
          <span id={typeGroupLabelId} className="block text-sm font-medium text-ink">
            What are you looking for?
          </span>
          <div
            role="group"
            aria-labelledby={typeGroupLabelId}
            className="grid grid-cols-3 border border-rule bg-paper p-1 gap-1 rounded-pill"
          >
            {INQUIRY_TYPES.map((option) => {
              const active = inquiryType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setInquiryType(option.value);
                    onTypeChange?.(option.value);
                  }}
                  className={`min-h-[44px] w-full px-2 sm:px-3 py-2 text-[14px] sm:text-[15px] font-medium rounded-pill transition-colors cursor-pointer text-center ${
                    active ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  <span className="min-[380px]:hidden">{option.shortLabel}</span>
                  <span className="hidden min-[380px]:inline">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Conditional row + optional Art form row */}
        <div
          className={`grid grid-cols-1 ${
            showArtFormField && !compact ? 'sm:grid-cols-2' : ''
          } gap-5`}
        >
          {isWallType ? (
            <div className="space-y-1.5">
              <label htmlFor={wallId} className="block text-sm font-medium text-ink">
                Wall size or location
              </label>
              <input
                id={wallId}
                type="text"
                value={wallDimensions}
                onChange={(e) => setWallDimensions(e.target.value)}
                placeholder="e.g. Living room wall, 8 x 10 ft"
                className="ck-input-ruled min-h-[44px] text-base sm:text-[15px]"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor={sizeId} className="block text-sm font-medium text-ink">
                Size
              </label>
              <select
                id={sizeId}
                value={size}
                onChange={(e) => {
                  setSize(e.target.value);
                  onSizeChange?.(e.target.value);
                }}
                className="ck-input-ruled min-h-[44px] text-base sm:text-[15px]"
              >
                <option value="">Choose a size</option>
                {SIZE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showArtFormField && (
            <div className="space-y-1.5">
              <label htmlFor={artFormId} className="block text-sm font-medium text-ink">
                Art form
              </label>
              <select
                id={artFormId}
                value={selectedArtForm}
                onChange={(e) => {
                  setSelectedArtForm(e.target.value);
                  onArtFormChange?.(e.target.value);
                }}
                className="ck-input-ruled min-h-[44px] text-base sm:text-[15px]"
              >
                <option value={DEFAULT_ART_FORM}>{DEFAULT_ART_FORM}</option>
                {ART_FORMS.map((af) => (
                  <option key={af.id} value={af.title}>
                    {af.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Your name (required) */}
        <div className="space-y-1.5">
          <label htmlFor={nameId} className="block text-sm font-medium text-ink">
            Your name
          </label>
          <input
            ref={nameInputRef}
            id={nameId}
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name && e.target.value.trim()) {
                setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            placeholder="Your name"
            required
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? nameErrorId : undefined}
            className="ck-input-ruled min-h-[44px] text-base sm:text-[15px]"
          />
          {fieldErrors.name && (
            <p
              id={nameErrorId}
              role="alert"
              aria-live="polite"
              className="text-sm text-error font-medium pt-1"
            >
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* Your message (required) */}
        <div className="space-y-1.5">
          <label htmlFor={messageId} className="block text-sm font-medium text-ink">
            Your message
          </label>
          <textarea
            ref={messageInputRef}
            id={messageId}
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (fieldErrors.message && e.target.value.trim()) {
                setFieldErrors((prev) => ({ ...prev, message: undefined }));
              }
            }}
            placeholder={messagePlaceholder}
            required
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? messageErrorId : undefined}
            className="ck-input-ruled resize-y text-base sm:text-[15px]"
          />
          {fieldErrors.message && (
            <p
              id={messageErrorId}
              role="alert"
              aria-live="polite"
              className="text-sm text-error font-medium pt-1"
            >
              {fieldErrors.message}
            </p>
          )}
        </div>

        {/* Collapsed Email or phone (optional) */}
        <div>
          {contactOpen ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={contactId} className="block text-sm font-medium text-ink">
                  Email or phone
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setContact('');
                    setContactOpen(false);
                  }}
                  className="text-sm text-ink-2 underline underline-offset-4 hover:text-ink cursor-pointer"
                >
                  Remove
                </button>
              </div>
              <input
                id={contactId}
                type="text"
                inputMode="email"
                autoComplete="email"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Email or phone"
                className="ck-input-ruled min-h-[44px] text-base sm:text-[15px]"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="inline-flex items-center min-h-[44px] text-sm text-ink-2 underline underline-offset-4 hover:text-ink cursor-pointer"
            >
              + Add email or phone
            </button>
          )}
        </div>

        {/* Action Buttons + Email Fallback */}
        <div className="space-y-3 pt-1">
          <div
            className={`grid grid-cols-1 ${
              SITE_CONTACT.hasWhatsApp ? 'sm:grid-cols-2' : ''
            } gap-3`}
          >
            {SITE_CONTACT.hasWhatsApp && (
              <button
                type="button"
                onClick={handleWhatsAppSend}
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-pill border border-ink font-medium text-[15px] whitespace-nowrap transition-colors cursor-pointer ${
                  whatsappIsPrimary
                    ? 'bg-ink text-paper hover:bg-ink/90'
                    : 'bg-paper text-ink hover:bg-paper-2'
                }`}
              >
                <WhatsAppGlyph size={18} />
                <span>Send on WhatsApp</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleInstagramSend}
              className={`w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-pill border border-ink font-medium text-[15px] whitespace-nowrap transition-colors cursor-pointer ${
                instagramIsPrimary
                  ? 'bg-ink text-paper hover:bg-ink/90'
                  : 'bg-paper text-ink hover:bg-paper-2'
              }`}
            >
              <InstagramGlyph size={18} />
              <span>Message on Instagram</span>
            </button>
          </div>

          {SITE_CONTACT.hasEmail && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleEmailSend}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2 text-sm text-ink-2 underline underline-offset-4 hover:text-ink cursor-pointer"
              >
                <Mail size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>Prefer email? Send by email</span>
              </button>
            </div>
          )}

          {/* Contextual Toast Feedback */}
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="border border-rule bg-paper px-4 py-3 text-[15px] text-ink space-y-2.5 shadow-sm"
            >
              {toast.kind === 'instagram' ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p>
                      {toast.clipboardFailed
                        ? 'Copy the message below, paste it in the Instagram chat, and press send.'
                        : 'Message copied. Paste it in the chat and press send.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleToastCopy(toast.text)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink underline underline-offset-4 hover:text-accent cursor-pointer shrink-0 min-h-[36px]"
                    >
                      {toast.copiedAgain ? (
                        <>
                          <Check size={14} strokeWidth={1.75} aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
                          <span>Copy again</span>
                        </>
                      )}
                    </button>
                  </div>
                  {toast.clipboardFailed && (
                    <pre className="whitespace-pre-wrap break-words font-sans text-sm text-ink-2 bg-paper-2 p-3 border border-rule">
                      {toast.text}
                    </pre>
                  )}
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p>WhatsApp popup was blocked by your browser.</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <a
                      href={toast.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-ink underline underline-offset-4 hover:text-accent"
                    >
                      <span>Open WhatsApp</span>
                      <ExternalLink size={14} strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleToastCopy(toast.text)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-ink underline underline-offset-4 hover:text-accent cursor-pointer"
                    >
                      {toast.copiedAgain ? (
                        <>
                          <Check size={14} strokeWidth={1.75} aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
                          <span>Copy message</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <p className="text-sm text-muted text-center leading-relaxed">
            Opens WhatsApp or Instagram with your message ready.
          </p>
        </div>
      </form>
    </div>
  );
};
