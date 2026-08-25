"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, Copy, RefreshCw } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { IconButton } from "@/components/ds";
import { toast } from "sonner";
import { regenerateApiKey } from "./actions";

function mask(key: string): string {
  return `${key.slice(0, 9)}••••••••${key.slice(-4)}`;
}

export function ApiKeyCell({ tenantId, apiKey }: { tenantId: string; apiKey: string }) {
  const [key, setKey] = useState(apiKey);
  const [revealed, setRevealed] = useState(false);
  const [pending, startTransition] = useTransition();

  function copy() {
    navigator.clipboard.writeText(key);
    toast.success("Chave copiada.");
  }

  function regenerate() {
    startTransition(async () => {
      const result = await regenerateApiKey(tenantId);
      if (result.error || !result.apiKey) {
        toast.error(result.error ?? "Falha ao gerar nova chave.");
        return;
      }
      setKey(result.apiKey);
      setRevealed(true);
      toast.success("Nova chave gerada. A chave anterior parou de funcionar.");
    });
  }

  return (
    <div className="flex items-center gap-1.5 font-mono text-xs text-text-muted">
      <span>{revealed ? key : mask(key)}</span>
      <IconButton label={revealed ? "Ocultar chave" : "Mostrar chave"} onClick={() => setRevealed((v) => !v)}>
        {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
      </IconButton>
      <IconButton label="Copiar chave" onClick={copy}>
        <Copy size={14} />
      </IconButton>
      <AlertDialog>
        <AlertDialogTrigger
          render={
            <IconButton label="Gerar nova chave" disabled={pending}>
              <RefreshCw size={14} />
            </IconButton>
          }
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gerar nova chave de API?</AlertDialogTitle>
            <AlertDialogDescription>
              A chave atual para de funcionar imediatamente. Qualquer site que já esteja usando a chave antiga vai
              precisar ser atualizado com a nova.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={pending} onClick={regenerate}>
              Gerar nova chave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
