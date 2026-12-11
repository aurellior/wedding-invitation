"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  GripVertical,
  Images,
  Loader2,
  RectangleHorizontal,
  RectangleVertical,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import {
  GALLERY_ALBUM_META,
  GALLERY_ALBUM_ORDER,
} from "@/lib/config/gallery-defaults";
import type {
  GalleryAlbumKey,
  GalleryOrientation,
  GalleryPhotoRecord,
} from "@/types/wedding";

interface GalleryManagementClientProps {
  initialPhotos: GalleryPhotoRecord[];
}

interface PreparedUploadImage {
  blob: Blob;
  fileName: string;
  width: number;
  height: number;
  orientation: GalleryOrientation;
}

const MAX_DIMENSION_PX = 1920;
const MAX_COMPRESSED_BYTES = 3.8 * 1024 * 1024;
const ALLOWED_INPUT_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

async function decodeImageDimensions(file: File): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Gagal membaca gambar "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

async function prepareImageForUpload(file: File): Promise<PreparedUploadImage> {
  const { source, width: srcW, height: srcH, cleanup } =
    await decodeImageDimensions(file);

  try {
    const longestSide = Math.max(srcW, srcH);
    const scale =
      longestSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / longestSide : 1;
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));
    const orientation: GalleryOrientation =
      targetW > targetH ? "landscape" : "portrait";

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser tidak mendukung pemrosesan canvas gambar.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, targetW, targetH);

    // Output WebP for WebP/PNG sources when supported, otherwise JPEG for compact DSLR compression
    const preferredMime =
      file.type === "image/webp" ? "image/webp" : "image/jpeg";
    const ext = preferredMime === "image/webp" ? "webp" : "jpg";

    let blob = await canvasToBlob(canvas, preferredMime, 0.85);
    if (!blob || blob.size > MAX_COMPRESSED_BYTES) {
      blob = await canvasToBlob(canvas, "image/jpeg", 0.72);
    }

    if (!blob) {
      throw new Error(`Gagal mengompresi gambar "${file.name}".`);
    }

    if (blob.size > 4 * 1024 * 1024) {
      throw new Error(
        `Ukuran gambar "${file.name}" masih melebihi 4 MB setelah kompresi.`
      );
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "gallery-photo";
    return {
      blob,
      fileName: `${baseName}.${ext}`,
      width: targetW,
      height: targetH,
      orientation,
    };
  } finally {
    cleanup();
  }
}

export default function GalleryManagementClient({
  initialPhotos,
}: GalleryManagementClientProps) {
  const [photos, setPhotos] = useState<GalleryPhotoRecord[]>(initialPhotos);
  const [activeAlbum, setActiveAlbum] = useState<GalleryAlbumKey>("lamaran");

  // Upload states
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
    currentFile: string;
  } | null>(null);

  // Reorder & update states
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Delete & preview states
  const [photoToDelete, setPhotoToDelete] = useState<GalleryPhotoRecord | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<GalleryPhotoRecord | null>(
    null
  );

  // Feedback toast banner
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showBanner = useCallback(
    (type: "success" | "error", message: string) => {
      if (bannerTimerRef.current) {
        clearTimeout(bannerTimerRef.current);
      }
      setStatusBanner({ type, message });
      bannerTimerRef.current = setTimeout(() => {
        setStatusBanner(null);
      }, 4500);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) {
        clearTimeout(bannerTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!previewPhoto) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewPhoto(null);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [previewPhoto]);

  const albumCounts = useMemo(() => {
    return {
      lamaran: photos.filter((p) => p.album_key === "lamaran").length,
      fotobiru: photos.filter((p) => p.album_key === "fotobiru").length,
    };
  }, [photos]);

  const activePhotos = useMemo(() => {
    return photos
      .filter((p) => p.album_key === activeAlbum)
      .sort((a, b) => {
        if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
        return (
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      });
  }, [photos, activeAlbum]);

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter((file) =>
      ALLOWED_INPUT_TYPES.has(file.type.toLowerCase())
    );

    if (incoming.length === 0) {
      showBanner(
        "error",
        "Pilih file gambar berformat JPG, PNG, atau WebP."
      );
      return;
    }

    const targetAlbum = activeAlbum;
    const targetAlbumTitle = GALLERY_ALBUM_META[targetAlbum].title;
    let uploadedCount = 0;
    const failedFiles: string[] = [];

    for (let i = 0; i < incoming.length; i += 1) {
      const file = incoming[i];
      setUploadProgress({
        current: i + 1,
        total: incoming.length,
        currentFile: file.name,
      });

      try {
        const prepared = await prepareImageForUpload(file);
        const formData = new FormData();
        formData.append("file", prepared.blob, prepared.fileName);
        formData.append("albumKey", targetAlbum);
        formData.append("orientation", prepared.orientation);
        formData.append("width", String(prepared.width));
        formData.append("height", String(prepared.height));
        formData.append("alt", `${targetAlbumTitle} — Foto`);

        const response = await fetch("/api/gallery", {
          method: "POST",
          body: formData,
        });

        const payload = (await response.json()) as {
          data?: GalleryPhotoRecord;
          error?: string;
        };

        if (!response.ok || !payload.data) {
          throw new Error(
            payload.error || `Gagal mengunggah ${file.name}.`
          );
        }

        const createdPhoto = payload.data;
        setPhotos((prev) => [...prev, createdPhoto]);
        uploadedCount += 1;
      } catch (err) {
        console.error(`Upload error for ${file.name}:`, err);
        failedFiles.push(
          err instanceof Error ? err.message : `Gagal mengunggah ${file.name}`
        );
      }
    }

    setUploadProgress(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (uploadedCount > 0 && failedFiles.length === 0) {
      showBanner(
        "success",
        `${uploadedCount} foto berhasil diunggah ke ${targetAlbumTitle}.`
      );
    } else if (uploadedCount > 0 && failedFiles.length > 0) {
      showBanner(
        "error",
        `${uploadedCount} foto terunggah, ${failedFiles.length} gagal: ${failedFiles[0]}`
      );
    } else {
      showBanner(
        "error",
        failedFiles[0] || "Gagal mengunggah foto ke galeri."
      );
    }
  };

  const persistAlbumOrder = async (
    albumKey: GalleryAlbumKey,
    reorderedAlbumPhotos: GalleryPhotoRecord[],
    previousSnapshot: GalleryPhotoRecord[]
  ) => {
    const orderedIds = reorderedAlbumPhotos.map((p) => p.id);
    const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]));

    // Optimistic update
    setPhotos((prev) =>
      prev.map((photo) =>
        photo.album_key === albumKey && orderMap.has(photo.id)
          ? { ...photo, sort_order: orderMap.get(photo.id)! }
          : photo
      )
    );

    setIsSavingOrder(true);
    try {
      const response = await fetch("/api/gallery", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reorder",
          albumKey,
          orderedIds,
        }),
      });

      const payload = (await response.json()) as {
        data?: GalleryPhotoRecord[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || "Gagal menyimpan urutan foto.");
      }

      if (Array.isArray(payload.data)) {
        setPhotos(payload.data);
      }
      showBanner("success", "Urutan foto tersimpan dan langsung aktif.");
    } catch (err) {
      setPhotos(previousSnapshot);
      showBanner(
        "error",
        err instanceof Error ? err.message : "Gagal menyimpan urutan foto."
      );
    } finally {
      setIsSavingOrder(false);
    }
  };

  const handleMovePhoto = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (
      targetIndex < 0 ||
      targetIndex >= activePhotos.length ||
      isSavingOrder ||
      Boolean(uploadProgress)
    ) {
      return;
    }

    const previousSnapshot = photos;
    const nextOrder = [...activePhotos];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(targetIndex, 0, moved);

    await persistAlbumOrder(activeAlbum, nextOrder, previousSnapshot);
  };

  const handleCardDrop = async (targetId: string) => {
    const sourceId = draggedId;
    setDraggedId(null);
    setDragOverId(null);

    if (
      !sourceId ||
      sourceId === targetId ||
      isSavingOrder ||
      Boolean(uploadProgress)
    ) {
      return;
    }

    const fromIndex = activePhotos.findIndex((p) => p.id === sourceId);
    const toIndex = activePhotos.findIndex((p) => p.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const previousSnapshot = photos;
    const nextOrder = [...activePhotos];
    const [moved] = nextOrder.splice(fromIndex, 1);
    nextOrder.splice(toIndex, 0, moved);

    await persistAlbumOrder(activeAlbum, nextOrder, previousSnapshot);
  };

  const handleToggleOrientation = async (photo: GalleryPhotoRecord) => {
    if (updatingId || Boolean(uploadProgress)) return;

    const nextOrientation: GalleryOrientation =
      photo.orientation === "landscape" ? "portrait" : "landscape";
    const previousSnapshot = photos;

    setUpdatingId(photo.id);
    setPhotos((prev) =>
      prev.map((item) =>
        item.id === photo.id ? { ...item, orientation: nextOrientation } : item
      )
    );

    try {
      const response = await fetch("/api/gallery", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update",
          id: photo.id,
          orientation: nextOrientation,
        }),
      });

      const payload = (await response.json()) as {
        data?: GalleryPhotoRecord;
        error?: string;
      };

      if (!response.ok || !payload.data) {
        throw new Error(payload.error || "Gagal mengubah orientasi foto.");
      }

      const updatedPhoto = payload.data;
      setPhotos((prev) =>
        prev.map((item) => (item.id === updatedPhoto.id ? updatedPhoto : item))
      );
      showBanner(
        "success",
        `Orientasi foto diubah ke ${nextOrientation === "landscape" ? "Landscape (3:2)" : "Portrait (2:3)"}.`
      );
    } catch (err) {
      setPhotos(previousSnapshot);
      showBanner(
        "error",
        err instanceof Error ? err.message : "Gagal mengubah orientasi foto."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!photoToDelete) return;

    setIsDeleting(true);
    try {
      const response = await fetch(
        `/api/gallery?id=${encodeURIComponent(photoToDelete.id)}`,
        { method: "DELETE" }
      );

      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Gagal menghapus foto.");
      }

      setPhotos((prev) => prev.filter((item) => item.id !== photoToDelete.id));
      setPhotoToDelete(null);
      showBanner("success", "Foto berhasil dihapus dari galeri.");
    } catch (err) {
      showBanner(
        "error",
        err instanceof Error ? err.message : "Gagal menghapus foto."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const isUploading = Boolean(uploadProgress);
  const currentMeta = GALLERY_ALBUM_META[activeAlbum];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#243830]">
            <Images className="h-3.5 w-3.5 text-[#C5A059]" />
            Manajemen Galeri Foto
          </span>
          <h1 className="mt-2 font-serif-luxury text-2xl font-bold text-[#243830] sm:text-3xl">
            Galeri Foto Undangan
          </h1>
          <p className="mt-1 text-sm text-[#222624]/70">
            Unggah foto baru, sesuaikan orientasi tampilan, dan atur urutan
            carousel yang tampil langsung di halaman undangan.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-[#243830]/75 tabular-nums">
          {isSavingOrder ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-[#FAF7F2] px-3 py-1.5 text-[#243830]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C5A059]" />
              Menyimpan urutan...
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D1A7]/70 bg-white px-3 py-1.5">
              Total {photos.length} foto aktif
            </span>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {statusBanner && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
            statusBanner.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusBanner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{statusBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            aria-label="Tutup notifikasi"
            className="cursor-pointer rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Album Selector Tabs */}
      <div
        role="tablist"
        aria-label="Pilih Album Galeri"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {GALLERY_ALBUM_ORDER.map((albumKey) => {
          const meta = GALLERY_ALBUM_META[albumKey];
          const isSelected = activeAlbum === albumKey;
          const count = albumCounts[albumKey];
          return (
            <button
              key={albumKey}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveAlbum(albumKey)}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#243830] ${
                isSelected
                  ? "border-[#243830] bg-[#243830] text-[#FAF7F2] shadow-md"
                  : "border-[#E5D1A7]/70 bg-white text-[#243830] hover:border-[#C5A059] hover:bg-[#FAF7F2]"
              }`}
            >
              <div className="min-w-0">
                <p className="truncate font-serif-luxury text-lg font-semibold">
                  {meta.title}
                </p>
                <p
                  className={`mt-0.5 truncate text-xs ${
                    isSelected ? "text-[#E5D1A7]/90" : "text-[#222624]/60"
                  }`}
                >
                  {meta.description}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
                  isSelected
                    ? "bg-[#C5A059] text-[#243830]"
                    : "bg-[#FAF7F2] text-[#243830] border border-[#E5D1A7]"
                }`}
              >
                {count} foto
              </span>
            </button>
          );
        })}
      </div>

      {/* Multi-File Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isUploading) setIsDraggingFiles(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDraggingFiles(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFiles(false);
          if (!isUploading && e.dataTransfer.files?.length > 0) {
            void handleFilesSelected(e.dataTransfer.files);
          }
        }}
        className={`rounded-3xl border-2 border-dashed p-6 transition-colors ${
          isDraggingFiles
            ? "border-[#C5A059] bg-[#C5A059]/10"
            : "border-[#C5A059]/50 bg-white"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          disabled={isUploading}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              void handleFilesSelected(e.target.files);
            }
          }}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E5D1A7] bg-[#FAF7F2] text-[#243830]">
              {isUploading ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#C5A059]" />
              ) : (
                <Upload className="h-5 w-5 text-[#C5A059]" />
              )}
            </div>
            <div>
              <h2 className="font-serif-luxury text-lg font-semibold text-[#243830]">
                Unggah Foto ke {currentMeta.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#222624]/65">
                Tarik &amp; lepaskan beberapa foto sekaligus (JPG, PNG, WebP).
                Orientasi landscape/portrait terdeteksi &amp; dikompresi otomatis
                sebelum diunggah.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#243830] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] shadow-sm transition-all hover:bg-[#1b2b25] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#243830]"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="tabular-nums">
                  Mengunggah {uploadProgress?.current}/{uploadProgress?.total}...
                </span>
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 text-[#E5D1A7]" />
                <span>Pilih Foto</span>
              </>
            )}
          </button>
        </div>

        {uploadProgress && (
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#243830]/75">
              <span className="truncate">
                Memproses: {uploadProgress.currentFile}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">
                {Math.round((uploadProgress.current / uploadProgress.total) * 100)}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#FAF7F2]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#243830] to-[#C5A059] transition-all duration-300"
                style={{
                  width: `${Math.round(
                    (uploadProgress.current / uploadProgress.total) * 100
                  )}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Reorder Hint + Photo Grid */}
      <div className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-serif-luxury text-lg font-semibold text-[#243830]">
            Urutan Foto — {currentMeta.title}
          </h3>
          <p className="text-xs text-[#222624]/60">
            Seret kartu foto (desktop) atau klik tombol panah kiri/kanan untuk
            mengubah urutan tampilan.
          </p>
        </div>

        {activePhotos.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-[#E5D1A7]/70 bg-white px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF7F2] text-[#C5A059]">
              <Images className="h-6 w-6" />
            </div>
            <div>
              <p className="font-serif-luxury text-lg font-semibold text-[#243830]">
                Belum ada foto di {currentMeta.title}
              </p>
              <p className="mt-1 text-xs text-[#222624]/65">
                Unggah foto pertama melalui tombol &ldquo;Pilih Foto&rdquo; di
                atas agar album ini tampil di halaman undangan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#243830] px-4 py-2 text-xs font-semibold text-[#FAF7F2] transition-colors hover:bg-[#1b2b25]"
            >
              <Upload className="h-3.5 w-3.5 text-[#E5D1A7]" />
              Unggah Foto Sekarang
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activePhotos.map((photo, idx) => {
              const isLandscape = photo.orientation === "landscape";
              const isDragged = draggedId === photo.id;
              const isDropTarget =
                dragOverId === photo.id && draggedId !== photo.id;
              const isUpdating = updatingId === photo.id;

              return (
                <article
                  key={photo.id}
                  draggable={!isUploading && !isSavingOrder}
                  onDragStart={(e) => {
                    setDraggedId(photo.id);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", photo.id);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (draggedId && draggedId !== photo.id) {
                      setDragOverId(photo.id);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverId === photo.id) {
                      setDragOverId(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    void handleCardDrop(photo.id);
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-150 ${
                    isDropTarget
                      ? "scale-[1.01] border-[#C5A059] ring-2 ring-[#C5A059]"
                      : "border-[#E5D1A7]/70 hover:border-[#C5A059]/70"
                  } ${isDragged ? "opacity-45" : "opacity-100"}`}
                >
                  {/* Card Top Bar (Outside Photo) */}
                  <div className="flex items-center justify-between gap-2 border-b border-[#FAF7F2] px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        title="Seret untuk mengubah urutan"
                        className="inline-flex cursor-grab items-center text-[#243830]/45 active:cursor-grabbing"
                      >
                        <GripVertical className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="inline-flex items-center rounded-full bg-[#243830] px-2.5 py-0.5 text-[11px] font-bold text-[#FAF7F2] tabular-nums">
                        #{idx + 1}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isUpdating || isUploading}
                      onClick={() => void handleToggleOrientation(photo)}
                      title="Klik untuk mengganti rasio tampilan (Landscape / Portrait)"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5D1A7] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#243830] transition-colors hover:border-[#C5A059] hover:bg-[#F2ECE1] disabled:opacity-50"
                    >
                      {isUpdating ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : isLandscape ? (
                        <RectangleHorizontal
                          className="h-3.5 w-3.5 text-[#C5A059]"
                          aria-hidden="true"
                        />
                      ) : (
                        <RectangleVertical
                          className="h-3.5 w-3.5 text-[#C5A059]"
                          aria-hidden="true"
                        />
                      )}
                      <span>{isLandscape ? "Landscape" : "Portrait"}</span>
                    </button>
                  </div>

                  {/* Clean Photo Stage (No Text Overlaid Inside Photo) */}
                  <button
                    type="button"
                    onClick={() => setPreviewPhoto(photo)}
                    aria-label={`Pratinjau foto #${idx + 1} (${currentMeta.title})`}
                    className="group relative flex h-48 w-full cursor-pointer items-center justify-center bg-[#FAF7F2] p-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#243830]"
                  >
                    <div
                      className={`relative overflow-hidden rounded-xl border border-[#E5D1A7]/80 bg-[#F0EEE9] shadow-xs ${
                        isLandscape
                          ? "aspect-[3/2] w-full max-h-full"
                          : "aspect-[2/3] h-full max-w-full"
                      }`}
                    >
                      <Image
                        src={photo.image_url}
                        alt={photo.alt || `${currentMeta.title} — Foto ${idx + 1}`}
                        fill
                        sizes="(max-width: 640px) 85vw, (max-width: 1024px) 42vw, 240px"
                        quality={70}
                        className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                  </button>

                  {/* Card Bottom Action Bar (Outside Photo) */}
                  <div className="flex items-center justify-between gap-1.5 border-t border-[#FAF7F2] bg-white px-3 py-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0 || isSavingOrder || isUploading}
                        onClick={() => void handleMovePhoto(idx, -1)}
                        aria-label={`Geser foto #${idx + 1} ke kiri`}
                        title="Geser ke kiri"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E5D1A7]/80 bg-[#FAF7F2] text-[#243830] transition-colors hover:border-[#C5A059] hover:bg-[#F2ECE1] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={
                          idx === activePhotos.length - 1 ||
                          isSavingOrder ||
                          isUploading
                        }
                        onClick={() => void handleMovePhoto(idx, 1)}
                        aria-label={`Geser foto #${idx + 1} ke kanan`}
                        title="Geser ke kanan"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E5D1A7]/80 bg-[#FAF7F2] text-[#243830] transition-colors hover:border-[#C5A059] hover:bg-[#F2ECE1] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setPreviewPhoto(photo)}
                        aria-label={`Lihat ukuran penuh foto #${idx + 1}`}
                        title="Pratinjau foto"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#E5D1A7]/80 bg-white text-[#243830] transition-colors hover:bg-[#FAF7F2] active:scale-95"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isUploading || isSavingOrder}
                        onClick={() => setPhotoToDelete(photo)}
                        aria-label={`Hapus foto #${idx + 1}`}
                        title="Hapus foto"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(photoToDelete)}
        onClose={() => {
          if (!isDeleting) setPhotoToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Hapus Foto dari Galeri?"
        description={
          <p>
            Foto ini akan dihapus dari album{" "}
            <strong className="text-[#243830]">
              {photoToDelete
                ? GALLERY_ALBUM_META[photoToDelete.album_key].title
                : ""}
            </strong>{" "}
            dan tidak lagi tampil di halaman undangan. Tindakan ini tidak dapat
            dibatalkan.
          </p>
        }
        confirmText="Hapus Foto"
        cancelText="Batal"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Full-Size Admin Preview Modal */}
      {previewPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto galeri"
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-between bg-black/85 p-4 text-white backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-3xl items-center justify-between gap-3"
          >
            <p className="truncate font-serif-luxury text-lg font-semibold">
              {GALLERY_ALBUM_META[previewPhoto.album_key].title} —{" "}
              {previewPhoto.orientation === "landscape"
                ? "Landscape (3:2)"
                : "Portrait (2:3)"}
            </p>
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              aria-label="Tutup pratinjau"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-4 flex w-full max-w-3xl flex-1 items-center justify-center"
          >
            <div
              className={`relative w-full ${
                previewPhoto.orientation === "landscape"
                  ? "aspect-[3/2] max-h-[78vh]"
                  : "aspect-[2/3] max-h-[78vh]"
              }`}
            >
              <Image
                src={previewPhoto.image_url}
                alt={previewPhoto.alt || "Pratinjau foto galeri"}
                fill
                sizes="(max-width: 768px) 94vw, 768px"
                quality={85}
                priority
                className="rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
