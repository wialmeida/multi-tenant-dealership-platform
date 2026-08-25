import { requireTenantSession } from "@/lib/auth";
import { listTenantLeads } from "@/lib/queries/leads.server";
import { buildAgendaEvents } from "@/lib/agenda";
import { AgendaView } from "./AgendaView";

export default async function AgendaPage() {
  const session = await requireTenantSession();
  const leads = await listTenantLeads(session.tenant.id);
  const events = buildAgendaEvents(leads);

  return <AgendaView events={events} />;
}
