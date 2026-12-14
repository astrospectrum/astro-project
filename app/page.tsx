"use client";

import Image from "next/image";
import Link from "next/link";
import NavigationHint from "@/components/NavigationHint";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring } from "framer-motion";

const collection = [
  { src: "/hero.jpg", title: "A Quiet", emphasis: "Forest", caption: "Lapland, Finland", alt: "Aurora over a snow-covered forest", location: true },
  { src: "/photos/p18.jpg", title: "Veil of", emphasis: "Mist", caption: "Mountain landscape", alt: "Low clouds gathering around a mountain peak" },
  { src: "/photos/p1.jpg", title: "Spring", emphasis: "Bloom", caption: "Kyoto, Japan", alt: "Pink blossoms against the spring sky", location: true },
  { src: "/photos/p15.jpg", title: "Sacred", emphasis: "Geometry", caption: "Architectural studies", alt: "Looking up at an ornate dome" },
  { src: "/photos/p23.jpg", title: "Last", emphasis: "Light", caption: "Sunset studies", alt: "A dark ridge beneath a golden sunset" },
];

const count = collection.length;
const number = (value: number) => String(value).padStart(2, "0");

export default function Home() {
  const [index, setIndex] = useState(0);
  const [request, setRequest] = useState({ index: 0, origin: "65% 50%" });
  const panX = useSpring(0, { stiffness: 55, damping: 21 });
  const panY = useSpring(0, { stiffness: 55, damping: 21 });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotion();
  const photo = collection[index];

  function step(amount: number) {
    setRequest(current => ({
      index: (current.index + amount + count) % count,
      origin: amount > 0 ? "85% 55%" : "15% 55%",
    }));
  }

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented ||
          (event.target as HTMLElement).closest("input,textarea,select,[contenteditable],nav,[role=dialog]")) return;
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, []);

  return (
    <section className="exhibition" aria-label="Featured photography" aria-roledescription="carousel"
      onPointerMove={event => {
        if (reduced || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        panX.set((0.5 - event.clientX / bounds.width) * 22);
        panY.set((0.5 - (event.clientY - bounds.top) / bounds.height) * 16);
      }}
      onPointerLeave={() => { panX.set(0); panY.set(0); }}
      onTouchStart={({ touches }) => {
        touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!touch.current) return;
        const dx = changedTouches[0].clientX - touch.current.x;
        const dy = changedTouches[0].clientY - touch.current.y;
        if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
        touch.current = null;
      }}>
      {/* Keep the previous print visible until the requested image is decoded. */}
      {request.index !== index && (
        <Image key={request.index} src={collection[request.index].src} alt="" fill
          className="invisible pointer-events-none" sizes="100vw" loading="eager"
          onLoad={() => setIndex(request.index)}
          onError={() => setRequest({ ...request, index })} />
      )}
      <motion.div className="negative" style={reduced ? undefined : { x: panX, y: panY }}>
        <AnimatePresence initial={false}>
          <motion.div className="exposure" key={photo.src}
            initial={{ clipPath: `circle(0% at ${request.origin})` }}
            animate={{ clipPath: `circle(150% at ${request.origin})` }}
            exit={{ opacity: 0, transition: { delay: reduced ? 0 : 0.65, duration: 0 } }}
            transition={{ duration: reduced ? 0 : 0.85, ease: [0.65, 0, 0.15, 1] }}>
            <Image src={photo.src} alt={photo.alt} fill sizes="100vw" loading="eager" fetchPriority="high" />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div className="feature">
        <p className="eyebrow">Featured photograph</p>
        <div aria-live="polite" aria-atomic="true">
          <div key={index}>
            <h1>
              <span className="title-mask"><span>{photo.title}</span></span>{" "}
              <span className="title-mask"><em>{photo.emphasis}</em></span>
            </h1>
            <p className="caption">{photo.location && <MapPin size={16} strokeWidth={1.6} />} {photo.caption}</p>
          </div>
        </div>
        <Link className="pill" href="/photos">Explore gallery <ArrowUpRight size={18} /><NavigationHint /></Link>
      </div>

      <div className="film-controls">
        <div className="advance">
          <button aria-label="Previous photograph" onClick={() => step(-1)}><ArrowLeft /></button>
          <button aria-label="Next photograph" onClick={() => step(1)}><ArrowRight /></button>
          <div className="counter" aria-hidden="true">
            <strong key={index}>{number(index + 1)}</strong>
            <span><i style={{ width: ((index + 1) / count) * 100 + "%" }} /></span>
            <b>{number(count)}</b>
          </div>
        </div>
        <div className="filmstrip">
          {collection.map((item, i) => (
            <button key={item.src} aria-label={item.title + " " + item.emphasis} aria-pressed={index === i}
              aria-busy={request.index === i && index !== i}
              onClick={event => {
                const thumb = event.currentTarget.getBoundingClientRect();
                const stage = event.currentTarget.closest("section")!.getBoundingClientRect();
                const x = (thumb.left + thumb.width / 2 - stage.left) / stage.width;
                const y = (thumb.top + thumb.height / 2 - stage.top) / stage.height;
                setRequest({ index: i, origin: `${x * 100}% ${y * 100}%` });
              }}>
              {index === i && (
                <motion.span className="frame-outline" layoutId="selected-frame"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }} />
              )}
              <Image fill src={item.src} alt="" sizes="100px" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
