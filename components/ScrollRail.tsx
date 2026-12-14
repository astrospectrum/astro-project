"use client";

import { useEffect, useRef } from "react";

export default function ScrollRail() {
  const rail = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => {
      if (!rail.current) return;
      const distance = document.documentElement.scrollHeight - innerHeight;
      rail.current.hidden = distance <= 0;
      rail.current.value = String(100 * scrollY / Math.max(distance, 1));
    };
    const observer = new ResizeObserver(sync);
    observer.observe(document.body);
    window.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, []);

  return (
    <input className="scroll-rail" aria-label="Page position" type="range" ref={rail}
      defaultValue={0} step="0.1"
      onInput={event => window.scrollTo({
        top: event.currentTarget.valueAsNumber / 100 * (document.documentElement.scrollHeight - innerHeight),
        behavior: "instant",
      })} />
  );
}
