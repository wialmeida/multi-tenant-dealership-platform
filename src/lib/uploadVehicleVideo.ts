import { createClient } from "@/lib/supabase/client";

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/**
 * Uploads a vehicle video directly from the browser to Supabase Storage,
 * bypassing the server entirely — same reasoning as uploadVehiclePhoto.ts
 * (Server Actions cap bodies at 1MB). The bucket itself enforces a 50MB
 * file_size_limit (see supabase/migrations/0013_vehicle_video.sql); this
 * client-side check just fails fast instead of uploading a doomed file.
 */
export async function uploadVehicleVideo(tenantId: string, folder: string, file: File): Promise<string> {
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error("O vídeo precisa ter no máximo 50MB.");
  }

  const supabase = createClient();
  const ext = file.name.split(".").pop() || "mp4";
  const path = `${tenantId}/${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from("vehicle-videos").upload(path, file, {
    contentType: file.type,
  });
  if (error) throw error;

  const { data } = supabase.storage.from("vehicle-videos").getPublicUrl(path);
  return data.publicUrl;
}
