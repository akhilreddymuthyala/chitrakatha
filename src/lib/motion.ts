import type { Transition, Variants } from 'motion/react';

/**
 * Global motion timing and easing tokens for CHITRAKATHA.
 * Follows Section 9 Motion Timing specification:
 * - micro: 180–250ms
 * - hover: 300–450ms
 * - text: 450–700ms
 * - section: 600–900ms
 * - hero: 1000–1400ms
 */
export const MOTION_TIMING = {
  micro: 0.22,
  hover: 0.38,
  text: 0.6,
  section: 0.78,
  hero: 1.2,
} as const;

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const GENTLE_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export const editorialTransition = (
  duration: number = MOTION_TIMING.section,
  delay = 0
): Transition => ({
  duration,
  delay,
  ease: EDITORIAL_EASE,
});

export const layoutSpringTransition: Transition = {
  duration: MOTION_TIMING.hover,
  ease: EDITORIAL_EASE,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 'some',
} as const;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: editorialTransition(MOTION_TIMING.text),
  },
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.08,
    },
  },
};

export const heroStaggerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.24,
    },
  },
};

export const heroMaskVariants: Variants = {
  hidden: {
    opacity: 0,
    clipPath: 'inset(4% 0% 4% 0%)',
  },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: editorialTransition(MOTION_TIMING.hero),
  },
};

export const imageMaskVariants: Variants = {
  hidden: {
    opacity: 0,
    clipPath: 'inset(10% 0% 0% 0%)',
  },
  visible: {
    opacity: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    transition: editorialTransition(MOTION_TIMING.section),
  },
};

export const lineRevealVariants: Variants = {
  hidden: { opacity: 0, y: '100%' },
  visible: {
    opacity: 1,
    y: '0%',
    transition: editorialTransition(MOTION_TIMING.text),
  },
};
