"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Building2, Plus, Shuffle, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { TenantSummary } from "@/lib/queries/tenants.server";
import { createTenant } from "./actions";
import { ApiKeyCell } from "./ApiKeyCell";
import { EditTenantDialog } from "./EditTenantDialog";

const DIACRITICS = /[̀-ͯ]/g;

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(DIACRITICS, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function randomPassword(): string {
  return Math.random().toString(36).slice(-6) + Math.random().toString(36).slice(-4).toUpperCase();
}

export function TenantsView({ tenants }: { tenants: TenantSummary[] }) {
  const [open, setOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<TenantSummary | null>(null);

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-text-strong">Lojas</h1>
          <p className="mt-1 text-sm text-text-muted">{tenants.length} loja(s) cadastrada(s) na plataforma.</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={16} /> Nova loja
        </Button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border border-border-subtle bg-surface-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border-subtle text-left text-xs text-text-faint">
              <th className="px-4 py-3 font-medium">Loja</th>
              <th className="px-4 py-3 font-medium">Identificador</th>
              <th className="px-4 py-3 font-medium">Administrador</th>
              <th className="px-4 py-3 font-medium">Carros</th>
              <th className="px-4 py-3 font-medium">Criada em</th>
              <th className="px-4 py-3 font-medium">Chave de API</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {tenants.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-text-faint">
                  Nenhuma loja cadastrada ainda.
                </td>
              </tr>
            )}
            {tenants.map((t) => (
              <tr key={t.id} className="border-b border-border-subtle last:border-0">
                <td className="px-4 py-3 font-medium text-text-strong">{t.name}</td>
                <td className="px-4 py-3 text-text-muted">{t.slug}</td>
                <td className="px-4 py-3 text-text-muted">{t.admin_email ?? "—"}</td>
                <td className="px-4 py-3 text-text-body">{t.vehicle_count}</td>
                <td className="px-4 py-3 text-text-faint">{new Date(t.created_at).toLocaleDateString("pt-BR")}</td>
                <td className="px-4 py-3">
                  <ApiKeyCell tenantId={t.id} apiKey={t.api_key} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="secondary" size="sm" onClick={() => setEditingTenant(t)}>
                    <Pencil size={14} /> Editar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <NewTenantDialog open={open} onOpenChange={setOpen} />
      <EditTenantDialog tenant={editingTenant} open={editingTenant !== null} onOpenChange={(next) => !next && setEditingTenant(null)} />
    </div>
  );
}

function NewTenantDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [password, setPassword] = useState(randomPassword());
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await createTenant(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setName("");
      setSlug("");
      setSlugTouched(false);
      setPassword(randomPassword());
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            <Building2 size={16} className="mr-1.5 inline" /> Nova loja
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <Label htmlFor="name">Nome da loja</Label>
            <Input id="name" name="name" value={name} onChange={(e) => handleNameChange(e.target.value)} className="mt-1.5" required />
          </div>

          <div>
            <Label htmlFor="slug">Identificador (subdomínio)</Label>
            <p className="mb-1.5 text-xs text-text-faint">Vira o endereço do site: {slug || "identificador"}.wapmotors.com.br</p>
            <Input
              id="slug"
              name="slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="admin_email">E-mail do administrador</Label>
              <Input id="admin_email" name="admin_email" type="email" className="mt-1.5" required />
            </div>
            <div>
              <Label htmlFor="admin_password">Senha temporária</Label>
              <div className="mt-1.5 flex gap-1.5">
                <Input id="admin_password" name="admin_password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <Button type="button" variant="secondary" size="icon" onClick={() => setPassword(randomPassword())} aria-label="Gerar senha">
                  <Shuffle size={14} />
                </Button>
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-primary">{error}</p>}

          <DialogFooter>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Criando..." : "Criar loja"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
