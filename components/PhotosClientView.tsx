/* eslint-disable @next/next/no-img-element */
"use client";


import React, { startTransition, ViewTransition, useState, useMemo, useEffect, useRef, memo, useCallback, useDeferredValue } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 

  Heart, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpRight,
  Maximize2,
  Search,
  X,
  Play,
  Pause,
  ArrowUp,
  ShieldAlert,
  SlidersHorizontal,
  Check,
  LayoutGrid,
  Grid3X3,
} from "lucide-react";
import { rememberGallery } from "@/lib/gallery-order";
import NavigationHint from "./NavigationHint";
import SubmitPhotoModal from "@/components/SubmitPhotoModal";
import { getApprovedPhotos } from "@/lib/api/photos";

interface PhotosClientViewProps {
  galleryOrigin: string | null;
  initialError: boolean;
  initialPhotos: any[];
  initialCursor?: string | null;
  initialSeed?: number;
  categories: { label: string; value: string }[];
}

interface PhotoCardProps {
  photo: any;
  index: number;
  isFavorited: boolean;
  onToggleFavorite: (photoId: number, e?: React.MouseEvent) => void;
  onOpenLightbox: (photoId: number) => void;
  ageVerified: boolean;
  onRequireAgeVerification: () => void;
}

const PhotoCard = memo(function PhotoCard({
  photo,
  index,
  isFavorited,
  onToggleFavorite,
  onOpenLightbox,
  ageVerified,
  onRequireAgeVerification,
}: PhotoCardProps) {
  const [nsfwRevealed, setNsfwRevealed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const isNsfw = photo.isNsfw;
  const showBlur = isNsfw && (!ageVerified || !nsfwRevealed);

  const isOptimizable =
    photo.url &&
    (photo.url.startsWith("/") ||
      photo.url.includes("utfs.io") ||
      photo.url.includes("ufs.sh") ||
      photo.url.includes("googleusercontent.com") ||
      photo.url.includes("uploadthing.com") ||
      photo.url.includes("placehold.co"));

  return (
    <article className="photo-card-optimized group">
      <div className="gallery-frame">
        {isOptimizable && !imageFailed ? (
          <Image
            src={photo.url}
            alt={photo.title || "Gallery Item"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1536px) 33vw, 25vw"
            loading={index < 4 ? "eager" : "lazy"}
            fetchPriority={index < 2 ? "high" : "auto"}
            onError={() => setImageFailed(true)}
            className={`object-cover transition-transform duration-500 group-hover:scale-[1.025] ${
              showBlur ? "blur-2xl scale-110 select-none" : ""
            }`}
          />
        ) : (
          <img
            src={photo.url}
            alt={photo.title || "Gallery Item"}
            loading={index < 4 ? "eager" : "lazy"}
            decoding="async"
            className={`w-full h-full object-cover block transition-transform duration-500 group-hover:scale-[1.025] ${
              showBlur ? "blur-2xl scale-110 select-none" : ""
            }`}
          />
        )}

        {!showBlur && (
          <Link className="open-print" href={`/photos/${photo.id}`}
            aria-label={`Open ${photo.title || "photograph"}`}>
            <NavigationHint />
          </Link>
        )}

        {showBlur && (
          <div 
            className="absolute inset-0 bg-black/85 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center z-20 gap-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <ShieldAlert className="w-9 h-9 text-rose-500 animate-pulse" />
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs uppercase tracking-widest text-white font-bold">Mature Content (18+)</span>
              <span className="font-mono text-[10px] text-zinc-400">This capture contains sensitive or artistic nudity.</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!ageVerified) {
                  onRequireAgeVerification();
                } else {
                  setNsfwRevealed(true);
                }
              }}
              className="mt-2 px-5 py-2.5 rounded-xl bg-white text-black font-mono text-[10px] uppercase tracking-widest font-bold hover:bg-zinc-200 transition-all cursor-pointer shadow-lg"
            >
              Show Photo
            </button>
          </div>
        )}

        {!showBlur && (
          <div className="photo-overlay">
            <div className="photo-actions">
              <button aria-label="Save to favorites" aria-pressed={isFavorited}
                onClick={(e) => onToggleFavorite(photo.id, e)}>
                <Heart size={17} fill={isFavorited ? "currentColor" : "none"} />
              </button>
              <button aria-label="Quick Preview" onClick={() => onOpenLightbox(photo.id)}>
                <Maximize2 size={16} />
              </button>
            </div>
            <div className="photo-credit">
              <h3>{photo.title || "Untitled"}</h3>
              <p>{photo.authorName || "Anonymous"}{photo.location && ` · ${photo.location}`}</p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
});

const ScrollToTopButton = memo(function ScrollToTopButton() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const visible = window.scrollY > 400;
          setShowScrollTop(prev => (prev !== visible ? visible : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <AnimatePresence>
      {showScrollTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 15 }}
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}
          aria-label="Scroll to top"
          className="back-to-top"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
});

export default function PhotosClientView({
  galleryOrigin,
  initialError,
  initialPhotos = [],
  initialCursor = null,
  initialSeed,
  categories = [],
}: PhotosClientViewProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  const [photos, setPhotos] = useState(initialPhotos);
  const [loadFailed, setLoadFailed] = useState(initialError);
  const requestId = useRef(0);
  const [nextCursor, setNextCursor] = useState<string | null>(initialCursor ?? null);
  const [seed] = useState<number>(() =>
    typeof initialSeed === "number" && !Number.isNaN(initialSeed)
      ? initialSeed
      : Math.floor(Math.random() * 1000000)
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [layoutMode, setLayoutMode] = useState<"large" | "compact">("large");
  
  const [favorites, setFavorites] = useState<number[]>([]);
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const [ageVerified, setAgeVerified] = useState(false);
  const [showAgeModal, setShowAgeModal] = useState(false);
  
  const [lightboxPhotoId, setLightboxPhotoId] = useState<number | null>(null);
  const [isSlideshowPlaying, setIsSlideshowPlaying] = useState(false);

  useEffect(() => {
    try {
      const storedFavs = localStorage.getItem("astrospectrum_favorites");
      if (storedFavs) {
        const ids = JSON.parse(storedFavs);
        if (Array.isArray(ids)) setFavorites(ids.map(Number).filter(Number.isInteger));
      }
      
      const isVerified = localStorage.getItem("astrospectrum_age_verified");
      if (isVerified === "true") setAgeVerified(true);

      const storedLayout = localStorage.getItem("astrospectrum_layout_mode");
      if (storedLayout === "compact" || storedLayout === "large") {
        setLayoutMode(storedLayout);
      }
    } catch (e) {
      console.error(e);
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target as Node)) {
        setIsCategoryDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggleLayout = useCallback(() => {
    const nextMode = layoutMode === "large" ? "compact" : "large";
    startTransition(() => setLayoutMode(nextMode));
    try {
      localStorage.setItem("astrospectrum_layout_mode", nextMode);
    } catch {
      // The layout still changes when the browser blocks local storage.
    }
  }, [layoutMode]);

  const handleVerifyAge = useCallback(() => {
    setAgeVerified(true);
    setShowAgeModal(false);
    try {
      localStorage.setItem("astrospectrum_age_verified", "true");
    } catch (e) {}
  }, []);

  const handleOpenLightbox = useCallback((id: number) => {
    setLightboxPhotoId(id);
  }, []);

  const handleRequireAgeVerification = useCallback(() => {
    setShowAgeModal(true);
  }, []);

  const toggleFavorite = useCallback((photoId: number, e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    setFavorites((prev) => {
      const updated = prev.includes(photoId)
        ? prev.filter((id) => id !== photoId)
        : [...prev, photoId];
      
      try {
        localStorage.setItem("astrospectrum_favorites", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
  }, []);

  const fetchPage = useCallback(async (category: string, cursor: string | null = null) => {
    const id = ++requestId.current;
    setIsLoadingMore(true);
    setLoadFailed(false);
    if (!cursor) {
      setPhotos([]);
      setNextCursor(null);
    }
    try {
      const result = await getApprovedPhotos({ cursor, seed, limit: 16, category: category || undefined });
      if (id !== requestId.current) return;
      if (!Array.isArray(result?.photos)) throw new Error("Invalid gallery response");
      setPhotos(previous => {
        if (!cursor) return result.photos;
        const existing = new Set(previous.map(photo => photo.id));
        return [...previous, ...result.photos.filter(photo => !existing.has(photo.id))];
      });
      setNextCursor(result.nextCursor);
    } catch (error) {
      if (id !== requestId.current) return;
      console.warn("Could not load community photos.", error);
      setLoadFailed(true);
    } finally {
      if (id === requestId.current) setIsLoadingMore(false);
    }
  }, [seed]);

  function handleSelectCategory(category: string) {
    setSelectedCategory(category);
    setIsCategoryDropdownOpen(false);
    void fetchPage(category);
  }

  function handleResetFilters() {
    setSearchQuery("");
    setShowFavoritesOnly(false);
    handleSelectCategory("");
  }

  const filteredPhotos = useMemo(() => {
    if (!Array.isArray(photos)) return [];
    let result = photos;

    if (showFavoritesOnly) {
      result = result.filter((p) => favoriteSet.has(p.id));
    }

    if (selectedCategory) {
      result = result.filter(
        (p) => p.category === selectedCategory || p.categoryId === selectedCategory
      );
    }

    if (deferredSearchQuery.trim()) {
      const q = deferredSearchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.location?.toLowerCase().includes(q) ||
          p.authorName?.toLowerCase().includes(q) ||
          p.camera?.toLowerCase().includes(q)
      );
    }

    return result;
  }, [photos, showFavoritesOnly, selectedCategory, favoriteSet, deferredSearchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        if (e.key === "Escape") {
          (e.target as HTMLInputElement).blur();
        }
        return;
      }

      if (e.key === "/" && !lightboxPhotoId) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setLightboxPhotoId(null);
        setIsSlideshowPlaying(false);
        setShowAgeModal(false);
        setIsCategoryDropdownOpen(false);
      }
      if (lightboxPhotoId) {
        if (e.key === "ArrowRight") {
          const idx = filteredPhotos.findIndex((p) => p.id === lightboxPhotoId);
          if (idx < filteredPhotos.length - 1) {
            setLightboxPhotoId(filteredPhotos[idx + 1].id);
          }
        }
        if (e.key === "ArrowLeft") {
          const idx = filteredPhotos.findIndex((p) => p.id === lightboxPhotoId);
          if (idx > 0) {
            setLightboxPhotoId(filteredPhotos[idx - 1].id);
          }
        }
        if (e.key === " " && !(e.target as HTMLElement).closest("button, a")) {
          e.preventDefault();
          setIsSlideshowPlaying((prev) => !prev);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxPhotoId, filteredPhotos]);

  const lightboxIndex = useMemo(() => {
    if (!lightboxPhotoId) return -1;
    return filteredPhotos.findIndex((p) => p.id === lightboxPhotoId);
  }, [filteredPhotos, lightboxPhotoId]);

  const activeLightboxPhoto = lightboxIndex !== -1 ? filteredPhotos[lightboxIndex] : null;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSlideshowPlaying && lightboxPhotoId && filteredPhotos.length > 0) {
      interval = setInterval(() => {
        const idx = filteredPhotos.findIndex((p) => p.id === lightboxPhotoId);
        if (idx < filteredPhotos.length - 1) {
          setLightboxPhotoId(filteredPhotos[idx + 1].id);
        } else {
          setLightboxPhotoId(filteredPhotos[0].id);
        }
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isSlideshowPlaying, lightboxPhotoId, filteredPhotos]);

  const selectedCategoryLabel = useMemo(() => {
    if (!selectedCategory) return "Category";
    const found = categories.find((c) => c.value === selectedCategory);
    return found ? found.label : "Category";
  }, [selectedCategory, categories]);

  const hasFilters = Boolean(searchQuery.trim() || selectedCategory || showFavoritesOnly);

  return (
    <div className="min-h-screen bg-(--bg) text-(--text) flex flex-col items-center selection:bg-(--accent) selection:text-(--bg)">
      
      <div className="archive community-gallery">
        <header className="page-heading reveal">
          <div>
            <h1 className="display-title">Gallery</h1>
          </div>
          {galleryOrigin ? (
            <a className="pill" href={`${galleryOrigin}/photos`}>Submit photo <ArrowUpRight size={18} /></a>
          ) : (
            <button className="pill" onClick={() => setIsSubmitOpen(true)}>
              Submit photo <Plus size={18} />
            </button>
          )}
        </header>

        <div className="archive-tools">
          <div className="gallery-search">
            <Search size={18} />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search photos, places or cameras"
              aria-label="Search gallery"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} aria-label="Clear search"><X size={16} /></button>
            )}
          </div>

          <div className="gallery-filters">
            <button aria-pressed={showFavoritesOnly} onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}>
              <Heart size={16} fill={showFavoritesOnly ? "currentColor" : "none"} />
              Saved{favorites.length > 0 ? ` (${favorites.length})` : ""}
            </button>
            <button onClick={handleToggleLayout} aria-label="Toggle grid layout view"
              title={layoutMode === "large" ? "Switch to compact grid" : "Switch to large grid"}>
              {layoutMode === "large" ? <Grid3X3 size={17} /> : <LayoutGrid size={17} />}
              <span>{layoutMode === "large" ? "Compact" : "Large"}</span>
            </button>
            <div className="relative" ref={categoryDropdownRef}
              onKeyDown={event => {
                if (event.key === "Escape") {
                  setIsCategoryDropdownOpen(false);
                  event.currentTarget.querySelector("button")?.focus();
                }
              }}>
              <button onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                aria-label="Select category" aria-expanded={isCategoryDropdownOpen}>
                <SlidersHorizontal size={16} />
                <span className="truncate">{selectedCategoryLabel}</span>
              </button>
              <AnimatePresence>
                {isCategoryDropdownOpen && (
                  <motion.div
                    data-lenis-prevent
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }}
                    className="category-list">
                    {[{ value: "", label: "All categories" }, ...categories].map(cat => (
                      <button key={cat.value} onClick={() => handleSelectCategory(cat.value)}
                        aria-pressed={selectedCategory === cat.value}>
                        {cat.label}
                        {selectedCategory === cat.value && <Check size={16} />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {filteredPhotos.length === 0 ? (
          <div className="gallery-status" role="status">
            {isLoadingMore ? <p>Loading photographs…</p> : loadFailed ? (
              <>
                <h2>We couldn’t load the gallery.</h2>
                <button className="pill" onClick={() => fetchPage(selectedCategory)}>Try again</button>
              </>
            ) : hasFilters ? (
              <>
                <h2>{nextCursor ? "No matches in the photos loaded so far." : "No matching photographs."}</h2>
                {nextCursor && (
                  <button className="pill" onClick={() => fetchPage(selectedCategory, nextCursor)}>Load more photos</button>
                )}
                <button className="pill" onClick={handleResetFilters}>Clear filters</button>
              </>
            ) : (
              <h2>No photographs have been published yet.</h2>
            )}
          </div>
        ) : (
          <div className="gallery-results">
            <div className="photo-matrix" data-layout={layoutMode}
              onClickCapture={event => {
                const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a.open-print");
                if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
                const image = link.parentElement?.querySelector("img");
                rememberGallery(Number(link.pathname.split("/").pop()), filteredPhotos.map(p => p.id), image?.currentSrc);
              }}>
              {filteredPhotos.map((photo, index) => (
                <ViewTransition key={photo.id} default="none" update="reframe">
                  <PhotoCard
                    photo={photo}
                    index={index}
                    isFavorited={favoriteSet.has(photo.id)}
                    onToggleFavorite={toggleFavorite}
                    onOpenLightbox={handleOpenLightbox}
                    ageVerified={ageVerified}
                    onRequireAgeVerification={handleRequireAgeVerification}
                  />
                </ViewTransition>
              ))}
            </div>

            {nextCursor && (
              <button type="button" className="load-photos"
                onClick={() => fetchPage(selectedCategory, nextCursor)} disabled={isLoadingMore}>
                {isLoadingMore ? "Loading…" : loadFailed ? "Try loading more photos again" : "Load more photos"}
              </button>
            )}
          </div>
        )}

      </div>

      <ScrollToTopButton />

      <AnimatePresence>
        {showAgeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative max-w-md w-full bg-zinc-950 border border-white/15 rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center text-white shadow-2xl gap-5"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500">
                <ShieldAlert className="w-6 h-6" />
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold">Age Verification Required</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  You must be 18 years or older to view mature and sensitive content in this gallery. Please confirm your age to proceed.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
                <button
                  onClick={() => setShowAgeModal(false)}
                  className="flex-1 py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono uppercase tracking-widest text-zinc-300 hover:bg-zinc-800 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVerifyAge}
                  className="flex-1 py-3 px-4 rounded-xl bg-white text-black text-xs font-mono uppercase tracking-widest font-bold hover:bg-zinc-200 transition-all cursor-pointer shadow-lg"
                >
                  I am 18 or older
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {lightboxPhotoId && activeLightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Photograph preview"
            data-lenis-prevent
            className="gallery-preview fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-2 sm:p-8"
            onClick={() => {
              setLightboxPhotoId(null);
              setIsSlideshowPlaying(false);
            }}
          >
            <div
              className="relative max-w-6xl w-full max-h-[92vh] flex flex-col items-center bg-(--surface) border border-white/15 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="preview-bar">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-(--accent)">
                    {lightboxIndex + 1} of {filteredPhotos.length}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsSlideshowPlaying(!isSlideshowPlaying)}
                    aria-label="Slideshow toggle"
                    className={`px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase tracking-[0.2em] border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      isSlideshowPlaying
                        ? "bg-(--accent) text-(--bg) border-(--accent) font-bold shadow-md"
                        : "bg-(--surface) text-(--text) border-white/10 hover:bg-(--surface-3)"
                    }`}
                  >
                    {isSlideshowPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{isSlideshowPlaying ? "Playing" : "Slideshow"}</span>
                  </button>

                  <button
                    onClick={() => {
                      setLightboxPhotoId(null);
                      setIsSlideshowPlaying(false);
                    }}
                    aria-label="Close"
                    className="p-2 rounded-xl bg-(--surface) border border-white/10 text-(--text) hover:bg-rose-500 hover:border-rose-500 hover:text-white transition-all cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative w-full min-h-0 h-[70svh] bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={activeLightboxPhoto.url}
                  alt={activeLightboxPhoto.title || "Preview"}
                  className="w-full h-full object-contain"
                />

                {lightboxIndex > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxPhotoId(filteredPhotos[lightboxIndex - 1].id);
                    }}
                    aria-label="Previous photo"
                    className="absolute left-2 grid place-items-center bg-black/50 text-white hover:bg-black/80 transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                )}
                {lightboxIndex < filteredPhotos.length - 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxPhotoId(filteredPhotos[lightboxIndex + 1].id);
                    }}
                    aria-label="Next photo"
                    className="absolute right-2 grid place-items-center bg-black/50 text-white hover:bg-black/80 transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                )}
              </div>

              <div className="preview-caption">
                <h3 className="truncate">{activeLightboxPhoto.title}</h3>
                <Link href={`/photos/${activeLightboxPhoto.id}`}>
                  View details <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!galleryOrigin && (
        <SubmitPhotoModal
          isOpen={isSubmitOpen}
          onClose={() => setIsSubmitOpen(false)}
        />
      )}

    </div>
  );
}