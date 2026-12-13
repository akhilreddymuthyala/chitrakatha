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
    title: 'Gathering Earth, Clay & Raw Surface',
    artForm: 'Raw Materials',
    description:
      'Every piece begins before the first mark: conditioning handmade cotton sheets, sharpening fine drawing pencils, and laying out quiet contour lines on raw paper.',
    studioNote: 'Preparation slows the mind until the surface feels ready.',
    materials: ['Handmade deckle-edged paper', 'Fine ink pens & pencils', 'Prepared studio ground'],
    image: {
      driveId: DRIVE_IMAGES.creation[0].id,
      alt: DRIVE_IMAGES.creation[0].alt,
    },
  },
  {
    number: '02',
    title: 'Kalamkari Contour & Botanical Flow',
    artForm: 'Kalamkari Style',
    description:
      'Fine outlines trace lotus blooms, stems, and sacred figures across paper before layered saffron, pink, and indigo washes settle into the composition.',
    studioNote: 'A steady line breathes at the same pace as the hand holding the brush.',
    materials: ['Fine nib & detail brushes', 'Archival cotton paper', 'Layered pigment washes'],
    image: {
      driveId: DRIVE_IMAGES.creation[1].id,
      alt: DRIVE_IMAGES.creation[1].alt,
    },
  },
  {
    number: '03',
    title: 'Shaping Clay Coils & Setting Mirrors',
    artForm: 'Lippan Kaam',
    description:
      'Intricate narrative linework is anchored with crimson borders and inlaid with small geometric mirrors (abhla) that answer shifting room light.',
    studioNote: 'Relief and mirror only converse once every border settles into balance.',
    materials: ['Crimson border ground', 'Hand-cut abhla mirrors', 'Fine contour ink'],
    image: {
      driveId: DRIVE_IMAGES.creation[2].id,
      alt: DRIVE_IMAGES.creation[2].alt,
    },
  },
  {
    number: '04',
    title: 'Rhythmic Pointillist & Geometric Mapping',
    artForm: 'Dot Mandala',
    description:
      'Starting from a central symmetry axis, steady handwork builds interlacing loops, dots, and radiating petals directly across studio panels and pillars.',
    studioNote: 'Symmetry is never rushed—one pause between strokes keeps the pattern true.',
    materials: ['Symmetry grid & chalk lines', 'Fine liner brushes & styluses', 'Matte mineral paints'],
    image: {
      driveId: DRIVE_IMAGES.creation[3].id,
      alt: DRIVE_IMAGES.creation[3].alt,
    },
  },
  {
    number: '05',
    title: 'Layering Brushwork, Impasto & Dry Pastel',
    artForm: 'Canvas & Pastel',
    description:
      'Quiet tonal studies unfold through velvety dry chalk strokes on toothy paper and layered acrylic brushwork capturing dusk water and light.',
    studioNote: 'Texture holds shadow just as colour holds memory.',
    materials: ['Cotton paper & linen canvas', 'Soft pastels & charcoal', 'Studio acrylics'],
    image: {
      driveId: DRIVE_IMAGES.creation[4].id,
      alt: DRIVE_IMAGES.creation[4].alt,
    },
  },
  {
    number: '06',
    title: 'Bringing Art onto Living Walls',
    artForm: 'Wall Paintings',
    description:
      'On location, sketches scale up onto textured terracotta and lime walls—filling courtyards and living rooms with hand-painted stories.',
    studioNote: 'The story continues when an artwork becomes part of the wall itself.',
    materials: ['Exterior & interior mural paints', 'Scale layout sketches', 'Matte protective seal'],
    image: {
      driveId: DRIVE_IMAGES.creation[5].id,
      alt: DRIVE_IMAGES.creation[5].alt,
    },
  },
];
