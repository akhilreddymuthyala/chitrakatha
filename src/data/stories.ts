import { DRIVE_IMAGES } from './driveImages';
import type { CreationStage } from './types';

/**
 * Documentary creation stages for Section 05 ("Behind the Creation").
 * Uses client images from Google Drive showing studio preparation, linework,
 * hand-held works, mirror framing, geometry mapping, and wall murals.
 */
export const CREATION_STAGES: CreationStage[] = [
  {
    number: '01',
    title: 'Raw Sketch',
    artForm: 'Sketch',
    image: {
      driveId: DRIVE_IMAGES.creation[0].id,
      alt: DRIVE_IMAGES.creation[0].alt,
    },
  },
  {
    number: '02',
    title: 'Kalamkari Wash',
    artForm: 'Pigments',
    image: {
      driveId: DRIVE_IMAGES.creation[1].id,
      alt: DRIVE_IMAGES.creation[1].alt,
    },
  },
  {
    number: '03',
    title: 'Mirror Inlay',
    artForm: 'Outline',
    image: {
      driveId: DRIVE_IMAGES.creation[2].id,
      alt: DRIVE_IMAGES.creation[2].alt,
    },
  },
  {
    number: '04',
    title: 'Mandala Grid',
    artForm: 'Detail',
    image: {
      driveId: DRIVE_IMAGES.creation[3].id,
      alt: DRIVE_IMAGES.creation[3].alt,
    },
  },
  {
    number: '05',
    title: 'Tonal Layering',
    artForm: 'Colour',
    image: {
      driveId: DRIVE_IMAGES.creation[4].id,
      alt: DRIVE_IMAGES.creation[4].alt,
    },
  },
  {
    number: '06',
    title: 'Wall Finish',
    artForm: 'Finish',
    image: {
      driveId: DRIVE_IMAGES.creation[5].id,
      alt: DRIVE_IMAGES.creation[5].alt,
    },
  },
];
