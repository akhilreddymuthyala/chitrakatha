/**
 * Central Google Drive image manifest for CHITRAKATHA.
 *
 * All client images are served directly from Google Drive by default (no local copies in repo).
 * To switch to self-hosted WebP assets in `public/images/` (generated via
 * `node scripts/download-drive-images.mjs`), set `DRIVE_ALT_BASE = '/images'`.
 *
 * Verified endpoint behavior (tested 2026-12-13 via HTTP HEAD/GET on hanuman.jpeg & peacock2.jpeg):
 * - Primary: `https://lh3.googleusercontent.com/d/${id}=w${width}` -> HTTP 200 OK (image/jpeg, CORS *)
 * - Fallback 1: `https://drive.google.com/thumbnail?id=${id}&sz=w${width}` -> 302 redirect to lh3
 * - Fallback 2: `https://drive.google.com/uc?export=view&id=${id}` -> direct view fallback
 */

export const DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/1Cg2XQISAA9T5ENZGc2q8CPeICz2Ys9xO?usp=sharing';

/**
 * Single switch for self-hosted images. Leave `''` to load from Google Drive;
 * set to `'/images'` after running `node scripts/download-drive-images.mjs`.
 */
export const DRIVE_ALT_BASE = '';

export const DRIVE_WIDTHS = [480, 800, 1200, 1600] as const;

const DRIVE_FILE_LIST = [
  { id: '1zkzjHM737XFuzkAhuLm_sa7BFQnQLde5', fileName: 'logo.jpeg' },
  { id: '1UXlSY4KjteVXGLxnN_le3j8eMSxVvGYm', fileName: 'Boat.jpeg' },
  { id: '1v4QBJdY01ZyhE-u9zsm8Udnh6x9xwsaA', fileName: 'ducks.jpeg' },
  { id: '19b32L3XXXsQsypJ0-FEw0cMdHXYPmYKC', fileName: 'fishes.jpeg' },
  { id: '1G3bwg2WhdRCBumzHmKJTz7nlJIc0P4hk', fileName: 'hanuman.jpeg' },
  { id: '1DmLi581IZF0p7Q3Zt2KvtRm5i4mELsqs', fileName: 'kalynam.jpeg' },
  { id: '1vpRGtvdvSdN4-nRJ1n8JBERCrj7MxYSY', fileName: 'lordGanesh.jpeg' },
  { id: '1erqERvFMblOwyvvnIT2iMLSiBEWiiP1Y', fileName: 'lordGanesh2.jpeg' },
  { id: '1Z2wiCC2kpIwoxmChWXfX6r2ndFhLeTil', fileName: 'lordShiva.jpeg' },
  { id: '1Efy5_ZTIN40JTyiYrcjEGUibDTzWRrIe', fileName: 'mountains.jpeg' },
  { id: '1frvc8A6Nisdyu9pLm4olRcICZ-JXgU9D', fileName: 'peacock.jpeg' },
  { id: '1wRjgIDc-95DuM7r_PBrNN_0abUAMoLFX', fileName: 'peacock2.jpeg' },
  { id: '1ZLTB8_yBUM6EkYK5yiMixIDfXio9yJsP', fileName: 'PuriJaganath.jpeg' },
  { id: '1Su1Qb7GLFDj9GknmCDcyJu3h_2p7lUzo', fileName: 'shreeKirshna.jpeg' },
  { id: '1M3CGvCj_VwQOaJDyStpeDhz1OKkj1TA1', fileName: 'spiderman.jpeg' },
  { id: '1DD32eYF5ZgEbduMtKNW51kpUj2VoDkuv', fileName: 'streetlights.jpeg' },
  { id: '1p14LmIbvDx1xvYIEl61zKfmVyV6jPQPK', fileName: 'venkateshwaraSwami.jpeg' },
  { id: '1ZOKB-0gIxi-tXjn4OdtEVutF4b5EcEYt', fileName: 'wallpainting1.jpeg' },
  { id: '1pdfFif0B1UPbYW4nUArmmR1F_MFKIfCo', fileName: 'wallpainting2.jpeg' },
  { id: '1xgFCAzfAzqY-ZcuzgrQi7e0yTVvHuKdn', fileName: 'wallpainting3.jpeg' },
  { id: '1r6RoQs9o9Ia179DZQ5wKtG3WEi5FGiZT', fileName: 'wallpainting4.jpeg' },
  { id: '1x7BEnkgtAXx8PYGrn4oaK8af-sU7pArj', fileName: 'wallpainting5.jpeg' },
  { id: '13V6jyim5BCd0yKVsNy0khVxIBpdoTxqs', fileName: 'wallpainting6.jpeg' },
  { id: '18I6rwXNrpE-QwFGC2jFiau1mhOkA1IKY', fileName: 'women.jpeg' },
] as const;

const DRIVE_SLUG_BY_ID = new Map<string, string>(
  DRIVE_FILE_LIST.map((entry) => [
    entry.id,
    entry.fileName.replace(/\.[^.]+$/, ''),
  ])
);

function resolveAltBaseUrl(id: string, width: number): string | null {
  const cleanBase = DRIVE_ALT_BASE.trim().replace(/\/+$/, '');
  if (!cleanBase) return null;
  const slug = DRIVE_SLUG_BY_ID.get(id) ?? id;
  return `${cleanBase}/${slug}-${width}.webp`;
}

export function driveImg(id: string, width = 1600): string {
  const localUrl = resolveAltBaseUrl(id, width);
  if (localUrl) return localUrl;
  return `https://lh3.googleusercontent.com/d/${id}=w${width}`;
}

export function driveImgFallback(id: string, width = 1600): string {
  const localUrl = resolveAltBaseUrl(id, 1600);
  if (localUrl) return localUrl;
  return `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`;
}

export function driveImgUcFallback(id: string): string {
  const localUrl = resolveAltBaseUrl(id, 1600);
  if (localUrl) return localUrl;
  return `https://drive.google.com/uc?export=view&id=${id}`;
}

export function driveImgSrcSet(
  id: string,
  widths: readonly number[] = DRIVE_WIDTHS
): string {
  return widths.map((w) => `${driveImg(id, w)} ${w}w`).join(', ');
}

export interface DriveImageEntry {
  id: string;
  fileName: string;
  alt: string;
  aspectRatio?: 'portrait' | 'landscape' | 'square';
  isGuess?: boolean;
}

/**
 * Complete inventory of files observed in DRIVE_FOLDER_URL (24 files).
 * Plus the studio logo emblem ID from existing site configuration.
 */
export const DRIVE_FILES = {
  logo: { id: '1zkzjHM737XFuzkAhuLm_sa7BFQnQLde5', fileName: 'logo.jpeg' },
  boat: { id: '1UXlSY4KjteVXGLxnN_le3j8eMSxVvGYm', fileName: 'Boat.jpeg' },
  ducks: { id: '1v4QBJdY01ZyhE-u9zsm8Udnh6x9xwsaA', fileName: 'ducks.jpeg' },
  fishes: { id: '19b32L3XXXsQsypJ0-FEw0cMdHXYPmYKC', fileName: 'fishes.jpeg' },
  hanuman: { id: '1G3bwg2WhdRCBumzHmKJTz7nlJIc0P4hk', fileName: 'hanuman.jpeg' },
  kalynam: { id: '1DmLi581IZF0p7Q3Zt2KvtRm5i4mELsqs', fileName: 'kalynam.jpeg' },
  lordGanesh: { id: '1vpRGtvdvSdN4-nRJ1n8JBERCrj7MxYSY', fileName: 'lordGanesh.jpeg' },
  lordGanesh2: { id: '1erqERvFMblOwyvvnIT2iMLSiBEWiiP1Y', fileName: 'lordGanesh2.jpeg' },
  lordShiva: { id: '1Z2wiCC2kpIwoxmChWXfX6r2ndFhLeTil', fileName: 'lordShiva.jpeg' },
  mountains: { id: '1Efy5_ZTIN40JTyiYrcjEGUibDTzWRrIe', fileName: 'mountains.jpeg' },
  peacock: { id: '1frvc8A6Nisdyu9pLm4olRcICZ-JXgU9D', fileName: 'peacock.jpeg' },
  peacock2: { id: '1wRjgIDc-95DuM7r_PBrNN_0abUAMoLFX', fileName: 'peacock2.jpeg' },
  puriJaganath: { id: '1ZLTB8_yBUM6EkYK5yiMixIDfXio9yJsP', fileName: 'PuriJaganath.jpeg' },
  shreeKirshna: { id: '1Su1Qb7GLFDj9GknmCDcyJu3h_2p7lUzo', fileName: 'shreeKirshna.jpeg' },
  spiderman: { id: '1M3CGvCj_VwQOaJDyStpeDhz1OKkj1TA1', fileName: 'spiderman.jpeg' },
  streetlights: { id: '1DD32eYF5ZgEbduMtKNW51kpUj2VoDkuv', fileName: 'streetlights.jpeg' },
  venkateshwaraSwami: {
    id: '1p14LmIbvDx1xvYIEl61zKfmVyV6jPQPK',
    fileName: 'venkateshwaraSwami.jpeg',
  },
  wallpainting1: { id: '1ZOKB-0gIxi-tXjn4OdtEVutF4b5EcEYt', fileName: 'wallpainting1.jpeg' },
  wallpainting2: { id: '1pdfFif0B1UPbYW4nUArmmR1F_MFKIfCo', fileName: 'wallpainting2.jpeg' },
  wallpainting3: { id: '1xgFCAzfAzqY-ZcuzgrQi7e0yTVvHuKdn', fileName: 'wallpainting3.jpeg' },
  wallpainting4: { id: '1r6RoQs9o9Ia179DZQ5wKtG3WEi5FGiZT', fileName: 'wallpainting4.jpeg' },
  wallpainting5: { id: '1x7BEnkgtAXx8PYGrn4oaK8af-sU7pArj', fileName: 'wallpainting5.jpeg' },
  wallpainting6: { id: '13V6jyim5BCd0yKVsNy0khVxIBpdoTxqs', fileName: 'wallpainting6.jpeg' },
  women: { id: '18I6rwXNrpE-QwFGC2jFiau1mhOkA1IKY', fileName: 'women.jpeg' },
} as const;

export const DRIVE_IMAGES = {
  brand: {
    logo: {
      id: DRIVE_FILES.logo.id,
      fileName: DRIVE_FILES.logo.fileName,
      alt: 'Chitrakatha studio emblem',
      aspectRatio: 'square' as const,
    },
  },
  hero: {
    id: DRIVE_FILES.hanuman.id,
    fileName: DRIVE_FILES.hanuman.fileName,
    alt: 'Hand-drawn black ink linework study of Panchamukhi Hanuman on deckle-edged handmade paper with a drawing pencil',
    aspectRatio: 'landscape' as const,
  },
  ourStory: {
    id: DRIVE_FILES.peacock2.id,
    fileName: DRIVE_FILES.peacock2.fileName,
    alt: 'Intricate white-on-copper hand-drawn peacock artwork with ornamental paisley and floral filigree',
    aspectRatio: 'portrait' as const,
  },
  artForms: {
    kalamkari: {
      id: DRIVE_FILES.lordGanesh.id,
      fileName: DRIVE_FILES.lordGanesh.fileName,
      alt: 'Hand-painted Kalamkari-style Lord Ganesha composition framed with miniature elephant and floral borders',
      aspectRatio: 'portrait' as const,
    },
    lippan: {
      id: DRIVE_FILES.kalynam.id,
      fileName: DRIVE_FILES.kalynam.fileName,
      alt: 'Traditional sacred Kalyanam ink linework framed inside a hand-set geometric mirror border on deep crimson',
      aspectRatio: 'landscape' as const,
      isGuess: true,
    },
    dotMandala: {
      id: DRIVE_FILES.wallpainting3.id,
      fileName: DRIVE_FILES.wallpainting3.fileName,
      alt: 'Symmetrical geometric mandala and kolam linework painted in terracotta red on a cream architectural pillar',
      aspectRatio: 'portrait' as const,
      isGuess: true,
    },
    canvas: {
      id: DRIVE_FILES.mountains.id,
      fileName: DRIVE_FILES.mountains.fileName,
      alt: 'Stretched canvas landscape painting showing dusk mountains, a tranquil blue lake, and a warm glowing tent',
      aspectRatio: 'landscape' as const,
    },
    pastel: {
      id: DRIVE_FILES.women.id,
      fileName: DRIVE_FILES.women.fileName,
      alt: 'Luminous white dry pastel study of an Indian woman and lotus flower on deep black textured paper',
      aspectRatio: 'portrait' as const,
    },
    wall: {
      id: DRIVE_FILES.wallpainting1.id,
      fileName: DRIVE_FILES.wallpainting1.fileName,
      alt: 'Hand-painted outdoor terracotta courtyard wall mural depicting village trees, bullock cart, and folk huts in white',
      aspectRatio: 'landscape' as const,
    },
    diyAcrylic: {
      id: DRIVE_FILES.spiderman.id,
      fileName: DRIVE_FILES.spiderman.fileName,
      alt: 'Two hand-painted square acrylic canvas panels with crisp graphic linework in red and black',
      aspectRatio: 'landscape' as const,
      isGuess: true,
    },
  },
  creation: [
    {
      id: DRIVE_FILES.hanuman.id,
      fileName: DRIVE_FILES.hanuman.fileName,
      alt: 'Fine ink linework in progress on textured deckle-edged handmade paper with drawing pencil',
      aspectRatio: 'landscape' as const,
    },
    {
      id: DRIVE_FILES.shreeKirshna.id,
      fileName: DRIVE_FILES.shreeKirshna.fileName,
      alt: 'Hands holding a painted Shree Krishna composition surrounded by blooming pink lotuses',
      aspectRatio: 'portrait' as const,
    },
    {
      id: DRIVE_FILES.kalynam.id,
      fileName: DRIVE_FILES.kalynam.fileName,
      alt: 'Kalamkari-inspired narrative drawing bordered with hand-placed geometric mirrors on crimson',
      aspectRatio: 'landscape' as const,
      isGuess: true,
    },
    {
      id: DRIVE_FILES.wallpainting3.id,
      fileName: DRIVE_FILES.wallpainting3.fileName,
      alt: 'Symmetrical mandala and kolam geometry hand-drawn directly onto a cream studio pillar',
      aspectRatio: 'portrait' as const,
      isGuess: true,
    },
    {
      id: DRIVE_FILES.ducks.id,
      fileName: DRIVE_FILES.ducks.fileName,
      alt: 'Monochrome charcoal and soft-pastel tonal shading of two ducks across rippled dark water',
      aspectRatio: 'portrait' as const,
    },
    {
      id: DRIVE_FILES.wallpainting2.id,
      fileName: DRIVE_FILES.wallpainting2.fileName,
      alt: 'Close-up of hand-painted white folk motifs and village architecture on a terracotta courtyard wall',
      aspectRatio: 'landscape' as const,
    },
  ],
  gallery: [
    {
      slotKey: 'lordGanesh',
      id: DRIVE_FILES.lordGanesh.id,
      fileName: DRIVE_FILES.lordGanesh.fileName,
      alt: 'Hand-painted Lord Ganesha framed with traditional folk elephant and floral borders',
      aspectRatio: 'portrait' as const,
    },
    {
      slotKey: 'kalynam',
      id: DRIVE_FILES.kalynam.id,
      fileName: DRIVE_FILES.kalynam.fileName,
      alt: 'Sacred Kalyanam narrative ink drawing framed by a hand-set mirror border',
      aspectRatio: 'landscape' as const,
    },
    {
      slotKey: 'peacock',
      id: DRIVE_FILES.peacock.id,
      fileName: DRIVE_FILES.peacock.fileName,
      alt: 'Peacock perched on a sandstone balcony beneath an ornate scalloped arch',
      aspectRatio: 'portrait' as const,
    },
    {
      slotKey: 'mountains',
      id: DRIVE_FILES.mountains.id,
      fileName: DRIVE_FILES.mountains.fileName,
      alt: 'Acrylic canvas painting of twilight mountains, lakeside reflections, and a warm tent',
      aspectRatio: 'landscape' as const,
    },
    {
      slotKey: 'boat',
      id: DRIVE_FILES.boat.id,
      fileName: DRIVE_FILES.boat.fileName,
      alt: 'Acrylic painting of wooden boats drifting past lotus blooms in deep blue water',
      aspectRatio: 'portrait' as const,
    },
    {
      slotKey: 'women',
      id: DRIVE_FILES.women.id,
      fileName: DRIVE_FILES.women.fileName,
      alt: 'White pastel portrait of a classical Indian woman beside a lotus on black paper',
      aspectRatio: 'portrait' as const,
    },
    {
      slotKey: 'ducks',
      id: DRIVE_FILES.ducks.id,
      fileName: DRIVE_FILES.ducks.fileName,
      alt: 'Monochrome soft-pastel water study of two ducks in gentle ripples',
      aspectRatio: 'portrait' as const,
    },
    {
      slotKey: 'spiderman',
      id: DRIVE_FILES.spiderman.id,
      fileName: DRIVE_FILES.spiderman.fileName,
      alt: 'Two hand-painted square acrylic canvas panels with crisp crimson and charcoal linework',
      aspectRatio: 'landscape' as const,
    },
    {
      slotKey: 'wallpainting1',
      id: DRIVE_FILES.wallpainting1.id,
      fileName: DRIVE_FILES.wallpainting1.fileName,
      alt: 'Full terracotta courtyard wall mural with white folk village life and tree motifs',
      aspectRatio: 'landscape' as const,
    },
    {
      slotKey: 'wallpainting3',
      id: DRIVE_FILES.wallpainting3.id,
      fileName: DRIVE_FILES.wallpainting3.fileName,
      alt: 'Architectural pillar painted with symmetrical terracotta mandala and kolam linework',
      aspectRatio: 'portrait' as const,
    },
    {
      slotKey: 'wallpainting5',
      id: DRIVE_FILES.wallpainting5.id,
      fileName: DRIVE_FILES.wallpainting5.fileName,
      alt: 'Exterior cream boundary wall painted with a terracotta tree of life and sacred bull',
      aspectRatio: 'square' as const,
    },
  ],
  extras: {
    lordGanesh2: {
      id: DRIVE_FILES.lordGanesh2.id,
      fileName: DRIVE_FILES.lordGanesh2.fileName,
      alt: 'Vibrant blue and ochre Lord Ganesha painting accented with peacock feathers',
      aspectRatio: 'portrait' as const,
    },
    lordShiva: {
      id: DRIVE_FILES.lordShiva.id,
      fileName: DRIVE_FILES.lordShiva.fileName,
      alt: 'Acrylic painting of Lord Shiva beneath a starry night sky and crescent moon',
      aspectRatio: 'portrait' as const,
    },
    fishes: {
      id: DRIVE_FILES.fishes.id,
      fileName: DRIVE_FILES.fishes.fileName,
      alt: 'Koi fish swimming among green lily pads and river pebbles on paper',
      aspectRatio: 'portrait' as const,
    },
    streetlights: {
      id: DRIVE_FILES.streetlights.id,
      fileName: DRIVE_FILES.streetlights.fileName,
      alt: 'Evening streetlights glowing against a dusk sky framed by tree branches',
      aspectRatio: 'landscape' as const,
    },
    puriJaganath: {
      id: DRIVE_FILES.puriJaganath.id,
      fileName: DRIVE_FILES.puriJaganath.fileName,
      alt: 'Traditional painting of Lord Jagannath crowned with peacock feathers',
      aspectRatio: 'portrait' as const,
    },
    venkateshwaraSwami: {
      id: DRIVE_FILES.venkateshwaraSwami.id,
      fileName: DRIVE_FILES.venkateshwaraSwami.fileName,
      alt: 'Devotional painting of Lord Venkateshwara Swami framed in an ornamental golden arch',
      aspectRatio: 'portrait' as const,
    },
    wallpainting4: {
      id: DRIVE_FILES.wallpainting4.id,
      fileName: DRIVE_FILES.wallpainting4.fileName,
      alt: 'Ganesha sculpture framed by an arched wall with hand-painted lotus motifs',
      aspectRatio: 'square' as const,
    },
    wallpainting6: {
      id: DRIVE_FILES.wallpainting6.id,
      fileName: DRIVE_FILES.wallpainting6.fileName,
      alt: 'Long exterior wall mural combining geometric kolam lattices and folk friezes',
      aspectRatio: 'square' as const,
    },
  },
} as const;
