"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const TOPICS = [
  { title: "Estoque", text: "Cadastre um carro, defina a margem (preço mínimo à vista) e ele libera desconto pro vendedor." },
  { title: "Clientes", text: "Arraste o card entre as etapas do funil, ou use o botão \"Mover\". Mover pra \"Vendeu\" já registra a venda." },
  { title: "Agenda", text: "Visitas e retornos aparecem automaticamente a partir das datas cadastradas em Clientes." },
  { title: "Metas", text: "A meta do mês é editável; o progresso conta sozinho a partir das vendas registradas." },
  { title: "Relatórios", text: "Lance o investido em tráfego por semana; vendas, lucro e ROI são calculados automaticamente." },
];

export function HelpDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Central de ajuda</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {TOPICS.map((t) => (
            <div key={t.title}>
              <span className="text-sm font-bold text-text-strong">{t.title}</span>
              <p className="mt-0.5 text-sm text-text-muted">{t.text}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
