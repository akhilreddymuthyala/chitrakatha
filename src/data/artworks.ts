import { DRIVE_IMAGES } from './driveImages';
import { CATEGORY_LABELS, type Artwork } from './types';

/**
 * Curated exhibition works for Stories on Canvas (Vedika 04).
 * No artist attribution is attached to individual artworks.
 * TODO(client): Confirm exact artwork titles and paper/canvas sizes (A5-A1) for each Drive file.
 */
export const ARTWORKS: Artwork[] = [
  {
    id: 'art-lord-ganesh',
    slug: 'lord-ganesha-folk-border',
    title: 'Lord Ganesha in Folk Border', // TODO(client): Confirm exact artwork title (lordGanesh.jpeg)
    artFormSlug: 'kalamkari',
    artFormLabel: 'Kalamkari Style',
    category: 'studio',
    categoryLabel: CATEGORY_LABELS.studio.singular,
    medium: 'Hand-drawn ink and mineral-toned pigments on paper',
    region: 'Kalamkari-inspired narrative border',
    classification: 'Traditional & Contemporary Adaptation',
    shortStory:
      'Warm ochre Ganesha framed by miniature elephants and floral borders.',
    backstory:
      'Painted with fine border detailing, this piece pairs a serene central Ganesha motif with layered geometric triangles and rhythmic elephant friezes.',
    culturalBackground:
      'Draws on temple-border visual pacing and devotional iconography translated for quiet indoor studio display.',
    materialsAndTechniques: [
      'Archival cotton paper',
      'Fine ink contour linework',
      'Ochre, vermilion & indigo brushwork',
    ],
    size: 'A3', // TODO(client): Confirm size (A5-A1)
    dimensions: 'A3',
    framingInfo: 'Suitable for studio display or matted wall framing.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[0].id,
      alt: DRIVE_IMAGES.gallery[0].alt,
      aspectRatio: 'portrait',
    },
    processImages: [
      {
        driveId: DRIVE_IMAGES.extras.lordGanesh2.id,
        alt: DRIVE_IMAGES.extras.lordGanesh2.alt,
        caption: 'Companion study: Lord Ganesha in vibrant indigo and gold.',
      },
    ],
  },
  {
    id: 'art-sacred-kalyanam',
    slug: 'sacred-kalyanam-mirror-border',
    title: 'Sacred Kalyanam in Mirror Border', // TODO(client): Confirm exact artwork title (kalynam.jpeg)
    artFormSlug: 'lippan-kaam',
    artFormLabel: 'Lippan Kaam',
    category: 'studio',
    categoryLabel: CATEGORY_LABELS.studio.singular,
    medium: 'Fine ink linework framed with hand-set mirror border on crimson ground',
    region: 'Kalamkari & Mirror-Work Adaptation',
    classification: 'Traditional & Contemporary Adaptation',
    shortStory:
      'Ceremonial ink linework under a mandapa arch with mirror borders.',
    backstory:
      'Combines patient narrative ink drawing with a deep madder-red border inlaid with hand-placed abhla mirrors that catch ambient daylight.',
    culturalBackground:
      'Bridges South Indian narrative pen-drawing traditions with Western Indian mirror-inlay framing.',
    materialsAndTechniques: [
      'Cotton paper & archival ink',
      'Deep crimson matte border',
      'Hand-set geometric mirrors',
    ],
    size: 'A3', // TODO(client): Confirm size (A5-A1)
    dimensions: 'A3',
    framingInfo: 'Framed studio or wall-mounted presentation.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[1].id,
      alt: DRIVE_IMAGES.gallery[1].alt,
      aspectRatio: 'landscape',
    },
    processImages: [],
  },
  {
    id: 'art-peacock-arch',
    slug: 'peacock-under-scalloped-arch',
    title: 'Peacock Under the Scalloped Arch', // TODO(client): Confirm exact artwork title (peacock.jpeg)
    artFormSlug: 'kalamkari',
    artFormLabel: 'Kalamkari Style',
    category: 'studio',
    categoryLabel: CATEGORY_LABELS.studio.singular,
    medium: 'Ink and rich pigment washes on textured paper',
    region: 'Heritage Ornamental Study',
    classification: 'Traditional & Contemporary Adaptation',
    shortStory:
      'Emerald peacock resting on a carved balcony beneath a scalloped arch.',
    backstory:
      'Framed by deep indigo foliage and delicate gold-ochre scalloped lines, this study celebrates the regal poise of the peacock motif.',
    culturalBackground:
      'Inspired by classical Rajasthani and Deccan miniature archways paired with folk botanical patterns.',
    materialsAndTechniques: [
      'Textured cotton paper',
      'Layered indigo and emerald pigments',
      'Fine brush detailing',
    ],
    size: 'A4', // TODO(client): Confirm size (A5-A1)
    dimensions: 'A4',
    framingInfo: 'Ideal as a framed studio accent or study desk piece.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[2].id,
      alt: DRIVE_IMAGES.gallery[2].alt,
      aspectRatio: 'portrait',
    },
    processImages: [],
  },
  {
    id: 'art-twilight-mountains',
    slug: 'twilight-over-mountain-lake',
    title: 'Twilight Over Mountain Lake', // TODO(client): Confirm exact artwork title (mountains.jpeg)
    artFormSlug: 'canvas-painting',
    artFormLabel: 'Canvas Painting',
    category: 'studio',
    categoryLabel: CATEGORY_LABELS.studio.singular,
    medium: 'Acrylic on stretched canvas',
    region: 'Studio Fine Art',
    classification: 'Studio Fine Art',
    shortStory:
      'Dusk settles over blue mountain ridges and a glowing lakeside tent.',
    backstory:
      'Layered acrylic brushwork captures the fleeting warmth of sunset gold meeting cool twilight blues across calm water.',
    culturalBackground:
      'Contemporary landscape painting focused on quiet atmospheric colour transitions.',
    materialsAndTechniques: [
      'Stretched cotton canvas',
      'Layered acrylic glazing',
      'Fine grass & reflection brushwork',
    ],
    size: 'A3', // TODO(client): Confirm size (A5-A1)
    dimensions: 'A3',
    framingInfo: 'Gallery-wrapped edges; ready for shelf or wall display.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[3].id,
      alt: DRIVE_IMAGES.gallery[3].alt,
      aspectRatio: 'landscape',
    },
    processImages: [],
  },
  {
    id: 'art-lotus-boats',
    slug: 'lotus-waters-wooden-boats',
    title: 'Lotus Waters and Wooden Boats', // TODO(client): Confirm exact artwork title (Boat.jpeg)
    artFormSlug: 'canvas-painting',
    artFormLabel: 'Canvas Painting',
    category: 'studio',
    categoryLabel: CATEGORY_LABELS.studio.singular,
    medium: 'Acrylic painting on canvas board',
    region: 'Studio Fine Art',
    classification: 'Studio Fine Art',
    shortStory:
      'Three weathered wooden boats drifting past pink lotuses on calm water.',
    backstory:
      'Built with rich cobalt ripples and warm timber tones, evoking the unhurried stillness of morning backwaters.',
    culturalBackground:
      'Explores water reflections and rural river-craft memory in studio acrylic.',
    materialsAndTechniques: [
      'Primed canvas panel',
      'Acrylic layering',
      'Textured wood-grain highlights',
    ],
    size: 'A4', // TODO(client): Confirm size (A5-A1)
    dimensions: 'A4',
    framingInfo: 'Compact studio scale; suitable for wooden easel or frame.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[4].id,
      alt: DRIVE_IMAGES.gallery[4].alt,
      aspectRatio: 'portrait',
    },
    processImages: [
      {
        driveId: DRIVE_IMAGES.extras.fishes.id,
        alt: DRIVE_IMAGES.extras.fishes.alt,
        caption: 'Water study companion: koi fish among lotus pads.',
      },
    ],
  },
  {
    id: 'art-classical-grace',
    slug: 'classical-grace-dark-paper',
    title: 'Classical Grace on Dark Paper', // TODO(client): Confirm exact artwork title (women.jpeg)
    artFormSlug: 'pastel-drawing',
    artFormLabel: 'Pastel Drawing',
    category: 'studio',
    categoryLabel: CATEGORY_LABELS.studio.singular,
    medium: 'White dry pastel and charcoal pencil on black paper',
    region: 'Studio Fine Art',
    classification: 'Studio Fine Art',
    shortStory:
      'Delicate white pastel highlights illuminate traditional jewellery and a lotus.',
    backstory:
      'Working in reverse tonal light on deep black paper, every gentle smudge and fine highlight carves luminous grace out of shadow.',
    culturalBackground:
      'Honours classical Indian portraiture and chiaroscuro dry-pastel study.',
    materialsAndTechniques: [
      'Deep black textured rag paper',
      'Soft white pastel & charcoal',
      'Fingertip tonal blending',
    ],
    size: 'A4', // TODO(client): Confirm size (A5-A1)
    dimensions: 'A4',
    framingInfo: 'Mounted beneath protective glass for studio or wall display.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[5].id,
      alt: DRIVE_IMAGES.gallery[5].alt,
      aspectRatio: 'portrait',
    },
    processImages: [],
  },
  {
    id: 'art-still-ripples',
    slug: 'still-ripples-at-dusk',
    title: 'Still Ripples at Dusk', // TODO(client): Confirm exact artwork title (ducks.jpeg)
    artFormSlug: 'pastel-drawing',
    artFormLabel: 'Pastel Drawing',
    category: 'studio',
    categoryLabel: CATEGORY_LABELS.studio.singular,
    medium: 'Monochrome soft pastel & charcoal on textured paper',
    region: 'Studio Fine Art',
    classification: 'Studio Fine Art',
    shortStory:
      'Two ducks gliding across silver concentric ripples at dusk.',
    backstory:
      'A study in restraint—using only soft black and white dry pigment to capture the shimmer of late evening light across dark water.',
    culturalBackground:
      'Minimalist tonal nature drawing focused on light reflection and calm movement.',
    materialsAndTechniques: [
      'Textured drawing paper',
      'Soft pastel & compressed charcoal',
      'Concentric dry-brush blending',
    ],
    size: 'A4', // TODO(client): Confirm size (A5-A1)
    dimensions: 'A4',
    framingInfo: 'Compact studio frame ready.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[6].id,
      alt: DRIVE_IMAGES.gallery[6].alt,
      aspectRatio: 'portrait',
    },
    processImages: [],
  },
  {
    id: 'art-crimson-web',
    slug: 'crimson-web-studio-duo',
    title: 'Crimson Web Studio Duo', // TODO(client): Confirm exact artwork title (spiderman.jpeg)
    artFormSlug: 'diy-acrylic',
    artFormLabel: 'DIY Acrylic Painting',
    category: 'studio',
    categoryLabel: CATEGORY_LABELS.studio.singular,
    medium: 'Acrylic paint on paired square canvas panels',
    region: 'Guided Acrylic & Custom Studio',
    classification: 'Spatial & Participatory Practice',
    shortStory:
      'Paired crimson and charcoal acrylic panels with crisp radial linework.',
    backstory:
      'Demonstrates how clean pre-sketched radial geometry and vibrant acrylic fills create striking small-format studio gifts and DIY projects.',
    culturalBackground:
      'Contemporary participatory acrylic practice open to custom themes and small-space display.',
    materialsAndTechniques: [
      'Primed square cotton canvases',
      'Opaque matte acrylic pigments',
      'Fine liner brushwork',
    ],
    size: 'A5', // TODO(client): Confirm size (A5-A1)
    dimensions: 'A5 (paired panels)',
    framingInfo: 'Freestanding shelf or desk display.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[7].id,
      alt: DRIVE_IMAGES.gallery[7].alt,
      aspectRatio: 'landscape',
    },
    processImages: [],
  },
  {
    id: 'art-courtyard-village-mural',
    slug: 'courtyard-folk-village-mural',
    title: 'Courtyard Folk Village Mural', // TODO(client): Confirm exact artwork title (wallpainting1.jpeg)
    artFormSlug: 'wall-paintings',
    artFormLabel: 'Wall Paintings',
    category: 'wall-painting',
    categoryLabel: CATEGORY_LABELS['wall-painting'].singular,
    medium: 'Weather-resistant exterior mineral & acrylic mural paint on terracotta wall',
    region: 'Site-Specific Courtyard Mural',
    classification: 'Spatial & Participatory Practice',
    shortStory:
      'Terracotta courtyard wall painted with white folk trees and village homes.',
    backstory:
      'Hand-painted across adjoining garden walls, the narrative wraps around planters and seating to turn an everyday courtyard into a living folk story.',
    culturalBackground:
      'Inspired by Warli and rural Indian wall-painting traditions adapted for outdoor residential and community spaces.',
    materialsAndTechniques: [
      'Terracotta mineral base coat',
      'Freehand white acrylic mural brushwork',
      'Exterior matte protective seal',
    ],
    size: 'Custom wall',
    dimensions: 'Custom to wall dimensions',
    framingInfo: 'Painted directly on interior or exterior architectural walls.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[8].id,
      alt: DRIVE_IMAGES.gallery[8].alt,
      aspectRatio: 'landscape',
    },
    processImages: [
      {
        driveId: DRIVE_IMAGES.creation[5].id,
        alt: DRIVE_IMAGES.creation[5].alt,
        caption: 'Detail of folk figures and thatched roof linework on terracotta ground.',
      },
      {
        driveId: DRIVE_IMAGES.extras.wallpainting6.id,
        alt: DRIVE_IMAGES.extras.wallpainting6.alt,
        caption: 'Extended boundary wall frieze pairing geometric borders and narrative bands.',
      },
    ],
  },
  {
    id: 'art-kolam-pillar-motif',
    slug: 'kolam-mandala-pillar-motif',
    title: 'Kolam & Mandala Pillar Motif', // TODO(client): Confirm exact artwork title (wallpainting3.jpeg)
    artFormSlug: 'dot-mandala',
    artFormLabel: 'Dot Mandala Art (Pointillism)',
    category: 'wall-painting',
    categoryLabel: CATEGORY_LABELS['wall-painting'].singular,
    medium: 'Terracotta-toned mineral pigment linework on cream masonry pillar',
    region: 'Site-Specific Architectural Motif',
    classification: 'Contemporary Practice',
    shortStory:
      'Symmetrical kolam and mandala geometry wrapping around an architectural pillar.',
    backstory:
      'Mapped symmetrically across intersecting pillar faces so geometric petals and corner borders greet visitors from every angle.',
    culturalBackground:
      'Combines South Indian threshold kolam geometry with meditative mandala symmetry.',
    materialsAndTechniques: [
      'Matte architectural masonry paint',
      'Grid & symmetry axis mapping',
      'Steady fine-tip mural brushwork',
    ],
    size: 'Custom wall',
    dimensions: 'Custom to pillar or wall dimensions',
    framingInfo: 'Hand-painted directly onto columns, niches, or entryways.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[9].id,
      alt: DRIVE_IMAGES.gallery[9].alt,
      aspectRatio: 'portrait',
    },
    processImages: [
      {
        driveId: DRIVE_IMAGES.extras.wallpainting4.id,
        alt: DRIVE_IMAGES.extras.wallpainting4.alt,
        caption: 'Companion archway wall painting framing a terracotta Ganesha.',
      },
    ],
  },
  {
    id: 'art-tree-of-life-nandi',
    slug: 'tree-of-life-sacred-nandi-wall',
    title: 'Tree of Life & Sacred Nandi Wall', // TODO(client): Confirm exact artwork title (wallpainting5.jpeg)
    artFormSlug: 'wall-paintings',
    artFormLabel: 'Wall Paintings',
    category: 'wall-painting',
    categoryLabel: CATEGORY_LABELS['wall-painting'].singular,
    medium: 'Terracotta red mural pigment on breathable cream exterior wall',
    region: 'Site-Specific Architectural Mural',
    classification: 'Spatial & Participatory Practice',
    shortStory:
      'Flourishing Tree of Life sheltering a bull within leaf borders.',
    backstory:
      'Designed specifically around the ventilated latticework of an outdoor boundary wall, balancing open negative space with bold terracotta silhouettes.',
    culturalBackground:
      'Honours classical Indian Tree-of-Life symbolism and auspicious threshold motifs.',
    materialsAndTechniques: [
      'Exterior breathable wall primer',
      'Single-pigment terracotta mural brushwork',
      'Botanical border framing',
    ],
    size: 'Custom wall',
    dimensions: 'Custom to wall dimensions',
    framingInfo: 'Site-specific commission painted directly on location.',
    primaryImage: {
      driveId: DRIVE_IMAGES.gallery[10].id,
      alt: DRIVE_IMAGES.gallery[10].alt,
      aspectRatio: 'square',
    },
    processImages: [],
  },
];
