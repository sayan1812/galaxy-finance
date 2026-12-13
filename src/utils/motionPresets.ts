import type { Variants } from 'framer-motion';

export const GALAXY_SPRING = {
  type: 'spring',
  stiffness: 380,
  damping: 30,
  mass: 0.8,
} as const;

export const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

// Fernly-style expressive cubic-bezier curves
export const FERNLY_EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const FERNLY_EASE_P4 = [0.16, 1, 0.3, 1] as const;
export const FERNLY_EASE_IN = [0.4, 0, 1, 1] as const;
export const FERNLY_EASE_INOUT = [0.65, 0, 0.35, 1] as const;

// Studio Finity disciplined timing tokens
export const FINITY_TIMINGS = {
  micro: { duration: 0.16, ease: SMOOTH_EASE },
  button: { duration: 0.2, ease: SMOOTH_EASE },
  card: { duration: 0.28, ease: SMOOTH_EASE },
  modal: { duration: 0.28, ease: FERNLY_EASE_P4 },
  page: { duration: 0.42, ease: SMOOTH_EASE },
} as const;

export const dropdownMenuVariants: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.2, ease: FERNLY_EASE_P4 },
  },
  exit: {
    opacity: 0,
    y: -4,
    scale: 0.97,
    transition: { duration: 0.14, ease: FERNLY_EASE_IN },
  },
};

export const viewVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.12,
    },
  },
  exit: {
    opacity: 0,
    y: 14,
    transition: { duration: 0.22, ease: FERNLY_EASE_IN },
  },
};

export const cardRevealVariants: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.85, ease: FERNLY_EASE_OUT },
  },
};

export const subtitleVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: FERNLY_EASE_OUT },
  },
};

export const rowSlideVariants: Variants = {
  hidden: { opacity: 0, x: 18 },
  show: (i: number = 0) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.55, ease: FERNLY_EASE_OUT, delay: 0.18 + i * 0.045 },
  }),
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: SMOOTH_EASE },
  },
};

export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: SMOOTH_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.18, ease: SMOOTH_EASE },
  },
};

export const modalPanelVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: GALAXY_SPRING,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 12,
    transition: { duration: 0.16, ease: SMOOTH_EASE },
  },
};
