import { DRIVE_IMAGES } from './driveImages';
import type { ArtForm } from './types';

/**
 * Seven artistic expressions showcased at Chitrakatha.
 */
export const ART_FORMS: ArtForm[] = [
  {
    id: 'kalamkari',
    slug: 'kalamkari',
    number: '01',
    title: 'Kalamkari Style',
    classification: 'Traditional & Contemporary Adaptation',
    shortIntro:
      'Hand-drawn and block-printed textile narratives rooted in natural dyes, botanical motifs, and storytelling.',
    detailedStory:
      'Traditional Kalamkari—literally "pen work" (kalam meaning pen, kari meaning craft)—evolved in Andhra Pradesh and Telangana, notably through freehand Srikalahasti drawing and block-printed Machilipatnam textiles. At Chitrakatha, we honour classical natural-dye textile traditions while clearly distinguishing contemporary Kalamkari-inspired compositions painted on archival cotton paper and studio linen.',
    culturalContext:
      'Classical Kalamkari relies on bamboo pens and mordants prepared from jaggery, iron, and alum alongside botanical indigo, madder root, and myrobalan. Modern studio adaptations preserve the fine botanical line grammar and narrative cadence using archival pigments.',
    materials: [
      'Bamboo kalam or fine archival nib',
      'Natural indigo, madder, myrobalan (or archival pigment)',
      'Raw handloom cotton & handmade rag paper',
    ],
    techniques: [
      'Freehand narrative contour drawing',
      'Mordant painting and resist dyeing',
      'Layered botanical fill and border framing',
    ],
    region: 'Andhra Pradesh & Telangana (traditional lineage)',
    image: {
      driveId: DRIVE_IMAGES.artForms.kalamkari.id,
      alt: DRIVE_IMAGES.artForms.kalamkari.alt,
    },
  },
  {
    id: 'lippan-kaam',
    slug: 'lippan-kaam',
    number: '02',
    title: 'Lippan Kaam',
    classification: 'Traditional & Contemporary Adaptation',
    shortIntro:
      'Mud-and-mirror relief craft of Kutch, where hand-rolled clay geometry catches daylight through inlaid mirrors.',
    detailedStory:
      'Rooted in the desert region of Kutch, Gujarat—traditionally adorning the interior and exterior walls of circular bhunga homes—Lippan Kaam pairs local clay with small hand-cut mirrors (abhla). The sculpted ridges naturally diffuse heat while scattered mirrors reflect sparse ambient light across quiet rooms. Studio panels translate this tactile architectural craft into framed works.',
    culturalContext:
      'Practised across communities in Kutch, Gujarat, where geometric precision, peacocks, and floral lattices celebrate harmony between earthen architecture and desert light.',
    materials: [
      'Natural clay or archival terracotta relief compound',
      'Hand-cut round and diamond mirrors (abhla)',
      'Seasoned wood panel & matte mineral lime wash',
    ],
    techniques: [
      'Hand-rolled clay coil sculpting',
      'Radial & chevron symmetry mapping',
      'Precision mirror inlay and surface finishing',
    ],
    region: 'Kutch, Gujarat',
    image: {
      driveId: DRIVE_IMAGES.artForms.lippan.id,
      alt: DRIVE_IMAGES.artForms.lippan.alt,
    },
  },
  {
    id: 'dot-mandala',
    slug: 'dot-mandala',
    number: '03',
    title: 'Dot Mandala Art (Pointillism)',
    classification: 'Contemporary Practice',
    shortIntro:
      'Meditative concentric compositions built dot by dot with disciplined rhythm, symmetry, and tonal balance.',
    detailedStory:
      'Contemporary Dot Mandala art is a modern pointillist decorative practice inspired by circular mandala geometry and steady, rhythmic dot placement. Rather than claiming ancient lineage for modern acrylic dotting, Chitrakatha presents it transparently as a contemporary meditative studio expression informed by classical concentric symmetry.',
    culturalContext:
      'While sacred mandalas hold centuries-old philosophical roots across South Asian and Himalayan traditions, modern acrylic pointillist mandalas emerged as a contemporary craft focused on stillness and geometric rhythm.',
    materials: [
      'Matte-primed hardwood or linen panel',
      'High-pigment archival acrylics',
      'Graduated steel and bamboo dotting styluses',
    ],
    techniques: [
      'Compass & radial axis grid construction',
      'Graduated dot-size progression',
      'Concentric colour-temperature harmonies',
    ],
    image: {
      driveId: DRIVE_IMAGES.artForms.dotMandala.id,
      alt: DRIVE_IMAGES.artForms.dotMandala.alt,
    },
  },
  {
    id: 'canvas-painting',
    slug: 'canvas-painting',
    number: '04',
    title: 'Canvas Painting',
    classification: 'Studio Fine Art',
    shortIntro:
      'Original oil and acrylic compositions capturing architectural memory, monsoon light, colour, and human feeling.',
    detailedStory:
      'Canvas painting at Chitrakatha brings forward contemporary studio voices who work with tactile brushwork, earthy Indian mineral palettes, and quiet narrative scenes—from sunlit sandstone courtyards to twilight lakes and lotus waters.',
    culturalContext:
      'Situated within modern Indian studio painting, balancing personal visual storytelling with timeless pigments like raw umber, ochre, burnt sienna, and deep indigo.',
    materials: [
      'Gallery-wrapped cotton and linen canvas',
      'Artist-grade oils and archival acrylics',
      'Palette knives and natural bristle brushes',
    ],
    techniques: [
      'Tonal underpainting and transparent glazing',
      'Textured impasto palette-knife strokes',
      'Warm-cool shadow interplay',
    ],
    image: {
      driveId: DRIVE_IMAGES.artForms.canvas.id,
      alt: DRIVE_IMAGES.artForms.canvas.alt,
    },
  },
  {
    id: 'pastel-drawing',
    slug: 'pastel-drawing',
    number: '05',
    title: 'Pastel Drawing',
    classification: 'Studio Fine Art',
    shortIntro:
      'Pure dry soft pastels layered delicately over textured cotton paper to hold fleeting atmosphere and dusk light.',
    detailedStory:
      'In Pastel Drawing, unmediated dry pigment meets the tooth of handmade cotton rag paper. Without liquid binders dulling the surface, soft pastels preserve an intimate luminosity—ideal for still water reflections, quiet portraits, and contemplative light studies.',
    culturalContext:
      'Celebrated for directness of touch where every fingertip blend and chalk stroke remains visibly alive beneath museum glazing.',
    materials: [
      'Artist-grade pure pigment soft pastels',
      'Deckle-edged cotton rag & dark archival paper',
      'Archival fixative and UV-filtered framing',
    ],
    techniques: [
      'Dry pigment optical layering',
      'Feathering and scumbling',
      'Atmospheric edge softening',
    ],
    image: {
      driveId: DRIVE_IMAGES.artForms.pastel.id,
      alt: DRIVE_IMAGES.artForms.pastel.alt,
    },
  },
  {
    id: 'wall-paintings',
    slug: 'wall-paintings',
    number: '06',
    title: 'Wall Paintings',
    classification: 'Spatial & Participatory Practice',
    shortIntro:
      'Site-specific hand-painted wall murals that transform quiet homes, courtyards, and studios into living narratives.',
    detailedStory:
      'A hand-painted wall shifts the breath of an entire room or courtyard. Working directly with architecture, natural daylight, and lime or mineral wall surfaces, artists compose botanical trees, folk village stories, and geometric motifs tailored to the space.',
    culturalContext:
      'Draws inspiration from India’s long relationship between painted walls and lived interiors, adapted thoughtfully for contemporary residential and courtyard architecture.',
    materials: [
      'Low-VOC mineral & matte interior mural paints',
      'Breathable wall primers and matte sealants',
      'Scale charcoal layout cartoons',
    ],
    techniques: [
      'Architectural proportion mapping',
      'Base tone washing & botanical freehand brushwork',
      'Protective matte surface sealing',
    ],
    image: {
      driveId: DRIVE_IMAGES.artForms.wall.id,
      alt: DRIVE_IMAGES.artForms.wall.alt,
    },
  },
  {
    id: 'diy-acrylic',
    slug: 'diy-acrylic',
    number: '07',
    title: 'DIY Acrylic Painting',
    classification: 'Spatial & Participatory Practice',
    shortIntro:
      'Curated beginner-friendly acrylic painting kits and guided creative activities designed to invite anyone into making.',
    detailedStory:
      'Art stays alive when people can experience the brush themselves. DIY Acrylic Painting offers thoughtfully curated kits and small-format studio panels—pre-sketched cotton surfaces, vibrant pigment palettes, brushes, and calm step-by-step visual guides for mindful making.',
    culturalContext:
      'A modern participatory creative experience built for unhurried weekends, family gatherings, and community workshops.',
    materials: [
      'Pre-sketched primed cotton canvas panel',
      'Curated heritage & studio acrylic pigment jars',
      'Round & flat wooden brushes + step-by-step guide',
    ],
    techniques: [
      'Guided colour-blocking',
      'Simple botanical & motif outlining',
      'Accessible tonal layering for beginners',
    ],
    image: {
      driveId: DRIVE_IMAGES.artForms.diyAcrylic.id,
      alt: DRIVE_IMAGES.artForms.diyAcrylic.alt,
    },
  },
];
