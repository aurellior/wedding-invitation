import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { GALLERY_ALBUM_META } from "@/lib/config/gallery-defaults";
import {
  createGalleryPhoto,
  deleteGalleryPhoto,
  getGalleryPhotos,
  reorderGalleryPhotos,
  updateGalleryPhoto,
} from "@/lib/supabase/repository";
import {
  createServiceRoleSupabaseClient,
  requireAdminAuth,
} from "@/lib/supabase/server";

const GALLERY_BUCKET = "gallery";
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (well within Vercel 4.5 MB limit)
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const albumKeySchema = z.enum(["lamaran", "fotobiru"]);
const orientationSchema = z.enum(["portrait", "landscape"]);
const uuidSchema = z.string().uuid("ID foto tidak valid.");

const patchGallerySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("reorder"),
    albumKey: albumKeySchema,
    orderedIds: z
      .array(uuidSchema)
      .min(1, "Daftar urutan foto tidak boleh kosong.")
      .max(200, "Maksimal 200 foto per album."),
  }),
  z.object({
    action: z.literal("update"),
    id: uuidSchema,
    orientation: orientationSchema.optional(),
    albumKey: albumKeySchema.optional(),
    alt: z.string().trim().max(160).optional(),
  }),
]);

interface DetectedImageFormat {
  mime: "image/jpeg" | "image/png" | "image/webp";
  ext: "jpg" | "png" | "webp";
}

function detectImageMagicBytes(buf: Buffer): DetectedImageFormat | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  return null;
}

function parseOptionalDimension(raw: FormDataEntryValue | null): number | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0 || num > 12000) return null;
  return Math.round(num);
}

async function ensureGalleryBucket(
  supabase: NonNullable<ReturnType<typeof createServiceRoleSupabaseClient>>
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data: existing, error: getError } =
    await supabase.storage.getBucket(GALLERY_BUCKET);

  if (!getError && existing) {
    return { ok: true };
  }

  const { error: createError } = await supabase.storage.createBucket(
    GALLERY_BUCKET,
    {
      public: true,
      fileSizeLimit: 10 * 1024 * 1024,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    }
  );

  if (createError && !createError.message.toLowerCase().includes("already")) {
    return { ok: false, error: createError.message };
  }

  return { ok: true };
}

export async function GET() {
  try {
    const photos = await getGalleryPhotos();
    return NextResponse.json({ data: photos }, { status: 200 });
  } catch (error) {
    console.error("GET /api/gallery error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar foto galeri." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const formData = await request.formData();
    const rawFile = formData.get("file");
    const rawAlbumKey = formData.get("albumKey");
    const rawOrientation = formData.get("orientation");
    const rawAlt = formData.get("alt");

    if (!(rawFile instanceof Blob)) {
      return NextResponse.json(
        { error: "File gambar wajib dilampirkan." },
        { status: 400 }
      );
    }

    if (rawFile.size <= 0) {
      return NextResponse.json(
        { error: "File gambar kosong." },
        { status: 400 }
      );
    }

    if (rawFile.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 4 MB setelah kompresi." },
        { status: 400 }
      );
    }

    const parsedAlbum = albumKeySchema.safeParse(rawAlbumKey);
    if (!parsedAlbum.success) {
      return NextResponse.json(
        { error: "Album galeri tidak valid (pilih lamaran atau fotobiru)." },
        { status: 400 }
      );
    }

    const parsedOrientation = orientationSchema.safeParse(
      rawOrientation ?? "portrait"
    );
    if (!parsedOrientation.success) {
      return NextResponse.json(
        { error: "Orientasi foto tidak valid (portrait atau landscape)." },
        { status: 400 }
      );
    }

    const declaredMime = rawFile.type?.trim().toLowerCase() ?? "";
    if (declaredMime && !ALLOWED_MIME_TYPES.has(declaredMime)) {
      return NextResponse.json(
        { error: "Format file tidak didukung. Gunakan JPG, PNG, atau WebP." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await rawFile.arrayBuffer());
    const detected = detectImageMagicBytes(buffer);
    if (!detected) {
      return NextResponse.json(
        {
          error:
            "File tidak terdeteksi sebagai gambar JPEG, PNG, atau WebP yang valid.",
        },
        { status: 400 }
      );
    }

    if (declaredMime && declaredMime !== detected.mime) {
      return NextResponse.json(
        { error: "Tipe file tidak cocok dengan isi gambar yang diunggah." },
        { status: 400 }
      );
    }

    const serviceSupabase = createServiceRoleSupabaseClient();
    if (!serviceSupabase) {
      return NextResponse.json(
        {
          error:
            "Supabase Storage (SUPABASE_SERVICE_ROLE_KEY) belum dikonfigurasi pada server.",
        },
        { status: 503 }
      );
    }

    const bucketResult = await ensureGalleryBucket(serviceSupabase);
    if (!bucketResult.ok) {
      console.error("ensureGalleryBucket error:", bucketResult.error);
      return NextResponse.json(
        { error: "Gagal menyiapkan bucket penyimpanan galeri." },
        { status: 500 }
      );
    }

    const albumKey = parsedAlbum.data;
    const storagePath = `${albumKey}/${randomUUID()}.${detected.ext}`;

    const { error: uploadError } = await serviceSupabase.storage
      .from(GALLERY_BUCKET)
      .upload(storagePath, buffer, {
        contentType: detected.mime,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase Storage upload error:", uploadError.message);
      return NextResponse.json(
        { error: "Gagal mengunggah foto ke penyimpanan." },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = serviceSupabase.storage.from(GALLERY_BUCKET).getPublicUrl(storagePath);

    const width = parseOptionalDimension(formData.get("width"));
    const height = parseOptionalDimension(formData.get("height"));
    const cleanAlt =
      typeof rawAlt === "string" && rawAlt.trim().length > 0
        ? rawAlt.trim().slice(0, 160)
        : `${GALLERY_ALBUM_META[albumKey].title} — Foto`;

    try {
      const created = await createGalleryPhoto({
        album_key: albumKey,
        image_url: publicUrl,
        storage_path: storagePath,
        alt: cleanAlt,
        orientation: parsedOrientation.data,
        width,
        height,
      });

      revalidatePath("/");
      revalidatePath("/admin/gallery");

      return NextResponse.json(
        {
          data: created,
          message: "Foto berhasil diunggah ke galeri.",
        },
        { status: 201 }
      );
    } catch (dbError) {
      // Avoid orphaned Storage objects when DB insertion fails
      await serviceSupabase.storage
        .from(GALLERY_BUCKET)
        .remove([storagePath])
        .catch(() => {});
      throw dbError;
    }
  } catch (error) {
    console.error("POST /api/gallery error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengunggah foto galeri." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body: unknown = await request.json();
    const parsed = patchGallerySchema.safeParse(body);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ||
        "Permintaan pembaruan galeri tidak valid.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const payload = parsed.data;

    if (payload.action === "reorder") {
      const updatedList = await reorderGalleryPhotos(
        payload.albumKey,
        payload.orderedIds
      );
      revalidatePath("/");
      revalidatePath("/admin/gallery");

      return NextResponse.json(
        {
          data: updatedList,
          message: "Urutan foto galeri berhasil disimpan.",
        },
        { status: 200 }
      );
    }

    const updated = await updateGalleryPhoto(payload.id, {
      orientation: payload.orientation,
      album_key: payload.albumKey,
      alt: payload.alt,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Foto galeri tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    revalidatePath("/admin/gallery");

    return NextResponse.json(
      {
        data: updated,
        message: "Pengaturan foto berhasil diperbarui.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/gallery error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui data galeri." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminAuth();
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id") ?? "";
    const parsedId = uuidSchema.safeParse(idParam.trim());

    if (!parsedId.success) {
      return NextResponse.json(
        { error: "Parameter ID foto tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteGalleryPhoto(parsedId.data);
    if (!deleted) {
      return NextResponse.json(
        { error: "Foto galeri tidak ditemukan." },
        { status: 404 }
      );
    }

    if (deleted.storage_path) {
      const serviceSupabase = createServiceRoleSupabaseClient();
      if (serviceSupabase) {
        const { error: removeError } = await serviceSupabase.storage
          .from(GALLERY_BUCKET)
          .remove([deleted.storage_path]);
        if (removeError) {
          console.error(
            "Supabase Storage delete warning:",
            removeError.message
          );
        }
      }
    }

    revalidatePath("/");
    revalidatePath("/admin/gallery");

    return NextResponse.json(
      {
        data: deleted,
        message: "Foto berhasil dihapus dari galeri.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/gallery error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus foto dari galeri." },
      { status: 500 }
    );
  }
}
