import React from "react";
import { getGalleryPhotos } from "@/lib/supabase/repository";
import GalleryManagementClient from "@/components/admin/GalleryManagementClient";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const initialPhotos = await getGalleryPhotos();

  return <GalleryManagementClient initialPhotos={initialPhotos} />;
}
