"use client";

import type { ReactNode, MouseEvent } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Adds a whisper-light brushed-gold radial spotlight that follows the pointer
 * on hover-capable desktop screens only. Zero overhead on touch devices.
 */
export function SpotlightCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <div onMouseMove={handleMove} className={cn("spotlight-card", className)}>
      {children}
    </div>
  );
}

/**
 * Gentle, reduced-motion-safe scroll reveal for server-rendered page sections.
 */
export function RevealBlock({
  children,
  className,
  delay = 0,
  y = 14,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.58, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
