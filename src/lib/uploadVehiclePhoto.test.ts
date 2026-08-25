import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@/lib/supabase/client", () => ({
  createClient: vi.fn(),
}));

import { createClient } from "@/lib/supabase/client";
import { uploadVehiclePhoto } from "@/lib/uploadVehiclePhoto";

function mockStorageClient({ uploadError = null as { message: string } | null } = {}) {
  const upload = vi.fn().mockResolvedValue({ error: uploadError });
  const getPublicUrl = vi.fn().mockReturnValue({ data: { publicUrl: "https://storage.example/vehicle-photos/file.jpg" } });
  const from = vi.fn().mockReturnValue({ upload, getPublicUrl });
  vi.mocked(createClient).mockReturnValue({ storage: { from } } as never);
  return { from, upload, getPublicUrl };
}

beforeEach(() => {
  vi.mocked(createClient).mockReset();
});

describe("uploadVehiclePhoto — Supabase Storage boundary (mocked, no real upload)", () => {
  it("scopes the upload path to the caller's own tenant id and returns the public URL", async () => {
    const { from, upload } = mockStorageClient();
    const file = new File(["binary"], "front.jpg", { type: "image/jpeg" });

    const url = await uploadVehiclePhoto("tenant-123", "veh-1", file);

    expect(from).toHaveBeenCalledWith("vehicle-photos");
    const [path] = upload.mock.calls[0];
    expect(path.startsWith("tenant-123/veh-1/")).toBe(true);
    expect(path.endsWith(".jpg")).toBe(true);
    expect(url).toBe("https://storage.example/vehicle-photos/file.jpg");
  });

  it("throws instead of swallowing a Storage error", async () => {
    mockStorageClient({ uploadError: { message: "bucket quota exceeded" } });
    const file = new File(["binary"], "front.jpg", { type: "image/jpeg" });

    await expect(uploadVehiclePhoto("tenant-123", "veh-1", file)).rejects.toEqual({
      message: "bucket quota exceeded",
    });
  });
});
