"use client";
import { motion, type Variants } from "framer-motion";

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 110, damping: 16 },
  },
};

/**
 * Wraps a list/grid of children; each direct StaggerItem pops in one after another.
 * By default it waits for the group to scroll into view; pass `immediate` to play
 * as soon as the group mounts instead, e.g. for content that should already be
 * visible above the fold.
 */
export function StaggerGroup({
  children,
  className,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  immediate?: boolean;
}) {
  const viewportProps = immediate
    ? { animate: "show" }
    : { whileInView: "show", viewport: { once: true, amount: 0.2 } };
  return (
    <motion.div className={className} initial="hidden" variants={container} {...viewportProps}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={staggerItem}>
      {children}
    </motion.div>
  );
}
