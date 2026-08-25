"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { TenantSummary } from "@/lib/queries/tenants.server";
import { updateTenantBranding } from "./actions";

function ImageField({ label, name, currentUrl }: { label: string; name: string; currentUrl: string | null }) {
  const [preview, setPreview] = useState<string | null>(null);

  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <div className="mt-1.5 flex items-center gap-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-subtle bg-surface-sunken">
          {preview || currentUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview ?? currentUrl ?? undefined} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="text-[10px] text-text-faint">Sem foto</span>
          )}
        </div>
        <Input
          id={name}
          name={name}
          type="file"
          accept="image/*"
          className="flex-1"
          onChange={(e) => {
            const file = e.target.files?.[0];
            setPreview(file ? URL.createObjectURL(file) : null);
          }}
        />
      </div>
    </div>
  );
}

export function EditTenantDialog({
  tenant,
  open,
  onOpenChange,
}: {
  tenant: TenantSummary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!tenant) return null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateTenantBranding(tenant!.id, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      toast.success("Loja atualizada.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar {tenant.name}</DialogTitle>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <Label htmlFor="name">Nome da loja</Label>
            <Input id="name" name="name" defaultValue={tenant.name} className="mt-1.5" required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="whatsapp_number">WhatsApp (só números, com DDI)</Label>
              <Input
                id="whatsapp_number"
                name="whatsapp_number"
                defaultValue={tenant.whatsapp_number ?? ""}
                placeholder="5551999999999"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="address">Endereço</Label>
              <Input id="address" name="address" defaultValue={tenant.address ?? ""} className="mt-1.5" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="hours_weekdays">Horário — Segunda a Sexta</Label>
              <Input
                id="hours_weekdays"
                name="hours_weekdays"
                defaultValue={tenant.hours_weekdays ?? ""}
                placeholder="Segunda a Sexta, 9h às 18h"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="hours_saturday">Horário — Sábado</Label>
              <Input
                id="hours_saturday"
                name="hours_saturday"
                defaultValue={tenant.hours_saturday ?? ""}
                placeholder="Sábado, 9h às 13h"
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="instagram_url">Instagram (link completo)</Label>
              <Input id="instagram_url" name="instagram_url" defaultValue={tenant.instagram_url ?? ""} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="facebook_url">Facebook (link completo)</Label>
              <Input id="facebook_url" name="facebook_url" defaultValue={tenant.facebook_url ?? ""} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="linkedin_url">LinkedIn (link completo)</Label>
              <Input id="linkedin_url" name="linkedin_url" defaultValue={tenant.linkedin_url ?? ""} className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="google_reviews_url">Avaliações no Google (link)</Label>
              <Input
                id="google_reviews_url"
                name="google_reviews_url"
                defaultValue={tenant.google_reviews_url ?? ""}
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="border-t border-border-subtle pt-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.1em] text-text-faint">Fundador</p>
            <div className="flex flex-col gap-4">
              <div>
                <Label htmlFor="founder_name">Nome</Label>
                <Input id="founder_name" name="founder_name" defaultValue={tenant.founder_name ?? ""} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="founder_quote">Citação</Label>
                <Textarea
                  id="founder_quote"
                  name="founder_quote"
                  defaultValue={tenant.founder_quote ?? ""}
                  className="mt-1.5"
                  rows={3}
                />
              </div>
              <ImageField label="Foto do fundador" name="founder_photo_url" currentUrl={tenant.founder_photo_url} />
            </div>
          </div>

          <div className="border-t border-border-subtle pt-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.1em] text-text-faint">Imagens do site</p>
            <div className="flex flex-col gap-4">
              <ImageField label="Logo" name="logo_url" currentUrl={tenant.logo_url} />
              <ImageField label="Foto da fachada (hero)" name="hero_image_url" currentUrl={tenant.hero_image_url} />
            </div>
          </div>

          {error && <p className="text-sm text-primary">{error}</p>}

          <DialogFooter>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Salvando..." : "Salvar alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
