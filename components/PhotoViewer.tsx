"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Session } from "next-auth";
import { useSession, signIn } from "next-auth/react";
import {
  ArrowLeft, ArrowRight, Download, FlipHorizontal, FlipVertical, Heart, Info,
  Pause, Play, RotateCcw, RotateCw, Share2, SlidersHorizontal, Sun, Moon,
  ZoomIn, ZoomOut, X, Star, MessageCircle, LoaderCircle,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { gallerySelection, orderGallery } from "@/lib/gallery-order";
import { submitComment as submitCommentAction } from "@/app/actions/comments";

type GalleryPhoto = {
  id: number;
  url: string;
  title: string;
  location: string | null;
  coordinates?: string | null;
  camera: string | null;
  iso: number | null;
  aperture: string | null;
  shutter: string | null;
  focalLength: string | null;
  authorName?: string | null;
  likeCount?: number;
  commentCount?: number;
  avgRating?: number;
};

type CommentItem = {
  id: number;
  body?: string;
  comment?: string;
  createdAt: string;
  user: {
    name: string | null;
    image: string | null;
    customImage?: string | null;
  };
};

type Engagement = {
  ratingAverage: number;
  ratingCount: number;
  viewerRating: number | null;
  likeCount: number;
  viewerLiked: boolean;
  commentCount: number;
};

export const FILM_STOCKS = [
  { id: "normal", label: "Original", filter: "none" },
  { id: "portra", label: "Portra 400 (Warm)", filter: "sepia(0.15) saturate(1.2) contrast(1.05)" },
  { id: "ektar", label: "Ektar 100 (Vibrant)", filter: "saturate(1.4) contrast(1.1) brightness(1.02)" },
  { id: "provia", label: "Provia 100F (Cool)", filter: "hue-rotate(-10deg) saturate(1.15) contrast(1.1)" },
  { id: "cinestill", label: "CineStill 800T (Teal)", filter: "hue-rotate(15deg) saturate(1.3) brightness(0.95)" },
  { id: "acros", label: "Acros 100 (Fine B&W)", filter: "grayscale(1) contrast(1.2) brightness(1.02)" },
  { id: "monochrome", label: "Ilford HP5 (Noir)", filter: "grayscale(1) contrast(1.35) brightness(1.05)" },
  { id: "bleach", label: "Bleach Bypass", filter: "grayscale(0.4) contrast(1.4) brightness(0.9)" },
  { id: "lomo", label: "Lomo Chrome", filter: "hue-rotate(35deg) saturate(1.5) contrast(1.2)" },
];


type Panel = "details" | "help" | "login";
const shortcuts = [
  ["Previous / next", "←  →"], ["Zoom", "F"], ["Photo details", "I"],
  ["Slideshow", "P"], ["Rotate", "R"], ["Compare film", "C"],
  ["Shortcuts", "?"], ["Close", "Esc"],
];
const number = (n: number) => String(n).padStart(2, "0");

function Tool({ label, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" title={label} aria-label={label} {...props}>{children}</button>;
}

export default function PhotoViewer({ photos: source, initialId, initialEngagement, session }: {
  photos: GalleryPhoto[];
  initialId: number;
  initialEngagement: Engagement;
  session: Session | null;
}) {
  const router = useRouter();
  const { data, status } = useSession();
  const isLoggedIn = Boolean(status === "loading" ? session : data);
  const { mode, toggleMode } = useTheme();
  const reduced = useReducedMotion();
  const [photos, setPhotos] = useState(source);
  const [preview, setPreview] = useState<string>();
  const [current, setCurrent] = useState(initialId);
  const [target, setTarget] = useState(initialId);
  const [previous, setPrevious] = useState<number | null>(null);
  const [failed, setFailed] = useState<number | null>(null);
  const [retry, setRetry] = useState<Record<number, number>>({});
  const [ready, setReady] = useState(false);
  const [tools, setTools] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(4);
  const [notice, setNotice] = useState("");
  const [film, setFilm] = useState(FILM_STOCKS[0]);
  const [compare, setCompare] = useState(false);
  const [split, setSplit] = useState(50);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const images = useRef(new Map<number, HTMLImageElement>());
  const dialog = useRef<HTMLDialogElement>(null);
  const settings = useRef<HTMLDivElement>(null);
  const [engagement, setEngagement] = useState(initialEngagement);
  const [saving, setSaving] = useState(false);
  const index = photos.findIndex(p => p.id === current);
  const photo = photos[index];
  const count = photos.length;
  const at = (offset: number) => photos[(index + offset + count) % count];
  const pending = !ready || current !== target;
  const transformed = rotation % 360 !== 0 || flipH || flipV;

  useLayoutEffect(() => {
    setPhotos(orderGallery(source, initialId));
    setPreview(gallerySelection(initialId)?.preview);
  }, [source, initialId]);

  function closeViewer() {
    if (window.history.length > 1 && gallerySelection(initialId)) router.back();
    else router.replace("/photos");
  }

  useLayoutEffect(() => {
    const image = images.current.get(current);
    if (!image) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBounds(rotation % 180 ? { width: height, height: width } : { width, height });
    });
    observer.observe(image);
    return () => observer.disconnect();
  }, [current, rotation, retry]);

  const resetZoom = useCallback(() => {
    setZoom(1);
    x.set(0);
    y.set(0);
  }, [x, y]);

  const navigate = useCallback((delta: number) => {
    setFailed(null);
    setTarget(id => {
      const i = photos.findIndex(p => p.id === id);
      return photos[(i + delta + photos.length) % photos.length].id;
    });
  }, [photos]);

  // Decode the actual DOM node before promoting it. A superseded request
  // cannot replace a more recent choice, even when downloads finish out of order.
  useEffect(() => {
    if (!pending || failed !== null) return;
    let cancelled = false;
    const image = images.current.get(target);
    if (!image) return;
    image.decode().then(() => {
      if (cancelled) return;
      if (current !== target) {
        setPrevious(current);
        setCurrent(target);
        setRotation(0);
        setFlipH(false);
        setFlipV(false);
        resetZoom();
        window.history.replaceState(null, "", "/photos/" + target);
      }
      setReady(true);
    }).catch(() => {
      if (cancelled) return;
      setFailed(target);
      setPlaying(false);
      setTarget(current);
    });
    return () => { cancelled = true; };
  }, [current, target, pending, retry, failed, resetZoom]);

  useEffect(() => {
    if (previous === null) return;
    const timer = setTimeout(() => setPrevious(null), 400);
    return () => clearTimeout(timer);
  }, [previous]);

  useEffect(() => {
    if (!playing || pending || panel || tools || zoom > 1) return;
    const timer = setTimeout(() => navigate(1), seconds * 1000);
    return () => clearTimeout(timer);
  }, [playing, pending, panel, tools, zoom, seconds, navigate, current]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2300);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);

  useEffect(() => {
    if (!tools) return;
    function dismiss(event: PointerEvent) {
      if (!settings.current?.contains(event.target as Node)) setTools(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [tools]);

  function toggleCompare() {
    if (film.id === "normal" || transformed) {
      setTools(true);
      setNotice(transformed ? "Reset rotation and mirrors to compare." : "Choose a film to compare with the original.");
      return;
    }
    resetZoom();
    setCompare(v => !v);
  }

  function toggleZoom() {
    if (zoom > 1) resetZoom();
    else { setCompare(false); setZoom(2.5); }
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (panel || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      if (event.key === "Escape") {
        if (tools) setTools(false);
        else if (zoom > 1) resetZoom();
        else if (compare) setCompare(false);
        else closeViewer();
        return;
      }
      if ((event.target as HTMLElement).closest("input,textarea,select,[contenteditable]")) return;
      switch (event.key.toLowerCase()) {
        case "arrowright": navigate(1); break;
        case "arrowleft": navigate(-1); break;
        case "i": setPanel("details"); break;
        case "f": toggleZoom(); break;
        case "p": setPlaying(v => !v); break;
        case "r": setCompare(false); setRotation(r => r + 90); break;
        case "c": toggleCompare(); break;
        case "?": case "/": setPanel("help"); break;
        default: return;
      }
      event.preventDefault();
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });

  // Fetch social data separately so a slow request never holds up the image.
  const displayed = useRef(current);
  useLayoutEffect(() => {
    displayed.current = current;
    setSaving(false);
    setEngagement(current === initialId ? initialEngagement : {
      ratingAverage: photo.avgRating ?? 0, ratingCount: 0, viewerRating: null,
      likeCount: photo.likeCount ?? 0, viewerLiked: false, commentCount: photo.commentCount ?? 0,
    });
  }, [current, photo, initialEngagement, initialId]);

  const engagementRequest = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    engagementRequest.current = controller;
    fetch("/api/photos/" + current + "/engagement", { signal: controller.signal })
      .then(res => res.ok ? res.json() : null)
      .then(result => { if (result && !controller.signal.aborted) setEngagement(result); })
      .catch(() => {});
    return () => controller.abort();
  }, [current]);

  async function reactToPhoto(value?: number) {
    if (!isLoggedIn) { setPanel("login"); return; }
    if (saving) return;
    engagementRequest.current?.abort();
    setSaving(true);
    try {
      const res = await fetch(value ? "/api/ratings" : "/api/likes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId: current, value }),
      });
      if (!res.ok) throw new Error();
      const result = await res.json();
      if (displayed.current === current) setEngagement(e => value
        ? { ...e, ...result }
        : { ...e, viewerLiked: result.liked, likeCount: result.likeCount });
    } catch {
      if (displayed.current === current) setNotice("Couldn’t save your response.");
    } finally {
      if (displayed.current === current) setSaving(false);
    }
  }

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: photo.title, url: shareUrl });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setNotice("Link copied");
    } catch {
      setNotice("Couldn’t copy the link.");
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(photo.url);
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${photo.title.toLowerCase().replace(/[^a-z0-9]/g, "-") || "photo"}-${photo.id}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(photo.url, "_blank");
    }
  };

  const thumbs = Array.from({ length: Math.min(7, count) }, (_, i) =>
    at(i - Math.floor(Math.min(7, count) / 2)));
  const frames = new Set([current, target, previous, ...(ready ? [at(-1).id, at(1).id] : [])]);
  const details = [
    ["Location", photo.location], ["Camera", photo.camera], ["Focal length", photo.focalLength],
    ["Aperture", photo.aperture], ["Exposure", photo.shutter], ["ISO", photo.iso],
  ];
  const label = photo.title || "Untitled";
  const overlay = panel === "details" ? "Photo details" : panel === "help" ? "Shortcuts" : "Sign in";

  return (
    <div className="viewer" data-lenis-prevent>
      <header className="viewer-bar">
        <button onClick={closeViewer} className="viewer-back" aria-label="Back to gallery">
          <ArrowLeft /> Gallery
        </button>
        <div className="viewer-index" aria-live="polite">
          {number(index + 1)} <span>/</span> {number(count)}
        </div>
        <div className="viewer-actions">
          <Tool label={playing ? "Pause slideshow" : "Play slideshow"} aria-pressed={playing}
            onClick={() => setPlaying(v => !v)}>{playing ? <Pause /> : <Play />}</Tool>
          <Tool label={zoom > 1 ? "Zoom out" : "Zoom in"} onClick={toggleZoom}>
            {zoom > 1 ? <ZoomOut /> : <ZoomIn />}
          </Tool>
          <div className="viewer-options" ref={settings}>
            <Tool label="Viewing options" aria-expanded={tools} onClick={() => setTools(v => !v)}>
              <SlidersHorizontal />
            </Tool>
            {tools && (
              <div className="viewer-settings">
                <label>Film
                  <select value={film.id} onChange={e => {
                    setFilm(FILM_STOCKS.find(f => f.id === e.target.value)!);
                    if (e.target.value === "normal") setCompare(false);
                  }}>
                    {FILM_STOCKS.map(f => <option value={f.id} key={f.id}>{f.label}</option>)}
                  </select>
                </label>
                {film.id !== "normal" && <button aria-pressed={compare} onClick={toggleCompare}>
                  {compare ? "End comparison" : "Compare with original"}
                </button>}
                <div className="viewer-transform">
                  <Tool label="Rotate left" onClick={() => { setCompare(false); setRotation(v => v - 90); }}><RotateCcw /></Tool>
                  <Tool label="Rotate right" onClick={() => { setCompare(false); setRotation(v => v + 90); }}><RotateCw /></Tool>
                  <Tool label="Mirror horizontally" aria-pressed={flipH} onClick={() => { setCompare(false); setFlipH(v => !v); }}><FlipHorizontal /></Tool>
                  <Tool label="Mirror vertically" aria-pressed={flipV} onClick={() => { setCompare(false); setFlipV(v => !v); }}><FlipVertical /></Tool>
                  <button onClick={() => {
                    setRotation(0); setFlipH(false); setFlipV(false); resetZoom();
                    setCompare(false); setFilm(FILM_STOCKS[0]);
                  }}>Reset</button>
                </div>
                <label>Slideshow
                  <input type="range" min="1" max="12" step=".5" value={seconds} onChange={e => setSeconds(e.target.valueAsNumber)} />
                  {seconds}s
                </label>
                <button onClick={toggleMode}>{mode === "dark" ? <Sun /> : <Moon />}
                  {mode === "dark" ? "Light" : "Dark"} background
                </button>
                <button onClick={() => { setTools(false); setPanel("help"); }}>Keyboard shortcuts <kbd>?</kbd></button>
              </div>
            )}
          </div>
          <Tool label="Photo details" onClick={() => setPanel("details")}><Info /></Tool>
        </div>
      </header>

      <div className="viewer-stage" aria-busy={pending && !failed}>
        {!ready && preview && <img className="viewer-preview" src={preview} alt="" />}
        <motion.div className="viewer-canvas"
          style={{ x, y, cursor: zoom > 1 ? "grab" : "default" }}
          animate={{ scale: zoom }} transition={{ duration: reduced ? 0 : .22, ease: "easeOut" }}
          drag={zoom > 1 && !compare} dragMomentum={false} dragElastic={0.08}
          dragConstraints={{
            left: -bounds.width * (zoom - 1) / 2,
            right: bounds.width * (zoom - 1) / 2,
            top: -bounds.height * (zoom - 1) / 2,
            bottom: bounds.height * (zoom - 1) / 2,
          }}
          onPanEnd={(_, { offset, velocity }) => {
            if (zoom > 1 || compare || Math.abs(offset.x) < Math.abs(offset.y) * 1.4) return;
            if (Math.abs(offset.x) > 55 || (Math.abs(offset.x) > 16 && Math.abs(velocity.x) > 450)) {
              navigate(offset.x < 0 ? 1 : -1);
            }
          }}
          onWheel={event => {
            if (compare) return;
            const next = Math.max(1, Math.min(6, zoom * Math.exp(-event.deltaY * .002)));
            if (next < 1.04) resetZoom();
            else setZoom(next);
          }}>
          {photos.filter(item => frames.has(item.id)).map(item => {
            const active = item.id === current;
            return (
              <div className="viewer-layer" key={item.id}
                aria-hidden={!active} data-state={active && ready ? "current" : item.id === previous ? "previous" : "waiting"}>
                <div className="viewer-print" data-turned={active && rotation % 180 !== 0}
                  style={active ? { transform: `rotate(${rotation}deg) scale(${flipH ? -1 : 1}, ${flipV ? -1 : 1})` } : undefined}>
                  <img key={retry[item.id] ?? 0}
                    ref={node => {
                      if (node) images.current.set(item.id, node);
                      else images.current.delete(item.id);
                    }}
                    src={item.url} alt={item.title || "Untitled"} draggable={false}
                    fetchPriority={active || item.id === target ? "high" : "low"} decoding="async"
                    style={{ filter: compare ? "none" : film.filter }}
                    onDoubleClick={() => { if (!engagement.viewerLiked) void reactToPhoto(); }}
                  />
                  {active && compare && (
                    <>
                      <img alt="" src={item.url} draggable={false} className="viewer-comparison"
                        style={{ filter: film.filter, clipPath: `inset(0 ${100 - split}% 0 0)` }} />
                      <i className="viewer-divider" style={{ left: split + "%" }} />
                      <input type="range" min={0} max={100} value={split} aria-label="Comparison position"
                        onChange={event => setSplit(event.target.valueAsNumber)} />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </motion.div>
        {failed !== null ? (
          <button className="viewer-status" onClick={() => { setTarget(failed); setFailed(null); setRetry(v => ({ ...v, [failed]: (v[failed] ?? 0) + 1 })); }}>
            Couldn’t load photo. Retry
          </button>
        ) : pending && <span role="status" className="viewer-loading">Loading photograph…</span>}
        {notice && <span role="status" className="viewer-status">{notice}</span>}
      </div>

      <div className="viewer-bottom">
        <div className="viewer-caption" aria-live="polite">
          <h1 title={label}>{label}</h1>
          {photo.authorName && <p>{photo.authorName}</p>}
        </div>
        <div className="viewer-transport">
          <Tool label="Previous photograph" onClick={() => navigate(-1)}><ArrowLeft /></Tool>
          <div className="viewer-strip">
            {thumbs.map(item => (
              <motion.button layout={reduced ? false : "position"} transition={{ duration: .26, ease: [.2,.75,.25,1] }}
                key={item.id} aria-current={item.id === current ? "true" : undefined}
                title={item.title} aria-label={`View ${item.title || "photograph"}`}
                onClick={() => { setFailed(null); setTarget(item.id); }}>
                <Image src={item.url} fill sizes="64px" alt="" loading="eager" />
              </motion.button>
            ))}
          </div>
          <Tool label="Next photograph" onClick={() => navigate(1)}><ArrowRight /></Tool>
        </div>
        <div className="viewer-social">
          <Tool label={engagement.viewerLiked ? "Unlike photo" : "Like photo"} disabled={saving}
            onClick={() => reactToPhoto()}><Heart fill={engagement.viewerLiked ? "currentColor" : "none"} />{engagement.likeCount}</Tool>
          <Tool label="Comments" onClick={() => setPanel("details")}><MessageCircle />{engagement.commentCount}</Tool>
          <Tool label="Share photo" onClick={handleShare}><Share2 /></Tool>
          <Tool label="Download photo" onClick={handleDownload}><Download /></Tool>
        </div>
      </div>

      <dialog ref={dialog} className="viewer-dialog" aria-label={overlay} onCancel={() => setPanel(null)}
        onClick={event => { if (event.target === event.currentTarget) setPanel(null); }}>
        <div>
          <div className="viewer-dialog-heading">
            <span>{overlay}</span>
            <Tool label="Close panel" onClick={() => setPanel(null)}><X /></Tool>
          </div>
          {panel === "help" && shortcuts.map(([text, key]) => (
            <div className="viewer-row" key={key}>{text} <kbd>{key}</kbd></div>
          ))}
          {panel === "login" && <>
            <h2>Sign in to participate</h2>
            <p>Like photographs, leave comments and rate the work.</p>
            <button className="viewer-login" onClick={() => signIn("google", { callbackUrl: window.location.pathname })}>
              Continue with Google
            </button>
          </>}
          {panel === "details" && <>
            <h2>{label}</h2>
            <p>{photo.authorName}</p>
            <dl>
              {details.map(([key, value]) => value != null && value !== "" && (
                <div className="viewer-row" key={key}><dt>{key}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <div className="viewer-rating">
              <span>{engagement.ratingCount ? Number(engagement.ratingAverage).toFixed(1) + " / 5" : "Rate photo"}</span>
              <div>{[1,2,3,4,5].map(n => (
                <Tool key={n} label={n + (n === 1 ? " star" : " stars")} disabled={saving} onClick={() => reactToPhoto(n)}>
                  <Star fill={n <= (engagement.viewerRating ?? 0) ? "currentColor" : "none"} />
                </Tool>
              ))}</div>
            </div>
            <h3>Comments ({engagement.commentCount})</h3>
            <CommentsList key={current} photoId={current} setEngagement={next => { if (current === displayed.current) setEngagement(next); }}
              isLoggedIn={isLoggedIn} isAuthLoading={status === "loading" && !session}
              isDark={mode === "dark"} onOpenAuthModal={() => setPanel("login")} />
          </>}
        </div>
      </dialog>
    </div>
  );
}


function CommentsList({
  photoId,
  setEngagement,
  isLoggedIn,
  isAuthLoading,
  isDark,
  onOpenAuthModal,
}: {
  photoId: number;
  setEngagement: React.Dispatch<React.SetStateAction<Engagement>>;
  isLoggedIn: boolean;
  isAuthLoading: boolean;
  isDark: boolean;
  onOpenAuthModal: () => void;
}) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    fetch(`/api/photos/${photoId}/comments`, { signal: controller.signal })
      .then(res => res.json())
      .then(data => {
        const commentsArray = Array.isArray(data) 
          ? data 
          : data.comments || data.data || [];
        setComments(commentsArray);
      })
      .catch(() => { if (!controller.signal.aborted) setComments([]); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [photoId]);

  const submit = async () => {
    const textToSubmit = comment.trim();
    if (!textToSubmit || submitting) return;

    // Optimistically insert comment immediately (0ms instant user feedback)
    const tempId = -Date.now();
    const optimisticComment = {
      id: tempId,
      body: textToSubmit,
      createdAt: new Date().toISOString(),
      user: {
        name: session?.user?.name || "You",
        image: session?.user?.image || null,
        customImage: null,
      },
    };

    setComment("");
    setComments(prev => [optimisticComment, ...prev]);
    setEngagement(c => ({ ...c, commentCount: c.commentCount + 1 }));
    setSubmitting(true);

    try {
      const result = await submitCommentAction(photoId, textToSubmit);
      if (result.ok) {
        // Reconcile temporary optimistic comment with permanent server identity
        setComments(prev =>
          prev.map(c =>
            c.id === tempId
              ? {
                  id: result.comment.id,
                  body: result.comment.body,
                  createdAt: result.comment.createdAt,
                  user: {
                    name: result.comment.name,
                    image: result.comment.image,
                    customImage: result.comment.customImage,
                  },
                }
              : c
          )
        );
        setEngagement(c => ({ ...c, commentCount: result.commentCount }));
      } else {
        // Revert optimistic update on server rejection
        setComments(prev => prev.filter(c => c.id !== tempId));
        setEngagement(c => ({ ...c, commentCount: Math.max(0, c.commentCount - 1) }));
        setComment(textToSubmit);
      }
    } catch {
      // Revert optimistic update on network failure
      setComments(prev => prev.filter(c => c.id !== tempId));
      setEngagement(c => ({ ...c, commentCount: Math.max(0, c.commentCount - 1) }));
      setComment(textToSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {isAuthLoading ? (
        <div className={`h-10 w-full rounded-xl animate-pulse ${isDark ? "bg-zinc-900" : "bg-zinc-200"}`} />
      ) : isLoggedIn ? (
        <div className="flex gap-2">
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className={`flex-1 h-10 px-3.5 text-xs border transition-colors rounded-xl focus:outline-none ${
              isDark 
                ? "bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 focus:border-zinc-700" 
                : "bg-zinc-50 border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:border-zinc-300"
            }`}
            placeholder="Write a comment..."
          />
          <button
            onClick={submit}
            disabled={submitting || !comment.trim()}
            className={`h-10 px-4 text-xs font-medium transition disabled:opacity-40 rounded-xl flex items-center justify-center min-w-[64px] ${
              isDark ? "bg-white text-black hover:bg-zinc-200" : "bg-zinc-900 text-white hover:bg-zinc-800"
            }`}
          >
            {submitting ? <LoaderCircle className="animate-spin" /> : "Post"}
          </button>
        </div>
      ) : (
        <button
          onClick={onOpenAuthModal}
          className={`w-full border px-4 py-2.5 text-xs font-medium transition rounded-xl ${
            isDark ? "border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800" : "border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
          }`}
        >
          Sign in to comment
        </button>
      )}

      <div className="space-y-3 pt-2">
        {loading ? (
          <div className="flex justify-center py-6">
            <LoaderCircle className="animate-spin" />
          </div>
        ) : comments.length === 0 ? (
          <p className={`text-xs text-center py-6 ${isDark ? "text-zinc-500" : "text-zinc-400"}`}>No comments yet.</p>
        ) : (
          comments.map((item) => (
            <div key={item.id} className="flex gap-3 group">
              <img
                src={item.user.customImage || item.user.image || "/default-avatar.jpg"}
                alt=""
                className={`h-7 w-7 rounded-full object-cover border shrink-0 ${isDark ? "border-zinc-800" : "border-zinc-200"}`}
              />
              <div className={`flex-1 min-w-0 border p-3 rounded-xl ${
                isDark ? "bg-zinc-950 border-zinc-900" : "bg-zinc-50 border-zinc-200"
              }`}>
                <p className={`text-xs font-medium mb-1 ${isDark ? "text-zinc-300" : "text-zinc-800"}`}>{item.user.name || "User"}</p>
                <p className={`text-xs break-words leading-relaxed ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>{item.body ?? item.comment}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}