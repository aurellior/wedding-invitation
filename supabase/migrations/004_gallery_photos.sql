-- ============================================================================
-- Digital Wedding Invitation Platform & Admin Dashboard
-- Migration: 004_gallery_photos.sql
-- Description: Creates public.gallery_photos table with RLS, seeds the 20
--              initial wedding gallery photos (idempotently), and provisions
--              the public Supabase Storage bucket `gallery` with RLS policies.
-- ============================================================================

-- 1. Create gallery_photos table
CREATE TABLE IF NOT EXISTS public.gallery_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_key TEXT NOT NULL CHECK (album_key IN ('lamaran', 'fotobiru')),
  image_url TEXT NOT NULL,
  storage_path TEXT,
  alt TEXT NOT NULL DEFAULT '',
  orientation TEXT NOT NULL DEFAULT 'portrait' CHECK (orientation IN ('portrait', 'landscape')),
  width INT,
  height INT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gallery_photos_album_sort_idx
  ON public.gallery_photos (album_key, sort_order ASC, created_at ASC);

-- 2. Enable Row Level Security & Policies on public.gallery_photos
ALTER TABLE public.gallery_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view gallery photos" ON public.gallery_photos;
CREATE POLICY "Public can view gallery photos"
  ON public.gallery_photos
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin full access on gallery photos" ON public.gallery_photos;
CREATE POLICY "Admin full access on gallery photos"
  ON public.gallery_photos
  FOR ALL
  TO authenticated, service_role
  USING (true)
  WITH CHECK (true);

-- 3. Idempotent seed of the 20 existing local gallery photos
--    Only seeds if public.gallery_photos is completely empty.
INSERT INTO public.gallery_photos (
  album_key,
  image_url,
  storage_path,
  alt,
  orientation,
  width,
  height,
  sort_order
)
SELECT
  seed.album_key,
  seed.image_url,
  NULL,
  seed.alt,
  seed.orientation,
  seed.width,
  seed.height,
  seed.sort_order
FROM (
  VALUES
    -- Row 1: Momen Lamaran Kami (9 photos)
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC05996.JPG', 'Momen Lamaran Kami — Foto 01', 'portrait', 3448, 5168, 0),
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC06006.JPG', 'Momen Lamaran Kami — Foto 02', 'landscape', 5168, 3448, 1),
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC06013.JPG', 'Momen Lamaran Kami — Foto 03', 'landscape', 5168, 3448, 2),
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC06030.JPG', 'Momen Lamaran Kami — Foto 04', 'landscape', 5168, 3448, 3),
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC06033.JPG', 'Momen Lamaran Kami — Foto 05', 'landscape', 5168, 3448, 4),
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC06046.JPG', 'Momen Lamaran Kami — Foto 06', 'portrait', 3448, 5168, 5),
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC06050.JPG', 'Momen Lamaran Kami — Foto 07', 'portrait', 3448, 5168, 6),
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC06091.JPG', 'Momen Lamaran Kami — Foto 08', 'landscape', 5168, 3448, 7),
    ('lamaran', '/images/26092026 - Momen Lamaran Kami/DSC06111.JPG', 'Momen Lamaran Kami — Foto 09', 'portrait', 3448, 5168, 8),
    -- Row 2: Momen Foto Biru Kami (11 photos)
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/1.JPG', 'Momen Foto Biru Kami — Foto 01', 'portrait', 4000, 6000, 0),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/2.JPG', 'Momen Foto Biru Kami — Foto 02', 'portrait', 4000, 6000, 1),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/3.JPG', 'Momen Foto Biru Kami — Foto 03', 'portrait', 4000, 6000, 2),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/4.JPG', 'Momen Foto Biru Kami — Foto 04', 'portrait', 4000, 6000, 3),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/5.JPG', 'Momen Foto Biru Kami — Foto 05', 'portrait', 4000, 6000, 4),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/6.JPG', 'Momen Foto Biru Kami — Foto 06', 'portrait', 4000, 6000, 5),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/7.JPG', 'Momen Foto Biru Kami — Foto 07', 'portrait', 4000, 6000, 6),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/8.JPG', 'Momen Foto Biru Kami — Foto 08', 'portrait', 4000, 6000, 7),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/9.JPG', 'Momen Foto Biru Kami — Foto 09', 'portrait', 4000, 6000, 8),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/10.JPG', 'Momen Foto Biru Kami — Foto 10', 'portrait', 4000, 6000, 9),
    ('fotobiru', '/images/05092026 - Momen Foto Biru Kami/11.JPG', 'Momen Foto Biru Kami — Foto 11', 'portrait', 4000, 6000, 10)
) AS seed(album_key, image_url, alt, orientation, width, height, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.gallery_photos LIMIT 1);

-- 4. Provision public Supabase Storage bucket `gallery` & RLS policies
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'gallery',
  'gallery',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view gallery bucket objects" ON storage.objects;
CREATE POLICY "Public can view gallery bucket objects"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'gallery');

DROP POLICY IF EXISTS "Admin can insert gallery bucket objects" ON storage.objects;
CREATE POLICY "Admin can insert gallery bucket objects"
  ON storage.objects
  FOR INSERT
  TO authenticated, service_role
  WITH CHECK (bucket_id = 'gallery');

DROP POLICY IF EXISTS "Admin can update gallery bucket objects" ON storage.objects;
CREATE POLICY "Admin can update gallery bucket objects"
  ON storage.objects
  FOR UPDATE
  TO authenticated, service_role
  USING (bucket_id = 'gallery')
  WITH CHECK (bucket_id = 'gallery');

DROP POLICY IF EXISTS "Admin can delete gallery bucket objects" ON storage.objects;
CREATE POLICY "Admin can delete gallery bucket objects"
  ON storage.objects
  FOR DELETE
  TO authenticated, service_role
  USING (bucket_id = 'gallery');
