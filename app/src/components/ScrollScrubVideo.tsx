"use client";

import { useEffect, useRef, useState } from "react";

const VIDEO_SRC = "/hero-video/hero-scrub.mp4";

/** Extra viewport heights of scroll distance used to scrub through the video. */
const SCROLL_LENGTHS_VH = 3;

export default function ScrollScrubVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const durationRef = useRef(0);

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    function onLoaded() {
      durationRef.current = video!.duration || 0;
      setIsReady(true);
    }
    video.addEventListener("loadedmetadata", onLoaded);
    if (video.readyState >= 1) onLoaded();

    return () => video.removeEventListener("loadedmetadata", onLoaded);
  }, []);

  useEffect(() => {
    function onScroll() {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const container = containerRef.current;
        const video = videoRef.current;
        if (!container || !video || !durationRef.current) return;

        const rect = container.getBoundingClientRect();
        const scrollableHeight = container.offsetHeight - window.innerHeight;
        const scrolled = Math.min(
          Math.max(-rect.top, 0),
          Math.max(scrollableHeight, 1)
        );
        const progress = scrolled / Math.max(scrollableHeight, 1);

        video.currentTime = progress * durationRef.current;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative"
      style={{ height: `${100 + SCROLL_LENGTHS_VH * 100}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-black">
        <video
          ref={videoRef}
          src={VIDEO_SRC}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          preload="auto"
        />

        {!isReady && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black text-white/70 text-sm">
            Loading…
          </div>
        )}
      </div>
    </section>
  );
}
