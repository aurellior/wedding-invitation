"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  orientation: "portrait" | "landscape";
  objectPosition: string;
}

interface GalleryAlbum {
  id: string;
  title: string;
  shortLabel: string;
  photos: GalleryPhoto[];
}

const GALLERY_ALBUMS: GalleryAlbum[] = [
  {
    id: "gallery-lamaran",
    title: "Momen Lamaran Kami",
    shortLabel: "Momen Lamaran",
    photos: [
      {
        id: "lamaran-01",
        src: "/images/26092026 - Momen Lamaran Kami/DSC05996.JPG",
        alt: "Momen Lamaran Kami — Foto 01",
        orientation: "portrait",
        objectPosition: "50% 20%",
      },
      {
        id: "lamaran-02",
        src: "/images/26092026 - Momen Lamaran Kami/DSC06006.JPG",
        alt: "Momen Lamaran Kami — Foto 02",
        orientation: "landscape",
        objectPosition: "80% 20%",
      },
      {
        id: "lamaran-03",
        src: "/images/26092026 - Momen Lamaran Kami/DSC06013.JPG",
        alt: "Momen Lamaran Kami — Foto 03",
        orientation: "landscape",
        objectPosition: "80% 20%",
      },
      {
        id: "lamaran-04",
        src: "/images/26092026 - Momen Lamaran Kami/DSC06030.JPG",
        alt: "Momen Lamaran Kami — Foto 04",
        orientation: "landscape",
        objectPosition: "50% 20%",
      },
      {
        id: "lamaran-05",
        src: "/images/26092026 - Momen Lamaran Kami/DSC06033.JPG",
        alt: "Momen Lamaran Kami — Foto 05",
        orientation: "landscape",
        objectPosition: "50% 20%",
      },
      {
        id: "lamaran-06",
        src: "/images/26092026 - Momen Lamaran Kami/DSC06046.JPG",
        alt: "Momen Lamaran Kami — Foto 06",
        orientation: "portrait",
        objectPosition: "50% 22%",
      },
      {
        id: "lamaran-07",
        src: "/images/26092026 - Momen Lamaran Kami/DSC06050.JPG",
        alt: "Momen Lamaran Kami — Foto 07",
        orientation: "portrait",
        objectPosition: "50% 22%",
      },
      {
        id: "lamaran-08",
        src: "/images/26092026 - Momen Lamaran Kami/DSC06091.JPG",
        alt: "Momen Lamaran Kami — Foto 08",
        orientation: "landscape",
        objectPosition: "52% 20%",
      },
      {
        id: "lamaran-09",
        src: "/images/26092026 - Momen Lamaran Kami/DSC06111.JPG",
        alt: "Momen Lamaran Kami — Foto 09",
        orientation: "portrait",
        objectPosition: "50% 22%",
      },
    ],
  },
  {
    id: "gallery-fotobiru",
    title: "Momen Foto Biru Kami",
    shortLabel: "Foto Biru",
    photos: [
      {
        id: "fotobiru-01",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9797.JPG",
        alt: "Momen Foto Biru Kami — Foto 01",
        orientation: "portrait",
        objectPosition: "50% 30%",
      },
      {
        id: "fotobiru-02",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9800.JPG",
        alt: "Momen Foto Biru Kami — Foto 02",
        orientation: "portrait",
        objectPosition: "50% 10%",
      },
      {
        id: "fotobiru-03",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9803.JPG",
        alt: "Momen Foto Biru Kami — Foto 03",
        orientation: "portrait",
        objectPosition: "50% 10%",
      },
      {
        id: "fotobiru-04",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9805.JPG",
        alt: "Momen Foto Biru Kami — Foto 04",
        orientation: "portrait",
        objectPosition: "50% 30%",
      },
      {
        id: "fotobiru-05",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9810.JPG",
        alt: "Momen Foto Biru Kami — Foto 05",
        orientation: "portrait",
        objectPosition: "50% 30%",
      },
      {
        id: "fotobiru-06",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9811.JPG",
        alt: "Momen Foto Biru Kami — Foto 06",
        orientation: "portrait",
        objectPosition: "50% 30%",
      },
      {
        id: "fotobiru-07",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9813.JPG",
        alt: "Momen Foto Biru Kami — Foto 07",
        orientation: "portrait",
        objectPosition: "50% 30%",
      },
      {
        id: "fotobiru-08",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9815.JPG",
        alt: "Momen Foto Biru Kami — Foto 08",
        orientation: "portrait",
        objectPosition: "50% 35%",
      },
      {
        id: "fotobiru-09",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9818.JPG",
        alt: "Momen Foto Biru Kami — Foto 09",
        orientation: "portrait",
        objectPosition: "50% 35%",
      },
      {
        id: "fotobiru-10",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9821.JPG",
        alt: "Momen Foto Biru Kami — Foto 10",
        orientation: "portrait",
        objectPosition: "50% 45%",
      },
      {
        id: "fotobiru-11",
        src: "/images/05092026 - Momen Foto Biru Kami/Copy of Copy of IMG_9823.JPG",
        alt: "Momen Foto Biru Kami — Foto 11",
        orientation: "portrait",
        objectPosition: "50% 75%",
      },
    ],
  },
];

function padTwo(num: number): string {
  return String(num).padStart(2, "0");
}

interface GalleryRowProps {
  album: GalleryAlbum;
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
  }, [syncScrollState]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 192, behavior: "smooth" });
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
        className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {album.photos.map((photo, photoIdx) => {
          const indexLabel = padTwo(photoIdx + 1);
          return (
            <figure
              key={photo.id}
              className="relative w-44 shrink-0 snap-start overflow-hidden rounded-2xl border border-[#C6C8B9] bg-[#F5F3EE]"
            >
              <button
                type="button"
                onClick={() => onSelectPhoto(albumIndex, photoIdx)}
                aria-label={`Lihat ${photo.alt} (${indexLabel} dari ${totalLabel})`}
                className="group relative block aspect-[3/4] w-full cursor-pointer overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#3A4A1C]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="176px"
                  quality={75}
                  style={{ objectPosition: photo.objectPosition }}
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </button>
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#131F00]/80 via-[#131F00]/35 to-transparent p-2 pt-6 font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-white tabular-nums">
                <span className="block truncate">
                  {indexLabel} · {album.shortLabel}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

export default function GallerySection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeLightbox, setActiveLightbox] = useState<{
    albumIndex: number;
    photoIndex: number;
  } | null>(null);

  const activeAlbum =
    activeLightbox !== null ? GALLERY_ALBUMS[activeLightbox.albumIndex] : null;
  const activePhoto =
    activeAlbum && activeLightbox !== null
      ? activeAlbum.photos[activeLightbox.photoIndex]
      : null;

  const closeLightbox = useCallback(() => {
    setActiveLightbox(null);
  }, []);

  const stepLightbox = useCallback((dir: -1 | 1) => {
    setActiveLightbox((prev) => {
      if (!prev) return null;
      const total = GALLERY_ALBUMS[prev.albumIndex].photos.length;
      const nextIndex = (prev.photoIndex + dir + total) % total;
      return { ...prev, photoIndex: nextIndex };
    });
  }, []);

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

  return (
    <>
      <section
        id="galeri"
        aria-label="Galeri Foto"
        className="flex flex-col gap-8 overflow-hidden bg-[#FBF9F4] px-6 py-12"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55 }}
          className="flex flex-col items-center gap-2 text-center"
        >
          <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
            GALERI FOTO
          </span>
          <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
            Potret kehangatan dari setiap langkah kami menuju hari bahagia.
          </p>
        </motion.div>

        {GALLERY_ALBUMS.map((album, albumIdx) => (
          <GalleryRow
            key={album.id}
            album={album}
            albumIndex={albumIdx}
            onSelectPhoto={(aIdx, pIdx) =>
              setActiveLightbox({ albumIndex: aIdx, photoIndex: pIdx })
            }
          />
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
              <div className="min-w-0 text-left">
                <p className="truncate font-cover-headline text-[20px] font-semibold italic leading-[26px] text-white">
                  {activeAlbum.title}
                </p>
                <p className="font-cover-body text-[12px] leading-[18px] tracking-[0.5px] text-white/75 tabular-nums">
                  {padTwo(activeLightbox.photoIndex + 1)} /{" "}
                  {padTwo(activeAlbum.photos.length)}
                </p>
              </div>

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
                  src={activePhoto.src}
                  alt={activePhoto.alt}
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

              <p className="font-cover-body text-[12px] tracking-[0.25px] text-white/85 tabular-nums">
                {padTwo(activeLightbox.photoIndex + 1)} · {activeAlbum.shortLabel}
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
