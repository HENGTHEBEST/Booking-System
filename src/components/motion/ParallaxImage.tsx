"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";

/** A hero-style image that scales in on load and drifts slightly as the page scrolls past it. */
export function ParallaxImage({
  src,
  alt,
  className,
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        className="relative w-full h-full"
        initial={{ opacity: 0, scale: 1.08 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div className="absolute inset-0 -m-4" style={{ y }}>
          <Image src={src} alt={alt} fill className="object-cover" priority={priority} />
        </motion.div>
      </motion.div>
    </div>
  );
}
