"use client";

import { useEffect } from "react";
import type Lenis from "lenis";

export function useLenis() {
  useEffect(() => {
    const desktop = window.matchMedia(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    let instance: Lenis | undefined;
    let disposed = false;

    async function sync() {
      if (!desktop.matches) {
        instance?.destroy();
        instance = undefined;
        return;
      }
      const { default: SmoothScroll } = await import("lenis");
      if (disposed || !desktop.matches || instance) return;
      instance = new SmoothScroll({
        autoRaf: true,
        lerp: 0.105,
        wheelMultiplier: 0.95,
        stopInertiaOnNavigate: true,
        allowNestedScroll: true,
      });
    }

    void sync();
    desktop.addEventListener("change", sync);
    return () => {
      disposed = true;
      desktop.removeEventListener("change", sync);
      instance?.destroy();
    };
  }, []);
}
