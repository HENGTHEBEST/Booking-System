"use client";
import { motion, type Variants } from "framer-motion";

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const word: Variants = {
  hidden: { opacity: 0, y: "0.6em", scale: 0.9, rotateX: 25 },
  show: {
    opacity: 1,
    y: "0em",
    scale: 1,
    rotateX: 0,
    transition: { type: "spring", stiffness: 140, damping: 16 },
  },
};

/**
 * Splits text into words and pops each one up into place on scroll-into-view —
 * the "cinematic headline" reveal. Renders as the given tag (default h1),
 * inheriting whatever className/typography is passed in.
 */
export function AnimatedText({
  text,
  className,
  as = "h1",
  once = true,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  once?: boolean;
}) {
  const words = text.split(" ");
  const MotionTag = motion[as];

  return (
    <MotionTag
      className={className}
      style={{ perspective: 600 }}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.6 }}
      variants={container}
    >
      {words.map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          variants={word}
          className="inline-block will-change-transform"
          style={{ marginRight: "0.28em" }}
        >
          {w}
        </motion.span>
      ))}
    </MotionTag>
  );
}
