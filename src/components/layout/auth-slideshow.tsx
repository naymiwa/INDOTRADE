"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/cn";

const PHOTOS = ["/images/auth/nutmeg.jpg", "/images/auth/coconut.jpg", "/images/auth/woven-cloth.jpg"];
const SLIDE_MS = 3000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Decorative product photos behind the sign-in panel text. They cross-fade
 * every three seconds; visitors who prefer reduced motion see the first one.
 */
export function AuthSlideshow() {
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % PHOTOS.length), SLIDE_MS);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  const shown = reducedMotion ? 0 : index;
  return (
    <div aria-hidden data-testid="auth-slideshow" className="absolute inset-0">
      {PHOTOS.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="(min-width: 1024px) 520px, 1px"
          data-active={i === shown}
          className={cn("object-cover transition-opacity duration-1000 ease-in-out", i === shown ? "opacity-100" : "opacity-0")}
        />
      ))}
      {/* Keeps the white text readable on every photo. */}
      <div className="absolute inset-0 bg-gradient-to-t from-bark-900 via-bark-900/75 via-40% to-bark-900/10" />
    </div>
  );
}
