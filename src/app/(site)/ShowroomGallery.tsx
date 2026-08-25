"use client";

import { useEffect, useRef, useState } from "react";

/**
 * "Entre no showroom" band — a scroll-driven card that grows from a small
 * inset preview to full-bleed as the section scrolls past, inspired by the
 * reference site's showroom gallery. No canvas/video needed: interpolates
 * size/radius off scroll progress against a handful of real photos.
 */
export function ShowroomGallery({ facadeImage, photos }: { facadeImage: string; photos: string[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    function onScroll() {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      const scrolled = Math.max(0, -rect.top);
      const p = scrollable > 0 ? Math.min(scrolled / scrollable, 1) : 0;
      setProgress(p);
      setActiveIndex(Math.min(photos.length - 1, Math.floor(p * photos.length)));
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [photos.length]);

  if (photos.length === 0) return null;

  const scale = 0.5 + progress * 0.5;
  const radius = 28 - progress * 28;
  const titleOpacity = Math.max(0, 1 - progress * 1.6);

  return (
    <section ref={containerRef} className="relative" style={{ height: "250vh" }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden" style={{ background: "var(--ink)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={facadeImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div aria-hidden className="absolute inset-0" style={{ background: "rgba(6,6,8,.6)" }} />

        <h2
          className="pointer-events-none absolute inset-x-6 top-1/2 z-0 -translate-y-1/2 text-center font-display text-3xl font-extrabold leading-tight lg:text-5xl"
          style={{ opacity: titleOpacity, color: "#fff", textShadow: "0 2px 16px rgba(0,0,0,.65)" }}
        >
          Entre no showroom
          <br />
          e escolha o seu.
        </h2>

        <div className="relative flex h-full items-center justify-center px-6">
          <div
            className="relative z-10 overflow-hidden shadow-2xl"
            style={{ width: `${scale * 100}%`, height: `${scale * 68}vh`, borderRadius: radius }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photos[activeIndex]} alt="" className="h-full w-full object-cover" />
          </div>
        </div>

        {photos.length > 1 && (
          <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {photos.map((photo, i) => (
              <span
                key={photo}
                className="h-1.5 w-6 rounded-full transition-colors"
                style={{ background: i === activeIndex ? "#fff" : "rgba(255,255,255,.35)" }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
