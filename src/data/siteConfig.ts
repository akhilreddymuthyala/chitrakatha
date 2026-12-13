import { DRIVE_IMAGES, driveImg } from './driveImages';
import type { NavItem } from './types';

export const BRAND = {
  name: 'CHITRAKATHA',
  pronunciation: 'Chitra-Kathaa',
  philosophy: 'Every art has a story. Every story has a soul.',
  tagline: 'Where traditions speak and stories live.',
  footerStatement: 'Celebrating the art. Honouring the hands. Carrying the stories forward.',
  sanskritVerse: {
    devanagari: [
      'कलानां प्रवरं चित्रं धर्मकामार्थमोक्षदम्।',
      'माङ्गल्यं परमं ह्येतद् गृहे यत्र प्रतिष्ठितम्॥',
    ],
    transliteration: [
      'Kalānāṁ pravaraṁ citraṁ dharmakāmārthamokṣadam.',
      'Māṅgalyaṁ paramaṁ hyetad gṛhe yatra pratiṣṭhitam.',
    ],
    attribution: 'Vishnudharmottara Purana (Chitrasutra)',
  },
  editorialStatements: [
    'Some stories are written. Others are painted.',
    'Art is not merely created. It is remembered.',
    'Every brushstroke carries a memory.',
    'Traditions are not just inherited. They are experienced.',
    'An artwork is a conversation between generations.',
    'Where colour, form and feeling become one.',
  ],
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'our-story', label: 'Our Story', href: '#our-story' },
  { id: 'art-forms', label: 'Art Forms', href: '#art-forms' },
  { id: 'gallery', label: 'Gallery', href: '#gallery' },
  { id: 'creation', label: 'Creation', href: '#creation' },
  { id: 'commissions', label: 'Commissions', href: '#commissions' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

/**
 * Configurable contact & integration settings.
 * Configure VITE_WHATSAPP_NUMBER, VITE_CONTACT_EMAIL, VITE_INSTAGRAM_URL, and
 * VITE_INSTAGRAM_DM_URL in `.env.local` or your hosting dashboard (e.g. Vercel).
 */
const rawWhatsApp = (import.meta.env.VITE_WHATSAPP_NUMBER || '').trim().replace(/[^\d]/g, '');
const rawEmail = (import.meta.env.VITE_CONTACT_EMAIL || '').trim();
const rawInstagramUrl = (import.meta.env.VITE_INSTAGRAM_URL || '').trim();
const rawInstagramDmUrl = (import.meta.env.VITE_INSTAGRAM_DM_URL || '').trim();

if (import.meta.env.DEV) {
  if (!rawWhatsApp) {
    console.warn('[Chitrakatha] VITE_WHATSAPP_NUMBER is not set; WhatsApp inquiry channels will remain hidden.');
  }
  if (!rawEmail) {
    console.warn('[Chitrakatha] VITE_CONTACT_EMAIL is not set; Email inquiry channels will remain hidden.');
  }
}

export const SITE_CONTACT = {
  contactEmail: rawEmail,
  whatsappNumber: rawWhatsApp,
  hasWhatsApp: rawWhatsApp.length > 0,
  hasEmail: rawEmail.length > 0,
  instagramUrl: rawInstagramUrl || 'https://www.instagram.com/chitrakathaa__/',
  instagramDmUrl: rawInstagramDmUrl || 'https://ig.me/m/chitrakathaa__',
  instagramHandle: '@chitrakathaa__',
} as const;

export const BRAND_MEDIA = {
  logoId: DRIVE_IMAGES.brand.logo.id,
  logoUrl: driveImg(DRIVE_IMAGES.brand.logo.id, 800),
  heroId: DRIVE_IMAGES.hero.id,
  heroBackgroundUrl: driveImg(DRIVE_IMAGES.hero.id, 1600),
} as const;

export const EXHIBITION_ROOMS = [
  { number: '01', id: 'home', title: 'Enter the World of Chitrakatha', phase: 'Phase 2' },
  { number: '02', id: 'our-story', title: 'The Story Behind the Art', phase: 'Phase 2' },
  { number: '03', id: 'art-forms', title: 'Explore the Art Forms', phase: 'Phase 3' },
  { number: '04', id: 'gallery', title: 'Stories on Canvas', phase: 'Phase 3' },
  { number: '05', id: 'creation', title: 'Behind the Creation', phase: 'Phase 4' },
  { number: '06', id: 'commissions', title: 'Create Your Own Story', phase: 'Phase 4' },
  { number: '07', id: 'contact', title: 'Contact', phase: 'Phase 4' },
] as const;
