"use client";

import { useEffect, useRef, useState } from "react";

const FRAME_COUNT = 269;
const FRAME_PATH = (index: number) =>
  `/hero-frames/frame-${String(index).padStart(4, "0")}.webp`;

/** Extra viewport heights of scroll distance used to scrub through the sequence. */
const SCROLL_LENGTHS_VH = 3;

export default function ScrollFrameHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [loadedCount, setLoadedCount] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const images: HTMLImageElement[] = new Array(FRAME_COUNT);
    imagesRef.current = images;

    const loadImage = (index: number) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.src = FRAME_PATH(index + 1);
        img.onload = () => {
          if (cancelled) return resolve();
          images[index] = img;
          setLoadedCount((c) => c + 1);
          resolve();
        };
        img.onerror = () => resolve();
      });

    (async () => {
      // Load the first frame first so we can paint immediately.
      await loadImage(0);
      if (cancelled) return;
      drawFrame(0);
      setIsReady(true);

      const remaining = Array.from({ length: FRAME_COUNT - 1 }, (_, i) => i + 1);
      const concurrency = 6;
      let cursor = 0;
      const workers = Array.from({ length: concurrency }, async () => {
        while (cursor < remaining.length) {
          const idx = remaining[cursor++];
          await loadImage(idx);
          if (cancelled) return;
        }
      });
      await Promise.all(workers);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function drawFrame(index: number) {
    const canvas = canvasRef.current;
    const img = imagesRef.current[index];
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // cover-fit
    const canvasRatio = width / height;
    const imgRatio = img.width / img.height;
    let drawWidth = width;
    let drawHeight = height;
    let offsetX = 0;
    let offsetY = 0;

    if (imgRatio > canvasRatio) {
      drawHeight = height;
      drawWidth = height * imgRatio;
      offsetX = (width - drawWidth) / 2;
    } else {
      drawWidth = width;
      drawHeight = width / imgRatio;
      offsetY = (height - drawHeight) / 2;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  function closestLoadedFrame(target: number) {
    if (imagesRef.current[target]) return target;
    for (let d = 1; d < FRAME_COUNT; d++) {
      const lower = target - d;
      const upper = target + d;
      if (lower >= 0 && imagesRef.current[lower]) return lower;
      if (upper < FRAME_COUNT && imagesRef.current[upper]) return upper;
    }
    return 0;
  }

  useEffect(() => {
    function onScroll() {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const scrollableHeight = container.offsetHeight - window.innerHeight;
        const scrolled = Math.min(
          Math.max(-rect.top, 0),
          Math.max(scrollableHeight, 1)
        );
        const progress = scrolled / Math.max(scrollableHeight, 1);
        const targetFrame = Math.min(
          FRAME_COUNT - 1,
          Math.max(0, Math.round(progress * (FRAME_COUNT - 1)))
        );

        currentFrameRef.current = targetFrame;
        drawFrame(closestLoadedFrame(targetFrame));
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

  const loadProgress = Math.round((loadedCount / FRAME_COUNT) * 100);

  return (
    <section
      ref={containerRef}
      className="relative"
      style={{ height: `${100 + SCROLL_LENGTHS_VH * 100}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-black">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-white">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            Booking, made effortless.
          </h1>
          <p className="mt-6 max-w-xl text-base text-white/80 sm:text-lg">
            One platform for every business to manage appointments, staff,
            and clients — beautifully.
          </p>
          <a
            href="#"
            className="mt-10 rounded-full bg-white px-8 py-3 text-sm font-medium text-black transition hover:bg-white/90 sm:text-base"
          >
            Get started
          </a>
        </div>

        {!isReady && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black text-white/70 text-sm">
            Loading… {loadProgress}%
          </div>
        )}
      </div>
    </section>
  );
}
