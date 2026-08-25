import { createClient } from "@/lib/supabase/client";

/**
 * Uploads a vehicle photo directly from the browser to Supabase Storage,
 * bypassing the server entirely — Server Actions cap request bodies at 1MB by
 * default, which real photos blow past instantly. Storage RLS (see
 * supabase/migrations/0002_vehicles.sql) requires the first path segment to be
 * the caller's own tenant_id.
 */
export async function uploadVehiclePhoto(tenantId: string, folder: string, file: File): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${tenantId}/${folder}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from("vehicle-photos").upload(path, file, {
    contentType: file.type,
  });
  if (error) throw error;

  const { data } = supabase.storage.from("vehicle-photos").getPublicUrl(path);
  return data.publicUrl;
}
