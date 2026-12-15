"use client";

import Image from "next/image";
import Link from "next/link";
import { photos } from "@/data/photos";
import PhotoCard from "@/components/PhotoCard";
import NavigationHint from "@/components/NavigationHint";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const highlights = [12, 4, 14].map((id) =>
  photos.find((photo) => photo.id === id)!,
);

const collection = [
  {
    src: "/photos/p18.jpg",
    title: "Veil of Mist",
    alt: "Low clouds moving between mountain peaks",
    position: "50% 24%",
  },
  {
    src: "/photos/p23.jpg",
    title: "Last Light",
    alt: "A dark ridge beneath a golden sunset",
    position: "50% 68%",
  },
  {
    src: "/photos/p15.jpg",
    title: "Sacred Geometry",
    alt: "Looking up at an ornate dome",
    position: "50% 38%",
  },
  {
    src: "/photos/p1.jpg",
    title: "Spring Bloom",
    alt: "Pink blossoms against the spring sky",
    position: "center",
  },
  {
    src: "/photos/p4.jpg",
    title: "In Transit",
    alt: "An airliner seen from below",
    position: "50% 58%",
  },
  {
    src: "/hero.jpg",
    title: "Polar Night",
    alt: "Aurora over a snow-covered forest",
    position: "50% 60%",
  },
];

const count = collection.length;
const number = (value: number) => String(value).padStart(2, "0");

export default function Home() {
  const [index, setIndex] = useState(0);
  const [requested, setRequested] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = collection[index];
  const print = photos.find((item) => item.src === photo.src);

  function step(amount: number) {
    setRequested((current) => (current + amount + count) % count);
  }

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.defaultPrevented ||
        (event.target as HTMLElement).closest(
          "input,textarea,select,[contenteditable],nav,[role=dialog]",
        )
      )
        return;
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, []);

  return (
    <>
      <section
        className="exhibition"
        aria-label="Featured works"
        aria-roledescription="carousel"
        onTouchStart={({ touches }) => {
          touch.current =
            touches.length === 1
              ? { x: touches[0].clientX, y: touches[0].clientY }
              : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current) return;
          const dx = changedTouches[0].clientX - touch.current.x;
          const dy = changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5))
            step(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        {/* Keep the previous print visible until the requested image is decoded. */}
        {requested !== index && (
          <Image
            key={requested}
            src={collection[requested].src}
            alt=""
            fill
            className="invisible pointer-events-none"
            sizes="(max-width: 790px) 130vh, 100vw"
            loading="eager"
            onLoad={() => setIndex(requested)}
            onError={() => setRequested(index)}
          />
        )}
        <div className="plate">
          <div className="negative">
            <AnimatePresence initial={false}>
              <motion.div
                className="exposure"
                key={photo.src}
                initial={{ opacity: 0, scale: reduced ? 1 : 1.055 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{
                  opacity: 0,
                  transition: { delay: reduced ? 0 : 0.48, duration: 0 },
                }}
                transition={{
                  duration: reduced ? 0 : 0.65,
                  ease: [0.22, 0.68, 0.18, 1],
                }}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  style={{ objectPosition: photo.position }}
                  fill
                  sizes="(max-width: 790px) 130vh, 100vw"
                  loading="eager"
                  fetchPriority="high"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="feature">
            <div aria-live="polite" aria-atomic="true">
              {print && (
                <Link
                  className="photo-credit"
                  href={`/creator/photos/${print.id}`}
                >
                  {print.date} · {print.camera}
                </Link>
              )}
              <h1 key={index} data-title={photo.title} className="title-mask">
                {photo.title}
              </h1>
            </div>
            <Link className="gallery-entry" href="/photos">
              Explore gallery <ArrowUpRight size={20} strokeWidth={1.8} />
              <NavigationHint />
            </Link>
          </div>
        </div>

        <div className="film-controls">
          <div className="advance">
            <button aria-label="Previous photograph" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next photograph" onClick={() => step(1)}>
              <ArrowRight />
            </button>
            <div className="counter" aria-hidden="true">
              <strong key={index}>{number(index + 1)}</strong>
              <span>
                <i style={{ width: ((index + 1) / count) * 100 + "%" }} />
              </span>
              <b>{number(count)}</b>
            </div>
          </div>
          <div className="filmstrip">
            {collection.map((item, i) => (
              <button
                key={item.src}
                aria-label={item.title}
                aria-pressed={index === i}
                aria-busy={requested === i && index !== i}
                onClick={() => setRequested(i)}
              >
                {index === i && (
                  <motion.span
                    className="frame-outline"
                    layoutId="selected-frame"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <Image
                  fill
                  loading="eager"
                  style={{ objectPosition: item.position }}
                  src={item.src}
                  alt=""
                  sizes="100px"
                />
              </button>
            ))}
          </div>
          <div className="utilities">
            <button
              className="expand-print"
              aria-label="View full photograph"
              onClick={() => {
                setExpanded(true);
                dialog.current?.showModal();
              }}
            >
              <Maximize size={20} strokeWidth={1.5} />
            </button>
          </div>
        </div>
        <dialog
          ref={dialog}
          className="full-print"
          aria-label={photo.title}
          onClick={() => dialog.current?.close()}
          onClose={() => setExpanded(false)}
        >
          {expanded && (
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              unoptimized
              loading="eager"
            />
          )}
          <button className="expand-print" aria-label="Close full photograph">
            <X />
          </button>
        </dialog>
      </section>
      <section className="archive home-selection">
        <header className="page-heading">
          <div>
            <h2 className="display-title">Selected works</h2>
          </div>
          <Link className="pill" href="/creator/photos">
            View all works <ArrowUpRight size={18} />
          </Link>
        </header>
        <div className="selection-grid">
          {highlights.map((photo, index) => (
            <PhotoCard key={photo.id} index={index} photo={photo} />
          ))}
        </div>
      </section>
    </>
  );
}
