import type { Lead } from "@/lib/leads";

export type AgendaEventType = "visita" | "retorno";

export interface AgendaEvent {
  id: string;
  leadId: string;
  leadName: string;
  phone: string | null;
  type: AgendaEventType;
  date: string; // YYYY-MM-DD
  time: string | null;
}

/** Every lead with a scheduled visit and/or a follow-up date becomes one or two
 * agenda events — there's no separate `appointments` table, this is computed
 * straight from `leads` so there's nothing to keep in sync. */
export function buildAgendaEvents(leads: Lead[]): AgendaEvent[] {
  const events: AgendaEvent[] = [];
  for (const lead of leads) {
    if (lead.visit_at) {
      events.push({
        id: `${lead.id}-visita`,
        leadId: lead.id,
        leadName: lead.name,
        phone: lead.phone,
        type: "visita",
        date: lead.visit_at,
        time: lead.visit_time,
      });
    }
    if (lead.follow_up_at) {
      events.push({
        id: `${lead.id}-retorno`,
        leadId: lead.id,
        leadName: lead.name,
        phone: lead.phone,
        type: "retorno",
        date: lead.follow_up_at,
        time: null,
      });
    }
  }
  return events.sort((a, b) => a.date.localeCompare(b.date));
}

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDaysISO(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
