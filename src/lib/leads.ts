export type LeadStage = "lead" | "visit" | "neg" | "call" | "won" | "lost";

export interface Lead {
  id: string;
  tenant_id: string;
  name: string;
  phone: string | null;
  stage: LeadStage;
  vehicle_id: string | null;
  note: string | null;
  conversation_at: string | null;
  visit_at: string | null;
  visit_time: string | null;
  came_at: string | null;
  follow_up_at: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  tenant_id: string;
  vehicle_id: string;
  lead_id: string | null;
  sale_price: number;
  payment_method: string | null;
  sold_at: string;
  created_at: string;
}

export const STAGES: { key: LeadStage; label: string; color: string }[] = [
  { key: "lead", label: "Lead novo", color: "var(--stage-lead)" },
  { key: "visit", label: "Visita marcada", color: "var(--stage-visit)" },
  { key: "neg", label: "Negociando", color: "var(--stage-negotiating)" },
  { key: "call", label: "Ligar de volta", color: "var(--stage-callback)" },
  { key: "won", label: "Vendeu", color: "var(--stage-won)" },
  { key: "lost", label: "Não comprou", color: "var(--stage-lost)" },
];

export const PAYMENT_METHODS = [
  "À vista",
  "Financiamento bancário",
  "Troca + diferença",
  "Consórcio",
  "Outro",
] as const;

export function stageLabel(stage: LeadStage): string {
  return STAGES.find((s) => s.key === stage)?.label ?? stage;
}

export function stageColor(stage: LeadStage): string {
  return STAGES.find((s) => s.key === stage)?.color ?? "var(--gray-400)";
}

export function formatDateBR(date: string | null): string | null {
  if (!date) return null;
  const [y, m, d] = date.split("-");
  if (!y || !m || !d) return date;
  return `${d}/${m}`;
}
