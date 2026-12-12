"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  DEFAULT_GALLERY_PHOTOS,
  GALLERY_ALBUM_META,
  GALLERY_ALBUM_ORDER,
} from "@/lib/config/gallery-defaults";
import { ScrollReveal } from "@/components/invitation/ScrollReveal";
import type { GalleryPhotoRecord } from "@/types/wedding";

export interface GallerySectionProps {
  photos?: GalleryPhotoRecord[];
}

interface GalleryAlbumGroup {
  id: string;
  title: string;
  photos: GalleryPhotoRecord[];
}

function padTwo(num: number): string {
  return String(num).padStart(2, "0");
}

interface GalleryRowProps {
  album: GalleryAlbumGroup;
  albumIndex: number;
  onSelectPhoto: (albumIndex: number, photoIndex: number) => void;
}

function GalleryRow({ album, albumIndex, onSelectPhoto }: GalleryRowProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncScrollState();
    const el = trackRef.current;
    if (!el) return;

    const handleScroll = () => syncScrollState();
    el.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", syncScrollState);

    return () => {
      el.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", syncScrollState);
    };
  }, [syncScrollState, album.photos.length]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const currentScroll = el.scrollLeft;
    const trackRect = el.getBoundingClientRect();
    const scrollPadLeft =
      Number.parseFloat(window.getComputedStyle(el).scrollPaddingLeft) || 0;

    // Calculate each card's exact snap target offset so mixed portrait/landscape cards never snap back
    const snapPositions = Array.from(el.children).map((child) => {
      const rect = (child as HTMLElement).getBoundingClientRect();
      return Math.max(
        0,
        Math.round(currentScroll + (rect.left - trackRect.left) - scrollPadLeft)
      );
    });

    if (dir === 1) {
      const nextTarget = snapPositions.find((pos) => pos > currentScroll + 8);
      el.scrollTo({
        left: nextTarget !== undefined ? Math.min(nextTarget, maxScroll) : maxScroll,
        behavior: "smooth",
      });
    } else {
      let prevTarget = 0;
      for (let i = snapPositions.length - 1; i >= 0; i -= 1) {
        if (snapPositions[i] < currentScroll - 8) {
          prevTarget = snapPositions[i];
          break;
        }
      }
      el.scrollTo({ left: prevTarget, behavior: "smooth" });
    }
  };

  const totalLabel = padTwo(album.photos.length);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-cover-headline text-[22px] font-semibold italic leading-[28px] tracking-[0.25px] text-[#3B4324]">
          {album.title}
        </h3>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={!canScrollPrev}
            aria-label={`Geser kiri ${album.title}`}
            className="relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C6C8B9] bg-[#F5F3EE] text-[#3B4324] transition-all duration-150 ease-out after:absolute after:-inset-1.5 after:content-[''] hover:bg-[#EAE8E3] active:scale-95 disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A1C]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={!canScrollNext}
            aria-label={`Geser kanan ${album.title}`}
            className="relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C6C8B9] bg-[#F5F3EE] text-[#3B4324] transition-all duration-150 ease-out after:absolute after:-inset-1.5 after:content-[''] hover:bg-[#EAE8E3] active:scale-95 disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A1C]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id={album.id}
        ref={trackRef}
        className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto scroll-smooth px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {album.photos.map((photo, photoIdx) => {
          const indexLabel = padTwo(photoIdx + 1);
          const isLandscape = photo.orientation === "landscape";
          const altText =
            photo.alt?.trim() || `${album.title} — Foto ${indexLabel}`;
          return (
            <figure
              key={photo.id}
              className={`relative h-56 shrink-0 snap-start overflow-hidden rounded-2xl border border-[#C6C8B9] bg-[#F5F3EE] ${
                isLandscape ? "aspect-[3/2]" : "aspect-[2/3]"
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPhoto(albumIndex, photoIdx)}
                aria-label={`Lihat ${altText} (${indexLabel} dari ${totalLabel})`}
                className="group relative block h-full w-full cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3A4A1C]"
              >
                <Image
                  src={photo.image_url}
                  alt={altText}
                  fill
                  sizes={isLandscape ? "336px" : "150px"}
                  quality={75}
                  className="block object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </button>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

export default function GallerySection({
  photos = DEFAULT_GALLERY_PHOTOS,
}: GallerySectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeLightbox, setActiveLightbox] = useState<{
    albumIndex: number;
    photoIndex: number;
  } | null>(null);

  const albums = useMemo<GalleryAlbumGroup[]>(() => {
    return GALLERY_ALBUM_ORDER.map((albumKey) => {
      const meta = GALLERY_ALBUM_META[albumKey];
      const albumPhotos = photos
        .filter((p) => p.album_key === albumKey)
        .sort((a, b) => {
          if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        });

      return {
        id: meta.elementId,
        title: meta.title,
        photos: albumPhotos,
      };
    }).filter((album) => album.photos.length > 0);
  }, [photos]);

  const activeAlbum =
    activeLightbox !== null ? albums[activeLightbox.albumIndex] ?? null : null;
  const activePhoto =
    activeAlbum && activeLightbox !== null
      ? activeAlbum.photos[activeLightbox.photoIndex] ?? null
      : null;

  const closeLightbox = useCallback(() => {
    setActiveLightbox(null);
  }, []);

  const stepLightbox = useCallback(
    (dir: -1 | 1) => {
      setActiveLightbox((prev) => {
        if (!prev) return null;
        const targetAlbum = albums[prev.albumIndex];
        if (!targetAlbum || targetAlbum.photos.length === 0) return null;
        const total = targetAlbum.photos.length;
        const nextIndex = (prev.photoIndex + dir + total) % total;
        return { ...prev, photoIndex: nextIndex };
      });
    },
    [albums]
  );

  useEffect(() => {
    if (!activeLightbox) return;

    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        stepLightbox(-1);
      } else if (e.key === "ArrowRight") {
        stepLightbox(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeLightbox, closeLightbox, stepLightbox]);

  if (albums.length === 0) {
    return null;
  }

  return (
    <>
      <section
        id="galeri"
        aria-label="Galeri Foto"
        className="flex flex-col gap-8 overflow-hidden bg-[#FBF9F4] px-6 py-12"
      >
        <ScrollReveal
          variant="fade-up"
          className="flex flex-col items-center gap-2 text-center"
        >
          <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
            GALERI FOTO
          </span>
          <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
            Potret kehangatan dari setiap langkah kami menuju hari bahagia.
          </p>
        </ScrollReveal>

        {albums.map((album, albumIdx) => (
          <ScrollReveal
            key={album.id}
            variant="fade-up"
            delay={albumIdx * 0.08}
            className="w-full"
          >
            <GalleryRow
              album={album}
              albumIndex={albumIdx}
              onSelectPhoto={(aIdx, pIdx) =>
                setActiveLightbox({ albumIndex: aIdx, photoIndex: pIdx })
              }
            />
          </ScrollReveal>
        ))}
      </section>

      {/* Lightweight Accessible Photo Lightbox */}
      <AnimatePresence>
        {activeLightbox && activeAlbum && activePhoto && (
          <motion.div
            key="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeAlbum.title} — ${padTwo(activeLightbox.photoIndex + 1)} dari ${padTwo(activeAlbum.photos.length)}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-between bg-[#131F00]/92 p-4 text-white backdrop-blur-sm"
          >
            {/* Top Bar */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-md items-center justify-between gap-3 pt-1"
            >
              <p className="min-w-0 truncate text-left font-cover-headline text-[20px] font-semibold italic leading-[26px] text-white">
                {activeAlbum.title}
              </p>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Tutup pratinjau foto"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors duration-150 hover:bg-white/20 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6EAAC]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Full-Frame Uncropped Photo */}
            <motion.div
              key={activePhoto.id}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-3 flex w-full max-w-md flex-1 items-center justify-center"
            >
              <div
                className={`relative w-full ${
                  activePhoto.orientation === "landscape"
                    ? "aspect-[3/2] max-h-[70svh]"
                    : "aspect-[2/3] max-h-[72svh]"
                }`}
              >
                <Image
                  src={activePhoto.image_url}
                  alt={
                    activePhoto.alt?.trim() ||
                    `${activeAlbum.title} — Foto ${padTwo(activeLightbox.photoIndex + 1)}`
                  }
                  fill
                  sizes="(max-width: 768px) 92vw, 448px"
                  quality={85}
                  priority
                  className="rounded-xl object-contain"
                />
              </div>
            </motion.div>

            {/* Bottom Prev / Next Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-md items-center justify-between gap-4 pb-2"
            >
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="Foto sebelumnya"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors duration-150 hover:bg-white/20 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6EAAC]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <p className="font-cover-body text-[12px] tracking-[0.5px] text-white/85 tabular-nums">
                {padTwo(activeLightbox.photoIndex + 1)} /{" "}
                {padTwo(activeAlbum.photos.length)}
              </p>

              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="Foto berikutnya"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors duration-150 hover:bg-white/20 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6EAAC]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
