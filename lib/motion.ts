import type { Variants } from "framer-motion";

/**
 * Emil Kowalski Motion System
 * Precision easing curves, spring physics, and interaction variants.
 */

export const EASINGS = {
  /** Strong ease-out curve for UI entrances */
  easeOut: [0.23, 1, 0.32, 1] as const,
  /** Strong ease-in-out curve for morphing/movement */
  easeInOut: [0.77, 0, 0.175, 1] as const,
  /** iOS-like drawer curve */
  drawer: [0.32, 0.72, 0, 1] as const,
};

export const SPRINGS = {
  /** Gentle Apple-style spring for tabs & layout morphing */
  gentle: { type: "spring", duration: 0.45, bounce: 0.12 } as const,
  /** Snappy physics for active states & tactile interactions */
  snappy: { type: "spring", stiffness: 380, damping: 28 } as const,
  /** Physics for floating cards & modals */
  card: { type: "spring", stiffness: 280, damping: 24 } as const,
};

export const FADE_UP: Variants = {
  hidden: { opacity: 0, transform: "translateY(16px)" },
  visible: {
    opacity: 1,
    transform: "translateY(0px)",
    transition: { duration: 0.45, ease: EASINGS.easeOut },
  },
};

export const FADE_IN: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.35, ease: EASINGS.easeOut },
  },
};

export const STAGGER_CONTAINER: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const BUTTON_PRESS = {
  scale: 0.97,
  transition: { duration: 0.16, ease: EASINGS.easeOut },
};
