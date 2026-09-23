"use client";

import React from "react";
import { motion } from "framer-motion";

export type Testimonial = {
  quote: string;
  name: string;
  location: string;
};

export function TestimonialsColumn({
  className,
  testimonials,
  duration = 15,
}: {
  className?: string;
  testimonials: Testimonial[];
  duration?: number;
}) {
  return (
    <div className={className}>
      <motion.div
        animate={{ translateY: "-50%" }}
        transition={{ duration, repeat: Infinity, ease: "linear", repeatType: "loop" }}
        className="flex flex-col gap-6 pb-6"
      >
        {[0, 1].map((loop) => (
          <React.Fragment key={loop}>
            {testimonials.map((t, i) => (
              <div
                key={`${loop}-${i}`}
                className="w-full max-w-xs shrink-0 rounded-sm border border-stone-200 bg-white p-8"
              >
                <p className="text-[#C9A227]">★★★★★</p>
                <p className="mt-4 text-stone-700">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-6 flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-200 font-serif text-sm text-stone-600">
                    {t.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-stone-900">{t.name}</p>
                    <p className="text-xs text-stone-500">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  );
}
