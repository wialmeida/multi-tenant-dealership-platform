"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { DsAvatar } from "@/components/ds";
import { uploadAvatar } from "@/lib/uploadAvatar";
import { updateMyAvatar } from "./actions";

export function AccountDialog({
  open,
  onOpenChange,
  userId,
  email,
  avatarUrl,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  email: string | null;
  avatarUrl: string | null;
}) {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(avatarUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    uploadAvatar(userId, file)
      .then((url) => {
        startTransition(async () => {
          const result = await updateMyAvatar(url);
          if (result.error) setError(result.error);
          router.refresh();
        });
      })
      .catch(() => setError("Falha ao enviar a foto."))
      .finally(() => setUploading(false));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Minha conta</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <label className="group relative cursor-pointer">
            <DsAvatar name={email ?? "U"} src={preview ?? undefined} size={84} />
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 text-white opacity-0 transition-opacity group-hover:bg-black/40 group-hover:opacity-100">
              <Camera size={20} />
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
          </label>
          <p className="text-xs text-text-faint">{uploading ? "Enviando foto..." : "Clique na foto pra trocar"}</p>

          <div className="w-full">
            <Label className="text-xs text-text-faint">E-mail</Label>
            <p className="mt-1 text-sm font-medium text-text-strong">{email}</p>
          </div>

          {error && <p className="text-sm text-primary">{error}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
