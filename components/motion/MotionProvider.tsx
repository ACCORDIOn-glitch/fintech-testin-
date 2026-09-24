"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Global motion settings. `reducedMotion="user"` defers to the OS
 * prefers-reduced-motion setting — transforms/opacity animations
 * from Motion automatically degrade to instant transitions.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
