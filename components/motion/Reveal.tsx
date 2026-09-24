"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** IntersectionObserver threshold before revealing. */
  amount?: number;
  /** Vertical travel in px. Kept small to avoid layout shift perception. */
  distance?: number;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "span" | "li";
};

/**
 * Subtle scroll reveal — opacity + small rise, transform-only.
 * Renders statically (no animation) when reduced motion is requested.
 */
export default function Reveal({
  children,
  amount = 0.35,
  distance = 24,
  delay = 0,
  className,
  as = "div",
}: RevealProps) {
  const reduce = useReducedMotion();
  const Tag = (motion as unknown as Record<string, typeof motion.div>)[as] ?? motion.div;

  if (reduce) {
    const Plain = as as "div";
    return <Plain className={className}>{children}</Plain>;
  }

  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
