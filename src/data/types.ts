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

export type ArtworkCategory = 'tabletop' | 'wall-painting';

export interface Artwork {
  id: string;
  slug: string;
  title: string;
  artFormSlug: string;
  artFormLabel: string;
  category: ArtworkCategory;
  categoryLabel: 'Tabletop Painting' | 'Wall Painting';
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
  description: string;
  studioNote: string;
  materials: string[];
  image: DriveMediaRef;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
}
