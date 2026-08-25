"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Chip } from "@/components/ds";
import { CurrencyField } from "@/components/form/CurrencyField";
import { IntegerField } from "@/components/form/IntegerField";
import { CATEGORY_OPTIONS, FUEL_OPTIONS, GEAR_OPTIONS, OPTIONS_CATALOG, type Vehicle } from "@/lib/vehicles";
import { PhotoManager } from "../../PhotoManager";
import { VideoManager } from "../../VideoManager";
import { updateVehicleFields } from "../actions";

const DOORS_OPTIONS = [2, 3, 4, 5];

export function EditarCarroForm({ vehicle }: { vehicle: Vehicle }) {
  const [photoUrls, setPhotoUrls] = useState<string[]>(vehicle.photo_urls);
  const [photosBusy, setPhotosBusy] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(vehicle.video_url);
  const [videoBusy, setVideoBusy] = useState(false);
  const [videoValid, setVideoValid] = useState(true);
  const [category, setCategory] = useState(vehicle.category ?? "");
  const [doors, setDoors] = useState(vehicle.doors != null ? String(vehicle.doors) : "");
  const [gear, setGear] = useState(vehicle.gear ?? "");
  const [fuel, setFuel] = useState(vehicle.fuel ?? "");
  const [options, setOptions] = useState<string[]>(vehicle.options);
  const [premium, setPremium] = useState(vehicle.premium);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggleOption(opt: string) {
    setOptions((prev) => (prev.includes(opt) ? prev.filter((o) => o !== opt) : [...prev, opt]));
  }

  function handleSubmit(form: HTMLFormElement) {
    const formData = new FormData(form);
    photoUrls.forEach((url) => formData.append("photo_urls", url));
    formData.set("video_url", videoUrl ?? "");
    options.forEach((opt) => formData.append("options", opt));
    formData.set("category", category);
    formData.set("doors", doors);
    formData.set("gear", gear);
    formData.set("fuel", fuel);
    formData.set("premium", premium ? "true" : "false");

    startTransition(async () => {
      const result = await updateVehicleFields(vehicle.id, formData);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        handleSubmit(e.currentTarget);
      }}
      className="flex flex-col gap-6"
    >
      <section className="rounded-lg border border-border-subtle bg-surface-card p-5">
        <h2 className="text-lg font-bold text-text-strong">Fotos e vídeo do carro</h2>
        <div className="mt-4">
          <PhotoManager
            tenantId={vehicle.tenant_id}
            initialUrls={vehicle.photo_urls}
            onChange={setPhotoUrls}
            onBusyChange={setPhotosBusy}
          />
        </div>
        <div className="mt-6">
          <VideoManager
            tenantId={vehicle.tenant_id}
            initialUrl={vehicle.video_url}
            onChange={setVideoUrl}
            onBusyChange={setVideoBusy}
            onValidChange={setVideoValid}
          />
        </div>
      </section>

      <section className="rounded-lg border border-border-subtle bg-surface-card p-5">
        <h2 className="text-lg font-bold text-text-strong">Dados do carro</h2>
        <div className="mt-4 flex flex-col gap-4">
          <div>
            <Label htmlFor="title">Nome completo *</Label>
            <Input id="title" name="title" defaultValue={vehicle.title} className="mt-1.5" required />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="brand">Marca</Label>
              <Input id="brand" name="brand" defaultValue={vehicle.brand ?? ""} className="mt-1.5" />
            </div>
            <div>
              <Label>Categoria</Label>
              <Select value={category} onValueChange={(v) => setCategory(v ?? "")}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue placeholder="Selecionar" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORY_OPTIONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="year">Ano</Label>
              <Input id="year" name="year" type="number" defaultValue={vehicle.year ?? ""} className="mt-1.5" />
            </div>
            <IntegerField name="km" label="KM" suffix="km" defaultValue={vehicle.km} />
            <div>
              <Label>Portas</Label>
              <Select value={doors} onValueChange={(v) => setDoors(v ?? "")}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  {DOORS_OPTIONS.map((d) => (
                    <SelectItem key={d} value={String(d)}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="engine">Motor</Label>
              <p className="mb-1.5 text-xs text-text-faint">Ex: 1.2 Turbo</p>
              <Input id="engine" name="engine" defaultValue={vehicle.engine ?? ""} />
            </div>
            <div>
              <Label htmlFor="owners_count">Nº de donos</Label>
              <Input
                id="owners_count"
                name="owners_count"
                type="number"
                min={0}
                defaultValue={vehicle.owners_count ?? ""}
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="color">Cor</Label>
              <Input id="color" name="color" defaultValue={vehicle.color ?? ""} className="mt-1.5" />
            </div>
            <div>
              <Label>Câmbio</Label>
              <Select value={gear} onValueChange={(v) => setGear(v ?? "")}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  {GEAR_OPTIONS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Combustível</Label>
              <Select value={fuel} onValueChange={(v) => setFuel(v ?? "")}>
                <SelectTrigger className="mt-1.5 w-full">
                  <SelectValue placeholder="—" />
                </SelectTrigger>
                <SelectContent>
                  {FUEL_OPTIONS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <CurrencyField name="table_price" label="Preço de venda *" hint="Valor anunciado do carro (preço de tabela)." defaultValue={vehicle.table_price} />
          <div>
            <Label htmlFor="acquired_at">Data de aquisição</Label>
            <Input id="acquired_at" name="acquired_at" type="date" defaultValue={vehicle.acquired_at ?? ""} className="mt-1.5" />
          </div>

          <div>
            <Label htmlFor="description">Descrição</Label>
            <p className="mb-1.5 text-xs text-text-faint">
              Texto livre que aparece na página do carro. Se deixar em branco, o site gera uma
              descrição automática a partir dos dados acima.
            </p>
            <Textarea id="description" name="description" rows={4} defaultValue={vehicle.description ?? ""} />
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border-subtle bg-surface-card p-5">
        <h2 className="text-lg font-bold text-text-strong">Opcionais e destaque</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {OPTIONS_CATALOG.map((opt) => (
            <Chip key={opt} type="button" active={options.includes(opt)} onClick={() => toggleOption(opt)}>
              {opt}
            </Chip>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-3">
          <Switch checked={premium} onCheckedChange={setPremium} id="premium" />
          <div>
            <Label htmlFor="premium">Carro premium</Label>
            <p className="text-xs text-text-faint">Aparece na coleção &quot;Premium&quot; no site</p>
          </div>
        </div>
      </section>

      {error && <p className="text-sm text-primary">{error}</p>}

      <Button type="submit" disabled={pending || photosBusy || videoBusy || !videoValid} className="h-12">
        {photosBusy ? "Enviando fotos..." : videoBusy ? "Processando vídeo..." : pending ? "Salvando..." : "Salvar alterações"}
      </Button>
    </form>
  );
}
