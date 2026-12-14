"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
import { MotionConfig } from "framer-motion";

const LenisController = dynamic(() => import("@/components/LenisProvider"), {
  ssr: false,
});

export default function DesktopEffects({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LenisController />
      {children}
    </MotionConfig>
  );
}

export function PageStage({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // The full-screen viewer updates history itself while stepping through images.
  // Keep its zoom, slideshow and comparison state alive during those changes.
  const viewer = pathname.startsWith("/photos/");
  return (
    <ViewTransition key={viewer ? "viewer" : pathname} default="none"
      enter="page-in" exit="page-out">
      <main className="page-stage min-h-screen" data-viewer={viewer || undefined}>
        {children}
      </main>
    </ViewTransition>
  );
}
