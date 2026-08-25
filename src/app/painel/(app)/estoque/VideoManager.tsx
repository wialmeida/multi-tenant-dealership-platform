"use client";

import { useEffect, useRef, useState } from "react";
import { Play, X, Loader2 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { uploadVehicleVideo } from "@/lib/uploadVehicleVideo";
import { isYouTubeUrl, parseYouTubeId, getYouTubeThumbnailUrl } from "@/lib/video";

type Source = "upload" | "youtube";

function initialSource(url: string | null): Source {
  return url && isYouTubeUrl(url) ? "youtube" : "upload";
}

/**
 * Single video per vehicle, from either an uploaded file or a YouTube link —
 * the two are mutually exclusive by design: switching tabs discards whatever
 * was set on the other one, since only one video_url is ever saved.
 */
export function VideoManager({
  tenantId,
  initialUrl = null,
  onChange,
  onBusyChange,
  onValidChange,
}: {
  tenantId: string;
  initialUrl?: string | null;
  onChange: (url: string | null) => void;
  onBusyChange?: (busy: boolean) => void;
  onValidChange?: (valid: boolean) => void;
}) {
  const folderRef = useRef(crypto.randomUUID());
  const [source, setSource] = useState<Source>(initialSource(initialUrl));
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(
    initialUrl && !isYouTubeUrl(initialUrl) ? initialUrl : null,
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [youtubeInput, setYoutubeInput] = useState(initialUrl && isYouTubeUrl(initialUrl) ? initialUrl : "");
  const [youtubeError, setYoutubeError] = useState<string | null>(null);

  // Mirrors `source` for async callbacks (upload promise resolution) that need
  // to know the CURRENT tab, not the one active when the upload started —
  // without this, an upload that finishes after the user switched to the
  // YouTube tab would silently clobber onChange with the stale upload URL.
  const sourceRef = useRef(source);
  useEffect(() => {
    sourceRef.current = source;
  }, [source]);

  useEffect(() => {
    onBusyChange?.(uploading);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploading]);

  function handleSourceChange(next: Source) {
    if (next === source) return;
    setSource(next);
    if (next === "upload") {
      setYoutubeInput("");
      setYoutubeError(null);
      onChange(uploadedUrl);
      // Leaving the YouTube tab clears its content, so whatever invalid
      // text was left in it no longer blocks saving.
      onValidChange?.(true);
    } else {
      setUploadedUrl(null);
      setUploadError(null);
      const trimmed = youtubeInput.trim();
      onChange(trimmed && isYouTubeUrl(trimmed) ? trimmed : null);
      onValidChange?.(!trimmed || isYouTubeUrl(trimmed));
    }
  }

  function handleFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    uploadVehicleVideo(tenantId, folderRef.current, file)
      .then((url) => {
        // Always keep the uploaded URL around — if the user switches back to
        // the "upload" tab later, it should reappear instead of being wasted.
        setUploadedUrl(url);
        // But only report it to the parent if "upload" is still the tab the
        // user is looking at; otherwise this would clobber whatever the
        // YouTube tab already reported.
        if (sourceRef.current === "upload") {
          onChange(url);
        }
      })
      .catch((err: Error) => {
        // Same guard: an upload that fails after the user left this tab
        // shouldn't surface an error for a tab they're no longer on.
        if (sourceRef.current === "upload") {
          setUploadError(err.message || "Falha no envio");
        }
      })
      .finally(() => setUploading(false));
  }

  function handleRemoveUpload() {
    setUploadedUrl(null);
    onChange(null);
  }

  function handleYoutubeChange(value: string) {
    setYoutubeInput(value);
    setYoutubeError(null);
    const trimmed = value.trim();
    onChange(trimmed && isYouTubeUrl(trimmed) ? trimmed : null);
    onValidChange?.(!trimmed || isYouTubeUrl(trimmed));
  }

  function handleYoutubeBlur() {
    const trimmed = youtubeInput.trim();
    if (trimmed && !isYouTubeUrl(trimmed)) {
      setYoutubeError("Cole um link válido do YouTube (ex: https://www.youtube.com/watch?v=...).");
    }
  }

  const youtubeId = parseYouTubeId(youtubeInput.trim());

  return (
    <Tabs value={source} onValueChange={(v) => handleSourceChange(v as Source)}>
      <TabsList>
        <TabsTrigger value="upload">Upload</TabsTrigger>
        <TabsTrigger value="youtube">Link do YouTube</TabsTrigger>
      </TabsList>

      <TabsContent value="upload">
        <div className="mt-3">
          {uploadedUrl ? (
            <div className="relative h-32 w-56 overflow-hidden rounded-md border border-border-subtle bg-black">
              <video src={uploadedUrl} className="h-full w-full object-cover" controls />
              <button
                type="button"
                onClick={handleRemoveUpload}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"
                aria-label="Remover vídeo"
              >
                <X size={12} />
              </button>
            </div>
          ) : (
            <label className="flex h-32 w-56 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-border-strong text-xs text-text-faint">
              {uploading ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
              {uploading ? "Enviando..." : "Escolher vídeo"}
              <input
                type="file"
                accept="video/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
          )}
          {uploadError && <p className="mt-2 text-xs text-primary">{uploadError}</p>}
          <p className="mt-2 text-xs text-text-faint">Até 50MB.</p>
        </div>
      </TabsContent>

      <TabsContent value="youtube">
        <div className="mt-3">
          <Input
            value={youtubeInput}
            onChange={(e) => handleYoutubeChange(e.target.value)}
            onBlur={handleYoutubeBlur}
            placeholder="https://www.youtube.com/watch?v=..."
          />
          {youtubeError && <p className="mt-2 text-xs text-primary">{youtubeError}</p>}
          {youtubeId && (
            <div className="relative mt-3 h-32 w-56 overflow-hidden rounded-md border border-border-subtle">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={getYouTubeThumbnailUrl(youtubeId)} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Play size={24} className="text-white" fill="white" />
              </div>
            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}
