"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode, type PointerEvent } from "react";

const STRENGTH = 18;

/**
 * Magnetic CTA — pull toward the cursor on fine-pointer devices only.
 * No movement on touch or reduced-motion. Resets on leave.
 */
export default function MagneticButton({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reduce = useReducedMotion();

  function onMove(e: PointerEvent) {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    setOffset({
      x: Math.max(-STRENGTH, Math.min(STRENGTH, x * 0.25)),
      y: Math.max(-STRENGTH, Math.min(STRENGTH, y * 0.25)),
    });
  }

  return (
    <motion.span
      ref={ref}
      className={className}
      style={{ display: "inline-block" }}
      animate={reduce ? undefined : { x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      onPointerMove={onMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
    >
      {children}
    </motion.span>
  );
}
