export type ArtFormClassification =
  | 'Traditional Practice'
  | 'Traditional & Contemporary Adaptation'
  | 'Contemporary Practice'
  | 'Studio Fine Art'
  | 'Spatial & Participatory Practice';

export interface DriveMediaRef {
  driveId: string;
  alt: string;
}

export interface ArtForm {
  id: string;
  slug: string;
  number: string;
  title: string;
  classification: ArtFormClassification;
  shortIntro: string;
  detailedStory: string;
  culturalContext: string;
  materials: string[];
  techniques: string[];
  region?: string;
  image: DriveMediaRef;
}

export type ArtworkCategory = 'studio' | 'wall-painting';

export const CATEGORY_LABELS = {
  studio: {
    plural: 'Studio Paintings',
    singular: 'Studio Painting',
    short: 'Studio',
    optionLabel: 'Studio painting',
  },
  'wall-painting': {
    plural: 'Wall Paintings',
    singular: 'Wall Painting',
    short: 'Wall',
    optionLabel: 'Wall painting',
  },
} as const;

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  artFormSlug: string;
  artFormLabel: string;
  category: ArtworkCategory;
  categoryLabel: (typeof CATEGORY_LABELS)[ArtworkCategory]['singular'];
  medium: string;
  region?: string;
  classification: ArtFormClassification;
  shortStory: string;
  backstory: string;
  culturalBackground: string;
  materialsAndTechniques: string[];
  size?: string;
  dimensions: string;
  framingInfo: string;
  primaryImage: DriveMediaRef & {
    aspectRatio: 'portrait' | 'landscape' | 'square';
  };
  processImages: Array<
    DriveMediaRef & {
      caption: string;
    }
  >;
}

export interface CreationStage {
  number: string;
  title: string;
  artForm: string;
  image: DriveMediaRef;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
}
